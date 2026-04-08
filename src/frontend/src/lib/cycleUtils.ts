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
  InsightCard,
  Mood,
} from "../types";

export const DEFAULT_CYCLE_LENGTH = 28;
export const DEFAULT_PERIOD_DURATION = 5;

// ── Phase Calculation ─────────────────────────────────────────────────────────

export function getCyclePhase(
  dayOfCycle: number,
  cycleLength: number = DEFAULT_CYCLE_LENGTH,
): CyclePhase {
  const ovulationDay = cycleLength - 14;
  if (dayOfCycle <= 5) return "menstrual";
  if (dayOfCycle <= ovulationDay - 2) return "follicular";
  if (dayOfCycle <= ovulationDay + 2) return "ovulation";
  return "luteal";
}

export const PHASE_MESSAGES: Record<CyclePhase, string> = {
  menstrual:
    "Your body is in a recovery phase. Rest, stay hydrated, and be gentle with yourself.",
  follicular:
    "Your energy is rising! A wonderful time for new beginnings and light movement.",
  ovulation:
    "You're at your peak vitality. Embrace creativity, social connection, and movement.",
  luteal:
    "Your body is winding down. Nourish yourself with warmth, calm, and mindful self-care.",
};

export const PHASE_LABELS: Record<CyclePhase, string> = {
  menstrual: "Menstrual Phase",
  follicular: "Follicular Phase",
  ovulation: "Ovulation Phase",
  luteal: "Luteal Phase",
};

export const PHASE_COLORS: Record<CyclePhase, string> = {
  menstrual: "oklch(0.55 0.22 28)",
  follicular: "oklch(0.72 0.18 5)",
  ovulation: "oklch(0.60 0.14 284)",
  luteal: "oklch(0.65 0.14 82)",
};

export const PHASE_BG_COLORS: Record<CyclePhase, string> = {
  menstrual: "oklch(0.55 0.22 28 / 0.1)",
  follicular: "oklch(0.72 0.18 5 / 0.1)",
  ovulation: "oklch(0.60 0.14 284 / 0.1)",
  luteal: "oklch(0.65 0.14 82 / 0.1)",
};

export const PHASE_EMOJIS: Record<CyclePhase, string> = {
  menstrual: "🌙",
  follicular: "🌱",
  ovulation: "✨",
  luteal: "🍂",
};

