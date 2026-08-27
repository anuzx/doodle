import clockGif from "../assets/clock.gif";
import settingGif from "../assets/settings.gif";

const RoundBar = ({ gameSettings, start }) => {
  return (
    <div className="w-full bg-white border-black flex items-center justify-between h-12 mb-2">
      <div className="flex items-center">
        <div className="relative">
          <img src={clockGif} className="py-2" />
          <span className="absolute inset-0 flex items-center justify-center text-xl font-bold">
            {start ? gameSettings.drawtime : 0}
          </span>
        </div>
        <span className="text-xl font-bold ml-2">
          Round 1 of {gameSettings.rounds}
        </span>
      </div>
      <span className="font-black font-bold">WAITING</span>
      <img src={settingGif} className="text-3xl" />
    </div>
  );
};

export default RoundBar;
