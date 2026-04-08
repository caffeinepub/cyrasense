import { Link, useLocation } from "@tanstack/react-router";
import {
  BookOpen,
  CalendarDays,
  Grid2X2,
  MoreHorizontal,
  PenLine,
  Sparkles,
} from "lucide-react";
import type { ReactNode } from "react";
import { useState } from "react";

interface NavItem {
  to: string;
  icon: ReactNode;
  label: string;
}

const PRIMARY_ITEMS: NavItem[] = [
  { to: "/dashboard", icon: <Grid2X2 size={20} />, label: "Home" },
  { to: "/calendar", icon: <CalendarDays size={20} />, label: "Calendar" },
  { to: "/log", icon: <PenLine size={20} />, label: "Log" },
  { to: "/insights", icon: <Sparkles size={20} />, label: "Insights" },
  { to: "/learn", icon: <BookOpen size={20} />, label: "Learn" },
];

const MORE_ITEMS: NavItem[] = [
  { to: "/selfcare", icon: null, label: "Self-Care" },
  { to: "/chatbot", icon: null, label: "Chatbot" },
  { to: "/store", icon: null, label: "Store" },
  { to: "/support", icon: null, label: "Support" },
  { to: "/summary", icon: null, label: "Summary" },
  { to: "/settings", icon: null, label: "Settings" },
];

export function BottomNav() {
  const { pathname } = useLocation();
  const [showMore, setShowMore] = useState(false);

  const isMoreActive = MORE_ITEMS.some((item) => pathname.startsWith(item.to));

  return (
    <>
      {/* More menu overlay */}
      {showMore && (
        <div
          className="fixed inset-0 z-40 bg-foreground/10 backdrop-blur-sm"
          onClick={() => setShowMore(false)}
          onKeyDown={(e) => e.key === "Escape" && setShowMore(false)}
          role="button"
          tabIndex={-1}
          aria-label="Close menu"
          data-ocid="more-overlay"
        />
      )}

      {/* More menu popup */}
      {showMore && (
        <div
          className="fixed bottom-24 left-4 right-4 z-50 bg-card rounded-2xl shadow-rose border border-border/50 p-2 animate-fade-in-up"
          data-ocid="more-menu"
        >
          <div className="grid grid-cols-3 gap-1">
            {MORE_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setShowMore(false)}
                className={`flex flex-col items-center gap-1 p-3 rounded-xl text-xs font-medium transition-smooth ${
                  pathname.startsWith(item.to)
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <span>{item.label}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Bottom bar */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-40 bottom-nav-blur"
        data-ocid="bottom-nav"
      >
        <div
          className="mx-3 mb-3 rounded-2xl border border-border/40 shadow-rose"
          style={{
            background: "oklch(1.0 0 0 / 0.92)",
          }}
        >
          <div className="flex items-center justify-around px-2 py-2">
            {PRIMARY_ITEMS.map((item) => {
              const active = pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  data-ocid={`nav-${item.label.toLowerCase()}`}
                  className={`flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-smooth min-w-0 ${
                    active
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span
                    className={`p-1.5 rounded-lg transition-smooth ${
                      active ? "bg-primary/12" : ""
                    }`}
                  >
                    {item.icon}
                  </span>
                  <span className="text-[10px] font-medium">{item.label}</span>
                </Link>
              );
            })}

            {/* More button */}
            <button
              type="button"
              onClick={() => setShowMore((p) => !p)}
              data-ocid="nav-more"
              className={`flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-smooth ${
                isMoreActive || showMore
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span
                className={`p-1.5 rounded-lg transition-smooth ${
                  isMoreActive || showMore ? "bg-primary/12" : ""
                }`}
              >
                <MoreHorizontal size={20} />
              </span>
              <span className="text-[10px] font-medium">More</span>
            </button>
          </div>
        </div>
      </nav>
    </>
  );
}
