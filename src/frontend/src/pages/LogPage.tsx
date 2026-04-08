import { Slider } from "@/components/ui/slider";
import { format } from "date-fns";
import { CalendarDays, CheckCircle2, Plus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Layout } from "../components/Layout";
import { addDailyLog, getDailyLogByDate } from "../lib/storage";
import type { DailyLog, Mood, Symptom } from "../types";
import { SYMPTOM_LABELS } from "../types";

const MOODS: Mood[] = [
  "happy",
  "calm",
  "energetic",
  "neutral",
  "tired",
  "sad",
  "anxious",
  "irritable",
];

interface MoodDisplay {
  emoji: string;
  name: string;
  activeBg: string;
  activeText: string;
  inactiveBg: string;
}

const MOOD_DISPLAY: Record<Mood, MoodDisplay> = {
  happy: {
    emoji: "😊",
    name: "Happy",
    activeBg: "rgba(251,191,36,0.2)",
    activeText: "#92400e",
    inactiveBg: "rgba(251,191,36,0.06)",
  },
  calm: {
    emoji: "😌",
    name: "Calm",
    activeBg: "rgba(56,189,248,0.2)",
    activeText: "#0369a1",
    inactiveBg: "rgba(56,189,248,0.06)",
  },
  energetic: {
    emoji: "⚡",
    name: "Energetic",
    activeBg: "rgba(52,211,153,0.22)",
    activeText: "#065f46",
    inactiveBg: "rgba(52,211,153,0.06)",
  },
  neutral: {
    emoji: "😐",
    name: "Neutral",
    activeBg: "rgba(148,163,184,0.22)",
    activeText: "#374151",
    inactiveBg: "rgba(148,163,184,0.06)",
  },
  tired: {
    emoji: "😴",
    name: "Tired",
    activeBg: "rgba(139,92,246,0.15)",
    activeText: "#4c1d95",
    inactiveBg: "rgba(139,92,246,0.05)",
  },
  sad: {
    emoji: "😢",
    name: "Sad",
    activeBg: "rgba(99,102,241,0.15)",
    activeText: "#312e81",
    inactiveBg: "rgba(99,102,241,0.05)",
  },
  anxious: {
    emoji: "😰",
    name: "Anxious",
    activeBg: "rgba(249,115,22,0.15)",
    activeText: "#7c2d12",
    inactiveBg: "rgba(249,115,22,0.05)",
  },
  irritable: {
    emoji: "😤",
    name: "Irritable",
    activeBg: "rgba(225,29,72,0.15)",
    activeText: "#881337",
    inactiveBg: "rgba(225,29,72,0.05)",
  },
};

const CORE_SYMPTOMS: Symptom[] = [
  "cramps",
  "bloating",
  "headache",
  "backPain",
  "nausea",
  "fatigue",
  "spotting",
  "breastTenderness",
  "moodSwings",
  "acne",
  "insomnia",
];

const SYMPTOM_ICONS: Record<string, string> = {
  cramps: "🌀",
  bloating: "💨",
  fatigue: "😴",
  headache: "🤕",
  backPain: "🫀",
  breastTenderness: "💗",
  spotting: "🩸",
  nausea: "🤢",
  moodSwings: "🌊",
  acne: "✨",
  insomnia: "🌙",
};

const DEFAULT_PAIN = 5;

function getPainInfo(v: number): { label: string; color: string } {
  if (v <= 1) return { label: "No pain", color: "#16a34a" };
  if (v <= 3) return { label: "Mild", color: "#d97706" };
  if (v <= 5) return { label: "Moderate", color: "#ea580c" };
  if (v <= 7) return { label: "Significant", color: "#dc2626" };
  return { label: "Severe", color: "#b91c1c" };
}

function getPainTrackColor(v: number): string {
  if (v <= 2) return "#22c55e";
  if (v <= 4) return "#fbbf24";
  if (v <= 6) return "#f97316";
  if (v <= 8) return "#ef4444";
  return "#b91c1c";
}

