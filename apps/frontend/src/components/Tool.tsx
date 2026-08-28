import { useWS } from "../context/WsContext";
import pencil from "../assets/pen.gif";
import undo from "../assets/undo.gif";
import clear from "../assets/clear.gif";

const Tool = ({ canvasRef }) => {
  const { activeDrawerId, userId, phase } = useWS();
  const canDraw = activeDrawerId === userId && phase === "drawing";

  if (!canDraw) return null;

  return (
    <div className="flex justify-end gap-2">
      <button className="p-2 bg-purple-500">
        <img src={pencil} />
      </button>

      <button
        onClick={() => canvasRef.current?.undo()}
        className="p-2 bg-white hover:bg-gray-300"
      >
        <img src={undo} />
      </button>

      <button
        onClick={() => canvasRef.current?.clear()}
        className="p-2 bg-white hover:bg-gray-300"
      >
        <img src={clear} />
      </button>
    </div>
  );
};

export default Tool;
