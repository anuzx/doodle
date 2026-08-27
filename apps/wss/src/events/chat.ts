import type { CustomWebSocket } from "types";
import { ROOMS } from "../store";

export const handleChat = (data: any, ws: CustomWebSocket) => {
  const userId = ws.userId;
  const { message, roomId } = data;

  if (!roomId) {
    ws.send(
      JSON.stringify({
        event: "ERROR",
        data: {
          message: "roomId is required",
        },
      }),
    );
    return;
  }

  const room = ROOMS[roomId];
  if (!room) {
    return;
  }

  const user = room.users.find((u) => u.id === userId);

  if (!user) {
    ws.send(
      JSON.stringify({
        event: "ERROR",
        data: {
          message: "user not found",
        },
      }),
    );
    return;
  }

  room.users.forEach(({ ws: clientWs }) => {
    clientWs.send(
      JSON.stringify({
        event: "CHAT",
        data: {
          chat: {
            message,
            userId,
            username: user?.username,
          },
        },
      }),
    );
  });
};
