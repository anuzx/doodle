import type { CustomWebSocket } from "types";
import { ROOMS, getRandomWords } from "../store";

export const handleGameStart = (data: any, ws: CustomWebSocket) => {
  const userId = ws.userId;
  const { roomId, gameSettings } = data;

  if (!roomId) return;

  const room = ROOMS[roomId];
  if (!room) return;

  const user = room.users.find((u) => u.id === userId);
  if (!user || user.type !== "admin") return;
  if (room.users.length < 2) return;

  room.gameSettings = {
    drawtime: parseInt(gameSettings?.drawtime) || 80,
    rounds: parseInt(gameSettings?.rounds) || 3,
    wordCount: parseInt(gameSettings?.wordCount) || 3,
  };

  room.totalRounds = room.gameSettings.rounds;
  room.currentRound = 1;
  room.strokes = [];
  room.phase = "word_selection";

  room.drawOrder = [...room.lateJoinersNextRound];
  for (let i = room.users.length - 1; i >= 0; i--) {
    const u = room.users[i]!;
    if (!room.drawOrder.includes(u.id)) {
      room.drawOrder.push(u.id);
    }
  }
  room.drawIndex = 0;
  room.lateJoinersNextRound = [];

  room.users.forEach((u) => {
    u.point = 0;
  });

  const firstDrawerId = room.drawOrder[room.drawIndex];
  room.activeDrawerId = firstDrawerId!;

  const wordOptions = getRandomWords(room.gameSettings.wordCount);
  room.wordOptions = wordOptions;
  room.currentWord = null;
  room.guessedUsers = [];
  room.strokes = [];

  room.users.forEach(({ ws: clientWs }) => {
    clientWs.send(
      JSON.stringify({
        event: "GAME_STARTED",
        data: {
          activeDrawerId: firstDrawerId,
          drawOrder: room.drawOrder.map((id) => {
            const u = room.users.find((u) => u.id === id);
            return { id, username: u?.username };
          }),
          currentRound: room.currentRound,
          totalRounds: room.totalRounds,
          users: room.users.map(({ ws: _, ...rest }) => rest),
        },
      }),
    );
  });

  const drawer = room.users.find((u) => u.id === firstDrawerId);
  if (drawer) {
    drawer.ws.send(
      JSON.stringify({
        event: "WORD_OPTIONS",
        data: { words: wordOptions },
      }),
    );
  }
};
