import type { CustomWebSocket } from "types";
import { ROOMS } from "../store";

export const handleCancel = (data: any, ws: CustomWebSocket) => {
  const { roomId } = data;
  const userId = ws.userId;

  const room = ROOMS[roomId];
  if (!room) return;

  if (room.activeDrawerId !== userId) {
    ws.send(
      JSON.stringify({
        event: "ERROR",
        data: { message: "You are not the active drawer" },
      }),
    );
    return;
  }

  room.strokes = [];

  room.users.forEach(({ ws: clientWs }) => {
    clientWs.send(
      JSON.stringify({
        event: "CANCEL",
        data: {},
      }),
    );
  });
};