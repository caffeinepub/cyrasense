import { Link } from "@tanstack/react-router";
import {
  AlertCircle,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Clock,
  Heart,
  Info,
  MapPin,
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
import { getCycles, getDailyLogs, getProfile } from "../lib/storage";
import type { Anomaly } from "../types";

// ── Types ─────────────────────────────────────────────────────────────────────

interface AnomalyWithWhy extends Anomaly {
  why: string;
  dataPoint: string;
}

// ── Constants ─────────────────────────────────────────────────────────────────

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

const ANOMALY_ICONS: Record<string, string> = {
  delayed_cycle: "🕐",
  consecutive_irregular: "📊",
  irregular_pattern: "📊",
  severe_pain: "💗",
  repeated_spotting: "🩸",
};

const ANALYZING_STEPS = [
  "Reading your cycle history…",
  "Checking symptom patterns…",
  "Comparing to your baseline…",
  "Preparing your insights…",
];

// ── Quick Check Accordion Data ────────────────────────────────────────────────

interface QuickCheckItem {
  id: string;
  title: string;
  icon: string;
  content: string[];
}

const QUICK_CHECK_ITEMS: QuickCheckItem[] = [
  {
    id: "cycle-irregularity",
    title: "About Cycle Irregularity",
    icon: "📅",
    content: [
      "A typical menstrual cycle ranges from 21 to 35 days.",
      "Cycles shorter than 21 days or longer than 35 days are considered irregular.",
      "Occasional irregularity is common and can be caused by stress, illness, travel, or lifestyle changes.",
      "If irregularity persists for 3 or more consecutive cycles, consider speaking with a gynecologist.",
      "Teenagers and those approaching perimenopause often experience naturally irregular cycles.",
    ],
  },
  {
    id: "pain-levels",
    title: "Pain Levels Explained",
    icon: "💊",
    content: [
      "Mild discomfort (1–3): Subtle cramping or aching that doesn't interrupt daily activities. Common and normal.",
      "Moderate discomfort (4–6): Noticeable pain that may affect concentration. Heat therapy, gentle movement, and over-the-counter relief can help.",
      "Severe discomfort (7–10): Significant pain that interferes with daily life. If this recurs across multiple cycles, a healthcare provider can help identify the cause.",
      "Pain that begins before the period and lasts more than 2–3 days is worth discussing with a professional.",
      "Note: pain tolerance varies — your experience is valid regardless of the number you choose.",
    ],
  },
  {
    id: "spotting-vs-period",
    title: "Spotting vs Period",
    icon: "🩸",
    content: [
      "Spotting refers to very light bleeding — usually pink or brown — outside of your regular period.",
      "A period is typically heavier, lasts 3–7 days, and follows a predictable cycle.",
      "Common causes of spotting: ovulation, hormonal changes, implantation (early pregnancy), or cycle adjustments.",
      "Occasional mid-cycle spotting is often harmless. Recurring spotting that is unexplained is worth monitoring.",
      "If spotting comes with significant pain or happens very frequently, a healthcare check-in is a good idea.",
    ],
  },
  {
    id: "ovulation-signs",
    title: "Ovulation Signs",
    icon: "🌿",
    content: [
      "Ovulation typically occurs around day 12–16 of a 28-day cycle (earlier or later for different cycle lengths).",
      "Signs include a mild, one-sided pelvic ache (known as mittelschmerz), increased clear or stretchy discharge, and a slight rise in basal body temperature.",
      "Some people also notice heightened energy, mood elevation, or increased libido around ovulation.",
      "Ovulation predictor kits (OPKs) can help pinpoint your fertile window if you're tracking closely.",
      "Irregular ovulation can make tracking harder — consistent logging helps identify patterns over time.",
    ],
  },
  {
    id: "when-to-see-doctor",
    title: "When to See a Doctor",
    icon: "🏥",
    content: [
      "Periods that are consistently shorter than 21 days or longer than 35 days.",
      "Very heavy flow (soaking through a pad/tampon every 1–2 hours for several hours).",
      "Severe cramps or pelvic pain that don't improve with standard relief methods.",
      "Bleeding or spotting between periods, after intercourse, or after menopause.",
      "Complete absence of periods for 3 or more months (when not pregnant).",
      "Symptoms that disrupt your daily life or seem to be getting worse over time.",
    ],
  },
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
          dataPoint: `Expected ${delay} day${delay !== 1 ? "s" : ""} ago · Average cycle: ${avg} days`,
        };
      }
      case "consecutive_irregular":
      case "irregular_pattern": {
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
        const severe = recent.filter((l) => (l.painLevel ?? l.pain ?? 0) >= 7);
        const avgPain = severe.length
          ? Math.round(
              severe.reduce((s, l) => s + (l.painLevel ?? l.pain ?? 0), 0) /
                severe.length,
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
      default:
        return { ...anomaly, why: "", dataPoint: "" };
    }
  });
}

