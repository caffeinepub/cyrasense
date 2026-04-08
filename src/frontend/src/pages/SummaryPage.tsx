import { addDays, differenceInDays, format, parseISO } from "date-fns";
import { useEffect, useState } from "react";
import { Layout } from "../components/Layout";
import {
  getAverageCycleLength,
  getCycleComparisonInsight,
} from "../lib/cycleUtils";
import { getCycles, getDailyLogs, getProfile } from "../lib/storage";
import type { CycleEntry, DailyLog, Mood, Symptom } from "../types";
import { MOOD_LABELS, SYMPTOM_LABELS } from "../types";

// ── Types & Constants ─────────────────────────────────────────────────────────

const MOOD_ICONS: Record<Mood, string> = {
  happy: "😊",
  calm: "😌",
  anxious: "😰",
  sad: "😢",
  irritable: "😤",
  energetic: "⚡",
  tired: "😴",
  neutral: "😐",
};

const MOOD_COLORS: Record<Mood, string> = {
  happy: "oklch(0.82 0.15 136)",
  calm: "oklch(0.75 0.12 284)",
  anxious: "oklch(0.68 0.14 80)",
  sad: "oklch(0.60 0.14 284)",
  irritable: "oklch(0.72 0.18 0)",
  energetic: "oklch(0.82 0.15 136)",
  tired: "oklch(0.60 0.06 290)",
  neutral: "oklch(0.65 0.06 55)",
};

const SYMPTOM_ICONS: Record<string, string> = {
  cramps: "🩸",
  cramping: "🩸",
  bloating: "💧",
  headache: "🤕",
  backPain: "🦴",
  backache: "🦴",
  nausea: "🤢",
  fatigue: "😴",
  spotting: "💫",
  breastTenderness: "🌸",
  breast_tenderness: "🌸",
  moodSwings: "🌊",
  acne: "✨",
  insomnia: "🌙",
  heavy_flow: "🩸",
  clear_discharge: "💧",
};

// ── Helpers ───────────────────────────────────────────────────────────────────

function getLogsInCycle(
  logs: DailyLog[],
  startDate: string,
  endDate?: string,
): DailyLog[] {
  return logs.filter((l) => {
    if (l.date < startDate) return false;
    if (endDate && l.date > endDate) return false;
    return true;
  });
}

function computeMoodCounts(logs: DailyLog[]): Partial<Record<Mood, number>> {
  const counts: Partial<Record<Mood, number>> = {};
  for (const log of logs) {
    if (log.mood)
      counts[log.mood as Mood] = (counts[log.mood as Mood] ?? 0) + 1;
  }
  return counts;
}

function computeSymptomCounts(logs: DailyLog[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const log of logs) {
    for (const s of log.symptoms) {
      counts[s] = (counts[s] ?? 0) + 1;
    }
  }
  return counts;
}

type TrendDir = "stable" | "longer" | "shorter";

function getTrend(current: number | null, prev: number | null): TrendDir {
  if (current == null || prev == null) return "stable";
  const diff = current - prev;
  if (Math.abs(diff) <= 2) return "stable";
  return diff > 0 ? "longer" : "shorter";
}

const TREND_ICONS: Record<TrendDir, string> = {
  stable: "→",
  longer: "↑",
  shorter: "↓",
};
const TREND_COLORS: Record<TrendDir, string> = {
  stable: "oklch(0.75 0.12 284)",
  longer: "oklch(0.72 0.18 0)",
  shorter: "oklch(0.82 0.15 136)",
};

// ── StatCard ──────────────────────────────────────────────────────────────────

