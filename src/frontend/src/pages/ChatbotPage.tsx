import { useEffect, useRef, useState } from "react";
import { Layout } from "../components/Layout";
import {
  PHASE_EMOJIS,
  PHASE_LABELS,
  getCurrentPhaseInfo,
} from "../lib/cycleUtils";
import { getCurrentUserId, getProfile } from "../lib/storage";
import { getCycles } from "../lib/storage";
import type { CyclePhase } from "../types";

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

// ── Phase-specific tips ────────────────────────────────────────────────────────
const PHASE_TIPS: Record<CyclePhase, string> = {
  menstrual:
    "Stay hydrated, rest well, and honor your body's need for recovery today. 🌙",
  follicular:
    "Great time for new activities! Your energy is building — try something new. 🌱",
  ovulation:
    "You're at peak energy! Social activities and challenging workouts feel great now. ✨",
  luteal:
    "Focus on self-care. Gentle exercise, warm foods, and early sleep support you best. 🍂",
};

// ── localStorage helpers ───────────────────────────────────────────────────────
function getChatKey(userId: string): string {
  return `cyrasense_chat_${userId}`;
}

function loadChatHistory(userId: string): Message[] {
  try {
    const raw = localStorage.getItem(getChatKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Array<{
      id: string;
      role: "user" | "bot";
      text: string;
      timestamp: string;
    }>;
    return parsed.map((m) => ({ ...m, timestamp: new Date(m.timestamp) }));
  } catch {
    return [];
  }
}

function saveChatHistory(userId: string, messages: Message[]): void {
  try {
    const trimmed = messages.slice(-50);
    localStorage.setItem(getChatKey(userId), JSON.stringify(trimmed));
  } catch {
    // storage unavailable
  }
}

function clearChatHistory(userId: string): void {
  localStorage.removeItem(getChatKey(userId));
}

// ── Knowledge Base ─────────────────────────────────────────────────────────────
const QNA: QnAPair[] = [
  // ── PERIOD & CYCLE BASICS ─────────────────────────────────────────────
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
      "pcos management",
      "managing pcos",
      "pcos diet",
      "pcos lifestyle",
      "treat pcos",
    ],
    response:
      "PCOS is managed through lifestyle changes: a low-glycemic diet (less refined sugar, more whole grains), regular moderate exercise, stress reduction, and sometimes medication prescribed by a doctor. Small, consistent changes make a real difference! 💪",
  },
  {
    keywords: [
      "pcos weight",
      "pcos acne",
      "pcos hair growth",
      "pcos hair loss",
    ],
    response:
      "PCOS-related symptoms like weight gain, acne, and hair changes are caused by elevated androgens. A balanced diet, exercise, and speaking with a healthcare provider about management options can help address these. You're not alone! 💕",
  },
  {
    keywords: [
      "pcos diagnosis",
      "diagnose pcos",
      "pcos blood test",
      "pcos ultrasound",
    ],
    response:
      "PCOS is typically diagnosed by a gynaecologist using a combination of symptom history, a blood test (to check hormone levels), and a pelvic ultrasound. If you suspect PCOS, booking an appointment with a women's health specialist is a great first step. 🩺",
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

  // ── OVULATION ───────────────────────────────────────────────────────────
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

  // ── PREGNANCY ───────────────────────────────────────────────────────────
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
      "Home pregnancy tests are most accurate from the first day of a missed period. Some sensitive tests can detect pregnancy a few days earlier. Testing first thing in the morning (when hCG levels are highest) gives the most reliable result. 🩺",
  },
  {
    keywords: ["implantation bleeding", "implantation spotting"],
    response:
      "Implantation bleeding is light spotting that can occur about 10–14 days after conception when the fertilized egg attaches to the uterus. It's usually lighter and shorter than a period — think a day or two of light pink or brown spotting. 🌸",
  },
  {
    keywords: [
      "implantation vs period",
      "spotting or period",
      "difference implantation period",
    ],
    response:
      "Implantation bleeding is typically lighter (spotting or very light flow), shorter (1–2 days), and occurs 10–14 days after conception — earlier than an expected period. Period flow is usually heavier and lasts longer. 💛",
  },
  {
    keywords: [
      "first trimester",
      "first trimester nutrition",
      "early pregnancy nutrition",
    ],
    response:
      "In the first trimester, focus on folic acid (leafy greens, fortified foods), iron, vitamin D, and staying hydrated. Small, frequent meals help with nausea. Always consult your doctor for personalised prenatal nutrition advice. 🥗",
  },
  {
    keywords: ["folic acid", "folate pregnancy", "folic acid pregnancy"],
    response:
      "Folic acid (400–800 mcg daily) is very important before and during early pregnancy — it helps prevent neural tube defects. It's found in leafy greens, legumes, and fortified cereals. Many doctors recommend a prenatal vitamin with folic acid if you're planning to conceive. 💊",
  },
  {
    keywords: ["nausea pregnancy", "morning sickness", "vomiting pregnancy"],
    response:
      "Morning sickness (nausea, sometimes vomiting) is very common in the first trimester. Eating small frequent meals, staying hydrated, eating ginger biscuits or ginger tea, and resting often helps. If it's severe, speak with a doctor. 🫚",
  },
  {
    keywords: [
      "pregnancy delay",
      "delayed period pregnancy",
      "could delay mean pregnancy",
    ],
    response:
      "A missed or delayed period can sometimes indicate pregnancy, but there are many other causes — stress, weight changes, intense exercise, or hormonal fluctuations. A home pregnancy test is the easiest way to check. If the test is positive, booking a doctor's appointment is the next step! 🌸",
  },

  // ── MENSTRUAL DISORDERS ─────────────────────────────────────────────────
  {
    keywords: [
      "endometriosis",
      "what is endometriosis",
      "endometriosis symptoms",
    ],
    response:
      "Endometriosis is a condition where tissue similar to the uterine lining grows outside the uterus. It can cause painful periods, pelvic pain, and sometimes fertility challenges. I want to be clear: only a specialist can diagnose this — if you experience severe pelvic pain, it's worth speaking with a gynaecologist. 💜",
  },
  {
    keywords: [
      "endometriosis treatment",
      "manage endometriosis",
      "endometriosis diet",
    ],
    response:
      "Endometriosis management varies per person — it may include anti-inflammatory diet choices, hormonal therapy, pain management, or surgery in some cases. A gynaecologist can create a personalised plan. Anti-inflammatory foods (turmeric, leafy greens, omega-3s) may help with symptoms. 🌿",
  },
  {
    keywords: [
      "dysmenorrhea",
      "primary dysmenorrhea",
      "secondary dysmenorrhea",
    ],
    response:
      "Dysmenorrhea is the medical term for painful periods. Primary dysmenorrhea is common period pain caused by prostaglandins. Secondary dysmenorrhea is caused by an underlying condition like endometriosis. Natural remedies include heat, yoga, anti-inflammatory foods, and staying hydrated. Severe or worsening pain warrants medical evaluation. 🌸",
  },
  {
    keywords: [
      "amenorrhea",
      "no period",
      "period stopped",
      "missing periods for months",
    ],
    response:
      "Amenorrhea (absence of periods) can have many causes: high stress, significant weight loss or gain, over-exercising, thyroid issues, or hormonal imbalances. It's important not to ignore this — speaking with a doctor can help identify the cause and find the right support. 💛",
  },
  {
    keywords: [
      "heavy period",
      "heavy bleeding",
      "too much bleeding",
      "menorrhagia",
      "heavy flow",
    ],
    response:
      "Heavier than usual periods (menorrhagia) can be caused by hormonal imbalances, fibroids, thyroid issues, or stress. If you're soaking more than one pad/tampon per hour for several hours, or passing large clots, it's wise to speak with a gynaecologist. Iron-rich foods help replenish what's lost. 🩺",
  },
  {
    keywords: ["uterine fibroids", "fibroids", "what are fibroids"],
    response:
      "Uterine fibroids are non-cancerous growths in the uterus. They're very common and often cause no symptoms. When they do, they can cause heavy periods, pelvic pressure, or frequent urination. A doctor can diagnose them via ultrasound. 🌸",
  },
  {
    keywords: [
      "thyroid period",
      "thyroid affect cycle",
      "hypothyroidism period",
    ],
    response:
      "The thyroid gland plays a key role in hormonal balance. Hypothyroidism (underactive thyroid) can cause heavier, more irregular periods, fatigue, and weight gain. Hyperthyroidism can cause lighter or missed periods. A simple blood test can check thyroid function. 🔬",
  },

  // ── SYMPTOMS ────────────────────────────────────────────────────────────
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
      "PMDD (Premenstrual Dysphoric Disorder) is a more severe form of PMS where mood symptoms significantly affect daily life — intense sadness, anxiety, or irritability. If PMS feels overwhelming and disrupts your routine, speaking with a doctor about PMDD is a compassionate and brave step. 💜",
  },
  {
    keywords: ["pms vs pmdd", "difference pms pmdd"],
    response:
      "PMS causes mild to moderate emotional and physical symptoms before your period. PMDD involves much more severe mood symptoms — severe depression, anxiety, or irritability — that significantly impact daily life. Both are real, and both deserve care. A doctor can help distinguish and manage them. 🌸",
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
  {
    keywords: [
      "mood swings period",
      "mood swings before period",
      "why moody before period",
    ],
    response:
      "Mood swings around your period are primarily caused by fluctuating estrogen and progesterone levels — they directly affect serotonin and dopamine, your feel-good brain chemicals. Knowing this can help you give yourself more grace. Self-care, regular sleep, and gentle movement help a lot! 💕",
  },
  {
    keywords: [
      "anxiety before period",
      "anxious before period",
      "period anxiety",
    ],
    response:
      "Pre-menstrual anxiety is very real and hormonally driven. The drop in progesterone and estrogen in the luteal phase can reduce GABA activity in the brain, increasing anxiety. Breathing exercises, limiting caffeine, and maintaining regular sleep can provide relief. You're not imagining it! 🌸",
  },
  {
    keywords: [
      "sleep period",
      "sleep before period",
      "insomnia period",
      "sleep disturbance period",
    ],
    response:
      "Sleep disturbances around your period are common — rising body temperature after ovulation (due to progesterone) can interfere with sleep. Creating a cool, dark sleep environment, reducing caffeine in the evening, and a relaxing bedtime routine can all help. 🌙",
  },
  {
    keywords: ["back pain period", "lower back period", "back cramp"],
    response:
      "Lower back discomfort during menstruation is caused by the same uterine contractions that create cramps — the pain can radiate to the lower back. Heat therapy (pad or warm bath), gentle stretching, child's pose, and staying hydrated all help ease this. 🧘",
  },
  {
    keywords: ["diarrhea period", "digestive period", "stomach upset period"],
    response:
      "Digestive changes around your period are caused by prostaglandins — the same hormones that trigger uterine contractions can affect the bowel. Eating light, avoiding very fatty or spicy foods, and staying hydrated helps manage this. 💧",
  },
  {
    keywords: [
      "skin changes period",
      "acne period",
      "breakout period",
      "period skin",
    ],
    response:
      "Skin changes around your period are very common! Rising androgens and falling estrogen before your period can trigger breakouts. A consistent skincare routine, staying hydrated, reducing sugar, and managing stress all support clearer skin throughout your cycle. ✨",
  },

  // ── CYCLE PHASES & WELLNESS ─────────────────────────────────────────────
  {
    keywords: [
      "menstrual phase",
      "menstrual phase tips",
      "period phase",
      "what to do during period",
    ],
    response:
      "During your menstrual phase, your body is working hard. Prioritize rest and restorative movement (gentle yoga, short walks). Eat iron-rich foods (spinach, lentils, red meat) to replenish what's lost. Stay warm, hydrated, and compassionate with yourself. 🌙",
  },
  {
    keywords: ["follicular phase", "follicular tips", "after period energy"],
    response:
      "The follicular phase (after your period, before ovulation) is your rising energy season! Estrogen increases, mood often lifts, and you may feel motivated and creative. This is a great time for new projects, social activities, or trying a new workout. 🌱",
  },
  {
    keywords: ["ovulation phase", "ovulation tips", "ovulation energy"],
    response:
      "During ovulation, estrogen peaks and you're likely feeling your most energetic and social. It's a great time for high-intensity workouts, important conversations, and creative projects. You may notice clearer skin and higher confidence too! ✨",
  },
  {
    keywords: [
      "luteal phase",
      "luteal tips",
      "before period tips",
      "pms phase",
    ],
    response:
      "The luteal phase (after ovulation, before your period) is when PMS can appear. Progesterone rises and then falls, which can cause fatigue, cravings, and mood changes. Gentle exercise, magnesium-rich foods (dark chocolate, nuts), quality sleep, and reduced stress help you navigate this phase well. 🍂",
  },
  {
    keywords: [
      "energy cycle phases",
      "energy levels cycle",
      "energy during cycle",
    ],
    response:
      "Your energy naturally shifts with your cycle: low and inward during menstruation, rising in the follicular phase, peaking around ovulation, then gradually decreasing in the luteal phase. Aligning your activities with these energy shifts can help you feel more in flow! 🌊",
  },
  {
    keywords: [
      "eat menstrual phase",
      "food menstrual",
      "what to eat period phase",
    ],
    response:
      "During your menstrual phase, focus on: 🥬 Iron-rich foods (spinach, lentils, red meat), 🐟 Omega-3s for anti-inflammation (salmon, walnuts), 🍫 Magnesium-rich foods (dark chocolate, nuts) to ease cramps, and 💧 Plenty of warm fluids. Avoid excess salt (causes bloating) and caffeine (worsens cramps). 🥗",
  },
  {
    keywords: [
      "eat follicular phase",
      "food follicular",
      "what to eat follicular",
    ],
    response:
      "In the follicular phase, estrogen rises and your digestion tends to be stronger. Light, nourishing foods work well: eggs, fermented foods (yogurt, kimchi), leafy greens, and fresh fruits. It's a good time to experiment with lighter, energizing meals. 🥗",
  },
  {
    keywords: [
      "eat ovulation phase",
      "food ovulation",
      "what to eat ovulation",
    ],
    response:
      "Around ovulation, focus on antioxidant-rich foods to support egg health: colorful vegetables, berries, citrus fruits, and zinc-rich foods like seeds and nuts. Stay well hydrated and light on processed foods. 🍓",
  },
  {
    keywords: [
      "eat luteal phase",
      "food luteal",
      "what to eat luteal",
      "pms food",
    ],
    response:
      "During the luteal phase, magnesium-rich foods (dark chocolate, nuts, seeds, leafy greens) help ease PMS symptoms. Complex carbs stabilize mood and energy. Vitamin B6 (bananas, poultry) helps with mood. Reduce caffeine, alcohol, and salty snacks, which can worsen bloating and anxiety. 🍌",
  },
  {
    keywords: [
      "exercise follicular",
      "workout follicular",
      "exercise after period",
    ],
    response:
      "The follicular phase is your power phase for exercise! Higher estrogen supports strength and endurance. This is a great time for HIIT, running, strength training, or trying a new fitness class. Your body is primed for it! 🏃‍♀️",
  },
  {
    keywords: ["exercise ovulation phase", "workout ovulation"],
    response:
      "Around ovulation, you're at peak energy. High-intensity workouts, team sports, and challenging fitness goals work beautifully now. Just note that some women experience joint laxity around ovulation due to estrogen, so focus on good form. 💪",
  },
  {
    keywords: ["exercise luteal", "workout luteal", "exercise before period"],
    response:
      "In the luteal phase, energy may dip as progesterone rises. Switch to moderate-intensity activities: yoga, pilates, swimming, or steady-state cardio. Strength training at moderate weight is still beneficial. Honor your body if it needs rest too! 🧘",
  },
  {
    keywords: [
      "skin phases",
      "skin follicular",
      "skin ovulation",
      "skin luteal",
    ],
    response:
      "Your skin changes with your cycle: it may glow around ovulation (peak estrogen), experience dryness in early follicular phase, and break out pre-period (rising androgens). Adjusting your skincare routine to your cycle phase can make a big difference! ✨",
  },
  {
    keywords: ["emotions per phase", "emotional phases", "moods cycle phases"],
    response:
      "Hormones influence emotions throughout your cycle: 🌙 Menstrual: introspective, lower energy. 🌱 Follicular: optimistic, motivated. ✨ Ovulation: social, confident. 🍂 Luteal: reflective, potentially irritable or anxious. Understanding these patterns helps you plan, not fight, your natural rhythms. 💕",
  },

  // ── HYGIENE DEEP DIVE ───────────────────────────────────────────────────
  {
    keywords: ["how often change pad", "change pad", "pad hygiene"],
    response:
      "Pads should be changed every 4–6 hours, or sooner if heavily saturated. At night, use an overnight pad designed for longer wear. Regular changes prevent odor and reduce skin irritation. 🌸",
  },
  {
    keywords: [
      "how long wear tampon",
      "tampon duration",
      "tampon hours",
      "change tampon",
    ],
    response:
      "Tampons should be worn for no more than 8 hours to reduce the risk of TSS (Toxic Shock Syndrome). Change every 4–6 hours, or when saturated. Never wear a tampon overnight if sleeping more than 8 hours. 💧",
  },
  {
    keywords: ["tss", "toxic shock syndrome", "tampon tss", "tss symptoms"],
    response:
      "TSS (Toxic Shock Syndrome) is a rare but serious bacterial infection linked to tampon use. Reduce risk by: changing tampons every 4–8 hours, using the lowest absorbency needed, and alternating with pads. Symptoms (sudden fever, rash, vomiting) require immediate medical attention. 🩺",
  },
  {
    keywords: [
      "menstrual cup",
      "how to use cup",
      "cup hygiene",
      "menstrual cup sterilize",
    ],
    response:
      "A menstrual cup is inserted folded and opens inside to form a seal. It can be worn for up to 12 hours. Empty, rinse with clean water, and reinsert. Between cycles, sterilize by boiling in water for 5–10 minutes. It's eco-friendly and cost-effective! ♻️",
  },
  {
    keywords: ["period underwear", "period panties", "reusable period"],
    response:
      "Period underwear is a reusable option that absorbs menstrual flow. Wash in cold water after each use, then machine wash. Avoid fabric softener (reduces absorbency). They last 2–5 years with proper care and are great for light days or as backup. 💕",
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
  {
    keywords: [
      "intimate hygiene",
      "vaginal hygiene",
      "cleaning vagina",
      "intimate wash",
    ],
    response:
      "The vagina is self-cleaning! You only need to wash the external vulva area with warm water. Avoid scented soaps, douches, or harsh products — these disrupt the natural pH balance and healthy bacteria. Wear breathable cotton underwear for best hygiene. 💕",
  },
  {
    keywords: [
      "discharge before period",
      "discharge after period",
      "discharge change",
    ],
    response:
      "Discharge naturally changes throughout your cycle: minimal after your period → watery in follicular phase → clear, stretchy (egg-white) around ovulation → thicker, creamier in luteal phase → minimal before your period starts. This is completely normal! 🌸",
  },
  {
    keywords: ["panty liner", "liner when to use", "liner vs pad"],
    response:
      "Panty liners are thin, designed for light discharge or spotting — not heavy period flow. They're great for the days just before or after your period, or for daily discharge management. Change every 4–6 hours or when damp. 💛",
  },

  // ── NUTRITION & DIET ────────────────────────────────────────────────────
  {
    keywords: ["eat during period", "food during period", "what to eat period"],
    response:
      "During your period, iron-rich foods (leafy greens, lentils, red meat) help replenish what's lost. Magnesium-rich foods (dark chocolate, bananas, nuts) can ease cramps. Stay hydrated and limit salt and caffeine. 🥗",
  },
  {
    keywords: ["foods help cramps", "food for cramps", "cramp relief food"],
    response:
      "Foods that can help with cramps: 🍌 bananas (magnesium), 🫚 turmeric (anti-inflammatory), 🍵 ginger tea, 🍫 dark chocolate, 🥬 leafy greens, and 🐟 omega-3 rich foods like salmon. Avoid excess caffeine and salty snacks which can worsen bloating and cramps. 🌿",
  },
  {
    keywords: [
      "vitamins period pain",
      "vitamins for period",
      "supplements period",
    ],
    response:
      "Supplements that may help: Magnesium (reduces cramp severity), Vitamin D (supports hormonal balance), Omega-3 fatty acids (anti-inflammatory), Vitamin B6 (helps PMS mood symptoms), and Iron (replenishes blood loss). Always consult a doctor before starting supplements. 💊",
  },
  {
    keywords: [
      "caffeine period",
      "coffee period",
      "does caffeine affect period",
    ],
    response:
      "Caffeine can worsen cramps and breast tenderness for some people. It may also affect sleep and hormone balance. Reducing caffeine during your luteal phase and period can help. Try switching to ginger tea or warm water with lemon! ☕",
  },
  {
    keywords: [
      "iron deficiency",
      "iron anemia",
      "anemia women",
      "low iron period",
    ],
    response:
      "Women are at higher risk of iron-deficiency anemia due to monthly blood loss. Signs include fatigue, paleness, and dizziness. Iron-rich foods: red meat, spinach, lentils, fortified cereals. Pair with Vitamin C for better absorption. A blood test can confirm iron levels. 🥬",
  },
  {
    keywords: ["foods avoid period", "avoid during period", "bad foods period"],
    response:
      "Foods to minimize during your period: ❌ Salty foods (increase bloating), ❌ Caffeine (worsens cramps, disrupts sleep), ❌ Alcohol (can worsen inflammation), ❌ Sugary foods (cause energy crashes and mood dips), ❌ Highly processed foods (increase inflammation). 🌿",
  },
  {
    keywords: ["hydration period", "water during period", "drink water period"],
    response:
      "Staying well hydrated during your period is so important! Water reduces bloating (counterintuitive, but true!), eases cramp severity, supports energy, and helps flush out prostaglandins. Aim for at least 8–10 glasses. Warm drinks like herbal teas are especially soothing. 💧",
  },
  {
    keywords: [
      "magnesium",
      "magnesium benefits",
      "magnesium period",
      "magnesium pms",
    ],
    response:
      "Magnesium is a superstar mineral for menstrual health! It helps relax uterine muscles (reducing cramps), supports mood stability, reduces bloating, and can ease PMS symptoms. Find it in dark chocolate, nuts, seeds, avocado, and leafy greens. 🍫",
  },
  {
    keywords: ["ginger cramps", "ginger tea period", "ginger benefits period"],
    response:
      "Ginger has natural anti-inflammatory and antispasmodic properties, making it a great natural remedy for cramps and nausea. Ginger tea (fresh ginger in hot water) or even ginger supplements can help. It's a wonderful, gentle alternative! 🫚",
  },
  {
    keywords: ["turmeric period", "turmeric benefits", "turmeric cramps"],
    response:
      "Turmeric contains curcumin, a powerful anti-inflammatory compound that may help reduce menstrual pain and inflammation. Try adding it to warm milk (golden milk), curries, or teas. Pair with black pepper to enhance absorption! 🌿",
  },

  // ── EXERCISE & YOGA ─────────────────────────────────────────────────────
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
      "Gentle yoga (child's pose, butterfly pose, legs up the wall), walking, and light stretching are great during menstruation. Avoid very high-intensity exercise if you're experiencing significant cramping. 🌿",
  },
  {
    keywords: ["exercise pms", "workout pms", "exercise help pms"],
    response:
      "Yes! Regular exercise, especially aerobic activity, can significantly reduce PMS symptoms including mood changes, bloating, and fatigue. Even 20–30 minutes of movement helps. 💪",
  },
  {
    keywords: [
      "yoga period pain",
      "yoga cramps",
      "child pose period",
      "yoga poses period",
    ],
    response:
      "Yoga poses that help with period pain: 🧘 Child's Pose (releases lower back tension), 🐱 Cat-Cow (gentle spine movement), 🦋 Butterfly Pose (hip opener), 🦵 Legs Up the Wall (promotes relaxation), and Supine Twist (eases back pain). Hold each for 1–3 minutes with slow, deep breaths. 🌸",
  },
  {
    keywords: [
      "heat therapy cramps",
      "heating pad period",
      "hot water bottle period",
    ],
    response:
      "Heat therapy is one of the most effective natural remedies for period cramps! A heating pad or hot water bottle on your lower abdomen helps relax uterine muscles and improve blood flow. Use for 15–20 minutes at a time. A warm bath also works wonderfully! 🌡️",
  },
  {
    keywords: [
      "breathing exercise pain",
      "deep breathing period",
      "breathe cramps",
    ],
    response:
      "Deep, slow breathing activates your parasympathetic nervous system, reducing pain perception and stress hormones. Try: inhale for 4 counts → hold for 4 → exhale for 6. This 'box breathing' variation is especially effective for managing period pain and anxiety. 🌬️",
  },
  {
    keywords: ["walking period", "can i walk during period"],
    response:
      "Walking during your period is wonderful! It's gentle enough for even difficult days and releases endorphins that naturally reduce pain. A 15–20 minute walk can significantly ease cramps, reduce bloating, and improve mood. 🚶‍♀️",
  },

  // ── EMOTIONAL & MENTAL HEALTH ────────────────────────────────────────────
  {
    keywords: ["mood swings", "emotional before period", "moody period"],
    response:
      "Mood swings around your period are hormonally driven — falling estrogen and progesterone affect serotonin and dopamine levels in your brain. Journaling, regular movement, adequate sleep, and talking to someone you trust all help. You're not 'too emotional' — your hormones are doing something real! 💕",
  },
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
    keywords: ["self care period", "take care period", "period self care"],
    response:
      "Self-care during your period: 🛁 Warm bath with Epsom salts, 🍵 Herbal teas (ginger, chamomile), 🧘 Gentle yoga or rest, 📖 Journaling how you feel, 🫙 Nourishing, warm meals, 💤 Early bedtime, 🌸 A heating pad for cramps. You deserve this care every cycle. 💕",
  },
  {
    keywords: ["journaling cycle", "journal period", "tracking mood journal"],
    response:
      "Cycle journaling is a powerful tool! Write down your energy, mood, cravings, and symptoms each day. Over time, you'll identify patterns — what phase you feel best in, what days need extra gentleness, what helps and what doesn't. It becomes your personal health manual. 📓",
  },
  {
    keywords: ["feeling sad period", "depression period", "low mood period"],
    response:
      "Feeling low or sad before or during your period is very common due to hormonal shifts. Be gentle with yourself — this is real, not imagined. If low mood feels severe or lasts more than 2 weeks, it's worth speaking with a doctor, as PMDD or depression may need professional support. 💜",
  },
  {
    keywords: ["irritable period", "angry before period", "irritability pms"],
    response:
      "Pre-menstrual irritability is real and hormonal. As progesterone and estrogen drop before your period, it can affect mood regulation. Acknowledging it helps — tell yourself 'this is temporary and hormonal.' Regular exercise, reduced sugar, and good sleep can ease it. 🌸",
  },

  // ── WELLNESS PRACTICES ───────────────────────────────────────────────────
  {
    keywords: [
      "how much sleep",
      "sleep women",
      "sleep health",
      "sleep benefits",
    ],
    response:
      "Most adults need 7–9 hours of sleep. During your luteal phase and period, you may need a little extra. Good sleep helps regulate hormones, mood, and energy — it's one of the most powerful wellness tools available. 🌙",
  },
  {
    keywords: [
      "how to track cycle",
      "track my period",
      "cycle tracking",
      "app track period",
    ],
    response:
      "The easiest way is to note the first day of each period. Over time, you can identify your average cycle length. CyraSense helps predict your phases, fertile window, and next period based on your data! 📅",
  },
  {
    keywords: ["healthy bmi", "bmi women", "healthy weight"],
    response:
      "A healthy BMI is generally considered 18.5–24.9. However, BMI is just one measure — muscle mass, bone density, and individual factors matter too. Focus on how you feel and your energy levels, not just a number. 💕",
  },
  {
    keywords: ["meditation period", "mindfulness period", "relax period"],
    response:
      "Mindfulness and meditation can significantly reduce PMS symptoms, particularly anxiety and mood swings. Even 5–10 minutes of guided meditation or deep breathing daily makes a difference. Apps, YouTube videos, or simply sitting quietly with focused breath all work! 🧘",
  },
  {
    keywords: [
      "aromatherapy period",
      "essential oil period",
      "lavender period",
    ],
    response:
      "Essential oils can provide wonderful support during your period: Lavender (calming, helps sleep), Clary Sage (may ease cramps), Peppermint (headache relief), and Rose (mood-lifting). Use in a diffuser or diluted in a carrier oil for massage. 🌸",
  },
  {
    keywords: ["epsom salt bath", "bath period", "warm bath period"],
    response:
      "A warm Epsom salt bath is one of the most comforting period remedies! The magnesium in Epsom salt absorbs through the skin, helping relax muscles and ease cramping. Add lavender essential oil for extra relaxation. Soak for 20 minutes. 🛁",
  },

  // ── HORMONES & PHASES ────────────────────────────────────────────────────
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
  {
    keywords: [
      "hormone imbalance",
      "hormonal imbalance symptoms",
      "unbalanced hormones",
    ],
    response:
      "Signs of hormonal imbalance can include irregular periods, fatigue, mood swings, acne, hair changes, weight changes, and sleep issues. Many factors affect hormones — diet, sleep, stress, thyroid function, and more. A doctor can run tests to understand what's happening. 🔬",
  },
  {
    keywords: ["estrogen dominance", "too much estrogen", "high estrogen"],
    response:
      "Estrogen dominance can cause heavy periods, bloating, breast tenderness, mood swings, and difficulty losing weight. Managing it often involves reducing endocrine disruptors (certain plastics, chemicals), supporting liver detoxification with cruciferous vegetables, managing stress, and maintaining a healthy weight. 🌿",
  },
  {
    keywords: [
      "low progesterone",
      "progesterone deficiency",
      "increase progesterone",
    ],
    response:
      "Low progesterone can cause irregular cycles, difficulty in the luteal phase (anxiety, spotting before periods), and PMS. Lifestyle factors that support progesterone include stress reduction, adequate zinc and vitamin B6, and maintaining a healthy weight. A doctor can test and advise if needed. 💊",
  },

  // ── CONTRACEPTION (informational only) ──────────────────────────────────
  {
    keywords: [
      "contraception",
      "birth control",
      "prevent pregnancy",
      "types of contraception",
    ],
    response:
      "There are several types of contraception: hormonal (pill, patch, injection, implant, hormonal IUD) and non-hormonal (copper IUD, condoms, diaphragm). Each has different benefits, considerations, and effects on your cycle. A doctor or gynaecologist is the best person to discuss which option suits your individual needs. 🩺",
  },
  {
    keywords: [
      "contraceptive pill",
      "birth control pill",
      "oral contraceptive",
    ],
    response:
      "The contraceptive pill contains hormones (usually estrogen + progestogen) that prevent ovulation. It can also regulate periods, reduce cramps, and help with acne. Side effects vary by person and formulation. A doctor or gynecologist can help find the right option for you — there are many types! 💊",
  },
  {
    keywords: ["iud", "intrauterine device", "coil"],
    response:
      "An IUD (intrauterine device) is a small T-shaped device placed in the uterus for long-term contraception. Hormonal IUDs can lighten or stop periods; copper IUDs are hormone-free but may make periods heavier. Both are highly effective and reversible. A gynaecologist places them in a quick procedure. 🩺",
  },
  {
    keywords: [
      "contraception affect period",
      "pill affect cycle",
      "birth control period changes",
    ],
    response:
      "Hormonal contraception can significantly change your cycle: the pill often makes periods lighter, more regular, and less painful. Some methods (hormonal IUD, implant, injection) may reduce or stop periods altogether. These changes are expected and not harmful. 🌸",
  },
  {
    keywords: ["hormonal vs non hormonal", "non hormonal contraception"],
    response:
      "Hormonal contraception (pill, IUD, patch, implant) uses synthetic hormones to prevent pregnancy. Non-hormonal options (copper IUD, condoms, diaphragm) work without affecting your hormones — good for those who prefer a natural cycle or can't use hormones. Each has pros and cons worth discussing with a doctor. 💛",
  },

  // ── GENERAL WELLNESS ────────────────────────────────────────────────────
  {
    keywords: ["vitamin d", "vitamin d women", "vitamin d benefits"],
    response:
      "Vitamin D plays a key role in hormonal health, immune function, and mood regulation. Many women are deficient, especially in less sunny climates. Sunlight is the best source (15–20 minutes daily). Food sources include fatty fish, eggs, and fortified dairy. A blood test can check your levels. ☀️",
  },
  {
    keywords: ["omega 3", "omega 3 benefits", "omega 3 period", "fish oil"],
    response:
      "Omega-3 fatty acids (EPA and DHA) have powerful anti-inflammatory properties that can help reduce period pain, ease PMS, and support hormonal balance. Sources: fatty fish (salmon, sardines), walnuts, flaxseeds, and chia seeds. 🐟",
  },
  {
    keywords: ["probiotics", "gut health hormones", "gut period"],
    response:
      "Gut health and hormonal health are deeply connected! A healthy gut microbiome helps metabolize estrogen effectively. Probiotic-rich foods (yogurt, kefir, kimchi, kombucha) and fiber-rich foods support both gut health and hormonal balance. 🥗",
  },
  {
    keywords: [
      "alcohol period",
      "drinking during period",
      "alcohol affect period",
    ],
    response:
      "Alcohol can worsen PMS symptoms by disrupting sleep, increasing inflammation, and affecting hormonal balance. During your period, it may worsen cramps and increase feelings of anxiety or low mood. Moderation is always best, especially in the days before and during your period. 💧",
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
  "fiber",
  "endometriosis",
  "dysmenorrhea",
  "amenorrhea",
  "fibroids",
  "thyroid",
  "acne",
  "contraception",
  "birth control",
  "iud",
  "tss",
  "anxiety",
  "depression",
  "self care",
  "meditation",
  "omega",
  "probiotics",
  "ginger",
  "turmeric",
  "lavender",
  "folic",
  "prenatal",
  "nausea",
  "morning sickness",
  "anemia",
  "flow",
  "liner",
  "pantyliner",
  "skin",
  "pelvic",
  "lower back",
  "specialist",
  "nearby",
];

