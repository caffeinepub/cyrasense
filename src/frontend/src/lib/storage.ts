import type {
  CartItem,
  CycleEntry,
  DailyLog,
  QuizProgress,
  UserProfile,
} from "../types";

const KEYS = {
  PROFILE: "cyrasense_profile",
  CYCLES: "cyrasense_cycles",
  DAILY_LOGS: "cyrasense_daily_logs",
  QUIZ_PROGRESS: "cyrasense_quiz_progress",
  CART: "cyrasense_cart",
} as const;

function safeGet<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeSet<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full or unavailable
  }
}

// ── Profile ──────────────────────────────────────────────────────────────────

export function getProfile(): UserProfile | null {
  return safeGet<UserProfile | null>(KEYS.PROFILE, null);
}

export function setProfile(profile: UserProfile): void {
  safeSet(KEYS.PROFILE, profile);
}

// ── Cycles ───────────────────────────────────────────────────────────────────

export function getCycles(): CycleEntry[] {
  return safeGet<CycleEntry[]>(KEYS.CYCLES, []);
}

export function addCycle(entry: CycleEntry): void {
  const cycles = getCycles();
  const existing = cycles.findIndex((c) => c.id === entry.id);
  if (existing >= 0) {
    cycles[existing] = entry;
  } else {
    // Compute cycle length for previous cycle
    if (cycles.length > 0) {
      const prev = cycles[cycles.length - 1];
      const prevStart = new Date(prev.startDate);
      const newStart = new Date(entry.startDate);
      const diffDays = Math.round(
        (newStart.getTime() - prevStart.getTime()) / (1000 * 60 * 60 * 24),
      );
      if (diffDays > 0 && diffDays <= 60) {
        cycles[cycles.length - 1] = { ...prev, cycleLength: diffDays };
      }
    }
    cycles.push(entry);
  }
  safeSet(KEYS.CYCLES, cycles);
}

export function updateCycle(id: string, updates: Partial<CycleEntry>): void {
  const cycles = getCycles();
  const idx = cycles.findIndex((c) => c.id === id);
  if (idx >= 0) {
    cycles[idx] = { ...cycles[idx], ...updates };
    safeSet(KEYS.CYCLES, cycles);
  }
}

export function deleteCycle(id: string): void {
  const cycles = getCycles().filter((c) => c.id !== id);
  safeSet(KEYS.CYCLES, cycles);
}

// ── Daily Logs ────────────────────────────────────────────────────────────────

export function getDailyLogs(): DailyLog[] {
  return safeGet<DailyLog[]>(KEYS.DAILY_LOGS, []);
}

export function getDailyLogByDate(date: string): DailyLog | null {
  const logs = getDailyLogs();
  return logs.find((l) => l.date === date) ?? null;
}

export function addDailyLog(log: DailyLog): void {
  const logs = getDailyLogs();
  const existing = logs.findIndex(
    (l) => l.id === log.id || l.date === log.date,
  );
  if (existing >= 0) {
    logs[existing] = log;
  } else {
    logs.push(log);
  }
  safeSet(KEYS.DAILY_LOGS, logs);
}

// ── Quiz Progress ─────────────────────────────────────────────────────────────

export function getQuizProgress(): QuizProgress | null {
  return safeGet<QuizProgress | null>(KEYS.QUIZ_PROGRESS, null);
}

export function setQuizProgress(progress: QuizProgress): void {
  safeSet(KEYS.QUIZ_PROGRESS, progress);
}

// ── Cart ──────────────────────────────────────────────────────────────────────

export function getCart(): CartItem[] {
  return safeGet<CartItem[]>(KEYS.CART, []);
}

export function setCart(cart: CartItem[]): void {
  safeSet(KEYS.CART, cart);
}

export function addToCart(item: Omit<CartItem, "quantity">): void {
  const cart = getCart();
  const existing = cart.findIndex((c) => c.id === item.id);
  if (existing >= 0) {
    cart[existing].quantity += 1;
  } else {
    cart.push({ ...item, quantity: 1 });
  }
  setCart(cart);
}

export function updateCartQty(id: string, quantity: number): void {
  const cart = getCart();
  const idx = cart.findIndex((c) => c.id === id);
  if (idx >= 0) {
    if (quantity <= 0) {
      cart.splice(idx, 1);
    } else {
      cart[idx].quantity = quantity;
    }
    setCart(cart);
  }
}

export function removeFromCart(id: string): void {
  setCart(getCart().filter((c) => c.id !== id));
}

// ── Clear All ─────────────────────────────────────────────────────────────────

export function clearAll(): void {
  for (const k of Object.values(KEYS)) {
    localStorage.removeItem(k);
  }
}
