// ── Quiz Types ────────────────────────────────────────────────────────────────

export interface QuizQuestion {
  id: number;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface MythFact {
  id: number;
  statement: string;
  isMyth: boolean;
  explanation: string;
}

// ── Quiz Questions Bank (50+) ─────────────────────────────────────────────────

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: "What is the average length of a menstrual cycle?",
    options: ["21 days", "28 days", "35 days", "14 days"],
    correctIndex: 1,
    explanation:
      "The average menstrual cycle is 28 days, though cycles ranging from 21 to 35 days are considered normal.",
  },
  {
    id: 2,
    question:
      "Which phase of the menstrual cycle does ovulation typically occur?",
    options: [
      "Menstrual phase",
      "Follicular phase",
      "Ovulation phase",
      "Luteal phase",
    ],
    correctIndex: 2,
    explanation:
      "Ovulation typically occurs around day 14 of a 28-day cycle, marking the ovulation phase.",
  },
  {
    id: 3,
    question: "What hormone triggers ovulation?",
    options: ["Estrogen", "Progesterone", "Luteinizing Hormone (LH)", "FSH"],
    correctIndex: 2,
    explanation:
      "A surge in Luteinizing Hormone (LH) triggers the release of an egg from the ovary.",
  },
  {
    id: 4,
    question: "How long does an egg survive after ovulation?",
    options: ["12–24 hours", "3–5 days", "7 days", "2 weeks"],
    correctIndex: 0,
    explanation:
      "An egg is only viable for 12–24 hours after ovulation, which is why the fertile window is limited.",
  },
  {
    id: 5,
    question: "What does PMS stand for?",
    options: [
      "Pre-Menstrual Syndrome",
      "Post-Menstrual Syndrome",
      "Primary Menstrual Symptoms",
      "Pre-Monthly Stress",
    ],
    correctIndex: 0,
    explanation:
      "PMS stands for Pre-Menstrual Syndrome — a group of symptoms that occur 1–2 weeks before menstruation.",
  },
  {
    id: 6,
    question: "Which nutrient is important to replenish during menstruation?",
    options: ["Vitamin C", "Calcium", "Iron", "Zinc"],
    correctIndex: 2,
    explanation:
      "Iron is lost during menstruation through blood loss, so iron-rich foods help replenish levels.",
  },
  {
    id: 7,
    question: "What is the corpus luteum?",
    options: [
      "A hormone",
      "The follicle after egg release",
      "The uterine lining",
      "A type of ovarian cyst",
    ],
    correctIndex: 1,
    explanation:
      "After an egg is released, the follicle transforms into the corpus luteum, which produces progesterone.",
  },
  {
    id: 8,
    question: "Which phase comes immediately after menstruation?",
    options: [
      "Luteal phase",
      "Ovulation phase",
      "Follicular phase",
      "Secretory phase",
    ],
    correctIndex: 2,
    explanation:
      "The follicular phase follows menstruation, during which follicles in the ovary mature.",
  },
  {
    id: 9,
    question: "What is dysmenorrhea?",
    options: [
      "Irregular periods",
      "Painful menstruation",
      "Heavy bleeding",
      "Absent periods",
    ],
    correctIndex: 1,
    explanation:
      "Dysmenorrhea refers to painful menstrual cramps, which are very common among women.",
  },
  {
    id: 10,
    question: "What hormone thickens the uterine lining each cycle?",
    options: ["Testosterone", "Cortisol", "Estrogen", "Insulin"],
    correctIndex: 2,
    explanation:
      "Estrogen stimulates the thickening of the uterine lining (endometrium) during the follicular phase.",
  },
  {
    id: 11,
    question: "How long do sperm typically survive inside the body?",
    options: ["12 hours", "24 hours", "Up to 5 days", "1 week"],
    correctIndex: 2,
    explanation:
      "Sperm can survive in the female reproductive tract for up to 5 days, which is why the fertile window spans several days.",
  },
  {
    id: 12,
    question: "What is amenorrhea?",
    options: [
      "Painful periods",
      "Heavy periods",
      "Absence of menstruation",
      "Irregular periods",
    ],
    correctIndex: 2,
    explanation:
      "Amenorrhea is the absence of menstrual periods — primary (never started) or secondary (stopped).",
  },
  {
    id: 13,
    question: "Which of these foods can help reduce period cramps?",
    options: [
      "Processed foods",
      "Ginger and turmeric",
      "Caffeinated drinks",
      "Salty snacks",
    ],
    correctIndex: 1,
    explanation:
      "Ginger and turmeric have anti-inflammatory properties that can help reduce period cramp severity.",
  },
  {
    id: 14,
    question: "What does the cervix produce during ovulation?",
    options: [
      "Thick, sticky mucus",
      "Clear, stretchy mucus",
      "No mucus",
      "Acidic secretions",
    ],
    correctIndex: 1,
    explanation:
      "During ovulation, the cervix produces clear, stretchy mucus (similar to egg whites) to help sperm travel.",
  },
  {
    id: 15,
    question: "What is endometriosis?",
    options: [
      "A type of ovarian cyst",
      "Uterine fibroids",
      "Endometrial tissue growing outside the uterus",
      "Inflammation of the cervix",
    ],
    correctIndex: 2,
    explanation:
      "Endometriosis occurs when tissue similar to the uterine lining grows outside the uterus, causing pain.",
  },
  {
    id: 16,
    question:
      "Which vitamin is essential for bone health during perimenopause?",
    options: ["Vitamin A", "Vitamin B12", "Vitamin C", "Vitamin D"],
    correctIndex: 3,
    explanation:
      "Vitamin D is critical for calcium absorption and bone health, which becomes especially important during perimenopause.",
  },
  {
    id: 17,
    question: "What is ovarian reserve?",
    options: [
      "The number of eggs remaining",
      "Hormone production capacity",
      "Ovary size",
      "Fertility score",
    ],
    correctIndex: 0,
    explanation:
      "Ovarian reserve refers to the quantity and quality of eggs remaining in the ovaries.",
  },
  {
    id: 18,
    question: "Which symptom is NOT typically associated with ovulation?",
    options: [
      "Mild pelvic pain",
      "Increased cervical mucus",
      "Heavy bleeding",
      "Slight rise in body temperature",
    ],
    correctIndex: 2,
    explanation:
      "Heavy bleeding is not a symptom of ovulation. Mid-cycle bleeding might indicate another issue worth monitoring.",
  },
  {
    id: 19,
    question: "What does PCOS stand for?",
    options: [
      "Primary Cycle Ovarian Syndrome",
      "Polycystic Ovary Syndrome",
      "Post-Cycle Ovarian Stress",
      "Periodic Cycle Onset Syndrome",
    ],
    correctIndex: 1,
    explanation:
      "PCOS stands for Polycystic Ovary Syndrome — a hormonal condition affecting many women of reproductive age.",
  },
  {
    id: 20,
    question: "What is the luteal phase?",
    options: [
      "First two weeks of cycle",
      "Phase before menstruation",
      "Days of bleeding",
      "Ovulation period",
    ],
    correctIndex: 1,
    explanation:
      "The luteal phase is the second half of the cycle (after ovulation), ending with menstruation if conception doesn't occur.",
  },
  {
    id: 21,
    question: "What is a common trigger for irregular periods?",
    options: [
      "Drinking water",
      "Regular exercise",
      "High stress levels",
      "Good sleep",
    ],
    correctIndex: 2,
    explanation:
      "High stress levels elevate cortisol, which can disrupt hormonal balance and cause irregular cycles.",
  },
  {
    id: 22,
    question: "Which type of exercise is most beneficial during menstruation?",
    options: [
      "High-intensity interval training",
      "Heavy weightlifting",
      "Gentle yoga and walking",
      "Marathon running",
    ],
    correctIndex: 2,
    explanation:
      "Gentle yoga and walking can improve circulation and reduce cramp severity during menstruation.",
  },
  {
    id: 23,
    question: "What is basal body temperature (BBT)?",
    options: [
      "Body temperature at rest",
      "Temperature during exercise",
      "Fever temperature",
      "Skin surface temperature",
    ],
    correctIndex: 0,
    explanation:
      "BBT is the body's lowest resting temperature, which slightly increases after ovulation.",
  },
  {
    id: 24,
    question: "How does dehydration affect menstrual symptoms?",
    options: [
      "Reduces cramps",
      "Has no effect",
      "Can worsen bloating and cramping",
      "Stops bleeding",
    ],
    correctIndex: 2,
    explanation:
      "Dehydration can intensify bloating, headaches, and cramps during menstruation.",
  },
  {
    id: 25,
    question: "What is ovulation spotting?",
    options: [
      "Heavy bleeding mid-cycle",
      "Light bleeding around ovulation",
      "Discharge after period",
      "Period beginning",
    ],
    correctIndex: 1,
    explanation:
      "Ovulation spotting is light bleeding that can occur around the time of ovulation — it's relatively common and usually harmless.",
  },
  {
    id: 26,
    question: "What does FSH stand for?",
    options: [
      "Follicle Stimulating Hormone",
      "Female Sexual Hormone",
      "Fertility Support Hormone",
      "Follicular Stage Hormone",
    ],
    correctIndex: 0,
    explanation:
      "FSH (Follicle Stimulating Hormone) stimulates the growth of ovarian follicles each cycle.",
  },
  {
    id: 27,
    question: "Which food group helps reduce PMS symptoms?",
    options: [
      "Processed carbohydrates",
      "Fried foods",
      "Calcium-rich foods like dairy",
      "Salty snacks",
    ],
    correctIndex: 2,
    explanation:
      "Calcium-rich foods like dairy, tofu, and leafy greens have been shown to reduce PMS symptom severity.",
  },
  {
    id: 28,
    question: "What is the most reliable way to detect ovulation at home?",
    options: [
      "Calendar method only",
      "Ovulation predictor kits (OPKs)",
      "Body temperature alone",
      "Counting cycle days",
    ],
    correctIndex: 1,
    explanation:
      "Ovulation predictor kits detect the LH surge that occurs 24–36 hours before ovulation, making them quite reliable.",
  },
  {
    id: 29,
    question: "What does the endometrium do if no fertilization occurs?",
    options: [
      "Stays thick permanently",
      "Sheds during menstruation",
      "Converts to fat",
      "Moves to ovaries",
    ],
    correctIndex: 1,
    explanation:
      "Without fertilization, progesterone levels drop, causing the endometrium to shed — this is menstruation.",
  },
  {
    id: 30,
    question: "What age typically marks the onset of perimenopause?",
    options: ["25–30", "35–40", "40–50", "55–60"],
    correctIndex: 2,
    explanation:
      "Perimenopause typically begins in the early-to-mid 40s, though it can start as early as the late 30s.",
  },
  {
    id: 31,
    question: "What mineral helps with mood regulation during PMS?",
    options: ["Sodium", "Magnesium", "Phosphorus", "Potassium"],
    correctIndex: 1,
    explanation:
      "Magnesium helps regulate mood, reduce anxiety, and ease PMS-related cramps and headaches.",
  },
  {
    id: 32,
    question: "What is a menstrual cup?",
    options: [
      "A hormonal contraceptive",
      "A reusable hygiene product",
      "A vitamin supplement",
      "A cycle tracking device",
    ],
    correctIndex: 1,
    explanation:
      "A menstrual cup is a reusable, flexible cup inserted into the vagina to collect menstrual flow.",
  },
  {
    id: 33,
    question: "Which hormone is dominant during the luteal phase?",
    options: ["Estrogen", "LH", "FSH", "Progesterone"],
    correctIndex: 3,
    explanation:
      "Progesterone dominates the luteal phase, maintaining the uterine lining in preparation for potential implantation.",
  },
  {
    id: 34,
    question: "What is Mittelschmerz?",
    options: [
      "A type of PMS",
      "Pain during ovulation",
      "Endometriosis symptom",
      "Post-period cramps",
    ],
    correctIndex: 1,
    explanation:
      "Mittelschmerz (German for 'middle pain') refers to the pelvic pain some women experience during ovulation.",
  },
  {
    id: 35,
    question: "How does sleep affect hormonal balance?",
    options: [
      "Sleep has no effect on hormones",
      "More sleep increases cramps",
      "Good sleep supports hormone regulation",
      "Sleep during day is better",
    ],
    correctIndex: 2,
    explanation:
      "Quality sleep allows the body to regulate hormones, reduce cortisol, and support overall reproductive health.",
  },
  {
    id: 36,
    question: "Which of these is a sign of a healthy menstrual cycle?",
    options: [
      "Cycles lasting 60+ days",
      "Consistent cycle length within a few days",
      "Extremely heavy flow every cycle",
      "Skipping periods regularly",
    ],
    correctIndex: 1,
    explanation:
      "A consistent cycle length (within a few days each month) is a sign of good hormonal health.",
  },
  {
    id: 37,
    question: "What causes premenstrual mood changes?",
    options: [
      "Eating too much sugar",
      "Hormonal fluctuations",
      "Lack of exercise",
      "Vitamin deficiency alone",
    ],
    correctIndex: 1,
    explanation:
      "Hormonal fluctuations — particularly drops in estrogen and serotonin — are the primary cause of premenstrual mood changes.",
  },
  {
    id: 38,
    question: "Which self-care practice can help with period fatigue?",
    options: [
      "Skipping meals",
      "Intense exercise only",
      "Iron-rich diet and adequate rest",
      "Drinking less water",
    ],
    correctIndex: 2,
    explanation:
      "Iron-rich foods replenish nutrients lost during menstruation, while adequate rest helps manage energy levels.",
  },
  {
    id: 39,
    question: "What is a normal period flow duration?",
    options: ["1–2 days", "3–7 days", "10–14 days", "2–3 weeks"],
    correctIndex: 1,
    explanation:
      "A normal period typically lasts 3–7 days. Shorter or longer periods may be worth noting.",
  },
  {
    id: 40,
    question: "Which of these is NOT a premenstrual symptom?",
    options: ["Bloating", "Mood swings", "Ovulation pain", "Breast tenderness"],
    correctIndex: 2,
    explanation:
      "Ovulation pain (Mittelschmerz) occurs mid-cycle, not premenstrually. Bloating, mood swings, and breast tenderness are classic PMS symptoms.",
  },
  {
    id: 41,
    question: "What does tracking your cycle help you understand?",
    options: [
      "Only when to expect your period",
      "Just fertility windows",
      "Overall health patterns and hormonal trends",
      "How much exercise to do",
    ],
    correctIndex: 2,
    explanation:
      "Cycle tracking reveals patterns in mood, energy, symptoms, and hormonal changes throughout the month.",
  },
  {
    id: 42,
    question: "What is the fertile window?",
    options: [
      "The entire menstrual cycle",
      "5–6 days around ovulation",
      "The first 3 days of your period",
      "The week before your period",
    ],
    correctIndex: 1,
    explanation:
      "The fertile window spans approximately 5–6 days — the 5 days before ovulation and the day of ovulation.",
  },
  {
    id: 43,
    question: "Which vitamin deficiency can worsen PMS symptoms?",
    options: ["Vitamin A", "Vitamin D", "Vitamin E", "Vitamin K"],
    correctIndex: 1,
    explanation:
      "Vitamin D deficiency has been linked to more severe PMS symptoms, including mood changes and cramping.",
  },
  {
    id: 44,
    question: "What is secondary dysmenorrhea?",
    options: [
      "Normal menstrual cramps",
      "Cramps with no underlying cause",
      "Pain caused by a reproductive condition",
      "Cramps during ovulation",
    ],
    correctIndex: 2,
    explanation:
      "Secondary dysmenorrhea is menstrual pain caused by an underlying condition like endometriosis or fibroids.",
  },
  {
    id: 45,
    question: "How does stress impact your menstrual cycle?",
    options: [
      "It has no impact",
      "It makes periods shorter",
      "It can delay or disrupt cycles",
      "It causes heavier flow",
    ],
    correctIndex: 2,
    explanation:
      "Chronic stress raises cortisol levels, which can disrupt GnRH and affect the regularity of your cycle.",
  },
  {
    id: 46,
    question: "What is the role of progesterone in the cycle?",
    options: [
      "Triggers egg release",
      "Prepares uterus for possible pregnancy",
      "Causes menstruation to begin",
      "Stimulates follicle growth",
    ],
    correctIndex: 1,
    explanation:
      "After ovulation, progesterone prepares the uterine lining for potential embryo implantation.",
  },
  {
    id: 47,
    question: "Which symptom should prompt a gynecologist visit?",
    options: [
      "Mild cramps",
      "Light spotting mid-cycle once",
      "Extremely heavy bleeding with large clots",
      "Feeling tired during your period",
    ],
    correctIndex: 2,
    explanation:
      "Extremely heavy bleeding with large clots (menorrhagia) can indicate an underlying condition and warrants medical evaluation.",
  },
  {
    id: 48,
    question: "What does the follicular phase prepare the body for?",
    options: [
      "Menstruation",
      "Ovulation",
      "Implantation",
      "Luteal phase entry",
    ],
    correctIndex: 1,
    explanation:
      "The follicular phase prepares a dominant follicle for ovulation, with rising estrogen building the uterine lining.",
  },
  {
    id: 49,
    question:
      "Which of these lifestyle changes most supports cycle regularity?",
    options: [
      "Irregular sleep patterns",
      "High-stress environment",
      "Consistent sleep, exercise, and nutrition",
      "Skipping meals frequently",
    ],
    correctIndex: 2,
    explanation:
      "Consistent sleep, balanced nutrition, and moderate exercise are the top lifestyle factors for hormonal and cycle health.",
  },
  {
    id: 50,
    question: "What is the function of the fallopian tubes?",
    options: [
      "Store eggs",
      "Produce hormones",
      "Transport eggs from ovary to uterus",
      "Line the uterus",
    ],
    correctIndex: 2,
    explanation:
      "Fallopian tubes carry eggs from the ovaries to the uterus, and are where fertilization typically occurs.",
  },
  {
    id: 51,
    question: "How many eggs does a woman typically release per cycle?",
    options: ["None", "One", "Two to three", "Several dozen"],
    correctIndex: 1,
    explanation:
      "Typically, one egg is released per cycle. Releasing two can result in fraternal twins if both are fertilized.",
  },
  {
    id: 52,
    question: "What does luteal phase defect mean?",
    options: [
      "Missing luteal phase",
      "Short luteal phase affecting implantation",
      "Painful luteal phase",
      "Hormonal surge in luteal phase",
    ],
    correctIndex: 1,
    explanation:
      "A luteal phase defect is when the post-ovulation phase is too short, potentially affecting the ability for implantation.",
  },
  {
    id: 53,
    question: "Which tea is commonly used to ease menstrual discomfort?",
    options: ["Black tea", "Green tea", "Chamomile tea", "Oolong tea"],
    correctIndex: 2,
    explanation:
      "Chamomile tea has anti-inflammatory and antispasmodic properties that can help ease menstrual cramps.",
  },
  {
    id: 54,
    question: "What does a consistent BBT rise indicate?",
    options: [
      "Menstruation approaching",
      "Ovulation has occurred",
      "Pregnancy confirmed",
      "Hormonal imbalance",
    ],
    correctIndex: 1,
    explanation:
      "A consistent rise in basal body temperature (0.2–0.5°C) typically indicates ovulation has occurred.",
  },
  {
    id: 55,
    question: "Which of these is a key benefit of menstrual cycle tracking?",
    options: [
      "Predicts weather patterns",
      "Helps understand energy and mood fluctuations",
      "Eliminates all period symptoms",
      "Replaces doctor visits",
    ],
    correctIndex: 1,
    explanation:
      "Cycle tracking helps you understand your natural patterns in energy, mood, productivity, and symptoms throughout each month.",
  },
];

