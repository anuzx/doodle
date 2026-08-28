import { WebSocketServer } from "ws";
import { handleJoin } from "./events/join-room";
import { ROOMS } from "./store";
import type { CustomWebSocket } from "types";
import { handleGameStart } from "./events/game-start";
import { handleChat, endTurn } from "./events/chat";
import { handleStroke } from "./events/stroke";
import { handleUndo } from "./events/undo";
import { handleClear } from "./events/clear";
import { handleWordSelect } from "./events/word-select";
import { handleNextTurn } from "./events/next-turn";

const wss = new WebSocketServer({ port: 3000 });

wss.on("connection", (ws: CustomWebSocket) => {
  console.log("ws server connected...");
  ws.on("message", (raw) => {
    let parsed;
    try {
      parsed = JSON.parse(raw.toString());
    } catch (error) {
      console.log("invalid message");
      return;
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
      case "CLEAR":
        handleClear(data, ws);
        break;
      case "WORD_SELECTED":
        handleWordSelect(data, ws);
        break;
      case "NEXT_TURN":
        handleNextTurn(data, ws);
        break;
    }
  });

  ws.on("close", () => {
    const userId = ws.userId;
    const role = ws.type;
    const username = ws.username;

    if (!userId || !role) return;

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
        if (room.phase === "drawing" || room.phase === "word_selection") {
          endTurn(room, roomId);
        } else if (room.phase === "turn_end" && room.autoAdvanceTimer) {
          clearTimeout(room.autoAdvanceTimer);
          room.autoAdvanceTimer = null;
        }
        room.activeDrawerId = null;
      }

      const leaveChat = {
        type: "system",
        message: `${username || "A user"} left the room`,
      };

      room.users.forEach(({ ws: clientWs }) => {
        clientWs.send(
          JSON.stringify({
            event: "LEAVE",
            data: { userId, chat: leaveChat },
          }),
        );
      });

      console.log(`User ${userId} removed from room ${roomId}`);
    }
  });
});