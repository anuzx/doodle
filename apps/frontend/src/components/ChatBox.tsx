import { useRef } from "react";
import { useWS } from "../context/WsContext";

const ChatBox = ({ ws, roomId }) => {
  const chatRef = useRef<HTMLInputElement | null>(null);
  const { chat, userId } = useWS();

  const handleKeyDown = (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      ws?.send(
        JSON.stringify({
          event: "CHAT",
          data: { message: chatRef.current.value, roomId },
        }),
      );

      chatRef.current.value = "";
    }
  };

  return (
    <div className="w-80 min-h-100 border-2 flex flex-col bg-gray-50">
      <div className="flex-1 overflow-y-auto flex flex-col gap-2">
        {chat.map((c) => {
          const isOwn = c.userId === userId;
          return (
            <div
              key={`${c.userId}-${c.message}`}
              className={`flex ${isOwn ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`w-full px-3 py-1.5 ${
                  isOwn ? "bg-gray-200" : "bg-white border"
                }`}
              >
                <p className="text-sm">
                  {c.username}: {c.message}
                </p>
              </div>
            </div>
          );
        })}
      </div>
      <div className="border-t p-2">
        <input
          className="w-full border-2 rounded px-2 py-1.5 text-sm outline-none focus:border-blue-400"
          placeholder="Type your guess here..."
          ref={chatRef}
          onKeyDown={handleKeyDown}
        />
      </div>
    </div>
  );
};

export default ChatBox;