// ── Phase Info ────────────────────────────────────────────────────────────────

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
  const dayOfCycle = differenceInDays(today, cycleStart) + 1;
  const avgLength = getAverageCycleLength(cycles);
  const phase = getCyclePhase(dayOfCycle, avgLength);
  const nextPeriod = getPredictedNextPeriod(cycles);
  const daysUntilNextPeriod = nextPeriod
    ? differenceInDays(nextPeriod, today)
    : avgLength - dayOfCycle;

  return {
    phase,
    dayOfCycle,
    dayInCycle: dayOfCycle, // legacy alias
    daysUntilNextPeriod: Math.max(0, daysUntilNextPeriod),
    daysUntilNext: Math.max(0, daysUntilNextPeriod), // legacy alias
    label: PHASE_LABELS[phase], // legacy alias
    message: PHASE_MESSAGES[phase],
    color: PHASE_COLORS[phase],
    bgColor: PHASE_BG_COLORS[phase],
    emoji: PHASE_EMOJIS[phase],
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

export function getAveragePain(logs: DailyLog[]): number {
  if (logs.length === 0) return 0;
  const withPain = logs.filter(
    (l) => (l.pain ?? 0) > 0 || (l.painLevel ?? 0) > 0,
  );
  if (withPain.length === 0) return 0;
  return (
    withPain.reduce((acc, l) => acc + (l.pain ?? l.painLevel ?? 0), 0) /
    withPain.length
  );
}

// ── Cycle Delay ───────────────────────────────────────────────────────────────

export function getCycleDelayDays(cycles: CycleEntry[]): number {
  const nextPeriod = getPredictedNextPeriod(cycles);
  if (!nextPeriod) return 0;
  const today = new Date();
  const diff = differenceInDays(today, nextPeriod);
  return Math.max(0, diff);
}

// ── Calendar Day Info ─────────────────────────────────────────────────────────

export type CalendarDayType =
  | "period"
  | "fertile"
  | "ovulation"
  | "predicted"
  | "none";

export interface CalendarDayInfo {
  type: CalendarDayType;
  label?: string;
  cycleEntry?: CycleEntry;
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

  for (const cycle of sorted) {
    const start = parseISO(cycle.startDate);
    const duration = cycle.periodDuration || DEFAULT_PERIOD_DURATION;
    const periodEnd = addDays(start, duration - 1);

    if (isWithinInterval(date, { start, end: periodEnd })) {
      return { type: "period", label: "Period", cycleEntry: cycle };
    }

    // Fertile window: days 10–17 of cycle (adjustable based on cycle length)
    const fertileStart = addDays(start, 9);
    const fertileEnd = addDays(start, 16);
    const ovulationDay = addDays(start, 13);

    if (format(date, "yyyy-MM-dd") === format(ovulationDay, "yyyy-MM-dd")) {
      return { type: "ovulation", label: "Ovulation", cycleEntry: cycle };
    }

    if (isWithinInterval(date, { start: fertileStart, end: fertileEnd })) {
      return { type: "fertile", label: "Fertile Window", cycleEntry: cycle };
    }
  }

  // Predicted future cycles (up to 3 months ahead)
  const nextPeriod = getPredictedNextPeriod(cycles);
  if (nextPeriod) {
    for (let offset = 0; offset < 3; offset++) {
      const predictedStart = addDays(nextPeriod, offset * avgLength);
      const predictedEnd = addDays(predictedStart, DEFAULT_PERIOD_DURATION - 1);

      if (
        isWithinInterval(date, { start: predictedStart, end: predictedEnd })
      ) {
        return { type: "predicted", label: "Expected Period" };
      }

      const predictedFertileStart = addDays(predictedStart, 9);
      const predictedFertileEnd = addDays(predictedStart, 16);
      const predictedOvulation = addDays(predictedStart, 13);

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

  // Delayed cycle (>5 days)
  const nextPeriod = getPredictedNextPeriod(cycles);
  if (nextPeriod) {
    const today = new Date();
    const daysOverdue = differenceInDays(today, nextPeriod);
    if (daysOverdue > 5) {
      anomalies.push({
        type: "delayed_cycle",
        severity: daysOverdue > 14 ? "high" : "moderate",
        message: `Your cycle appears to be ${daysOverdue} days delayed. This can happen due to stress, lifestyle changes, or hormonal shifts.`,
        recommendation:
          daysOverdue > 14
            ? "Consider speaking with a gynecologist if the delay persists."
            : "Continue monitoring and note any changes.",
      });
    }
  }

  // Irregular cycle patterns (<21 or >35 days)
  const cycleLengths = cycles
    .filter((c) => c.cycleLength)
    .map((c) => c.cycleLength!);
  if (cycleLengths.length >= 2) {
    const irregularCount = cycleLengths.filter((l) => l < 21 || l > 35).length;
    if (irregularCount >= 2) {
      anomalies.push({
        type: "irregular_pattern",
        severity: "moderate",
        message: `Your cycle has shown irregular timing across ${irregularCount} entries. Some variation is normal, but a pattern warrants attention.`,
        recommendation:
          "Tracking consistently and considering lifestyle adjustments may help.",
      });
    }
  }

  // Severe pain trend (3+ logs with pain ≥7)
  const recentLogs = logs.slice(-14);
  const severePainLogs = recentLogs.filter(
    (l) => (l.pain ?? l.painLevel ?? 0) >= 7,
  );
  if (severePainLogs.length >= 3) {
    anomalies.push({
      type: "severe_pain",
      severity: "high",
      message: `You've logged high discomfort levels ${severePainLogs.length} times recently. While some discomfort is common, recurring high pain is worth discussing with a professional.`,
      recommendation:
        "Reaching out to a gynecologist or healthcare provider is a good next step.",
    });
  } else if (severePainLogs.length >= 2) {
    anomalies.push({
      type: "severe_pain",
      severity: "moderate",
      message:
        "Elevated discomfort has been noted a few times. Monitor this pattern and note any triggers.",
      recommendation: "Gentle lifestyle adjustments and self-care may help.",
    });
  }

  // Repeated spotting (2+ logs)
  const spottingLogs = recentLogs.filter((l) =>
    l.symptoms.includes("spotting"),
  );
  if (spottingLogs.length >= 2) {
    anomalies.push({
      type: "repeated_spotting",
      severity: spottingLogs.length >= 4 ? "high" : "moderate",
      message:
        "Spotting has been noted on multiple days recently. Occasional spotting can be normal, but recurring patterns deserve attention.",
      recommendation:
        spottingLogs.length >= 4
          ? "A consultation with a gynecologist would be advisable."
          : "Monitor the pattern and note the cycle day when it occurs.",
    });
  }

  return anomalies;
}

// ── Wellness Score ────────────────────────────────────────────────────────────

export interface WellnessScore {
  total: number;
  regularity: number;
  moodScore: number;
  painScore: number;
  consistency: number;
}

export function getWellnessScore(
  cycles: CycleEntry[],
  logs: DailyLog[],
): WellnessScore {
  // Regularity (0–25): how consistent cycle lengths are
  let regularity = 25;
  const cycleLengths = cycles
    .filter((c) => c.cycleLength)
    .map((c) => c.cycleLength!);
  if (cycleLengths.length >= 2) {
    const avg = cycleLengths.reduce((a, b) => a + b, 0) / cycleLengths.length;
    const variance =
      cycleLengths.reduce((acc, l) => acc + Math.abs(l - avg), 0) /
      cycleLengths.length;
    regularity = Math.max(0, Math.round(25 - variance * 2));
  } else if (cycles.length === 0) {
    regularity = 0;
  }

  // Mood score (0–25): proportion of positive moods
  const positiveMoods: Mood[] = ["happy", "calm", "energetic"];
  const recentLogs = logs.slice(-14);
  const moodLogs = recentLogs.filter((l) => l.mood !== null);
  let moodScore = 12; // neutral default
  if (moodLogs.length > 0) {
    const positiveCount = moodLogs.filter(
      (l) => l.mood && positiveMoods.includes(l.mood as Mood),
    ).length;
    moodScore = Math.round((positiveCount / moodLogs.length) * 25);
  }

  // Pain score (0–25): lower pain = higher score
  const avgPain = getAveragePain(recentLogs);
  const painScore = Math.round(Math.max(0, 25 - avgPain * 2.5));

  // Consistency (0–25): logging frequency in last 30 days
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const recentCount = logs.filter(
    (l) => new Date(l.date) >= thirtyDaysAgo,
  ).length;
  const consistency = Math.min(25, Math.round(recentCount * 0.83)); // 30 logs = 25 pts

  const total = Math.min(100, regularity + moodScore + painScore + consistency);
  return { total, regularity, moodScore, painScore, consistency };
}

// ── Pattern Insights ──────────────────────────────────────────────────────────

export function getPatternInsights(
  cycles: CycleEntry[],
  logs: DailyLog[],
): InsightCard[] {
  const insights: InsightCard[] = [];
  const avgLength = getAverageCycleLength(cycles);
  const avgPain = getAveragePain(logs);

  // Cycle regularity insight
  if (cycles.length >= 2) {
    const cycleLengths = cycles
      .filter((c) => c.cycleLength)
      .map((c) => c.cycleLength!);
    if (cycleLengths.length >= 2) {
      const deviation =
        cycleLengths.reduce((acc, l) => acc + Math.abs(l - avgLength), 0) /
        cycleLengths.length;
      if (deviation < 3) {
        insights.push({
          title: "Consistent Cycle Pattern",
          description: `Your cycles average ${avgLength} days with minimal variation. This is a healthy sign of hormonal balance.`,
          severity: "info",
          recommendation: "Continue your current routine — it's working well!",
          why: "Your cycle lengths vary by less than 3 days on average, indicating hormonal consistency.",
        });
      } else if (deviation < 6) {
        insights.push({
          title: "Slight Cycle Variation",
          description: `Your cycles average ${avgLength} days but show some variation. This is common and often related to lifestyle factors.`,
          severity: "mild",
          recommendation:
            "Stress management and consistent sleep patterns can help stabilize your cycle.",
          why: `Your cycle lengths vary by ${Math.round(deviation)} days on average. Mild variation (3–7 days) is quite common.`,
        });
      }
    }
  } else if (cycles.length === 0) {
    insights.push({
      title: "Start Tracking Your Cycle",
      description:
        "Log your first period to unlock personalized cycle insights and predictions.",
      severity: "info",
      recommendation: "Head to the Calendar to log your first cycle.",
      why: "Insights are generated from your personal cycle data.",
    });
  }

  // Pain trend insight
  if (logs.length >= 3) {
    if (avgPain >= 7) {
      insights.push({
        title: "Elevated Discomfort Noted",
        description: `Your average discomfort level is ${avgPain.toFixed(1)}/10. Recurring high discomfort is worth discussing with a healthcare provider.`,
        severity: "high",
        recommendation:
          "Consider consulting a gynecologist for a thorough evaluation.",
        why: `Your logged pain average (${avgPain.toFixed(1)}) is above 7, which may indicate a pattern worth professional attention.`,
      });
    } else if (avgPain >= 5) {
      insights.push({
        title: "Moderate Discomfort Pattern",
        description: `You're experiencing moderate discomfort (avg ${avgPain.toFixed(1)}/10). Targeted self-care can help manage this.`,
        severity: "moderate",
        recommendation:
          "Heat therapy, gentle movement, and anti-inflammatory foods may provide relief.",
        why: `Your average logged pain is ${avgPain.toFixed(1)}/10, suggesting regular moderate discomfort.`,
      });
    } else if (avgPain <= 2 && avgPain > 0) {
      insights.push({
        title: "Low Discomfort Levels",
        description:
          "You've been experiencing minimal discomfort — that's wonderful! Keep up the healthy habits.",
        severity: "info",
        recommendation: "Maintain your current lifestyle and wellness routine.",
        why: `Your average pain level is ${avgPain.toFixed(1)}/10, which is very low.`,
      });
    }
  }

  // Mood pattern insight
  if (logs.length >= 5) {
    const moodFreq = getMoodFrequency(logs);
    const topMood = (Object.entries(moodFreq) as [Mood, number][]).sort(
      (a, b) => b[1] - a[1],
    )[0];
    if (topMood && topMood[1] > 0) {
      const negativeMoods: Mood[] = ["sad", "anxious", "irritable"];
      const isNegative = negativeMoods.includes(topMood[0]);
      insights.push({
        title: isNegative
          ? "Emotional Wellbeing Check"
          : "Positive Emotional Patterns",
        description: isNegative
          ? `Your most frequent mood has been "${topMood[0]}". Emotional wellbeing is deeply connected to hormonal health.`
          : `Your most frequent mood has been "${topMood[0]}" — a great sign of emotional balance!`,
        severity: isNegative ? "moderate" : "info",
        recommendation: isNegative
          ? "Mindfulness, gentle movement, and social connection can support emotional balance."
          : "Keep nurturing the habits contributing to your positive mood.",
        why: `Based on your recent log entries, "${topMood[0]}" appears most frequently.`,
      });
    }
  }

  // Cycle delay insight
  const delayDays = getCycleDelayFromCycles(cycles);
  if (delayDays > 5) {
    insights.push({
      title:
        delayDays > 14 ? "Significant Cycle Delay" : "Cycle Appears Delayed",
      description:
        delayDays > 14
          ? `Your cycle is approximately ${delayDays} days later than expected. This can happen for many reasons including stress, weight changes, or hormonal shifts.`
          : `Your cycle is about ${delayDays} days later than expected. Minor delays are quite common.`,
      severity: delayDays > 14 ? "high" : "mild",
      recommendation:
        delayDays > 14
          ? "If you haven't recently experienced significant life changes, speaking with a gynecologist is a thoughtful next step."
          : "Rest, reduce stress, and continue monitoring.",
      why: `Your predicted period was expected approximately ${delayDays} days ago based on your cycle history.`,
    });
  }

  return insights;
}

// ── Mood & Symptom Frequency ──────────────────────────────────────────────────

export function getMoodFrequency(logs: DailyLog[]): Record<Mood, number> {
  const freq: Record<Mood, number> = {
    happy: 0,
    sad: 0,
    anxious: 0,
    calm: 0,
    irritable: 0,
    energetic: 0,
    tired: 0,
    neutral: 0,
  };
  for (const log of logs) {
    if (log.mood && log.mood in freq) {
      freq[log.mood as Mood] += 1;
    }
  }
  return freq;
}

export function getSymptomFrequency(logs: DailyLog[]): Record<string, number> {
  const freq: Record<string, number> = {};
  for (const log of logs) {
    for (const symptom of log.symptoms) {
      freq[symptom] = (freq[symptom] ?? 0) + 1;
    }
  }
  return freq;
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
    return `This cycle is ${diff} days longer than your average of ${avg} days.`;
  }
  return `This cycle is ${Math.abs(diff)} days shorter than your average of ${avg} days.`;
}

// Internal helper
function getCycleDelayFromCycles(cycles: CycleEntry[]): number {
  const nextPeriod = getPredictedNextPeriod(cycles);
  if (!nextPeriod) return 0;
  const today = new Date();
  const diff = differenceInDays(today, nextPeriod);
  return Math.max(0, diff);
}

// ── Daily Message ─────────────────────────────────────────────────────────────

const DAILY_MESSAGES: Array<{ thought: string; tip: string }> = [
  {
    thought: "Your body is wise — trust its signals.",
    tip: "Drink at least 8 glasses of water today to support hormonal balance.",
  },
  {
    thought: "Every day is a chance to show up for yourself.",
    tip: "A 10-minute walk can reduce cramp severity and lift your mood.",
  },
  {
    thought: "Healing happens when you listen to your body.",
    tip: "Iron-rich foods like leafy greens and legumes support energy during your period.",
  },
  {
    thought: "You are resilient, capable, and worthy of care.",
    tip: "Magnesium-rich foods like nuts and dark chocolate may help ease PMS symptoms.",
  },
  {
    thought: "Rest is not laziness — it is a form of strength.",
    tip: "Heat therapy can significantly reduce menstrual cramp intensity.",
  },
  {
    thought: "Small consistent steps lead to lasting wellbeing.",
    tip: "Reducing caffeine before your period may help with breast tenderness.",
  },
  {
    thought: "Your cycle is a superpower, not a weakness.",
    tip: "Tracking your cycle builds self-awareness — keep going!",
  },
  {
    thought: "Self-compassion is the foundation of all wellness.",
    tip: "Gentle yoga or stretching can ease bloating and improve circulation.",
  },
  {
    thought: "You deserve to feel good in your body every single day.",
    tip: "Omega-3 fatty acids from flaxseeds and walnuts support hormonal health.",
  },
  {
    thought: "There is power in understanding your own rhythms.",
    tip: "Good sleep (7–9 hours) is one of the most effective hormonal regulators.",
  },
  {
    thought: "Nourish yourself the way you would care for someone you love.",
    tip: "Zinc-rich foods like pumpkin seeds support immune function and cycle health.",
  },
  {
    thought: "Progress, not perfection, is what matters.",
    tip: "Mindful breathing for 5 minutes can reduce cortisol and ease anxiety.",
  },
  {
    thought: "Your feelings are valid, your needs are valid.",
    tip: "Vitamin D supports mood regulation — get 15 minutes of sunlight when possible.",
  },
  {
    thought: "Kindness toward yourself creates space for growth.",
    tip: "Ginger tea can help soothe nausea and digestive discomfort during your period.",
  },
  {
    thought: "Listening to your body is an act of radical self-love.",
    tip: "A consistent sleep schedule helps regulate your hormonal cycle.",
  },
  {
    thought: "Today is a good day to prioritize your wellbeing.",
    tip: "Reducing sugar intake before your period can help stabilize mood swings.",
  },
  {
    thought: "Your health journey is uniquely yours — honor it.",
    tip: "Chamomile tea has anti-inflammatory properties that may ease period pain.",
  },
  {
    thought: "Strength shows up in many ways — including asking for support.",
    tip: "Light exercise during the follicular phase boosts energy and motivation.",
  },
  {
    thought: "You are not alone in what you're experiencing.",
    tip: "Probiotics from yogurt and fermented foods support gut and hormonal health.",
  },
  {
    thought: "Celebrate every small act of self-care.",
    tip: "Lavender essential oil may help reduce anxiety and support better sleep.",
  },
  {
    thought: "Your body is doing incredible things — appreciate it.",
    tip: "B6 vitamins found in bananas and poultry can help with PMS mood symptoms.",
  },
  {
    thought: "Peace begins with being present in your own body.",
    tip: "Avoid skipping meals — blood sugar stability supports emotional balance.",
  },
  {
    thought: "Growth often comes disguised as discomfort.",
    tip: "Staying connected with friends and loved ones supports emotional wellness.",
  },
  {
    thought: "You don't have to fix everything — just show up.",
    tip: "Evening primrose oil is used by many women to ease cycle-related symptoms.",
  },
  {
    thought: "Rest when you need to. Rise when you're ready.",
    tip: "Limit alcohol during your luteal phase — it can worsen PMS symptoms.",
  },
  {
    thought: "You are the expert of your own experience.",
    tip: "Consistent tracking builds powerful insights about your unique cycle patterns.",
  },
  {
    thought: "Being well is a journey, not a destination.",
    tip: "Cold water exposure (like a cool shower) can reduce inflammation and pain.",
  },
  {
    thought: "Every version of you deserves compassion.",
    tip: "Turmeric has natural anti-inflammatory properties — add it to meals or tea.",
  },
  {
    thought: "Your needs matter. Speak them with confidence.",
    tip: "Regular movement (even gentle walks) supports lymphatic drainage and reduces bloating.",
  },
  {
    thought: "Today, choose to be on your own side.",
    tip: "Journaling emotions during your cycle can reveal patterns and reduce stress.",
  },
];

export function getDailyMessage(): { thought: string; tip: string } {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) /
      (1000 * 60 * 60 * 24),
  );
  return DAILY_MESSAGES[dayOfYear % DAILY_MESSAGES.length];
}
