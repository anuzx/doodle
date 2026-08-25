import type { FC, PropsWithChildren } from "react";

const Layout: FC<PropsWithChildren> = ({ children }) => {
  return (
    <div className="bg-[url('background.png')] h-screen w-full">{children}</div>
  );
};

export default Layout;
