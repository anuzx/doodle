import { useRef, type FC } from "react";
import { useNavigate } from "react-router-dom";

const Home: FC = () => {
  const nameRef = useRef<HTMLInputElement | null>(null);
  const navigate = useNavigate();

  const handleSubmit = () => {
    localStorage.setItem("name", nameRef.current.value);
    navigate("/room");
  };

  return (
    <>
      <div className="flex justify-center items-center h-screen">
        <div className="border-2 border-t-black p-10 bg-blue-800">
          <input
            placeholder="Enter your name"
            ref={nameRef}
            className="border-black border-2 bg-white p-1 "
          ></input>
          <br />
          <button className="border-black border-2 bg-green-400 text-amber-50 p-1.5 w-full hover:bg-green-500">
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
