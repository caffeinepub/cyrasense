export interface UserProfile {
  id: string;
  name: string;
  dob: string; // ISO date string
  heightCm: number;
  weightKg: number;
  city: string;
  lifeStage: LifeStage;
  createdAt: string;
  notificationsEnabled: boolean;
  dataSharing: boolean;
}

export type LifeStage = "regular" | "ttc" | "irregular" | "awareness";

export const LIFE_STAGE_LABELS: Record<LifeStage, string> = {
  regular: "Regular Cycle Tracking",
  ttc: "Trying to Conceive",
  irregular: "Irregular Cycles",
  awareness: "General Awareness",
};

export interface CycleEntry {
  id: string;
  startDate: string; // ISO date string
  periodDuration: number; // days
  cycleLength?: number; // computed after next cycle starts
  notes?: string;
}

export type Mood =
  | "happy"
  | "calm"
  | "anxious"
  | "sad"
  | "irritable"
  | "energetic";

export const MOOD_LABELS: Record<Mood, string> = {
  happy: "Happy 😊",
  calm: "Calm 😌",
  anxious: "Anxious 😰",
  sad: "Sad 😢",
  irritable: "Irritable 😤",
  energetic: "Energetic ⚡",
};

export type Symptom =
  | "cramping"
  | "bloating"
  | "fatigue"
  | "headache"
  | "backache"
  | "breast_tenderness"
  | "spotting"
  | "nausea"
  | "clear_discharge"
  | "heavy_flow";

export const SYMPTOM_LABELS: Record<Symptom, string> = {
  cramping: "Cramping",
  bloating: "Bloating",
  fatigue: "Fatigue",
  headache: "Headache",
  backache: "Backache",
  breast_tenderness: "Breast Tenderness",
  spotting: "Spotting",
  nausea: "Nausea",
  clear_discharge: "Clear Discharge",
  heavy_flow: "Heavy Flow",
};

export interface DailyLog {
  id: string;
  date: string; // ISO date string (YYYY-MM-DD)
  painLevel: number; // 1–10
  mood: Mood;
  symptoms: Symptom[];
  notes: string;
  cycleDay?: number; // day within cycle
}

export interface QuizProgress {
  totalPoints: number;
  level: QuizLevel;
  lastQuizDate: string; // ISO date YYYY-MM-DD
  answeredQuestionIds: number[];
  todayScore: number;
  todayTotal: number;
}

export type QuizLevel = "beginner" | "aware" | "informed" | "expert";

export const QUIZ_LEVEL_THRESHOLDS: Record<QuizLevel, number> = {
  beginner: 0,
  aware: 50,
  informed: 150,
  expert: 300,
};

export const QUIZ_LEVEL_LABELS: Record<QuizLevel, string> = {
  beginner: "Beginner",
  aware: "Aware",
  informed: "Informed",
  expert: "Expert",
};

export interface CartItem {
  id: string;
  name: string;
  price: number; // INR
  quantity: number;
  image: string;
  description: string;
  category: string;
}

export type CyclePhase = "menstrual" | "follicular" | "ovulation" | "luteal";

export interface CyclePhaseInfo {
  phase: CyclePhase;
  dayInCycle: number;
  daysUntilNext: number;
  label: string;
  message: string;
  color: string;
}

export interface Anomaly {
  type:
    | "delayed_cycle"
    | "consecutive_irregular"
    | "severe_pain"
    | "repeated_spotting";
  severity: "mild" | "moderate" | "high";
  message: string;
  recommendation:
    | "continue_monitoring"
    | "lifestyle_adjustments"
    | "professional_consultation";
}
