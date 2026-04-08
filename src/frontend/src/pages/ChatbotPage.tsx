import { useEffect, useRef, useState } from "react";
import { Layout } from "../components/Layout";

interface Message {
  id: string;
  role: "user" | "bot";
  text: string;
  timestamp: Date;
}

interface QnAPair {
  keywords: string[];
  response: string;
}

// ── Knowledge Base ────────────────────────────────────────────────────────────
const QNA: QnAPair[] = [
  // PERIOD & CYCLE
  {
    keywords: [
      "how long is a normal period",
      "how long period last",
      "period duration",
      "period days",
    ],
    response:
      "A typical period lasts 3–7 days, though anywhere from 2–8 days can be normal. Everyone's body is a little different! 🌸",
  },
  {
    keywords: [
      "normal cycle length",
      "how long is a cycle",
      "cycle 28 days",
      "cycle length",
    ],
    response:
      "A typical menstrual cycle is 21–35 days. The average is 28 days, but everyone's is unique to them. 💕",
  },
  {
    keywords: ["period late", "period delayed", "late period", "missed period"],
    response:
      "Periods can be late due to stress, changes in weight, intense exercise, illness, travel, or hormonal changes. If it's more than a week late and you're concerned, a home test or doctor visit can provide clarity. 🌿",
  },
  {
    keywords: ["period early", "period came early", "early period"],
    response:
      "Periods can arrive a bit early due to stress, hormonal fluctuations, or changes in routine. Occasional variation of a few days is completely normal. 💛",
  },
  {
    keywords: ["irregular period", "irregular cycle", "what causes irregular"],
    response:
      "Irregular periods can be caused by stress, PCOS, thyroid issues, significant weight changes, over-exercise, or hormonal imbalances. Tracking your cycle helps identify patterns. 📅",
  },
  {
    keywords: ["what is pcos", "pcos meaning", "polycystic ovary"],
    response:
      "PCOS (Polycystic Ovary Syndrome) is a hormonal condition affecting some women. Signs include irregular periods, excess androgen, and small cysts on ovaries. It's very manageable with the right support! 💜",
  },
  {
    keywords: [
      "how do i know if i have pcos",
      "do i have pcos",
      "pcos symptoms",
      "pcos signs",
    ],
    response:
      "Signs of PCOS can include irregular or missed periods, weight gain, acne, excess hair growth, and difficulty conceiving. A doctor can diagnose PCOS through blood tests and ultrasound. 🔍",
  },
  {
    keywords: [
      "painful period",
      "painful periods",
      "why periods painful",
      "period pain cause",
    ],
    response:
      "Cramping happens when your uterus contracts to shed its lining. Mild to moderate pain is normal. Heat therapy, gentle exercise, and staying hydrated can help. Severe pain that disrupts daily life is worth discussing with a doctor. 🌿",
  },

  // OVULATION
  {
    keywords: [
      "when do i ovulate",
      "when does ovulation happen",
      "ovulation timing",
    ],
    response:
      "Ovulation typically happens around day 14 of a 28-day cycle — roughly in the middle. Signs include a slight rise in temperature, clear egg-white discharge, and sometimes mild cramping. ✨",
  },
  {
    keywords: ["what is ovulation", "ovulation meaning", "how ovulation works"],
    response:
      "Ovulation is when one of your ovaries releases an egg. It typically happens once per cycle and is your most fertile time. The egg can be fertilized for about 12–24 hours after release. 🌸",
  },
  {
    keywords: ["fertile window", "fertile days", "fertility window"],
    response:
      "Your fertile window is approximately days 10–16 of a 28-day cycle (around 5 days before ovulation and 1 day after). Sperm can survive up to 5 days, making this the window of highest conception chance. 💕",
  },
  {
    keywords: [
      "how to track ovulation",
      "track ovulation",
      "ovulation tracking",
    ],
    response:
      "You can track ovulation by monitoring basal body temperature (it rises slightly), cervical mucus (becomes clear and stretchy), ovulation predictor kits, or apps like CyraSense that predict based on your cycle data! 📱",
  },

  // PREGNANCY
  {
    keywords: ["am i pregnant", "could i be pregnant"],
    response:
      "I can't determine that for you, but common early signs include a missed period, mild cramping, breast tenderness, fatigue, and nausea. A home pregnancy test is the most reliable first step. 💕",
  },
  {
    keywords: [
      "early signs of pregnancy",
      "pregnancy symptoms",
      "signs of pregnancy",
    ],
    response:
      "Early pregnancy signs can include a missed or late period, fatigue, tender breasts, mild nausea, light spotting (implantation), and frequent urination. A pregnancy test confirms this. 🌱",
  },
  {
    keywords: [
      "pregnancy test",
      "when to take pregnancy test",
      "how soon pregnancy test",
    ],
    response:
      "Home pregnancy tests are most accurate from the first day of a missed period. Some sensitive tests can detect pregnancy a few days earlier. 🩺",
  },
  {
    keywords: ["implantation bleeding", "implantation spotting"],
    response:
      "Implantation bleeding is light spotting that can occur about 10–14 days after conception when the fertilized egg attaches to the uterus. It's usually lighter and shorter than a period. 🌸",
  },

  // SYMPTOMS
  {
    keywords: ["bloating during period", "why am i bloated", "period bloating"],
    response:
      "Hormonal changes, particularly prostaglandins, cause water retention and gas during menstruation. Reducing salt and caffeine, staying hydrated, and gentle movement can help reduce bloating. 💧",
  },
  {
    keywords: [
      "headache during period",
      "period headache",
      "hormonal headache",
    ],
    response:
      "Hormonal headaches are common, often triggered by the drop in estrogen before or during your period. Staying hydrated, managing stress, and regular sleep can help. 💆‍♀️",
  },
  {
    keywords: [
      "tired during period",
      "fatigue period",
      "exhausted period",
      "why so tired",
    ],
    response:
      "Fatigue during menstruation is very common! Your body is working hard. Iron loss, hormonal shifts, and disrupted sleep all contribute. Iron-rich foods and adequate rest help. 💛",
  },
  {
    keywords: ["what is pms", "pms symptoms", "premenstrual syndrome"],
    response:
      "PMS (Premenstrual Syndrome) refers to physical and emotional symptoms in the 1–2 weeks before your period. Common symptoms include mood changes, bloating, breast tenderness, and fatigue. It's very common and manageable! 🌸",
  },
  {
    keywords: ["what is pmdd", "pmdd symptoms", "premenstrual dysphoric"],
    response:
      "PMDD (Premenstrual Dysphoric Disorder) is a more severe form of PMS where mood symptoms significantly affect daily life. If PMS feels overwhelming, speaking with a doctor about PMDD is a good step. 💜",
  },
  {
    keywords: [
      "spotting between periods",
      "bleeding between periods",
      "mid cycle spotting",
    ],
    response:
      "Spotting between periods can be due to ovulation, hormonal changes, starting/changing contraception, or stress. Occasional spotting is often normal, but frequent or unusual spotting is worth discussing with a doctor. 🔍",
  },
  {
    keywords: [
      "breast tenderness",
      "sore breasts before period",
      "tender breasts",
    ],
    response:
      "Yes! Breast tenderness is very common in the week or two before your period due to hormonal fluctuations. A supportive bra and reducing caffeine can help. 💕",
  },
  {
    keywords: ["cramp", "cramping", "menstrual cramp", "pain relief period"],
    response:
      "Menstrual cramps are caused by uterine contractions. Heat packs, staying hydrated, gentle yoga, and over-the-counter pain relief can help ease cramps. If they're severe or debilitating, do check with a healthcare provider. 🌿",
  },

  // HYGIENE
  {
    keywords: ["how often change pad", "change pad", "pad hygiene"],
    response:
      "Pads should be changed every 4–6 hours, or sooner if heavily saturated. At night, use an overnight pad designed for longer wear. 🌸",
  },
  {
    keywords: ["how long wear tampon", "tampon duration", "tampon hours"],
    response:
      "Tampons should be worn for no more than 8 hours to reduce the risk of TSS (Toxic Shock Syndrome). Change every 4–6 hours, or when saturated. 💧",
  },
  {
    keywords: ["menstrual cup", "how to use cup", "cup hygiene"],
    response:
      "A menstrual cup is inserted folded and opens inside to form a seal. It can be worn for up to 12 hours. Empty, rinse with clean water, and reinsert. Sterilize between cycles by boiling. ♻️",
  },
  {
    keywords: [
      "vaginal discharge",
      "discharge normal",
      "white discharge",
      "clear discharge",
    ],
    response:
      "Yes! Vaginal discharge is a natural part of your cycle. It changes throughout the month — from minimal after your period, to clear and stretchy around ovulation. What's not normal: strong odor, yellow/green color, or itching. 🌼",
  },

  // NUTRITION
  {
    keywords: ["eat during period", "food during period", "what to eat period"],
    response:
      "During your period, iron-rich foods (leafy greens, lentils, red meat) help replenish what's lost. Magnesium-rich foods (dark chocolate, bananas, nuts) can ease cramps. Stay hydrated and limit salt and caffeine. 🥗",
  },
  {
    keywords: ["foods help cramps", "food for cramps", "cramp relief food"],
    response:
      "Foods that can help with cramps: bananas (magnesium), turmeric (anti-inflammatory), ginger tea, dark chocolate, leafy greens, and omega-3 rich foods like salmon. Avoid excess caffeine and salty snacks. 🍫",
  },
  {
    keywords: [
      "vitamins period pain",
      "vitamins for period",
      "supplements period",
    ],
    response:
      "Magnesium can reduce cramp severity. Vitamin D supports hormonal balance. Omega-3 fatty acids have anti-inflammatory effects. Vitamin B6 helps with PMS mood symptoms. Always talk to a doctor before starting supplements. 💊",
  },
  {
    keywords: [
      "caffeine period",
      "coffee period",
      "does caffeine affect period",
    ],
    response:
      "Caffeine can worsen cramps and breast tenderness for some people. It may also affect sleep and hormone balance. Reducing caffeine during your luteal phase and period can help some people feel better. ☕",
  },

  // EXERCISE
  {
    keywords: [
      "exercise during period",
      "workout period",
      "can i exercise period",
    ],
    response:
      "Absolutely! Light exercise like yoga, walking, and stretching can actually reduce cramps and improve mood. Listen to your body — some days you'll feel great for a workout, others call for gentle movement. 🧘‍♀️",
  },
  {
    keywords: [
      "best exercise period",
      "exercise for period",
      "what exercise period",
    ],
    response:
      "Gentle yoga (child's pose, butterfly pose), walking, and light stretching are great during menstruation. Avoid very high-intensity exercise if you're experiencing significant cramping. 🌿",
  },
  {
    keywords: ["exercise pms", "workout pms", "exercise help pms"],
    response:
      "Yes! Regular exercise, especially aerobic activity, can significantly reduce PMS symptoms including mood changes, bloating, and fatigue. Even 20–30 minutes of movement helps. 💪",
  },

  // GENERAL WELLNESS
  {
    keywords: [
      "stress affect period",
      "stress period",
      "how stress affects cycle",
    ],
    response:
      "Stress triggers cortisol release, which can disrupt the hormonal signals that regulate your cycle. This can cause late periods, shorter cycles, or missed periods. Managing stress with sleep, movement, and relaxation helps. 🧘",
  },
  {
    keywords: ["how much sleep", "sleep women", "sleep health"],
    response:
      "Most adults need 7–9 hours of sleep. During your luteal phase and period, you may need a little extra. Good sleep helps regulate hormones, mood, and energy. 🌙",
  },
  {
    keywords: ["how to track cycle", "track my period", "cycle tracking"],
    response:
      "The easiest way is to note the first day of each period. Over time, you can identify your average cycle length. CyraSense helps predict your phases, fertile window, and next period based on your data! 📅",
  },
  {
    keywords: ["healthy bmi", "bmi women", "healthy weight"],
    response:
      "A healthy BMI is generally considered 18.5–24.9. However, BMI is just one measure — muscle mass, bone density, and individual factors matter too. Focus on how you feel, not just a number. 💕",
  },

  // HORMONES & PHASES
  {
    keywords: ["hormone", "estrogen", "progesterone", "hormonal balance"],
    response:
      "The menstrual cycle is orchestrated by four key hormones: estrogen (drives the follicular phase), progesterone (supports the luteal phase), FSH (stimulates follicle growth), and LH (triggers ovulation). Imbalances can affect cycle regularity, mood, skin, and energy. 🔬",
  },
  {
    keywords: ["luteal phase", "luteal"],
    response:
      "The luteal phase begins after ovulation and lasts until your period starts — typically 12–14 days. Progesterone rises to prepare the uterine lining. This phase is when PMS symptoms most commonly appear, so extra self-care goes a long way. 🌙",
  },
  {
    keywords: ["follicular phase", "follicular"],
    response:
      "The follicular phase starts on day 1 of your period and continues until ovulation. Estrogen rises, a follicle matures, and the uterine lining rebuilds. Energy and mood often improve noticeably — many people feel their best in the week after their period ends. ☀️",
  },
];

