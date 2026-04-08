import { Slider } from "@/components/ui/slider";
import { format } from "date-fns";
import { CalendarDays, CheckCircle2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Layout } from "../components/Layout";
import { addDailyLog, getDailyLogByDate } from "../lib/storage";
import type { DailyLog, Mood, Symptom } from "../types";
import { SYMPTOM_LABELS } from "../types";

const MOODS: Mood[] = [
  "happy",
  "calm",
  "anxious",
  "sad",
  "irritable",
  "energetic",
];

const MOOD_DISPLAY: Record<
  Mood,
  { bg: string; ring: string; emoji: string; name: string }
> = {
  happy: {
    bg: "bg-amber-50 border-amber-200 text-amber-700",
    ring: "bg-amber-100 border-amber-400 text-amber-800 shadow-sm",
    emoji: "😊",
    name: "Happy",
  },
  calm: {
    bg: "bg-sky-50 border-sky-200 text-sky-700",
    ring: "bg-sky-100 border-sky-400 text-sky-800 shadow-sm",
    emoji: "😌",
    name: "Calm",
  },
  anxious: {
    bg: "bg-orange-50 border-orange-200 text-orange-700",
    ring: "bg-orange-100 border-orange-400 text-orange-800 shadow-sm",
    emoji: "😰",
    name: "Anxious",
  },
  sad: {
    bg: "bg-indigo-50 border-indigo-200 text-indigo-700",
    ring: "bg-indigo-100 border-indigo-400 text-indigo-800 shadow-sm",
    emoji: "😢",
    name: "Sad",
  },
  irritable: {
    bg: "bg-red-50 border-red-200 text-red-700",
    ring: "bg-rose-100 border-rose-400 text-rose-800 shadow-sm",
    emoji: "😤",
    name: "Irritable",
  },
  energetic: {
    bg: "bg-emerald-50 border-emerald-200 text-emerald-700",
    ring: "bg-emerald-100 border-emerald-400 text-emerald-800 shadow-sm",
    emoji: "⚡",
    name: "Energetic",
  },
};

const SYMPTOMS: Symptom[] = [
  "cramping",
  "bloating",
  "fatigue",
  "headache",
  "backache",
  "breast_tenderness",
  "spotting",
  "nausea",
  "clear_discharge",
  "heavy_flow",
];

const SYMPTOM_ICONS: Record<Symptom, string> = {
  cramping: "🌀",
  bloating: "💨",
  fatigue: "😴",
  headache: "🤕",
  backache: "🫀",
  breast_tenderness: "💗",
  spotting: "🩸",
  nausea: "🤢",
  clear_discharge: "💧",
  heavy_flow: "🌊",
};

const DEFAULT_PAIN = 5;

function getPainLabel(v: number): { label: string; color: string } {
  if (v === 1) return { label: "No pain", color: "text-emerald-600" };
  if (v <= 2) return { label: "Very mild", color: "text-emerald-500" };
  if (v <= 4) return { label: "Mild", color: "text-amber-500" };
  if (v <= 6) return { label: "Moderate", color: "text-orange-500" };
  if (v <= 8) return { label: "Severe", color: "text-red-500" };
  return { label: "Very severe", color: "text-red-700" };
}

function getPainGradient(v: number): string {
  if (v <= 2) return "from-emerald-400 to-emerald-500";
  if (v <= 4) return "from-amber-400 to-yellow-500";
  if (v <= 6) return "from-orange-400 to-orange-500";
  return "from-rose-500 to-red-600";
}

