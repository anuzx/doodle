import { useSearchParams } from "react-router-dom";
import { useWS } from "../context/WsContext";

const WordSelect = () => {
  const { ws, wordOptions } = useWS();
  const [searchParams] = useSearchParams();
  const roomId = searchParams.get("roomId");

  const handleSelect = (word: string) => {
    ws?.send(
      JSON.stringify({
        event: "WORD_SELECTED",
        data: { roomId, word },
      }),
    );
  };

  return (
    <div className="w-3xl h-[65vh] bg-neutral-700 border-2 border-black flex flex-col items-center justify-center gap-6">
      <h2 className="text-white text-2xl font-bold">Choose a word to draw</h2>
      <div className="flex gap-4">
        {wordOptions.map((word) => (
          <button
            key={word}
            onClick={() => handleSelect(word)}
            className="bg-white hover:bg-gray-200 text-black font-bold py-4 px-8 text-2xl border-2 border-gray-400 transition-colors"
          >
            {word}
          </button>
        ))}
      </div>
    </div>
  );
};

export default WordSelect;
