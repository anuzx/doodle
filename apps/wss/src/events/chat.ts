import type { CustomWebSocket } from "types";
import { ROOMS } from "../store";

function getTimeBasedPoints(drawtime: number, turnStartTime: number): number {
  const elapsed = (Date.now() - turnStartTime) / 1000;
  const remaining = drawtime - elapsed;
  const ratio = remaining / drawtime;

  if (ratio > 0.8) return 300;
  if (ratio > 0.6) return 200;
  if (ratio > 0.4) return 100;
  if (ratio > 0.2) return 50;
  return 0;
}

export const handleChat = (data: any, ws: CustomWebSocket) => {
  const userId = ws.userId;
  const { message, roomId } = data;

  if (!roomId) {
    ws.send(
      JSON.stringify({
        event: "ERROR",
        data: { message: "roomId is required" },
      }),
    );
    return;
  }

  const room = ROOMS[roomId];
  if (!room) return;

  const user = room.users.find((u) => u.id === userId);
  if (!user) {
    ws.send(
      JSON.stringify({
        event: "ERROR",
        data: { message: "user not found" },
      }),
    );
    return;
  }

  const isDrawer = room.activeDrawerId === userId;
  const alreadyGuessed = room.guessedUsers.includes(userId);
  const isCorrectGuess =
    room.phase === "drawing" &&
    !isDrawer &&
    !alreadyGuessed &&
    room.currentWord &&
    message.trim().toLowerCase() === room.currentWord.toLowerCase();

  if (isCorrectGuess) {
    const points = getTimeBasedPoints(
      room.gameSettings.drawtime,
      room.turnStartTime!,
    );
    room.guessedUsers.push(userId);
    user.point += points;

    room.users.forEach(({ ws: clientWs }) => {
      clientWs.send(
        JSON.stringify({
          event: "CORRECT_GUESS",
          data: {
            userId,
            username: user.username,
            points,
            guessedUsers: room.guessedUsers,
            users: room.users.map(({ ws: _, ...rest }) => rest),
          },
        }),
      );
    });

    const systemChat = {
      type: "system",
      message: `${user.username} guessed the word! +${points} pts`,
    };
    room.users.forEach(({ ws: clientWs }) => {
      clientWs.send(
        JSON.stringify({
          event: "CHAT",
          data: { chat: systemChat },
        }),
      );
    });

    const guessers = room.users.filter((u) => u.id !== room.activeDrawerId);
    const allGuessed = guessers.every((u) => room.guessedUsers.includes(u.id));

    if (allGuessed) {
      endTurn(room, roomId);
    }

    return;
  }

  room.users.forEach(({ ws: clientWs }) => {
    clientWs.send(
      JSON.stringify({
        event: "CHAT",
        data: {
          chat: {
            type: "user",
            message,
            userId,
            username: user.username,
          },
        },
      }),
    );
  });
};

export function endTurn(room: any, roomId: string) {
  if (room.autoAdvanceTimer) {
    clearTimeout(room.autoAdvanceTimer);
    room.autoAdvanceTimer = null;
  }

  const drawer = room.users.find((u) => u.id === room.activeDrawerId);
  if (drawer) {
    drawer.point += room.guessedUsers.length * 75;
  }

  room.phase = "turn_end";

  room.users.forEach(({ ws: clientWs }) => {
    clientWs.send(
      JSON.stringify({
        event: "TURN_END",
        data: {
          word: room.currentWord,
          guessedUsers: room.guessedUsers,
          users: room.users.map(({ ws: _, ...rest }) => rest),
        },
      }),
    );
  });

  const revealChat = {
    type: "system",
    message: `The word was: ${room.currentWord}`,
  };
  room.users.forEach(({ ws: clientWs }) => {
    clientWs.send(
      JSON.stringify({
        event: "CHAT",
        data: { chat: revealChat },
      }),
    );
  });

  const { handleNextTurn } = require("./next-turn");
  room.autoAdvanceTimer = setTimeout(() => {
    room.autoAdvanceTimer = null;
    handleNextTurn(
      { roomId },
      { userId: room.activeDrawerId, send: () => {} } as any,
    );
  }, 3000);
}
