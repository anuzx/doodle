import React, { useCallback, useContext, useState } from "react";

type SafeUser = {
  id: string;
  username: string;
  type: string;
  point: number;
  position: number;
};

type Chat = {
  type: "user" | "system";
  userId?: string;
  username?: string;
  message: string;
};

type Stroke = {
  points: { x: number; y: number }[];
  color: string;
  width: number;
  userId: string;
};

type GameSettings = {
  drawtime: number;
  rounds: number;
  wordCount: number;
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
  phase: string;
  gameSettings: GameSettings;
  currentRound: number;
  totalRounds: number;
  wordOptions: string[];
  wordLength: number;
  wordHint: string[];
  currentWord: string | null;
  guessedUsers: string[];
  turnStartTime: number | null;
  drawtime: number;
  winner: { id: string; username: string; point: number } | null;
  systemMessage: string | null;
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
  const [gameStarted, setGameStarted] = useState(false);
  const [phase, setPhase] = useState("lobby");
  const [gameSettings, setGameSettings] = useState<GameSettings>({
    drawtime: 80,
    rounds: 3,
    wordCount: 3,
  });
  const [currentRound, setCurrentRound] = useState(1);
  const [totalRounds, setTotalRounds] = useState(3);
  const [wordOptions, setWordOptions] = useState<string[]>([]);
  const [wordLength, setWordLength] = useState(0);
  const [wordHint, setWordHint] = useState<string[]>([]);
  const [currentWord, setCurrentWord] = useState<string | null>(null);
  const [guessedUsers, setGuessedUsers] = useState<string[]>([]);
  const [turnStartTime, setTurnStartTime] = useState<number | null>(null);
  const [drawtime, setDrawtime] = useState(80);
  const [winner, setWinner] = useState<{
    id: string;
    username: string;
    point: number;
  } | null>(null);
  const [systemMessage, setSystemMessage] = useState<string | null>(null);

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
        setPhase(data.phase || "lobby");
        setGameSettings(data.gameSettings);
        setCurrentRound(data.currentRound || 1);
        setTotalRounds(data.totalRounds || 3);
        setWordOptions(data.wordOptions || []);
        setGuessedUsers(data.guessedUsers || []);
        if (data.phase !== "lobby") {
          setGameStarted(true);
        }
      }

      if (event === "JOIN") {
        setUsers((prev) => [...prev, data.user]);
        if (data.chat) setChat((prev) => [...prev, data.chat]);
      }

      if (event === "LEAVE") {
        setUsers((prev) => prev.filter((u) => u.id !== data.userId));
        if (data.chat) setChat((prev) => [...prev, data.chat]);
      }

      if (event === "ADMIN_CHANGED") {
        setUsers((prev) =>
          prev.map((u) =>
            u.id === data.newAdmin_userId ? { ...u, type: "admin" } : u,
          ),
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

      if (event === "CLEAR") {
        setStrokes([]);
      }

      if (event === "GAME_STARTED") {
        setStrokes([]);
        setActiveDrawerId(data.activeDrawerId);
        setGameStarted(true);
        setPhase("word_selection");
        setCurrentRound(data.currentRound);
        setTotalRounds(data.totalRounds);
        setUsers(data.users);
      }

      if (event === "WORD_OPTIONS") {
        setWordOptions(data.words);
        setPhase("word_selection");
      }

      if (event === "DRAW_START") {
        setActiveDrawerId(data.activeDrawerId);
        setCurrentWord(data.currentWord || "");
        setWordLength(data.wordLength);
        setWordHint(data.wordHint);
        setTurnStartTime(data.turnStartTime);
        setDrawtime(data.drawtime);
        setCurrentRound(data.currentRound);
        setTotalRounds(data.totalRounds);
        setPhase("drawing");
        setGuessedUsers([]);
        setStrokes([]);
        setChat([]);
      }

      if (event === "DRAW_TURN") {
        setActiveDrawerId(data.activeDrawerId);
        setCurrentRound(data.currentRound);
        setTotalRounds(data.totalRounds);
        setPhase("word_selection");
        if (data.chat) setChat((prev) => [...prev, data.chat]);
      }

      if (event === "CORRECT_GUESS") {
        setGuessedUsers(data.guessedUsers);
        setUsers(data.users);
      }

      if (event === "TURN_END") {
        setPhase("turn_end");
        setUsers(data.users);
      }

      if (event === "ROUND_END") {
        setCurrentRound(data.currentRound);
        setTotalRounds(data.totalRounds);
        setUsers(data.users);
        if (data.chat) setChat((prev) => [...prev, data.chat]);
      }

      if (event === "GAME_OVER") {
        setPhase("game_over");
        setUsers(data.users);
        setWinner(data.winner);
        if (data.chat) setChat((prev) => [...prev, data.chat]);
      }

      if (event === "ERROR") {
        setSystemMessage(data.message);
        setTimeout(() => setSystemMessage(null), 3000);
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
    setPhase("lobby");
    setWinner(null);
    setChat([]);
    setCurrentWord(null);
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
        phase,
        gameSettings,
        currentRound,
        totalRounds,
        wordOptions,
        wordLength,
        wordHint,
        currentWord,
        guessedUsers,
        turnStartTime,
        drawtime,
        winner,
        systemMessage,
      }}
    >
      {children}
    </WsContext.Provider>
  );
};
