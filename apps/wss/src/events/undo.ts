import type { CustomWebSocket } from "types";
import { ROOMS } from "../store";

export const handleUndo = (data: any, ws: CustomWebSocket) => {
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
  
  const lastIndex = room.strokes.findLastIndex((s) => s.userId === userId);
  
  if (lastIndex === -1) return;
  room.strokes.splice(lastIndex, 1);
  room.users.forEach(({ ws: clientWs }) => {
    clientWs.send(
      JSON.stringify({
        event: "UNDO",
        data: { userId },
      }),
    );
  });
};