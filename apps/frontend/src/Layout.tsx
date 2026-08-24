import type { FC } from "react";

const Layout: FC = ({ children }) => {
  return (
    <div className="bg-[url('background.png')] h-screen w-full">{children}</div>
  );
};

export default Layout;
