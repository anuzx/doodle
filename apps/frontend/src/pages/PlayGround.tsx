import { useEffect, useState, type FC } from "react";
import { useParams } from "react-router-dom";

const PLayGround: FC = () => {
  const { roomId } = useParams();
  const [users, setUser] = useState([]);

  useEffect(() => {
    const ws = new WebSocket(`ws://localhost:3000/`);

    ws.onopen = () => {
      ws.send(
        JSON.stringify({
          event: "JOIN",
          data: roomId,
        }),
      );
    };

    ws.onmessage = (ev) => {
      const parsed = JSON.parse(ev.data);

      if ((parsed.event = "JOIN")) {
        setUser([...users, parsed.data]);
      }
    };
  });
  return <div></div>;
};

export default PLayGround;
