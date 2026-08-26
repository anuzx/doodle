const Button = ({ fxn, ws, setStart, gameSetting }) => {
  const handleStart = () => {
    setStart(true);

    ws?.send(
      JSON.stringify({
        event: "START",
        data: { gameSetting },
      }),
    );
  };

  return (
    <>
      <button
        className="bg-green-400 text-amber-50 p-2 hover:bg-green-500 flex-1 text-3xl font-bold"
        onClick={handleStart}
      >
        Start!
      </button>
      <button
        onClick={fxn}
        className="bg-blue-400 text-white p-2 hover:bg-blue-500 flex-1 text-3xl font-bold"
      >
        Invite
      </button>
    </>
  );
};

export default Button;
