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

const QNA: QnAPair[] = [
  {
    keywords: ["period", "menstrual cycle", "cycle length"],
    response:
      "A typical menstrual cycle lasts between 21 to 35 days, with an average of 28 days. The cycle begins on the first day of your period and ends the day before your next period starts. Cycle length can vary naturally from month to month — mild variation is completely normal. 🌸",
  },
  {
    keywords: ["ovulation", "ovulate", "fertile"],
    response:
      "Ovulation typically occurs around day 14 of a 28-day cycle. Your fertile window spans 5–6 days around ovulation — roughly days 10 to 17. Signs include mild pelvic pain (mittelschmerz), increased clear and stretchy discharge, and a slight rise in basal body temperature. ✨",
  },
  {
    keywords: ["pms", "premenstrual", "irritable before period"],
    response:
      "PMS (Premenstrual Syndrome) includes emotional and physical symptoms like mood swings, bloating, breast tenderness, and fatigue in the days before your period. These are caused by hormonal shifts after ovulation. Regular exercise, adequate sleep, and reducing caffeine can all help manage symptoms effectively. 💛",
  },
  {
    keywords: ["pcos", "polycystic", "irregular periods"],
    response:
      "PCOS (Polycystic Ovary Syndrome) is a hormonal condition that can cause irregular periods, excess androgens, and small cysts on the ovaries. Common signs include infrequent or prolonged periods, acne, and unexpected weight changes. PCOS is very manageable — a gynecologist can offer personalized guidance tailored to you. 💜",
  },
  {
    keywords: ["cramp", "pain", "dysmenorrhea"],
    response:
      "Menstrual cramps (dysmenorrhea) are caused by uterine contractions and are very common. Mild to moderate cramps are normal. Applying a warm heat pack to your lower abdomen, staying well-hydrated, and gentle movement can help ease discomfort. If cramps are severe and disrupt your daily activities, it's worth discussing with a healthcare provider. 🌿",
  },
  {
    keywords: ["discharge", "white discharge", "clear discharge"],
    response:
      "Vaginal discharge is a natural and healthy part of the menstrual cycle. Clear or white discharge is typically normal — it helps keep the vagina clean and naturally increases around ovulation. A change in color (yellow, green, grey), unusual odor, or altered texture may indicate an infection and warrants medical attention. 🌼",
  },
  {
    keywords: ["spotting", "light bleeding", "bleeding between periods"],
    response:
      "Spotting between periods can occur due to hormonal fluctuations, stress, missed contraceptive pills, or ovulation. Occasional spotting is usually not a cause for concern, but repeated or unexplained spotting should be evaluated by a healthcare professional to rule out any underlying causes. 🔍",
  },
  {
    keywords: ["nutrition", "food", "diet", "eat"],
    response:
      "Your nutritional needs shift beautifully across your cycle. During your period: focus on iron-rich foods (leafy greens, lentils, red meat) and stay hydrated. In the follicular phase: eat fresh fruits and light proteins. During ovulation: zinc-rich foods like seeds and seafood support hormone balance. In the luteal phase: magnesium-rich foods like dark chocolate, nuts, and bananas can ease PMS symptoms. 🥗",
  },
  {
    keywords: ["exercise", "workout", "fitness"],
    response:
      "Exercise benefits shift with your cycle. During your period, gentle yoga and walking are restorative. In the follicular phase, your energy rises — try cardio or pilates. Around ovulation, peak energy supports high-intensity workouts. In the luteal phase, calmer activities like yoga and stretching help regulate mood and energy. 🧘‍♀️",
  },
  {
    keywords: ["hygiene", "clean", "vaginal health"],
    response:
      "Good menstrual hygiene involves changing your pad or tampon every 4–6 hours, even on lighter days. Use unscented, gentle products to avoid irritation. Rinse externally with warm water — the vagina is beautifully self-cleaning and does not require internal washing. Wearing breathable cotton underwear also supports long-term vaginal health. 💧",
  },
  {
    keywords: ["pregnancy", "pregnant", "missed period"],
    response:
      "A missed or delayed period can result from many factors: stress, significant weight changes, illness, hormonal imbalance, or pregnancy. If your period is consistently late and you are sexually active, taking a pregnancy test can provide clarity. If you notice repeated changes to your cycle, consulting a healthcare provider is the best next step. 🌱",
  },
  {
    keywords: ["hormone", "estrogen", "progesterone", "testosterone"],
    response:
      "The menstrual cycle is orchestrated by four key hormones: estrogen (drives the follicular phase and triggers ovulation), progesterone (supports the luteal phase and early pregnancy), FSH (stimulates follicle growth), and LH (triggers the egg's release). Hormonal imbalances can affect cycle regularity, mood, skin, and energy levels. 🔬",
  },
  {
    keywords: ["luteal", "luteal phase"],
    response:
      "The luteal phase begins after ovulation (around day 15) and lasts until your period starts — typically 12–14 days. Progesterone rises to prepare the uterine lining. If pregnancy does not occur, progesterone drops, triggering your period. This phase is when PMS symptoms most commonly appear, so extra self-care goes a long way. 🌙",
  },
  {
    keywords: ["follicular", "follicular phase"],
    response:
      "The follicular phase starts on day 1 of your period and continues until ovulation. Estrogen rises, a follicle matures in your ovary, and the uterine lining rebuilds. Energy and mood often improve noticeably during this phase — many people feel their best in the week after their period ends. Embrace that energy! ☀️",
  },
];

