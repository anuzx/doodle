import ownerGif from "../assets/owner.gif";
import { useWS } from "../context/WsContext";

type LeaderBoardUser = {
  id: string;
  username: string;
  type: string;
  point: number;
  position: number;
};

const LeaderBoard = ({ users }: { users: LeaderBoardUser[] }) => {
  const { userId } = useWS();
  return (
    <div className="h-100 flex flex-col mx-1.5">
      <div className="flex flex-col gap-2">
        {users.map((u, index) => {
          const you = u.id === userId;

          return (
            <div
              key={u.id}
              className="flex items-center justify-between bg-gray-100 p-2"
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
