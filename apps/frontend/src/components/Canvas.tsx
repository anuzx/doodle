import {
  useRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  forwardRef,
} from "react";
import { useWS } from "../context/WsContext";
import { useSearchParams } from "react-router-dom";

interface CanvasProps {
  strokeColor?: string;
  strokeWidth?: number;
}

const Canvas = forwardRef<{ clear: () => void; undo: () => void }, CanvasProps>(
  ({ strokeColor = "#000000", strokeWidth = 4 }, ref) => {
    const [searchParams] = useSearchParams();
    const roomId = searchParams.get("roomId");
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const isDrawing = useRef(false);
    const currentPoints = useRef<{ x: number; y: number }[]>([]);
    const {
      ws,
      strokes,
      activeDrawerId,
      userId,
      phase,
    } = useWS();
    const isMyTurn = activeDrawerId === userId && phase === "drawing";

    const redraw = useCallback(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const stroke of strokes) {
        if (stroke.points.length === 0) continue;
        ctx.beginPath();
        ctx.strokeStyle = stroke.color;
        ctx.lineWidth = stroke.width;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
        for (let i = 1; i < stroke.points.length; i++) {
          ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
        }
        ctx.stroke();
      }
    }, [strokes]);

    useEffect(() => {
      redraw();
    }, [redraw]);

    const sendStroke = useCallback(
      (stroke: {
        points: { x: number; y: number }[];
        color: string;
        width: number;
      }) => {
        if (!ws || !roomId) return;
        ws.send(
          JSON.stringify({
            event: "STROKE",
            data: { roomId, stroke },
          }),
        );
      },
      [ws, roomId],
    );

    useImperativeHandle(ref, () => ({
      clear: () => {
        if (!ws || !roomId || !isMyTurn) return;
        ws.send(
          JSON.stringify({
            event: "CLEAR",
            data: { roomId },
          }),
        );
      },
      undo: () => {
        if (!ws || !roomId || !isMyTurn) return;
        ws.send(
          JSON.stringify({
            event: "UNDO",
            data: { roomId },
          }),
        );
      },
    }));

    const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      return {
        x: (e.clientX - rect.left) * (e.currentTarget.width / rect.width),
        y: (e.clientY - rect.top) * (e.currentTarget.height / rect.height),
      };
    };

    return (
      <div className="flex flex-col items-center">
        <div className="w-3xl h-[65vh] bg-white border-2 border-black">
          <canvas
            ref={canvasRef}
            width={768}
            height={488}
            onPointerDown={(e) => {
              if (!isMyTurn) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              isDrawing.current = true;
              currentPoints.current = [getPoint(e)];
            }}
            onPointerMove={(e) => {
              if (!isDrawing.current || !isMyTurn) return;
              currentPoints.current.push(getPoint(e));
              const ctx = e.currentTarget.getContext("2d");
              if (!ctx || currentPoints.current.length < 2) return;
              const pts = currentPoints.current;
              const p = pts[pts.length - 2];
              const c = pts[pts.length - 1];
              ctx.beginPath();
              ctx.strokeStyle = strokeColor;
              ctx.lineWidth = strokeWidth;
              ctx.lineCap = "round";
              ctx.lineJoin = "round";
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(c.x, c.y);
              ctx.stroke();
            }}
            onPointerUp={() => {
              if (!isDrawing.current || !isMyTurn) return;
              isDrawing.current = false;
              sendStroke({
                points: [...currentPoints.current],
                color: strokeColor,
                width: strokeWidth,
              });
              currentPoints.current = [];
            }}
            style={{ width: "100%", height: "100%", touchAction: "none" }}
          />
        </div>
      </div>
    );
  },
);

export default Canvas;