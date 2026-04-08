import {
  addDays,
  differenceInDays,
  format,
  isWithinInterval,
  parseISO,
} from "date-fns";
import type {
  Anomaly,
  CycleEntry,
  CyclePhase,
  CyclePhaseInfo,
  DailyLog,
} from "../types";

export const DEFAULT_CYCLE_LENGTH = 28;
export const DEFAULT_PERIOD_DURATION = 5;

// ── Phase Calculation ─────────────────────────────────────────────────────────

export function getCyclePhase(
  dayInCycle: number,
  _cycleLength = DEFAULT_CYCLE_LENGTH,
): CyclePhase {
  if (dayInCycle <= 5) return "menstrual";
  if (dayInCycle <= 13) return "follicular";
  if (dayInCycle <= 16) return "ovulation";
  return "luteal";
}

export const PHASE_MESSAGES: Record<CyclePhase, string> = {
  menstrual:
    "Your body is in a recovery phase today. Focus on rest and hydration.",
  follicular:
    "Your energy is rising. It's a great time for new beginnings and light activity.",
  ovulation:
    "You're at peak vitality. Lean into communication, creativity, and movement.",
  luteal:
    "Your body is winding down. Nourish yourself with calm, warmth, and self-care.",
};

export const PHASE_LABELS: Record<CyclePhase, string> = {
  menstrual: "Menstrual Phase",
  follicular: "Follicular Phase",
  ovulation: "Ovulation Phase",
  luteal: "Luteal Phase",
};

export const PHASE_COLORS: Record<CyclePhase, string> = {
  menstrual: "oklch(0.55 0.18 15)",
  follicular: "oklch(0.7 0.1 355)",
  ovulation: "oklch(0.6 0.12 290)",
  luteal: "oklch(0.65 0.1 145)",
};

