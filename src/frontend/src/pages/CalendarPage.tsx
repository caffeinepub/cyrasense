import { useNavigate } from "@tanstack/react-router";
import {
  addMonths,
  differenceInDays,
  eachDayOfInterval,
  endOfMonth,
  format,
  getDay,
  isSameDay,
  isSameMonth,
  isToday,
  parseISO,
  startOfMonth,
  subMonths,
} from "date-fns";
import {
  BarChart2,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Info,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Layout } from "../components/Layout";

import {
  getCalendarDayInfo,
  getCycleComparisonInsight,
  getPredictedNextPeriod,
} from "../lib/cycleUtils";
import { addCycle, deleteCycle, getCycles } from "../lib/storage";
import type { CycleEntry } from "../types";

const DAY_HEADERS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

type DayEntry = { key: string; date: Date | null };

type ModalMode = "add" | "edit";

interface DayStyleConfig {
  bg: string;
  text: string;
  dotColor: string;
  ringClass: string;
}

const DAY_STYLES: Record<string, DayStyleConfig> = {
  period: {
    bg: "rgba(225,29,72,0.18)",
    text: "#be123c",
    dotColor: "#e11d48",
    ringClass: "",
  },
  fertile: {
    bg: "rgba(134,239,172,0.22)",
    text: "#15803d",
    dotColor: "#22c55e",
    ringClass: "",
  },
  ovulation: {
    bg: "rgba(196,181,253,0.28)",
    text: "#6d28d9",
    dotColor: "#8b5cf6",
    ringClass: "",
  },
  predicted: {
    bg: "rgba(225,29,72,0.08)",
    text: "#fb7185",
    dotColor: "#fda4af",
    ringClass: "ring-1 ring-dashed",
  },
};

const LEGEND_ITEMS = [
  { color: "#e11d48", label: "Period", bg: "rgba(225,29,72,0.18)" },
  { color: "#22c55e", label: "Fertile Window", bg: "rgba(134,239,172,0.22)" },
  { color: "#8b5cf6", label: "Ovulation", bg: "rgba(196,181,253,0.28)" },
  { color: "#fb7185", label: "Expected", bg: "rgba(225,29,72,0.08)" },
];

