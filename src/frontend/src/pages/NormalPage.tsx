import { Link } from "@tanstack/react-router";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Heart,
  Info,
  Leaf,
  Shield,
  Stethoscope,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { Layout } from "../components/Layout";
import {
  detectAnomalies,
  getAverageCycleLength,
  getCycleDelayDays,
} from "../lib/cycleUtils";
import { getCycles, getDailyLogs } from "../lib/storage";
import type { Anomaly } from "../types";

// ── Types ─────────────────────────────────────────────────────────────────────

interface AnomalyWithWhy extends Anomaly {
  why: string;
  dataPoint: string;
}

// ── Constants ─────────────────────────────────────────────────────────────────

const RECOMMENDATION_CONFIG = {
  continue_monitoring: {
    label: "Continue Monitoring",
    sublabel: "Your patterns are within a healthy range.",
    colorClass: "text-emerald-700",
    bgClass: "bg-emerald-50 border-emerald-200",
    gradientClass: "from-emerald-50 to-emerald-50/60",
    borderClass: "border-emerald-300",
    icon: CheckCircle2,
    iconColor: "text-emerald-600",
  },
  lifestyle_adjustments: {
    label: "Focus on Lifestyle Adjustments",
    sublabel: "Mild patterns detected. Small changes can make a difference.",
    colorClass: "text-amber-700",
    bgClass: "bg-amber-50 border-amber-200",
    gradientClass: "from-amber-50 to-amber-50/60",
    borderClass: "border-amber-300",
    icon: Leaf,
    iconColor: "text-amber-600",
  },
  professional_consultation: {
    label: "Consider Professional Consultation",
    sublabel:
      "Some patterns benefit from a professional perspective. You're being proactive.",
    colorClass: "text-rose-700",
    bgClass: "bg-rose-50 border-rose-200",
    gradientClass: "from-rose-50 to-rose-50/60",
    borderClass: "border-rose-300",
    icon: Stethoscope,
    iconColor: "text-rose-600",
  },
} as const;

const SEVERITY_LEFT_BORDER: Record<Anomaly["severity"], string> = {
  mild: "border-l-emerald-400",
  moderate: "border-l-amber-400",
  high: "border-l-rose-500",
};

const SEVERITY_BADGE: Record<Anomaly["severity"], string> = {
  mild: "bg-emerald-100 text-emerald-700",
  moderate: "bg-amber-100 text-amber-700",
  high: "bg-rose-100 text-rose-700",
};

const SEVERITY_LABEL: Record<Anomaly["severity"], string> = {
  mild: "Mild",
  moderate: "Moderate",
  high: "Needs Attention",
};

const ANOMALY_ICONS: Record<Anomaly["type"], string> = {
  delayed_cycle: "🕐",
  consecutive_irregular: "📊",
  severe_pain: "💗",
  repeated_spotting: "🩸",
};

