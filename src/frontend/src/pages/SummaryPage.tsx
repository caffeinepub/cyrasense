import { differenceInDays, format, parseISO } from "date-fns";
import { useEffect, useState } from "react";
import { Layout } from "../components/Layout";
import {
  getAverageCycleLength,
  getCycleComparisonInsight,
} from "../lib/cycleUtils";
import { getCycles, getDailyLogs } from "../lib/storage";
import type { CycleEntry, DailyLog, Mood, Symptom } from "../types";
import { MOOD_LABELS, SYMPTOM_LABELS } from "../types";

const MOOD_ICONS: Record<Mood, string> = {
  happy: "😊",
  calm: "😌",
  anxious: "😰",
  sad: "😢",
  irritable: "😤",
  energetic: "⚡",
};

// Filter logs that fall within a given cycle period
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

interface SummaryStats {
  cycleLength: number | null;
  periodDuration: number;
  topMood: [Mood, number] | null;
  topSymptoms: [string, number][];
  avgPain: number | null;
  logsCount: number;
}

function computeStats(
  cycle: CycleEntry,
  nextCycleStart: string | null,
  logs: DailyLog[],
): SummaryStats {
  const cycleLogs = getLogsInCycle(
    logs,
    cycle.startDate,
    nextCycleStart ?? undefined,
  );

  const moodCounts: Partial<Record<Mood, number>> = {};
  for (const log of cycleLogs) {
    moodCounts[log.mood] = (moodCounts[log.mood] ?? 0) + 1;
  }
  const topMoodEntry = Object.entries(moodCounts).sort(
    ([, a], [, b]) => b - a,
  )[0] as [Mood, number] | undefined;

  const symptomCounts: Record<string, number> = {};
  for (const log of cycleLogs) {
    for (const s of log.symptoms) {
      symptomCounts[s] = (symptomCounts[s] ?? 0) + 1;
    }
  }
  const topSymptoms = Object.entries(symptomCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 4);

  const avgPain =
    cycleLogs.length > 0
      ? cycleLogs.reduce((sum, l) => sum + l.painLevel, 0) / cycleLogs.length
      : null;

  return {
    cycleLength: cycle.cycleLength ?? null,
    periodDuration: cycle.periodDuration,
    topMood: topMoodEntry ?? null,
    topSymptoms,
    avgPain: avgPain !== null ? Math.round(avgPain * 10) / 10 : null,
    logsCount: cycleLogs.length,
  };
}

function getNextSteps(
  stats: SummaryStats,
  cycles: CycleEntry[],
): { icon: string; text: string }[] {
  const steps: { icon: string; text: string }[] = [];

  if (stats.avgPain !== null && stats.avgPain >= 6) {
    steps.push({
      icon: "🔍",
      text: "Consider tracking pain triggers — note activities, food, or stress factors that coincide with high pain days.",
    });
  }

  if (stats.topMood?.[0] === "anxious" || stats.topMood?.[0] === "irritable") {
    steps.push({
      icon: "🧘",
      text: "Mindfulness and light movement may help during your next luteal phase to ease mood fluctuations.",
    });
  }

  if (stats.topMood?.[0] === "sad") {
    steps.push({
      icon: "💛",
      text: "Gentle social connection and sunlight exposure can uplift mood during low-energy cycle phases.",
    });
  }

  if (
    stats.topSymptoms.some(
      ([s]) => s === "bloating" || s === "breast_tenderness",
    )
  ) {
    steps.push({
      icon: "🥗",
      text: "Reducing salt and caffeine intake during the luteal phase may help with bloating and tenderness.",
    });
  }

  if (stats.topSymptoms.some(([s]) => s === "fatigue")) {
    steps.push({
      icon: "🛌",
      text: "Prioritize 7–9 hours of sleep and iron-rich foods during your period to recover energy faster.",
    });
  }

  if (cycles.length < 3) {
    steps.push({
      icon: "📅",
      text: `Log ${3 - cycles.length} more cycle${3 - cycles.length > 1 ? "s" : ""} for accurate predictions and deeper insights.`,
    });
  }

  if (steps.length === 0) {
    steps.push({
      icon: "✅",
      text: "Continue logging daily for richer insights and trend detection.",
    });
    steps.push({
      icon: "🌿",
      text: "Review your self-care plan to stay aligned with your current cycle phase.",
    });
  }

  return steps.slice(0, 4);
}

