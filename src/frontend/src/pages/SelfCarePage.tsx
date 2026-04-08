import { useEffect, useState } from "react";
import { Layout } from "../components/Layout";
import { getCurrentPhaseInfo } from "../lib/cycleUtils";
import { getCycles } from "../lib/storage";
import type { CyclePhase } from "../types";

// ─── Types ───────────────────────────────────────────────────────────────────

type CategoryKey =
  | "videos"
  | "nutrition"
  | "hygiene"
  | "mental"
  | "sleep"
  | "skincare";

interface VideoItem {
  title: string;
  embedUrl: string;
  description: string;
  duration: string;
}

interface NutritionItem {
  emoji: string;
  name: string;
  why: string;
  type: "eat" | "avoid";
}

interface ChecklistItem {
  icon: string;
  title: string;
  detail: string;
}

interface TipItem {
  emoji: string;
  title: string;
  body: string;
}

interface SkincareStep {
  step: number;
  emoji: string;
  product: string;
  note: string;
}

interface PhaseData {
  videos: VideoItem[];
  nutrition: NutritionItem[];
  hygiene: ChecklistItem[];
  mental: TipItem[];
  sleep: TipItem[];
  skincare: SkincareStep[];
}

// ─── Data ────────────────────────────────────────────────────────────────────

