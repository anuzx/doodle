import { useEffect, useRef, useState, type FC } from "react";
import { useSearchParams } from "react-router-dom";
import { useWS } from "../context/WsContext";
import Home from "./Home";
import LeaderBoard from "../components/LeaderBoard";
import ChatBox from "../components/ChatBox";
import Canvas from "../components/Canvas";
import RoundBar from "../components/RoundBar";
import Game from "../components/Game";
import Tool from "../components/Tool";
import Button from "../components/Button";

const Room: FC = () => {
  const [searchParams] = useSearchParams();
  const roomId = searchParams.get("roomId");
  const { ws, users, connect } = useWS();
  const username = localStorage.getItem("name");
  const wsRef = useRef<WebSocket | null>(null);
  const [start, setStart] = useState<boolean>(false);
  const canvasRef = useRef<{
    clear: () => void;
    undo: () => void;
  } | null>(null);
  
  const [gameSettings, setGameSettings] = useState({
    players: "8",
    language: "English",
    drawtime: "80",
    rounds: "3",
    wordCount: "3",
    hints: "1",
  });

  wsRef.current = ws;
  const handleCopy = async () => {
    await navigator.clipboard.writeText(
      `http://localhost:5173/room?roomId=${roomId}`,
    );
    alert("copied room link to clipboard!");
  };

  useEffect(() => {
    if (!ws && username && roomId) {
      connect(roomId, username);
    }
  }, []);

  if (!username || !roomId) {
    return <Home />;
  }

  return (
    <div className="flex justify-center items-center h-screen">
      <div className="flex flex-col">
        <RoundBar gameSettings={gameSettings} start={start} />
        <div className="flex items-stretch gap-2">
          <LeaderBoard users={users} />
          <div className="flex flex-col items-center">
            {start ? (
              <Canvas ref={canvasRef}/>
            ) : (
              <Game
                gameSettings={gameSettings}
                setGameSettings={setGameSettings}
              />
            )}
            <div className="mt-2 flex w-full justify-end">
              {start ? (
                <Tool canvasRef={canvasRef} />
              ) : (
                <Button
                  fxn={handleCopy}
                  ws={wsRef.current}
                  setStart={setStart}
                  gameSetting={gameSettings}
                />
              )}
            </div>
          </div>
          <ChatBox ws={wsRef.current} roomId={roomId} />
        </div>
      </div>
    </div>
  );
};

export default Room;
