import type WebSocket from "ws";

export type userType = "member" | "admin";

export interface CustomWebSocket extends WebSocket {
  userId: string;
  type: "member" | "admin";
}

export interface User {
  id: string;
  username: string;
  type: userType;
  ws: CustomWebSocket;
  point: number;
  position: number;
  turn?: boolean;
}
