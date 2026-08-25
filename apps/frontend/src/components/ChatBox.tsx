const ChatBox = () => {
  return (
    <div className="bg-white border-2 min-h-100 flex flex-col p-4">
      <div className="mt-auto flex justify-center items-end">
        <input
          className="border-2 px-2 m-0"
          placeholder="Type your guess here..."
        ></input>
      </div>
    </div>
  );
};

export default ChatBox;
