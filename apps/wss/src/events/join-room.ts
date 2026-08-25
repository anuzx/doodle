import { ROOM } from "../store";
import type { CustomWebSocket } from "types";

export const handleJoin = (data: any, ws: CustomWebSocket) => {
  const { roomId, username } = data;
  const userId = crypto.randomUUID();
  ws.userId = userId;

  if (!roomId) {
    ws.send(
      JSON.stringify({
        event: "ERROR",
        data: {
          message: "roomId is required",
        },
      }),
    );
  }

  if (!ROOM[roomId]) {
    ROOM[roomId] = [];
  }

  const alreadyPresent = ROOM[roomId].find((u) => u.id === userId);

  const isFirst = ROOM[roomId].length === 0;

  const userType = isFirst ? "admin" : "member";

  ws.type = userType;

  if (!alreadyPresent) {
    ROOM[roomId].push({
      id: userId,
      username,
      ws,
      type: userType,
      points: 0,
    });
  }

  ROOM[roomId].forEach(({ ws: clientWs }) => {
    clientWs.send(
      JSON.stringify({
        event: "JOIN",
        data: {
          user: {
            id: userId,
            username,
            type: userType,
            point: 0,
          },
        },
      }),
    );
  });

  ws.send(
    JSON.stringify({
      event: "INITIAL_STATE",
      data: {
        users: ROOM[roomId].map(({ ws: _, ...rest }) => rest),
      },
    }),
  );
};
