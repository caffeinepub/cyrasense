import { useState } from "react";
import { Layout } from "../components/Layout";

// ─── Types ────────────────────────────────────────────────────────────────────

type MainTab = "exercise" | "hygiene" | "knowledge";
type ExerciseCategory = "pain" | "stress" | "pregnancy";

interface Exercise {
  title: string;
  videoId: string;
  description: string;
}

interface HygieneSection {
  id: string;
  icon: string;
  title: string;
  items: { heading: string; body: string }[];
}

interface KnowledgeCard {
  id: number;
  icon: string;
  title: string;
  color: string;
  bullets: string[];
}

// ─── Data ────────────────────────────────────────────────────────────────────

const PAIN_RELIEF: Exercise[] = [
  {
    title: "Child's Pose",
    videoId: "dqgossV5oFo",
    description: "Gentle stretch that relieves lower back and pelvic cramping",
  },
  {
    title: "Supine Twist",
    videoId: "iqKE6J4PVQQ",
    description: "Releases hip and lower back tension",
  },
  {
    title: "Cat-Cow Stretch",
    videoId: "kqnua4rHVVA",
    description: "Rhythmic spine movement eases menstrual discomfort",
  },
  {
    title: "Seated Forward Fold",
    videoId: "9sJBzpWuVrQ",
    description: "Stretches hamstrings and lower back, reduces bloating",
  },
  {
    title: "Legs Up The Wall",
    videoId: "CoP8PoTZqMw",
    description: "Improves circulation, eases cramps and fatigue",
  },
  {
    title: "Butterfly Pose",
    videoId: "U_LqKBsLHiA",
    description: "Opens hips, releases pelvic tension",
  },
  {
    title: "Reclined Bound Angle",
    videoId: "0w0pEaXMaLM",
    description: "Deep hip opener, soothes menstrual discomfort",
  },
  {
    title: "Standing Side Stretch",
    videoId: "iqkzBIYhFms",
    description: "Lengthens the torso, eases rib and back pain",
  },
  {
    title: "Diaphragmatic Breathing",
    videoId: "kgTL5GXfFMQ",
    description:
      "Activates parasympathetic nervous system, reduces pain perception",
  },
  {
    title: "Gentle Walking",
    videoId: "sHJMkdRf7I0",
    description: "Low-impact movement improves mood and reduces cramping",
  },
];

const STRESS_RELIEF: Exercise[] = [
  {
    title: "Sun Salutation Flow",
    videoId: "oX6I6vs1EFs",
    description: "Full-body flow that lifts mood and energizes",
  },
  {
    title: "Yoga Nidra",
    videoId: "M0u9GST_j3s",
    description: "Deep relaxation technique for stress and anxiety",
  },
  {
    title: "Box Breathing",
    videoId: "tEmt1Znux58",
    description: "4-4-4-4 breathwork calms the nervous system",
  },
  {
    title: "Warrior Sequence",
    videoId: "1dS4b2pZJsI",
    description: "Builds strength and confidence, relieves anxiety",
  },
  {
    title: "Dance Cardio",
    videoId: "8OOdIYpFMaY",
    description: "Uplifting movement that releases endorphins",
  },
  {
    title: "Foam Rolling",
    videoId: "ociKfpyHv3Q",
    description: "Self-massage for muscle tension and stress relief",
  },
  {
    title: "Yin Yoga",
    videoId: "fVFRy8AXsBA",
    description: "Passive, long-held poses that release deep stress",
  },
  {
    title: "Progressive Muscle Relaxation",
    videoId: "1nZEdqcGZzo",
    description: "Systematic tensing and releasing releases physical tension",
  },
];

const PREGNANCY_CARE: Exercise[] = [
  {
    title: "Prenatal Yoga",
    videoId: "oyEwLjUMEHg",
    description: "Safe yoga for all trimesters, improves comfort",
  },
  {
    title: "Pelvic Floor Kegels",
    videoId: "EuHBBhkdOvY",
    description:
      "Strengthens pelvic floor, essential during and after pregnancy",
  },
  {
    title: "Cat-Cow for Pregnancy",
    videoId: "kqnua4rHVVA",
    description: "Spine mobility, back pain relief during pregnancy",
  },
  {
    title: "Side-Lying Stretches",
    videoId: "8JfjBuwmDLo",
    description: "Safe stretching for later trimesters",
  },
  {
    title: "Prenatal Walking Guide",
    videoId: "sHJMkdRf7I0",
    description: "Low-impact cardio safe throughout pregnancy",
  },
  {
    title: "Breathing for Labor",
    videoId: "9BcGJVIilxs",
    description: "Techniques to manage contractions and stay calm",
  },
];

