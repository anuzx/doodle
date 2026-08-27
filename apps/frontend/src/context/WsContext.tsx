import React, { useCallback, useContext, useRef, useState } from "react";

type SafeUser = {
  id: string;
  username: string;
  type: string;
  point: number;
  position: number;
};

type Chat = {
  userId: string;
  username: string;
  message: string;
};

type Stroke = {
  points: { x: number; y: number }[];
  color: string;
  width: number;
  userId: string;
};

type WsContextType = {
  ws: WebSocket | null;
  userId: string;
  users: SafeUser[];
  connect: (roomId: string, username: string) => void;
  disconnect: () => void;
  chat: Chat[];
  strokes: Stroke[];
  activeDrawerId: string | null;
  gameStarted: boolean;
};

const WsContext = React.createContext<WsContextType | null>(null);

export const useWS = () => {
  const context = useContext(WsContext);
  if (!context) {
    throw new Error("useWs must be within a WsProvider");
  }
  return context;
};

export const WsProvider = ({ children }) => {
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [users, setUsers] = useState<SafeUser[]>([]);
  const [chat, setChat] = useState<Chat[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [activeDrawerId, setActiveDrawerId] = useState<string | null>(null);
  const [gameStarted, setGameStarted] = useState<boolean>(false);

  const connect = useCallback((roomId: string, username: string) => {
    const socket = new WebSocket("ws://localhost:3000");

    socket.onopen = () => {
      socket.send(
        JSON.stringify({
          event: "JOIN",
          data: { roomId, username },
        }),
      );
    };

    socket.onmessage = (ev) => {
      const { event, data } = JSON.parse(ev.data);

      if (event === "INITIAL_STATE") {
        setUsers(data.users);
        setUserId(data.userId);
        setStrokes(data.strokes || []);
        setActiveDrawerId(data.activeDrawerId);
      }
      if (event === "JOIN") {
        setUsers((prev) => [...prev, data.user]);
      }
      if (event === "LEAVE") {
        setUsers((prev) => prev.filter((u) => u.id !== data.userId));
      }
      if (event === "ADMIN_CHANGED") {
        setUsers((prev) =>
          prev.map((u) => (u.id === data.userId ? { ...u, type: "admin" } : u)),
        );
      }
      if (event === "CHAT") {
        setChat((prev) => [...prev, data.chat]);
      }
      if (event === "STROKE") {
        setStrokes((prev) => [...prev, data.stroke]);
      }
      if (event === "UNDO") {
        setStrokes((prev) => {
          const idx = prev.findLastIndex((s) => s.userId === data.userId);
          if (idx === -1) return prev;
          return [...prev.slice(0, idx), ...prev.slice(idx + 1)];
        });
      }
      if (event === "CANCEL") {
        setStrokes([]);
      }
      if (event === "DRAW_TURN") {
        setActiveDrawerId(data.activeDrawerId);
      }
      if (event === "GAME_STARTED") {
        setStrokes([]);
        setActiveDrawerId(data.activeDrawerId);
        setGameStarted(true);
      }
    };

    setWs(socket);
  }, []);

  const disconnect = useCallback(() => {
    ws?.close();
    setWs(null);
    setUsers([]);
    setStrokes([]);
    setActiveDrawerId(null);
    setGameStarted(false);
  }, [ws]);

  return (
    <WsContext.Provider
      value={{
        ws,
        users,
        connect,
        disconnect,
        chat,
        userId,
        strokes,
        activeDrawerId,
        gameStarted,
      }}
    >
      {children}
    </WsContext.Provider>
  );
};
