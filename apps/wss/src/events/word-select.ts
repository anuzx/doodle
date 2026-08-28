import type { CustomWebSocket } from "types";
import { ROOMS } from "../store";

export const handleWordSelect = (data: any, ws: CustomWebSocket) => {
  const userId = ws.userId;
  const { roomId, word } = data;

  if (!roomId || !word) return;

  const room = ROOMS[roomId];
  if (!room) return;
  if (room.phase !== "word_selection") return;
  if (room.activeDrawerId !== userId) return;
  if (!room.wordOptions.includes(word)) return;

  room.currentWord = word;
  room.phase = "drawing";
  room.turnStartTime = Date.now();
  room.guessedUsers = [];
  room.strokes = [];

  room.users.forEach(({ ws: clientWs }) => {
    clientWs.send(
      JSON.stringify({
        event: "DRAW_START",
        data: {
          activeDrawerId: room.activeDrawerId,
          currentWord: word,
          wordLength: word.length,
          wordHint: word.split("").map(() => "_"),
          turnStartTime: room.turnStartTime,
          drawtime: room.gameSettings.drawtime,
          currentRound: room.currentRound,
          totalRounds: room.totalRounds,
        },
      }),
    );
  });
};