const EXERCISE_CATEGORIES: {
  key: ExerciseCategory;
  icon: string;
  label: string;
  tagline: string;
  color: string;
  exercises: Exercise[];
}[] = [
  {
    key: "pain",
    icon: "🌹",
    label: "Pain Relief",
    tagline: "Gentle moves to ease cramps and discomfort",
    color: "oklch(0.55 0.22 25)",
    exercises: PAIN_RELIEF,
  },
  {
    key: "stress",
    icon: "🧘",
    label: "Stress Relief",
    tagline: "Breathwork and movement to calm your mind",
    color: "oklch(0.55 0.18 284)",
    exercises: STRESS_RELIEF,
  },
  {
    key: "pregnancy",
    icon: "🤱",
    label: "Pregnancy Care",
    tagline: "Safe, nurturing exercises for every trimester",
    color: "oklch(0.52 0.17 142)",
    exercises: PREGNANCY_CARE,
  },
];

const HYGIENE_SECTIONS: HygieneSection[] = [
  {
    id: "products",
    icon: "🛍️",
    title: "Menstrual Products Guide",
    items: [
      {
        heading: "Pads",
        body: "Pros: Easy to use, no insertion needed, great for beginners. Cons: Can feel damp, generates more environmental waste. Tip: Change every 4–6 hours regardless of flow.",
      },
      {
        heading: "Tampons",
        body: "Pros: Discreet, swim-friendly, very comfortable when correctly placed. Cons: Risk of TSS if left >8 hours. Tip: Use the lowest absorbency for your flow and change every 4–8 hours.",
      },
      {
        heading: "Menstrual Cups",
        body: "Pros: Eco-friendly, can stay in up to 12 hours, cost-effective long-term. Cons: Learning curve for insertion/removal. Tip: Sterilize before and after each period cycle.",
      },
      {
        heading: "Menstrual Discs",
        body: "Pros: Can be worn during intimacy, holds more than a cup. Cons: Removal can be messier for some users. Tip: Practice removal over the toilet for the first few times.",
      },
      {
        heading: "Period Underwear",
        body: "Pros: Sustainable, incredibly comfortable, no insertion required. Cons: Must be rinsed and washed promptly to avoid odor. Tip: Use as backup with a cup, or solo on lighter days.",
      },
    ],
  },
  {
    id: "intimate",
    icon: "💧",
    title: "Intimate Hygiene Best Practices",
    items: [
      {
        heading: "Why Less Is More",
        body: "Your intimate area is self-cleaning — it maintains its own healthy pH and flora. Over-washing disrupts this natural balance.",
      },
      {
        heading: "Safe Cleansing",
        body: "Warm water is the gold standard. If using a wash, choose fragrance-free, pH-balanced (4.5–5.5) options designed for intimate use.",
      },
      {
        heading: "What to Avoid",
        body: "Douching, scented wipes, fragrant soaps, and bubble baths all disrupt the natural microbiome and can cause irritation or infections.",
      },
      {
        heading: "Cotton Underwear Benefits",
        body: "Cotton is breathable, moisture-wicking, and less likely to trap heat. Change daily and after exercise. Avoid tight synthetic fabrics.",
      },
      {
        heading: "When to Seek Help",
        body: "If you notice unusual odor (strong or fishy), a change in discharge color or texture (yellow, green, chunky), or persistent irritation — speak with a healthcare provider.",
      },
    ],
  },
  {
    id: "period",
    icon: "🗓️",
    title: "During Your Period",
    items: [
      {
        heading: "Changing Frequency",
        body: "Change pads and tampons every 4–8 hours. More frequent changes on heavy days prevent leaks, odor, and bacterial buildup.",
      },
      {
        heading: "Cup & Disc Care",
        body: "Rinse your cup or disc with clean, cold or lukewarm water between empties. Avoid soap inside — it can leave residue and affect pH.",
      },
      {
        heading: "Nighttime Options",
        body: "Period underwear, overnight pads, or a menstrual cup are all excellent overnight options. Cups can safely stay in up to 12 hours.",
      },
      {
        heading: "Exercise Hygiene",
        body: "Change products before and after workouts. Opt for a cup or disc for water sports. Shower within 30 minutes post-exercise.",
      },
    ],
  },
  {
    id: "skincare",
    icon: "✨",
    title: "Skin Care During Your Cycle",
    items: [
      {
        heading: "Hormonal Acne",
        body: "During the luteal phase, progesterone increases oil production. Use a gentle salicylic acid cleanser (0.5–2%) and avoid picking or squeezing spots.",
      },
      {
        heading: "Oilier Skin (Follicular / Ovulation)",
        body: "Rising estrogen can make skin oilier. Use a lightweight, non-comedogenic moisturizer and blotting papers during the day.",
      },
      {
        heading: "Dry Skin (Luteal Phase)",
        body: "As progesterone peaks before your period, skin may feel dry and dull. Switch to a richer cream and focus on barrier-support ingredients like ceramides.",
      },
      {
        heading: "During Menstruation",
        body: "Skin is more sensitive. Avoid harsh physical scrubs, retinoids, and strong acids. Stick to a gentle, hydrating routine.",
      },
    ],
  },
  {
    id: "signs",
    icon: "🔍",
    title: "Signs to Be Aware Of",
    items: [
      {
        heading: "Normal Discharge",
        body: "Discharge varies throughout your cycle. Clear and stretchy near ovulation, white and creamy in the luteal phase — both are completely normal.",
      },
      {
        heading: "When to Pay Attention",
        body: "Yellow or green discharge, a strong or unusual odor, or discharge with a cottage-cheese texture may suggest an imbalance worth checking.",
      },
      {
        heading: "Rashes or Irritation",
        body: "If you develop a rash or irritation, try switching to fragrance-free, hypoallergenic products. Persistent irritation warrants a visit to your doctor.",
      },
      {
        heading: "Remember",
        body: "Most changes are completely normal. This guide is for awareness only — your healthcare provider is always the best source of personal guidance.",
      },
    ],
  },
];

