import { WebSocketServer } from "ws";
import { handleJoin } from "./events/join-room";

const wss = new WebSocketServer({ port: 3000 });

wss.on("connection", (ws) => {
  ws.on("message", (data) => {
    let parsed;

    try {
      parsed = JSON.parse(data.toString());
    } catch (error) {
      console.log("invalid message");
    }

    const { event, payload } = parsed;

    switch (event) {
      case "JOIN": {
        handleJoin(wss, payload);
        break;
      }
    }
  });
});
