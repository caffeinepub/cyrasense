import { useEffect, useState } from "react";
import { Layout } from "../components/Layout";
import { getCurrentPhaseInfo } from "../lib/cycleUtils";
import { getCycles } from "../lib/storage";
import type { CyclePhase } from "../types";

interface SelfCareItem {
  icon: string;
  title: string;
  description: string;
}

interface PhaseRecommendations {
  exercise: SelfCareItem[];
  hygiene: SelfCareItem[];
  tips: SelfCareItem[];
}

const PHASE_DATA: Record<CyclePhase, PhaseRecommendations> = {
  menstrual: {
    exercise: [
      {
        icon: "🚶",
        title: "Gentle Walking",
        description:
          "10–20 minutes of easy walking boosts mood without straining your body.",
      },
      {
        icon: "🧘",
        title: "Child's Pose Stretch",
        description:
          "Child's pose, legs-up-the-wall, and gentle forward folds relieve cramps.",
      },
      {
        icon: "🌊",
        title: "Light Yoga",
        description:
          "Restorative yoga and slow flows support your body during recovery.",
      },
      {
        icon: "🛌",
        title: "Restorative Poses",
        description:
          "Supported bridge and savasana let your body fully rest and restore.",
      },
      {
        icon: "🌬️",
        title: "Slow Deep Breathing",
        description:
          "Box breathing and diaphragmatic breaths calm the nervous system and ease pain.",
      },
    ],
    hygiene: [
      {
        icon: "🌸",
        title: "Change Every 4–6 Hours",
        description:
          "Change pads or tampons every 4–6 hours to prevent odor and irritation.",
      },
      {
        icon: "🌿",
        title: "Use Unscented Products",
        description:
          "Avoid scented pads or wipes — they disrupt your natural pH balance.",
      },
      {
        icon: "🚿",
        title: "Rinse with Warm Water",
        description:
          "Gentle warm water rinse keeps you fresh without disrupting flora.",
      },
    ],
    tips: [
      {
        icon: "🔥",
        title: "Apply Heat Pack",
        description:
          "A heating pad on your lower abdomen significantly reduces cramping.",
      },
      {
        icon: "🥬",
        title: "Eat Iron-Rich Foods",
        description:
          "Spinach, leafy greens, and lentils replenish iron lost during menstruation.",
      },
      {
        icon: "💧",
        title: "Stay Hydrated",
        description:
          "Drink warm water and herbal teas to reduce bloating and cramps.",
      },
      {
        icon: "😴",
        title: "Rest as Needed",
        description:
          "Your body is doing important work. Honor your need for extra rest.",
      },
    ],
  },
  follicular: {
    exercise: [
      {
        icon: "🚶",
        title: "Brisk Walking",
        description:
          "Pick up the pace — your energy is rising and walking supports it beautifully.",
      },
      {
        icon: "🚴",
        title: "Cycling",
        description:
          "Moderate cycling, indoors or outdoors, matches your increasing stamina.",
      },
      {
        icon: "🏃",
        title: "Light Jogging",
        description:
          "Jogging or a slow run gets your endorphins flowing as estrogen climbs.",
      },
      {
        icon: "💃",
        title: "Dance",
        description:
          "A dance class or freeform dancing is perfect for this playful, energetic phase.",
      },
      {
        icon: "🤸",
        title: "Pilates",
        description:
          "Core-focused Pilates builds strength as your energy and mood rise.",
      },
    ],
    hygiene: [
      {
        icon: "🛁",
        title: "Maintain Daily Routine",
        description:
          "Your regular cleansing routine is all you need — consistency is key.",
      },
      {
        icon: "👗",
        title: "Breathable Cotton",
        description:
          "Wear breathable cotton underwear to keep everything fresh and balanced.",
      },
      {
        icon: "🌺",
        title: "pH-Balanced Products",
        description:
          "Use mild, fragrance-free soaps. Avoid douching — it disrupts natural flora.",
      },
    ],
    tips: [
      {
        icon: "🥗",
        title: "Experiment with New Foods",
        description:
          "Load up on leafy greens, berries, and fermented foods for gut health.",
      },
      {
        icon: "🤝",
        title: "Socialize",
        description:
          "You'll naturally feel more outgoing — plan meetups and social activities.",
      },
      {
        icon: "✨",
        title: "Tap into Creative Energy",
        description:
          "This phase supports new ideas and creative thinking. Lean into it.",
      },
      {
        icon: "📝",
        title: "Start New Projects",
        description:
          "Excellent time for planning, learning, and kicking off meaningful work.",
      },
    ],
  },
  ovulation: {
    exercise: [
      {
        icon: "🏋️",
        title: "HIIT",
        description:
          "High-intensity interval training; your body performs at its peak now.",
      },
      {
        icon: "💪",
        title: "Strength Training",
        description:
          "Push heavier weights — your muscles are primed to respond.",
      },
      {
        icon: "🏃",
        title: "Running",
        description:
          "Sprints, long runs, or tempo training all feel great this phase.",
      },
      {
        icon: "🏊",
        title: "Swimming",
        description:
          "Full-body swimming channels your peak endurance and coordination.",
      },
      {
        icon: "🎾",
        title: "High-Energy Sports",
        description:
          "Competitive sports, martial arts, or team activities thrive this phase.",
      },
    ],
    hygiene: [
      {
        icon: "🌊",
        title: "Use Panty Liners if Needed",
        description:
          "Extra clear discharge is normal during ovulation — liners keep you comfortable.",
      },
      {
        icon: "🧴",
        title: "Stay Fresh",
        description:
          "Shower after high-intensity workouts to maintain freshness.",
      },
      {
        icon: "🌿",
        title: "Gentle Products",
        description:
          "Your skin may be more sensitive — use gentle, non-comedogenic products.",
      },
    ],
    tips: [
      {
        icon: "💬",
        title: "Communicate Boldly",
        description:
          "This phase supports confident communication — tackle important conversations.",
      },
      {
        icon: "🎨",
        title: "Work on Creative Projects",
        description:
          "Creativity and expression peak; channel it into art, writing, or planning.",
      },
      {
        icon: "🌸",
        title: "Peak Performance Window",
        description:
          "Schedule your most demanding tasks, presentations, or workouts now.",
      },
      {
        icon: "🗓️",
        title: "Plan Important Conversations",
        description:
          "You're most magnetic and articulate — use this window intentionally.",
      },
    ],
  },
  luteal: {
    exercise: [
      {
        icon: "🧘",
        title: "Yoga",
        description:
          "Restorative yoga, deep stretching, and breathing exercises ease PMS.",
      },
      {
        icon: "🤸",
        title: "Pilates",
        description:
          "Gentle Pilates keeps your body active without overexertion.",
      },
      {
        icon: "🏊",
        title: "Gentle Swimming",
        description:
          "Water provides resistance without stress on joints or ligaments.",
      },
      {
        icon: "🚶",
        title: "Meditative Walks",
        description:
          "30-minute nature walks reduce cortisol and improve mood significantly.",
      },
      {
        icon: "🌬️",
        title: "Stretching",
        description:
          "Full-body stretches ease tension and prepare your body for menstruation.",
      },
    ],
    hygiene: [
      {
        icon: "🌙",
        title: "Increased Discharge is Normal",
        description:
          "Luteal discharge is a healthy sign — wear comfortable, breathable fabrics.",
      },
      {
        icon: "🧸",
        title: "Wear Comfortable Fabrics",
        description:
          "Soft cotton and loose fits reduce physical irritation as your body changes.",
      },
      {
        icon: "🛁",
        title: "Warm Soaks",
        description:
          "Epsom salt baths reduce bloating and deeply relax tense muscles.",
      },
    ],
    tips: [
      {
        icon: "✍️",
        title: "Journal Your Feelings",
        description:
          "Write down emotions — this phase can intensify feelings. Externalizing helps.",
      },
      {
        icon: "🍫",
        title: "Eat Magnesium-Rich Foods",
        description:
          "Dark chocolate, nuts, and leafy greens naturally reduce PMS symptoms.",
      },
      {
        icon: "☕",
        title: "Reduce Caffeine",
        description:
          "Cut back on coffee and alcohol — both worsen mood swings and bloating.",
      },
      {
        icon: "😴",
        title: "Prioritize Sleep",
        description:
          "Your body craves more rest. Consistent sleep schedules ease PMS.",
      },
    ],
  },
};

