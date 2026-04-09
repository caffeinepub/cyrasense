import { Switch } from "@/components/ui/switch";
import { useRouter } from "@tanstack/react-router";
import {
  Bell,
  BellRing,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Download,
  Globe,
  Heart,
  HelpCircle,
  Info,
  Lock,
  LogOut,
  MapPin,
  Moon,
  RefreshCw,
  Shield,
  Sliders,
  Star,
  Trash2,
  User,
  Users,
  Volume2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Layout } from "../components/Layout";
import {
  clearUserData,
  getAllData,
  getProfile,
  setProfile,
} from "../lib/storage";
import type { LifeStage, UserProfile } from "../types";
import { LIFE_STAGE_LABELS } from "../types";

// ── Constants ──────────────────────────────────────────────────────────────────

const AVATARS = ["🌸", "🌺", "🦋", "🌙", "⭐", "🌷", "💫", "🌼"];
const AVATAR_BG = [
  "oklch(0.92 0.08 355)",
  "oklch(0.88 0.12 18)",
  "oklch(0.90 0.07 290)",
  "oklch(0.85 0.05 270)",
  "oklch(0.93 0.10 88)",
  "oklch(0.91 0.09 0)",
  "oklch(0.89 0.07 320)",
  "oklch(0.93 0.09 70)",
];

const HEALTH_GOALS = [
  "Track my cycle",
  "Manage period pain",
  "Improve energy levels",
  "Plan for pregnancy",
  "Understand my hormones",
  "Better sleep during cycle",
  "Manage PMS symptoms",
];

const LANGUAGES = [
  { value: "en", label: "English" },
  { value: "hi", label: "हिंदी (Hindi)" },
  { value: "ta", label: "தமிழ் (Tamil)" },
];

const FAQ_ITEMS = [
  {
    q: "How is my data stored?",
    a: "All your data is stored locally on your device using secure browser storage. Nothing is sent to external servers.",
  },
  {
    q: "Can I use this app for multiple users?",
    a: "Yes! Each user registers separately and data is isolated per user. Use 'Switch User' in Account settings.",
  },
  {
    q: "What does the wellness score mean?",
    a: "Your wellness score (0–100) is calculated from your cycle regularity, mood patterns, pain levels, and logging consistency.",
  },
  {
    q: "Is this app a medical tool?",
    a: "No. CyraSense provides wellness guidance only. Always consult a healthcare provider for medical concerns.",
  },
  {
    q: "How do I reset my cycle data?",
    a: "Go to Calendar → Reset Cycle to start fresh, or use Privacy > Clear All Data to reset everything.",
  },
];

const TERMS_TEXT = `Terms of Use

Last updated: April 2026

1. Acceptance of Terms
By using CyraSense, you agree to these terms of use.

2. Health Disclaimer
CyraSense is a personal wellness tool and not a medical device. Information provided is for educational purposes only and should not replace professional medical advice.

3. Data Storage
All your personal health data is stored locally on your device. We do not collect, transmit, or store your personal data on any server.

4. User Responsibility
You are responsible for the accuracy of data you enter and the decisions you make based on the app's suggestions.

5. Limitation of Liability
CyraSense is not liable for any health decisions made based on the app's insights or suggestions.

6. Changes to Terms
We may update these terms. Continued use of the app constitutes acceptance of the revised terms.

Contact: support@cyrasense.ai`;

// ── Helpers ────────────────────────────────────────────────────────────────────

function calcAgeFromDob(dob: string): number {
  if (!dob) return 0;
  const birth = new Date(dob);
  const today = new Date();
  let a = today.getFullYear() - birth.getFullYear();
  if (
    today.getMonth() < birth.getMonth() ||
    (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())
  )
    a--;
  return a;
}

function heightCmToFtIn(cm: number): { ft: number; inches: number } {
  const totalInches = cm / 2.54;
  const ft = Math.floor(totalInches / 12);
  const inches = Math.round(totalInches % 12);
  return { ft, inches };
}

function ftInToCm(ft: number, inches: number): number {
  return Math.round((ft * 12 + inches) * 2.54);
}

function minRealisticWeight(heightCm: number): number {
  return (heightCm - 100) * 0.4;
}

function applyTheme(theme: "light" | "dark") {
  if (theme === "dark") {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }
  localStorage.setItem("cyrasense_theme", theme);
}

const LIFE_STAGE_OPTIONS: LifeStage[] = [
  "regular",
  "ttc",
  "irregular",
  "awareness",
];

const inputCls =
  "w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-smooth placeholder:text-muted-foreground";

// ── Sub-components ─────────────────────────────────────────────────────────────

