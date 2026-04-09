// ── Life Stage ────────────────────────────────────────────────────────────────

export type LifeStage =
  | "teen"
  | "adult"
  | "expecting"
  | "perimenopause"
  // Legacy values (kept for backward compat with existing data)
  | "regular"
  | "ttc"
  | "irregular"
  | "awareness";

export const LIFE_STAGE_LABELS: Record<LifeStage, string> = {
  teen: "Teen (13–17)",
  adult: "Adult (18–45)",
  expecting: "Pregnancy Aware",
  perimenopause: "Perimenopause",
  // Legacy
  regular: "Regular Cycle Tracking",
  ttc: "Trying to Conceive",
  irregular: "Irregular Cycles",
  awareness: "General Awareness",
};

// ── User Settings ─────────────────────────────────────────────────────────────

export interface UserSettings {
  theme: "light" | "dark" | "system";
  notifications: boolean;
  dataSharing: boolean;
}

// ── User Profile ──────────────────────────────────────────────────────────────

export interface UserProfile {
  id: string;
  name: string;
  // New field names
  age?: number;
  dateOfBirth?: string;
  height?: number;
  heightUnit?: "cm" | "ft";
  weight?: number;
  weightUnit?: "kg" | "lbs";
  settings?: UserSettings;
  // Legacy field names (kept for backward compat with onboarding page)
  dob?: string;
  heightCm?: number;
  weightKg?: number;
  notificationsEnabled?: boolean;
  dataSharing?: boolean;
  // Common
  city: string;
  lifeStage: LifeStage;
  createdAt: string; // ISO
}

// ── Cycle ─────────────────────────────────────────────────────────────────────

export interface CycleEntry {
  id: string;
  startDate: string; // ISO date string YYYY-MM-DD
  periodDuration: number; // days
  cycleLength?: number; // computed after next cycle starts
  notes?: string;
}

// ── Mood & Symptoms ───────────────────────────────────────────────────────────

export type Mood =
  | "happy"
  | "sad"
  | "anxious"
  | "calm"
  | "irritable"
  | "energetic"
  | "tired"
  | "neutral";

export const MOOD_LABELS: Record<Mood, string> = {
  happy: "Happy",
  sad: "Sad",
  anxious: "Anxious",
  calm: "Calm",
  irritable: "Irritable",
  energetic: "Energetic",
  tired: "Tired",
  neutral: "Neutral",
};

export const MOOD_EMOJIS: Record<Mood, string> = {
  happy: "😊",
  sad: "😢",
  anxious: "😰",
  calm: "😌",
  irritable: "😤",
  energetic: "⚡",
  tired: "😴",
  neutral: "😐",
};

export type Symptom =
  | "cramps"
  | "cramping" // legacy alias
  | "bloating"
  | "headache"
  | "backPain"
  | "backache" // legacy alias
  | "nausea"
  | "fatigue"
  | "spotting"
  | "breastTenderness"
  | "breast_tenderness" // legacy alias
  | "moodSwings"
  | "acne"
  | "insomnia"
  | "clear_discharge" // legacy
  | "heavy_flow" // legacy
  | string;

export const SYMPTOM_LABELS: Record<string, string> = {
  // New names
  cramps: "Cramps",
  bloating: "Bloating",
  headache: "Headache",
  backPain: "Back Pain",
  nausea: "Nausea",
  fatigue: "Fatigue",
  spotting: "Spotting",
  breastTenderness: "Breast Tenderness",
  moodSwings: "Mood Swings",
  acne: "Acne",
  insomnia: "Insomnia",
  // Legacy aliases
  cramping: "Cramping",
  backache: "Backache",
  breast_tenderness: "Breast Tenderness",
  clear_discharge: "Clear Discharge",
  heavy_flow: "Heavy Flow",
};

// ── Daily Log ─────────────────────────────────────────────────────────────────

export interface DailyLog {
  id: string;
  date: string; // ISO date string YYYY-MM-DD
  // New field name
  pain?: number; // 1–10
  // Legacy field name (kept for backward compat with log/insights pages)
  painLevel?: number; // 1–10
  mood: Mood | null;
  symptoms: Symptom[];
  notes: string;
  createdAt?: string; // ISO
  cycleDay?: number; // day within cycle (legacy)
}

// ── Quiz Progress ─────────────────────────────────────────────────────────────

// Legacy level type
export type QuizLevel = "beginner" | "aware" | "informed" | "expert";

export const QUIZ_LEVEL_LABELS: Record<string, string> = {
  // New numeric levels
  0: "Beginner",
  1: "Aware",
  2: "Informed",
  3: "Expert",
  // Legacy string levels
  beginner: "Beginner",
  aware: "Aware",
  informed: "Informed",
  expert: "Expert",
};

export const QUIZ_LEVEL_THRESHOLDS: Record<QuizLevel, number> = {
  beginner: 0,
  aware: 50,
  informed: 150,
  expert: 300,
};

export interface QuizProgress {
  // New shape fields
  points?: number;
  level?: number | QuizLevel; // 0-3 or string
  lastQuizDate: string; // YYYY-MM-DD
  completedQuizzes?: string[];
  rewardCoupons?: string[];
  highScores?: Record<string, number>;
  // Legacy shape fields (kept for backward compat with learn page)
  totalPoints?: number;
  answeredQuestionIds?: number[];
  todayScore?: number;
  todayTotal?: number;
}

// ── Cart ──────────────────────────────────────────────────────────────────────

export interface CartItem {
  // New field names
  productId?: string;
  qty?: number;
  imageUrl?: string;
  // Legacy field names (kept for backward compat with cart/store pages)
  id?: string;
  quantity?: number;
  image?: string;
  description?: string;
  category?: string;
  // Common
  name: string;
  price: number; // INR
}

// ── Cycle Phase ───────────────────────────────────────────────────────────────

export type CyclePhase = "menstrual" | "follicular" | "ovulation" | "luteal";

export interface CyclePhaseInfo {
  phase: CyclePhase;
  // New field names
  dayOfCycle: number;
  daysUntilNextPeriod: number;
  // Legacy field names (kept for backward compat with dashboard page)
  dayInCycle?: number;
  daysUntilNext?: number;
  label?: string;
  // Common
  message: string;
  color: string;
  bgColor: string;
  emoji: string;
}

// ── Anomaly ───────────────────────────────────────────────────────────────────

export interface Anomaly {
  type:
    | "delayed_cycle"
    | "irregular_pattern"
    | "consecutive_irregular" // legacy alias
    | "severe_pain"
    | "repeated_spotting";
  severity: "mild" | "moderate" | "high";
  message: string;
  recommendation: string;
}

// ── Insight Card ──────────────────────────────────────────────────────────────

export interface InsightCard {
  title: string;
  description: string;
  severity: "info" | "mild" | "moderate" | "high";
  recommendation: string;
  why: string;
}

// ── Game Progress ─────────────────────────────────────────────────────────────

export interface GameProgress {
  holdBreathBestTime: number; // seconds
  mythFactScore: number;
  lastPlayedDate: string; // YYYY-MM-DD
  puzzleBestMoves?: number; // fewest moves to solve
  puzzleBestTime?: number; // fastest solve time in seconds
}
