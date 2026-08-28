import ownerGif from "../assets/owner.gif";
import { useWS } from "../context/WsContext";
import pencil from "../assets/pen.gif"

type LeaderBoardUser = {
  id: string;
  username: string;
  type: string;
  point: number;
  position: number;
};

const LeaderBoard = ({ users }: { users: LeaderBoardUser[] }) => {
  const { userId, activeDrawerId, guessedUsers } = useWS();

  const sorted = [...users].sort((a, b) => b.point - a.point);

  return (
    <div className="h-100 flex flex-col mx-1.5">
      <div className="flex flex-col gap-2">
        {sorted.map((u, index) => {
          const you = u.id === userId;
          const isDrawing = u.id === activeDrawerId;
          const hasGuessed = guessedUsers.includes(u.id);

          return (
            <div
              key={u.id}
              className={`flex items-center justify-between p-2 ${
                you ? "bg-white" : "bg-gray-100"
              } ${hasGuessed ? "bg-green-100" : ""}`}
            >
              <div className="flex items-center gap-2">
                <span className="font-bold">#{index + 1}</span>
                <span className="text-blue-400 font-bold">
                  {u.username} {you ? "(You)" : ""}
                </span>
                {u.type === "admin" && (
                  <img
                    src={ownerGif}
                    className="text-xs px-1.5 py-0.5 rounded"
                  />
                )}
                {isDrawing && (
                  <img src={ pencil} className="text-xs h-8 w-8" /> 
                )}
                {hasGuessed && (
                  <span className="text-xs bg-green-200 px-1 rounded">
                    Guessed
                  </span>
                )}
              </div>
              <span className="font-bold">{u.point} pts</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default LeaderBoard;