function SectionCard({
  icon,
  title,
  badge,
  children,
  "data-ocid": ocid,
}: {
  icon: React.ReactNode;
  title: string;
  badge?: string;
  children: React.ReactNode;
  "data-ocid"?: string;
}) {
  return (
    <div
      className="bg-card rounded-2xl border border-border/60 overflow-hidden shadow-sm"
      data-ocid={ocid}
    >
      <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border/40">
        <span className="text-primary">{icon}</span>
        <span className="font-semibold text-sm text-foreground flex-1">
          {title}
        </span>
        {badge && (
          <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">
            {badge}
          </span>
        )}
      </div>
      <div className="px-4 pb-4 pt-3">{children}</div>
    </div>
  );
}

function ToggleRow({
  label,
  description,
  icon,
  checked,
  onChange,
  "data-ocid": ocid,
}: {
  label: string;
  description?: string;
  icon?: React.ReactNode;
  checked: boolean;
  onChange: (v: boolean) => void;
  "data-ocid"?: string;
}) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-border/30 last:border-0">
      <div className="min-w-0 flex-1 pr-4 flex items-start gap-2.5">
        {icon && (
          <span className="text-muted-foreground mt-0.5 shrink-0">{icon}</span>
        )}
        <div>
          <p className="text-sm font-medium text-foreground">{label}</p>
          {description && (
            <p className="text-xs text-muted-foreground mt-0.5">
              {description}
            </p>
          )}
        </div>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} data-ocid={ocid} />
    </div>
  );
}

function SaveButton({
  onClick,
  saved,
  label = "Save Changes",
  ocid,
}: {
  onClick: () => void;
  saved: boolean;
  label?: string;
  ocid?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-ocid={ocid}
      className={`w-full py-2.5 rounded-xl text-sm font-semibold transition-smooth ${
        saved
          ? "bg-green-500/15 text-green-700 dark:text-green-400 border border-green-500/30"
          : "text-primary-foreground hover:opacity-90"
      }`}
      style={
        saved
          ? undefined
          : {
              background:
                "linear-gradient(135deg, oklch(0.72 0.18 0), oklch(0.55 0.22 25))",
            }
      }
    >
      {saved ? "✓ Saved!" : label}
    </button>
  );
}

