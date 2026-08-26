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
        <RoundBar />
        <div className="flex items-stretch gap-2">
          <LeaderBoard users={users} />
          <div className="flex flex-col items-center">
            {start ? <Canvas /> : <Game />}
            <div className="mt-2 flex w-full">
              {start ? <Tool /> : <Button fxn={handleCopy} />}
            </div>
          </div>
          <ChatBox ws={wsRef.current} roomId={roomId} />
        </div>
      </div>
    </div>
  );
};

export default Room;