// ── Keyword categories for off-topic detection ────────────────────────────────
const HEALTH_KEYWORDS = [
  "period",
  "cycle",
  "menstrual",
  "menstruation",
  "ovulat",
  "fertil",
  "pms",
  "pmdd",
  "pcos",
  "cramp",
  "bleed",
  "spotting",
  "discharge",
  "hormone",
  "estrogen",
  "progesterone",
  "pregnancy",
  "pregnant",
  "implantation",
  "luteal",
  "follicular",
  "ovary",
  "uterus",
  "vagina",
  "hygiene",
  "tampon",
  "pad",
  "cup",
  "nutrition",
  "iron",
  "magnesium",
  "vitamin",
  "supplement",
  "exercise",
  "yoga",
  "fitness",
  "sleep",
  "stress",
  "mood",
  "bloat",
  "fatigue",
  "tired",
  "headache",
  "breast",
  "caffeine",
  "food",
  "eat",
  "diet",
  "bmi",
  "weight",
  "health",
  "pain",
  "symptom",
  "test",
  "doctor",
  "gynaecologist",
  "gynecologist",
  "delay",
  "late",
  "early",
  "irregular",
  "track",
  "log",
  "cyrasense",
];

const GREETINGS = [
  "hi",
  "hello",
  "hey",
  "hii",
  "good morning",
  "good evening",
  "namaste",
];
const THANKS = ["thanks", "thank you", "thank u", "thx", "ty"];