// ── Sub-components ────────────────────────────────────────────────────────────

function AnalyzingLoader() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const interval = setInterval(
      () => setStep((s) => (s + 1) % ANALYZING_STEPS.length),
      600,
    );
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center py-16 gap-6">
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
      <div className="flex gap-1.5">
        {ANALYZING_STEPS.map((stepText, i) => (
          <div
            key={stepText}
            className={`h-1.5 rounded-full transition-all duration-300 ${i === step ? "bg-primary w-4" : "bg-muted-foreground/30 w-1.5"}`}
          />
        ))}
      </div>
    </div>
  );
}

function AnomalyCard({
  anomaly,
  index,
}: { anomaly: AnomalyWithWhy; index: number }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.35 }}
      className={`bg-card rounded-2xl shadow-card border-l-4 ${SEVERITY_LEFT_BORDER[anomaly.severity]} overflow-hidden`}
      data-ocid={`anomaly-${anomaly.type}`}
    >
      <div className="p-4">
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

        <div className="bg-muted/60 rounded-lg px-3 py-2 mb-3">
          <p className="text-xs text-muted-foreground leading-relaxed">
            {anomaly.recommendation}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="flex items-center gap-1.5 text-xs text-primary/80 hover:text-primary transition-colors"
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
                {anomaly.dataPoint && (
                  <div className="mt-2 flex items-center gap-1.5">
                    <div className="w-1 h-1 rounded-full bg-primary/40 shrink-0" />
                    <p className="text-xs text-primary/70 font-medium">
                      {anomaly.dataPoint}
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

function DoctorSuggestionSection({ city }: { city: string }) {
  const mapsUrl = `https://www.google.com/maps/search/gynecologist+in+${encodeURIComponent(city)}`;
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25 }}
      className="bg-card border border-amber-200 rounded-2xl p-5 shadow-sm"
      data-ocid="doctor-suggestion"
    >
      <div className="flex items-start gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
          <Stethoscope className="w-5 h-5 text-amber-600" />
        </div>
        <div>
          <h3 className="font-semibold text-foreground text-sm">
            Consider Talking to a Professional
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
            Based on patterns we've observed, it may be helpful to consult a
            gynecologist
            {city ? ` in ${city}` : ""}.
          </p>
        </div>
      </div>

      <div className="bg-amber-50 rounded-xl p-3 mb-4">
        <p className="text-xs font-semibold text-amber-800 mb-2">
          Types of specialists who can help:
        </p>
        <div className="flex flex-wrap gap-2">
          {["Gynecologist", "General Physician", "Endocrinologist"].map(
            (specialist) => (
              <span
                key={specialist}
                className="text-xs bg-white border border-amber-200 text-amber-700 px-3 py-1 rounded-full font-medium"
              >
                {specialist}
              </span>
            ),
          )}
        </div>
      </div>

      {city && (
        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center justify-center gap-2 gradient-rose text-white text-sm font-semibold py-3 px-4 rounded-xl shadow-sm transition-smooth hover:opacity-90 active:scale-95"
          data-ocid="find-doctors-btn"
        >
          <MapPin className="w-4 h-4" />
          Find nearby doctors in {city}
        </a>
      )}

      <p className="text-[10px] text-muted-foreground text-center mt-3 italic">
        CyraSense provides wellness insights only and does not diagnose medical
        conditions.
      </p>
    </motion.div>
  );
}