export default function SummaryPage() {
  const [cycles, setCycles] = useState<CycleEntry[]>([]);
  const [logs, setLogs] = useState<DailyLog[]>([]);

  useEffect(() => {
    setCycles(getCycles());
    setLogs(getDailyLogs());
  }, []);

  // Need at least one cycle to show summary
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

  const sortedCycles = [...cycles].sort(
    (a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime(),
  );

  const latestCycle = sortedCycles[sortedCycles.length - 1];
  const prevCycle =
    sortedCycles.length > 1 ? sortedCycles[sortedCycles.length - 2] : null;

  const latestStats = computeStats(latestCycle, null, logs);
  const avgLength = getAverageCycleLength(cycles);
  const comparisonInsight = getCycleComparisonInsight(cycles);
  const nextSteps = getNextSteps(latestStats, cycles);

  // Recent cycles for history table (last 5, newest first)
  const recentCycles = [...sortedCycles]
    .reverse()
    .slice(0, 5)
    .map((c, i, arr) => {
      const nextStart = i === 0 ? null : arr[i - 1].startDate;
      const length =
        c.cycleLength ??
        (nextStart
          ? differenceInDays(parseISO(nextStart), parseISO(c.startDate))
          : null);
      return { ...c, computedLength: length };
    });

  return (
    <Layout>
      <div className="flex flex-col gap-5 animate-fade-in-up pb-4">
        {/* Header */}
        <div className="pt-2">
          <h1 className="text-2xl font-bold text-foreground font-display">
            Monthly Summary
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Insights from your tracked cycles
          </p>
        </div>

        {/* Cycle Overview */}
        <div
          className="rounded-2xl p-4 border border-border/40"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.98 0.04 12) 0%, oklch(0.97 0.03 290 / 0.4) 100%)",
          }}
          data-ocid="cycle-overview"
        >
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Most Recent Cycle
          </h3>
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">
                {latestStats.cycleLength ?? avgLength}
              </p>
              <p className="text-xs text-muted-foreground leading-snug">
                Cycle length
              </p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">
                {latestStats.periodDuration}
              </p>
              <p className="text-xs text-muted-foreground leading-snug">
                Period days
              </p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">{cycles.length}</p>
              <p className="text-xs text-muted-foreground leading-snug">
                Cycles logged
              </p>
            </div>
          </div>
        </div>

        {/* Pattern Insight with "Why?" */}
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
            {prevCycle && latestCycle.cycleLength && prevCycle.cycleLength && (
              <p className="text-xs text-muted-foreground mt-1.5">
                Because your last cycle was {latestCycle.cycleLength} days
                compared to {prevCycle.cycleLength} days previously, this
                difference is highlighted for your awareness.
              </p>
            )}
          </div>
        )}

        {/* Mood Pattern */}
        {latestStats.topMood && (
          <div
            className="rounded-2xl p-4 border border-border/40"
            style={{ background: "oklch(0.75 0.12 284 / 0.08)" }}
            data-ocid="mood-summary"
          >
            <h3 className="text-sm font-semibold text-foreground mb-2.5">
              Mood Pattern
            </h3>
            <div className="flex items-center gap-3">
              <span className="text-3xl">
                {MOOD_ICONS[latestStats.topMood[0]]}
              </span>
              <div>
                <p className="font-semibold text-foreground text-sm">
                  {MOOD_LABELS[latestStats.topMood[0]]
                    .replace(/\s*\p{Emoji}/u, "")
                    .trim()}{" "}
                  was most frequent
                </p>
                <p className="text-xs text-muted-foreground">
                  Logged {latestStats.topMood[1]} time
                  {latestStats.topMood[1] !== 1 ? "s" : ""} this cycle
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Top Symptoms */}
        {latestStats.topSymptoms.length > 0 && (
          <div
            className="bg-card rounded-2xl border border-border/50 p-4"
            data-ocid="symptom-summary"
          >
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3 text-xs">
              Most Reported Symptoms
            </h3>
            <div className="flex flex-col gap-2.5">
              {latestStats.topSymptoms.map(([symptom, count]) => {
                const label =
                  SYMPTOM_LABELS[symptom as Symptom] ??
                  symptom.replace(/_/g, " ");
                const pct = Math.min(
                  100,
                  Math.round((count / (latestStats.logsCount || 1)) * 100),
                );
                return (
                  <div key={symptom}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-foreground capitalize">
                        {label}
                      </span>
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

        {/* Average Pain */}
        {latestStats.avgPain !== null && (
          <div
            className="rounded-2xl p-4 border border-border/40"
            style={{ background: "oklch(0.82 0.15 136 / 0.1)" }}
            data-ocid="pain-summary"
          >
            <h3 className="text-sm font-semibold text-foreground mb-1">
              Average Pain Level
            </h3>
            <div className="flex items-end gap-1.5">
              <p className="text-3xl font-bold text-foreground">
                {latestStats.avgPain}
              </p>
              <p className="text-sm text-muted-foreground mb-0.5">/10</p>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Across {latestStats.logsCount} logged day
              {latestStats.logsCount !== 1 ? "s" : ""}
            </p>
          </div>
        )}

        {/* Suggested Next Steps */}
        <div
          className="bg-card rounded-2xl border border-border/50 p-4 border-l-4"
          style={{ borderLeftColor: "oklch(0.72 0.18 0)" }}
          data-ocid="next-steps"
        >
          <h3 className="text-sm font-semibold text-foreground mb-3">
            💡 Suggested Next Steps
          </h3>
          <ul className="flex flex-col gap-2.5">
            {nextSteps.map((step) => (
              <li key={step.text} className="flex items-start gap-2.5">
                <span className="text-base leading-none mt-0.5">
                  {step.icon}
                </span>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {step.text}
                </p>
              </li>
            ))}
          </ul>
        </div>

        {/* Previous Cycles History */}
        {recentCycles.length > 0 && (
          <div
            className="bg-card rounded-2xl border border-border/50 overflow-hidden"
            data-ocid="cycle-history"
          >
            <div className="px-4 pt-4 pb-2">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Cycle History
              </h3>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-t border-border/50">
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">
                    Start Date
                  </th>
                  <th className="text-center px-3 py-2.5 text-xs font-semibold text-muted-foreground">
                    Length
                  </th>
                  <th className="text-center px-3 py-2.5 text-xs font-semibold text-muted-foreground">
                    Period
                  </th>
                </tr>
              </thead>
              <tbody>
                {recentCycles.map((cycle, i) => (
                  <tr
                    key={cycle.id}
                    className="border-t border-border/30"
                    style={{
                      background:
                        i === 0 ? "oklch(0.72 0.18 0 / 0.05)" : undefined,
                    }}
                    data-ocid={`cycle-row-${i}`}
                  >
                    <td className="px-4 py-2.5 text-foreground font-medium text-xs">
                      {format(parseISO(cycle.startDate), "MMM d, yyyy")}
                      {i === 0 && (
                        <span
                          className="ml-1.5 text-xs px-1.5 py-0.5 rounded-full"
                          style={{
                            background: "oklch(0.72 0.18 0 / 0.15)",
                            color: "oklch(0.5 0.18 0)",
                          }}
                        >
                          latest
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-center text-foreground text-xs">
                      {cycle.computedLength != null
                        ? `${cycle.computedLength}d`
                        : "—"}
                    </td>
                    <td className="px-3 py-2.5 text-center text-foreground text-xs">
                      {cycle.periodDuration}d
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <p className="text-xs text-muted-foreground text-center pb-2">
          This is informational guidance, not medical diagnosis.
        </p>
      </div>
    </Layout>
  );
}
