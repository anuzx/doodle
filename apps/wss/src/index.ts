import { WebSocketServer } from "ws";
import { handleJoin } from "./events/join-room";
import { ROOMS } from "./store";
import type { CustomWebSocket } from "types";
import { handleGameStart } from "./events/game-start";
import { handleChat } from "./events/chat";
import { handleStroke } from "./events/stroke";
import { handleUndo } from "./events/undo";
import { handleCancel } from "./events/cancel";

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
      case "STROKE":
        handleStroke(data, ws);
        break;
      case "UNDO":
        handleUndo(data, ws);
        break;
      case "CANCEL":
        handleCancel(data, ws);
        break;
    }
  });

  ws.on("close", () => {
    const userId = ws.userId;
    const role = ws.type;

    if (!userId || !role) {
      return;
    }

    for (const roomId in ROOMS) {
      const room = ROOMS[roomId];
      if (!room) continue;

      room.users = room.users.filter((u) => u.id !== userId);

      if (role === "admin" && room.users.length > 0) {
        const newAdmin = room.users[0];
        newAdmin!.type = "admin";
        newAdmin!.ws.type = "admin";

        room.users.forEach(({ ws: clientWs }) => {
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

      if (room.activeDrawerId === userId) {
        room.activeDrawerId = null;
        room.users.forEach(({ ws: clientWs }) => {
          clientWs.send(
            JSON.stringify({
              event: "DRAW_TURN",
              data: { activeDrawerId: null, username: null },
            }),
          );
        });
      }

      room.users.forEach(({ ws: clientWs }) => {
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
