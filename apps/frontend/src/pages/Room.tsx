import { useEffect, type FC } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import { useWS } from "../context/WsContext";
import Home from "./Home";

const Room: FC = () => {
  const [searchParams] = useSearchParams();
  const roomId = searchParams.get("roomId");
  const { ws, users, connect, disconnect } = useWS();
  const username = localStorage.getItem("name");

  const handleCopy = async () => {
    await navigator.clipboard.writeText(
      `http://localhost:5173/room/?roomId=${roomId}`,
    );
    alert("copied !!");
  };

  useEffect(() => {
    if (!ws) {
      connect(roomId, username);
    }
  }, []);

  if (!username || !roomId) {
    return <Home/>;
  }

  return (
    <div className="flex-col justify-center items-center">
      <div className="w-2xl h-100 bg-amber-50 border-2 border-bg-black ">
        {users.map((u) =>
          JSON.stringify({ username: u.username, type: u.type }),
        )}
      </div>
      <div>
        <button className="bg-green-400 text-amber-50 p-2 hover:bg-green-500">
          Start!
        </button>
        <button
          onClick={handleCopy}
          className="bg-blue-400 text-white p-2 hover:bg-blue-500"
        >
          Invite
        </button>
      </div>
    </div>
  );
};

export default Room;