const PHASE_LABELS: Record<CyclePhase, string> = {
  menstrual: "Menstrual",
  follicular: "Follicular",
  ovulation: "Ovulation",
  luteal: "Luteal",
};

const PHASE_EMOJIS: Record<CyclePhase, string> = {
  menstrual: "🌧️",
  follicular: "🌱",
  ovulation: "🌸",
  luteal: "🍂",
};

const PHASE_DESCRIPTIONS: Record<CyclePhase, string> = {
  menstrual:
    "Prioritize rest, warmth, and gentle nourishment. Your body is working hard.",
  follicular:
    "Energy is rising. Embrace creativity, new beginnings, and social connection.",
  ovulation:
    "Peak vitality and confidence. Channel it into your boldest goals.",
  luteal: "A time for reflection, comfort, and preparing gently for renewal.",
};

// Phase-specific active tab colors using inline styles (OKLCH values)
const PHASE_COLORS: Record<
  CyclePhase,
  {
    bg: string;
    text: string;
    border: string;
    headerBg: string;
    sectionBg: string;
  }
> = {
  menstrual: {
    bg: "oklch(0.55 0.22 25)",
    text: "oklch(0.99 0 0)",
    border: "oklch(0.55 0.22 25 / 0.4)",
    headerBg:
      "linear-gradient(135deg, oklch(0.96 0.04 25), oklch(0.93 0.06 12))",
    sectionBg: "oklch(0.55 0.22 25 / 0.07)",
  },
  follicular: {
    bg: "oklch(0.55 0.17 142)",
    text: "oklch(0.99 0 0)",
    border: "oklch(0.55 0.17 142 / 0.4)",
    headerBg:
      "linear-gradient(135deg, oklch(0.96 0.06 142), oklch(0.93 0.05 150))",
    sectionBg: "oklch(0.55 0.17 142 / 0.07)",
  },
  ovulation: {
    bg: "oklch(0.58 0.18 284)",
    text: "oklch(0.99 0 0)",
    border: "oklch(0.58 0.18 284 / 0.4)",
    headerBg:
      "linear-gradient(135deg, oklch(0.95 0.06 284), oklch(0.93 0.05 295))",
    sectionBg: "oklch(0.58 0.18 284 / 0.07)",
  },
  luteal: {
    bg: "oklch(0.62 0.15 60)",
    text: "oklch(0.99 0 0)",
    border: "oklch(0.62 0.15 60 / 0.4)",
    headerBg:
      "linear-gradient(135deg, oklch(0.96 0.06 60), oklch(0.94 0.05 48))",
    sectionBg: "oklch(0.62 0.15 60 / 0.07)",
  },
};