function QuickCheckAccordion({ item }: { item: QuickCheckItem }) {
  const [open, setOpen] = useState(false);
  return (
    <div
      className="border border-border rounded-xl overflow-hidden"
      data-ocid={`quick-check-${item.id}`}
    >
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="w-full flex items-center justify-between px-4 py-3.5 text-left bg-card hover:bg-muted/50 transition-colors"
        aria-expanded={open}
      >
        <div className="flex items-center gap-2.5">
          <span className="text-lg" aria-hidden>
            {item.icon}
          </span>
          <span className="text-sm font-semibold text-foreground">
            {item.title}
          </span>
        </div>
        {open ? (
          <ChevronUp className="w-4 h-4 text-muted-foreground shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
        )}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <ul className="px-4 py-3 bg-muted/30 space-y-2 border-t border-border">
              {item.content.map((line) => (
                <li key={line} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {line}
                  </p>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

export default function NormalPage() {
  const [isAnalyzing, setIsAnalyzing] = useState(true);
  const [anomalies, setAnomalies] = useState<AnomalyWithWhy[]>([]);
  const [delayDays, setDelayDays] = useState(0);
  const [hasSufficientData, setHasSufficientData] = useState(false);
  const [avgCycleLength, setAvgCycleLength] = useState(28);

  const profile = getProfile();
  const city = profile?.city ?? "";

  useEffect(() => {
    const timer = setTimeout(() => {
      const cycles = getCycles();
      const logs = getDailyLogs();
      const sufficient = cycles.length >= 2;
      setHasSufficientData(sufficient);

      if (sufficient) {
        const raw = detectAnomalies(cycles, logs);
        setAnomalies(buildWhyReasons(raw, cycles, logs));
        setDelayDays(getCycleDelayDays(cycles));
        setAvgCycleLength(getAverageCycleLength(cycles));
      } else if (cycles.length === 1) {
        setDelayDays(getCycleDelayDays(cycles));
      }

      setIsAnalyzing(false);
    }, 1800);
    return () => clearTimeout(timer);
  }, []);

  const hasHighSeverity = anomalies.some((a) => a.severity === "high");

  const overallStatus =
    anomalies.length === 0
      ? "clear"
      : anomalies.some((a) => a.severity === "high")
        ? "concern"
        : anomalies.some((a) => a.severity === "moderate")
          ? "watch"
          : "mild";

  const statusConfig = {
    clear: {
      label: "Looking Good",
      sublabel: "No unusual patterns detected. Keep tracking consistently.",
      icon: "✨",
      bg: "bg-emerald-50 border-emerald-200",
      text: "text-emerald-700",
    },
    mild: {
      label: "Minor Patterns Noted",
      sublabel:
        "Some mild patterns were observed. Small lifestyle adjustments may help.",
      icon: "🌿",
      bg: "bg-emerald-50 border-emerald-200",
      text: "text-emerald-700",
    },
    watch: {
      label: "Worth Monitoring",
      sublabel:
        "Some patterns merit attention. Keep logging and consider lifestyle adjustments.",
      icon: "🟡",
      bg: "bg-amber-50 border-amber-200",
      text: "text-amber-700",
    },
    concern: {
      label: "Consider Professional Guidance",
      sublabel:
        "Certain patterns suggest a professional check-in may be helpful. You're being proactive.",
      icon: "💜",
      bg: "bg-rose-50 border-rose-200",
      text: "text-rose-700",
    },
  };

  const status = statusConfig[overallStatus];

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
            Understanding your body's signals
          </p>
        </motion.div>

        {/* Analyzing loader */}
        {isAnalyzing && <AnalyzingLoader />}

        <AnimatePresence>
          {!isAnalyzing && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4 }}
              className="flex flex-col gap-4"
            >
              {/* Insufficient data */}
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

              {/* Cycle delay card */}
              {delayDays >= 5 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="bg-card rounded-2xl shadow-card p-4 border-l-4 border-l-violet-400"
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

              {/* Main results */}
              {hasSufficientData && (
                <>
                  {/* A: Analysis Results — Status summary */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className={`rounded-2xl border p-4 ${status.bg}`}
                    data-ocid="analysis-status-card"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl" aria-hidden>
                        {status.icon}
                      </span>
                      <div>
                        <p className={`font-bold text-sm ${status.text}`}>
                          {status.label}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                          {status.sublabel}
                        </p>
                        <p className="text-xs text-muted-foreground/60 mt-1.5 italic">
                          Guidance only, not a diagnosis.
                        </p>
                      </div>
                    </div>
                  </motion.div>

                  {/* All-clear card */}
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
                        Your patterns look consistent ✨
                      </p>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        No unusual patterns detected in your recent data. Keep
                        maintaining your healthy routine.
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

                  {/* B: Doctor Suggestion Section — only for high severity */}
                  {hasHighSeverity && <DoctorSuggestionSection city={city} />}
                </>
              )}

              {/* C: Quick Check Section */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-card rounded-2xl border border-border shadow-sm p-5"
                data-ocid="quick-check-section"
              >
                <h3 className="font-display font-bold text-foreground text-base mb-1">
                  Quick Health Reference
                </h3>
                <p className="text-xs text-muted-foreground italic mb-4">
                  Tap any topic to learn more
                </p>
                <div className="space-y-2">
                  {QUICK_CHECK_ITEMS.map((item) => (
                    <QuickCheckAccordion key={item.id} item={item} />
                  ))}
                </div>
              </motion.div>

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