const PHASE_DATA: Record<CyclePhase, PhaseData> = {
  menstrual: {
    videos: [
      {
        title: "Gentle Yoga for Period Pain",
        embedUrl:
          "https://www.youtube.com/embed/ZSuqBjPHCVE?rel=0&modestbranding=1",
        description:
          "Yoga with Adriene guides you through calming poses that ease cramps and tension. Perfect for low-energy days.",
        duration: "~20 min",
      },
      {
        title: "Yin Yoga for Menstruation",
        embedUrl:
          "https://www.youtube.com/embed/8jNSSeIFIAE?rel=0&modestbranding=1",
        description:
          "Long-held passive poses targeting the hips and lower back to relieve menstrual discomfort.",
        duration: "~30 min",
      },
      {
        title: "Period Stretches for Cramp Relief",
        embedUrl:
          "https://www.youtube.com/embed/nt_R8EcS-5E?rel=0&modestbranding=1",
        description:
          "Simple stretches you can do in bed or on the floor to ease lower abdominal cramps instantly.",
        duration: "~15 min",
      },
    ],
    nutrition: [
      {
        emoji: "🥬",
        name: "Spinach & Leafy Greens",
        why: "Iron-rich — replenishes what you lose during menstruation",
        type: "eat",
      },
      {
        emoji: "🍫",
        name: "Dark Chocolate (70%+)",
        why: "Magnesium reduces cramps and boosts mood naturally",
        type: "eat",
      },
      {
        emoji: "🫚",
        name: "Turmeric & Ginger",
        why: "Powerful anti-inflammatory that calms prostaglandins causing cramps",
        type: "eat",
      },
      {
        emoji: "🍜",
        name: "Warm Soups & Broths",
        why: "Easy to digest and provide hydration + minerals",
        type: "eat",
      },
      {
        emoji: "🫘",
        name: "Lentils & Legumes",
        why: "Plant-based iron with fiber for digestive comfort",
        type: "eat",
      },
      {
        emoji: "☕",
        name: "Caffeine & Alcohol",
        why: "Worsen cramps, cause bloating and worsen mood swings",
        type: "avoid",
      },
    ],
    hygiene: [
      {
        icon: "🔄",
        title: "Change Every 4–6 Hours",
        detail:
          "Even on light days — prevents bacterial buildup and odor regardless of flow level.",
      },
      {
        icon: "🌿",
        title: "Fragrance-Free Products Only",
        detail:
          "Scented pads, sprays, and wipes disrupt your natural pH. Stick to unscented options.",
      },
      {
        icon: "🚿",
        title: "Rinse with Warm Water",
        detail:
          "Gentle warm water is the best cleanser during menstruation. No harsh soaps internally.",
      },
      {
        icon: "👗",
        title: "Cotton Underwear",
        detail:
          "Breathable cotton reduces moisture buildup and irritation during your period.",
      },
    ],
    mental: [
      {
        emoji: "🛌",
        title: "Permission to Rest",
        body: "Your body is doing extraordinary work. Slowing down is not laziness — it's intelligence.",
      },
      {
        emoji: "✍️",
        title: "Gentle Journaling",
        body: "Write what you're feeling without judgment. This phase often brings emotional clarity worth capturing.",
      },
      {
        emoji: "🎵",
        title: "Soothing Music + Heat",
        body: "A heating pad with calming music is a powerful combo for both physical and emotional tension.",
      },
      {
        emoji: "🚫",
        title: "Zero Guilt Rule",
        body: "Cancel plans if needed. Your energy is precious. Protecting it during menstruation is self-respect.",
      },
    ],
    sleep: [
      {
        emoji: "⏰",
        title: "Aim for 8–9 Hours",
        body: "Your body recovers and repairs during menstruation. Extra sleep is genuinely needed.",
      },
      {
        emoji: "🔥",
        title: "Heating Pad Before Bed",
        body: "Apply gentle heat to your abdomen for 15 minutes before sleeping to reduce cramping.",
      },
      {
        emoji: "🌿",
        title: "Chamomile Tea Ritual",
        body: "A warm cup of chamomile 30 min before bed relaxes muscles and promotes deeper sleep.",
      },
      {
        emoji: "🤸",
        title: "Fetal Position",
        body: "Lying on your side in fetal position reduces pressure on abdominal muscles and eases cramps.",
      },
    ],
    skincare: [
      {
        step: 1,
        emoji: "🧼",
        product: "Gentle Milk Cleanser",
        note: "Your skin is more sensitive now — no foaming or exfoliating cleansers.",
      },
      {
        step: 2,
        emoji: "💧",
        product: "Hydrating Toner",
        note: "Alcohol-free toner to restore balance without stripping moisture.",
      },
      {
        step: 3,
        emoji: "🌸",
        product: "Soothing Serum (Centella/Aloe)",
        note: "Calm inflammation and redness — skip retinol and acids this week.",
      },
      {
        step: 4,
        emoji: "🧴",
        product: "Rich Moisturizer",
        note: "Generous hydration — your skin barrier needs extra support right now.",
      },
    ],
  },
  follicular: {
    videos: [
      {
        title: "Full Body Cardio Workout",
        embedUrl:
          "https://www.youtube.com/embed/ml6cT4AZdqI?rel=0&modestbranding=1",
        description:
          "A beginner-friendly cardio session that channels your rising energy into an effective full-body burn.",
        duration: "~25 min",
      },
      {
        title: "HIIT for Beginners – Energy Boost",
        embedUrl:
          "https://www.youtube.com/embed/ml6cT4AZdqI?rel=0&modestbranding=1",
        description:
          "POPSUGAR Fitness beginner HIIT that matches your growing stamina as estrogen climbs.",
        duration: "~30 min",
      },
      {
        title: "Strength Training for Women",
        embedUrl:
          "https://www.youtube.com/embed/UItWltVZZmE?rel=0&modestbranding=1",
        description:
          "Build lean muscle during your strongest recovery phase — muscles respond best to training now.",
        duration: "~35 min",
      },
    ],
    nutrition: [
      {
        emoji: "🥚",
        name: "Eggs & Greek Yogurt",
        why: "Light proteins fuel muscle building as your energy naturally rises",
        type: "eat",
      },
      {
        emoji: "🥗",
        name: "Leafy Greens & Sprouts",
        why: "Folate and B-vitamins support estrogen metabolism and cell renewal",
        type: "eat",
      },
      {
        emoji: "🫙",
        name: "Fermented Foods (Kefir, Kimchi)",
        why: "Probiotics support gut health and improve estrogen balance",
        type: "eat",
      },
      {
        emoji: "🍊",
        name: "Citrus Fruits",
        why: "Vitamin C boosts iron absorption and collagen production",
        type: "eat",
      },
      {
        emoji: "💧",
        name: "Hydration — 2L+ Daily",
        why: "Supports rising energy levels and flushes out menstrual byproducts",
        type: "eat",
      },
      {
        emoji: "🍟",
        name: "Processed & Fried Foods",
        why: "Inflammatory oils disrupt estrogen balance during this key phase",
        type: "avoid",
      },
    ],
    hygiene: [
      {
        icon: "🛁",
        title: "Consistent Cleansing Routine",
        detail:
          "Your regular routine is all you need — morning and evening face + body wash.",
      },
      {
        icon: "🌺",
        title: "pH-Balanced Feminine Wash",
        detail:
          "A light, fragrance-free intimate wash keeps flora balanced as discharge normalizes.",
      },
      {
        icon: "🏃‍♀️",
        title: "Post-Workout Freshness",
        detail:
          "Shower within 30 minutes of working out to prevent bacterial growth in warm, sweaty clothes.",
      },
      {
        icon: "👗",
        title: "Breathable Workout Gear",
        detail:
          "Moisture-wicking fabrics during your more active follicular workouts keep you comfortable.",
      },
    ],
    mental: [
      {
        emoji: "🎯",
        title: "Set Bold New Goals",
        body: "Your mental clarity is sharpest now. Write down what you want to achieve this cycle.",
      },
      {
        emoji: "🆕",
        title: "Try Something New",
        body: "Take a class, explore a new hobby, or reach out to someone new — you'll feel naturally receptive.",
      },
      {
        emoji: "👯",
        title: "Social Activities",
        body: "Your social battery is recharging. Plan outings, lunches, or meaningful catch-ups.",
      },
      {
        emoji: "🎨",
        title: "Creative Projects",
        body: "Estrogen stimulates dopamine. Lean into creative work — painting, writing, designing.",
      },
    ],
    sleep: [
      {
        emoji: "⏰",
        title: "7–8 Hours Is Ideal",
        body: "No need for extra sleep — your body is in a more energetic, recovery-complete phase.",
      },
      {
        emoji: "🌅",
        title: "Consistent Wake Time",
        body: "A fixed wake time resets your circadian rhythm and amplifies natural follicular energy.",
      },
      {
        emoji: "☀️",
        title: "Morning Sunlight",
        body: "10 minutes of morning sun boosts serotonin and reinforces healthy sleep-wake cycles.",
      },
      {
        emoji: "📵",
        title: "Limit Late-Night Screens",
        body: "Even with rising energy, screens before bed reduce melatonin and sleep quality.",
      },
    ],
    skincare: [
      {
        step: 1,
        emoji: "🧼",
        product: "Gentle Foaming Cleanser",
        note: "Your skin tolerates active ingredients better now. Start with a good clean base.",
      },
      {
        step: 2,
        emoji: "🍊",
        product: "Vitamin C Serum",
        note: "Best phase to introduce Vitamin C — brightens and protects as skin renews.",
      },
      {
        step: 3,
        emoji: "🔬",
        product: "Retinol or AHA (Start Low)",
        note: "Skin is more resilient now — introduce retinoids or acids with caution.",
      },
      {
        step: 4,
        emoji: "☀️",
        product: "Light SPF Moisturizer",
        note: "Daily SPF 30+ is non-negotiable as actives increase photosensitivity.",
      },
    ],
  },
  ovulation: {
    videos: [
      {
        title: "High Intensity HIIT Workout",
        embedUrl:
          "https://www.youtube.com/embed/mmq5zZfmIws?rel=0&modestbranding=1",
        description:
          "Push your peak performance with this high-intensity session — your body handles stress best now.",
        duration: "~25 min",
      },
      {
        title: "Dance Cardio Full Body",
        embedUrl:
          "https://www.youtube.com/embed/gjeGF2bSQHE?rel=0&modestbranding=1",
        description:
          "Channel your peak confidence into a fun, expressive dance cardio routine that burns calories with joy.",
        duration: "~30 min",
      },
      {
        title: "Power Yoga Flow",
        embedUrl:
          "https://www.youtube.com/embed/9kOCY0KNByw?rel=0&modestbranding=1",
        description:
          "A powerful vinyasa flow that builds strength and flexibility during your most energized phase.",
        duration: "~40 min",
      },
    ],
    nutrition: [
      {
        emoji: "🫘",
        name: "Fiber-Rich Foods",
        why: "Supports estrogen clearance and keeps digestion optimal at peak hormone levels",
        type: "eat",
      },
      {
        emoji: "🎃",
        name: "Pumpkin Seeds (Zinc)",
        why: "Zinc supports ovulation and reproductive hormone balance",
        type: "eat",
      },
      {
        emoji: "🫐",
        name: "Berries (Antioxidants)",
        why: "Protect eggs from oxidative stress during the ovulation window",
        type: "eat",
      },
      {
        emoji: "🌱",
        name: "Flaxseeds",
        why: "Lignans help modulate estrogen — especially important at ovulation peak",
        type: "eat",
      },
      {
        emoji: "🥑",
        name: "Avocado & Healthy Fats",
        why: "Supports hormone production and anti-inflammatory pathways",
        type: "eat",
      },
      {
        emoji: "🍔",
        name: "Processed & Fast Foods",
        why: "Trans fats disrupt ovulatory function and spike inflammation",
        type: "avoid",
      },
    ],
    hygiene: [
      {
        icon: "👙",
        title: "Fresh Cotton Underwear Daily",
        detail:
          "Ovulation discharge is at its peak — daily changes keep you comfortable and fresh.",
      },
      {
        icon: "🩹",
        title: "Light Panty Liner if Needed",
        detail:
          "A thin, breathable liner manages extra discharge without disrupting natural microbiome.",
      },
      {
        icon: "🌬️",
        title: "Breathable Fabrics",
        detail:
          "Loose, natural fibers reduce heat and moisture buildup around sensitive areas.",
      },
      {
        icon: "🚿",
        title: "Post-Workout Shower",
        detail:
          "You're working out harder now — shower promptly after intense sessions.",
      },
    ],
    mental: [
      {
        emoji: "💬",
        title: "Communicate Boldly",
        body: "Oxytocin and estrogen peak now — tackle difficult conversations, negotiations, and pitches.",
      },
      {
        emoji: "🎤",
        title: "Presentations & Interviews",
        body: "Schedule your most important professional moments during this window. You're at your most magnetic.",
      },
      {
        emoji: "🌟",
        title: "Bold Decisions",
        body: "Confidence is highest. Don't second-guess yourself — trust your instincts now.",
      },
      {
        emoji: "🎉",
        title: "High-Energy Socializing",
        body: "Attend events, host gatherings, and deepen connections. You're naturally charming this phase.",
      },
    ],
    sleep: [
      {
        emoji: "⏰",
        title: "7–8 Hours is Sufficient",
        body: "Your recovery efficiency peaks now — you likely feel well-rested with less sleep.",
      },
      {
        emoji: "🏃‍♀️",
        title: "Active Days = Better Sleep",
        body: "High-intensity workouts during the day dramatically improve sleep depth at night.",
      },
      {
        emoji: "🌙",
        title: "Consistent Bedtime",
        body: "Lock in your bedtime even as energy peaks — prevention of hormonal disruption.",
      },
      {
        emoji: "🌡️",
        title: "Cool Bedroom Temperature",
        body: "Your basal body temperature is elevated — keep the room cool (18–20°C) for best sleep.",
      },
    ],
    skincare: [
      {
        step: 1,
        emoji: "🧼",
        product: "Gentle Cleanser",
        note: "Your skin is practically glowing — a simple cleanser is all you need.",
      },
      {
        step: 2,
        emoji: "✨",
        product: "Glow-Enhancing Serum",
        note: "Niacinamide or hyaluronic acid amplifies your natural ovulation glow.",
      },
      {
        step: 3,
        emoji: "☀️",
        product: "SPF 50 Sunscreen (Essential!)",
        note: "Non-negotiable. Estrogen increases UV sensitivity — protect your skin always.",
      },
      {
        step: 4,
        emoji: "💧",
        product: "Light Hydrating Moisturizer",
        note: "Keep it minimal — your skin is naturally radiant this week.",
      },
    ],
  },
  luteal: {
    videos: [
      {
        title: "Restorative Yoga for PMS",
        embedUrl:
          "https://www.youtube.com/embed/v7AYKMP6rOE?rel=0&modestbranding=1",
        description:
          "A gentle, supported yoga practice specifically for PMS symptoms — reduces anxiety, bloating, and irritability.",
        duration: "~25 min",
      },
      {
        title: "Gentle Pilates Flow",
        embedUrl:
          "https://www.youtube.com/embed/g_tea8ZNk5A?rel=0&modestbranding=1",
        description:
          "Core and glute-focused Pilates that keeps you active without overtaxing a body preparing for menstruation.",
        duration: "~30 min",
      },
      {
        title: "Relaxing Stretching Routine",
        embedUrl:
          "https://www.youtube.com/embed/qULTwquOuT4?rel=0&modestbranding=1",
        description:
          "Full-body stretches targeting the hips, back, and shoulders — classic tension spots during the luteal phase.",
        duration: "~20 min",
      },
    ],
    nutrition: [
      {
        emoji: "🍫",
        name: "Dark Chocolate & Avocado",
        why: "Magnesium reduces PMS symptoms, cramping, and mood fluctuations",
        type: "eat",
      },
      {
        emoji: "🍌",
        name: "Bananas & Chickpeas",
        why: "Vitamin B6 supports serotonin production and reduces bloating",
        type: "eat",
      },
      {
        emoji: "🥛",
        name: "Calcium-Rich Dairy",
        why: "Calcium reduces PMS mood symptoms by up to 50% (clinical studies support this)",
        type: "eat",
      },
      {
        emoji: "🌾",
        name: "Complex Carbohydrates",
        why: "Slow-release carbs stabilize blood sugar — key for managing luteal mood swings",
        type: "eat",
      },
      {
        emoji: "🥜",
        name: "Nuts & Seeds",
        why: "Healthy fats support progesterone production during the luteal dominance phase",
        type: "eat",
      },
      {
        emoji: "🧂",
        name: "Salty & Sugary Snacks",
        why: "Dramatically worsen bloating and intensify mood crashes in the luteal phase",
        type: "avoid",
      },
    ],
    hygiene: [
      {
        icon: "🌿",
        title: "Mild Intimate Wash",
        detail:
          "Progesterone-dominant phase can alter discharge consistency — use a gentle, pH-balanced wash.",
      },
      {
        icon: "💦",
        title: "Extra Skin Hydration",
        detail:
          "Skin tends to get drier as progesterone rises. Apply body lotion after every shower.",
      },
      {
        icon: "🛁",
        title: "Epsom Salt Bath",
        detail:
          "Magnesium absorbed through the skin reduces pre-menstrual muscle tension and cramps.",
      },
      {
        icon: "👘",
        title: "Loose, Comfortable Clothing",
        detail:
          "Soft fabrics without tight waistbands ease bloating discomfort throughout the day.",
      },
    ],
    mental: [
      {
        emoji: "🏠",
        title: "Nesting & Quiet Time",
        body: "Honor the natural inward pull. Cozy spaces, candles, and comfort activities are genuinely supportive.",
      },
      {
        emoji: "📉",
        title: "Limit Social Commitments",
        body: "Saying no is healthy this phase. Reserve energy for what matters — no explanation needed.",
      },
      {
        emoji: "💕",
        title: "Self-Compassion Practice",
        body: "Irritability and sensitivity are biological — not personal flaws. Treat yourself as you'd treat a dear friend.",
      },
      {
        emoji: "📔",
        title: "Mood Journaling",
        body: "Track what triggers your PMS — patterns often reveal manageable lifestyle adjustments.",
      },
    ],
    sleep: [
      {
        emoji: "⏰",
        title: "Aim for 8–9 Hours",
        body: "Progesterone is a natural sleep promoter, but PMS can disrupt sleep quality. Prioritize quantity.",
      },
      {
        emoji: "📱",
        title: "No Screens 1hr Before Bed",
        body: "Blue light suppresses melatonin — especially disruptive when hormones already affect sleep.",
      },
      {
        emoji: "🧴",
        title: "Magnesium Supplement",
        body: "A magnesium glycinate supplement before bed significantly improves sleep quality during PMS.",
      },
      {
        emoji: "❄️",
        title: "Cooler Room Temperature",
        body: "Your body temperature is slightly elevated pre-menstrually. A cool room (18°C) aids sleep onset.",
      },
    ],
    skincare: [
      {
        step: 1,
        emoji: "🧼",
        product: "Gentle Hydrating Cleanser",
        note: "Hormonal acne can spike now. Avoid harsh stripping cleansers that trigger more oil production.",
      },
      {
        step: 2,
        emoji: "🌿",
        product: "Niacinamide Toner",
        note: "Niacinamide reduces pore appearance and calms the sebum overproduction of luteal phase.",
      },
      {
        step: 3,
        emoji: "🎭",
        product: "Calming Face Mask (2x/week)",
        note: "Clay or centella masks tackle congestion and redness — ideal for luteal breakout prevention.",
      },
      {
        step: 4,
        emoji: "🧴",
        product: "Rich Moisturizer + Spot Treatment",
        note: "Generous moisture barrier prevents dryness while targeted benzoyl peroxide treats active spots gently.",
      },
    ],
  },
};

