import type WebSocket from "ws";

export type userType = "member" | "admin";

export interface User {
  id: string;
  username: string;
  type: userType;
  ws: WebSocket;
  points: number;
  turn?: boolean;
}