export default function LogPage() {
  const today = format(new Date(), "yyyy-MM-dd");
  const [selectedDate, setSelectedDate] = useState(today);
  const [painLevel, setPainLevel] = useState(DEFAULT_PAIN);
  const [mood, setMood] = useState<Mood | null>(null);
  const [symptoms, setSymptoms] = useState<Symptom[]>([]);
  const [customSymptomInput, setCustomSymptomInput] = useState("");
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [notes, setNotes] = useState("");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [existing, setExisting] = useState<DailyLog | null>(null);
  const savedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const customInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const log = getDailyLogByDate(selectedDate);
    if (log) {
      setExisting(log);
      setPainLevel(log.painLevel ?? log.pain ?? DEFAULT_PAIN);
      setMood(log.mood ?? null);
      setSymptoms(log.symptoms);
      setNotes(log.notes);
    } else {
      setExisting(null);
      setPainLevel(DEFAULT_PAIN);
      setMood(null);
      setSymptoms([]);
      setNotes("");
    }
    setError("");
    setSaved(false);
    setShowCustomInput(false);
    setCustomSymptomInput("");
  }, [selectedDate]);

  useEffect(() => {
    return () => {
      if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (showCustomInput && customInputRef.current) {
      customInputRef.current.focus();
    }
  }, [showCustomInput]);

  function toggleSymptom(s: Symptom) {
    setError("");
    setSymptoms((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s],
    );
  }

  function addCustomSymptom() {
    const trimmed = customSymptomInput.trim();
    if (!trimmed) return;
    if (!symptoms.includes(trimmed as Symptom)) {
      setSymptoms((prev) => [...prev, trimmed as Symptom]);
    }
    setCustomSymptomInput("");
    setShowCustomInput(false);
    setError("");
  }

  function hasAnyInput(): boolean {
    return (
      mood !== null ||
      symptoms.length > 0 ||
      painLevel !== DEFAULT_PAIN ||
      notes.trim().length > 0
    );
  }

  function handleSave() {
    if (!hasAnyInput()) {
      setError("Please add at least one detail before saving.");
      return;
    }
    setError("");

    const log: DailyLog = {
      id: existing?.id ?? crypto.randomUUID(),
      date: selectedDate,
      painLevel,
      pain: painLevel,
      mood,
      symptoms,
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
    };
    addDailyLog(log);
    setSaved(true);
    if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
    savedTimerRef.current = setTimeout(() => setSaved(false), 5000);
  }

  const { label: painLabel, color: painColor } = getPainInfo(painLevel);
  const trackColor = getPainTrackColor(painLevel);
  const isDateToday = selectedDate === today;

  // Custom symptoms not in core list
  const customSymptoms = symptoms.filter(
    (s) => !CORE_SYMPTOMS.includes(s as Symptom),
  );

  return (
    <Layout>
      <div className="flex flex-col gap-5 pb-6 animate-fade-in-up">
        {/* Header */}
        <div className="pt-2">
          <h1 className="text-2xl font-bold text-foreground font-display">
            Daily Health Log
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Track how you're feeling — every log builds your personal health
            picture.
          </p>
        </div>

        {/* Date Selector */}
        <div
          className="bg-card rounded-2xl shadow-card p-4 flex items-center gap-3"
          data-ocid="date-section"
        >
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
            <CalendarDays className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <label
              htmlFor="log-date"
              className="text-xs font-medium text-muted-foreground block mb-0.5"
            >
              Logging for
            </label>
            <input
              id="log-date"
              type="date"
              value={selectedDate}
              max={today}
              onChange={(e) => setSelectedDate(e.target.value)}
              data-ocid="date-picker"
              className="w-full text-sm font-semibold text-foreground bg-transparent border-none outline-none cursor-pointer"
            />
          </div>
          {existing && (
            <span className="text-xs bg-primary/10 text-primary px-2.5 py-1 rounded-full font-medium flex-shrink-0">
              {isDateToday ? "Editing today" : "Editing past"}
            </span>
          )}
          {!existing && isDateToday && (
            <span
              className="text-xs px-2.5 py-1 rounded-full font-medium flex-shrink-0"
              style={{
                background: "rgba(52,211,153,0.12)",
                color: "#065f46",
                border: "1px solid rgba(52,211,153,0.3)",
              }}
            >
              Today
            </span>
          )}
        </div>

        {/* Pain Level */}
        <div
          className="bg-card rounded-2xl shadow-card p-5"
          data-ocid="pain-section"
        >
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="font-semibold text-sm text-foreground">
                Pain Level
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                1 = None · 10 = Severe
              </p>
            </div>
            <div className="text-right">
              <div className="flex items-end gap-0.5 justify-end">
                <span
                  className="text-3xl font-bold font-display leading-none"
                  style={{ color: trackColor }}
                >
                  {painLevel}
                </span>
                <span className="text-muted-foreground text-sm pb-0.5">
                  /10
                </span>
              </div>
              <p
                className="text-xs font-semibold mt-1"
                style={{ color: painColor }}
              >
                {painLabel}
              </p>
            </div>
          </div>

          {/* Visual pain scale dots */}
          <div className="flex gap-1 mb-3">
            {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => {
                  setPainLevel(n);
                  setError("");
                }}
                aria-label={`Pain level ${n}`}
                className="flex-1 h-2.5 rounded-full transition-smooth hover:opacity-80"
                style={{
                  background:
                    n <= painLevel ? getPainTrackColor(n) : "rgba(0,0,0,0.07)",
                }}
              />
            ))}
          </div>

          <Slider
            value={[painLevel]}
            onValueChange={([v]) => {
              setPainLevel(v);
              setError("");
            }}
            min={1}
            max={10}
            step={1}
            data-ocid="pain-slider"
            className="my-2"
          />

          <div className="flex justify-between text-xs mt-2">
            <span className="font-medium" style={{ color: "#16a34a" }}>
              1 — None
            </span>
            <span className="font-medium" style={{ color: "#ea580c" }}>
              5 — Moderate
            </span>
            <span className="font-medium" style={{ color: "#b91c1c" }}>
              10 — Severe
            </span>
          </div>
        </div>

        {/* Mood Selector */}
        <div
          className="bg-card rounded-2xl shadow-card p-5"
          data-ocid="mood-section"
        >
          <h3 className="font-semibold text-sm text-foreground mb-0.5">
            How are you feeling emotionally?
          </h3>
          <p className="text-xs text-muted-foreground mb-3">
            Select the mood that best describes you right now.
          </p>
          <div className="grid grid-cols-4 gap-2">
            {MOODS.map((m) => {
              const d = MOOD_DISPLAY[m];
              const selected = mood === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setMood(mood === m ? null : m);
                    setError("");
                  }}
                  data-ocid={`mood-${m}`}
                  aria-pressed={selected}
                  className="py-3 rounded-2xl text-xs font-semibold transition-smooth border-2 flex flex-col items-center gap-1.5 min-h-[70px] justify-center"
                  style={
                    selected
                      ? {
                          background: d.activeBg,
                          borderColor: d.activeText,
                          color: d.activeText,
                          boxShadow: `0 2px 8px ${d.activeBg}`,
                        }
                      : {
                          background: d.inactiveBg,
                          borderColor: "transparent",
                          color: "oklch(0.45 0.02 20)",
                        }
                  }
                >
                  <span className="text-2xl leading-none">{d.emoji}</span>
                  <span>{d.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Symptoms */}
        <div
          className="bg-card rounded-2xl shadow-card p-5"
          data-ocid="symptoms-section"
        >
          <h3 className="font-semibold text-sm text-foreground mb-0.5">
            Symptoms
          </h3>
          <p className="text-xs text-muted-foreground mb-3">
            Select all that apply — tap to toggle.
          </p>
          <div className="grid grid-cols-2 gap-2">
            {CORE_SYMPTOMS.map((s) => {
              const selected = symptoms.includes(s);
              const label = SYMPTOM_LABELS[s] ?? s;
              const icon = SYMPTOM_ICONS[s] ?? "💊";
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => toggleSymptom(s)}
                  data-ocid={`symptom-${s}`}
                  aria-pressed={selected}
                  className="px-3 py-2.5 rounded-xl text-xs font-medium transition-smooth border flex items-center gap-2 text-left"
                  style={
                    selected
                      ? {
                          background: "rgba(225,29,72,0.1)",
                          borderColor: "rgba(225,29,72,0.35)",
                          color: "#be123c",
                          boxShadow: "0 1px 4px rgba(225,29,72,0.12)",
                        }
                      : {
                          background: "rgba(0,0,0,0.03)",
                          borderColor: "rgba(0,0,0,0.08)",
                          color: "oklch(0.45 0.02 20)",
                        }
                  }
                >
                  <span className="text-base leading-none flex-shrink-0">
                    {icon}
                  </span>
                  <span className="leading-tight flex-1 min-w-0">{label}</span>
                  {selected && (
                    <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0 text-primary" />
                  )}
                </button>
              );
            })}

            {/* Custom symptoms */}
            {customSymptoms.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => toggleSymptom(s)}
                data-ocid={`symptom-custom-${s}`}
                aria-pressed
                className="px-3 py-2.5 rounded-xl text-xs font-medium transition-smooth border flex items-center gap-2 text-left"
                style={{
                  background: "rgba(225,29,72,0.1)",
                  borderColor: "rgba(225,29,72,0.35)",
                  color: "#be123c",
                }}
              >
                <span className="text-base leading-none flex-shrink-0">💊</span>
                <span className="leading-tight flex-1 min-w-0 capitalize">
                  {s}
                </span>
                <X className="w-3.5 h-3.5 flex-shrink-0 text-primary" />
              </button>
            ))}

            {/* Add Custom button */}
            {!showCustomInput && (
              <button
                type="button"
                onClick={() => setShowCustomInput(true)}
                data-ocid="add-custom-symptom-btn"
                className="px-3 py-2.5 rounded-xl text-xs font-medium transition-smooth border-2 border-dashed flex items-center gap-2"
                style={{
                  borderColor: "rgba(225,29,72,0.25)",
                  color: "oklch(0.55 0.12 5)",
                  background: "rgba(225,29,72,0.03)",
                }}
              >
                <Plus className="w-3.5 h-3.5 flex-shrink-0 text-primary" />
                <span>Add custom</span>
              </button>
            )}
          </div>

          {/* Custom symptom input */}
          {showCustomInput && (
            <div
              className="mt-3 flex items-center gap-2 animate-fade-in"
              data-ocid="custom-symptom-input-row"
            >
              <input
                ref={customInputRef}
                type="text"
                value={customSymptomInput}
                onChange={(e) => setCustomSymptomInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") addCustomSymptom();
                  if (e.key === "Escape") {
                    setShowCustomInput(false);
                    setCustomSymptomInput("");
                  }
                }}
                placeholder="Type a symptom..."
                data-ocid="custom-symptom-input"
                className="flex-1 px-3 py-2 rounded-xl border border-border bg-muted/20 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 transition-smooth"
              />
              <button
                type="button"
                onClick={addCustomSymptom}
                className="px-3 py-2 rounded-xl text-sm font-semibold text-white transition-smooth active:scale-95"
                style={{
                  background:
                    "linear-gradient(135deg, #e11d48 0%, #c026d3 100%)",
                }}
                data-ocid="add-custom-symptom-confirm"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCustomInput(false);
                  setCustomSymptomInput("");
                }}
                className="p-2 rounded-xl border border-border hover:bg-muted transition-smooth text-muted-foreground"
                aria-label="Cancel"
                data-ocid="cancel-custom-symptom"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Notes */}
        <div
          className="bg-card rounded-2xl shadow-card p-5"
          data-ocid="notes-section"
        >
          <h3 className="font-semibold text-sm text-foreground mb-0.5">
            Notes{" "}
            <span className="text-muted-foreground font-normal text-xs">
              (optional)
            </span>
          </h3>
          <p className="text-xs text-muted-foreground mb-3">
            Anything else you'd like to remember about today?
          </p>
          <textarea
            id="log-notes"
            value={notes}
            onChange={(e) => {
              setNotes(e.target.value);
              setError("");
            }}
            placeholder="Add any notes about how you're feeling today..."
            rows={4}
            data-ocid="log-notes"
            className="w-full px-3.5 py-3 rounded-xl border border-border bg-muted/20 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/40 resize-none transition-smooth"
          />
        </div>

        {/* Error */}
        {error && (
          <div
            className="flex items-center gap-2 px-4 py-3 rounded-xl border text-xs font-medium animate-fade-in"
            style={{
              background: "rgba(225,29,72,0.06)",
              borderColor: "rgba(225,29,72,0.2)",
              color: "#be123c",
            }}
            data-ocid="log-error"
            role="alert"
          >
            <span className="text-base">⚠️</span>
            {error}
          </div>
        )}

        {/* Success */}
        {saved && (
          <div
            className="flex items-center gap-2.5 px-4 py-3.5 rounded-xl border text-sm font-medium animate-fade-in"
            style={{
              background: "rgba(52,211,153,0.1)",
              borderColor: "rgba(52,211,153,0.3)",
              color: "#065f46",
            }}
            data-ocid="log-saved"
            aria-live="polite"
          >
            <CheckCircle2
              className="w-5 h-5 flex-shrink-0"
              style={{ color: "#10b981" }}
            />
            Log saved! 💕 Your health data has been recorded.
          </div>
        )}

        {/* Save Button */}
        <button
          type="button"
          onClick={handleSave}
          data-ocid="save-log"
          className="w-full py-4 rounded-2xl text-sm font-bold text-white shadow-md transition-smooth active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.72 0.18 0) 0%, oklch(0.55 0.22 25) 100%)",
          }}
        >
          {existing ? "✏️ Update Today's Log" : "💾 Save Today's Log"}
        </button>

        <p className="text-xs text-muted-foreground text-center pb-2">
          🔒 Your logs are stored privately on your device.
        </p>
      </div>
    </Layout>
  );
}
