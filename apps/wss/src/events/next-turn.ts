import type { CustomWebSocket } from "types";
import { ROOMS, getRandomWords } from "../store";

export const handleNextTurn = (data: any, ws: CustomWebSocket) => {
  const userId = ws.userId;
  const { roomId } = data;

  if (!roomId) return;

  const room = ROOMS[roomId];
  if (!room) return;
  if (room.phase !== "turn_end") return;

  if (room.autoAdvanceTimer) {
    clearTimeout(room.autoAdvanceTimer);
    room.autoAdvanceTimer = null;
  }

  room.drawIndex++;

  if (room.drawIndex >= room.drawOrder.length) {
    room.currentRound++;

    if (room.currentRound > room.totalRounds) {
      room.phase = "game_over";

      const sorted = [...room.users].sort((a, b) => b.point - a.point);

      const gameOverChat = {
        type: "system",
        message: sorted[0]
          ? `Game Over! ${sorted[0].username} wins with ${sorted[0].point} points!`
          : "Game Over!",
      };

      room.users.forEach(({ ws: clientWs }) => {
        clientWs.send(
          JSON.stringify({
            event: "GAME_OVER",
            data: {
              users: room.users.map(({ ws: _, ...rest }) => rest),
              winner: sorted[0]
                ? {
                    id: sorted[0].id,
                    username: sorted[0].username,
                    point: sorted[0].point,
                  }
                : null,
              chat: gameOverChat,
            },
          }),
        );
      });
      return;
    }

    room.drawOrder = [...room.lateJoinersNextRound];
    for (let i = room.users.length - 1; i >= 0; i--) {
      const u = room.users[i]!;
      if (!room.drawOrder.includes(u.id)) {
        room.drawOrder.push(u.id);
      }
    }
    room.drawIndex = 0;
    room.lateJoinersNextRound = [];

    const roundEndChat = {
      type: "system",
      message: `Round complete! Starting Round ${room.currentRound}`,
    };

    room.users.forEach(({ ws: clientWs }) => {
      clientWs.send(
        JSON.stringify({
          event: "ROUND_END",
          data: {
            currentRound: room.currentRound,
            totalRounds: room.totalRounds,
            users: room.users.map(({ ws: _, ...rest }) => rest),
            chat: roundEndChat,
          },
        }),
      );
    });
  }

  const nextDrawerId = room.drawOrder[room.drawIndex];
  room.activeDrawerId = nextDrawerId!;
  room.strokes = [];
  room.guessedUsers = [];
  room.currentWord = null;

  const wordOptions = getRandomWords(room.gameSettings.wordCount);
  room.wordOptions = wordOptions;
  room.phase = "word_selection";

  const drawer = room.users.find((u) => u.id === nextDrawerId);
  if (drawer) {
    drawer.ws.send(
      JSON.stringify({
        event: "WORD_OPTIONS",
        data: { words: wordOptions },
      }),
    );
  }

  const turnChat = {
    type: "system",
    message: `${drawer?.username}'s turn to draw`,
  };

  room.users.forEach(({ ws: clientWs }) => {
    clientWs.send(
      JSON.stringify({
        event: "DRAW_TURN",
        data: {
          activeDrawerId: nextDrawerId,
          username: drawer?.username,
          currentRound: room.currentRound,
          totalRounds: room.totalRounds,
          chat: turnChat,
        },
      }),
    );
  });
};
