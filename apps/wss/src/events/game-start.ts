import type { CustomWebSocket } from "types";
import { ROOMS } from "../store";

export const handleGameStart = (data: any, ws: CustomWebSocket) => {
  const userId = ws.userId;
  const { roomId } = data;

  if (!roomId) return;

  const room = ROOMS[roomId];
  if (!room) return;

  const user = room.users.find((u) => u.id === userId);
  if (!user || user.type !== "admin") return;

  // Reset strokes for new game
  room.strokes = [];
  room.activeDrawerId = userId;

  // Broadcast GAME_STARTED to all users
  room.users.forEach(({ ws: clientWs }) => {
    clientWs.send(JSON.stringify({
      event: "GAME_STARTED",
      data: {
        activeDrawerId: room.activeDrawerId,
      },
    }));
  });
};
