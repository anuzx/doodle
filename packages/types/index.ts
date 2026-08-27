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

export interface StrokeData {
  points: { x: number; y: number }[];
  color: string;
  width: number;
  userId: string;
}

export interface RoomState {
  users: User[];
  strokes: StrokeData[];
  activeDrawerId: string | null;
}