export function getCurrentPhaseInfo(
  cycles: CycleEntry[],
): CyclePhaseInfo | null {
  if (cycles.length === 0) return null;

  const sorted = [...cycles].sort(
    (a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime(),
  );
  const latest = sorted[0];
  const today = new Date();
  const cycleStart = parseISO(latest.startDate);
  const dayInCycle = differenceInDays(today, cycleStart) + 1;
  const avgLength = getAverageCycleLength(cycles);
  const phase = getCyclePhase(dayInCycle, avgLength);
  const nextPeriod = getPredictedNextPeriod(cycles);
  const daysUntilNext = nextPeriod
    ? differenceInDays(nextPeriod, today)
    : avgLength - dayInCycle;

  return {
    phase,
    dayInCycle,
    daysUntilNext: Math.max(0, daysUntilNext),
    label: PHASE_LABELS[phase],
    message: PHASE_MESSAGES[phase],
    color: PHASE_COLORS[phase],
  };
}

// ── Prediction ────────────────────────────────────────────────────────────────

export function getPredictedNextPeriod(cycles: CycleEntry[]): Date | null {
  if (cycles.length === 0) return null;
  const sorted = [...cycles].sort(
    (a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime(),
  );
  const latest = sorted[0];
  const avgLength = getAverageCycleLength(cycles);
  return addDays(parseISO(latest.startDate), avgLength);
}

export function getAverageCycleLength(cycles: CycleEntry[]): number {
  const known = cycles.filter((c) => c.cycleLength && c.cycleLength > 0);
  if (known.length === 0) return DEFAULT_CYCLE_LENGTH;
  const sum = known.reduce(
    (acc, c) => acc + (c.cycleLength ?? DEFAULT_CYCLE_LENGTH),
    0,
  );
  return Math.round(sum / known.length);
}

// ── Calendar Highlights ───────────────────────────────────────────────────────

export type CalendarDayType =
  | "period"
  | "fertile"
  | "ovulation"
  | "predicted"
  | "none";

export interface CalendarDayInfo {
  type: CalendarDayType;
  label?: string;
}

export function getCalendarDayInfo(
  date: Date,
  cycles: CycleEntry[],
): CalendarDayInfo {
  if (cycles.length === 0) return { type: "none" };

  const sorted = [...cycles].sort(
    (a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime(),
  );

  const avgLength = getAverageCycleLength(cycles);

  // Check against all logged cycles
  for (const cycle of sorted) {
    const start = parseISO(cycle.startDate);
    const duration = cycle.periodDuration || DEFAULT_PERIOD_DURATION;
    const end = addDays(start, duration - 1);

    if (isWithinInterval(date, { start, end })) {
      return { type: "period", label: "Period" };
    }

    const fertileStart = addDays(start, 9);
    const fertileEnd = addDays(start, 16);
    const ovulationDay = addDays(start, 13);

    if (format(date, "yyyy-MM-dd") === format(ovulationDay, "yyyy-MM-dd")) {
      return { type: "ovulation", label: "Ovulation" };
    }

    if (isWithinInterval(date, { start: fertileStart, end: fertileEnd })) {
      return { type: "fertile", label: "Fertile Window" };
    }
  }

  // Predicted next period
  const nextPeriod = getPredictedNextPeriod(cycles);
  if (nextPeriod) {
    const predictedEnd = addDays(nextPeriod, DEFAULT_PERIOD_DURATION - 1);
    if (isWithinInterval(date, { start: nextPeriod, end: predictedEnd })) {
      return { type: "predicted", label: "Expected Period" };
    }

    const predictedFertileStart = addDays(nextPeriod, -18);
    const predictedFertileEnd = addDays(nextPeriod, -11);
    const predictedOvulation = addDays(nextPeriod, -14);

    if (
      format(date, "yyyy-MM-dd") === format(predictedOvulation, "yyyy-MM-dd")
    ) {
      return { type: "ovulation", label: "Ovulation" };
    }

    if (
      isWithinInterval(date, {
        start: predictedFertileStart,
        end: predictedFertileEnd,
      })
    ) {
      return { type: "fertile", label: "Fertile Window" };
    }

    // Also project one more cycle ahead
    const nextNextPeriod = addDays(nextPeriod, avgLength);
    const nextNextEnd = addDays(nextNextPeriod, DEFAULT_PERIOD_DURATION - 1);
    if (isWithinInterval(date, { start: nextNextPeriod, end: nextNextEnd })) {
      return { type: "predicted", label: "Expected Period" };
    }
  }

  return { type: "none" };
}

// ── Anomaly Detection ─────────────────────────────────────────────────────────

export function detectAnomalies(
  cycles: CycleEntry[],
  logs: DailyLog[],
): Anomaly[] {
  const anomalies: Anomaly[] = [];

  // Check for delayed cycle (next period > 35 days overdue)
  const nextPeriod = getPredictedNextPeriod(cycles);
  if (nextPeriod) {
    const today = new Date();
    const daysOverdue = differenceInDays(today, nextPeriod);
    if (daysOverdue > 5) {
      anomalies.push({
        type: "delayed_cycle",
        severity: daysOverdue > 14 ? "high" : "moderate",
        message: `Your cycle appears to be ${daysOverdue} days delayed. This can happen due to stress, hormonal changes, or other factors.`,
        recommendation:
          daysOverdue > 14
            ? "professional_consultation"
            : "continue_monitoring",
      });
    }
  }

  // Check for consecutive irregular patterns
  const cycleLengths = cycles
    .filter((c) => c.cycleLength)
    .map((c) => c.cycleLength!);
  if (cycleLengths.length >= 2) {
    const irregular = cycleLengths.filter((l) => l < 21 || l > 35).length;
    if (irregular >= 2) {
      anomalies.push({
        type: "consecutive_irregular",
        severity: "moderate",
        message: `Your cycle has been irregular across ${irregular} entries. This may fall within common variation.`,
        recommendation: "lifestyle_adjustments",
      });
    }
  }

  // Check for severe pain
  const recentLogs = logs.slice(-14);
  const severePainLogs = recentLogs.filter((l) => l.painLevel >= 7);
  if (severePainLogs.length >= 3) {
    anomalies.push({
      type: "severe_pain",
      severity: "high",
      message: `You've logged high pain levels (${severePainLogs.length} times recently). While this can be normal for some, it's worth discussing with a healthcare provider.`,
      recommendation: "professional_consultation",
    });
  } else if (severePainLogs.length >= 2) {
    anomalies.push({
      type: "severe_pain",
      severity: "moderate",
      message: `You've logged elevated pain levels multiple times. Monitor this pattern closely.`,
      recommendation: "lifestyle_adjustments",
    });
  }

  // Check for repeated spotting
  const spottingLogs = recentLogs.filter((l) =>
    l.symptoms.includes("spotting"),
  );
  if (spottingLogs.length >= 2) {
    anomalies.push({
      type: "repeated_spotting",
      severity: "moderate",
      message: `You've reported spotting on multiple days recently. Occasional spotting can be normal, but recurring patterns are worth monitoring.`,
      recommendation:
        spottingLogs.length >= 4
          ? "professional_consultation"
          : "lifestyle_adjustments",
    });
  }

  return anomalies;
}

// ── Comparison Insight ────────────────────────────────────────────────────────

export function getCycleComparisonInsight(cycles: CycleEntry[]): string | null {
  const known = cycles.filter((c) => c.cycleLength);
  if (known.length < 2) return null;

  const avg = getAverageCycleLength(cycles);
  const latest = known[known.length - 1];
  if (!latest.cycleLength) return null;

  const diff = latest.cycleLength - avg;
  if (Math.abs(diff) < 2) {
    return `Your last ${known.length} cycles averaged ${avg} days. This cycle is right on track.`;
  }
  if (diff > 0) {
    return `Compared to your usual pattern, this cycle is ${diff} days longer than average (${avg} days).`;
  }
  return `Compared to your usual pattern, this cycle is ${Math.abs(diff)} days shorter than average (${avg} days).`;
}

// ── Delay Detection ───────────────────────────────────────────────────────────

export function getCycleDelayDays(cycles: CycleEntry[]): number {
  const nextPeriod = getPredictedNextPeriod(cycles);
  if (!nextPeriod) return 0;
  const today = new Date();
  const diff = differenceInDays(today, nextPeriod);
  return Math.max(0, diff);
}
