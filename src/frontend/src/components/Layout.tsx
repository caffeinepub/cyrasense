import type { ReactNode } from "react";
import { BottomNav } from "./BottomNav";

interface LayoutProps {
  children: ReactNode;
  showNav?: boolean;
  hideNav?: boolean; // legacy alias
  className?: string;
}

export function Layout({
  children,
  showNav = true,
  hideNav = false,
  className = "",
}: LayoutProps) {
  const navVisible = showNav && !hideNav;

  return (
    <div className="min-h-screen flex flex-col">
      <main
        className={`flex-1 w-full max-w-lg mx-auto px-4 pt-4 ${navVisible ? "pb-28" : "pb-4"} ${className}`}
      >
        {children}
      </main>
      {navVisible && <BottomNav />}
    </div>
  );
}
