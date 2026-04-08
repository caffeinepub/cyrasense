import { Link, useLocation } from "@tanstack/react-router";
import {
  BookOpen,
  Brain,
  CalendarDays,
  ClipboardList,
  Grid2X2,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Settings,
  ShoppingBag,
  Trophy,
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
  { to: "/log", icon: <ClipboardList size={20} />, label: "Log" },
  { to: "/selfcare", icon: <Heart size={20} />, label: "Self-Care" },
  { to: "/games", icon: <Trophy size={20} />, label: "Games" },
];

const MORE_ITEMS: NavItem[] = [
  { to: "/chatbot", icon: <MessageCircle size={16} />, label: "Chat" },
  { to: "/store", icon: <ShoppingBag size={16} />, label: "Store" },
  { to: "/insights", icon: <Brain size={16} />, label: "Insights" },
  { to: "/summary", icon: <BookOpen size={16} />, label: "Summary" },
  { to: "/settings", icon: <Settings size={16} />, label: "Settings" },
  { to: "/support", icon: <Heart size={16} />, label: "Support" },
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
          className="fixed bottom-24 left-4 right-4 z-50 bg-card rounded-2xl border border-border/50 p-3 animate-fade-in-up"
          style={{
            boxShadow:
              "0 8px 24px oklch(0.18 0.04 15 / 0.15), 0 2px 6px oklch(0.18 0.04 15 / 0.08)",
          }}
          data-ocid="more-menu"
        >
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground px-2 mb-2">
            More Features
          </p>
          <div className="grid grid-cols-3 gap-1">
            {MORE_ITEMS.map((item) => {
              const active = pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setShowMore(false)}
                  data-ocid={`nav-more-${item.label.toLowerCase()}`}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-xl text-xs font-medium transition-smooth ${
                    active
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Bottom bar */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-40 bottom-nav-blur"
        aria-label="Main navigation"
        data-ocid="bottom-nav"
      >
        <div
          className="mx-3 mb-3 rounded-2xl border border-border/40"
          style={{
            background: "oklch(1.0 0 0 / 0.92)",
            boxShadow:
              "0 4px 16px oklch(0.18 0.04 15 / 0.12), 0 1px 3px oklch(0.18 0.04 15 / 0.06)",
          }}
        >
          <div className="flex items-center justify-around px-2 py-2">
            {PRIMARY_ITEMS.map((item) => {
              const active = pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  data-ocid={`nav-${item.label.toLowerCase().replace(/[\s-]/g, "-")}`}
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
              aria-label="More navigation options"
              aria-expanded={showMore}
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