const ANALYZING_STEPS = [
  "Reading your cycle history…",
  "Checking symptom patterns…",
  "Comparing to your baseline…",
  "Preparing your insights…",
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function buildWhyReasons(
  anomalies: Anomaly[],
  cycles: ReturnType<typeof getCycles>,
  logs: ReturnType<typeof getDailyLogs>,
): AnomalyWithWhy[] {
  return anomalies.map((anomaly) => {
    switch (anomaly.type) {
      case "delayed_cycle": {
        const delay = getCycleDelayDays(cycles);
        const avg = getAverageCycleLength(cycles);
        return {
          ...anomaly,
          why: `Your next expected period (based on your average ${avg}-day cycle) was predicted to arrive ${delay} days ago.`,
          dataPoint: `Expected ${delay} day${delay !== 1 ? "s" : ""} ago \u00b7 Average cycle: ${avg} days`,
        };
      }
      case "consecutive_irregular": {
        const lengths = cycles
          .filter((c) => c.cycleLength)
          .map((c) => c.cycleLength!);
        const irregular = lengths.filter((l) => l < 21 || l > 35);
        return {
          ...anomaly,
          why: `A regular cycle falls between 21–35 days. ${irregular.length} of your logged cycles fell outside this range.`,
          dataPoint: `Cycle lengths logged: ${lengths.join(", ")} days`,
        };
      }
      case "severe_pain": {
        const recent = logs.slice(-14);
        const severe = recent.filter((l) => l.painLevel >= 7);
        const avgPain = severe.length
          ? Math.round(
              severe.reduce((s, l) => s + l.painLevel, 0) / severe.length,
            )
          : 0;
        return {
          ...anomaly,
          why: "Pain levels of 7 or above were logged on multiple days in your recent entries. High pain that recurs may deserve professional attention.",
          dataPoint: `${severe.length} days with pain ≥ 7 in last 14 days · Average pain: ${avgPain}/10`,
        };
      }
      case "repeated_spotting": {
        const recent = logs.slice(-14);
        const spotting = recent.filter((l) => l.symptoms.includes("spotting"));
        return {
          ...anomaly,
          why: "Spotting outside your expected period window was logged multiple times recently. While occasional spotting is common, recurring patterns are worth noting.",
          dataPoint: `${spotting.length} spotting entries in last 14 days`,
        };
      }
    }
  });
}

// ── Sub-components ────────────────────────────────────────────────────────────

function AnalyzingLoader() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStep((s) => (s + 1) % ANALYZING_STEPS.length);
    }, 600);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center py-16 gap-6">
      {/* Animated pulse rings */}
      <div className="relative flex items-center justify-center">
        <div className="absolute w-20 h-20 rounded-full bg-primary/10 animate-ping" />
        <div className="absolute w-14 h-14 rounded-full bg-primary/15 animate-ping [animation-delay:200ms]" />
        <div className="relative w-12 h-12 rounded-full gradient-rose flex items-center justify-center shadow-card">
          <Heart className="w-6 h-6 text-white" />
        </div>
      </div>

      <div className="text-center">
        <p className="text-base font-semibold text-foreground mb-1">
          Analyzing your health patterns…
        </p>
        <AnimatePresence mode="wait">
          <motion.p
            key={step}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3 }}
            className="text-sm text-muted-foreground"
          >
            {ANALYZING_STEPS[step]}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* Progress dots */}
      <div className="flex gap-1.5">
        {ANALYZING_STEPS.map((stepText, i) => (
          <div
            key={stepText}
            className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
              i === step ? "bg-primary w-4" : "bg-muted-foreground/30"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

interface AnomalyCardProps {
  anomaly: AnomalyWithWhy;
  index: number;
}

function AnomalyCard({ anomaly, index }: AnomalyCardProps) {
  const [expanded, setExpanded] = useState(false);
  const recConfig = RECOMMENDATION_CONFIG[anomaly.recommendation];
  const RecIcon = recConfig.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.35 }}
      className={`bg-card rounded-2xl shadow-card border-l-4 ${SEVERITY_LEFT_BORDER[anomaly.severity]} overflow-hidden`}
      data-ocid={`anomaly-${anomaly.type}`}
    >
      <div className="p-4">
        {/* Header row */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex items-start gap-2 flex-1 min-w-0">
            <span className="text-xl leading-none mt-0.5 shrink-0">
              {ANOMALY_ICONS[anomaly.type]}
            </span>
            <p className="text-sm font-medium text-foreground leading-relaxed">
              {anomaly.message}
            </p>
          </div>
          <span
            className={`shrink-0 text-xs font-medium px-2 py-0.5 rounded-full ${SEVERITY_BADGE[anomaly.severity]}`}
          >
            {SEVERITY_LABEL[anomaly.severity]}
          </span>
        </div>

        {/* Recommendation chip */}
        <div
          className={`inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full border ${recConfig.bgClass} ${recConfig.colorClass} mb-3`}
        >
          <RecIcon className="w-3 h-3" />
          {recConfig.label}
        </div>

        {/* Why? expand button */}
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="flex items-center gap-1.5 text-xs text-primary/80 hover:text-primary transition-colors mt-1"
          aria-label={
            expanded ? "Hide explanation" : "Show why this was flagged"
          }
          data-ocid={`anomaly-why-toggle-${anomaly.type}`}
        >
          <Info className="w-3.5 h-3.5" />
          <span>Why was this flagged?</span>
          {expanded ? (
            <ChevronUp className="w-3 h-3" />
          ) : (
            <ChevronDown className="w-3 h-3" />
          )}
        </button>

        {/* Why? expanded content */}
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              <div className="mt-2 pt-2 border-t border-border/60">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {anomaly.why}
                </p>
                <div className="mt-2 flex items-center gap-1.5">
                  <div className="w-1 h-1 rounded-full bg-primary/40 shrink-0" />
                  <p className="text-xs text-primary/70 font-medium">
                    {anomaly.dataPoint}
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

export default function NormalPage() {
  const [isAnalyzing, setIsAnalyzing] = useState(true);
  const [anomalies, setAnomalies] = useState<AnomalyWithWhy[]>([]);
  const [delayDays, setDelayDays] = useState(0);
  const [hasSufficientData, setHasSufficientData] = useState(false);
  const [avgCycleLength, setAvgCycleLength] = useState(28);

  useEffect(() => {
    // Simulate brief analysis period for UX
    const timer = setTimeout(() => {
      const cycles = getCycles();
      const logs = getDailyLogs();

      // Need at least 2 cycles for meaningful analysis
      const sufficient = cycles.length >= 2;
      setHasSufficientData(sufficient);

      if (sufficient) {
        const raw = detectAnomalies(cycles, logs);
        setAnomalies(buildWhyReasons(raw, cycles, logs));
        setDelayDays(getCycleDelayDays(cycles));
        setAvgCycleLength(getAverageCycleLength(cycles));
      } else if (cycles.length === 1) {
        // Check delay even with 1 cycle
        setDelayDays(getCycleDelayDays(cycles));
      }

      setIsAnalyzing(false);
    }, 1800);

    return () => clearTimeout(timer);
  }, []);

  const topRecommendation: Anomaly["recommendation"] =
    anomalies.length === 0
      ? "continue_monitoring"
      : anomalies.reduce<Anomaly["recommendation"]>((worst, a) => {
          if (a.severity === "high") return "professional_consultation";
          if (
            a.severity === "moderate" &&
            worst !== "professional_consultation"
          )
            return "lifestyle_adjustments";
          return worst;
        }, "continue_monitoring");

  const topRec = RECOMMENDATION_CONFIG[topRecommendation];
  const TopRecIcon = topRec.icon;

  return (
    <Layout>
      <div className="flex flex-col gap-5 pb-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="pt-2"
        >
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-xl gradient-rose flex items-center justify-center shadow-sm">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-foreground font-display">
              Is This Normal?
            </h1>
          </div>
          <p className="text-sm text-muted-foreground pl-10">
            Personalized analysis based on your tracked data
          </p>
        </motion.div>

        {/* Analyzing loader */}
        {isAnalyzing && <AnalyzingLoader />}

        {/* Results */}
        <AnimatePresence>
          {!isAnalyzing && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4 }}
              className="flex flex-col gap-4"
            >
              {/* Insufficient data state */}
              {!hasSufficientData && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-card rounded-3xl shadow-card p-6 text-center"
                  data-ocid="normal-insufficient-data"
                >
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
                    <CalendarDays className="w-7 h-7 text-primary/70" />
                  </div>
                  <p className="font-semibold text-foreground text-base mb-1">
                    Not enough data yet
                  </p>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                    Log at least 2 cycles to see personalized analysis. Your
                    insights improve as you track more.
                  </p>
                  <Link
                    to="/calendar"
                    className="inline-flex items-center gap-2 gradient-rose text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-sm transition-smooth hover:opacity-90"
                    data-ocid="go-to-calendar-btn"
                  >
                    <CalendarDays className="w-4 h-4" />
                    Start Tracking in Calendar
                  </Link>
                </motion.div>
              )}

              {/* Cycle delay card — shown even if < 2 cycles if delayed 5+ days */}
              {delayDays >= 5 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="bg-card rounded-2xl shadow-card p-4 border-l-4 border-l-violet-400 overflow-hidden"
                  data-ocid="cycle-delay-card"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-violet-100 flex items-center justify-center shrink-0">
                      <Clock className="w-5 h-5 text-violet-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground mb-1">
                        Your cycle appears delayed
                      </p>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        Your period is approximately{" "}
                        <strong>
                          {delayDays} day{delayDays !== 1 ? "s" : ""}
                        </strong>{" "}
                        later than expected. This can happen due to stress,
                        hormonal changes, or other factors.
                      </p>
                      <p className="text-sm text-muted-foreground leading-relaxed mt-1.5">
                        If relevant to your situation, you may consider taking a
                        pregnancy test for clarity.
                      </p>
                      <div className="mt-2 flex items-center gap-1.5">
                        <Info className="w-3 h-3 text-violet-500 shrink-0" />
                        <p className="text-xs text-violet-600/80">
                          Based on your average {avgCycleLength}-day cycle
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Main content (only for sufficient data) */}
              {hasSufficientData && (
                <>
                  {/* Decision guidance card */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className={`rounded-2xl border p-4 bg-gradient-to-br ${topRec.gradientClass} ${topRec.borderClass}`}
                    data-ocid="recommendation-card"
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${topRec.bgClass}`}
                      >
                        <TopRecIcon className={`w-5 h-5 ${topRec.iconColor}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p
                          className={`font-bold text-sm ${topRec.colorClass} mb-0.5`}
                        >
                          {topRec.label}
                        </p>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {topRec.sublabel}
                        </p>
                        <p className="text-xs font-medium text-muted-foreground/70 mt-2 italic">
                          This is guidance, not diagnosis.
                        </p>
                      </div>
                    </div>
                  </motion.div>

                  {/* Anomalies or all clear */}
                  {anomalies.length === 0 ? (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                      className="bg-card rounded-2xl shadow-card p-5 text-center"
                      data-ocid="no-anomalies"
                    >
                      <div className="w-12 h-12 rounded-2xl bg-emerald-100 flex items-center justify-center mx-auto mb-3">
                        <Heart className="w-6 h-6 text-emerald-600" />
                      </div>
                      <p className="font-semibold text-foreground mb-1">
                        ✨ Looking Good
                      </p>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        No unusual patterns detected in your recent data. Keep
                        tracking consistently for deeper insights.
                      </p>
                    </motion.div>
                  ) : (
                    <div
                      className="flex flex-col gap-3"
                      data-ocid="anomaly-list"
                    >
                      <div className="flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-muted-foreground" />
                        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                          Flagged Patterns ({anomalies.length})
                        </h3>
                      </div>
                      {anomalies.map((anomaly, i) => (
                        <AnomalyCard
                          key={anomaly.type}
                          anomaly={anomaly}
                          index={i}
                        />
                      ))}
                    </div>
                  )}
                </>
              )}

              {/* Disclaimer */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="bg-card rounded-2xl border border-border/50 p-4"
                data-ocid="disclaimer-section"
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center shrink-0">
                    <Shield className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-foreground mb-0.5">
                      Important Notice
                    </p>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      This is informational guidance, not medical diagnosis.
                      CyraSense analyzes your personal data to surface patterns,
                      but it cannot replace the advice of a qualified healthcare
                      provider. Always consult a professional for medical
                      concerns.
                    </p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
}