// ─── Constants ────────────────────────────────────────────────────────────────

const ALL_PHASES: CyclePhase[] = [
  "menstrual",
  "follicular",
  "ovulation",
  "luteal",
];

const PHASE_META: Record<
  CyclePhase,
  {
    label: string;
    emoji: string;
    tagline: string;
    gradient: string;
    pill: string;
  }
> = {
  menstrual: {
    label: "Menstrual",
    emoji: "🌹",
    tagline: "Rest, warmth, and deep nourishment",
    gradient:
      "linear-gradient(135deg, oklch(0.97 0.04 12) 0%, oklch(0.94 0.07 5) 100%)",
    pill: "oklch(0.55 0.22 25)",
  },
  follicular: {
    label: "Follicular",
    emoji: "🌸",
    tagline: "Rising energy, new beginnings",
    gradient:
      "linear-gradient(135deg, oklch(0.96 0.05 142) 0%, oklch(0.93 0.07 150) 100%)",
    pill: "oklch(0.52 0.17 142)",
  },
  ovulation: {
    label: "Ovulation",
    emoji: "💫",
    tagline: "Peak vitality and confidence",
    gradient:
      "linear-gradient(135deg, oklch(0.94 0.07 280) 0%, oklch(0.91 0.09 295) 100%)",
    pill: "oklch(0.55 0.18 284)",
  },
  luteal: {
    label: "Luteal",
    emoji: "🍂",
    tagline: "Reflection, comfort, and renewal",
    gradient:
      "linear-gradient(135deg, oklch(0.96 0.07 60) 0%, oklch(0.94 0.08 48) 100%)",
    pill: "oklch(0.56 0.15 60)",
  },
};

