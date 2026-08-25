import { useEffect, useRef, type FC } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useWS } from "../context/WsContext";
import { roomId } from "../util/roomId";

const Home: FC = () => {
  const { connect } = useWS();
  const nameRef = useRef<HTMLInputElement | null>(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const wsRef = useRef<WebSocket | null>(null);

  /**
   * create private room
   */
  const handleSubmit = () => {
    const name = nameRef.current.value;
    if (!name) {
      alert("Enter your name");
      return;
    }
    localStorage.setItem("name", name);
    const newRoomId = roomId(); // generate random ID
    navigate(`/room?roomId=${newRoomId}`);
  };

  /**join a private room */
  const handlePlay = () => {
    const roomId = searchParams.get("roomId");
    const username = nameRef.current.value;

    if (!roomId) {
      alert("No server available");
      return;
    }

    if (!username) {
      alert("Please enter your name");
      return;
    }

    localStorage.setItem("name", username);

    connect(roomId, username);
    navigate(`/room?roomId=${roomId}`);
  };

  useEffect(() => {
    return () => {
      wsRef.current?.close();
    };
  }, []);

  return (
    <>
      <div className="flex justify-center items-center h-screen">
        <div className="border-2 border-t-black p-10 bg-blue-800">
          <input
            placeholder="Enter your name"
            ref={nameRef}
            className="border-black border-2 bg-white p-1 "
            defaultValue={localStorage.getItem("name") ?? ""}
          ></input>
          <br />
          <button
            className="border-black border-2 bg-green-400 text-amber-50 p-1.5 w-full hover:bg-green-500"
            onClick={handlePlay}
          >
            Play !
          </button>
          <br />
          <button
            onClick={handleSubmit}
            className="border-black border-2 bg-blue-400 text-amber-50 p-1.5 w-full hover:bg-blue-500"
          >
            Create private room
          </button>
        </div>
      </div>
    </>
  );
};

export default Home;