const FALLBACK =
  "I focus on women's health topics. Let me assist you within that area. You can ask me about your menstrual cycle, ovulation, PMS, PCOS, nutrition, hygiene, hormones, and more. 💕";

const WELCOME_TEXT =
  "Hello! I'm CyraSense's health assistant. I'm here to answer your questions about women's health — cycles, ovulation, nutrition, hygiene, and more. How can I help you today? 🌸";

const TOPIC_CHIPS = [
  {
    label: "Cycle Phases",
    query: "Tell me about cycle phases and the follicular phase",
  },
  {
    label: "Ovulation",
    query: "How does ovulation work and what is the fertile window?",
  },
  { label: "PMS", query: "What is PMS and premenstrual syndrome?" },
  { label: "PCOS", query: "What is PCOS and polycystic ovary syndrome?" },
  {
    label: "Nutrition",
    query: "What foods and diet should I follow during my cycle?",
  },
  { label: "Hygiene", query: "What are tips for vaginal health and hygiene?" },
  {
    label: "Hormones",
    query: "How do hormones like estrogen and progesterone affect my cycle?",
  },
];

function getBotResponse(input: string): string {
  const lower = input.toLowerCase();
  for (const pair of QNA) {
    if (pair.keywords.some((kw) => lower.includes(kw))) {
      return pair.response;
    }
  }
  return FALLBACK;
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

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

    const delay = 700 + Math.random() * 700;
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
        {/* Chat Header */}
        <div
          className="flex items-center gap-3 px-4 py-3 bg-card border border-border rounded-2xl mb-3 card-elevated"
          data-ocid="chatbot-header"
        >
          <div className="w-10 h-10 rounded-full gradient-rose flex items-center justify-center text-base shadow-sm flex-shrink-0">
            🌸
          </div>
          <div className="min-w-0">
            <p className="font-display font-semibold text-foreground text-sm truncate">
              CyraSense Assistant
            </p>
            <p className="text-xs text-muted-foreground">
              Women's Health Guide
            </p>
          </div>
          <div className="ml-auto flex items-center gap-1.5 flex-shrink-0">
            <span
              className="w-2 h-2 rounded-full bg-green-400 animate-pulse"
              aria-hidden="true"
            />
            <span className="text-xs text-muted-foreground">Online</span>
          </div>
        </div>

        {/* Messages area */}
        <div
          className="flex-1 overflow-y-auto rounded-2xl bg-card/50 border border-border px-3 py-4 space-y-4"
          data-ocid="chatbot-messages"
        >
          {messages.map((msg) => (
            <div
              key={msg.id}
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
                className={`flex flex-col gap-1 max-w-[78%] ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`px-4 py-3 rounded-2xl text-sm leading-relaxed break-words ${
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground rounded-br-sm"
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
          ))}

          {/* Topic chips below welcome message */}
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
            <div className="flex items-end gap-2 animate-fade-in">
              <div
                className="w-8 h-8 rounded-full gradient-rose flex-shrink-0 flex items-center justify-center text-sm shadow-sm"
                aria-hidden="true"
              >
                🌸
              </div>
              <div className="px-4 py-3 rounded-2xl rounded-bl-sm bg-card border border-border card-elevated">
                <div
                  className="flex items-center gap-1"
                  aria-label="Assistant is typing"
                >
                  <span
                    className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce"
                    style={{ animationDelay: "0ms" }}
                  />
                  <span
                    className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce"
                    style={{ animationDelay: "150ms" }}
                  />
                  <span
                    className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce"
                    style={{ animationDelay: "300ms" }}
                  />
                </div>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Disclaimer */}
        <p className="text-[10px] text-muted-foreground text-center py-1.5">
          Informational guidance only — not medical diagnosis.
        </p>

        {/* Input bar */}
        <div
          className="flex items-center gap-2 bg-card border border-border rounded-2xl px-3 py-2.5"
          data-ocid="chatbot-input-bar"
        >
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask me about your health…"
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none min-w-0"
            aria-label="Chat message input"
            data-ocid="chatbot-input"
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
