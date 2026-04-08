import { Link, useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  Brain,
  CalendarDays,
  ClipboardList,
  Heart,
  HelpCircle,
  MessageCircle,
  ShoppingBag,
  Sparkles,
  Trophy,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Layout } from "../components/Layout";
import {
  getCurrentPhaseInfo,
  getCycleDelayDays,
  getDailyMessage,
} from "../lib/cycleUtils";
import { getCycles, getProfile } from "../lib/storage";
import type { CyclePhase } from "../types";

// ── Quick Actions ─────────────────────────────────────────────────────────────

interface QuickAction {
  to: string;
  icon: React.ReactNode;
  label: string;
  gradient: string;
  ocid: string;
}

const QUICK_ACTIONS: QuickAction[] = [
  {
    to: "/calendar",
    icon: <CalendarDays size={20} />,
    label: "Calendar",
    gradient:
      "linear-gradient(135deg, oklch(0.97 0.03 355) 0%, oklch(0.95 0.05 10) 100%)",
    ocid: "dash-action-calendar",
  },
  {
    to: "/log",
    icon: <ClipboardList size={20} />,
    label: "Log Today",
    gradient:
      "linear-gradient(135deg, oklch(0.97 0.04 57) 0%, oklch(0.95 0.06 45) 100%)",
    ocid: "dash-action-log",
  },
  {
    to: "/insights",
    icon: <Brain size={20} />,
    label: "AI Insights",
    gradient:
      "linear-gradient(135deg, oklch(0.96 0.04 284) 0%, oklch(0.94 0.06 270) 100%)",
    ocid: "dash-action-insights",
  },
  {
    to: "/normal",
    icon: <HelpCircle size={20} />,
    label: "Is This Normal?",
    gradient:
      "linear-gradient(135deg, oklch(0.96 0.04 136) 0%, oklch(0.94 0.06 120) 100%)",
    ocid: "dash-action-normal",
  },
  {
    to: "/selfcare",
    icon: <Heart size={20} />,
    label: "Self-Care",
    gradient:
      "linear-gradient(135deg, oklch(0.97 0.05 12) 0%, oklch(0.95 0.07 0) 100%)",
    ocid: "dash-action-selfcare",
  },
  {
    to: "/chatbot",
    icon: <MessageCircle size={20} />,
    label: "Chat with Cyra",
    gradient:
      "linear-gradient(135deg, oklch(0.96 0.04 220) 0%, oklch(0.94 0.06 200) 100%)",
    ocid: "dash-action-chat",
  },
  {
    to: "/store",
    icon: <ShoppingBag size={20} />,
    label: "Shop Wellness",
    gradient:
      "linear-gradient(135deg, oklch(0.97 0.04 82) 0%, oklch(0.95 0.06 70) 100%)",
    ocid: "dash-action-store",
  },
  {
    to: "/learn",
    icon: <Trophy size={20} />,
    label: "Learn & Earn",
    gradient:
      "linear-gradient(135deg, oklch(0.97 0.05 45) 0%, oklch(0.94 0.07 30) 100%)",
    ocid: "dash-action-learn",
  },
];

// ── Phase color helpers ────────────────────────────────────────────────────────

const PHASE_ACCENT: Record<CyclePhase, string> = {
  menstrual: "oklch(0.55 0.22 28)",
  follicular: "oklch(0.62 0.18 5)",
  ovulation: "oklch(0.60 0.14 284)",
  luteal: "oklch(0.60 0.12 82)",
};

