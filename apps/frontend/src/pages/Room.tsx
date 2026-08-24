import { useState, type FC } from "react";

const Room: FC = () => {
  const [copied, setCopied] = useState(false);
  const roomId = "qwerty";

  const handleCopy = async () => {
    await navigator.clipboard.writeText(`http://localhost:5173/room/${roomId}`);
    setCopied(true);

    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex-col justify-center items-center">
      <div className="w-2xl h-100 bg-amber-50 border-2 border-bg-black ">
        hhh
      </div>
      <div>
        <button className="bg-green-400 text-amber-50 p-2 hover:bg-green-500">
          Start!
        </button>
        <button
          onClick={handleCopy}
          className="bg-blue-400 text-white p-2 hover:bg-blue-500"
        >
          {copied ? "Copied!" : "Invite"}
        </button>
      </div>
    </div>
  );
};

export default Room;