function StatCard({
  label,
  value,
  sub,
}: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="bg-card rounded-2xl border border-border/50 p-3 flex flex-col items-center text-center">
      <p className="text-2xl font-bold text-primary">{value}</p>
      <p className="text-xs text-muted-foreground leading-snug mt-0.5">
        {label}
      </p>
      {sub && (
        <p className="text-xs text-primary/70 font-medium mt-0.5">{sub}</p>
      )}
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────────

export default function SummaryPage() {
  const [cycles, setCycles] = useState<CycleEntry[]>([]);
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [city, setCity] = useState("");

  useEffect(() => {
    setCycles(getCycles());
    setLogs(getDailyLogs());
    const p = getProfile();
    if (p) setCity(p.city ?? "");
  }, []);

  if (cycles.length === 0) {
    return (
      <Layout>
        <div
          className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center px-4"
          data-ocid="summary-empty"
        >
          <div
            className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.92 0.08 12), oklch(0.88 0.06 50))",
            }}
          >
            📋
          </div>
          <div>
            <p className="font-semibold text-foreground text-lg">
              No cycle data yet
            </p>
            <p className="text-sm text-muted-foreground mt-1.5 max-w-xs">
              Log at least one complete cycle to see your monthly summary and
              personalized insights.
            </p>
          </div>
        </div>
      </Layout>
    );
  }

  // Sort cycles oldest → newest
  const sortedCycles = [...cycles].sort(
    (a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime(),
  );
  const latestCycle = sortedCycles[sortedCycles.length - 1];
  const today = new Date();
  const cycleStartDate = parseISO(latestCycle.startDate);
  const daysIntoCycle = differenceInDays(today, cycleStartDate) + 1;
  const avgLength = getAverageCycleLength(cycles);
  const nextPeriodDate = addDays(cycleStartDate, avgLength);
  const daysUntilNext = differenceInDays(nextPeriodDate, today);

  // Logs for this cycle
  const cycleLogs = getLogsInCycle(logs, latestCycle.startDate, undefined);

  const avgPain =
    cycleLogs.length > 0
      ? cycleLogs.reduce((s, l) => s + (l.painLevel ?? l.pain ?? 0), 0) /
        cycleLogs.length
      : null;

  // Overall stats
  const knownLengths = sortedCycles
    .filter((c) => c.cycleLength)
    .map((c) => c.cycleLength!);
  const shortestCycle =
    knownLengths.length > 0 ? Math.min(...knownLengths) : null;
  const longestCycle =
    knownLengths.length > 0 ? Math.max(...knownLengths) : null;
  const avgPeriodDuration = Math.round(
    cycles.reduce((s, c) => s + c.periodDuration, 0) / cycles.length,
  );

  // Mood breakdown (all logs for latest cycle)
  const moodCounts = computeMoodCounts(cycleLogs);
  const allMoods: Mood[] = [
    "happy",
    "calm",
    "energetic",
    "neutral",
    "tired",
    "anxious",
    "irritable",
    "sad",
  ];
  const topMoodEntry = (Object.entries(moodCounts) as [Mood, number][]).sort(
    (a, b) => b[1] - a[1],
  )[0];
  const maxMoodCount = Math.max(
    1,
    ...Object.values(moodCounts).map((v) => v ?? 0),
  );

  // Top symptoms (all logs)
  const symptomCounts = computeSymptomCounts(logs);
  const topSymptoms = Object.entries(symptomCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  const maxSymptomCount = topSymptoms[0]?.[1] ?? 1;

  // Recent 6 cycles for timeline
  const recentCycles = [...sortedCycles]
    .reverse()
    .slice(0, 6)
    .map((c, i, arr) => {
      const nextStart = i === 0 ? null : arr[i - 1].startDate;
      const length =
        c.cycleLength ??
        (nextStart
          ? differenceInDays(parseISO(nextStart), parseISO(c.startDate))
          : null);
      const prevLen = arr[i + 1]?.cycleLength ?? null;
      return { ...c, computedLength: length, trend: getTrend(length, prevLen) };
    });

  // Recommendations
  const comparisonInsight = getCycleComparisonInsight(cycles);
  const isIrregular = knownLengths.some((l) => l < 21 || l > 35);
  const deviation =
    knownLengths.length >= 2
      ? knownLengths.reduce((acc, l) => acc + Math.abs(l - avgLength), 0) /
        knownLengths.length
      : 0;

  let recommendation = {
    icon: "✅",
    title: "Your cycle looks healthy!",
    body: "Keep up the great logging habit. Consistent tracking helps you understand your unique patterns.",
    color: "oklch(0.82 0.15 136 / 0.1)",
    borderColor: "oklch(0.82 0.15 136)",
  };
  if (isIrregular || deviation > 6) {
    recommendation = {
      icon: "🔍",
      title: "Some variation noticed",
      body: "We've noticed some variation in your cycles. Consistent logging helps track your unique pattern. If irregularities persist, consider speaking with a healthcare provider.",
      color: "oklch(0.72 0.18 0 / 0.07)",
      borderColor: "oklch(0.72 0.18 0)",
    };
  } else if (cycles.length < 3) {
    recommendation = {
      icon: "📅",
      title: "Keep building your history",
      body: `Log ${3 - cycles.length} more cycle${3 - cycles.length > 1 ? "s" : ""} for accurate predictions and deeper personalized insights.`,
      color: "oklch(0.75 0.12 284 / 0.08)",
      borderColor: "oklch(0.75 0.12 284)",
    };
  }

  return (
    <Layout>
      <div className="flex flex-col gap-4 animate-fade-in-up pb-4">
        {/* Header */}
        <div className="pt-2">
          <h1 className="text-2xl font-bold text-foreground font-display">
            Cycle Summary
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Your personal health overview
          </p>
        </div>

        {/* ── Current Cycle Stats ──────────────────────────────────────── */}
        <div
          className="rounded-2xl p-4 border border-border/40"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.98 0.04 12) 0%, oklch(0.97 0.03 290 / 0.4) 100%)",
          }}
          data-ocid="current-cycle-stats"
        >
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Current Cycle
          </h3>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div className="bg-card/70 rounded-xl p-3">
              <p className="text-xs text-muted-foreground">Started</p>
              <p className="font-semibold text-foreground text-sm mt-0.5">
                {format(cycleStartDate, "MMM d, yyyy")}
              </p>
            </div>
            <div className="bg-card/70 rounded-xl p-3">
              <p className="text-xs text-muted-foreground">Day into Cycle</p>
              <p className="font-bold text-primary text-xl mt-0.5">
                Day {daysIntoCycle}
              </p>
            </div>
            <div className="bg-card/70 rounded-xl p-3">
              <p className="text-xs text-muted-foreground">Next Period in</p>
              <p className="font-semibold text-foreground text-sm mt-0.5">
                {daysUntilNext > 0
                  ? `~${daysUntilNext} days`
                  : daysUntilNext === 0
                    ? "Today"
                    : `${Math.abs(daysUntilNext)}d overdue`}
              </p>
            </div>
            <div className="bg-card/70 rounded-xl p-3">
              <p className="text-xs text-muted-foreground">
                Avg Pain This Cycle
              </p>
              <p className="font-semibold text-foreground text-sm mt-0.5">
                {avgPain !== null
                  ? `${Math.round(avgPain * 10) / 10}/10`
                  : "No logs yet"}
              </p>
            </div>
          </div>
          <div className="flex items-center justify-between bg-card/70 rounded-xl px-3 py-2.5">
            <p className="text-xs text-muted-foreground">Logs this cycle</p>
            <p className="font-semibold text-primary text-sm">
              {cycleLogs.length} {cycleLogs.length === 1 ? "entry" : "entries"}
            </p>
          </div>
        </div>

        {/* ── Overall Stats Grid ───────────────────────────────────────── */}
        <div data-ocid="overall-stats">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2.5">
            Overall Stats
          </h3>
          <div className="grid grid-cols-2 gap-2.5">
            <StatCard label="Total Cycles Logged" value={cycles.length} />
            <StatCard label="Avg Cycle Length" value={`${avgLength}d`} />
            {shortestCycle !== null && (
              <StatCard label="Shortest Cycle" value={`${shortestCycle}d`} />
            )}
            {longestCycle !== null && (
              <StatCard label="Longest Cycle" value={`${longestCycle}d`} />
            )}
            <StatCard
              label="Avg Period Duration"
              value={`${avgPeriodDuration}d`}
            />
            <StatCard label="Total Logs" value={logs.length} />
          </div>
        </div>

        {/* ── Pattern Insight ──────────────────────────────────────────── */}
        {comparisonInsight && (
          <div
            className="rounded-2xl p-4 border-l-4"
            style={{
              background: "oklch(0.72 0.18 0 / 0.07)",
              borderLeftColor: "oklch(0.72 0.18 0)",
            }}
            data-ocid="pattern-comparison"
          >
            <div className="flex items-start justify-between gap-2 mb-1.5">
              <h3 className="text-sm font-semibold text-foreground">
                📊 Pattern Insight
              </h3>
              <span
                className="text-xs font-medium px-2 py-0.5 rounded-full shrink-0"
                style={{
                  background: "oklch(0.72 0.18 0 / 0.12)",
                  color: "oklch(0.5 0.18 0)",
                }}
              >
                Why?
              </span>
            </div>
            <p className="text-sm text-foreground/85 leading-relaxed">
              {comparisonInsight}
            </p>
          </div>
        )}

        {/* ── Mood Summary ─────────────────────────────────────────────── */}
        <div
          className="bg-card rounded-2xl border border-border/50 p-4"
          data-ocid="mood-summary"
        >
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Mood Breakdown
          </h3>
          {topMoodEntry ? (
            <>
              <div
                className="flex items-center gap-3 mb-3 p-2.5 rounded-xl"
                style={{ background: "oklch(0.75 0.12 284 / 0.08)" }}
              >
                <span className="text-2xl">{MOOD_ICONS[topMoodEntry[0]]}</span>
                <div>
                  <p className="font-semibold text-foreground text-sm">
                    {MOOD_LABELS[topMoodEntry[0]]} was most frequent
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Logged {topMoodEntry[1]} time
                    {topMoodEntry[1] !== 1 ? "s" : ""} this cycle
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {allMoods.map((mood) => {
                  const count = moodCounts[mood] ?? 0;
                  const pct = Math.round((count / maxMoodCount) * 100);
                  return (
                    <div key={mood} className="flex items-center gap-2">
                      <span className="text-sm w-5 shrink-0">
                        {MOOD_ICONS[mood]}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-0.5">
                          <span className="text-xs text-muted-foreground truncate">
                            {MOOD_LABELS[mood]}
                          </span>
                          <span className="text-xs font-medium text-foreground ml-1 shrink-0">
                            {count}
                          </span>
                        </div>
                        <div className="h-1 rounded-full bg-muted overflow-hidden">
                          <div
                            className="h-full rounded-full transition-smooth"
                            style={{
                              width: `${pct}%`,
                              background: MOOD_COLORS[mood],
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-3">
              No mood data logged yet for this cycle.
            </p>
          )}
        </div>

        {/* ── Top Symptoms ─────────────────────────────────────────────── */}
        {topSymptoms.length > 0 && (
          <div
            className="bg-card rounded-2xl border border-border/50 p-4"
            data-ocid="symptom-summary"
          >
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Top Symptoms
            </h3>
            <div className="flex flex-col gap-3">
              {topSymptoms.map(([symptom, count]) => {
                const label =
                  SYMPTOM_LABELS[symptom as Symptom] ??
                  symptom.replace(/_/g, " ");
                const icon = SYMPTOM_ICONS[symptom] ?? "●";
                const pct = Math.min(
                  100,
                  Math.round((count / maxSymptomCount) * 100),
                );
                return (
                  <div key={symptom}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm">{icon}</span>
                        <span className="text-sm text-foreground capitalize font-medium">
                          {label}
                        </span>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {count}× logged
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full transition-smooth"
                        style={{
                          width: `${pct}%`,
                          background:
                            "linear-gradient(90deg, oklch(0.72 0.18 0), oklch(0.55 0.22 25))",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Past Cycles Timeline ──────────────────────────────────────── */}
        {recentCycles.length > 0 && (
          <div
            className="bg-card rounded-2xl border border-border/50 overflow-hidden"
            data-ocid="cycle-timeline"
          >
            <div className="px-4 pt-4 pb-2">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Past Cycles Timeline
              </h3>
            </div>
            <div className="divide-y divide-border/30">
              {recentCycles.map((cycle, i) => (
                <div
                  key={cycle.id}
                  className="px-4 py-3 flex items-center gap-3"
                  style={{
                    background:
                      i === 0 ? "oklch(0.72 0.18 0 / 0.04)" : undefined,
                  }}
                  data-ocid={`cycle-row-${i}`}
                >
                  <div
                    className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold shrink-0"
                    style={{
                      background:
                        i === 0
                          ? "oklch(0.72 0.18 0 / 0.15)"
                          : "oklch(0.93 0.04 50)",
                      color:
                        i === 0 ? "oklch(0.5 0.18 0)" : "oklch(0.45 0.04 50)",
                    }}
                  >
                    {sortedCycles.length - i}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-xs font-semibold text-foreground">
                        {format(parseISO(cycle.startDate), "MMM d, yyyy")}
                      </p>
                      {i === 0 && (
                        <span
                          className="text-xs px-1.5 py-0.5 rounded-full"
                          style={{
                            background: "oklch(0.72 0.18 0 / 0.15)",
                            color: "oklch(0.5 0.18 0)",
                          }}
                        >
                          latest
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Period: {cycle.periodDuration}d
                      {cycle.computedLength != null
                        ? ` · Cycle: ${cycle.computedLength}d`
                        : ""}
                    </p>
                  </div>
                  {cycle.computedLength != null && (
                    <div
                      className="text-lg font-bold shrink-0"
                      style={{ color: TREND_COLORS[cycle.trend as TrendDir] }}
                      title={cycle.trend}
                      aria-label={`Trend: ${cycle.trend}`}
                    >
                      {TREND_ICONS[cycle.trend as TrendDir]}
                    </div>
                  )}
                </div>
              ))}
            </div>
            <div className="px-4 py-2 border-t border-border/30 flex items-center gap-3">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span style={{ color: TREND_COLORS.stable }}>→</span> Stable
              </div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span style={{ color: TREND_COLORS.longer }}>↑</span> Longer
              </div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span style={{ color: TREND_COLORS.shorter }}>↓</span> Shorter
              </div>
            </div>
          </div>
        )}

        {/* ── Recommendations ───────────────────────────────────────────── */}
        <div
          className="rounded-2xl p-4 border-l-4"
          style={{
            background: recommendation.color,
            borderLeftColor: recommendation.borderColor,
          }}
          data-ocid="recommendations"
        >
          <div className="flex items-start gap-3">
            <span className="text-xl shrink-0">{recommendation.icon}</span>
            <div>
              <p className="font-semibold text-foreground text-sm">
                {recommendation.title}
              </p>
              <p className="text-sm text-muted-foreground leading-relaxed mt-0.5">
                {recommendation.body}
              </p>
            </div>
          </div>
        </div>

        {/* Doctor suggestion if city available and irregular */}
        {city && (isIrregular || deviation > 6) && (
          <div
            className="rounded-2xl p-4 border border-border/50"
            style={{ background: "oklch(0.75 0.12 284 / 0.07)" }}
            data-ocid="doctor-suggestion"
          >
            <p className="text-sm font-semibold text-foreground mb-1">
              🩺 Consider a Checkup
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed mb-3">
              Consider consulting a gynecologist in{" "}
              <span className="font-semibold text-foreground">{city}</span> for
              a routine wellness checkup.
            </p>
            <a
              href={`https://www.google.com/search?q=gynecologist+near+me+${encodeURIComponent(city)}`}
              target="_blank"
              rel="noopener noreferrer"
              data-ocid="find-doctors-link"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              Find nearby doctors →
            </a>
          </div>
        )}

        <p className="text-xs text-muted-foreground text-center pb-2">
          This is informational guidance, not medical diagnosis.
        </p>
      </div>
    </Layout>
  );
}
