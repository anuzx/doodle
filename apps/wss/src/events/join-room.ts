import { ROOMS } from "../store";
import type { CustomWebSocket } from "types";

export const handleJoin = (data: any, ws: CustomWebSocket) => {
  const { roomId, username } = data;
  const userId = crypto.randomUUID();
  ws.userId = userId;
  ws.username = username;

  if (!roomId) {
    ws.send(
      JSON.stringify({
        event: "ERROR",
        data: { message: "roomId is required" },
      }),
    );
    return;
  }

  if (!ROOMS[roomId]) {
    ROOMS[roomId] = {
      users: [],
      strokes: [],
      activeDrawerId: null,
      phase: "lobby",
      gameSettings: { drawtime: 80, rounds: 3, wordCount: 3 },
      currentRound: 0,
      totalRounds: 3,
      currentWord: null,
      wordOptions: [],
      turnStartTime: null,
      guessedUsers: [],
      drawOrder: [],
      drawIndex: 0,
      lateJoinersNextRound: [],
      autoAdvanceTimer: null,
    };
  }

  const room = ROOMS[roomId];
  const isFirst = room.users.length === 0;
  const userType = isFirst ? "admin" : "member";

  ws.type = userType;

  const userPosition = room.users.length;

  room.users.push({
    id: userId,
    username,
    ws,
    type: userType,
    point: 0,
    position: userPosition,
  });

  if (room.phase !== "lobby") {
    room.lateJoinersNextRound.push(userId);
  }

  const joinChat = {
    type: "system",
    message: `${username} joined the room`,
  };

  room.users.forEach(({ ws: clientWs }) => {
    clientWs.send(
      JSON.stringify({
        event: "JOIN",
        data: {
          user: {
            id: userId,
            username,
            type: userType,
            point: 0,
            position: userPosition,
          },
          chat: joinChat,
        },
      }),
    );
  });

  ws.send(
    JSON.stringify({
      event: "INITIAL_STATE",
      data: {
        userId,
        users: room.users.map(({ ws: _, ...rest }) => rest),
        strokes: room.strokes,
        activeDrawerId: room.activeDrawerId,
        phase: room.phase,
        gameSettings: room.gameSettings,
        currentRound: room.currentRound,
        totalRounds: room.totalRounds,
        currentWord: room.currentWord,
        wordOptions: room.wordOptions,
        guessedUsers: room.guessedUsers,
        drawOrder: room.drawOrder,
        drawIndex: room.drawIndex,
      },
    }),
  );
};
