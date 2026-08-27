import { useWS } from "../context/WsContext";
import pencil from "../assets/pen.gif";
import undo from "../assets/undo.gif";
import clear from "../assets/clear.gif";

const Tool = ({ canvasRef }) => {
  const { activeDrawerId, userId } = useWS();
  const canDraw = activeDrawerId === userId;

  return (
    <div className="flex justify-end gap-2">
      <button
        disabled={!canDraw}
        className="p-2 bg-purple-500 disabled:opacity-0 disabled:cursor-not-allowed"
      >
        <img src={pencil} />
      </button>

      <button
        disabled={!canDraw}
        onClick={() => canvasRef.current?.undo()}
        className="p-2 bg-white hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <img src={undo} />
      </button>

      <button
        disabled={!canDraw}
        onClick={() => canvasRef.current?.clear()}
        className="p-2 bg-white hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <img src={clear} />
      </button>
    </div>
  );
};

export default Tool;
