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
