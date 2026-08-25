import { BrowserRouter, Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import Room from "./pages/Room";
import { WsProvider } from "./context/WsContext";

function App() {
  return (
    <>
      <BrowserRouter>
        <WsProvider>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/room" element={<Room />} />
          </Routes>
        </WsProvider>
      </BrowserRouter>
    </>
  );
}

export default App;
