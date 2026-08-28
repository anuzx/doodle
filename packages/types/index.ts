import type WebSocket from "ws";

export type userType = "member" | "admin";

export type GamePhase =
  "lobby" | "word_selection" | "drawing" | "turn_end" | "game_over";

export interface CustomWebSocket extends WebSocket {
  userId: string;
  username: string;
  type: userType;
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

export interface GameSettings {
  drawtime: number;
  rounds: number;
  wordCount: number;
}

export interface RoomState {
  users: User[];
  strokes: StrokeData[];
  activeDrawerId: string | null;
  phase: GamePhase;
  gameSettings: GameSettings;
  currentRound: number;
  totalRounds: number;
  currentWord: string | null;
  wordOptions: string[];
  turnStartTime: number | null;
  guessedUsers: string[];
  drawOrder: string[];
  drawIndex: number;
  lateJoinersNextRound: string[];
  autoAdvanceTimer: ReturnType<typeof setTimeout> | null;
}
