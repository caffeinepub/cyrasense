import { useNavigate } from "@tanstack/react-router";
import { format } from "date-fns";
import {
  BarChart2,
  Brain,
  Calendar,
  GraduationCap,
  Heart,
  Info,
  MapPin,
  MessageCircle,
  Pencil,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Layout } from "../components/Layout";
import {
  getCurrentPhaseInfo,
  getCycleComparisonInsight,
  getCycleDelayDays,
} from "../lib/cycleUtils";
import { getCycles, getProfile } from "../lib/storage";
import type { CyclePhaseInfo } from "../types";

// ── Helpers ───────────────────────────────────────────────────────────────────

function getGreeting(name: string): string {
  const hour = new Date().getHours();
  if (hour < 12) return `Good morning, ${name}`;
  if (hour < 17) return `Good afternoon, ${name}`;
  return `Good evening, ${name}`;
}

const PHASE_ICON: Record<string, string> = {
  menstrual: "🌸",
  follicular: "🌱",
  ovulation: "✨",
  luteal: "🌙",
};

const PHASE_BG_CLASS: Record<string, string> = {
  menstrual: "phase-menstrual-bg phase-menstrual-border",
  follicular: "phase-follicular-bg phase-follicular-border",
  ovulation: "phase-ovulation-bg phase-ovulation-border",
  luteal: "phase-luteal-bg phase-luteal-border",
};

const PHASE_DOT_CLASS: Record<string, string> = {
  menstrual: "bg-[oklch(0.55_0.22_25)]",
  follicular: "bg-[oklch(0.72_0.18_0)]",
  ovulation: "bg-[oklch(0.6_0.12_290)]",
  luteal: "bg-[oklch(0.65_0.1_145)]",
};

// ── Quick-access card data ────────────────────────────────────────────────────

interface QuickCard {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  route: string;
  accent: string;
}

const QUICK_CARDS: QuickCard[] = [
  {
    id: "insights",
    label: "AI Insights",
    description: "Smart analytics & predictions",
    icon: <Brain className="w-5 h-5" />,
    route: "/insights",
    accent: "bg-[oklch(0.55_0.22_25/0.1)] text-[oklch(0.5_0.2_25)]",
  },
  {
    id: "calendar",
    label: "Calendar",
    description: "View and track your cycle",
    icon: <Calendar className="w-5 h-5" />,
    route: "/calendar",
    accent: "bg-[oklch(0.55_0.22_25/0.1)] text-[oklch(0.5_0.2_25)]",
  },
  {
    id: "log",
    label: "Log Today",
    description: "Record symptoms & mood",
    icon: <Pencil className="w-5 h-5" />,
    route: "/log",
    accent: "bg-[oklch(0.72_0.18_0/0.12)] text-[oklch(0.58_0.16_0)]",
  },
  {
    id: "normal",
    label: "Is This Normal?",
    description: "Analyze your patterns",
    icon: <Heart className="w-5 h-5" />,
    route: "/normal",
    accent: "bg-[oklch(0.6_0.12_290/0.12)] text-[oklch(0.5_0.14_290)]",
  },
  {
    id: "selfcare",
    label: "Self-Care",
    description: "Phase-based wellness tips",
    icon: <Sparkles className="w-5 h-5" />,
    route: "/selfcare",
    accent: "bg-[oklch(0.82_0.15_136/0.12)] text-[oklch(0.5_0.15_136)]",
  },
  {
    id: "chatbot",
    label: "Chatbot",
    description: "Ask health questions",
    icon: <MessageCircle className="w-5 h-5" />,
    route: "/chatbot",
    accent: "bg-[oklch(0.75_0.12_284/0.12)] text-[oklch(0.5_0.14_284)]",
  },
  {
    id: "store",
    label: "Store",
    description: "Wellness products",
    icon: <ShoppingBag className="w-5 h-5" />,
    route: "/store",
    accent: "bg-[oklch(0.68_0.14_80/0.12)] text-[oklch(0.5_0.12_80)]",
  },
  {
    id: "learn",
    label: "Learn",
    description: "Earn points with quizzes",
    icon: <GraduationCap className="w-5 h-5" />,
    route: "/learn",
    accent: "bg-[oklch(0.72_0.18_0/0.1)] text-[oklch(0.55_0.18_20)]",
  },
  {
    id: "support",
    label: "Support",
    description: "Find nearby care",
    icon: <MapPin className="w-5 h-5" />,
    route: "/support",
    accent: "bg-[oklch(0.55_0.22_25/0.08)] text-[oklch(0.48_0.18_25)]",
  },
  {
    id: "summary",
    label: "Monthly Summary",
    description: "Cycle patterns & insights",
    icon: <BarChart2 className="w-5 h-5" />,
    route: "/summary",
    accent: "bg-[oklch(0.75_0.12_284/0.12)] text-[oklch(0.5_0.14_284)]",
  },
];

