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

  room.strokes = [];
  room.activeDrawerId = room.users.at(-1)?.id!;

  room.users.forEach(({ ws: clientWs }) => {
    clientWs.send(
      JSON.stringify({
        event: "GAME_STARTED",
        data: {
          activeDrawerId: room.activeDrawerId,
        },
      }),
    );
  });

  room.users.forEach(({ ws: clientWs }) => {
    clientWs.send(
      JSON.stringify({
        event: "DRAW_TURN",
        data: {
          activeDrawerId: room.activeDrawerId,
          username: user.username,
        },
      }),
    );
  });
};
