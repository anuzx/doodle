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

const words = [
  // 3 letters
  "cat", "dog", "sun", "run", "car", "map",
  "red", "box", "cup", "hat", "pen", "bed",
  "sky", "sea", "key", "fox", "cow", "pig",
  "bus", "egg", "ice", "log", "man", "arm",

  // 4 letters 
  "tree", "book", "fish", "moon", "star", "game",
  "home", "blue", "door", "road", "milk", "rain",
  "wind", "fire", "ship", "bird", "frog", "king",
  "hand", "cake", "ball", "shoe", "lamp", "desk",

  // 5 letters 
  "apple", "grape", "chair", "house", "plant", "water",
  "bread", "smile", "stone", "green", "table", "cloud",
  "river", "beach", "light", "music", "dream", "world",
  "heart", "phone", "train", "horse", "grass", "paper",

  // 6 letters
  "banana", "orange", "guitar", "rabbit", "castle", "flower",
  "planet", "school", "friend", "garden", "purple", "winter",
  "summer", "bridge", "forest", "rocket", "coffee", "pencil",
  "button", "window", "camera", "circle", "yellow", "market"
];

export function getRandomWords(count: number): string[] {
  const shuffled = [...words].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}