// ── Sub-components ────────────────────────────────────────────────────────────

function PhaseCard({ info }: { info: CyclePhaseInfo }) {
  const bgBorder = PHASE_BG_CLASS[info.phase] ?? "";
  const dotClass = PHASE_DOT_CLASS[info.phase] ?? "bg-primary";
  const icon = PHASE_ICON[info.phase] ?? "🌸";

  return (
    <div
      className={`rounded-2xl border p-4 ${bgBorder} card-elevated animate-fade-in-up`}
      data-ocid="phase-card"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span
              className={`w-2.5 h-2.5 rounded-full ${dotClass} flex-shrink-0`}
            />
            <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              {info.label}
            </span>
          </div>
          <p className="text-sm font-medium text-foreground leading-snug">
            {info.message}
          </p>
          {info.daysUntilNext > 0 && (
            <p className="text-xs text-muted-foreground mt-2">
              Next period in{" "}
              <span className="font-semibold text-foreground">
                {info.daysUntilNext} day{info.daysUntilNext !== 1 ? "s" : ""}
              </span>
            </p>
          )}
        </div>
        <span className="text-2xl flex-shrink-0" aria-hidden>
          {icon}
        </span>
      </div>

      {/* Why? reasoning */}
      <div className="mt-3 pt-3 border-t border-current/10 flex items-start gap-2">
        <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5 text-muted-foreground" />
        <p className="text-xs text-muted-foreground leading-relaxed">
          Based on your last logged cycle start and today's date, you are
          approximately on{" "}
          <span className="font-medium text-foreground">
            day {info.dayInCycle}
          </span>{" "}
          of your cycle.
        </p>
      </div>
    </div>
  );
}

function DelayCard({ delayDays }: { delayDays: number }) {
  return (
    <div
      className="rounded-2xl border border-[oklch(0.72_0.18_0/0.3)] bg-[oklch(0.72_0.18_0/0.08)] p-4 card-elevated animate-fade-in-up"
      data-ocid="delay-card"
    >
      <div className="flex items-start gap-3">
        <span className="text-xl flex-shrink-0" aria-hidden>
          🌿
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground mb-1">
            Cycle Delay Noticed
          </p>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Your cycle appears delayed by{" "}
            <span className="font-medium text-foreground">
              {delayDays} day{delayDays !== 1 ? "s" : ""}
            </span>
            . This can happen due to stress, hormonal changes, or other factors.
            If relevant to your situation, you may consider taking a pregnancy
            test for clarity.
          </p>
          <p className="mt-2 text-xs text-muted-foreground italic">
            This is informational guidance, not medical advice.
          </p>
        </div>
      </div>
    </div>
  );
}

function BaselineCard({ insight }: { insight: string }) {
  return (
    <div
      className="rounded-2xl border border-border bg-card p-4 card-elevated animate-fade-in-up"
      data-ocid="baseline-card"
    >
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-full bg-[oklch(0.75_0.12_284/0.15)] flex items-center justify-center flex-shrink-0">
          <span className="text-sm" aria-hidden>
            📊
          </span>
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1">
            Personal Baseline
          </p>
          <p className="text-sm text-foreground leading-relaxed">{insight}</p>
        </div>
      </div>
    </div>
  );
}

