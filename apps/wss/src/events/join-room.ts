import { ROOMS } from "../store";
import type { CustomWebSocket } from "types";

export const handleJoin = (data: any, ws: CustomWebSocket) => {
  const { roomId, username } = data;
  const userId = crypto.randomUUID();
  ws.userId = userId;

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
    ROOMS[roomId] = { users: [], strokes: [], activeDrawerId: null };
  }

  const room = ROOMS[roomId];
  const isFirst = room.users.length === 0;
  const userType = isFirst ? "admin" : "member";

  ws.type = userType;

  room.users.push({
    id: userId,
    username,
    ws,
    type: userType,
    point: 0,
    position: room.users.length,
  });

  // Broadcast JOIN to everyone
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
            position: room.users.length,
          },
        },
      }),
    );
  });

  // Send initial state to joining user
  ws.send(
    JSON.stringify({
      event: "INITIAL_STATE",
      data: {
        userId,
        users: room.users.map(({ ws: _, ...rest }) => rest),
        strokes: room.strokes,
        activeDrawerId: room.activeDrawerId,
      },
    }),
  );
};
