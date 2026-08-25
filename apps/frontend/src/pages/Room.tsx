import { useEffect, useRef, type FC } from "react";
import { useSearchParams } from "react-router-dom";
import { useWS } from "../context/WsContext";
import Home from "./Home";
import LeaderBoard from "../components/LeaderBoard";
import ChatBox from "../components/ChatBox";
import Canvas from "../components/Canvas";

const Room: FC = () => {
  const [searchParams] = useSearchParams();
  const roomId = searchParams.get("roomId");
  const { ws, users, connect } = useWS();
  const username = localStorage.getItem("name");
  const wsRef = useRef<WebSocket | null>(null);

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
      <div className="flex items-stretch">
        <LeaderBoard users={users} />
        <div className="flex flex-col items-center">
          <Canvas />
          <div className="mt-2 flex w-full">
            <button className="bg-green-400 text-amber-50 p-2 hover:bg-green-500 flex-1 text-3xl font-bold">
              Start!
            </button>
            <button
              onClick={handleCopy}
              className="bg-blue-400 text-white p-2 hover:bg-blue-500 flex-1 text-3xl font-bold"
            >
              Invite
            </button>
          </div>
        </div>
        <ChatBox ws={wsRef.current} roomId={roomId} />
      </div>
    </div>
  );
};

export default Room;
