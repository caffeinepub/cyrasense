import { Link } from "@tanstack/react-router";
import { addDays, differenceInDays, format, parseISO, subDays } from "date-fns";
import { Brain, Minus, Sparkles, TrendingDown, TrendingUp } from "lucide-react";
import { useMemo, useState } from "react";
import { Layout } from "../components/Layout";
import {
  getAverageCycleLength,
  getCyclePhase,
  getPredictedNextPeriod,
} from "../lib/cycleUtils";
import { getCycles, getDailyLogs, getProfile } from "../lib/storage";
import type { CyclePhase, Mood, Symptom } from "../types";
import { MOOD_LABELS, SYMPTOM_LABELS } from "../types";

// ── Score helpers ─────────────────────────────────────────────────────────────

const MOOD_SCORE: Record<Mood, number> = {
  happy: 5,
  calm: 4,
  energetic: 4,
  anxious: 1,
  sad: 2,
  irritable: 1,
};

interface WellnessScores {
  total: number;
  regularity: number;
  mood: number;
  pain: number;
  consistency: number;
}

function computeWellnessScore(
  cycles: ReturnType<typeof getCycles>,
  logs: ReturnType<typeof getDailyLogs>,
): WellnessScores {
  // Regularity (0–30)
  let regularity = 0;
  const lengths = cycles
    .filter((c) => c.cycleLength)
    .map((c) => c.cycleLength!);
  if (lengths.length >= 2) {
    const mean = lengths.reduce((a, b) => a + b, 0) / lengths.length;
    const maxDev = Math.max(...lengths.map((l) => Math.abs(l - mean)));
    if (maxDev < 2) regularity = 30;
    else if (maxDev < 4) regularity = 20;
    else if (maxDev < 7) regularity = 10;
  }

  // Mood (0–25) – last 7 days
  const today = new Date();
  const last7 = logs.filter(
    (l) => differenceInDays(today, parseISO(l.date)) < 7,
  );
  let mood = 0;
  if (last7.length > 0) {
    const moodTotal = last7.reduce(
      (acc, l) => acc + (MOOD_SCORE[l.mood] ?? 3),
      0,
    );
    mood = Math.round((moodTotal / (last7.length * 5)) * 25);
  }

  // Pain (0–25) – avg pain from all logs
  let pain = 0;
  if (logs.length > 0) {
    const avg = logs.reduce((acc, l) => acc + l.painLevel, 0) / logs.length;
    if (avg <= 3) pain = 25;
    else if (avg <= 5) pain = 18;
    else if (avg <= 7) pain = 10;
    else pain = 5;
  }

  // Consistency (0–20) – % of last 30 days with logs
  let consistency = 0;
  const last30Set = new Set(
    logs
      .filter((l) => differenceInDays(today, parseISO(l.date)) < 30)
      .map((l) => l.date),
  );
  consistency = Math.round((last30Set.size / 30) * 20);

  return {
    total: regularity + mood + pain + consistency,
    regularity,
    mood,
    pain,
    consistency,
  };
}

// ── Wellness Score Ring ───────────────────────────────────────────────────────

