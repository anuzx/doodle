import clockGif from "../assets/clock.gif";
import settingGif from "../assets/settings.gif";

const RoundBar = () => {
  return (
    <div className="w-full bg-white border-black flex items-center justify-between h-12 mb-2 ">
      <div className="flex items-center">
        <img src={clockGif} className="text-xs py-2" />
        <span className="text-xl font-bold">Round 1 of 3</span>
      </div>
      <span className="font-black font-bold">WAITING</span>
      <img src={settingGif} className="text-3xl" />
    </div>
  );
};

export default RoundBar;