const GREETINGS = [
  "hi",
  "hello",
  "hey",
  "hii",
  "good morning",
  "good evening",
  "namaste",
  "hiya",
];
const THANKS = [
  "thanks",
  "thank you",
  "thank u",
  "thx",
  "ty",
  "thank you so much",
];
const DOCTOR_KEYWORDS = [
  "doctor",
  "gynecologist",
  "gynaecologist",
  "specialist",
  "nearby doctor",
  "doctors in my city",
  "consult",
  "find doctor",
  "clinic",
  "appointment",
];

const THANKS_RESPONSE =
  "You're so welcome! You're doing amazingly by taking charge of your health. 🌸 Is there anything else I can help you with?";
const WELCOME_TEXT =
  "Hi! I'm Cyra, your personal health companion. I'm here to help with anything about your cycle, menstrual health, nutrition, wellness, and pregnancy awareness. What would you like to know? 💕";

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
function getBotResponse(
  input: string,
  userName: string,
  city: string | null,
): string {
  const lower = input.toLowerCase().trim();
  const firstName = userName.split(" ")[0];

  if (GREETINGS.some((g) => lower === g || lower.startsWith(`${g} `))) {
    return `Hello${firstName ? ` ${firstName}` : ""}! I'm Cyra, your health companion 💕 I'm here to help with questions about your menstrual health, cycle, nutrition, and wellness. What would you like to know? 🌸`;
  }
  if (THANKS.some((t) => lower.includes(t))) {
    return THANKS_RESPONSE;
  }

  // Doctor / specialist query
  if (DOCTOR_KEYWORDS.some((kw) => lower.includes(kw))) {
    if (city) {
      return `I'd recommend searching for gynecologists in ${city} through Google Maps or Practo — they have verified doctor profiles with reviews. Would you like tips on what to discuss during your appointment? 💛`;
    }
    return "I'd recommend searching for a gynecologist near you through Google Maps or Practo. Would you like tips on preparing for your first appointment? 💛";
  }

  // Check QnA knowledge base
  for (const pair of QNA) {
    if (pair.keywords.some((kw) => lower.includes(kw.toLowerCase()))) {
      return pair.response;
    }
  }

  // Off-topic check
  const hasHealthContext = HEALTH_KEYWORDS.some((kw) => lower.includes(kw));
  if (!hasHealthContext) {
    return "That's a bit outside my area — I'm your women's health companion! Ask me about your cycle, hormones, nutrition, or wellness. 🌸";
  }

  return `That's a great question${firstName ? `, ${firstName}` : ""}! I'm best equipped to help with menstrual cycles, ovulation, symptoms, nutrition, hygiene, and general women's wellness. Could you rephrase or ask something more specific so I can give you the most helpful answer? 🌸`;
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function ChatbotPage() {
  const userId = getCurrentUserId();
  const profile = userId ? getProfile(userId) : null;
  const userName = profile?.name ?? "";
  const city = profile?.city ?? null;
  const firstName = userName.split(" ")[0];

  // Cycle phase
  const cycles = userId ? getCycles(userId) : [];
  const phaseInfo = getCurrentPhaseInfo(cycles);
  const currentPhase = phaseInfo?.phase ?? null;
  const phaseLabel = currentPhase ? PHASE_LABELS[currentPhase] : null;
  const phaseEmoji = currentPhase ? PHASE_EMOJIS[currentPhase] : "🌸";
  const phaseTip = currentPhase ? PHASE_TIPS[currentPhase] : null;

  // Init messages from localStorage or welcome
  const [messages, setMessages] = useState<Message[]>(() => {
    if (!userId) {
      return [
        {
          id: "welcome",
          role: "bot",
          text: WELCOME_TEXT,
          timestamp: new Date(),
        },
      ];
    }
    const history = loadChatHistory(userId);
    if (history.length > 0) return history;
    return [
      { id: "welcome", role: "bot", text: WELCOME_TEXT, timestamp: new Date() },
    ];
  });

  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Persist messages to localStorage
  useEffect(() => {
    if (userId) {
      saveChatHistory(userId, messages);
    }
  }, [messages, userId]);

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
        text: getBotResponse(trimmed, userName, city),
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

  function handleClearHistory() {
    if (userId) clearChatHistory(userId);
    const welcome: Message = {
      id: "welcome",
      role: "bot",
      text: WELCOME_TEXT,
      timestamp: new Date(),
    };
    setMessages([welcome]);
  }

  const showChips = messages.length === 1;

  return (
    <Layout>
      <div
        className="flex flex-col animate-fade-in-up"
        style={{ height: "calc(100dvh - 7rem)" }}
      >
        {/* ── Personalized Welcome Card ─────────────────────────── */}
        {(firstName || phaseLabel) && (
          <div
            className="mb-3 px-4 py-3 bg-card border border-border rounded-2xl card-elevated flex-shrink-0 animate-fade-in"
            data-ocid="chatbot-welcome-card"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                {firstName && (
                  <p className="font-display font-semibold text-foreground text-sm">
                    Hi {firstName}! 👋
                  </p>
                )}
                {phaseLabel && (
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {phaseEmoji} You're in your{" "}
                    <span className="text-foreground font-medium">
                      {phaseLabel}
                    </span>
                  </p>
                )}
                {phaseTip && (
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                    💡 <span className="italic">{phaseTip}</span>
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={handleClearHistory}
                aria-label="Clear chat history"
                data-ocid="chatbot-clear"
                className="flex-shrink-0 text-[10px] text-muted-foreground hover:text-foreground px-2 py-1 rounded-lg border border-border hover:border-primary/40 transition-smooth"
              >
                Clear
              </button>
            </div>
          </div>
        )}

        {/* ── Chat Header ──────────────────────────────────────── */}
        <div
          className="flex items-center gap-3 px-4 py-3 bg-card border border-border rounded-2xl mb-3 card-elevated flex-shrink-0"
          data-ocid="chatbot-header"
        >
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
      {msg.role === "bot" && (
        <div
          className="w-8 h-8 rounded-full gradient-rose flex-shrink-0 flex items-center justify-center text-sm shadow-sm"
          aria-hidden="true"
        >
          🌸
        </div>
      )}
      <div
        className={`flex flex-col gap-1 max-w-[80%] ${msg.role === "user" ? "items-end" : "items-start"}`}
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