export default function LogPage() {
  const today = format(new Date(), "yyyy-MM-dd");
  const [selectedDate, setSelectedDate] = useState(today);
  const [painLevel, setPainLevel] = useState(DEFAULT_PAIN);
  const [mood, setMood] = useState<Mood | null>(null);
  const [symptoms, setSymptoms] = useState<Symptom[]>([]);
  const [notes, setNotes] = useState("");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [existing, setExisting] = useState<DailyLog | null>(null);
  const savedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const log = getDailyLogByDate(selectedDate);
    if (log) {
      setExisting(log);
      setPainLevel(log.painLevel);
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
  }, [selectedDate]);

  useEffect(() => {
    return () => {
      if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
    };
  }, []);

  function toggleSymptom(s: Symptom) {
    setError("");
    setSymptoms((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s],
    );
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
      setError("Please add at least one input before saving.");
      return;
    }
    if (!mood) {
      setError("Please select your mood to complete the log.");
      return;
    }
    setError("");

    const log: DailyLog = {
      id: existing?.id ?? crypto.randomUUID(),
      date: selectedDate,
      painLevel,
      mood,
      symptoms,
      notes: notes.trim(),
    };
    addDailyLog(log);
    setSaved(true);
    if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
    savedTimerRef.current = setTimeout(() => setSaved(false), 4000);
  }

  const { label: painLabel, color: painColor } = getPainLabel(painLevel);
  const painGradient = getPainGradient(painLevel);
  const isDateToday = selectedDate === today;

  return (
    <Layout>
      <div className="flex flex-col gap-5 pb-6 animate-fade-in-up">
        {/* Header */}
        <div className="pt-2">
          <h1 className="text-2xl font-bold text-foreground font-display">
            Daily Health Log
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Track how you're feeling today — every log helps you understand your
            body.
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
              className="text-xs font-medium text-muted-foreground block mb-1"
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
            <span className="text-xs bg-emerald-50 text-emerald-600 border border-emerald-200 px-2.5 py-1 rounded-full font-medium flex-shrink-0">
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
                How much physical discomfort are you feeling?
              </p>
            </div>
            <div className="text-right">
              <span className={`text-2xl font-bold font-display ${painColor}`}>
                {painLevel}
              </span>
              <span className="text-muted-foreground text-sm">/10</span>
              <p className={`text-xs font-semibold mt-0.5 ${painColor}`}>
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
                onClick={() => setPainLevel(n)}
                aria-label={`Pain level ${n}`}
                className={`flex-1 h-2.5 rounded-full transition-smooth ${
                  n <= painLevel
                    ? `bg-gradient-to-r ${painGradient}`
                    : "bg-muted"
                }`}
              />
            ))}
          </div>

          <Slider
            value={[painLevel]}
            onValueChange={([v]) => setPainLevel(v)}
            min={1}
            max={10}
            step={1}
            data-ocid="pain-slider"
            className="my-2"
          />

          <div className="flex justify-between text-xs text-muted-foreground mt-2">
            <span className="text-emerald-600 font-medium">1 — No pain</span>
            <span className="text-orange-500 font-medium">5–6 — Moderate</span>
            <span className="text-red-600 font-medium">8–10 — Severe</span>
          </div>
        </div>

        {/* Mood Selector */}
        <div
          className="bg-card rounded-2xl shadow-card p-5"
          data-ocid="mood-section"
        >
          <h3 className="font-semibold text-sm text-foreground mb-1">
            How are you feeling emotionally?
          </h3>
          <p className="text-xs text-muted-foreground mb-3">
            Select the mood that best describes you right now.
          </p>
          <div className="grid grid-cols-3 gap-2.5">
            {MOODS.map((m) => {
              const colors = MOOD_DISPLAY[m];
              const selected = mood === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setMood(m);
                    setError("");
                  }}
                  data-ocid={`mood-${m}`}
                  className={`py-3 px-2 rounded-2xl text-xs font-semibold transition-smooth border-2 flex flex-col items-center gap-1.5 min-h-[72px] justify-center ${
                    selected ? colors.ring : `${colors.bg} hover:opacity-90`
                  }`}
                >
                  <span className="text-2xl leading-none">{colors.emoji}</span>
                  <span>{colors.name}</span>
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
          <h3 className="font-semibold text-sm text-foreground mb-1">
            Symptoms
          </h3>
          <p className="text-xs text-muted-foreground mb-3">
            Select all that apply — tap to toggle.
          </p>
          <div className="grid grid-cols-2 gap-2">
            {SYMPTOMS.map((s) => {
              const selected = symptoms.includes(s);
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => toggleSymptom(s)}
                  data-ocid={`symptom-${s}`}
                  className={`px-3 py-2.5 rounded-xl text-xs font-medium transition-smooth border flex items-center gap-2 text-left ${
                    selected
                      ? "bg-primary/10 text-primary border-primary/40 shadow-sm"
                      : "border-border bg-muted/30 text-muted-foreground hover:border-primary/30 hover:bg-primary/5"
                  }`}
                >
                  <span className="text-base leading-none flex-shrink-0">
                    {SYMPTOM_ICONS[s]}
                  </span>
                  <span className="leading-tight">{SYMPTOM_LABELS[s]}</span>
                  {selected && (
                    <CheckCircle2 className="w-3.5 h-3.5 ml-auto flex-shrink-0 text-primary" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Notes */}
        <div
          className="bg-card rounded-2xl shadow-card p-5"
          data-ocid="notes-section"
        >
          <h3 className="font-semibold text-sm text-foreground mb-1">
            Notes{" "}
            <span className="text-muted-foreground font-normal">
              (optional)
            </span>
          </h3>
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
            className="flex items-center gap-2 px-4 py-3 rounded-xl bg-destructive/8 border border-destructive/20 text-xs text-destructive font-medium animate-fade-in"
            data-ocid="log-error"
          >
            <span className="text-base">⚠️</span>
            {error}
          </div>
        )}

        {/* Success */}
        {saved && (
          <div
            className="flex items-center gap-2.5 px-4 py-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-700 font-medium animate-fade-in"
            data-ocid="log-saved"
          >
            <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
            Your health log has been saved!
          </div>
        )}

        {/* Save Button */}
        <button
          type="button"
          onClick={handleSave}
          data-ocid="save-log"
          className="w-full py-4 rounded-2xl text-sm font-bold text-primary-foreground shadow-md transition-smooth active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.72 0.18 0) 0%, oklch(0.55 0.22 25) 100%)",
          }}
        >
          {existing ? "Update Today's Log" : "Save Today's Log"}
        </button>

        <p className="text-xs text-muted-foreground text-center pb-2">
          🔒 Your logs are stored privately on your device.
        </p>
      </div>
    </Layout>
  );
}
