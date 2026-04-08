import type {
  CartItem,
  CycleEntry,
  DailyLog,
  GameProgress,
  QuizProgress,
  UserProfile,
} from "../types";

// ── ID Generation ─────────────────────────────────────────────────────────────

export function generateId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

// ── Session (current user) ────────────────────────────────────────────────────

const SESSION_KEY = "cyrasense_current_user";

export function getCurrentUserId(): string | null {
  return localStorage.getItem(SESSION_KEY);
}

export function setCurrentUserId(id: string): void {
  localStorage.setItem(SESSION_KEY, id);
}

export function getAllUserIds(): string[] {
  try {
    const raw = localStorage.getItem("cyrasense_user_ids");
    if (!raw) return [];
    return JSON.parse(raw) as string[];
  } catch {
    return [];
  }
}

function registerUserId(id: string): void {
  const ids = getAllUserIds();
  if (!ids.includes(id)) {
    ids.push(id);
    localStorage.setItem("cyrasense_user_ids", JSON.stringify(ids));
  }
}

// ── Safe Helpers ──────────────────────────────────────────────────────────────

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

function userKey(userId: string, suffix: string): string {
  return `cyrasense_${suffix}_${userId}`;
}

// ── Profile ───────────────────────────────────────────────────────────────────

export function getProfile(userId?: string): UserProfile | null {
  const id = userId ?? getCurrentUserId();
  if (!id) return null;
  return safeGet<UserProfile | null>(userKey(id, "profile"), null);
}

export function setProfile(profile: UserProfile): void {
  safeSet(userKey(profile.id, "profile"), profile);
  registerUserId(profile.id);
  setCurrentUserId(profile.id);
}

// ── Cycles ────────────────────────────────────────────────────────────────────

export function getCycles(userId?: string): CycleEntry[] {
  const id = userId ?? getCurrentUserId();
  if (!id) return [];
  return safeGet<CycleEntry[]>(userKey(id, "cycles"), []);
}

export function addCycle(entry: CycleEntry, userId?: string): void {
  const id = userId ?? getCurrentUserId();
  if (!id) return;
  const cycles = getCycles(id);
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
  safeSet(userKey(id, "cycles"), cycles);
}

export function updateCycle(
  cycleId: string,
  updates: Partial<CycleEntry>,
  userId?: string,
): void {
  const id = userId ?? getCurrentUserId();
  if (!id) return;
  const cycles = getCycles(id);
  const idx = cycles.findIndex((c) => c.id === cycleId);
  if (idx >= 0) {
    cycles[idx] = { ...cycles[idx], ...updates };
    safeSet(userKey(id, "cycles"), cycles);
  }
}

export function deleteCycle(cycleId: string, userId?: string): void {
  const id = userId ?? getCurrentUserId();
  if (!id) return;
  const cycles = getCycles(id).filter((c) => c.id !== cycleId);
  safeSet(userKey(id, "cycles"), cycles);
}

// ── Daily Logs ────────────────────────────────────────────────────────────────

export function getDailyLogs(userId?: string): DailyLog[] {
  const id = userId ?? getCurrentUserId();
  if (!id) return [];
  return safeGet<DailyLog[]>(userKey(id, "daily_logs"), []);
}

export function getDailyLogByDate(
  date: string,
  userId?: string,
): DailyLog | null {
  return getDailyLogs(userId).find((l) => l.date === date) ?? null;
}

export function addDailyLog(log: DailyLog, userId?: string): void {
  const id = userId ?? getCurrentUserId();
  if (!id) return;
  const logs = getDailyLogs(id);
  const existing = logs.findIndex(
    (l) => l.id === log.id || l.date === log.date,
  );
  if (existing >= 0) {
    logs[existing] = log;
  } else {
    logs.push(log);
  }
  safeSet(userKey(id, "daily_logs"), logs);
}