const GREETING_RESPONSE =
  "Hello! I'm Cyra, your health companion 💕 I'm here to help with questions about your menstrual health, cycle, nutrition, and wellness. What would you like to know? 🌸";

const THANKS_RESPONSE =
  "You're so welcome! Take care of yourself — you deserve it. 🌸 Is there anything else I can help you with?";

const WELCOME_TEXT =
  "Hi! I'm Cyra, your health companion. I'm here to help with questions about your menstrual health, cycle, nutrition, and wellness. What would you like to know? 🌸";

const FALLBACK =
  "I'm specialized in women's health topics. I'm not the best resource for that, but I'm happy to help with anything about your cycle, symptoms, or wellness! 💕";

const TOPIC_CHIPS = [
  { label: "Period Basics", query: "how long is a normal period" },
  { label: "Ovulation", query: "what is ovulation and when does it happen" },
  { label: "PMS", query: "what is pms and premenstrual syndrome" },
  { label: "PCOS", query: "what is pcos polycystic ovary" },
  { label: "Cramps", query: "why are my periods painful cramp relief" },
  { label: "Nutrition", query: "what should i eat during my period food" },
  { label: "Hygiene", query: "how often change pad tampon hygiene" },
  { label: "Pregnancy", query: "early signs of pregnancy symptoms" },
];