// ── Myth vs Fact Bank ─────────────────────────────────────────────────────────

export const MYTH_FACTS: MythFact[] = [
  {
    id: 1,
    statement: "You should not exercise during your period.",
    isMyth: true,
    explanation:
      "Light to moderate exercise can actually reduce period pain and improve mood through endorphin release.",
  },
  {
    id: 2,
    statement: "Period blood is actually blood mixed with uterine tissue.",
    isMyth: false,
    explanation:
      "Menstrual fluid contains blood, mucus, and endometrial tissue shed from the uterine lining.",
  },
  {
    id: 3,
    statement: "PMS is just an excuse for mood swings — it's not real.",
    isMyth: true,
    explanation:
      "PMS is a recognized medical condition caused by hormonal fluctuations that genuinely affect mood, energy, and physical comfort.",
  },
  {
    id: 4,
    statement: "You can get pregnant during your period.",
    isMyth: false,
    explanation:
      "While unlikely, it's possible — especially if you have a short cycle and ovulate early, as sperm can survive up to 5 days.",
  },
  {
    id: 5,
    statement:
      "Period cramps are always just a normal part of life and need no attention.",
    isMyth: true,
    explanation:
      "While mild cramps are common, severe or worsening cramps may signal conditions like endometriosis that deserve medical evaluation.",
  },
  {
    id: 6,
    statement: "Hormones affect more than just your reproductive system.",
    isMyth: false,
    explanation:
      "Reproductive hormones influence mood, cognition, energy, skin, bone density, metabolism, and much more.",
  },
  {
    id: 7,
    statement: "Irregular periods are always a sign of a serious problem.",
    isMyth: true,
    explanation:
      "Many factors like stress, travel, weight changes, and illness can temporarily affect cycle regularity without indicating serious disease.",
  },
  {
    id: 8,
    statement: "Tracking your period can help detect health issues early.",
    isMyth: false,
    explanation:
      "Consistent cycle tracking reveals patterns that can flag potential hormonal or reproductive health issues for early attention.",
  },
  {
    id: 9,
    statement: "Using a menstrual cup can cause infections.",
    isMyth: true,
    explanation:
      "When properly cleaned and used, menstrual cups are safe and do not increase infection risk compared to other menstrual products.",
  },
  {
    id: 10,
    statement: "Diet and nutrition can influence menstrual symptoms.",
    isMyth: false,
    explanation:
      "Anti-inflammatory foods, adequate iron, magnesium, and omega-3 fatty acids have all been shown to reduce menstrual symptom severity.",
  },
  {
    id: 11,
    statement: "Tampons can get 'lost' inside you.",
    isMyth: true,
    explanation:
      "The cervix acts as a barrier — a tampon cannot pass beyond the vaginal canal. It may shift but will not get lost.",
  },
  {
    id: 12,
    statement: "Stress can delay your menstrual period.",
    isMyth: false,
    explanation:
      "Chronic stress elevates cortisol, which can suppress GnRH production and delay ovulation, thus delaying menstruation.",
  },
  {
    id: 13,
    statement: "Women lose several cups of blood during a normal period.",
    isMyth: true,
    explanation:
      "The average period produces only 30–60ml of blood (2–4 tablespoons) — though it may look like more.",
  },
  {
    id: 14,
    statement: "The follicular phase is when estrogen levels rise.",
    isMyth: false,
    explanation:
      "During the follicular phase, rising estrogen drives follicle development and endometrial thickening.",
  },
  {
    id: 15,
    statement: "Period pain is not related to inflammation.",
    isMyth: true,
    explanation:
      "Prostaglandins — inflammatory compounds — are the primary cause of uterine contractions and menstrual cramps.",
  },
  {
    id: 16,
    statement: "Menopause typically occurs around age 50.",
    isMyth: false,
    explanation:
      "The average age of natural menopause is 51, though it can occur anywhere between 45 and 55.",
  },
  {
    id: 17,
    statement: "You cannot ovulate while breastfeeding.",
    isMyth: true,
    explanation:
      "While breastfeeding suppresses ovulation for many women, it is not a reliable contraceptive method — ovulation can resume unpredictably.",
  },
  {
    id: 18,
    statement: "Basal body temperature rises slightly after ovulation.",
    isMyth: false,
    explanation:
      "Progesterone released after ovulation causes a slight but measurable rise (0.2–0.5°C) in basal body temperature.",
  },
  {
    id: 19,
    statement: "A 'normal' period is the same for every woman.",
    isMyth: true,
    explanation:
      "Normal periods vary widely between women — cycle length, flow volume, and symptom patterns are all individual.",
  },
  {
    id: 20,
    statement: "PCOS can affect weight, hair, and skin, not just fertility.",
    isMyth: false,
    explanation:
      "PCOS involves insulin resistance and androgen excess, which can cause weight changes, facial hair, acne, and irregular cycles.",
  },
  {
    id: 21,
    statement: "Taking pain medication for period cramps is harmful.",
    isMyth: true,
    explanation:
      "NSAIDs like ibuprofen are safe and effective for menstrual cramps when used as directed. They work by reducing prostaglandin levels.",
  },
  {
    id: 22,
    statement: "Ovulation happens exactly on day 14 of every cycle.",
    isMyth: true,
    explanation:
      "Day 14 is only typical for a 28-day cycle. Ovulation timing varies and is approximately 14 days BEFORE the next expected period.",
  },
  {
    id: 23,
    statement: "Seed cycling may support hormonal balance.",
    isMyth: false,
    explanation:
      "Some women use seed cycling — eating specific seeds at different cycle phases — as a natural approach to support hormonal health, though clinical evidence is limited.",
  },
  {
    id: 24,
    statement: "Period blood is dirty or toxic.",
    isMyth: true,
    explanation:
      "Menstrual fluid is not dirty or toxic — it is a natural biological process involving the shedding of the uterine lining.",
  },
  {
    id: 25,
    statement: "Women's cognitive function changes across the menstrual cycle.",
    isMyth: false,
    explanation:
      "Research shows hormonal fluctuations can influence cognitive strengths at different cycle phases — this is a real and fascinating phenomenon.",
  },
  {
    id: 26,
    statement: "You can't swim or bathe during your period.",
    isMyth: true,
    explanation:
      "Swimming and bathing during menstruation is perfectly safe and can actually help relieve cramps.",
  },
  {
    id: 27,
    statement: "Iron deficiency is more common in menstruating women.",
    isMyth: false,
    explanation:
      "Monthly blood loss increases iron requirements, making iron deficiency more common among women with heavy periods.",
  },
  {
    id: 28,
    statement: "Tracking symptoms helps identify cycle-related patterns.",
    isMyth: false,
    explanation:
      "Consistent symptom tracking can reveal connections between cycle phase, mood, energy, and physical symptoms — enabling better self-care.",
  },
  {
    id: 29,
    statement: "Menstrual cycles are always 28 days for healthy women.",
    isMyth: true,
    explanation:
      "Healthy cycles range from 21 to 35 days. The 28-day cycle is an average, not a universal standard.",
  },
  {
    id: 30,
    statement: "Hormonal changes can affect skin throughout the cycle.",
    isMyth: false,
    explanation:
      "Estrogen supports collagen and skin hydration in the first half of the cycle; dropping levels before menstruation can trigger breakouts.",
  },
];

