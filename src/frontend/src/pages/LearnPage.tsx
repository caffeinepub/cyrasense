import { Progress } from "@/components/ui/progress";
import { format } from "date-fns";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { Layout } from "../components/Layout";
import { getQuizProgress, setQuizProgress } from "../lib/storage";
import type { QuizLevel, QuizProgress } from "../types";
import { QUIZ_LEVEL_LABELS } from "../types";

interface Question {
  id: number;
  text: string;
  options: string[];
  correct: number;
  explanation: string;
  topic: string;
}

// Full question bank — 52 questions across 5 topics
const ALL_QUESTIONS: Question[] = [
  // ── Cycle Health ──────────────────────────────────────────────────────────────
  {
    id: 1,
    text: "How many phases does the menstrual cycle have?",
    options: ["2", "3", "4", "5"],
    correct: 2,
    explanation:
      "The four phases are: menstrual, follicular, ovulation, and luteal.",
    topic: "Cycle Health",
  },
  {
    id: 2,
    text: "What is the luteal phase?",
    options: [
      "The phase when menstruation occurs",
      "The phase after ovulation leading up to the next period",
      "The phase when the egg is released",
      "The first week of the cycle",
    ],
    correct: 1,
    explanation:
      "The luteal phase spans from ovulation to the start of the next period, typically 10–16 days, driven by progesterone.",
    topic: "Cycle Health",
  },
  {
    id: 3,
    text: "What is the average length of a menstrual cycle?",
    options: ["21 days", "35 days", "28 days", "14 days"],
    correct: 2,
    explanation:
      "The average cycle is 28 days, but 21–35 days is considered perfectly normal.",
    topic: "Cycle Health",
  },
  {
    id: 4,
    text: "What is considered an irregular cycle?",
    options: [
      "Cycles shorter than 21 or longer than 35 days",
      "Cycles lasting 28 days",
      "Cycles with light flow",
      "Cycles with no cramps",
    ],
    correct: 0,
    explanation:
      "Cycles under 21 days or over 35 days are outside the typical normal range.",
    topic: "Cycle Health",
  },
  {
    id: 5,
    text: "What is PMS?",
    options: [
      "Post Menstrual Syndrome",
      "Premenstrual Syndrome",
      "Periodic Mood Shift",
      "Pre-Menopause Syndrome",
    ],
    correct: 1,
    explanation:
      "PMS (Premenstrual Syndrome) describes physical and emotional symptoms in the days before menstruation.",
    topic: "Cycle Health",
  },
  {
    id: 6,
    text: "What primarily causes PMS symptoms?",
    options: [
      "High estrogen throughout the cycle",
      "Hormonal fluctuations, especially progesterone drop before menstruation",
      "Lack of sleep only",
      "Dehydration",
    ],
    correct: 1,
    explanation:
      "PMS is largely caused by the drop in progesterone and estrogen in the late luteal phase, triggering physical and mood changes.",
    topic: "Cycle Health",
  },
  {
    id: 7,
    text: "What is spotting?",
    options: [
      "Heavy period flow",
      "Light bleeding between periods",
      "Discharge during ovulation",
      "Normal end-of-period flow",
    ],
    correct: 1,
    explanation:
      "Spotting is light bleeding outside your regular period, often around ovulation or implantation.",
    topic: "Cycle Health",
  },
  {
    id: 8,
    text: "What is endometriosis?",
    options: [
      "A type of infection",
      "Tissue similar to the uterine lining growing outside the uterus",
      "Normal shedding during periods",
      "A hormone imbalance",
    ],
    correct: 1,
    explanation:
      "Endometriosis involves uterine-like tissue growing in other locations, causing pain and sometimes fertility challenges.",
    topic: "Cycle Health",
  },
  {
    id: 9,
    text: "How does stress affect the menstrual cycle?",
    options: [
      "No effect",
      "Can cause irregular or delayed periods",
      "Makes periods shorter",
      "Increases fertility",
    ],
    correct: 1,
    explanation:
      "Chronic stress raises cortisol, which disrupts hormonal balance and can delay or skip periods.",
    topic: "Cycle Health",
  },
  {
    id: 10,
    text: "What does PCOS stand for?",
    options: [
      "Polycystic Ovary Syndrome",
      "Post-Cycle Ovulation System",
      "Periodic Cyst Occurrence Syndrome",
      "Pre-Cycle Ovarian Stress",
    ],
    correct: 0,
    explanation:
      "PCOS is a hormonal disorder causing irregular periods and potentially multiple small cysts on the ovaries.",
    topic: "Cycle Health",
  },
  {
    id: 11,
    text: "Which phase of the cycle sees rising estrogen levels?",
    options: [
      "Luteal phase",
      "Menstrual phase",
      "Follicular phase",
      "None — estrogen stays constant",
    ],
    correct: 2,
    explanation:
      "Estrogen rises during the follicular phase, stimulating the egg to mature and thickening the uterine lining.",
    topic: "Cycle Health",
  },
  {
    id: 12,
    text: "What is the follicular phase primarily about?",
    options: [
      "Egg release",
      "Shedding the uterine lining",
      "Maturing an egg in the follicle",
      "Preparing for menstruation",
    ],
    correct: 2,
    explanation:
      "During the follicular phase, FSH stimulates a follicle in the ovary to mature and prepare an egg for release.",
    topic: "Cycle Health",
  },
  // ── Fertility & Ovulation ─────────────────────────────────────────────────────
  {
    id: 13,
    text: "Which hormone peaks just before ovulation?",
    options: [
      "Progesterone",
      "LH (Luteinizing Hormone)",
      "Estrogen only",
      "FSH",
    ],
    correct: 1,
    explanation:
      "LH surges 24–36 hours before ovulation, triggering the release of the egg.",
    topic: "Fertility",
  },
  {
    id: 14,
    text: "When is a person most fertile during a 28-day cycle?",
    options: ["Days 1–5", "Days 10–17", "Days 20–25", "The last 3 days"],
    correct: 1,
    explanation:
      "The fertile window is approximately days 10–17, with peak fertility around day 14 when ovulation typically occurs.",
    topic: "Fertility",
  },
  {
    id: 15,
    text: "How long does a typical ovulation phase last?",
    options: ["12–48 hours", "3–4 days", "1 week", "2 weeks"],
    correct: 0,
    explanation:
      "The released egg is only viable for 12–48 hours, making the ovulation window very short.",
    topic: "Fertility",
  },
  {
    id: 16,
    text: "What does cervical mucus look like at peak fertility?",
    options: [
      "Thick and white",
      "Clear and stretchy like egg whites",
      "Yellow and clumpy",
      "Non-existent",
    ],
    correct: 1,
    explanation:
      "Egg-white cervical mucus (EWCM) indicates peak fertility around ovulation — it helps sperm travel more easily.",
    topic: "Fertility",
  },
  {
    id: 17,
    text: "How many eggs does a person with ovaries typically release per cycle?",
    options: ["2–3", "1 (usually)", "5–10", "None"],
    correct: 1,
    explanation:
      "Typically one egg is released per cycle. Occasionally two can be released, which can result in fraternal twins.",
    topic: "Fertility",
  },
  {
    id: 18,
    text: "What temperature change signals ovulation has occurred?",
    options: [
      "Body temperature drops",
      "No change",
      "Basal body temperature slightly rises by 0.2–0.5°C",
      "Temperature spikes by 2°C",
    ],
    correct: 2,
    explanation:
      "Basal body temperature (BBT) rises slightly after ovulation due to progesterone — tracking BBT can help identify your fertile window.",
    topic: "Fertility",
  },
  {
    id: 19,
    text: "What is implantation?",
    options: [
      "The release of the egg from the ovary",
      "A fertilized egg attaching to the uterine lining",
      "The thickening of the cervical mucus",
      "The shedding of the uterine lining",
    ],
    correct: 1,
    explanation:
      "Implantation is when a fertilized egg embeds into the uterine lining, typically 6–12 days after ovulation.",
    topic: "Fertility",
  },
  {
    id: 20,
    text: "How long can sperm survive inside the female reproductive tract?",
    options: ["12 hours", "1 day", "3–5 days", "10 days"],
    correct: 2,
    explanation:
      "Sperm can survive for up to 3–5 days in the female reproductive tract, which is why intercourse days before ovulation can still result in pregnancy.",
    topic: "Fertility",
  },
  {
    id: 21,
    text: "What does the hormone progesterone do in early pregnancy?",
    options: [
      "Triggers ovulation",
      "Maintains the uterine lining to support the embryo",
      "Reduces estrogen",
      "Starts the menstrual period",
    ],
    correct: 1,
    explanation:
      "Progesterone maintains the uterine lining so the embryo can implant and develop. If no pregnancy occurs, it drops and triggers menstruation.",
    topic: "Fertility",
  },
  // ── Hygiene ───────────────────────────────────────────────────────────────────
  {
    id: 22,
    text: "What should you avoid using inside the vagina for hygiene?",
    options: [
      "Warm water",
      "Mild unscented soap externally",
      "Douches and scented products",
      "Nothing — just rinse externally with water",
    ],
    correct: 2,
    explanation:
      "The vagina is self-cleaning. Douches and scented products disrupt the natural pH and healthy bacteria.",
    topic: "Hygiene",
  },
  {
    id: 23,
    text: "How often should menstrual pads be changed during a heavy flow day?",
    options: [
      "Every 8–10 hours",
      "Every 4–6 hours",
      "Once a day",
      "Only when saturated",
    ],
    correct: 1,
    explanation:
      "During heavy flow, pads should be changed every 4–6 hours to prevent bacterial growth and odor.",
    topic: "Hygiene",
  },
  {
    id: 24,
    text: "What is the maximum recommended time to wear a tampon?",
    options: ["4 hours", "8 hours", "12 hours", "24 hours"],
    correct: 1,
    explanation:
      "Tampons should not be worn for more than 8 hours to reduce the risk of Toxic Shock Syndrome (TSS).",
    topic: "Hygiene",
  },
  {
    id: 25,
    text: "Which underwear material is best for vaginal health?",
    options: ["Nylon", "Polyester", "Cotton", "Silk blends"],
    correct: 2,
    explanation:
      "Cotton underwear allows the area to breathe, reducing moisture buildup that can cause infections.",
    topic: "Hygiene",
  },
  {
    id: 26,
    text: "What is Toxic Shock Syndrome (TSS)?",
    options: [
      "A common cold caused by periods",
      "A rare but serious infection linked to prolonged tampon use",
      "An allergic reaction to pads",
      "A type of PMS symptom",
    ],
    correct: 1,
    explanation:
      "TSS is a rare but serious bacterial infection that can be triggered by prolonged tampon use. Always change tampons within 8 hours.",
    topic: "Hygiene",
  },
  {
    id: 27,
    text: "How should a menstrual cup be cleaned?",
    options: [
      "Wipe with a dry cloth only",
      "Boil in water between cycles and rinse with clean water during use",
      "Use scented soap inside and out",
      "Replace after each use",
    ],
    correct: 1,
    explanation:
      "Menstrual cups should be boiled between cycles to sterilize, and rinsed with clean water (no soap inside) during use.",
    topic: "Hygiene",
  },
  {
    id: 28,
    text: "What is a normal vaginal discharge color between periods?",
    options: [
      "Green or yellow",
      "Clear to milky white",
      "Brown throughout the cycle",
      "No discharge at all",
    ],
    correct: 1,
    explanation:
      "Clear to milky white discharge is normal and healthy. Green, yellow, or strongly foul-smelling discharge may indicate infection.",
    topic: "Hygiene",
  },
  // ── Nutrition ─────────────────────────────────────────────────────────────────
  {
    id: 29,
    text: "Which nutrient helps replenish what's lost during menstruation?",
    options: ["Calcium", "Vitamin C", "Iron", "Zinc"],
    correct: 2,
    explanation:
      "Iron is lost through menstrual blood. Replenish it with foods like spinach, lentils, red meat, and tofu.",
    topic: "Nutrition",
  },
  {
    id: 30,
    text: "Which food is beneficial during the luteal phase for PMS?",
    options: [
      "Coffee",
      "Alcohol",
      "Dark chocolate (magnesium-rich)",
      "Processed sugar",
    ],
    correct: 2,
    explanation:
      "Dark chocolate contains magnesium, which helps reduce PMS symptoms like cramps, bloating, and mood swings.",
    topic: "Nutrition",
  },
  {
    id: 31,
    text: "Which vitamin helps your body absorb iron from food?",
    options: ["Vitamin D", "Vitamin B12", "Vitamin C", "Vitamin K"],
    correct: 2,
    explanation:
      "Vitamin C significantly enhances non-heme (plant-based) iron absorption. Pair spinach with citrus for maximum benefit.",
    topic: "Nutrition",
  },
  {
    id: 32,
    text: "What is the best dietary approach to reduce period cramps?",
    options: [
      "High sodium, processed foods",
      "Anti-inflammatory foods like omega-3 rich fish, leafy greens, and nuts",
      "High sugar diet to boost energy",
      "Caffeine and dairy for comfort",
    ],
    correct: 1,
    explanation:
      "Anti-inflammatory foods help reduce prostaglandin activity, which drives cramping. Omega-3s from fish and flaxseed are especially helpful.",
    topic: "Nutrition",
  },
  {
    id: 33,
    text: "Which mineral is important for bone health and also plays a role in PMS management?",
    options: ["Sodium", "Calcium", "Potassium", "Phosphorus"],
    correct: 1,
    explanation:
      "Calcium supports bone health and studies show it may reduce PMS severity. Good sources include dairy, almonds, and fortified plant milks.",
    topic: "Nutrition",
  },
  {
    id: 34,
    text: "Which iron-rich plant food is especially good during menstruation?",
    options: [
      "White rice",
      "Lentils and dark leafy greens",
      "Potatoes",
      "White bread",
    ],
    correct: 1,
    explanation:
      "Lentils and dark leafy greens like spinach and kale are among the best plant-based iron sources for replenishing menstrual losses.",
    topic: "Nutrition",
  },
  {
    id: 35,
    text: "Why should caffeine intake be limited before and during your period?",
    options: [
      "Caffeine has no effect on periods",
      "It can worsen breast tenderness, anxiety, and cramping",
      "It helps with bloating",
      "It regulates hormones",
    ],
    correct: 1,
    explanation:
      "Caffeine can constrict blood vessels, worsen cramping, increase anxiety, and aggravate breast tenderness — especially in the luteal phase.",
    topic: "Nutrition",
  },
  {
    id: 36,
    text: "Which food supports follicular phase energy and mood?",
    options: [
      "Heavy fried foods",
      "Fresh fruits, lean protein, and fermented foods",
      "High-sugar snacks",
      "Alcohol and processed foods",
    ],
    correct: 1,
    explanation:
      "The follicular phase benefits from fresh, light, nutrient-dense foods that support rising estrogen and energy levels.",
    topic: "Nutrition",
  },
  // ── Hormones ──────────────────────────────────────────────────────────────────
  {
    id: 37,
    text: "What is estrogen's primary role in the menstrual cycle?",
    options: [
      "Trigger ovulation directly",
      "Thicken the uterine lining and stimulate egg maturation",
      "Maintain pregnancy only",
      "Reduce progesterone",
    ],
    correct: 1,
    explanation:
      "Estrogen drives the follicular phase by thickening the uterine lining, stimulating follicle growth, and building toward ovulation.",
    topic: "Hormones",
  },
  {
    id: 38,
    text: "What is the purpose of progesterone in the luteal phase?",
    options: [
      "Trigger ovulation",
      "Prepare the uterine lining for potential implantation",
      "Reduce estrogen levels",
      "Start menstruation",
    ],
    correct: 1,
    explanation:
      "Progesterone thickens and stabilizes the uterine lining to support a possible pregnancy after ovulation.",
    topic: "Hormones",
  },
  {
    id: 39,
    text: "What happens to hormone levels when no pregnancy occurs?",
    options: [
      "They stay elevated",
      "Estrogen and progesterone drop, triggering menstruation",
      "Only estrogen drops",
      "Hormones reset instantly",
    ],
    correct: 1,
    explanation:
      "Without implantation, both estrogen and progesterone drop sharply in the late luteal phase, causing the uterine lining to shed.",
    topic: "Hormones",
  },
  {
    id: 40,
    text: "What does FSH stand for?",
    options: [
      "Follicle Stimulating Hormone",
      "Female Sex Hormone",
      "Follicle Support Hormone",
      "Female Steroid Hormone",
    ],
    correct: 0,
    explanation:
      "FSH (Follicle Stimulating Hormone) is released by the pituitary gland to stimulate ovarian follicles to grow and mature.",
    topic: "Hormones",
  },
  {
    id: 41,
    text: "Which gland releases LH and FSH?",
    options: ["Thyroid gland", "Adrenal gland", "Pituitary gland", "Ovaries"],
    correct: 2,
    explanation:
      "The pituitary gland (in the brain) produces and releases LH and FSH, which regulate the menstrual cycle.",
    topic: "Hormones",
  },
  {
    id: 42,
    text: "How do birth control pills affect natural hormone cycles?",
    options: [
      "They boost natural hormone production",
      "They suppress the body's natural hormone signals to prevent ovulation",
      "They have no effect on hormones",
      "They only affect estrogen",
    ],
    correct: 1,
    explanation:
      "Hormonal birth control works by suppressing the body's natural LH and FSH signals, preventing ovulation from occurring.",
    topic: "Hormones",
  },
  {
    id: 43,
    text: "Which phase of the cycle is best for high-intensity exercise?",
    options: ["Menstrual", "Follicular", "Ovulation", "Luteal"],
    correct: 2,
    explanation:
      "Energy, strength, and coordination peak around ovulation due to rising estrogen and testosterone — ideal for intense workouts.",
    topic: "Hormones",
  },
  {
    id: 44,
    text: "What effect does high cortisol (stress hormone) have on your cycle?",
    options: [
      "Improves cycle regularity",
      "Can suppress reproductive hormones, delaying or stopping ovulation",
      "Has no effect",
      "Only affects mood, not the cycle",
    ],
    correct: 1,
    explanation:
      "High cortisol signals that the body is under stress, which can suppress GnRH production and delay or prevent ovulation.",
    topic: "Hormones",
  },
  {
    id: 45,
    text: "What is menarche?",
    options: [
      "The end of menstruation permanently",
      "A person's first menstrual period",
      "The peak of ovulation",
      "The luteal phase peak",
    ],
    correct: 1,
    explanation:
      "Menarche is a person's very first menstrual period, marking the beginning of their reproductive years.",
    topic: "Hormones",
  },
  {
    id: 46,
    text: "What is menopause?",
    options: [
      "A pause between cycles",
      "The permanent end of menstruation, typically around age 45–55",
      "A type of heavy period",
      "A hormonal supplement",
    ],
    correct: 1,
    explanation:
      "Menopause is the permanent cessation of menstruation, confirmed after 12 consecutive months without a period. It usually occurs between ages 45–55.",
    topic: "Hormones",
  },
  // ── Mixed Topics ──────────────────────────────────────────────────────────────
  {
    id: 47,
    text: "What self-care practice is most recommended during the menstrual phase?",
    options: [
      "High-intensity interval training",
      "Rest, warmth (heating pad), gentle stretching, and hydration",
      "Avoiding all movement",
      "Cold showers and fasting",
    ],
    correct: 1,
    explanation:
      "Rest and warmth help manage cramps and fatigue. A heating pad, gentle yoga, and staying hydrated are among the best practices.",
    topic: "Self-Care",
  },
  {
    id: 48,
    text: "Which yoga poses are especially helpful for menstrual cramp relief?",
    options: [
      "Headstand and crow pose",
      "Child's pose, supine twist, and cat-cow",
      "Handstand and plank",
      "Sun salutation at full speed",
    ],
    correct: 1,
    explanation:
      "Gentle, restorative poses like child's pose and supine twist relieve abdominal tension and improve circulation, easing cramps.",
    topic: "Self-Care",
  },
  {
    id: 49,
    text: "How much water should you ideally drink daily during your period?",
    options: [
      "1 glass per day",
      "2–3 litres (8–10 glasses)",
      "5 litres or more",
      "No change from usual",
    ],
    correct: 1,
    explanation:
      "Staying well-hydrated (2–3 litres/day) can help reduce bloating, headaches, and fatigue during menstruation.",
    topic: "Self-Care",
  },
  {
    id: 50,
    text: "What is cycle syncing?",
    options: [
      "Syncing your calendar with a partner's cycle",
      "Adjusting diet, exercise, and lifestyle to match your cycle phases",
      "Using your phone to track your period",
      "Synchronising two menstrual apps",
    ],
    correct: 1,
    explanation:
      "Cycle syncing means tailoring your activities, nutrition, and self-care to the hormonal shifts across your cycle phases for better wellbeing.",
    topic: "Self-Care",
  },
  {
    id: 51,
    text: "What is amenorrhea?",
    options: [
      "Very heavy periods",
      "The absence of menstruation for 3 or more consecutive months",
      "Short cycles of less than 21 days",
      "Two periods in one month",
    ],
    correct: 1,
    explanation:
      "Amenorrhea is the absence of menstrual periods for 3+ consecutive months (excluding pregnancy). It warrants a healthcare conversation.",
    topic: "Cycle Health",
  },
  {
    id: 52,
    text: "What does 'ovulation predictor kit' (OPK) detect?",
    options: [
      "Progesterone levels",
      "The LH surge that precedes ovulation",
      "Estrogen only",
      "Whether conception has occurred",
    ],
    correct: 1,
    explanation:
      "OPKs detect the LH surge in urine, which occurs 24–48 hours before ovulation — helping identify the most fertile days.",
    topic: "Fertility",
  },
];

