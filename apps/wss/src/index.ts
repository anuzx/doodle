import { WebSocketServer } from "ws";
import { handleJoin } from "./events/join-room";
import { ROOM } from "./store";
import type { CustomWebSocket } from "types";
import { handleGameStart } from "./events/game-start";
import { handleChat } from "./events/chat";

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
      case "JOIN":
        handleJoin(data, ws);
        break;
      case "START":
        handleGameStart(data, ws);
        break;
      case "CHAT":
        handleChat(data, ws);
        break;
    }
  });

  ws.on("close", () => {
    const userId = ws.userId;
    const role = ws.type;

    if (!userId || !role) {
      return;
    }

    for (const roomId in ROOM) {
      const room = ROOM[roomId];
      if (!room) continue;

      ROOM[roomId] = room.filter((u) => u.id !== userId);

      if (role === "admin" && ROOM[roomId].length > 0) {
        const newAdmin = ROOM[roomId][0];
        newAdmin!.type = "admin";
        newAdmin!.ws.type = "admin";

        ROOM[roomId].forEach(({ ws: clientWs }) => {
          clientWs.send(
            JSON.stringify({
              event: "ADMIN_CHANGED",
              data: {
                newAdmin_userId: newAdmin!.id,
                newAdmin_username: newAdmin?.username,
              },
            }),
          );
        });
      }

      ROOM[roomId].forEach(({ ws: clientWs }) => {
        clientWs.send(
          JSON.stringify({
            event: "LEAVE",
            data: { userId },
          }),
        );
      });

      console.log(`User ${userId} removed from room ${roomId}`);
    }
  });
});