const SECTION_ICONS: Record<string, string> = {
  exercise: "🏃‍♀️",
  hygiene: "🌿",
  tips: "💡",
};

const SECTION_TITLES: Record<string, string> = {
  exercise: "Exercise & Movement",
  hygiene: "Hygiene & Body Care",
  tips: "Daily Wellness Tips",
};

const ALL_PHASES: CyclePhase[] = [
  "menstrual",
  "follicular",
  "ovulation",
  "luteal",
];

function SelfCareSection({
  sectionKey,
  items,
  phaseColor,
}: {
  sectionKey: string;
  items: SelfCareItem[];
  phaseColor: string;
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <span className="text-base">{SECTION_ICONS[sectionKey]}</span>
        <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide">
          {SECTION_TITLES[sectionKey]}
        </h3>
      </div>
      <div className="flex flex-col gap-2">
        {items.map((item) => (
          <div
            key={item.title}
            className="rounded-2xl p-3.5 flex gap-3 border border-border/60 card-elevated"
            style={{ background: phaseColor }}
          >
            <span className="text-xl shrink-0 mt-0.5">{item.icon}</span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground">
                {item.title}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                {item.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function SelfCarePage() {
  const [activePhase, setActivePhase] = useState<CyclePhase>("follicular");

  useEffect(() => {
    const cycles = getCycles();
    const info = getCurrentPhaseInfo(cycles);
    if (info) setActivePhase(info.phase);
  }, []);

  const data = PHASE_DATA[activePhase];
  const colors = PHASE_COLORS[activePhase];

  return (
    <Layout>
      <div className="flex flex-col gap-5 animate-fade-in-up">
        {/* Page heading */}
        <div className="pt-2">
          <h1 className="text-2xl font-bold text-foreground font-display">
            Self-Care
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Personalized phase-based wellness recommendations
          </p>
        </div>

        {/* Phase tabs */}
        <div
          className="grid grid-cols-2 gap-2"
          role="tablist"
          aria-label="Cycle phases"
        >
          {ALL_PHASES.map((phase) => {
            const isActive = activePhase === phase;
            return (
              <button
                key={phase}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActivePhase(phase)}
                data-ocid={`phase-tab-${phase}`}
                className={`py-3 px-3 rounded-xl text-xs font-semibold transition-smooth flex items-center gap-2 border ${!isActive ? "bg-card text-muted-foreground border-border" : ""}`}
                style={
                  isActive
                    ? {
                        background: PHASE_COLORS[phase].bg,
                        color: PHASE_COLORS[phase].text,
                        borderColor: PHASE_COLORS[phase].bg,
                        boxShadow: `0 4px 12px ${PHASE_COLORS[phase].bg.replace("oklch(", "oklch(").replace(")", " / 0.35)")}`,
                      }
                    : undefined
                }
              >
                <span className="text-base">{PHASE_EMOJIS[phase]}</span>
                <span>{PHASE_LABELS[phase]}</span>
              </button>
            );
          })}
        </div>

        {/* Phase hero header */}
        <div
          className="rounded-3xl p-5 border border-border/40"
          style={{ background: colors.headerBg }}
          data-ocid="phase-header"
        >
          <div className="flex items-start gap-3">
            <span className="text-3xl">{PHASE_EMOJIS[activePhase]}</span>
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground mb-0.5">
                Self-Care for Your
              </p>
              <h2 className="text-xl font-bold text-foreground font-display leading-tight">
                {PHASE_LABELS[activePhase]} Phase
              </h2>
              <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
                {PHASE_DESCRIPTIONS[activePhase]}
              </p>
            </div>
          </div>
        </div>

        {/* Three sections */}
        <SelfCareSection
          sectionKey="exercise"
          items={data.exercise}
          phaseColor={colors.sectionBg}
        />
        <SelfCareSection
          sectionKey="hygiene"
          items={data.hygiene}
          phaseColor={colors.sectionBg}
        />
        <SelfCareSection
          sectionKey="tips"
          items={data.tips}
          phaseColor={colors.sectionBg}
        />

        {/* Empathy footer note */}
        <div className="rounded-2xl p-4 bg-muted/40 border border-border/40 text-center">
          <p className="text-xs text-muted-foreground leading-relaxed">
            These recommendations support your well-being based on your cycle
            phase. Always listen to your body — it knows best. 💕
          </p>
        </div>
      </div>
    </Layout>
  );
}