export default function CalendarPage() {
  const navigate = useNavigate();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [cycles, setCycles] = useState<CycleEntry[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [modalMode, setModalMode] = useState<ModalMode>("add");
  const [showModal, setShowModal] = useState(false);
  const [periodDuration, setPeriodDuration] = useState(5);
  const [existingCycleId, setExistingCycleId] = useState<string | null>(null);

  useEffect(() => {
    setCycles(getCycles());
  }, []);

  const start = startOfMonth(currentMonth);
  const end = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start, end });
  const startPadding = getDay(start);

  const paddedDays: DayEntry[] = [
    ...Array.from({ length: startPadding }, (_, idx) => ({
      key: `pad-${idx}`,
      date: null,
    })),
    ...days.map((d) => ({ key: format(d, "yyyy-MM-dd"), date: d })),
  ];

  // Check if a date has an existing cycle start
  function getCycleForDate(date: Date): CycleEntry | undefined {
    return cycles.find((c) => isSameDay(parseISO(c.startDate), date));
  }

  function handleDayClick(date: Date) {
    const existing = getCycleForDate(date);
    setSelectedDate(date);
    if (existing) {
      setModalMode("edit");
      setExistingCycleId(existing.id);
      setPeriodDuration(existing.periodDuration);
    } else {
      setModalMode("add");
      setExistingCycleId(null);
      setPeriodDuration(5);
    }
    setShowModal(true);
  }

  function handleConfirm() {
    if (!selectedDate) return;
    if (modalMode === "add") {
      const entry: CycleEntry = {
        id: crypto.randomUUID(),
        startDate: format(selectedDate, "yyyy-MM-dd"),
        periodDuration,
      };
      addCycle(entry);
    } else if (modalMode === "edit" && existingCycleId) {
      addCycle({
        id: existingCycleId,
        startDate: format(selectedDate, "yyyy-MM-dd"),
        periodDuration,
      });
    }
    setCycles(getCycles());
    setShowModal(false);
    setSelectedDate(null);
  }

  function handleDelete() {
    if (!existingCycleId) return;
    deleteCycle(existingCycleId);
    setCycles(getCycles());
    setShowModal(false);
    setSelectedDate(null);
  }

  const nextPeriod = getPredictedNextPeriod(cycles);
  const comparisonInsight = getCycleComparisonInsight(cycles);
  const today = new Date();
  const delayDays = nextPeriod
    ? Math.max(0, differenceInDays(today, nextPeriod))
    : 0;

  return (
    <Layout>
      <div className="flex flex-col gap-5 animate-fade-in-up pb-4">
        {/* Header */}
        <div className="pt-2">
          <h1 className="text-2xl font-bold font-display text-foreground">
            Cycle Calendar
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Tap any date to mark Day 1 of your cycle
          </p>
        </div>

        {/* Color Legend */}
        <div
          className="bg-card rounded-2xl px-4 py-3 flex flex-wrap gap-x-4 gap-y-2 card-elevated"
          aria-label="Calendar legend"
        >
          {LEGEND_ITEMS.map((item) => (
            <div key={item.label} className="flex items-center gap-1.5">
              <span
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{
                  background: item.bg,
                  border: `1.5px solid ${item.color}`,
                }}
                aria-hidden="true"
              />
              <span className="text-xs font-medium text-muted-foreground">
                {item.label}
              </span>
            </div>
          ))}
        </div>

        {/* Month Navigation */}
        <div className="flex items-center justify-between px-1">
          <button
            type="button"
            onClick={() => setCurrentMonth((m) => subMonths(m, 1))}
            className="p-2.5 rounded-xl hover:bg-muted transition-smooth active:scale-95"
            aria-label="Previous month"
            data-ocid="cal-prev-month"
          >
            <ChevronLeft size={20} className="text-foreground" />
          </button>
          <span className="font-semibold text-lg text-foreground font-display">
            {format(currentMonth, "MMMM yyyy")}
          </span>
          <button
            type="button"
            onClick={() => setCurrentMonth((m) => addMonths(m, 1))}
            className="p-2.5 rounded-xl hover:bg-muted transition-smooth active:scale-95"
            aria-label="Next month"
            data-ocid="cal-next-month"
          >
            <ChevronRight size={20} className="text-foreground" />
          </button>
        </div>

        {/* Calendar Grid */}
        <div className="bg-card rounded-3xl card-premium p-4">
          {/* Day header row */}
          <div className="grid grid-cols-7 mb-2">
            {DAY_HEADERS.map((d) => (
              <div
                key={d}
                className="text-center text-xs font-semibold text-muted-foreground py-1"
              >
                {d}
              </div>
            ))}
          </div>

          {/* Day cells */}
          <div className="grid grid-cols-7 gap-1">
            {paddedDays.map(({ key, date }) => {
              if (!date) {
                return (
                  <div key={key} className="aspect-square" aria-hidden="true" />
                );
              }

              const info = getCalendarDayInfo(date, cycles);
              const style = info.type !== "none" ? DAY_STYLES[info.type] : null;
              const isDateToday = isToday(date);
              const inMonth = isSameMonth(date, currentMonth);
              const hasCycleStart = Boolean(getCycleForDate(date));

              return (
                <button
                  type="button"
                  key={key}
                  onClick={() => handleDayClick(date)}
                  data-ocid={`cal-day-${format(date, "yyyy-MM-dd")}`}
                  aria-label={`${format(date, "MMMM d")}${info.type !== "none" ? ` — ${info.label}` : ""}`}
                  className={[
                    "aspect-square rounded-xl flex flex-col items-center justify-center relative",
                    "min-h-[40px] text-xs font-medium transition-smooth active:scale-95",
                    inMonth ? "" : "opacity-30",
                    isDateToday ? "ring-2 ring-primary font-bold" : "",
                    !style ? "hover:bg-muted" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  style={
                    style
                      ? { background: style.bg, color: style.text }
                      : undefined
                  }
                >
                  <span>{format(date, "d")}</span>

                  {/* Phase dot */}
                  {info.type !== "none" && (
                    <span
                      className="absolute bottom-1 w-1 h-1 rounded-full"
                      style={{ background: style?.dotColor }}
                      aria-hidden="true"
                    />
                  )}

                  {/* Cycle start marker */}
                  {hasCycleStart && (
                    <span
                      className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-primary"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Empty state */}
        {cycles.length === 0 && (
          <div
            className="text-center py-8 bg-card rounded-3xl card-elevated"
            data-ocid="calendar-empty"
          >
            <CalendarDays className="w-10 h-10 mx-auto text-primary/50 mb-3" />
            <p className="font-semibold text-foreground">
              Start tracking your cycle
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Tap any date above to mark Day 1
            </p>
          </div>
        )}

        {/* Next period prediction */}
        {cycles.length > 0 && (
          <div
            className="bg-card rounded-2xl card-elevated p-4 flex items-start gap-3"
            data-ocid="next-period-prediction"
          >
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: "rgba(225,29,72,0.12)" }}
            >
              <CalendarDays className="w-5 h-5" style={{ color: "#e11d48" }} />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-0.5">
                Next Expected Period
              </p>
              {nextPeriod ? (
                <>
                  <p className="font-bold text-foreground">
                    {format(nextPeriod, "MMMM d, yyyy")}
                  </p>
                  {delayDays === 0 && (
                    <p className="text-xs text-muted-foreground mt-0.5">
                      In {Math.max(0, differenceInDays(nextPeriod, today))} days
                    </p>
                  )}
                  {delayDays > 0 && (
                    <p
                      className="text-xs font-medium mt-0.5"
                      style={{ color: "#e11d48" }}
                    >
                      {delayDays} day{delayDays !== 1 ? "s" : ""} delayed — this
                      is normal and can have many causes
                    </p>
                  )}
                </>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Log your first cycle to see predictions
                </p>
              )}
            </div>
          </div>
        )}

        {/* Personal Baseline Insight */}
        {comparisonInsight && (
          <div
            className="bg-card rounded-2xl card-elevated p-4 flex items-start gap-3"
            data-ocid="baseline-insight"
          >
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: "rgba(196,181,253,0.22)" }}
            >
              <Info className="w-5 h-5" style={{ color: "#7c3aed" }} />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-0.5">
                Your Baseline
              </p>
              <p className="text-sm text-foreground leading-snug">
                {comparisonInsight}
              </p>
            </div>
          </div>
        )}

        {/* Recent cycle history */}
        {cycles.length > 0 && (
          <div data-ocid="cycle-history">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2 px-1">
              Recent Cycles
            </h3>
            <div className="flex flex-col gap-2">
              {[...cycles]
                .sort(
                  (a, b) =>
                    new Date(b.startDate).getTime() -
                    new Date(a.startDate).getTime(),
                )
                .slice(0, 4)
                .map((c) => (
                  <div
                    key={c.id}
                    className="bg-card rounded-2xl border border-border/40 p-3 flex items-center justify-between card-elevated"
                    data-ocid={`cycle-entry-${c.id}`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="w-2 h-6 rounded-full flex-shrink-0"
                        style={{ background: "rgba(225,29,72,0.5)" }}
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-sm font-semibold text-foreground">
                          {format(parseISO(c.startDate), "MMM d, yyyy")}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Period: {c.periodDuration}d
                          {c.cycleLength ? ` · Cycle: ${c.cycleLength}d` : ""}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label={`Delete cycle starting ${c.startDate}`}
                      onClick={() => {
                        deleteCycle(c.id);
                        setCycles(getCycles());
                      }}
                      className="p-1.5 rounded-lg hover:bg-destructive/10 transition-smooth"
                      data-ocid={`delete-cycle-${c.id}`}
                    >
                      <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
                    </button>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Monthly Summary link */}
        <button
          type="button"
          onClick={() => navigate({ to: "/summary" })}
          data-ocid="view-monthly-summary"
          className="w-full rounded-2xl bg-card border border-border p-4 flex items-center gap-3 card-elevated transition-smooth hover:scale-[1.01] active:scale-[0.99]"
        >
          <div className="w-9 h-9 rounded-xl bg-[oklch(0.75_0.12_284/0.12)] flex items-center justify-center flex-shrink-0">
            <BarChart2 className="w-5 h-5 text-[oklch(0.5_0.14_284)]" />
          </div>
          <div className="flex-1 text-left min-w-0">
            <p className="text-sm font-semibold text-foreground">
              Monthly Summary
            </p>
            <p className="text-xs text-muted-foreground">
              View cycle patterns, moods &amp; insights
            </p>
          </div>
          <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
        </button>
      </div>

      {/* Modal */}
      {showModal && selectedDate && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center"
          style={{
            background: "rgba(24,8,15,0.35)",
            backdropFilter: "blur(4px)",
          }}
          data-ocid="cycle-modal-overlay"
        >
          {/* Invisible backdrop button for keyboard close */}
          <button
            type="button"
            aria-label="Close dialog"
            className="absolute inset-0 w-full h-full cursor-default"
            onClick={() => setShowModal(false)}
            tabIndex={-1}
          />
          <dialog
            open
            className="bg-card rounded-t-3xl w-full max-w-lg p-6 animate-fade-in-up card-premium relative m-0 border-0"
            data-ocid="cycle-modal"
            aria-label={
              modalMode === "add" ? "Mark cycle start" : "Edit cycle start"
            }
          >
            {/* Modal header */}
            <div className="flex items-start justify-between mb-1">
              <h3 className="text-lg font-bold font-display text-foreground">
                {modalMode === "add" ? "Mark Cycle Start" : "Edit Cycle Start"}
              </h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                aria-label="Close dialog"
                className="p-1 rounded-lg hover:bg-muted transition-smooth text-muted-foreground"
              >
                ✕
              </button>
            </div>

            <p className="text-sm text-muted-foreground mb-5">
              {modalMode === "add" ? (
                <>
                  Set{" "}
                  <strong className="text-foreground">
                    {format(selectedDate, "MMMM d, yyyy")}
                  </strong>{" "}
                  as Day 1 of your period?
                </>
              ) : (
                <>
                  Update cycle starting on{" "}
                  <strong className="text-foreground">
                    {format(selectedDate, "MMMM d, yyyy")}
                  </strong>
                </>
              )}
            </p>

            {/* Period duration picker */}
            <div className="mb-5">
              <p className="text-sm font-semibold text-foreground mb-3">
                How many days does your period usually last?
              </p>
              <div className="grid grid-cols-5 gap-2">
                {[3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setPeriodDuration(n)}
                    data-ocid={`period-duration-${n}`}
                    className={[
                      "py-2.5 rounded-xl text-sm font-semibold transition-smooth active:scale-95",
                      periodDuration !== n
                        ? "bg-muted text-muted-foreground"
                        : "",
                    ].join(" ")}
                    style={
                      periodDuration === n
                        ? {
                            background:
                              "linear-gradient(135deg, #e11d48, #c026d3)",
                            color: "#fff",
                          }
                        : {}
                    }
                    aria-pressed={periodDuration === n}
                    aria-label={`${n} days`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              {modalMode === "edit" && (
                <button
                  type="button"
                  onClick={handleDelete}
                  data-ocid="delete-cycle-modal"
                  className="py-3 px-4 rounded-xl border border-border text-sm font-medium transition-smooth flex items-center gap-1.5"
                  style={{ color: "#e11d48" }}
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="flex-1 py-3 rounded-xl border border-border text-sm font-medium text-muted-foreground hover:bg-muted transition-smooth"
                data-ocid="cancel-cycle-modal"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                data-ocid="confirm-cycle"
                className="flex-1 py-3 rounded-xl text-sm font-semibold text-white transition-smooth active:scale-95"
                style={{
                  background:
                    "linear-gradient(135deg, #e11d48 0%, #c026d3 100%)",
                }}
              >
                {modalMode === "add" ? "Confirm" : "Save Changes"}
              </button>
            </div>
          </dialog>
        </div>
      )}
    </Layout>
  );
}