function ConfirmModal({
  title,
  description,
  confirmLabel,
  confirmDestructive,
  onCancel,
  onConfirm,
}: {
  title: string;
  description: string;
  confirmLabel: string;
  confirmDestructive?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <dialog
      open
      className="fixed inset-0 z-50 w-full h-full m-0 p-4 flex items-end justify-center bg-foreground/30 backdrop-blur-sm border-0 max-w-none"
      aria-label="Confirmation dialog"
      onKeyDown={(e) => {
        if (e.key === "Escape") onCancel();
      }}
    >
      <div className="bg-card w-full max-w-sm rounded-3xl p-5 border border-border shadow-xl animate-fade-in-up">
        <div className="flex items-center gap-3 mb-3">
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${confirmDestructive ? "bg-destructive/10" : "bg-primary/10"}`}
          >
            <Trash2
              size={20}
              className={
                confirmDestructive ? "text-destructive" : "text-primary"
              }
            />
          </div>
          <div>
            <p className="font-bold text-foreground text-sm">{title}</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              This action cannot be undone
            </p>
          </div>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed mb-4">
          {description}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            data-ocid="modal-cancel"
            className="flex-1 py-2.5 rounded-xl border border-border text-sm text-muted-foreground hover:bg-muted/40 transition-smooth"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            data-ocid="modal-confirm"
            className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-smooth ${
              confirmDestructive
                ? "bg-destructive text-white hover:opacity-90"
                : "text-primary-foreground hover:opacity-90"
            }`}
            style={
              confirmDestructive
                ? undefined
                : {
                    background:
                      "linear-gradient(135deg, oklch(0.72 0.18 0), oklch(0.55 0.22 25))",
                  }
            }
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-border/40 last:border-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-start justify-between py-3 gap-3 text-left"
      >
        <span className="text-sm font-medium text-foreground leading-snug">
          {q}
        </span>
        {open ? (
          <ChevronUp
            size={15}
            className="shrink-0 text-muted-foreground mt-0.5"
          />
        ) : (
          <ChevronDown
            size={15}
            className="shrink-0 text-muted-foreground mt-0.5"
          />
        )}
      </button>
      {open && (
        <p className="text-sm text-muted-foreground pb-3 leading-relaxed -mt-1 animate-fade-in">
          {a}
        </p>
      )}
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────────

export default function SettingsPage() {
  const router = useRouter();

  // Core state
  const [profile, setProfileState] = useState<UserProfile | null>(null);

  // Profile form
  const [pName, setPName] = useState("");
  const [pDob, setPDob] = useState("");
  const [pHeightCm, setPHeightCm] = useState(160);
  const [pFt, setPFt] = useState(5);
  const [pIn, setPIn] = useState(4);
  const [pWeight, setPWeight] = useState(60);
  const [pCity, setPCity] = useState("");
  const [heightUnit, setHeightUnit] = useState<"cm" | "ft">("cm");
  const [selectedAvatar, setSelectedAvatar] = useState(0);
  const [profileSaved, setProfileSaved] = useState(false);
  const [profileError, setProfileError] = useState("");

  // Health profile
  const [cycleLength, setCycleLength] = useState(28);
  const [periodDuration, setPeriodDuration] = useState(5);
  const [healthGoals, setHealthGoals] = useState<string[]>([]);
  const [medicalNotes, setMedicalNotes] = useState("");
  const [healthSaved, setHealthSaved] = useState(false);
  const [stageVal, setStageVal] = useState<LifeStage>("regular");

  // Preferences
  const [darkMode, setDarkMode] = useState(false);
  const [language, setLanguage] = useState("en");
  const [periodReminders, setPeriodReminders] = useState(false);
  const [ovulationAlerts, setOvulationAlerts] = useState(false);
  const [notifSound, setNotifSound] = useState(true);
  const [prefSaved, setPrefSaved] = useState(false);

  // Privacy
  const [exportSuccess, setExportSuccess] = useState(false);
  const [showClearModal, setShowClearModal] = useState(false);

  // Account
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // About/Feedback
  const [feedbackRating, setFeedbackRating] = useState(0);
  const [feedbackText, setFeedbackText] = useState("");
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [showTerms, setShowTerms] = useState(false);

  // Completeness
  const completeness = (() => {
    let filled = 0;
    const total = 6;
    if (pName.trim()) filled++;
    if (pDob) filled++;
    if (pHeightCm > 0) filled++;
    if (pWeight > 0) filled++;
    if (pCity.trim()) filled++;
    if (healthGoals.length > 0) filled++;
    return Math.round((filled / total) * 100);
  })();

  useEffect(() => {
    const p = getProfile();
    if (!p) return;
    setProfileState(p);
    setPName(p.name);
    setPDob(p.dob ?? p.dateOfBirth ?? "");
    const hcm = p.heightCm ?? p.height ?? 160;
    setPHeightCm(hcm);
    const { ft, inches } = heightCmToFtIn(hcm);
    setPFt(ft);
    setPIn(inches);
    setPWeight(p.weightKg ?? p.weight ?? 60);
    setPCity(p.city ?? "");
    setStageVal(p.lifeStage as LifeStage);

    // avatar from localStorage
    const savedAvatar = localStorage.getItem(`cyrasense_avatar_${p.id}`);
    if (savedAvatar !== null) setSelectedAvatar(Number(savedAvatar));

    // health profile extras
    const savedHL = localStorage.getItem(`cyrasense_health_${p.id}`);
    if (savedHL) {
      try {
        const h = JSON.parse(savedHL) as {
          cycleLength: number;
          periodDuration: number;
          healthGoals: string[];
          medicalNotes: string;
        };
        setCycleLength(h.cycleLength ?? 28);
        setPeriodDuration(h.periodDuration ?? 5);
        setHealthGoals(h.healthGoals ?? []);
        setMedicalNotes(h.medicalNotes ?? "");
      } catch {
        /* ignore */
      }
    }

    // theme
    const savedTheme =
      localStorage.getItem("cyrasense_theme") ?? p.settings?.theme ?? "light";
    const isDark = savedTheme === "dark";
    setDarkMode(isDark);
    applyTheme(isDark ? "dark" : "light");

    // notifications
    const pr = p as UserProfile & {
      periodReminders?: boolean;
      ovulationAlerts?: boolean;
      notifSound?: boolean;
      language?: string;
    };
    setPeriodReminders(pr.periodReminders ?? false);
    setOvulationAlerts(pr.ovulationAlerts ?? false);
    setNotifSound(pr.notifSound ?? true);
    setLanguage(pr.language ?? "en");
  }, []);

  const age = profile
    ? calcAgeFromDob(profile.dob ?? profile.dateOfBirth ?? "")
    : 0;

  function getEffectiveHeightCm(): number {
    return heightUnit === "cm" ? pHeightCm : ftInToCm(pFt, pIn);
  }

  function handleSaveProfile() {
    if (!profile) return;
    setProfileError("");
    const name = pName.trim();
    if (!name) {
      setProfileError("Name cannot be empty.");
      return;
    }
    const ageCheck = calcAgeFromDob(pDob);
    if (pDob && (ageCheck < 10 || ageCheck > 60)) {
      setProfileError("Age must be between 10 and 60.");
      return;
    }
    const heightCm = getEffectiveHeightCm();
    if (heightCm < 100 || heightCm > 250) {
      setProfileError("Height must be between 100–250 cm.");
      return;
    }
    const minW = minRealisticWeight(heightCm);
    if (pWeight < minW) {
      setProfileError(
        "Your entered details seem unusual. Please recheck height and weight.",
      );
      return;
    }
    if (pWeight > 300) {
      setProfileError("Please enter a realistic weight.");
      return;
    }

    const updated: UserProfile = {
      ...profile,
      name,
      dob: pDob,
      heightCm,
      weightKg: pWeight,
      city: pCity.trim(),
      lifeStage: stageVal,
    };
    setProfile(updated);
    setProfileState(updated);
    localStorage.setItem(
      `cyrasense_avatar_${profile.id}`,
      String(selectedAvatar),
    );
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 3000);
  }

  function handleAvatarSelect(idx: number) {
    setSelectedAvatar(idx);
    if (profile) {
      localStorage.setItem(`cyrasense_avatar_${profile.id}`, String(idx));
    }
  }

  function handleSaveHealth() {
    if (!profile) return;
    const data = { cycleLength, periodDuration, healthGoals, medicalNotes };
    localStorage.setItem(
      `cyrasense_health_${profile.id}`,
      JSON.stringify(data),
    );
    setHealthSaved(true);
    setTimeout(() => setHealthSaved(false), 3000);
  }

  function handleDarkMode(val: boolean) {
    setDarkMode(val);
    applyTheme(val ? "dark" : "light");
    if (!profile) return;
    const updated: UserProfile = {
      ...profile,
      settings: {
        ...(profile.settings ?? { notifications: true, dataSharing: false }),
        theme: val ? "dark" : "light",
      },
    };
    setProfile(updated);
    setProfileState(updated);
  }

  function handleSavePreferences() {
    if (!profile) return;
    const updated = {
      ...profile,
      periodReminders,
      ovulationAlerts,
      notifSound,
      language,
    } as UserProfile & {
      periodReminders: boolean;
      ovulationAlerts: boolean;
      notifSound: boolean;
      language: string;
    };
    setProfile(updated as UserProfile);
    setProfileState(updated as UserProfile);
    setPrefSaved(true);
    setTimeout(() => setPrefSaved(false), 3000);
  }

  function handleExportData() {
    const data = getAllData();
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cyrasense-data-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setExportSuccess(true);
    setTimeout(() => setExportSuccess(false), 4000);
  }

  function handleClearData() {
    if (!profile) return;
    clearUserData(profile.id);
    router.navigate({ to: "/onboarding" });
  }

  function handleLogout() {
    if (profile) {
      localStorage.removeItem("cyrasense_current_user");
    }
    router.navigate({ to: "/onboarding" });
  }

  function handleDeleteConfirm() {
    clearUserData();
    router.navigate({ to: "/onboarding" });
  }

  function handleSwitchUser() {
    localStorage.removeItem("cyrasense_current_user");
    router.navigate({ to: "/onboarding" });
  }

  function handleSendFeedback() {
    if (!profile) return;
    const fb = {
      rating: feedbackRating,
      text: feedbackText,
      date: new Date().toISOString(),
    };
    localStorage.setItem(
      `cyrasense_feedback_${profile.id}`,
      JSON.stringify(fb),
    );
    setFeedbackSent(true);
    setTimeout(() => setFeedbackSent(false), 4000);
  }

  function toggleGoal(goal: string) {
    setHealthGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal],
    );
  }

  if (!profile) return null;

  const maxDob = (() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 10);
    return d.toISOString().slice(0, 10);
  })();
  const minDob = (() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 60);
    return d.toISOString().slice(0, 10);
  })();

  return (
    <Layout>
      <div className="flex flex-col gap-4 animate-fade-in-up pb-4">
        {/* Page header */}
        <div className="pt-2 pb-1">
          <h1 className="text-2xl font-bold text-foreground font-display">
            Settings
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage your account and preferences
          </p>
        </div>

        {/* ── PROFILE HEADER CARD ─────────────────────────────────────────── */}
        <div
          className="rounded-3xl p-5 shadow-sm border border-border/40"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.95 0.06 355 / 0.9), oklch(0.93 0.05 290 / 0.8))",
          }}
          data-ocid="profile-header-card"
        >
          {/* Avatar + Name */}
          <div className="flex items-center gap-4 mb-4">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shrink-0 shadow-sm"
              style={{ background: AVATAR_BG[selectedAvatar] }}
              aria-label="Selected avatar"
            >
              {AVATARS[selectedAvatar]}
            </div>
            <div className="min-w-0">
              <p className="font-bold text-foreground text-lg truncate">
                {profile.name}
              </p>
              <p className="text-sm text-muted-foreground">
                {age > 0 ? `${age} years · ` : ""}
                {profile.city || "No city set"}
              </p>
              <span className="inline-block mt-1 text-xs bg-primary/10 text-primary px-2.5 py-0.5 rounded-full font-medium">
                {LIFE_STAGE_LABELS[profile.lifeStage as LifeStage] ??
                  "Active Tracker"}
              </span>
            </div>
          </div>

          {/* Profile completeness */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-medium text-foreground">
                Profile completeness
              </span>
              <span className="text-xs font-bold text-primary">
                {completeness}%
              </span>
            </div>
            <div className="h-2 bg-background/60 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${completeness}%`,
                  background:
                    "linear-gradient(90deg, oklch(0.72 0.18 0), oklch(0.75 0.12 290))",
                }}
              />
            </div>
          </div>
        </div>

        {/* ── SECTION 1: PROFILE ──────────────────────────────────────────── */}
        <SectionCard
          icon={<User size={18} />}
          title="Profile"
          data-ocid="section-profile"
        >
          {/* Avatar selector */}
          <div className="mb-4">
            <p className="text-xs font-medium text-muted-foreground mb-2">
              Choose your avatar
            </p>
            <div className="flex gap-2 flex-wrap">
              {AVATARS.map((av, idx) => (
                <button
                  key={av}
                  type="button"
                  onClick={() => handleAvatarSelect(idx)}
                  data-ocid={`avatar-${idx}`}
                  className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center transition-smooth ${
                    selectedAvatar === idx
                      ? "ring-2 ring-primary shadow-sm scale-110"
                      : "opacity-70 hover:opacity-100 hover:scale-105"
                  }`}
                  style={{ background: AVATAR_BG[idx] }}
                  aria-label={`Avatar option ${idx + 1}`}
                >
                  {av}
                </button>
              ))}
            </div>
          </div>

          {/* Editable fields */}
          <div className="flex flex-col gap-3">
            <div>
              <label
                htmlFor="sp-name"
                className="text-xs font-medium text-muted-foreground block mb-1"
              >
                Display Name
              </label>
              <input
                id="sp-name"
                type="text"
                value={pName}
                onChange={(e) => setPName(e.target.value)}
                className={inputCls}
                placeholder="Your name"
                data-ocid="sp-name"
              />
            </div>

            <div>
              <label
                htmlFor="sp-dob"
                className="text-xs font-medium text-muted-foreground block mb-1"
              >
                Date of Birth
              </label>
              <input
                id="sp-dob"
                type="date"
                value={pDob}
                min={minDob}
                max={maxDob}
                onChange={(e) => setPDob(e.target.value)}
                className={inputCls}
                data-ocid="sp-dob"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-muted-foreground">
                  Height
                </span>
                <div className="flex rounded-lg overflow-hidden border border-border text-xs">
                  {(["cm", "ft"] as const).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setHeightUnit(u)}
                      className={`px-2.5 py-1 transition-smooth ${
                        heightUnit === u
                          ? "bg-primary text-primary-foreground font-semibold"
                          : "bg-card text-muted-foreground hover:bg-muted/50"
                      }`}
                      data-ocid={`sp-height-unit-${u}`}
                    >
                      {u}
                    </button>
                  ))}
                </div>
              </div>
              {heightUnit === "cm" ? (
                <div className="flex items-center gap-2">
                  <input
                    id="sp-height-cm"
                    type="number"
                    min={100}
                    max={250}
                    value={pHeightCm}
                    onChange={(e) => setPHeightCm(Number(e.target.value))}
                    className={inputCls}
                    data-ocid="sp-height-cm"
                  />
                  <span className="text-sm text-muted-foreground shrink-0">
                    cm
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={3}
                    max={8}
                    value={pFt}
                    onChange={(e) => setPFt(Number(e.target.value))}
                    className={inputCls}
                    data-ocid="sp-height-ft"
                  />
                  <span className="text-sm text-muted-foreground shrink-0">
                    ft
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={11}
                    value={pIn}
                    onChange={(e) => setPIn(Number(e.target.value))}
                    className={inputCls}
                    data-ocid="sp-height-in"
                  />
                  <span className="text-sm text-muted-foreground shrink-0">
                    in
                  </span>
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="sp-weight"
                className="text-xs font-medium text-muted-foreground block mb-1"
              >
                Weight (kg)
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="sp-weight"
                  type="number"
                  min={20}
                  max={300}
                  step={0.5}
                  value={pWeight}
                  onChange={(e) =>
                    setPWeight(Number.parseFloat(e.target.value) || 0)
                  }
                  className={inputCls}
                  data-ocid="sp-weight"
                />
                <span className="text-sm text-muted-foreground shrink-0">
                  kg
                </span>
              </div>
            </div>

            <div>
              <label
                htmlFor="sp-city"
                className="text-xs font-medium text-muted-foreground block mb-1"
              >
                City
              </label>
              <div className="relative">
                <MapPin
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                />
                <input
                  id="sp-city"
                  type="text"
                  value={pCity}
                  onChange={(e) => setPCity(e.target.value)}
                  placeholder="e.g. Mumbai"
                  className={`${inputCls} pl-8`}
                  data-ocid="sp-city"
                />
              </div>
            </div>

            {profileError && (
              <p
                className="text-xs text-destructive bg-destructive/8 rounded-lg px-3 py-2 animate-fade-in"
                data-ocid="sp-error"
              >
                {profileError}
              </p>
            )}

            <SaveButton
              onClick={handleSaveProfile}
              saved={profileSaved}
              label="Save Profile"
              ocid="sp-save-profile"
            />
          </div>
        </SectionCard>

        {/* ── SECTION 2: HEALTH PROFILE ────────────────────────────────────── */}
        <SectionCard
          icon={<Heart size={18} />}
          title="Health Profile"
          data-ocid="section-health-profile"
        >
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="hp-cycle-length"
                  className="text-xs font-medium text-muted-foreground block mb-1"
                >
                  Cycle Length (days)
                </label>
                <input
                  id="hp-cycle-length"
                  type="number"
                  min={21}
                  max={35}
                  value={cycleLength}
                  onChange={(e) => setCycleLength(Number(e.target.value))}
                  className={inputCls}
                  data-ocid="hp-cycle-length"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Range: 21–35
                </p>
              </div>
              <div>
                <label
                  htmlFor="hp-period-duration"
                  className="text-xs font-medium text-muted-foreground block mb-1"
                >
                  Period Duration (days)
                </label>
                <input
                  id="hp-period-duration"
                  type="number"
                  min={2}
                  max={8}
                  value={periodDuration}
                  onChange={(e) => setPeriodDuration(Number(e.target.value))}
                  className={inputCls}
                  data-ocid="hp-period-duration"
                />
                <p className="text-xs text-muted-foreground mt-1">Range: 2–8</p>
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-muted-foreground mb-2">
                Health Goals
              </p>
              <div className="flex flex-col gap-2">
                {HEALTH_GOALS.map((goal) => (
                  <label
                    key={goal}
                    className="flex items-center gap-3 py-2 px-3 rounded-xl border border-border/50 bg-background cursor-pointer hover:bg-muted/30 transition-smooth"
                    data-ocid={`goal-${goal.toLowerCase().replace(/\s+/g, "-")}`}
                  >
                    <input
                      type="checkbox"
                      checked={healthGoals.includes(goal)}
                      onChange={() => toggleGoal(goal)}
                      className="w-4 h-4 accent-primary"
                    />
                    <span className="text-sm text-foreground">{goal}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-muted-foreground mb-2">
                Life Stage
              </p>
              <div className="relative">
                <select
                  value={stageVal}
                  onChange={(e) => setStageVal(e.target.value as LifeStage)}
                  className="w-full appearance-none px-3.5 py-2.5 pr-10 rounded-xl border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-smooth"
                  data-ocid="sp-life-stage"
                >
                  {LIFE_STAGE_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {LIFE_STAGE_LABELS[s]}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="hp-notes"
                className="text-xs font-medium text-muted-foreground block mb-1"
              >
                Allergies / Medical Notes (optional)
              </label>
              <textarea
                id="hp-notes"
                value={medicalNotes}
                onChange={(e) => setMedicalNotes(e.target.value)}
                placeholder="Any allergies, sensitivities, or notes for your own reference..."
                rows={3}
                className={`${inputCls} resize-none`}
                data-ocid="hp-medical-notes"
              />
            </div>

            <SaveButton
              onClick={handleSaveHealth}
              saved={healthSaved}
              label="Save Health Profile"
              ocid="hp-save"
            />
          </div>
        </SectionCard>

        {/* ── SECTION 3: PREFERENCES ────────────────────────────────────────── */}
        <SectionCard
          icon={<Sliders size={18} />}
          title="Preferences"
          data-ocid="section-preferences"
        >
          {/* Dark mode */}
          <ToggleRow
            label="Dark Mode"
            description="Switch to a darker interface for comfortable viewing"
            icon={<Moon size={15} />}
            checked={darkMode}
            onChange={handleDarkMode}
            data-ocid="toggle-dark-mode"
          />

          {/* Language */}
          <div className="py-3 border-b border-border/30">
            <div className="flex items-center gap-2.5 mb-2">
              <Globe size={15} className="text-muted-foreground" />
              <p className="text-sm font-medium text-foreground">Language</p>
            </div>
            <div className="relative">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full appearance-none px-3.5 py-2 pr-10 rounded-xl border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-smooth"
                data-ocid="pref-language"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.value} value={l.value}>
                    {l.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
            </div>
            {language === "hi" && (
              <p className="text-xs text-primary mt-1.5 animate-fade-in">
                हिंदी भाषा प्राथमिकता सहेजी गई
              </p>
            )}
            {language === "ta" && (
              <p className="text-xs text-primary mt-1.5 animate-fade-in">
                தமிழ் மொழி விருப்பம் சேமிக்கப்பட்டது
              </p>
            )}
          </div>

          <ToggleRow
            label="Period Reminders"
            description="Remind me 2 days before my period"
            icon={<Bell size={15} />}
            checked={periodReminders}
            onChange={setPeriodReminders}
            data-ocid="toggle-period-reminders"
          />

          <ToggleRow
            label="Ovulation Window Alerts"
            description="Notify me during my fertile window"
            icon={<BellRing size={15} />}
            checked={ovulationAlerts}
            onChange={setOvulationAlerts}
            data-ocid="toggle-ovulation-alerts"
          />

          <ToggleRow
            label="Notification Sound"
            description="Play sound with reminders (UI preference)"
            icon={<Volume2 size={15} />}
            checked={notifSound}
            onChange={setNotifSound}
            data-ocid="toggle-notif-sound"
          />

          <div className="pt-3">
            <SaveButton
              onClick={handleSavePreferences}
              saved={prefSaved}
              label="Save Preferences"
              ocid="pref-save"
            />
          </div>
        </SectionCard>

        {/* ── SECTION 4: PRIVACY & SECURITY ────────────────────────────────── */}
        <SectionCard
          icon={<Shield size={18} />}
          title="Privacy & Security"
          data-ocid="section-privacy"
        >
          <div className="mb-4 rounded-xl bg-primary/5 border border-primary/20 p-3.5 flex gap-3">
            <Lock size={15} className="text-primary shrink-0 mt-0.5" />
            <p className="text-xs text-muted-foreground leading-relaxed">
              Your data is stored locally on your device only. We never collect
              or share your personal health information.
            </p>
          </div>

          <button
            type="button"
            onClick={handleExportData}
            data-ocid="export-data"
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-border text-sm font-medium text-foreground hover:bg-muted/40 transition-smooth mb-3"
          >
            <Download size={15} />
            {exportSuccess
              ? "✓ Data exported successfully!"
              : "Export Data as JSON"}
          </button>

          <button
            type="button"
            onClick={() => setShowClearModal(true)}
            data-ocid="clear-all-data"
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-destructive/40 text-sm font-medium text-destructive hover:bg-destructive/5 transition-smooth"
          >
            <Trash2 size={15} />
            Clear All Data
          </button>
        </SectionCard>

        {/* ── SECTION 5: ACCOUNT ────────────────────────────────────────────── */}
        <SectionCard
          icon={<User size={18} />}
          title="Account"
          data-ocid="section-account"
        >
          <div className="flex flex-col gap-2.5 pt-1">
            {/* Switch User */}
            <button
              type="button"
              onClick={handleSwitchUser}
              data-ocid="switch-user"
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-border hover:bg-muted/30 transition-smooth"
            >
              <Users size={16} className="text-muted-foreground shrink-0" />
              <div className="text-left flex-1">
                <p className="text-sm font-medium text-foreground">
                  Switch User
                </p>
                <p className="text-xs text-muted-foreground">
                  Clear session, go to onboarding
                </p>
              </div>
              <ChevronRight size={14} className="text-muted-foreground" />
            </button>

            {/* Logout */}
            {!showLogoutConfirm ? (
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(true)}
                data-ocid="logout-trigger"
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-primary/30 hover:bg-primary/5 transition-smooth"
              >
                <LogOut size={16} className="text-primary shrink-0" />
                <div className="text-left flex-1">
                  <p className="text-sm font-medium text-primary">Log Out</p>
                  <p className="text-xs text-muted-foreground">
                    Your data stays on this device
                  </p>
                </div>
                <ChevronRight size={14} className="text-muted-foreground" />
              </button>
            ) : (
              <div className="rounded-xl border border-primary/30 p-4 bg-primary/5 animate-fade-in">
                <p className="text-sm font-semibold text-foreground mb-1">
                  Log out of CyraSense?
                </p>
                <p className="text-xs text-muted-foreground mb-3">
                  Your data will remain saved on this device.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowLogoutConfirm(false)}
                    className="flex-1 py-2 rounded-xl border border-border text-sm text-muted-foreground hover:bg-muted/40 transition-smooth"
                    data-ocid="logout-cancel"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    data-ocid="logout-confirm"
                    className="flex-1 py-2 rounded-xl text-sm font-semibold text-primary-foreground hover:opacity-90 transition-smooth"
                    style={{
                      background:
                        "linear-gradient(135deg, oklch(0.72 0.18 0), oklch(0.55 0.22 25))",
                    }}
                  >
                    Yes, Log Out
                  </button>
                </div>
              </div>
            )}

            {/* Delete Account */}
            <button
              type="button"
              onClick={() => setShowDeleteModal(true)}
              data-ocid="delete-account-trigger"
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-destructive/30 hover:bg-destructive/5 transition-smooth"
            >
              <Trash2 size={16} className="text-destructive shrink-0" />
              <div className="text-left flex-1">
                <p className="text-sm font-medium text-destructive">
                  Delete Account
                </p>
                <p className="text-xs text-muted-foreground">
                  Permanently delete all your data
                </p>
              </div>
              <ChevronRight size={14} className="text-muted-foreground" />
            </button>
          </div>
        </SectionCard>

        {/* ── SECTION 6: ABOUT & SUPPORT ────────────────────────────────────── */}
        <SectionCard
          icon={<Info size={18} />}
          title="About & Support"
          data-ocid="section-about"
        >
          {/* App info */}
          <div className="flex items-center gap-3 mb-4 p-3 rounded-xl bg-primary/5">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.95 0.06 355), oklch(0.93 0.05 290))",
              }}
            >
              🌸
            </div>
            <div>
              <p className="font-semibold text-foreground text-sm">
                CyraSense AI
              </p>
              <p className="text-xs text-primary">Version 1.0.0</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Created with ❤️ for women's health
              </p>
            </div>
          </div>

          {/* FAQ */}
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              <HelpCircle size={14} className="text-primary" />
              <p className="text-xs font-semibold text-foreground uppercase tracking-wide">
                FAQ
              </p>
            </div>
            <div className="rounded-xl border border-border/50 bg-background overflow-hidden px-3">
              {FAQ_ITEMS.map((item) => (
                <FaqItem key={item.q} q={item.q} a={item.a} />
              ))}
            </div>
          </div>

          {/* Feedback */}
          <div
            className="rounded-xl border border-border/50 bg-background p-4 mb-3"
            data-ocid="feedback-section"
          >
            <p className="text-sm font-semibold text-foreground mb-3">
              Share your feedback 💕
            </p>

            {/* Star rating */}
            <div className="flex gap-1.5 mb-3">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setFeedbackRating(star)}
                  data-ocid={`star-${star}`}
                  aria-label={`Rate ${star} stars`}
                  className="transition-smooth"
                >
                  <Star
                    size={24}
                    className={
                      star <= feedbackRating
                        ? "text-yellow-400 fill-yellow-400"
                        : "text-muted-foreground"
                    }
                  />
                </button>
              ))}
            </div>

            <textarea
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              placeholder="Tell us how we can improve..."
              rows={3}
              className={`${inputCls} resize-none mb-3`}
              data-ocid="feedback-text"
            />

            {feedbackSent ? (
              <div className="py-2.5 text-center text-sm font-medium text-green-700 dark:text-green-400 bg-green-500/10 rounded-xl border border-green-500/20 animate-fade-in">
                Thank you! 💕 Your feedback means a lot.
              </div>
            ) : (
              <button
                type="button"
                onClick={handleSendFeedback}
                data-ocid="feedback-submit"
                className="w-full py-2.5 rounded-xl text-sm font-semibold text-primary-foreground hover:opacity-90 transition-smooth"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(0.72 0.18 0), oklch(0.55 0.22 25))",
                }}
              >
                Submit Feedback
              </button>
            )}
          </div>

          {/* Terms link */}
          <button
            type="button"
            onClick={() => setShowTerms(true)}
            data-ocid="terms-link"
            className="text-sm text-primary hover:underline font-medium flex items-center gap-1.5"
          >
            <Info size={13} />
            Terms of Use
          </button>

          <p className="text-xs text-muted-foreground italic mt-2 leading-relaxed">
            CyraSense provides informational guidance only and is not a
            substitute for professional medical advice.
          </p>
        </SectionCard>

        {/* Footer */}
        <p className="text-xs text-muted-foreground text-center py-2">
          © {new Date().getFullYear()} CyraSense. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </p>
      </div>

      {/* ── MODALS ─────────────────────────────────────────────────────────────── */}

      {showClearModal && (
        <ConfirmModal
          title="Clear All Data?"
          description="Are you sure? This will permanently delete all your health data, cycle history, logs, and profile. You cannot undo this."
          confirmLabel="Yes, Delete Everything"
          confirmDestructive
          onCancel={() => setShowClearModal(false)}
          onConfirm={handleClearData}
        />
      )}

      {showDeleteModal && (
        <ConfirmModal
          title="Delete Account?"
          description="This will permanently delete your account, all cycle data, health logs, and profile. This action cannot be undone."
          confirmLabel="Delete Everything"
          confirmDestructive
          onCancel={() => setShowDeleteModal(false)}
          onConfirm={handleDeleteConfirm}
        />
      )}

      {/* Terms modal */}
      {showTerms && (
        <dialog
          open
          className="fixed inset-0 z-50 w-full h-full m-0 p-4 flex items-end justify-center bg-foreground/30 backdrop-blur-sm border-0 max-w-none"
          aria-label="Terms of Use"
          onKeyDown={(e) => {
            if (e.key === "Escape") setShowTerms(false);
          }}
        >
          <div className="bg-card w-full max-w-sm rounded-3xl border border-border shadow-xl animate-fade-in-up max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-border/40">
              <p className="font-bold text-foreground">Terms of Use</p>
              <button
                type="button"
                onClick={() => setShowTerms(false)}
                className="text-muted-foreground hover:text-foreground transition-smooth text-lg font-bold"
                aria-label="Close"
              >
                ✕
              </button>
            </div>
            <div className="overflow-y-auto px-5 py-4">
              <p className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed">
                {TERMS_TEXT}
              </p>
            </div>
            <div className="px-5 pb-5 pt-2">
              <button
                type="button"
                onClick={() => setShowTerms(false)}
                data-ocid="terms-close"
                className="w-full py-2.5 rounded-xl border border-border text-sm text-muted-foreground hover:bg-muted/40 transition-smooth"
              >
                Close
              </button>
            </div>
          </div>
        </dialog>
      )}
    </Layout>
  );
}
