import { useEffect, useState } from "react";
import { useWS } from "../context/WsContext";
import clockGif from "../assets/clock.gif";
import settingGif from "../assets/settings.gif";

const RoundBar = () => {
  const {
    phase,
    currentRound,
    totalRounds,
    drawtime,
    turnStartTime,
    activeDrawerId,
    userId,
    users,
    wordHint,
    currentWord,
    guessedUsers,
  } = useWS();

  const [timeLeft, setTimeLeft] = useState(0);
  const isDrawer = activeDrawerId === userId;
  const drawerName = users.find((u) => u.id === activeDrawerId)?.username;

  useEffect(() => {
    if (phase !== "drawing" || !turnStartTime) {
      setTimeLeft(0);
      return;
    }

    const interval = setInterval(() => {
      const elapsed = (Date.now() - turnStartTime) / 1000;
      const remaining = Math.max(0, drawtime - Math.floor(elapsed));
      setTimeLeft(remaining);
    }, 100);

    return () => clearInterval(interval);
  }, [phase, turnStartTime, drawtime]);

  let statusText = "WAITING";
  if (phase === "word_selection") {
    statusText = isDrawer ? "Choose a word!" : `${drawerName} is choosing...`;
  } else if (phase === "drawing") {
    statusText = isDrawer ? "Draw!" : "Guess the word!";
  } else if (phase === "turn_end") {
    statusText = "Turn over!";
  } else if (phase === "game_over") {
    statusText = "Game Over!";
  }

  const showWordHint = phase === "drawing" && !isDrawer && wordHint.length > 0;
  const showDrawerWord = phase === "drawing" && isDrawer && currentWord;

  return (
    <div className="w-full mb-2">
      <div className="w-full bg-white border-black flex items-center justify-between h-12">
        <div className="flex items-center">
          <div className="relative">
            <img src={clockGif} className="py-2" />
            <span className="absolute inset-0 flex items-center justify-center text-xl font-bold">
              {phase === "drawing"
                ? timeLeft
                : phase === "lobby"
                  ? 0
                  : drawtime}
            </span>
          </div>
          <span className="text-xl font-bold ml-2">
            Round {currentRound} of {totalRounds}
          </span>
        </div>
        {showDrawerWord && (
          <span className="text-xl font-bold text-black">{currentWord}</span>
        )}
        {showWordHint && (
          <span className="text-xl font-bold tracking-widest">{wordHint.join(" ")}</span>
        )}
        {!showDrawerWord && !showWordHint && (
          <span className="font-black font-bold">{statusText}</span>
        )}
        <img src={settingGif} className="text-3xl" />
      </div>
    </div>
  );
};

export default RoundBar;
