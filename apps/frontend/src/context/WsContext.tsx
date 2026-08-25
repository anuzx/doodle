import React, { useCallback, useContext, useState } from "react";

type SafeUser = {
  id: string;
  username: string;
  type: string;
  point: number;
  position:number
};

type WsContextType = {
  ws: WebSocket | null;
  users: SafeUser[];
  connect: (roomId: string, username: string) => void;
  disconnect: () => void;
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
    };

    setWs(socket);
  }, []);

  const disconnect = useCallback(() => {
    ws?.close();
    setWs(null);
    setUsers([]);
  }, [ws]);

  return (
    <WsContext.Provider value={{ ws, users, connect, disconnect }}>
      {children}
    </WsContext.Provider>
  );
};
