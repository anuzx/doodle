import { WebSocketServer } from "ws";
import { handleJoin } from "./events/join-room";
import { ROOM } from "./store";
import type { CustomWebSocket } from "./type";

const wss = new WebSocketServer({ port: 3000 });

wss.on("connection", (ws: CustomWebSocket) => {
  console.log("ws server connected...");
  ws.on("message", (raw) => {
    let parsed;

    try {
      parsed = JSON.parse(raw.toString());
    } catch (error) {
      console.log("invalid message");
    }

    const { event, data } = parsed;

    switch (event) {
      case "JOIN": {
        handleJoin(data, ws);
        break;
      }
    }
  });

  ws.on("close", () => {
    const userId = ws.userId;

    if (!userId) {
      return;
    }

    for (const roomId in ROOM) {
      ROOM[roomId] = ROOM[roomId]!.filter((u) => u.ws != ws);

      console.log(`User ${userId} removed from board ${roomId}`);

      ROOM[roomId].forEach(({ ws: clientWs }) => {
        clientWs.send(
          JSON.stringify({
            event: "LEAVE",
            data: {
              userId,
            },
          }),
        );
      });
    }
  });
});
