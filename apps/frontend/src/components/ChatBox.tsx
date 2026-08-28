import { useRef, useEffect, useState } from "react";
import { useWS } from "../context/WsContext";

const ChatBox = ({ ws, roomId }) => {
  const { chat, userId } = useWS();
  const messageRef = useRef<HTMLInputElement | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat]);

  const handleSend = () => {
    if (!messageRef.current.value.trim() || !ws) return;
    ws.send(
      JSON.stringify({
        event: "CHAT",
        data: { roomId, message: messageRef.current.value.trim() },
      }),
    );
    messageRef.current.value = "";
  };

  return (
    <div className="w-72 h-[75vh] bg-white border-2 border-black flex flex-col">
      <div className="flex-1 overflow-y-auto space-y-1">
        {chat.map((c, i) => {
          if (c.type === "system") {
            return (
              <div
                key={i}
                className="text-center text-xs text-gray-500 italic py-1"
              >
                {c.message}
              </div>
            );
          }
          const isMe = c.userId === userId;
          return (
            <div
              key={i}
              className={`flex ${isMe ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`w-full px-3 py-1.5 ${
                  isMe ? "bg-gray-200" : "bg-white"
                }`}
              >
                <div className="flex items-center gap-1">
                  <p className="text-sm font-bold">
                    {c.username}:
                  </p>
                  <p className="text-sm">
                    {c.message}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>
      <div className="border-t p-2">
        <input
          ref={messageRef}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          className="w-full border px-2 py-1 text-sm"
          placeholder="Type your guess here..."
        />
      </div>
    </div>
  );
};

export default ChatBox;
