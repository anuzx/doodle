import { useSearchParams } from "react-router-dom";
import { useWS } from "../context/WsContext";

const Button = ({ fxn, ws, gameSettings }) => {
  const { users, userId } = useWS();
  const [searchParams] = useSearchParams();
  const roomId = searchParams.get("roomId");
  const isAdmin = users.find((u) => u.id === userId)?.type === "admin";

  const handleStart = () => {
    if (users.length < 2) {
      alert("You need at least 2 players to start the game!");
      return;
    }

    ws?.send(
      JSON.stringify({
        event: "START",
        data: { roomId, gameSettings },
      }),
    );
  };

  return (
    <>
      <button
        disabled={!isAdmin}
        onClick={handleStart}
        className="bg-green-400 text-amber-50 p-2 hover:bg-green-500 flex-1 text-3xl font-bold disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Start!
      </button>
      <button
        onClick={fxn}
        className="bg-blue-400 text-white p-2 hover:bg-blue-500 flex-1 text-3xl font-bold"
      >
        Invite
      </button>
    </>
  );
};

export default Button;
