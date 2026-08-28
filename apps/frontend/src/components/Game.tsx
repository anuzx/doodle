import players from "../assets/setting_1.gif";
import drawtime from "../assets/setting_2.gif";
import rounds from "../assets/setting_3.gif";
import wordcount from "../assets/setting_4.gif";
import hint from "../assets/setting_5.gif";
import language from "../assets/setting_0.gif";

const settings = [
  {
    key: "players" as const,
    icon: players,
    label: "Players",
    options: ["2","3","4","5","6","7","8","9","10","11","12","13","14","15"],
  },
  {
    key: "language" as const,
    icon: language,
    label: "Language",
    options: ["English"],
  },
  {
    key: "drawtime" as const,
    icon: drawtime,
    label: "Drawtime",
    options: ["30","60","80","100","120"],
  },
  {
    key: "rounds" as const,
    icon: rounds,
    label: "Rounds",
    options: ["2","3","4","5","6","7","8"],
  },
  {
    key: "wordCount" as const,
    icon: wordcount,
    label: "Word Count",
    options: ["3","4","5","6"],
  },
  {
    key: "hints" as const,
    icon: hint,
    label: "Hints",
    options: ["0","1","2","3","4","5"],
  },
];

const Game = ({ gameSettings, setGameSettings }) => {
  return (
    <div className="flex-col w-3xl h-[65vh] bg-neutral-700 border-2 border-black p-2">
      {settings.map((s) => (
        <div key={s.label} className="my-2 flex items-center justify-between">
          <div className="flex items-center">
            <img src={s.icon} />
            <span className="text-white px-2">{s.label}</span>
          </div>
          <select
            className="bg-white px-2 py-1 w-52"
            value={gameSettings[s.key]}
            onChange={(e) =>
              setGameSettings((prev) => ({ ...prev, [s.key]: e.target.value }))
            }
          >
            {s.options.map((opt) => (
              <option key={opt}>{opt}</option>
            ))}
          </select>
        </div>
      ))}
    </div>
  );
};

export default Game;
