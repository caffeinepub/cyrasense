import type { ReactNode } from "react";
import { BottomNav } from "./BottomNav";

interface LayoutProps {
  children: ReactNode;
  hideNav?: boolean;
  className?: string;
}

export function Layout({
  children,
  hideNav = false,
  className = "",
}: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col">
      <main
        className={`flex-1 w-full max-w-lg mx-auto px-4 pt-4 ${hideNav ? "pb-4" : "pb-28"} ${className}`}
      >
        {children}
      </main>
      {!hideNav && <BottomNav />}
    </div>
  );
}