// ── Daily Quiz Selection ──────────────────────────────────────────────────────

export function getDailyQuizQuestions(date: string): QuizQuestion[] {
  // Deterministic shuffle based on date seed
  const seed = date
    .split("-")
    .reduce((acc, part) => acc + Number.parseInt(part, 10), 0);
  const shuffled = [...QUIZ_QUESTIONS].sort((a, b) => {
    const hashA = ((a.id * 2654435769) ^ seed) >>> 0;
    const hashB = ((b.id * 2654435769) ^ seed) >>> 0;
    return hashA - hashB;
  });
  return shuffled.slice(0, 10);
}

// ── Coupon Generation ─────────────────────────────────────────────────────────

const COUPON_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateCouponCode(): string {
  let code = "CYRA";
  for (let i = 0; i < 6; i++) {
    code += COUPON_CHARS[Math.floor(Math.random() * COUPON_CHARS.length)];
  }
  return code;
}

export function calculateDiscount(
  couponCode: string,
  cartTotal: number,
): number {
  // Codes starting with CYRA give 5–15% based on last char
  if (!couponCode.startsWith("CYRA")) return 0;
  const lastChar = couponCode.slice(-1);
  const charIndex = COUPON_CHARS.indexOf(lastChar);
  if (charIndex < 0) return 0;
  // Map to 5%–15% discount
  const discountPct = 5 + Math.floor((charIndex / COUPON_CHARS.length) * 10);
  return Math.round((cartTotal * discountPct) / 100);
}
