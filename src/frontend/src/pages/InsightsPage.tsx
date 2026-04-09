import { Link } from "@tanstack/react-router";
import { addDays, differenceInDays, format, parseISO } from "date-fns";
import { Brain, ClipboardList, Sparkles, TrendingUp } from "lucide-react";
import { useMemo, useState } from "react";
import { Layout } from "../components/Layout";
import {
  getAverageCycleLength,
  getCycleDelayDays,
  getCyclePhase,
  getMoodFrequency,
  getPatternInsights,
  getPredictedNextPeriod,
  getSymptomFrequency,
  getWellnessScore,
} from "../lib/cycleUtils";
import { getCycles, getDailyLogs, getProfile } from "../lib/storage";
import type { CyclePhase, InsightCard, Mood } from "../types";
import { MOOD_EMOJIS, MOOD_LABELS, SYMPTOM_LABELS } from "../types";

// ── Score Ring ────────────────────────────────────────────────────────────────

function ScoreRing({ score }: { score: number }) {
  const r = 56;
  const circ = 2 * Math.PI * r;
  const fill = circ - (circ * Math.min(score, 100)) / 100;
  const strokeColor =
    score >= 70
      ? "oklch(0.62 0.17 140)"
      : score >= 45
        ? "oklch(0.75 0.14 68)"
        : "oklch(0.66 0.19 20)";
  const msg =
    score >= 70
      ? "Your wellness patterns look great! 🌟"
      : score >= 45
        ? "You're doing well — a few tweaks can help 💪"
        : "Let's improve your wellness together 🌸";

  return (
    <div
      className="flex flex-col items-center gap-3"
      data-ocid="wellness-score-ring"
    >
      <div className="relative">
        <svg
          width="136"
          height="136"
          viewBox="0 0 136 136"
          role="img"
          aria-label={`Wellness score: ${score} out of 100`}
        >
          <circle
            cx="68"
            cy="68"
            r={r}
            fill="none"
            stroke="oklch(0.92 0.04 50)"
            strokeWidth="11"
          />
          <circle
            cx="68"
            cy="68"
            r={r}
            fill="none"
            stroke={strokeColor}
            strokeWidth="11"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={fill}
            transform="rotate(-90 68 68)"
            style={{ transition: "stroke-dashoffset 1.2s ease-out" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold font-display text-foreground leading-none">
            {score}
          </span>
          <span className="text-xs text-muted-foreground">/100</span>
        </div>
      </div>
      <p className="text-sm text-center text-muted-foreground max-w-[260px] leading-relaxed">
        {msg}
      </p>
    </div>
  );
}

function SubScoreBar({
  label,
  value,
  max,
  colorStyle,
}: { label: string; value: number; max: number; colorStyle: string }) {
  const pct = Math.round((value / max) * 100);
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-semibold text-foreground">
          {value}/{max}
        </span>
      </div>
      <div className="h-2 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: colorStyle }}
        />
      </div>
    </div>
  );
}

// ── Cycle Trend Chart ─────────────────────────────────────────────────────────

function CycleTrendChart({ lengths, avg }: { lengths: number[]; avg: number }) {
  const display = lengths.slice(-6);
  const minLen = Math.max(0, Math.min(...display) - 3);
  const maxLen = Math.max(...display) + 3;
  const range = maxLen - minLen || 1;
  const chartH = 72;

  return (
    <div className="space-y-3" data-ocid="cycle-trend-chart">
      <div className="flex items-end gap-2 justify-center h-[88px] relative">
        {/* Average line */}
        <div
          className="absolute left-0 right-0 border-t border-dashed border-primary/40"
          style={{ bottom: `${((avg - minLen) / range) * chartH}px` }}
        />
        {display.map((len, i) => {
          const h = Math.round(((len - minLen) / range) * chartH);
          const isLast = i === display.length - 1;
          const startIdx = lengths.length - display.length;
          return (
            <div
              key={`cycle-${startIdx + i}-${len}`}
              className="flex flex-col items-center gap-1 flex-1"
            >
              <span className="text-[10px] text-muted-foreground font-medium">
                {len}d
              </span>
              <div
                className={`w-full rounded-t-md transition-all duration-700 ${isLast ? "gradient-rose" : "bg-primary/25"}`}
                style={{ height: `${Math.max(h, 4)}px` }}
              />
              <span className="text-[10px] text-muted-foreground">
                #{i + 1}
              </span>
            </div>
          );
        })}
      </div>
      <p className="text-xs text-center text-muted-foreground">
        Cycle lengths:{" "}
        <span className="font-medium text-foreground">
          {Math.min(...display)}–{Math.max(...display)} days
        </span>{" "}
        · Average:{" "}
        <span className="font-medium text-foreground">{avg} days</span>
      </p>
    </div>
  );
}

// ── Pattern Insight Card ──────────────────────────────────────────────────────

function PatternInsightCard({
  card,
  index,
  isDemo,
}: { card: InsightCard; index: number; isDemo?: boolean }) {
  const [open, setOpen] = useState(false);

  const severityConfig = {
    info: {
      bg: "bg-card border-border",
      badge: "bg-primary/10 text-primary",
      label: "Insight",
      dot: "bg-primary",
    },
    mild: {
      bg: "bg-card border-l-4 border-l-emerald-400",
      badge: "bg-emerald-100 text-emerald-700",
      label: "Normal",
      dot: "bg-emerald-500",
    },
    moderate: {
      bg: "bg-card border-l-4 border-l-amber-400",
      badge: "bg-amber-100 text-amber-700",
      label: "Mild Variation",
      dot: "bg-amber-500",
    },
    high: {
      bg: "bg-card border-l-4 border-l-rose-400",
      badge: "bg-rose-100 text-rose-700",
      label: "Needs Attention",
      dot: "bg-rose-500",
    },
  };

  const cfg = severityConfig[card.severity];

  return (
    <div
      className={`rounded-2xl p-4 shadow-sm border relative ${cfg.bg} ${isDemo ? "opacity-70" : ""}`}
      style={{ animationDelay: `${index * 80}ms` }}
      data-ocid={`pattern-card-${index}`}
    >
      {isDemo && (
        <span className="absolute top-2 right-2 text-[9px] font-bold px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
          Preview
        </span>
      )}
      <div className="flex items-start justify-between gap-2 mb-2">
        <p className="font-semibold text-foreground text-sm leading-snug pr-12">
          {card.title}
        </p>
        <span
          className={`shrink-0 text-xs font-medium px-2 py-0.5 rounded-full ${cfg.badge}`}
        >
          {cfg.label}
        </span>
      </div>
      <p className="text-xs text-muted-foreground leading-relaxed mb-2">
        {card.description}
      </p>
      <div className="bg-muted/60 rounded-lg px-3 py-2 mb-2">
        <p className="text-xs text-muted-foreground">
          <span className="font-medium text-foreground">Recommendation:</span>{" "}
          {card.recommendation}
        </p>
      </div>
      {!isDemo && (
        <button
          type="button"
          onClick={() => setOpen((p) => !p)}
          className="text-xs text-primary/80 hover:text-primary transition-colors font-medium flex items-center gap-1"
          data-ocid={`why-toggle-${index}`}
        >
          {open ? "▲ Hide" : "▼ Why? →"}
        </button>
      )}
      {open && (
        <p className="text-xs text-muted-foreground mt-2 pt-2 border-t border-border leading-relaxed">
          💡 {card.why}
        </p>
      )}
    </div>
  );
}

// ── Next Period Card ──────────────────────────────────────────────────────────

function NextPeriodCard({
  nextPeriod,
  cycleCount,
  avgLength,
  delayDays,
}: {
  nextPeriod: Date | null;
  cycleCount: number;
  avgLength: number;
  delayDays: number;
}) {
  const today = new Date();
  const daysAway = nextPeriod ? differenceInDays(nextPeriod, today) : null;

  return (
    <div
      className="rounded-2xl gradient-rose p-5 text-white shadow-card"
      data-ocid="next-period-card"
    >
      <div className="flex items-center gap-2 mb-1">
        <span className="text-xl" aria-hidden>
          🔮
        </span>
        <p className="text-xs font-semibold uppercase tracking-widest opacity-90">
          Next Period Prediction
        </p>
      </div>
      {nextPeriod ? (
        <>
          <p className="text-2xl font-bold font-display mt-2">
            {format(nextPeriod, "MMMM d, yyyy")}
          </p>
          <p className="text-sm opacity-90 mt-1">
            {daysAway !== null && daysAway > 0
              ? `In ${daysAway} day${daysAway !== 1 ? "s" : ""}`
              : daysAway === 0
                ? "Today or tomorrow"
                : `${Math.abs(daysAway ?? 0)} day${Math.abs(daysAway ?? 0) !== 1 ? "s" : ""} ago`}
          </p>
          <p className="text-xs opacity-75 mt-3">
            Based on your last {cycleCount} cycle{cycleCount !== 1 ? "s" : ""} ·
            Average {avgLength} days
          </p>
        </>
      ) : (
        <p className="text-sm opacity-90 mt-2">
          Log at least one cycle to see your prediction.
        </p>
      )}

      {delayDays >= 5 && (
        <div className="mt-3 bg-white/15 rounded-xl p-3">
          <p className="text-xs font-semibold">
            ⚠️ Your cycle appears {delayDays} days delayed
          </p>
          <p className="text-xs opacity-85 mt-0.5">
            This can happen due to stress, lifestyle changes, or hormonal
            shifts. It's quite common.
          </p>
        </div>
      )}
    </div>
  );
}

// ── Section wrapper ───────────────────────────────────────────────────────────

function Section({
  emoji,
  title,
  subtitle,
  children,
}: {
  emoji: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className="bg-card border border-border rounded-2xl p-5 card-elevated space-y-4"
      data-ocid={`section-${title.toLowerCase().replace(/\s+/g, "-")}`}
    >
      <div>
        <h2 className="font-display font-bold text-foreground flex items-center gap-2 text-base">
          <span aria-hidden>{emoji}</span> {title}
        </h2>
        <p className="text-xs text-muted-foreground italic mt-0.5">
          {subtitle}
        </p>
      </div>
      {children}
    </section>
  );
}

// ── Demo Insight Cards (shown before data is available) ───────────────────────

const DEMO_INSIGHTS: InsightCard[] = [
  {
    title: "Cycle Length Consistency",
    description:
      "Your cycles appear to be within the normal 21–35 day range. Minor day-to-day variations are completely expected.",
    recommendation:
      "Keep logging regularly so we can track your baseline accurately.",
    why: "Cycle length can vary by 1–3 days month to month — this is normal and influenced by stress, sleep, and nutrition.",
    severity: "mild",
  },
  {
    title: "Mood Pattern Tracking",
    description:
      "Once you log 3+ days, we'll detect your emotional patterns across cycle phases — like when you tend to feel most energetic.",
    recommendation:
      "Log your mood daily for a complete picture of your emotional wellness.",
    why: "Hormonal shifts across the follicular, ovulation, and luteal phases directly influence mood and energy levels.",
    severity: "info",
  },
  {
    title: "Pain Level Baseline",
    description:
      "We're building your personal pain baseline. This helps distinguish what's normal for YOU vs. what may need attention.",
    recommendation:
      "Rate your discomfort level daily using the log feature, even on pain-free days.",
    why: "Personal baselines matter more than averages. What's mild for one person may be significant for another.",
    severity: "info",
  },
];

// ── Empty State (with demo preview) ──────────────────────────────────────────

function EmptyStateWithPreview() {
  const [showPreview, setShowPreview] = useState(false);

  return (
    <Layout>
      <div className="space-y-5 pb-6" data-ocid="insights-empty">
        {/* Header */}
        <header className="pt-2">
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-primary" />
            <h1 className="text-2xl font-display font-bold text-foreground">
              AI Health Insights
            </h1>
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">
            Personalized pattern analysis, just for you
          </p>
        </header>

        {/* Get Started Banner */}
        <div
          className="rounded-2xl gradient-rose p-5 text-white shadow-card"
          data-ocid="insights-get-started"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center shrink-0">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="font-bold text-base leading-tight">
                Your insights are almost ready!
              </p>
              <p className="text-xs opacity-85 mt-0.5">
                A little more data needed
              </p>
            </div>
          </div>
          <p className="text-sm opacity-90 leading-relaxed">
            Log your cycle and daily health for{" "}
            <span className="font-bold">3+ days</span> to see your personalized
            insights here — wellness score, mood patterns, cycle predictions,
            and more.
          </p>
          <Link
            to="/log"
            className="mt-4 flex items-center justify-center gap-2 bg-white/20 hover:bg-white/30 text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition-smooth border border-white/30"
            data-ocid="insights-empty-log-cta"
          >
            <ClipboardList size={15} /> Start Logging Now
          </Link>
        </div>

        {/* Progress Steps */}
        <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            How to unlock insights
          </p>
          {[
            {
              step: 1,
              label: "Log your first cycle dates",
              to: "/calendar",
              done: false,
            },
            {
              step: 2,
              label: "Add 3+ daily health entries",
              to: "/log",
              done: false,
            },
            {
              step: 3,
              label: "Return here to see your analysis",
              to: "/insights",
              done: false,
            },
          ].map(({ step, label, to }) => (
            <Link
              key={step}
              to={to}
              className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-muted/60 transition-smooth group"
              data-ocid={`onboarding-step-${step}`}
            >
              <span className="w-7 h-7 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-primary-foreground transition-smooth">
                {step}
              </span>
              <span className="text-sm text-foreground">{label}</span>
            </Link>
          ))}
        </div>

        {/* Preview toggle */}
        <div className="text-center">
          <button
            type="button"
            onClick={() => setShowPreview((p) => !p)}
            className="inline-flex items-center gap-2 text-sm text-primary font-medium hover:text-primary/80 transition-colors"
            data-ocid="preview-toggle"
          >
            <TrendingUp size={15} />
            {showPreview ? "Hide preview" : "See a preview of your insights →"}
          </button>
        </div>

        {/* Preview insight cards */}
        {showPreview && (
          <div className="space-y-4" data-ocid="insights-preview">
            <div className="flex items-center gap-2 px-1">
              <Sparkles className="w-4 h-4 text-primary" />
              <p className="text-sm font-semibold text-foreground">
                Sample Insights Preview
              </p>
              <span className="text-[10px] bg-muted text-muted-foreground px-2 py-0.5 rounded-full font-medium">
                Demo only
              </span>
            </div>

            {/* Demo Wellness Score */}
            <div className="bg-card border border-border rounded-2xl p-5 space-y-4 opacity-70">
              <div>
                <h2 className="font-display font-bold text-foreground flex items-center gap-2 text-base">
                  <span>✨</span> Wellness Score
                </h2>
                <p className="text-xs text-muted-foreground italic mt-0.5">
                  A composite view of your cycle health, mood, and habits
                </p>
              </div>
              <ScoreRing score={72} />
            </div>

            {/* Demo pattern cards */}
            <Section
              emoji="🧠"
              title="Pattern Analysis"
              subtitle="AI-powered observations from your data"
            >
              <div className="space-y-3">
                {DEMO_INSIGHTS.map((card, i) => (
                  <PatternInsightCard
                    key={card.title}
                    card={card}
                    index={i}
                    isDemo
                  />
                ))}
              </div>
            </Section>

            <p className="text-xs text-center text-muted-foreground italic pb-2">
              These are example insights. Your real insights will be based on
              your personal health data.
            </p>
          </div>
        )}
      </div>
    </Layout>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function InsightsPage() {
  const profile = useMemo(() => getProfile(), []);
  const cycles = useMemo(() => getCycles(), []);
  const logs = useMemo(() => getDailyLogs(), []);
  const today = new Date();

  const hasData = cycles.length >= 1 && logs.length >= 3;

  // ── Wellness Score ───────────────────────────────────────────────────────────
  const wellness = useMemo(
    () => getWellnessScore(cycles, logs),
    [cycles, logs],
  );

  // ── Cycle Stats ──────────────────────────────────────────────────────────────
  const avgCycleLen = useMemo(() => getAverageCycleLength(cycles), [cycles]);
  const cycleLengths = cycles
    .filter((c) => c.cycleLength)
    .map((c) => c.cycleLength!);
  const nextPeriod = useMemo(() => getPredictedNextPeriod(cycles), [cycles]);
  const delayDays = useMemo(() => getCycleDelayDays(cycles), [cycles]);
  const ovulationWindow = nextPeriod
    ? { start: addDays(nextPeriod, -18), end: addDays(nextPeriod, -11) }
    : null;

  // ── Pattern Insights (real cycleUtils logic) ─────────────────────────────────
  const patternInsights = useMemo(
    () => getPatternInsights(cycles, logs),
    [cycles, logs],
  );

  // ── Mood Frequency ───────────────────────────────────────────────────────────
  const last30Logs = useMemo(() => {
    const now = new Date();
    return logs.filter((l) => differenceInDays(now, parseISO(l.date)) < 30);
  }, [logs]);
  const moodFreq = useMemo(() => getMoodFrequency(last30Logs), [last30Logs]);
  const moodTotal = useMemo(
    () => Object.values(moodFreq).reduce((a, b) => a + b, 0),
    [moodFreq],
  );
  const dominantMood = useMemo((): Mood | null => {
    const entries = (Object.entries(moodFreq) as [Mood, number][]).filter(
      ([, v]) => v > 0,
    );
    if (!entries.length) return null;
    return entries.sort((a, b) => b[1] - a[1])[0][0];
  }, [moodFreq]);

  const moodByPhase = useMemo(() => {
    const MOOD_SCORE: Record<Mood, number> = {
      happy: 5,
      calm: 4,
      energetic: 4,
      neutral: 3,
      tired: 2,
      sad: 2,
      anxious: 1,
      irritable: 1,
    };
    if (!cycles.length) return null;
    const phaseScores: Partial<Record<CyclePhase, number[]>> = {};
    for (const l of logs) {
      if (!l.mood) continue;
      const sorted = [...cycles].sort(
        (a, b) =>
          new Date(a.startDate).getTime() - new Date(b.startDate).getTime(),
      );
      for (let i = sorted.length - 1; i >= 0; i--) {
        const start = parseISO(sorted[i].startDate);
        const len = sorted[i].cycleLength ?? avgCycleLen;
        const day = differenceInDays(parseISO(l.date), start) + 1;
        if (day >= 1 && day <= len) {
          const phase = getCyclePhase(day, len);
          if (!phaseScores[phase]) phaseScores[phase] = [];
          phaseScores[phase]!.push(MOOD_SCORE[l.mood as Mood] ?? 3);
          break;
        }
      }
    }
    const avgs: Partial<Record<CyclePhase, number>> = {};
    for (const [p, arr] of Object.entries(phaseScores)) {
      avgs[p as CyclePhase] =
        Math.round((arr.reduce((a, b) => a + b, 0) / arr.length) * 10) / 10;
    }
    return avgs;
  }, [cycles, logs, avgCycleLen]);

  const bestPhase = useMemo(() => {
    if (!moodByPhase) return null;
    const entries = Object.entries(moodByPhase) as [CyclePhase, number][];
    if (!entries.length) return null;
    return entries.sort((a, b) => b[1] - a[1])[0][0];
  }, [moodByPhase]);

  // ── Symptom Frequency ────────────────────────────────────────────────────────
  const symptomFreq = useMemo(() => {
    const raw = getSymptomFrequency(logs);
    return (Object.entries(raw) as [string, number][])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [logs]);
  const maxSymFreq = symptomFreq[0]?.[1] ?? 1;

  const avgPain = useMemo(() => {
    if (!logs.length) return 0;
    const withPain = logs.filter((l) => (l.pain ?? l.painLevel ?? 0) > 0);
    if (!withPain.length) return 0;
    return (
      Math.round(
        (withPain.reduce((a, l) => a + (l.pain ?? l.painLevel ?? 0), 0) /
          withPain.length) *
          10,
      ) / 10
    );
  }, [logs]);

  const allMoods: Mood[] = [
    "happy",
    "calm",
    "energetic",
    "neutral",
    "tired",
    "sad",
    "anxious",
    "irritable",
  ];
  const MOOD_COLOR: Record<Mood, string> = {
    happy: "oklch(0.72 0.16 136)",
    calm: "oklch(0.65 0.12 220)",
    energetic: "oklch(0.78 0.14 70)",
    neutral: "oklch(0.68 0.05 200)",
    tired: "oklch(0.62 0.08 240)",
    sad: "oklch(0.58 0.1 290)",
    anxious: "oklch(0.66 0.18 30)",
    irritable: "oklch(0.55 0.22 20)",
  };

  if (!profile) return null;

  // ── Empty state with demo preview ────────────────────────────────────────────
  if (!hasData) {
    return <EmptyStateWithPreview />;
  }

  return (
    <Layout>
      <div className="space-y-5 pb-6" data-ocid="insights-page">
        {/* ── Header ── */}
        <header className="pt-2">
          <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest mb-1">
            {format(today, "EEEE, MMMM d")}
          </p>
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-primary" />
            <h1 className="text-2xl font-display font-bold text-foreground">
              Your Health Insights
            </h1>
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">
            Based on your personal patterns
          </p>
        </header>

        {/* ── A: Wellness Score ── */}
        <Section
          emoji="✨"
          title="Wellness Score"
          subtitle="A composite view of your cycle health, mood, and habits"
        >
          <ScoreRing score={wellness.total} />
          <div className="space-y-2.5 pt-3 border-t border-border">
            <SubScoreBar
              label="Cycle Regularity"
              value={wellness.regularity}
              max={25}
              colorStyle="oklch(0.65 0.12 220)"
            />
            <SubScoreBar
              label="Mood Balance"
              value={wellness.moodScore}
              max={25}
              colorStyle="oklch(0.72 0.16 136)"
            />
            <SubScoreBar
              label="Pain Management"
              value={wellness.painScore}
              max={25}
              colorStyle="oklch(0.72 0.18 0)"
            />
            <SubScoreBar
              label="Logging Consistency"
              value={wellness.consistency}
              max={25}
              colorStyle="oklch(0.68 0.14 80)"
            />
          </div>
        </Section>

        {/* ── E: Next Period Prediction ── */}
        <NextPeriodCard
          nextPeriod={nextPeriod}
          cycleCount={cycles.length}
          avgLength={avgCycleLen}
          delayDays={delayDays}
        />

        {/* ── C: Cycle Trends ── */}
        {cycleLengths.length >= 2 && (
          <Section
            emoji="📅"
            title="Cycle Trends"
            subtitle="Your recent cycle lengths at a glance"
          >
            <CycleTrendChart lengths={cycleLengths} avg={avgCycleLen} />
            {ovulationWindow && (
              <div className="bg-[oklch(0.82_0.15_136/0.08)] border border-[oklch(0.82_0.15_136/0.3)] rounded-xl px-4 py-3">
                <p className="text-xs font-semibold text-foreground mb-0.5">
                  🌿 Fertile Window (predicted)
                </p>
                <p className="text-sm font-bold text-foreground">
                  {format(ovulationWindow.start, "MMM d")} –{" "}
                  {format(ovulationWindow.end, "MMM d")}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Est. ovulation:{" "}
                  {nextPeriod ? format(addDays(nextPeriod, -14), "MMM d") : "—"}
                </p>
              </div>
            )}
          </Section>
        )}

        {/* ── B: Pattern Analysis ── */}
        <Section
          emoji="🧠"
          title="Pattern Analysis"
          subtitle="AI-powered observations from your data"
        >
          {patternInsights.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              Keep logging daily to unlock deeper insights.
            </p>
          ) : (
            <div className="space-y-3">
              {patternInsights.map((card, i) => (
                <PatternInsightCard key={card.title} card={card} index={i} />
              ))}
            </div>
          )}
        </Section>

        {/* ── D: Mood & Symptom Summary ── */}
        <Section
          emoji="💜"
          title="Mood & Symptoms"
          subtitle="Your emotional and physical patterns this month"
        >
          {last30Logs.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No data logged in the last 30 days.
            </p>
          ) : (
            <div className="space-y-4">
              {/* Dominant mood highlight */}
              {dominantMood && (
                <div className="flex items-center gap-3 bg-primary/8 border border-primary/20 rounded-xl px-4 py-3">
                  <span className="text-2xl">{MOOD_EMOJIS[dominantMood]}</span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Most frequent mood
                    </p>
                    <p className="text-base font-bold text-foreground">
                      {MOOD_LABELS[dominantMood]}
                    </p>
                    {bestPhase && (
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Mood tends to peak during your{" "}
                        <span className="font-medium capitalize">
                          {bestPhase}
                        </span>{" "}
                        phase
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Mood distribution bars */}
              <div className="space-y-2">
                {allMoods.map((m) => {
                  const count = moodFreq[m] ?? 0;
                  const pct =
                    moodTotal > 0 ? Math.round((count / moodTotal) * 100) : 0;
                  if (count === 0) return null;
                  return (
                    <div
                      key={m}
                      className="flex items-center gap-3"
                      data-ocid={`mood-bar-${m}`}
                    >
                      <span className="text-base w-6 shrink-0">
                        {MOOD_EMOJIS[m]}
                      </span>
                      <span className="text-xs w-16 shrink-0 text-muted-foreground">
                        {MOOD_LABELS[m]}
                      </span>
                      <div className="flex-1 h-3 rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{
                            width: `${pct}%`,
                            background: MOOD_COLOR[m],
                          }}
                        />
                      </div>
                      <span className="text-xs font-medium text-foreground w-8 text-right shrink-0">
                        {pct}%
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Top symptoms */}
              {symptomFreq.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    Top Symptoms
                  </p>
                  <div className="space-y-2">
                    {symptomFreq.slice(0, 3).map(([sym, count]) => {
                      const pct = Math.round((count / maxSymFreq) * 100);
                      return (
                        <div
                          key={sym}
                          className="flex items-center gap-3"
                          data-ocid={`symptom-bar-${sym}`}
                        >
                          <span className="text-xs w-28 shrink-0 text-muted-foreground truncate">
                            {SYMPTOM_LABELS[sym] ?? sym}
                          </span>
                          <div className="flex-1 h-2.5 rounded-full bg-muted overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-700"
                              style={{
                                width: `${pct}%`,
                                background: "oklch(0.72 0.18 0)",
                              }}
                            />
                          </div>
                          <span className="text-xs font-medium text-foreground w-6 text-right shrink-0">
                            {count}x
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </Section>

        {/* ── Pain Summary ── */}
        {logs.length >= 3 && (
          <Section
            emoji="💊"
            title="Pain Overview"
            subtitle="Your average discomfort levels"
          >
            <div className="flex items-center gap-4">
              <div className="text-center">
                <p className="text-4xl font-bold font-display text-foreground">
                  {avgPain}
                </p>
                <p className="text-xs text-muted-foreground">/10 avg</p>
              </div>
              <div className="flex-1">
                <div className="h-3 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${(avgPain / 10) * 100}%`,
                      background:
                        avgPain <= 3
                          ? "oklch(0.68 0.16 136)"
                          : avgPain <= 6
                            ? "oklch(0.75 0.14 70)"
                            : "oklch(0.66 0.22 20)",
                    }}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  {avgPain <= 3
                    ? "✅ Low — great pain management!"
                    : avgPain <= 6
                      ? "🟡 Moderate — self-care can help"
                      : "🔴 High — consider consulting a professional"}
                </p>
              </div>
            </div>
          </Section>
        )}

        {/* ── Disclaimer ── */}
        <p className="text-xs text-muted-foreground text-center pb-2 italic">
          CyraSense provides informational insights, not medical diagnosis.
          Always consult a healthcare provider for health concerns.
        </p>
      </div>
    </Layout>
  );
}
