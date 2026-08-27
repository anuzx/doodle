import type { RoomState } from "types";

export const ROOMS: Record<string, RoomState> = {
  /**
   *
   roomId : {
    users:{  id: string; username: string; type: "member" | "admin"; ws: WebSocket; points: number; turn?: boolean;}[],
    strokes:{
     points: { x: number; y: number }[];
     color: string;
     width: number;
     userId: string;
    },
    activeDrawerId : string | null
   }
   */
};

export const words = [
  // 3 letters
  "cat", "dog", "sun", "run", "car", "map", "red", "box",

  // 4 letters
  "tree", "book", "fish", "moon", "star", "game", "home", "blue",

  // 5 letters
  "apple", "grape", "chair", "house", "plant", "water", "bread", "smile",

  // 6 letters
  "banana", "orange", "guitar", "rabbit", "castle", "flower", "planet", "school"
];