const CATEGORIES: { key: CategoryKey; emoji: string; label: string }[] = [
  { key: "videos", emoji: "▶️", label: "Exercise Videos" },
  { key: "nutrition", emoji: "🥗", label: "Nutrition" },
  { key: "hygiene", emoji: "🌿", label: "Hygiene" },
  { key: "mental", emoji: "🧠", label: "Mental" },
  { key: "sleep", emoji: "🌙", label: "Sleep" },
  { key: "skincare", emoji: "✨", label: "Skincare" },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function VideoCard({
  video,
  phaseColor,
}: { video: VideoItem; phaseColor: string }) {
  return (
    <div
      className="rounded-2xl overflow-hidden border border-border/50 card-elevated bg-card"
      data-ocid="video-card"
    >
      <div
        className="relative w-full overflow-hidden rounded-t-2xl"
        style={{ aspectRatio: "16/9" }}
      >
        <iframe
          src={video.embedUrl}
          title={video.title}
          width="100%"
          height="100%"
          className="absolute inset-0 w-full h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
          style={{ border: "none" }}
        />
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h4 className="text-sm font-semibold text-foreground leading-snug">
            {video.title}
          </h4>
          <span
            className="shrink-0 text-xs font-medium px-2 py-0.5 rounded-full text-white"
            style={{ background: phaseColor }}
          >
            {video.duration}
          </span>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">
          {video.description}
        </p>
      </div>
    </div>
  );
}

function NutritionCard({ item }: { item: NutritionItem }) {
  const isAvoid = item.type === "avoid";
  return (
    <div
      className={`rounded-2xl p-4 flex gap-3 border card-elevated ${
        isAvoid
          ? "bg-destructive/5 border-destructive/20"
          : "bg-card border-border/50"
      }`}
    >
      <span className="text-2xl shrink-0">{item.emoji}</span>
      <div className="min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <p className="text-sm font-semibold text-foreground">{item.name}</p>
          <span
            className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${
              isAvoid
                ? "bg-destructive/15 text-destructive"
                : "bg-primary/15 text-primary"
            }`}
          >
            {isAvoid ? "Avoid" : "Eat"}
          </span>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">
          {item.why}
        </p>
      </div>
    </div>
  );
}

function HygieneCard({ item }: { item: ChecklistItem }) {
  return (
    <div className="rounded-2xl p-4 flex gap-3 bg-card border border-border/50 card-elevated">
      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
        <span className="text-base">{item.icon}</span>
      </div>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-foreground mb-0.5">
          {item.title}
        </p>
        <p className="text-xs text-muted-foreground leading-relaxed">
          {item.detail}
        </p>
      </div>
      <div className="shrink-0 ml-auto">
        <div className="w-5 h-5 rounded-full border-2 border-primary/40 bg-primary/10 flex items-center justify-center">
          <svg
            className="w-3 h-3 text-primary"
            fill="currentColor"
            viewBox="0 0 12 12"
            aria-label="Checked"
            role="img"
          >
            <path
              d="M10 3L5 8.5 2 5.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}

function TipCard({ item }: { item: TipItem }) {
  return (
    <div className="rounded-2xl p-4 bg-card border border-border/50 card-elevated">
      <div className="flex items-center gap-2 mb-1.5">
        <span className="text-2xl">{item.emoji}</span>
        <p className="text-sm font-semibold text-foreground">{item.title}</p>
      </div>
      <p className="text-xs text-muted-foreground leading-relaxed pl-9">
        {item.body}
      </p>
    </div>
  );
}

function SkincareStepCard({ step }: { step: SkincareStep }) {
  return (
    <div className="rounded-2xl p-4 bg-card border border-border/50 card-elevated flex gap-3">
      <div
        className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-white text-xs font-bold"
        style={{ background: "oklch(0.72 0.18 0)" }}
      >
        {step.step}
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-1.5 mb-0.5">
          <span className="text-base">{step.emoji}</span>
          <p className="text-sm font-semibold text-foreground">
            {step.product}
          </p>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">
          {step.note}
        </p>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function SelfCarePage() {
  const [activePhase, setActivePhase] = useState<CyclePhase>("follicular");
  const [activeCategory, setActiveCategory] = useState<CategoryKey>("videos");

  useEffect(() => {
    const cycles = getCycles();
    const info = getCurrentPhaseInfo(cycles);
    if (info) setActivePhase(info.phase);
  }, []);

  const phaseData = PHASE_DATA[activePhase];
  const phaseMeta = PHASE_META[activePhase];

  return (
    <Layout>
      <div className="flex flex-col gap-5 animate-fade-in-up">
        {/* Page heading */}
        <div className="pt-2">
          <h1 className="text-2xl font-bold text-foreground font-display">
            Self-Care Hub
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Your phase-personalized wellness guide
          </p>
        </div>

        {/* Phase selector pills */}
        <div
          className="grid grid-cols-2 gap-2"
          role="tablist"
          aria-label="Select cycle phase"
        >
          {ALL_PHASES.map((phase) => {
            const meta = PHASE_META[phase];
            const isActive = activePhase === phase;
            return (
              <button
                key={phase}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setActivePhase(phase);
                  setActiveCategory("videos");
                }}
                data-ocid={`phase-tab-${phase}`}
                className={`py-3 px-3 rounded-xl text-xs font-semibold transition-smooth flex items-center gap-2 border ${
                  isActive
                    ? "text-white shadow-md"
                    : "bg-card text-muted-foreground border-border hover:border-primary/30 hover:bg-primary/5"
                }`}
                style={
                  isActive
                    ? {
                        background: meta.pill,
                        borderColor: meta.pill,
                      }
                    : undefined
                }
              >
                <span className="text-base">{meta.emoji}</span>
                <span>{meta.label}</span>
              </button>
            );
          })}
        </div>

        {/* Phase hero banner */}
        <div
          className="rounded-3xl p-5 border border-border/40"
          style={{ background: phaseMeta.gradient }}
          data-ocid="phase-banner"
        >
          <div className="flex items-start gap-3">
            <span className="text-4xl">{phaseMeta.emoji}</span>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-0.5">
                Currently in your
              </p>
              <h2 className="text-xl font-bold text-foreground font-display">
                {phaseMeta.label} Phase
              </h2>
              <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                {phaseMeta.tagline}
              </p>
              <div className="flex gap-2 mt-3 flex-wrap">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => setActiveCategory(cat.key)}
                    className="text-xs px-2 py-0.5 rounded-full border transition-smooth"
                    style={
                      activeCategory === cat.key
                        ? {
                            background: phaseMeta.pill,
                            borderColor: phaseMeta.pill,
                            color: "white",
                          }
                        : {
                            background: "oklch(1 0 0 / 0.6)",
                            borderColor: "oklch(0 0 0 / 0.15)",
                            color: "oklch(0.3 0.02 20)",
                          }
                    }
                  >
                    {cat.emoji} {cat.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Category tabs (icon row) — sticky on scroll */}
        <div
          className="grid grid-cols-6 gap-1 bg-card rounded-2xl p-1.5 border border-border/50 card-elevated"
          role="tablist"
          aria-label="Self-care categories"
        >
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(cat.key)}
                data-ocid={`category-tab-${cat.key}`}
                className={`flex flex-col items-center gap-0.5 py-2 px-1 rounded-xl text-center transition-smooth ${
                  isActive
                    ? "text-white shadow-sm"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
                style={isActive ? { background: phaseMeta.pill } : undefined}
                title={cat.label}
              >
                <span className="text-base leading-none">{cat.emoji}</span>
                <span className="text-[9px] font-medium leading-tight truncate w-full text-center">
                  {cat.label.split(" ")[0]}
                </span>
              </button>
            );
          })}
        </div>

        {/* ─── Content Panels ─── */}

        {/* Exercise Videos */}
        {activeCategory === "videos" && (
          <div className="flex flex-col gap-4 animate-fade-in">
            <SectionHeader
              emoji="▶️"
              title="Exercise Videos"
              tagline={`Guided workouts for your ${phaseMeta.label.toLowerCase()} phase`}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {phaseData.videos.map((video) => (
                <VideoCard
                  key={video.title}
                  video={video}
                  phaseColor={phaseMeta.pill}
                />
              ))}
            </div>
          </div>
        )}

        {/* Nutrition */}
        {activeCategory === "nutrition" && (
          <div className="flex flex-col gap-4 animate-fade-in">
            <SectionHeader
              emoji="🥗"
              title="Nutrition Guide"
              tagline={`What to eat (and avoid) during your ${phaseMeta.label.toLowerCase()} phase`}
            />
            <div className="grid grid-cols-1 gap-3">
              {phaseData.nutrition.map((item) => (
                <NutritionCard key={item.name} item={item} />
              ))}
            </div>
          </div>
        )}

        {/* Hygiene */}
        {activeCategory === "hygiene" && (
          <div className="flex flex-col gap-4 animate-fade-in">
            <SectionHeader
              emoji="🌿"
              title="Hygiene & Body Care"
              tagline={`Body care essentials for the ${phaseMeta.label.toLowerCase()} phase`}
            />
            <div className="flex flex-col gap-3">
              {phaseData.hygiene.map((item) => (
                <HygieneCard key={item.title} item={item} />
              ))}
            </div>
          </div>
        )}

        {/* Mental Wellness */}
        {activeCategory === "mental" && (
          <div className="flex flex-col gap-4 animate-fade-in">
            <SectionHeader
              emoji="🧠"
              title="Mental Wellness"
              tagline={`Emotional and mental support for the ${phaseMeta.label.toLowerCase()} phase`}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {phaseData.mental.map((item) => (
                <TipCard key={item.title} item={item} />
              ))}
            </div>
          </div>
        )}

        {/* Sleep */}
        {activeCategory === "sleep" && (
          <div className="flex flex-col gap-4 animate-fade-in">
            <SectionHeader
              emoji="🌙"
              title="Sleep Optimization"
              tagline={`Rest and recovery for the ${phaseMeta.label.toLowerCase()} phase`}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {phaseData.sleep.map((item) => (
                <TipCard key={item.title} item={item} />
              ))}
            </div>
          </div>
        )}

        {/* Skincare */}
        {activeCategory === "skincare" && (
          <div className="flex flex-col gap-4 animate-fade-in">
            <SectionHeader
              emoji="✨"
              title="Skincare Routine"
              tagline={`Skin-synced routine for the ${phaseMeta.label.toLowerCase()} phase`}
            />
            <div className="flex flex-col gap-3">
              {phaseData.skincare.map((step) => (
                <SkincareStepCard key={step.step} step={step} />
              ))}
            </div>
          </div>
        )}

        {/* Empathy footer */}
        <div className="rounded-2xl p-4 bg-muted/40 border border-border/40 text-center">
          <p className="text-xs text-muted-foreground leading-relaxed">
            These recommendations are personalized to your cycle phase to
            support your well-being. Always listen to your body — it knows best.
            💕
          </p>
        </div>
      </div>
    </Layout>
  );
}

// ─── Shared micro-component ───────────────────────────────────────────────────

function SectionHeader({
  emoji,
  title,
  tagline,
}: {
  emoji: string;
  title: string;
  tagline: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="text-2xl">{emoji}</span>
      <div>
        <h3 className="text-base font-bold text-foreground font-display">
          {title}
        </h3>
        <p className="text-xs text-muted-foreground mt-0.5">{tagline}</p>
      </div>
    </div>
  );
}