export function updateDailyLog(
  logId: string,
  updates: Partial<DailyLog>,
  userId?: string,
): void {
  const id = userId ?? getCurrentUserId();
  if (!id) return;
  const logs = getDailyLogs(id);
  const idx = logs.findIndex((l) => l.id === logId);
  if (idx >= 0) {
    logs[idx] = { ...logs[idx], ...updates };
    safeSet(userKey(id, "daily_logs"), logs);
  }
}

// ── Quiz Progress ─────────────────────────────────────────────────────────────

export function getQuizProgress(userId?: string): QuizProgress | null {
  const id = userId ?? getCurrentUserId();
  if (!id) return null;
  return safeGet<QuizProgress | null>(userKey(id, "quiz"), null);
}

export function setQuizProgress(progress: QuizProgress, userId?: string): void {
  const id = userId ?? getCurrentUserId();
  if (!id) return;
  safeSet(userKey(id, "quiz"), progress);
}

// ── Cart ──────────────────────────────────────────────────────────────────────

export function getCart(userId?: string): CartItem[] {
  const id = userId ?? getCurrentUserId();
  if (!id) return [];
  return safeGet<CartItem[]>(userKey(id, "cart"), []);
}

export function setCart(cart: CartItem[], userId?: string): void {
  const id = userId ?? getCurrentUserId();
  if (!id) return;
  safeSet(userKey(id, "cart"), cart);
}

export function addToCart(item: Omit<CartItem, "qty">, userId?: string): void {
  const cart = getCart(userId);
  const existing = cart.findIndex((c) => c.productId === item.productId);
  if (existing >= 0) {
    cart[existing].qty = (cart[existing].qty ?? 1) + 1;
  } else {
    cart.push({ ...item, qty: 1 });
  }
  setCart(cart, userId);
}

export function updateCartQty(
  productId: string,
  qty: number,
  userId?: string,
): void {
  const cart = getCart(userId);
  const idx = cart.findIndex((c) => c.productId === productId);
  if (idx >= 0) {
    if (qty <= 0) {
      cart.splice(idx, 1);
    } else {
      cart[idx].qty = qty;
    }
    setCart(cart, userId);
  }
}

export function removeFromCart(productId: string, userId?: string): void {
  setCart(
    getCart(userId).filter((c) => c.productId !== productId),
    userId,
  );
}

export function clearCart(userId?: string): void {
  setCart([], userId);
}

// ── Game Progress ─────────────────────────────────────────────────────────────

export function getGameProgress(userId?: string): GameProgress | null {
  const id = userId ?? getCurrentUserId();
  if (!id) return null;
  return safeGet<GameProgress | null>(userKey(id, "game"), null);
}

export function setGameProgress(progress: GameProgress, userId?: string): void {
  const id = userId ?? getCurrentUserId();
  if (!id) return;
  safeSet(userKey(id, "game"), progress);
}

// ── Clear & Export ────────────────────────────────────────────────────────────

export function clearUserData(userId?: string): void {
  const id = userId ?? getCurrentUserId();
  if (!id) return;
  const suffixes = ["profile", "cycles", "daily_logs", "quiz", "cart", "game"];
  for (const suffix of suffixes) {
    localStorage.removeItem(userKey(id, suffix));
  }
  // Remove from user ids list
  const ids = getAllUserIds().filter((uid) => uid !== id);
  localStorage.setItem("cyrasense_user_ids", JSON.stringify(ids));
  localStorage.removeItem(SESSION_KEY);
}

export function clearAll(): void {
  clearUserData();
}

export function getAllData(userId?: string): Record<string, unknown> {
  const id = userId ?? getCurrentUserId();
  if (!id) return {};
  return {
    profile: getProfile(id),
    cycles: getCycles(id),
    dailyLogs: getDailyLogs(id),
    quizProgress: getQuizProgress(id),
    cart: getCart(id),
    gameProgress: getGameProgress(id),
  };
}