const PHASE_GRADIENT_BG: Record<CyclePhase, string> = {
  menstrual:
    "linear-gradient(135deg, oklch(0.98 0.025 355) 0%, oklch(0.96 0.04 15) 100%)",
  follicular:
    "linear-gradient(135deg, oklch(0.99 0.015 55) 0%, oklch(0.97 0.03 10) 100%)",
  ovulation:
    "linear-gradient(135deg, oklch(0.97 0.03 284) 0%, oklch(0.95 0.05 270) 100%)",
  luteal:
    "linear-gradient(135deg, oklch(0.97 0.03 82) 0%, oklch(0.95 0.05 70) 100%)",
};

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const navigate = useNavigate();
  const [profile] = useState(() => getProfile());
  const cycles = useMemo(() => getCycles(), []);
  const phaseInfo = useMemo(() => getCurrentPhaseInfo(cycles), [cycles]);
  const delayDays = useMemo(() => getCycleDelayDays(cycles), [cycles]);
  const dailyMsg = useMemo(() => getDailyMessage(), []);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!profile) {
      navigate({ to: "/onboarding" });
      return;
    }
    const t = setTimeout(() => setVisible(true), 30);
    return () => clearTimeout(t);
  }, [profile, navigate]);

  if (!profile) return null;

  const firstName = profile.name?.split(" ")[0] ?? "there";
  const greeting = getGreeting();
  const isExpecting = profile.lifeStage === "expecting";

  return (
    <Layout>
      <div
        className={`space-y-4 transition-smooth ${visible ? "opacity-100" : "opacity-0"}`}
      >
        {/* ── Greeting header ── */}
        <div className="pt-4 pb-1 flex items-start justify-between">
          <div className="min-w-0">
            <p className="text-sm text-muted-foreground font-medium">
              {greeting} 🌸
            </p>
            <h1
              className="text-2xl font-bold text-foreground truncate mt-0.5"
              style={{ fontFamily: "var(--font-display)" }}
              data-ocid="dash-greeting"
            >
              {firstName}
            </h1>
          </div>
          <Link
            to="/settings"
            className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-smooth hover:opacity-80 flex-shrink-0 ml-3 text-white"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.72 0.18 5) 0%, oklch(0.55 0.22 28) 100%)",
            }}
            aria-label="Open settings"
            data-ocid="dash-avatar"
          >
            {firstName.charAt(0).toUpperCase()}
          </Link>
        </div>

        {/* ── Delay Alert ── */}
        {delayDays > 5 && (
          <div
            className="rounded-2xl px-4 py-3.5 border animate-fade-in"
            style={{
              background: "oklch(0.97 0.04 75 / 0.5)",
              borderColor: "oklch(0.75 0.12 75 / 0.45)",
            }}
            data-ocid="dash-delay-alert"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle
                size={17}
                style={{
                  color: "oklch(0.58 0.14 75)",
                  marginTop: 2,
                  flexShrink: 0,
                }}
              />
              <div className="min-w-0">
                <p
                  className="text-sm font-semibold"
                  style={{ color: "oklch(0.42 0.1 75)" }}
                >
                  Your cycle appears to be a little late
                </p>
                <p
                  className="text-xs mt-0.5 leading-relaxed"
                  style={{ color: "oklch(0.52 0.08 75)" }}
                >
                  {isExpecting
                    ? `It's been about ${delayDays} days since your expected date. Consider checking in with your doctor.`
                    : `This can happen due to stress, changes in routine, or other lifestyle factors. Consider logging how you're feeling.`}
                </p>
                <Link
                  to="/log"
                  className="text-xs font-semibold mt-1.5 inline-block underline underline-offset-2"
                  style={{ color: "oklch(0.52 0.12 75)" }}
                  data-ocid="dash-delay-log-link"
                >
                  Log how you're feeling →
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* ── Phase Card ── */}
        {phaseInfo ? (
          <div
            className="rounded-2xl p-5 border card-premium animate-fade-in-up"
            style={{
              background: PHASE_GRADIENT_BG[phaseInfo.phase],
              borderColor: `${PHASE_ACCENT[phaseInfo.phase].replace(")", " / 0.3)")}`,
            }}
            data-ocid="dash-phase-card"
          >
            <div className="flex items-start justify-between mb-3 gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xl">{phaseInfo.emoji}</span>
                  <span
                    className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full"
                    style={{
                      background: `${PHASE_ACCENT[phaseInfo.phase].slice(0, -1)} / 0.12)`,
                      color: PHASE_ACCENT[phaseInfo.phase],
                    }}
                  >
                    {phaseInfo.phase} phase
                  </span>
                </div>
                <h2
                  className="text-lg font-bold text-foreground"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  Day {phaseInfo.dayOfCycle} of your cycle
                </h2>
              </div>
              <div
                className="text-right rounded-xl px-3 py-2 flex-shrink-0"
                style={{
                  background: `${PHASE_ACCENT[phaseInfo.phase].slice(0, -1)} / 0.1)`,
                }}
              >
                <p
                  className="text-2xl font-bold"
                  style={{ color: PHASE_ACCENT[phaseInfo.phase] }}
                >
                  {phaseInfo.daysUntilNextPeriod}
                </p>
                <p className="text-[10px] text-muted-foreground font-medium leading-tight">
                  days to
                  <br />
                  next cycle
                </p>
              </div>
            </div>

            <p className="text-sm text-muted-foreground leading-relaxed mb-3">
              {phaseInfo.message}
            </p>

            <div className="flex gap-2 flex-wrap">
              <Link
                to="/calendar"
                className="text-xs font-semibold px-3 py-1.5 rounded-xl transition-smooth"
                style={{
                  background: `${PHASE_ACCENT[phaseInfo.phase].slice(0, -1)} / 0.12)`,
                  color: PHASE_ACCENT[phaseInfo.phase],
                }}
                data-ocid="dash-phase-calendar-link"
              >
                View Calendar
              </Link>
              <Link
                to="/selfcare"
                className="text-xs font-semibold px-3 py-1.5 rounded-xl transition-smooth"
                style={{
                  background: `${PHASE_ACCENT[phaseInfo.phase].slice(0, -1)} / 0.12)`,
                  color: PHASE_ACCENT[phaseInfo.phase],
                }}
                data-ocid="dash-phase-selfcare-link"
              >
                Self-Care Tips
              </Link>
            </div>
          </div>
        ) : (
          <div
            className="rounded-2xl p-5 border card-elevated animate-fade-in-up text-center"
            style={{
              background: "oklch(0.98 0.025 355)",
              borderColor: "oklch(0.72 0.18 5 / 0.25)",
              borderStyle: "dashed",
            }}
            data-ocid="dash-phase-empty"
          >
            <span className="text-4xl block mb-2">🌸</span>
            <p className="font-semibold text-foreground mb-1">
              Start tracking your cycle
            </p>
            <p className="text-sm text-muted-foreground mb-4">
              Log your first period to unlock personalized phase insights,
              predictions, and wellness tips.
            </p>
            <Link
              to="/calendar"
              className="inline-flex items-center gap-1.5 text-sm font-semibold px-5 py-2.5 rounded-xl text-white transition-smooth"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.72 0.18 5) 0%, oklch(0.55 0.22 28) 100%)",
              }}
              data-ocid="dash-start-tracking"
            >
              <CalendarDays size={15} />
              Open Calendar
            </Link>
          </div>
        )}

        {/* ── Daily Message Card ── */}
        <div
          className="rounded-2xl p-4 border card-elevated animate-fade-in"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.98 0.025 57) 0%, oklch(0.97 0.035 50) 100%)",
            borderColor: "oklch(0.88 0.04 57 / 0.55)",
          }}
          data-ocid="dash-daily-message"
        >
          <div className="flex items-center gap-1.5 mb-2">
            <Sparkles size={13} style={{ color: "oklch(0.62 0.18 5)" }} />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Daily Inspiration
            </span>
          </div>
          <p className="text-sm font-semibold text-foreground italic mb-2 leading-relaxed">
            "{dailyMsg.thought}"
          </p>
          <div
            className="rounded-xl p-2.5 flex items-start gap-2"
            style={{ background: "oklch(0.72 0.18 5 / 0.07)" }}
          >
            <span className="text-sm flex-shrink-0 mt-0.5">💡</span>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {dailyMsg.tip}
            </p>
          </div>
        </div>

        {/* ── Quick Actions Grid ── */}
        <section data-ocid="dash-quick-actions">
          <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Quick Access
          </h3>
          <div className="grid grid-cols-4 gap-2">
            {QUICK_ACTIONS.map((action) => (
              <Link
                key={action.to}
                to={action.to}
                data-ocid={action.ocid}
                className="flex flex-col items-center gap-1.5 p-2.5 rounded-2xl border border-border/30 transition-smooth hover:scale-105 hover:shadow-sm active:scale-95"
                style={{ background: action.gradient }}
              >
                <span className="text-foreground/65 mt-0.5">{action.icon}</span>
                <span className="text-[10px] font-semibold text-foreground/70 text-center leading-tight">
                  {action.label}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* ── Branding footer ── */}
        <p className="text-center text-[10px] text-muted-foreground/50 pb-2">
          © {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-muted-foreground transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </Layout>
  );
}