function ScoreRing({ score }: { score: number }) {
  const r = 58;
  const circ = 2 * Math.PI * r;
  const fill = circ - (circ * score) / 100;
  const color =
    score >= 70
      ? "oklch(0.68 0.18 136)"
      : score >= 40
        ? "oklch(0.78 0.14 70)"
        : "oklch(0.72 0.18 0)";

  const msg =
    score >= 70
      ? "Your wellness looks great! Keep it up 🌟"
      : score >= 40
        ? "You're doing well — a few improvements can make a big difference 💪"
        : "Let's work on improving your wellness together 🌸";

  return (
    <div
      className="flex flex-col items-center gap-4"
      data-ocid="wellness-score-ring"
    >
      <div className="relative">
        <svg
          width="140"
          height="140"
          viewBox="0 0 140 140"
          aria-label="Wellness score ring"
          role="img"
        >
          <circle
            cx="70"
            cy="70"
            r={r}
            fill="none"
            stroke="oklch(0.92 0.04 50)"
            strokeWidth="12"
          />
          <circle
            cx="70"
            cy="70"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={fill}
            transform="rotate(-90 70 70)"
            style={{ transition: "stroke-dashoffset 1s ease-out" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold font-display text-foreground">
            {score}
          </span>
          <span className="text-xs text-muted-foreground font-medium">
            /100
          </span>
        </div>
      </div>
      <p className="text-sm text-center text-muted-foreground max-w-xs leading-relaxed">
        {msg}
      </p>
    </div>
  );
}

function SubScoreBar({
  label,
  value,
  max,
  color,
}: { label: string; value: number; max: number; color: string }) {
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
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    </div>
  );
}

// ── Stat card ─────────────────────────────────────────────────────────────────

function StatCard({
  icon,
  label,
  value,
  sub,
}: { icon: string; label: string; value: string; sub?: string }) {
  return (
    <div
      className="bg-card border border-border rounded-xl p-3 card-elevated"
      data-ocid="stat-card"
    >
      <span className="text-xl block mb-1">{icon}</span>
      <p className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground mb-0.5">
        {label}
      </p>
      <p className="text-sm font-semibold text-foreground leading-snug">
        {value}
      </p>
      {sub && <p className="text-[10px] text-muted-foreground mt-0.5">{sub}</p>}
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

// ── Mood bar chart ────────────────────────────────────────────────────────────

const MOOD_COLORS: Record<Mood, string> = {
  happy: "oklch(0.82 0.15 136)",
  calm: "oklch(0.75 0.12 284)",
  energetic: "oklch(0.78 0.14 70)",
  anxious: "oklch(0.72 0.18 0)",
  sad: "oklch(0.65 0.12 290)",
  irritable: "oklch(0.55 0.22 25)",
};

const MOOD_EMOJI: Record<Mood, string> = {
  happy: "😊",
  calm: "😌",
  energetic: "⚡",
  anxious: "😰",
  sad: "😢",
  irritable: "😤",
};

function MoodBar({
  mood,
  count,
  total,
}: { mood: Mood; count: number; total: number }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  const label = MOOD_LABELS[mood].split(" ")[0];
  return (
    <div className="flex items-center gap-3" data-ocid={`mood-bar-${mood}`}>
      <span className="text-base w-6 flex-shrink-0">{MOOD_EMOJI[mood]}</span>
      <span className="text-xs w-16 flex-shrink-0 text-muted-foreground">
        {label}
      </span>
      <div className="flex-1 h-3 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: MOOD_COLORS[mood] }}
        />
      </div>
      <span className="text-xs font-medium text-foreground w-8 text-right flex-shrink-0">
        {pct}%
      </span>
    </div>
  );
}

// ── Symptom chip ──────────────────────────────────────────────────────────────

function SymptomChip({
  symptom,
  count,
  maxCount,
  trend,
}: {
  symptom: Symptom;
  count: number;
  maxCount: number;
  trend: "up" | "down" | "flat";
}) {
  const ratio = count / maxCount;
  const bg =
    ratio > 0.6
      ? "bg-[oklch(0.72_0.18_0/0.12)] text-[oklch(0.5_0.2_25)]"
      : ratio > 0.3
        ? "bg-[oklch(0.75_0.12_284/0.12)] text-[oklch(0.5_0.14_284)]"
        : "bg-[oklch(0.82_0.15_136/0.12)] text-[oklch(0.5_0.15_136)]";
  const TrendIcon =
    trend === "up" ? TrendingUp : trend === "down" ? TrendingDown : Minus;
  return (
    <div
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${bg}`}
      data-ocid={`symptom-chip-${symptom}`}
    >
      <span>{SYMPTOM_LABELS[symptom]}</span>
      <span className="font-bold">{count}x</span>
      <TrendIcon size={10} />
    </div>
  );
}

// ── Pain histogram bar ────────────────────────────────────────────────────────

function PainBar({
  level,
  count,
  maxCount,
}: { level: number; count: number; maxCount: number }) {
  const pct = maxCount > 0 ? Math.round((count / maxCount) * 100) : 0;
  const color =
    level <= 3
      ? "oklch(0.82 0.15 136)"
      : level <= 6
        ? "oklch(0.78 0.14 70)"
        : "oklch(0.55 0.22 25)";
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="w-6 h-16 bg-muted rounded-t-sm overflow-hidden flex flex-col justify-end">
        <div
          className="w-full rounded-t-sm transition-all duration-700"
          style={{ height: `${pct}%`, background: color }}
        />
      </div>
      <span className="text-[10px] text-muted-foreground">{level}</span>
    </div>
  );
}

// ── Recommendation card ───────────────────────────────────────────────────────

interface Rec {
  icon: string;
  title: string;
  body: string;
  why: string;
  gradient: string;
}

function RecCard({ rec }: { rec: Rec }) {
  const [open, setOpen] = useState(false);
  return (
    <div
      className={`rounded-2xl p-4 card-elevated ${rec.gradient}`}
      data-ocid={`rec-card-${rec.title.toLowerCase().replace(/\s+/g, "-")}`}
    >
      <div className="flex items-start gap-3">
        <span className="text-2xl flex-shrink-0" aria-hidden>
          {rec.icon}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-foreground text-sm">{rec.title}</p>
          <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
            {rec.body}
          </p>
          {open && (
            <p className="text-xs mt-2 text-muted-foreground bg-background/60 rounded-lg px-3 py-2 leading-relaxed">
              💡 <span className="font-medium">Why for you:</span> {rec.why}
            </p>
          )}
          <button
            type="button"
            onClick={() => setOpen((p) => !p)}
            className="mt-2 text-[11px] font-semibold text-primary underline underline-offset-2 hover:opacity-80 transition-smooth"
          >
            {open ? "Show less" : "Learn More"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function InsightsPage() {
  const profile = useMemo(() => getProfile(), []);
  const cycles = useMemo(() => getCycles(), []);
  const logs = useMemo(() => getDailyLogs(), []);
  const today = new Date();

  const hasData = cycles.length >= 1 && logs.length >= 3;

  // ── Wellness score ───────────────────────────────────────────────────────────
  const scores = useMemo(
    () => computeWellnessScore(cycles, logs),
    [cycles, logs],
  );

  // ── Cycle analysis ───────────────────────────────────────────────────────────
  const avgCycleLen = useMemo(() => getAverageCycleLength(cycles), [cycles]);
  const cycleRegularity = useMemo(() => {
    const lengths = cycles
      .filter((c) => c.cycleLength)
      .map((c) => c.cycleLength!);
    if (lengths.length < 2) return "Not enough data";
    const mean = lengths.reduce((a, b) => a + b, 0) / lengths.length;
    const maxDev = Math.max(...lengths.map((l) => Math.abs(l - mean)));
    if (maxDev <= 2) return "Regular ✅";
    if (maxDev <= 5) return "Slightly Irregular ⚠️";
    return "Irregular 🔴";
  }, [cycles]);

  const periodDurations = cycles.map((c) => c.periodDuration).filter(Boolean);
  const avgPeriodDuration =
    periodDurations.length > 0
      ? Math.round(
          periodDurations.reduce((a, b) => a + b, 0) / periodDurations.length,
        )
      : null;

  const cycleLengths = cycles
    .filter((c) => c.cycleLength)
    .map((c) => c.cycleLength!);
  const longestCycle =
    cycleLengths.length > 0 ? Math.max(...cycleLengths) : null;
  const shortestCycle =
    cycleLengths.length > 0 ? Math.min(...cycleLengths) : null;

  const nextPeriod = useMemo(() => getPredictedNextPeriod(cycles), [cycles]);
  const ovulationWindow = nextPeriod
    ? { start: addDays(nextPeriod, -18), end: addDays(nextPeriod, -11) }
    : null;

  // cycle trend – last 3 vs before
  const cycleTrend = useMemo(() => {
    if (cycleLengths.length < 4) return "flat" as const;
    const recent = cycleLengths.slice(-3);
    const older = cycleLengths.slice(-6, -3);
    if (older.length === 0) return "flat" as const;
    const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
    const olderAvg = older.reduce((a, b) => a + b, 0) / older.length;
    if (recentAvg > olderAvg + 1) return "up" as const;
    if (recentAvg < olderAvg - 1) return "down" as const;
    return "flat" as const;
  }, [cycleLengths]);

  // ── Mood trends ──────────────────────────────────────────────────────────────
  const last30Logs = useMemo(
    () => logs.filter((l) => differenceInDays(today, parseISO(l.date)) < 30),
    [logs, today],
  );

  const moodCounts = useMemo(() => {
    const counts: Partial<Record<Mood, number>> = {};
    for (const l of last30Logs) {
      counts[l.mood] = (counts[l.mood] ?? 0) + 1;
    }
    return counts;
  }, [last30Logs]);

  const dominantMood = useMemo(() => {
    const entries = Object.entries(moodCounts) as [Mood, number][];
    if (entries.length === 0) return null;
    return entries.sort((a, b) => b[1] - a[1])[0][0];
  }, [moodCounts]);

  const allMoods: Mood[] = [
    "happy",
    "calm",
    "energetic",
    "anxious",
    "sad",
    "irritable",
  ];

  // mood by phase
  const moodByPhase = useMemo(() => {
    if (!cycles.length) return null;
    const phaseScores: Partial<Record<CyclePhase, number[]>> = {};
    for (const l of logs) {
      if (!l.mood) continue;
      // find cycle phase for this log date
      const sorted = [...cycles].sort(
        (a, b) =>
          new Date(a.startDate).getTime() - new Date(b.startDate).getTime(),
      );
      for (let i = sorted.length - 1; i >= 0; i--) {
        const start = parseISO(sorted[i].startDate);
        const len = sorted[i].cycleLength ?? avgCycleLen;
        const logDate = parseISO(l.date);
        const day = differenceInDays(logDate, start) + 1;
        if (day >= 1 && day <= len) {
          const phase = getCyclePhase(day, len);
          if (!phaseScores[phase]) phaseScores[phase] = [];
          phaseScores[phase]!.push(MOOD_SCORE[l.mood] ?? 3);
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

  const worstPhase = useMemo(() => {
    if (!moodByPhase) return null;
    const entries = Object.entries(moodByPhase) as [CyclePhase, number][];
    if (!entries.length) return null;
    return entries.sort((a, b) => a[1] - b[1])[0][0];
  }, [moodByPhase]);

  // ── Symptom analysis ─────────────────────────────────────────────────────────
  const symptomFreq = useMemo(() => {
    const freq: Partial<Record<Symptom, number>> = {};
    for (const l of logs) {
      for (const s of l.symptoms) freq[s] = (freq[s] ?? 0) + 1;
    }
    return Object.entries(freq)
      .sort((a, b) => (b[1] as number) - (a[1] as number))
      .slice(0, 5) as [Symptom, number][];
  }, [logs]);

  const maxSymFreq = symptomFreq[0]?.[1] ?? 1;

  const symptomTrend = useMemo(() => {
    const half = Math.floor(logs.length / 2);
    if (half < 3) return "flat" as const;
    const older = logs.slice(0, half);
    const newer = logs.slice(half);
    const oldAvg =
      older.reduce((a, l) => a + l.symptoms.length, 0) / older.length;
    const newAvg =
      newer.reduce((a, l) => a + l.symptoms.length, 0) / newer.length;
    if (newAvg > oldAvg + 0.3) return "up" as const;
    if (newAvg < oldAvg - 0.3) return "down" as const;
    return "flat" as const;
  }, [logs]);

  // ── Pain analysis ────────────────────────────────────────────────────────────
  const avgPain = useMemo(
    () =>
      logs.length > 0
        ? Math.round(
            (logs.reduce((a, l) => a + l.painLevel, 0) / logs.length) * 10,
          ) / 10
        : 0,
    [logs],
  );

  const painDist = useMemo(() => {
    const dist: number[] = new Array(10).fill(0);
    for (const l of logs) {
      const idx = Math.min(Math.max(l.painLevel - 1, 0), 9);
      dist[idx]++;
    }
    return dist;
  }, [logs]);
  const maxPainCount = Math.max(...painDist, 1);

  const painTip =
    avgPain <= 3
      ? "Your pain levels are well-managed. Gentle yoga and heat therapy can help maintain this."
      : avgPain <= 6
        ? "Moderate pain is common. Try magnesium-rich foods, warm compresses, and paced rest."
        : "High pain levels deserve attention. Consider tracking patterns and discussing with a healthcare provider.";

  // ── Predictive insights ──────────────────────────────────────────────────────
  const confidence =
    cycleLengths.length >= 3
      ? scores.regularity >= 20
        ? "High"
        : "Medium"
      : "Low";

  // ── Recommendations ──────────────────────────────────────────────────────────
  const recommendations = useMemo(() => {
    const recs: Rec[] = [];
    if (avgPain >= 6)
      recs.push({
        icon: "🧘‍♀️",
        title: "Yoga for Cramps",
        body: "Gentle stretches like child's pose and cat-cow can ease menstrual cramping significantly.",
        why: `Your average pain level is ${avgPain}/10. Yoga has been shown to reduce pain intensity by up to 30%.`,
        gradient:
          "bg-[oklch(0.72_0.18_0/0.08)] border border-[oklch(0.72_0.18_0/0.2)]",
      });
    if (dominantMood === "anxious" || dominantMood === "sad")
      recs.push({
        icon: "🥗",
        title: "Add Iron-Rich Foods",
        body: "Low iron can amplify fatigue, mood swings, and anxiety — especially around your period.",
        why: `Your dominant mood this month has been ${dominantMood}. Leafy greens, lentils, and seeds can help.`,
        gradient:
          "bg-[oklch(0.82_0.15_136/0.08)] border border-[oklch(0.82_0.15_136/0.2)]",
      });
    if (scores.regularity < 15 && cycles.length >= 3)
      recs.push({
        icon: "🏥",
        title: "Book a Checkup",
        body: "Irregular cycles are often manageable, but a gynaecologist visit can give you real clarity.",
        why: "Your cycle variation suggests irregularity. A professional can rule out treatable conditions.",
        gradient:
          "bg-[oklch(0.75_0.12_284/0.08)] border border-[oklch(0.75_0.12_284/0.2)]",
      });
    if (
      avgPain >= 5 &&
      (dominantMood === "sad" || dominantMood === "irritable")
    )
      recs.push({
        icon: "😴",
        title: "Try Sleep Tracking",
        body: "Poor sleep amplifies pain perception and mood changes. Aim for 7–9 hours around your period.",
        why: "Combined pain + low mood suggests disrupted recovery cycles. Better sleep = better resilience.",
        gradient:
          "bg-[oklch(0.68_0.14_80/0.08)] border border-[oklch(0.68_0.14_80/0.2)]",
      });
    if (scores.consistency < 10)
      recs.push({
        icon: "📓",
        title: "Log More Consistently",
        body: "Logging even 3 data points per week unlocks richer AI insights and trend detection.",
        why: `Your logging consistency score is ${scores.consistency}/20. More data = smarter predictions.`,
        gradient:
          "bg-[oklch(0.92_0.08_12/0.6)] border border-[oklch(0.72_0.18_0/0.15)]",
      });
    recs.push({
      icon: "💧",
      title: "Stay Hydrated",
      body: "Hydration directly affects energy, skin clarity, and hormonal balance throughout your cycle.",
      why: "Consistently recommended across all cycle phases for reducing bloating and fatigue.",
      gradient:
        "bg-[oklch(0.75_0.12_284/0.07)] border border-[oklch(0.75_0.12_284/0.2)]",
    });
    return recs.slice(0, 6);
  }, [avgPain, dominantMood, scores, cycles.length]);

  if (!profile) return null;

  // ── Empty state ──────────────────────────────────────────────────────────────
  if (!hasData) {
    return (
      <Layout>
        <div
          className="flex flex-col items-center justify-center min-h-[70vh] text-center gap-6 px-4"
          data-ocid="insights-empty"
        >
          <span className="text-6xl">🧠</span>
          <div>
            <h1 className="text-xl font-display font-bold text-foreground mb-2">
              Not Enough Data Yet
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              Log at least 1 cycle and 3 daily entries to unlock your
              personalized AI insights. Your data helps us understand you
              better.
            </p>
          </div>
          <Link
            to="/log"
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-semibold text-sm px-6 py-3 rounded-full transition-smooth hover:opacity-90 active:scale-95"
            data-ocid="insights-empty-cta"
          >
            <Sparkles size={16} /> Start Logging
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-5" data-ocid="insights-page">
        {/* ── Header ── */}
        <header className="pt-2">
          <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest mb-1">
            {format(today, "EEEE, MMMM d, yyyy")}
          </p>
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-primary" />
            <h1 className="text-2xl font-display font-bold text-foreground">
              Your Health Insights
            </h1>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Personalized analysis based on your data
          </p>
        </header>

        {/* ── SECTION 1: Wellness Score ── */}
        <Section
          emoji="✨"
          title="Wellness Score"
          subtitle="A composite view of your cycle health, mood, and habits"
        >
          <ScoreRing score={scores.total} />
          <div className="space-y-2.5 pt-2 border-t border-border">
            <SubScoreBar
              label="Cycle Regularity"
              value={scores.regularity}
              max={30}
              color="oklch(0.75 0.12 284)"
            />
            <SubScoreBar
              label="Mood (last 7 days)"
              value={scores.mood}
              max={25}
              color="oklch(0.82 0.15 136)"
            />
            <SubScoreBar
              label="Pain Management"
              value={scores.pain}
              max={25}
              color="oklch(0.72 0.18 0)"
            />
            <SubScoreBar
              label="Logging Consistency"
              value={scores.consistency}
              max={20}
              color="oklch(0.68 0.14 80)"
            />
          </div>
        </Section>

        {/* ── SECTION 2: Cycle Analysis ── */}
        <Section
          emoji="📅"
          title="Cycle Analysis"
          subtitle="Patterns and trends from your cycle history"
        >
          <div className="grid grid-cols-2 gap-3">
            <StatCard
              icon="⟳"
              label="Avg Cycle Length"
              value={`${avgCycleLen} days`}
              sub={
                cycleTrend === "up"
                  ? "↑ Getting longer"
                  : cycleTrend === "down"
                    ? "↓ Getting shorter"
                    : "→ Stable"
              }
            />
            <StatCard icon="🏷️" label="Regularity" value={cycleRegularity} />
            <StatCard
              icon="🩸"
              label="Avg Period Duration"
              value={
                avgPeriodDuration
                  ? `${avgPeriodDuration} days`
                  : "Not enough data"
              }
            />
            <StatCard
              icon="📊"
              label="Cycle Range"
              value={
                longestCycle && shortestCycle
                  ? `${shortestCycle}–${longestCycle} days`
                  : "Need more data"
              }
            />
            <StatCard
              icon="🔮"
              label="Next Period"
              value={nextPeriod ? format(nextPeriod, "MMM d") : "—"}
              sub={
                nextPeriod && differenceInDays(nextPeriod, today) > 0
                  ? `In ${differenceInDays(nextPeriod, today)} days`
                  : nextPeriod
                    ? "May have started"
                    : ""
              }
            />
            <StatCard
              icon="🌿"
              label="Fertile Window"
              value={
                ovulationWindow
                  ? `${format(ovulationWindow.start, "MMM d")} – ${format(ovulationWindow.end, "MMM d")}`
                  : "—"
              }
              sub="Predicted"
            />
          </div>
        </Section>

        {/* ── SECTION 3: Mood Trends ── */}
        <Section
          emoji="💜"
          title="Mood Trends"
          subtitle="How your emotional wellbeing has looked over the last 30 days"
        >
          {last30Logs.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No mood data for the last 30 days.
            </p>
          ) : (
            <>
              <div className="space-y-3">
                {allMoods.map((m) => (
                  <MoodBar
                    key={m}
                    mood={m}
                    count={moodCounts[m] ?? 0}
                    total={last30Logs.length}
                  />
                ))}
              </div>
              {dominantMood && (
                <div className="bg-[oklch(0.75_0.12_284/0.08)] border border-[oklch(0.75_0.12_284/0.2)] rounded-xl p-3">
                  <p className="text-xs font-semibold text-foreground">
                    Dominant mood: {MOOD_EMOJI[dominantMood]}{" "}
                    {MOOD_LABELS[dominantMood].split(" ")[0]}
                  </p>
                  {bestPhase && worstPhase && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Your mood tends to be best during{" "}
                      <span className="font-medium capitalize">
                        {bestPhase}
                      </span>{" "}
                      phase and lower during{" "}
                      <span className="font-medium capitalize">
                        {worstPhase}
                      </span>{" "}
                      phase.
                    </p>
                  )}
                </div>
              )}
              {worstPhase === "luteal" && (
                <p className="text-xs text-muted-foreground italic">
                  💡 Mood Insight: Many women feel more anxious or irritable in
                  the luteal phase — magnesium-rich foods like dark chocolate
                  and spinach can help balance mood.
                </p>
              )}
            </>
          )}
        </Section>

        {/* ── SECTION 4: Symptom Patterns ── */}
        <Section
          emoji="🔍"
          title="Symptom Patterns"
          subtitle="Your most frequent symptoms and how they are trending"
        >
          {symptomFreq.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No symptoms logged yet.
            </p>
          ) : (
            <>
              <div className="flex flex-wrap gap-2">
                {symptomFreq.map(([sym, cnt]) => (
                  <SymptomChip
                    key={sym}
                    symptom={sym}
                    count={cnt}
                    maxCount={maxSymFreq}
                    trend={symptomTrend}
                  />
                ))}
              </div>
              <p className="text-xs text-muted-foreground italic">
                {symptomTrend === "up"
                  ? "⚠️ Your symptom frequency has been increasing lately. Consider discussing with a healthcare provider."
                  : symptomTrend === "down"
                    ? "✅ Your symptoms are improving over time — great progress!"
                    : "→ Symptom patterns appear stable over recent cycles."}
              </p>
            </>
          )}
        </Section>

        {/* ── SECTION 5: Pain Analysis ── */}
        <Section
          emoji="💊"
          title="Pain Analysis"
          subtitle="Your pain levels across time and cycle phases"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-3xl font-display font-bold text-foreground">
                {avgPain}
                <span className="text-base text-muted-foreground font-normal">
                  /10
                </span>
              </p>
              <p className="text-xs text-muted-foreground">
                Average pain level
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-foreground">
                {avgPain <= 3
                  ? "Low 🟢"
                  : avgPain <= 6
                    ? "Moderate 🟡"
                    : "High 🔴"}
              </p>
              <p className="text-xs text-muted-foreground">Pain category</p>
            </div>
          </div>
          <div className="flex items-end gap-1 pt-2">
            {painDist.map((cnt, i) => (
              <PainBar
                key={`pain-${i + 1}`}
                level={i + 1}
                count={cnt}
                maxCount={maxPainCount}
              />
            ))}
          </div>
          <p className="text-xs text-muted-foreground italic mt-1">
            💡 {painTip}
          </p>
        </Section>

        {/* ── SECTION 6: Predictive Insights ── */}
        <Section
          emoji="🔮"
          title="Predictive Insights"
          subtitle="What to expect in your upcoming cycle based on your history"
        >
          <div className="grid grid-cols-1 gap-3">
            <div
              className="bg-[oklch(0.72_0.18_0/0.07)] border border-[oklch(0.72_0.18_0/0.2)] rounded-xl p-4"
              data-ocid="predictive-period"
            >
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1">
                Next Period
              </p>
              <p className="text-base font-bold text-foreground">
                {nextPeriod
                  ? format(nextPeriod, "MMMM d, yyyy")
                  : "Not enough data"}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Confidence: <span className="font-semibold">{confidence}</span>
              </p>
            </div>
            {ovulationWindow && (
              <div
                className="bg-[oklch(0.82_0.15_136/0.07)] border border-[oklch(0.82_0.15_136/0.2)] rounded-xl p-4"
                data-ocid="predictive-fertile"
              >
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1">
                  Fertile Window
                </p>
                <p className="text-base font-bold text-foreground">
                  {format(ovulationWindow.start, "MMM d")} –{" "}
                  {format(ovulationWindow.end, "MMM d")}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Estimated ovulation:{" "}
                  {format(addDays(nextPeriod!, -14), "MMM d")}
                </p>
              </div>
            )}
            {dominantMood && (
              <div
                className="bg-[oklch(0.75_0.12_284/0.07)] border border-[oklch(0.75_0.12_284/0.2)] rounded-xl p-4"
                data-ocid="predictive-mood"
              >
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1">
                  Expected Mood Trend
                </p>
                <p className="text-sm text-foreground">
                  Based on your history, you may feel{" "}
                  <span className="font-semibold">
                    {MOOD_LABELS[dominantMood].split(" ")[0]}
                  </span>{" "}
                  during your next follicular phase.
                </p>
              </div>
            )}
            {symptomFreq.length > 0 && (
              <div
                className="bg-[oklch(0.68_0.14_80/0.07)] border border-[oklch(0.68_0.14_80/0.2)] rounded-xl p-4"
                data-ocid="predictive-symptoms"
              >
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1">
                  Likely Symptoms
                </p>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {symptomFreq.slice(0, 3).map(([sym]) => (
                    <span
                      key={sym}
                      className="text-xs bg-card border border-border px-2 py-0.5 rounded-full text-foreground"
                    >
                      {SYMPTOM_LABELS[sym]}
                    </span>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Based on your most frequent logged symptoms.
                </p>
              </div>
            )}
          </div>
        </Section>

        {/* ── SECTION 7: Recommendations ── */}
        <Section
          emoji="🌸"
          title="Personalized Recommendations"
          subtitle="Actionable steps based on your actual health patterns"
        >
          <div className="space-y-3">
            {recommendations.map((rec) => (
              <RecCard key={rec.title} rec={rec} />
            ))}
          </div>
        </Section>

        {/* ── Disclaimer ── */}
        <p className="text-xs text-muted-foreground text-center pb-2 italic">
          CyraSense provides informational insights, not medical diagnosis.
          Always consult a healthcare provider for health concerns.
        </p>
      </div>
    </Layout>
  );
}