function QuickAccessGrid() {
  const navigate = useNavigate();

  const handleNav = useCallback(
    (route: string) => {
      navigate({ to: route });
    },
    [navigate],
  );

  return (
    <div className="grid grid-cols-2 gap-3" data-ocid="quick-access-grid">
      {QUICK_CARDS.map((card, idx) => (
        <button
          key={card.id}
          type="button"
          data-ocid={`quick-card-${card.id}`}
          onClick={() => handleNav(card.route)}
          className="rounded-2xl bg-card border border-border p-4 text-left transition-smooth hover:scale-[1.02] hover:shadow-md active:scale-[0.98] card-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          style={{ animationDelay: `${idx * 60}ms` }}
        >
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${card.accent}`}
          >
            {card.icon}
          </div>
          <p className="font-semibold text-sm text-foreground leading-tight mb-0.5">
            {card.label}
          </p>
          <p className="text-xs text-muted-foreground leading-tight line-clamp-2">
            {card.description}
          </p>
        </button>
      ))}
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const navigate = useNavigate();
  const [profile] = useState(() => getProfile());
  const [cycles] = useState(() => getCycles());
  const [now] = useState(() => new Date());
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!profile) {
      navigate({ to: "/onboarding" });
      return;
    }
    const t = setTimeout(() => setVisible(true), 30);
    return () => clearTimeout(t);
  }, [profile, navigate]);

  const greeting = useMemo(
    () => (profile ? getGreeting(profile.name) : "Hello"),
    [profile],
  );

  const todayFormatted = useMemo(
    () => format(now, "EEEE, MMMM d, yyyy"),
    [now],
  );

  const phaseInfo: CyclePhaseInfo | null = useMemo(
    () => getCurrentPhaseInfo(cycles),
    [cycles],
  );

  const delayDays = useMemo(() => getCycleDelayDays(cycles), [cycles]);

  const baselineInsight = useMemo(
    () => getCycleComparisonInsight(cycles),
    [cycles],
  );

  if (!profile) return null;

  return (
    <Layout>
      <div
        className={`space-y-5 transition-smooth ${visible ? "opacity-100" : "opacity-0"}`}
      >
        {/* ── Header ── */}
        <header className="pt-2 pb-1">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest mb-1">
            {todayFormatted}
          </p>
          <h1
            className="text-2xl font-display font-bold text-foreground"
            data-ocid="greeting"
          >
            {greeting} 👋
          </h1>
        </header>

        {/* ── Cycle phase insight ── */}
        {phaseInfo ? (
          <PhaseCard info={phaseInfo} />
        ) : (
          <div
            className="rounded-2xl border border-dashed border-border bg-card/60 p-5 text-center card-elevated animate-fade-in"
            data-ocid="no-cycle-prompt"
          >
            <span className="text-3xl block mb-2" aria-hidden>
              🗓️
            </span>
            <p className="text-sm font-semibold text-foreground mb-1">
              Start tracking your cycle on the Calendar
            </p>
            <p className="text-xs text-muted-foreground">
              Tap Calendar below to log your first day and unlock personalised
              insights.
            </p>
          </div>
        )}

        {/* ── Delay warning (>= 5 days overdue) ── */}
        {delayDays >= 5 && <DelayCard delayDays={delayDays} />}

        {/* ── Personal baseline (2+ cycles) ── */}
        {baselineInsight && <BaselineCard insight={baselineInsight} />}

        {/* ── Quick-access grid ── */}
        <section>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
            Quick Access
          </h2>
          <QuickAccessGrid />
        </section>

        {/* ── Disclaimer ── */}
        <p className="text-xs text-muted-foreground text-center pb-2">
          CyraSense offers informational guidance, not medical diagnosis.
        </p>
      </div>
    </Layout>
  );
}
