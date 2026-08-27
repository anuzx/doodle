import {
  useRef,
  useCallback,
  useImperativeHandle,
  forwardRef,
  useState,
} from "react";
import { useWS } from "../context/WsContext";
import { useSearchParams } from "react-router-dom";

interface Stroke {
  points: { x: number; y: number }[];
  color: string;
  width: number;
}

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
    const [strokes, setStrokes] = useState<Stroke[]>([]);
    const currentPoints = useRef<{ x: number; y: number }[]>([]);
    const { ws } = useWS();

    ws?.send(
      JSON.stringify({
        event: "STROKE",
        data: {
          roomId,
          stroke: {
            points: strokes.map((s) => s.points),
            color: strokeColor,
            width: strokeWidth,
          },
        },
      }),
    );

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
    }, []);

    useImperativeHandle(ref, () => ({
      clear: () => {
        setStrokes([]);
        redraw();
      },
      undo: () => {
        setStrokes((prevStroke) => prevStroke.slice(0, -1));
        redraw();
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
      <div className="w-3xl h-[65vh] bg-white border-2 border-black">
        <canvas
          ref={canvasRef}
          width={768}
          height={488}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            isDrawing.current = true;
            currentPoints.current = [getPoint(e)];
          }}
          onPointerMove={(e) => {
            if (!isDrawing.current) return;
            currentPoints.current.push(getPoint(e));
            // Draw incrementally for performance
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
            if (!isDrawing.current) return;
            isDrawing.current = false;
            setStrokes((s) => [
              ...s,
              {
                points: [...currentPoints.current],
                color: strokeColor,
                width: strokeWidth,
              },
            ]);
            currentPoints.current = [];
          }}
          style={{ width: "100%", height: "100%", touchAction: "none" }}
        />
      </div>
    );
  },
);

export default Canvas;