// ── Response engine ───────────────────────────────────────────────────────────
function getBotResponse(input: string): string {
  const lower = input.toLowerCase().trim();

  if (GREETINGS.some((g) => lower === g || lower.startsWith(`${g} `))) {
    return GREETING_RESPONSE;
  }
  if (THANKS.some((t) => lower.includes(t))) {
    return THANKS_RESPONSE;
  }

  // Check QnA knowledge base
  for (const pair of QNA) {
    if (pair.keywords.some((kw) => lower.includes(kw.toLowerCase()))) {
      return pair.response;
    }
  }

  // Off-topic check: if no health keywords found, return polite refusal
  const hasHealthContext = HEALTH_KEYWORDS.some((kw) => lower.includes(kw));
  if (!hasHealthContext) {
    return FALLBACK;
  }

  // Fallback for health-adjacent but unmatched queries
  return "That's a great question! I'm best equipped to help with menstrual cycles, ovulation, symptoms, nutrition, hygiene, and general women's wellness. Could you rephrase so I can give you the most helpful answer? 🌸";
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function ChatbotPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "bot",
      text: WELCOME_TEXT,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll on every message/typing change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isTyping]);

  function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || isTyping) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    const delay = 600 + Math.random() * 500;
    setTimeout(() => {
      const botMsg: Message = {
        id: `b-${Date.now()}`,
        role: "bot",
        text: getBotResponse(trimmed),
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, delay);
  }

  function handleSend() {
    sendMessage(input);
    inputRef.current?.focus();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  const showChips = messages.length === 1;

  return (
    <Layout>
      <div
        className="flex flex-col animate-fade-in-up"
        style={{ height: "calc(100dvh - 7rem)" }}
      >
        {/* ── Chat Header ──────────────────────────────────────── */}
        <div
          className="flex items-center gap-3 px-4 py-3 bg-card border border-border rounded-2xl mb-3 card-elevated flex-shrink-0"
          data-ocid="chatbot-header"
        >
          {/* Cyra avatar */}
          <div className="relative flex-shrink-0">
            <div className="w-11 h-11 rounded-full gradient-rose flex items-center justify-center text-lg shadow-sm">
              🌸
            </div>
            <span
              className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-green-400 border-2 border-card"
              aria-hidden="true"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-display font-semibold text-foreground text-sm">
              Cyra — Health Companion
            </p>
            <p className="text-xs text-muted-foreground truncate">
              Women's Health · Cycle · Wellness
            </p>
          </div>
          <div className="flex-shrink-0 text-right">
            <span className="text-xs text-green-600 font-medium">Online</span>
            <p className="text-[10px] text-muted-foreground">Always here 💕</p>
          </div>
        </div>

        {/* ── Messages area ────────────────────────────────────── */}
        <div
          className="flex-1 overflow-y-auto rounded-2xl bg-card/40 border border-border px-3 py-4 space-y-4 min-h-0"
          data-ocid="chatbot-messages"
        >
          {messages.map((msg) => (
            <MessageBubble key={msg.id} msg={msg} />
          ))}

          {/* Topic chips below welcome */}
          {showChips && (
            <div
              className="flex flex-wrap gap-2 pt-1 animate-fade-in"
              data-ocid="chatbot-chips"
            >
              {TOPIC_CHIPS.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => sendMessage(chip.query)}
                  className="px-3 py-1.5 rounded-full text-xs font-medium bg-secondary border border-border text-secondary-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary transition-smooth cursor-pointer"
                  data-ocid={`chip-${chip.label.toLowerCase().replace(/\s/g, "-")}`}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          )}

          {/* Typing indicator */}
          {isTyping && (
            <div
              className="flex items-end gap-2 animate-fade-in"
              aria-live="polite"
            >
              <div
                className="w-8 h-8 rounded-full gradient-rose flex-shrink-0 flex items-center justify-center text-sm shadow-sm"
                aria-hidden="true"
              >
                🌸
              </div>
              <div className="px-4 py-3 rounded-2xl rounded-bl-sm bg-card border border-border card-elevated">
                <div
                  className="flex items-center gap-1"
                  aria-label="Cyra is typing"
                >
                  <span
                    className="w-2 h-2 rounded-full bg-primary animate-bounce"
                    style={{ animationDelay: "0ms" }}
                  />
                  <span
                    className="w-2 h-2 rounded-full bg-primary animate-bounce"
                    style={{ animationDelay: "150ms" }}
                  />
                  <span
                    className="w-2 h-2 rounded-full bg-primary animate-bounce"
                    style={{ animationDelay: "300ms" }}
                  />
                </div>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* ── Disclaimer ───────────────────────────────────────── */}
        <p className="text-[10px] text-muted-foreground text-center py-1.5 flex-shrink-0">
          🔒 Informational guidance only — not a medical diagnosis. Always
          consult a healthcare professional.
        </p>

        {/* ── Input bar ────────────────────────────────────────── */}
        <div
          className="flex items-center gap-2 bg-card border border-border rounded-2xl px-3 py-2.5 flex-shrink-0 card-elevated"
          data-ocid="chatbot-input-bar"
        >
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask Cyra about your health…"
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none min-w-0"
            aria-label="Chat message input"
            data-ocid="chatbot-input"
            maxLength={300}
          />
          <button
            type="button"
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            aria-label="Send message"
            data-ocid="chatbot-send"
            className="w-9 h-9 rounded-xl gradient-rose flex items-center justify-center text-primary-foreground shadow-sm transition-smooth hover:opacity-90 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="w-4 h-4"
              aria-hidden="true"
            >
              <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
            </svg>
          </button>
        </div>
      </div>
    </Layout>
  );
}

// ── Sub-component: MessageBubble ──────────────────────────────────────────────
function MessageBubble({ msg }: { msg: Message }) {
  return (
    <div
      className={`flex items-end gap-2 animate-fade-in-up ${
        msg.role === "user" ? "flex-row-reverse" : "flex-row"
      }`}
    >
      {/* Bot avatar */}
      {msg.role === "bot" && (
        <div
          className="w-8 h-8 rounded-full gradient-rose flex-shrink-0 flex items-center justify-center text-sm shadow-sm"
          aria-hidden="true"
        >
          🌸
        </div>
      )}

      <div
        className={`flex flex-col gap-1 max-w-[80%] ${
          msg.role === "user" ? "items-end" : "items-start"
        }`}
      >
        {msg.role === "bot" && (
          <span className="text-[10px] text-muted-foreground font-medium px-1">
            Cyra
          </span>
        )}
        <div
          className={`px-4 py-3 rounded-2xl text-sm leading-relaxed break-words ${
            msg.role === "user"
              ? "gradient-rose text-primary-foreground rounded-br-sm shadow-sm"
              : "bg-card border border-border text-card-foreground rounded-bl-sm card-elevated"
          }`}
        >
          {msg.text}
        </div>
        <span className="text-[10px] text-muted-foreground px-1">
          {formatTime(msg.timestamp)}
        </span>
      </div>

      {/* User avatar */}
      {msg.role === "user" && (
        <div
          className="w-8 h-8 rounded-full bg-secondary flex-shrink-0 flex items-center justify-center text-sm border border-border"
          aria-hidden="true"
        >
          👤
        </div>
      )}
    </div>
  );
}