const LEVELS: QuizLevel[] = ["beginner", "aware", "informed", "expert"];
const LEVEL_ICONS: Record<QuizLevel, string> = {
  beginner: "🌱",
  aware: "🌸",
  informed: "💡",
  expert: "⭐",
};
const LEVEL_COLORS: Record<QuizLevel, string> = {
  beginner: "from-rose-100 to-pink-50",
  aware: "from-pink-100 to-fuchsia-50",
  informed: "from-purple-100 to-violet-50",
  expert: "from-violet-100 to-indigo-50",
};
const LEVEL_ENCOURAGEMENT: Record<QuizLevel, string> = {
  beginner:
    "You're just getting started — every question builds your awareness!",
  aware: "You're building real knowledge about your body. Keep going!",
  informed: "Impressive! You clearly understand your cycle deeply.",
  expert: "You're a true wellness expert. Your body knowledge is exceptional!",
};

/** Seeded shuffle using a date string as seed for consistent daily questions */
function seededShuffle<T>(arr: T[], seed: string): T[] {
  // Simple xorshift seeded from date string
  let s = 0;
  for (let i = 0; i < seed.length; i++) {
    s = (s * 31 + seed.charCodeAt(i)) >>> 0;
  }
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    s = (s ^ (s << 13) ^ (s >> 17) ^ (s << 5)) >>> 0;
    const j = s % (i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function getLevel(points: number): QuizLevel {
  // Spec: Beginner 0–99, Aware 100–249, Informed 250–499, Expert 500+
  if (points >= 500) return "expert";
  if (points >= 250) return "informed";
  if (points >= 100) return "aware";
  return "beginner";
}

// Spec-aligned thresholds override (for display calculations)
const LEVEL_SPEC_THRESHOLDS: Record<QuizLevel, number> = {
  beginner: 0,
  aware: 100,
  informed: 250,
  expert: 500,
};

function getNextLevelThreshold(level: QuizLevel): number {
  const idx = LEVELS.indexOf(level);
  if (idx >= LEVELS.length - 1) return LEVEL_SPEC_THRESHOLDS.expert;
  return LEVEL_SPEC_THRESHOLDS[LEVELS[idx + 1]];
}

const DAILY_QUESTIONS = 10;
const POINTS_PER_CORRECT = 10;

type QuizState = "idle" | "answering" | "complete" | "already_done";

export default function LearnPage() {
  const today = format(new Date(), "yyyy-MM-dd");
  const [quizState, setQuizState] = useState<QuizState>("idle");
  const [progress, setProgressState] = useState<QuizProgress | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [sessionScore, setSessionScore] = useState(0);
  const [sessionPoints, setSessionPoints] = useState(0);

  useEffect(() => {
    const p = getQuizProgress();
    setProgressState(p);
    if (p?.lastQuizDate === today) {
      setSessionScore(p.todayScore ?? 0);
      setSessionPoints((p.todayScore ?? 0) * POINTS_PER_CORRECT);
      setQuizState("already_done");
    } else {
      const dailyPool = seededShuffle(ALL_QUESTIONS, today).slice(
        0,
        DAILY_QUESTIONS,
      );
      setQuestions(dailyPool);
      setQuizState("answering");
    }
  }, [today]);

  function handleSelect(idx: number) {
    if (revealed) return;
    setSelected(idx);
  }

  function handleReveal() {
    if (selected === null) return;
    setRevealed(true);
    if (selected === questions[current].correct) {
      setSessionScore((s) => s + 1);
      setSessionPoints((p) => p + POINTS_PER_CORRECT);
    }
  }

  function handleNext() {
    if (current + 1 >= questions.length) {
      handleFinish();
      return;
    }
    setCurrent((c) => c + 1);
    setSelected(null);
    setRevealed(false);
  }

  function handleFinish() {
    const isCorrect = selected === questions[current].correct;
    const finalScore = sessionScore + (isCorrect ? 1 : 0);
    const earnedPoints = finalScore * POINTS_PER_CORRECT;
    const prev = progress;
    const totalPoints = (prev?.totalPoints ?? 0) + earnedPoints;
    const newProgress: QuizProgress = {
      totalPoints,
      level: getLevel(totalPoints),
      lastQuizDate: today,
      answeredQuestionIds: [
        ...(prev?.answeredQuestionIds ?? []),
        ...questions.map((q) => q.id),
      ],
      todayScore: finalScore,
      todayTotal: DAILY_QUESTIONS,
    };
    setProgressState(newProgress);
    setQuizProgress(newProgress);
    setSessionScore(finalScore);
    setSessionPoints(earnedPoints);
    setQuizState("complete");
  }

  const q = questions[current];
  const totalPoints = progress?.totalPoints ?? 0;
  const displayPoints =
    quizState === "complete" ? (progress?.totalPoints ?? 0) : totalPoints;
  const level = getLevel(displayPoints);
  const nextThreshold = getNextLevelThreshold(level);
  const currentThreshold = LEVEL_SPEC_THRESHOLDS[level];
  const levelProgress =
    level === "expert"
      ? 100
      : Math.min(
          100,
          ((displayPoints - currentThreshold) /
            (nextThreshold - currentThreshold)) *
            100,
        );

  return (
    <Layout>
      <div className="flex flex-col gap-5 animate-fade-in-up pb-6">
        {/* Header */}
        <div className="pt-2">
          <h1 className="text-2xl font-bold text-foreground font-display">
            Learn & Earn
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Daily health questions · Level up your knowledge
          </p>
        </div>

        {/* Level + Points card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className={`rounded-3xl p-5 bg-gradient-to-br ${LEVEL_COLORS[level]} border border-border/30 shadow-card`}
          data-ocid="level-card"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white/60 flex items-center justify-center text-2xl shadow-sm">
                {LEVEL_ICONS[level]}
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                  Current Level
                </p>
                <p className="font-bold text-foreground text-base font-display">
                  {QUIZ_LEVEL_LABELS[level] in QUIZ_LEVEL_LABELS
                    ? QUIZ_LEVEL_LABELS[level]
                    : level}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-primary font-display">
                {displayPoints}
              </p>
              <p className="text-xs text-muted-foreground">total pts</p>
            </div>
          </div>
          <Progress value={levelProgress} className="h-2.5 rounded-full" />
          <div className="flex justify-between text-xs text-muted-foreground mt-1.5">
            <span>{currentThreshold} pts</span>
            <span>
              {level === "expert"
                ? "Max level reached!"
                : `${nextThreshold - displayPoints} pts to ${QUIZ_LEVEL_LABELS[LEVELS[LEVELS.indexOf(level) + 1]]}`}
            </span>
          </div>
        </motion.div>

        {/* Already done today */}
        <AnimatePresence mode="wait">
          {quizState === "already_done" && (
            <motion.div
              key="already-done"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-card rounded-3xl shadow-card p-7 text-center"
              data-ocid="quiz-already-done"
            >
              <div className="text-5xl mb-4">🌸</div>
              <h2 className="text-xl font-bold text-foreground font-display mb-2">
                You've completed today's quiz!
              </h2>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Come back tomorrow for a fresh set of questions.
              </p>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="bg-muted/40 rounded-2xl p-4">
                  <p className="text-2xl font-bold text-primary font-display">
                    {progress?.todayScore ?? 0}/{DAILY_QUESTIONS}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Today's score
                  </p>
                </div>
                <div className="bg-muted/40 rounded-2xl p-4">
                  <p className="text-2xl font-bold text-primary font-display">
                    +{(progress?.todayScore ?? 0) * POINTS_PER_CORRECT}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Points earned
                  </p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-4 italic">
                {LEVEL_ENCOURAGEMENT[level]}
              </p>
            </motion.div>
          )}

          {/* Quiz summary screen */}
          {quizState === "complete" && (
            <motion.div
              key="quiz-complete"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-card rounded-3xl shadow-card p-7 text-center"
              data-ocid="quiz-complete"
            >
              <div className="text-5xl mb-4">
                {sessionScore >= 8 ? "🏆" : sessionScore >= 5 ? "🎉" : "💪"}
              </div>
              <h2 className="text-xl font-bold text-foreground font-display mb-1">
                Quiz Complete!
              </h2>
              <p className="text-muted-foreground text-sm">
                {sessionScore >= 8
                  ? "Outstanding performance! You're a health champion."
                  : sessionScore >= 5
                    ? "Great effort! Keep learning every day."
                    : "Every quiz makes you wiser. Well done for completing it!"}
              </p>

              <div className="mt-5 grid grid-cols-3 gap-3">
                <div className="bg-muted/40 rounded-2xl p-4">
                  <p className="text-2xl font-bold text-primary font-display">
                    {sessionScore}/{DAILY_QUESTIONS}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">Score</p>
                </div>
                <div className="bg-muted/40 rounded-2xl p-4">
                  <p className="text-2xl font-bold text-primary font-display">
                    +{sessionPoints}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">Points</p>
                </div>
                <div className="bg-muted/40 rounded-2xl p-4">
                  <p className="text-xl font-bold text-primary font-display">
                    {LEVEL_ICONS[level]}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {QUIZ_LEVEL_LABELS[level]}
                  </p>
                </div>
              </div>

              <div className="mt-4 p-4 rounded-2xl bg-muted/30 text-left">
                <p className="text-xs font-semibold text-foreground mb-1">
                  Your progress
                </p>
                <Progress value={levelProgress} className="h-2 rounded-full" />
                <p className="text-xs text-muted-foreground mt-1.5">
                  {level === "expert"
                    ? "You've reached Expert level — the highest!"
                    : `${nextThreshold - displayPoints} more points to reach ${QUIZ_LEVEL_LABELS[LEVELS[LEVELS.indexOf(level) + 1]]}`}
                </p>
              </div>

              <p className="text-xs text-muted-foreground mt-4 italic">
                {LEVEL_ENCOURAGEMENT[level]}
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                Come back tomorrow for a fresh set of questions 🌙
              </p>
            </motion.div>
          )}

          {/* Active quiz */}
          {quizState === "answering" && q && (
            <motion.div
              key="quiz-active"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              {/* Quiz progress bar */}
              <div data-ocid="quiz-progress" className="mb-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-foreground">
                    Question {current + 1}{" "}
                    <span className="text-muted-foreground">
                      of {questions.length}
                    </span>
                  </span>
                  <span className="text-sm font-semibold text-primary">
                    {sessionScore} correct
                  </span>
                </div>
                <Progress
                  value={(current / questions.length) * 100}
                  className="h-2 rounded-full"
                />
                <div className="flex gap-1 mt-2">
                  {questions.map((q2, i) => (
                    <div
                      key={q2.id}
                      className={`flex-1 h-1 rounded-full transition-smooth ${
                        i < current
                          ? "bg-primary"
                          : i === current
                            ? "bg-primary/40"
                            : "bg-muted"
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Topic badge */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={current}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.25 }}
                  className="bg-card rounded-3xl shadow-card p-5"
                  data-ocid="question-card"
                >
                  <div className="flex items-center gap-2 mb-4">
                    <span
                      className="text-xs font-semibold px-2.5 py-1 rounded-full"
                      style={{
                        background: "oklch(0.93 0.06 290 / 0.5)",
                        color: "oklch(0.45 0.14 290)",
                      }}
                    >
                      {q.topic}
                    </span>
                  </div>

                  <p className="font-semibold text-foreground text-base leading-relaxed mb-5 font-display">
                    {q.text}
                  </p>

                  <div className="flex flex-col gap-2.5">
                    {q.options.map((opt, idx) => {
                      let baseClass =
                        "p-4 rounded-2xl border-2 text-sm font-medium text-left transition-smooth w-full min-h-[52px] flex items-center gap-3";

                      let stateClass: string;
                      if (!revealed) {
                        stateClass =
                          selected === idx
                            ? "border-primary bg-primary/10 text-primary shadow-sm"
                            : "border-border bg-muted/20 hover:border-primary/40 hover:bg-primary/5 text-foreground";
                      } else {
                        if (idx === q.correct) {
                          stateClass =
                            "border-emerald-400 bg-emerald-50 text-emerald-800";
                        } else if (idx === selected) {
                          stateClass =
                            "border-rose-400 bg-rose-50 text-rose-800";
                        } else {
                          stateClass =
                            "border-border/40 bg-muted/10 text-muted-foreground";
                        }
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => handleSelect(idx)}
                          data-ocid={`option-${idx}`}
                          className={`${baseClass} ${stateClass}`}
                        >
                          <span
                            className={`flex-none w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border ${
                              !revealed
                                ? selected === idx
                                  ? "bg-primary text-primary-foreground border-primary"
                                  : "bg-muted/40 text-muted-foreground border-border"
                                : idx === q.correct
                                  ? "bg-emerald-500 text-white border-emerald-500"
                                  : idx === selected
                                    ? "bg-rose-400 text-white border-rose-400"
                                    : "bg-muted/40 text-muted-foreground border-border/40"
                            }`}
                          >
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span className="flex-1">{opt}</span>
                          {revealed && idx === q.correct && (
                            <span className="text-emerald-600 text-lg">✓</span>
                          )}
                          {revealed &&
                            idx === selected &&
                            idx !== q.correct && (
                              <span className="text-rose-500 text-lg">✗</span>
                            )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Explanation */}
                  <AnimatePresence>
                    {revealed && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-4 p-4 rounded-2xl bg-muted/40 overflow-hidden"
                        data-ocid="explanation"
                      >
                        <div className="flex items-start gap-2">
                          <span className="text-lg flex-none">💡</span>
                          <div>
                            <p className="text-xs font-semibold text-foreground mb-1">
                              {selected === q.correct
                                ? "Correct!"
                                : "Not quite — here's why:"}
                            </p>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                              {q.explanation}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Action button */}
                  <div className="mt-5">
                    {!revealed ? (
                      <button
                        type="button"
                        onClick={handleReveal}
                        disabled={selected === null}
                        data-ocid="reveal-btn"
                        className="w-full py-3.5 rounded-2xl text-sm font-semibold text-primary-foreground transition-smooth disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
                        style={{
                          background:
                            selected === null
                              ? undefined
                              : "linear-gradient(135deg, oklch(0.62 0.18 15), oklch(0.55 0.2 350))",
                          backgroundColor:
                            selected === null
                              ? "oklch(0.88 0.04 50)"
                              : undefined,
                          color:
                            selected === null
                              ? "oklch(0.55 0.04 20)"
                              : undefined,
                        }}
                      >
                        Check Answer
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleNext}
                        data-ocid="next-btn"
                        className="w-full py-3.5 rounded-2xl text-sm font-semibold text-primary-foreground shadow-sm transition-smooth"
                        style={{
                          background:
                            "linear-gradient(135deg, oklch(0.62 0.18 15), oklch(0.55 0.2 350))",
                        }}
                      >
                        {current + 1 >= questions.length
                          ? "Finish Quiz 🎉"
                          : "Next Question →"}
                      </button>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Question bank info */}
        {quizState === "answering" && (
          <p className="text-center text-xs text-muted-foreground">
            10 questions · {ALL_QUESTIONS.length} in the question bank · New set
            daily
          </p>
        )}
      </div>
    </Layout>
  );
}
