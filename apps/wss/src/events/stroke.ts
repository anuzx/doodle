import type { CustomWebSocket } from "types";
import { ROOMS } from "../store";

export const handleStroke = (data: any, ws: CustomWebSocket) => {
  const { roomId, stroke } = data;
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

  const strokeData = {
    points: stroke.points,
    color: stroke.color,
    width: stroke.width,
    userId,
  };

  room.strokes.push(strokeData);

  room.users.forEach(({ ws: clientWs }) => {
    clientWs.send(
      JSON.stringify({
        event: "STROKE",
        data: { stroke: strokeData },
      }),
    );
  });
};
