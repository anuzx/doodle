import { useWS } from "../context/WsContext";

const GameOver = () => {
  const { users, winner, userId } = useWS();

  const sorted = [...users].sort((a, b) => b.point - a.point);

  return (
    <div className="w-3xl h-[65vh] bg-neutral-700 border-2 border-black flex flex-col items-center justify-center gap-4">
      <h1 className="text-white text-4xl font-bold">Game Over!</h1>
      {winner && (
        <div className="text-green-400 text-3xl font-bold mb-4">
          {winner.username} wins with {winner.point} points!
        </div>
      )}
      <div className="w-full max-w-md">
        {sorted.map((u, index) => {
          const isYou = u.id === userId;
          return (
            <div
              key={u.id}
              className={`flex items-center justify-between p-3 mb-2 ${
                index === 0
                  ? "bg-green-400"
                  : index === 1
                    ? "bg-gray-300"
                    : index === 2
                      ? "bg-orange-300"
                      : "bg-white"
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="font-bold text-xl">#{index + 1}</span>
                <span className="font-bold text-lg">
                  {u.username} {isYou ? "(You)" : ""}
                </span>
              </div>
              <span className="font-bold text-lg">{u.point} pts</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default GameOver;