const KNOWLEDGE_CARDS: KnowledgeCard[] = [
  {
    id: 1,
    icon: "🌙",
    title: "Understanding Your Cycle",
    color: "oklch(0.55 0.22 25)",
    bullets: [
      "Menstrual (Days 1–5): Uterine lining sheds. Rest, warmth, and iron-rich foods are key.",
      "Follicular (Days 6–13): Estrogen rises, energy builds. Great for new projects and workouts.",
      "Ovulation (Day 14 ±2): LH surge releases an egg. Peak energy, confidence, and libido.",
      "Luteal (Days 15–28): Progesterone dominates. PMS may appear; prioritize rest and nourishment.",
    ],
  },
  {
    id: 2,
    icon: "🔬",
    title: "Hormones & How They Work",
    color: "oklch(0.55 0.18 284)",
    bullets: [
      "Estrogen: Rises in the follicular phase, boosts mood, energy, and cognitive sharpness.",
      "Progesterone: Dominates the luteal phase, promotes calm but can cause PMS symptoms.",
      "LH (Luteinizing Hormone): Surges just before ovulation, triggering egg release.",
      "FSH (Follicle-Stimulating Hormone): Signals follicles to mature and produce estrogen.",
    ],
  },
  {
    id: 3,
    icon: "💫",
    title: "Ovulation 101",
    color: "oklch(0.52 0.17 142)",
    bullets: [
      "Ovulation is when a mature egg is released from one of your ovaries.",
      "Signs include clear, stretchy discharge (like egg white), mild pelvic ache, and a slight temp rise.",
      "Your fertile window spans 5 days before ovulation and 1 day after.",
      "Tracking ovulation helps with family planning and understanding your cycle patterns.",
    ],
  },
  {
    id: 4,
    icon: "🌊",
    title: "PMS vs PMDD",
    color: "oklch(0.55 0.22 25)",
    bullets: [
      "PMS (Premenstrual Syndrome) affects up to 75% of women with manageable mood and physical symptoms.",
      "PMDD (Premenstrual Dysphoric Disorder) is severe PMS — symptoms significantly disrupt daily life.",
      "PMDD symptoms: severe depression, anxiety, irritability lasting 1–2 weeks before your period.",
      "If symptoms feel overwhelming or unmanageable, speaking with a gynecologist is always a good step.",
    ],
  },
  {
    id: 5,
    icon: "🥗",
    title: "Nutrition Through Your Cycle",
    color: "oklch(0.68 0.14 80)",
    bullets: [
      "Menstrual: Iron-rich foods (leafy greens, lentils), anti-inflammatory ginger and turmeric.",
      "Follicular: Light proteins, fermented foods, Vitamin C-rich fruits for estrogen support.",
      "Ovulation: Zinc (pumpkin seeds), berries, fiber to clear excess estrogen.",
      "Luteal: Magnesium (dark chocolate, nuts), B6 (bananas), calcium to ease PMS.",
    ],
  },
  {
    id: 6,
    icon: "🏃‍♀️",
    title: "Exercise & Your Cycle",
    color: "oklch(0.52 0.17 142)",
    bullets: [
      "Menstrual: Gentle yoga, walking, and stretching — avoid high intensity when cramping.",
      "Follicular: Great time to push harder — cardio, HIIT, and strength training all suit this phase.",
      "Ovulation: Peak performance window. Tackle your most challenging workouts now.",
      "Luteal: Moderate intensity. Pilates, swimming, and yin yoga are ideal as energy dips.",
    ],
  },
  {
    id: 7,
    icon: "😴",
    title: "Sleep & Hormones",
    color: "oklch(0.55 0.18 284)",
    bullets: [
      "Estrogen improves sleep quality in the follicular phase — many women feel most rested then.",
      "Progesterone in the luteal phase has a sedative effect but can fragment sleep quality.",
      "Before your period, a temperature rise of ~0.5°C can make it harder to fall asleep.",
      "Consistent sleep times, a cool room, and limiting screens preserve hormonal sleep rhythms.",
    ],
  },
  {
    id: 8,
    icon: "😤",
    title: "Stress & Your Period",
    color: "oklch(0.55 0.22 25)",
    bullets: [
      "Cortisol (the stress hormone) competes with progesterone, disrupting cycle regularity.",
      "Chronic stress can delay or skip ovulation, leading to irregular or missed periods.",
      "Breathwork, gentle movement, and adequate sleep are the most effective cortisol regulators.",
      "Tracking stressful periods alongside your cycle helps you spot patterns and plan ahead.",
    ],
  },
  {
    id: 9,
    icon: "🚫",
    title: "Common Myths Debunked",
    color: "oklch(0.68 0.14 80)",
    bullets: [
      "Myth: You shouldn't exercise on your period. Fact: Light movement actually reduces cramps.",
      "Myth: Irregular cycles mean something is wrong. Fact: Stress and lifestyle commonly cause variation.",
      "Myth: Tampons can get 'lost' inside you. Fact: There is nowhere for them to go — the cervix blocks the path.",
      "Myth: PMS isn't real. Fact: It is a medically recognized condition with hormonal causes.",
      "Myth: You can't get pregnant during your period. Fact: Sperm can survive 5 days — timing varies.",
    ],
  },
  {
    id: 10,
    icon: "🩺",
    title: "When to See a Gynecologist",
    color: "oklch(0.55 0.18 284)",
    bullets: [
      "Periods that are regularly shorter than 21 days or longer than 35 days apart.",
      "Unusually heavy flow (soaking through a product every 1–2 hours for several hours).",
      "Severe pain that disrupts daily activities or doesn't improve with pain relief.",
      "Missed periods for 3+ months when you're not pregnant (rule out thyroid or PCOS).",
      "Annual wellness visits are recommended for all women regardless of symptoms.",
    ],
  },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function ExerciseCard({
  exercise,
  accent,
}: { exercise: Exercise; accent: string }) {
  return (
    <div
      className="rounded-2xl overflow-hidden border border-border/50 card-elevated bg-card animate-fade-in-up"
      data-ocid="exercise-video-card"
    >
      <div
        className="relative w-full overflow-hidden"
        style={{ aspectRatio: "16/9" }}
      >
        <iframe
          src={`https://www.youtube.com/embed/${exercise.videoId}?rel=0&modestbranding=1`}
          title={exercise.title}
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
            {exercise.title}
          </h4>
          <span
            className="shrink-0 text-xs font-semibold px-2 py-0.5 rounded-full text-white"
            style={{ background: accent }}
          >
            Video
          </span>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">
          {exercise.description}
        </p>
      </div>
    </div>
  );
}

function AccordionSection({ section }: { section: HygieneSection }) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div
      className="rounded-2xl border border-border/50 bg-card card-elevated overflow-hidden"
      data-ocid={`hygiene-section-${section.id}`}
    >
      <button
        type="button"
        className="w-full flex items-center gap-3 p-4 text-left transition-smooth hover:bg-muted/30"
        onClick={() => {
          setOpen(!open);
          setExpanded(null);
        }}
        aria-expanded={open}
      >
        <span className="text-2xl shrink-0">{section.icon}</span>
        <h3 className="flex-1 text-sm font-bold text-foreground font-display">
          {section.title}
        </h3>
        <svg
          className={`w-4 h-4 text-muted-foreground transition-smooth shrink-0 ${open ? "rotate-180" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {open && (
        <div className="border-t border-border/40 divide-y divide-border/30 animate-fade-in">
          {section.items.map((item) => (
            <div key={item.heading}>
              <button
                type="button"
                className="w-full flex items-center justify-between gap-2 px-4 py-3 text-left transition-smooth hover:bg-muted/20"
                onClick={() =>
                  setExpanded(expanded === item.heading ? null : item.heading)
                }
                aria-expanded={expanded === item.heading}
              >
                <span className="text-xs font-semibold text-foreground">
                  {item.heading}
                </span>
                <svg
                  className={`w-3.5 h-3.5 text-muted-foreground transition-smooth shrink-0 ${expanded === item.heading ? "rotate-180" : ""}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>
              {expanded === item.heading && (
                <div className="px-4 pb-3 animate-fade-in">
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {item.body}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function KnowledgeCardItem({ card }: { card: KnowledgeCard }) {
  const [flipped, setFlipped] = useState(false);

  return (
    <button
      type="button"
      className="w-full text-left rounded-2xl border border-border/50 bg-card card-elevated overflow-hidden transition-smooth hover:shadow-md focus-visible:ring-2 focus-visible:ring-primary"
      onClick={() => setFlipped(!flipped)}
      data-ocid={`knowledge-card-${card.id}`}
      aria-expanded={flipped}
    >
      {!flipped ? (
        <div className="p-5 flex flex-col gap-3 animate-fade-in">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0"
              style={{ background: `${card.color}20` }}
            >
              {card.icon}
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Tap to learn
              </p>
              <h4 className="text-sm font-bold text-foreground font-display">
                {card.title}
              </h4>
            </div>
          </div>
          <div
            className="h-1 w-12 rounded-full"
            style={{ background: card.color }}
          />
        </div>
      ) : (
        <div
          className="p-5 animate-fade-in"
          style={{ background: `${card.color}08` }}
        >
          <div className="flex items-center gap-2 mb-3">
            <span className="text-lg">{card.icon}</span>
            <h4 className="text-sm font-bold text-foreground font-display">
              {card.title}
            </h4>
          </div>
          <ul className="flex flex-col gap-2">
            {card.bullets.map((bullet) => (
              <li key={bullet} className="flex gap-2">
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0 mt-1.5"
                  style={{ background: card.color }}
                />
                <span className="text-xs text-muted-foreground leading-relaxed">
                  {bullet}
                </span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted-foreground/60 mt-3 text-right">
            Tap to close
          </p>
        </div>
      )}
    </button>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

const MAIN_TABS: { key: MainTab; icon: string; label: string }[] = [
  { key: "exercise", icon: "🏃‍♀️", label: "Exercise" },
  { key: "hygiene", icon: "🌿", label: "Hygiene" },
  { key: "knowledge", icon: "📚", label: "Learn" },
];

export default function SelfCarePage() {
  const [activeTab, setActiveTab] = useState<MainTab>("exercise");
  const [activeExCategory, setActiveExCategory] =
    useState<ExerciseCategory>("pain");

  const activeCat = EXERCISE_CATEGORIES.find(
    (c) => c.key === activeExCategory,
  )!;

  return (
    <Layout>
      <div className="flex flex-col gap-5 animate-fade-in-up">
        {/* Header */}
        <div className="pt-2">
          <h1 className="text-2xl font-bold text-foreground font-display">
            Self-Care Hub
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Your complete wellness guide
          </p>
        </div>

        {/* Main tab bar */}
        <div
          className="grid grid-cols-3 gap-1 bg-card rounded-2xl p-1.5 border border-border/50 card-elevated"
          role="tablist"
          aria-label="Self-care sections"
        >
          {MAIN_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.key}
              onClick={() => setActiveTab(tab.key)}
              data-ocid={`main-tab-${tab.key}`}
              className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-sm font-semibold transition-smooth ${
                activeTab === tab.key
                  ? "gradient-rose text-white shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* ─── Exercise Tab ─── */}
        {activeTab === "exercise" && (
          <div className="flex flex-col gap-5 animate-fade-in">
            {/* Category selector */}
            <div
              className="grid grid-cols-3 gap-2"
              role="tablist"
              aria-label="Exercise categories"
            >
              {EXERCISE_CATEGORIES.map((cat) => {
                const isActive = activeExCategory === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveExCategory(cat.key)}
                    data-ocid={`exercise-cat-${cat.key}`}
                    className={`flex flex-col items-center gap-1 py-3 px-2 rounded-xl border text-xs font-semibold transition-smooth ${
                      isActive
                        ? "text-white shadow-md border-transparent"
                        : "bg-card text-muted-foreground border-border hover:border-primary/30 hover:bg-muted/30"
                    }`}
                    style={
                      isActive
                        ? { background: cat.color, borderColor: cat.color }
                        : undefined
                    }
                  >
                    <span className="text-xl">{cat.icon}</span>
                    <span className="leading-tight text-center">
                      {cat.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Category hero */}
            <div
              className="rounded-2xl p-4 border border-border/40"
              style={{ background: `${activeCat.color}12` }}
            >
              <div className="flex items-center gap-3">
                <span className="text-3xl">{activeCat.icon}</span>
                <div>
                  <h2 className="text-lg font-bold text-foreground font-display">
                    {activeCat.label}
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {activeCat.tagline}
                  </p>
                </div>
                <span
                  className="ml-auto text-xs font-semibold px-2 py-1 rounded-lg text-white shrink-0"
                  style={{ background: activeCat.color }}
                >
                  {activeCat.exercises.length} videos
                </span>
              </div>
            </div>

            {/* Exercise grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {activeCat.exercises.map((ex) => (
                <ExerciseCard
                  key={ex.videoId + ex.title}
                  exercise={ex}
                  accent={activeCat.color}
                />
              ))}
            </div>
          </div>
        )}

        {/* ─── Hygiene Tab ─── */}
        {activeTab === "hygiene" && (
          <div className="flex flex-col gap-4 animate-fade-in">
            <div className="rounded-2xl p-4 bg-primary/5 border border-primary/20">
              <div className="flex items-center gap-3">
                <span className="text-2xl">🌿</span>
                <div>
                  <h2 className="text-base font-bold text-foreground font-display">
                    Hygiene Education
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Evidence-based guidance for your wellbeing
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              {HYGIENE_SECTIONS.map((section) => (
                <AccordionSection key={section.id} section={section} />
              ))}
            </div>

            <div className="rounded-2xl p-4 bg-muted/40 border border-border/40 text-center">
              <p className="text-xs text-muted-foreground leading-relaxed">
                These tips are for general wellness awareness. Always consult a
                healthcare professional for personal medical advice. 💕
              </p>
            </div>
          </div>
        )}

        {/* ─── Knowledge Tab ─── */}
        {activeTab === "knowledge" && (
          <div className="flex flex-col gap-4 animate-fade-in">
            <div className="rounded-2xl p-4 bg-primary/5 border border-primary/20">
              <div className="flex items-center gap-3">
                <span className="text-2xl">📚</span>
                <div>
                  <h2 className="text-base font-bold text-foreground font-display">
                    Knowledge Center
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Tap any card to explore the topic
                  </p>
                </div>
                <span className="ml-auto text-xs font-semibold bg-primary/10 text-primary px-2 py-1 rounded-lg shrink-0">
                  {KNOWLEDGE_CARDS.length} cards
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {KNOWLEDGE_CARDS.map((card) => (
                <KnowledgeCardItem key={card.id} card={card} />
              ))}
            </div>

            <div className="rounded-2xl p-4 bg-muted/40 border border-border/40 text-center">
              <p className="text-xs text-muted-foreground leading-relaxed">
                Knowledge is the first step to self-care. Keep learning, keep
                thriving. 🌸
              </p>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
