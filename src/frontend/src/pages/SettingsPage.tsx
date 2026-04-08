import { Switch } from "@/components/ui/switch";
import { useRouter } from "@tanstack/react-router";
import {
  Bell,
  BellRing,
  ChevronDown,
  ChevronRight,
  Download,
  Info,
  Lock,
  LogOut,
  MapPin,
  Moon,
  Shield,
  Sliders,
  Trash2,
  User,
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

// ── helpers ───────────────────────────────────────────────────────────────────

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

const LIFE_STAGE_OPTIONS: LifeStage[] = [
  "regular",
  "ttc",
  "irregular",
  "awareness",
];

const inputCls =
  "w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-smooth placeholder:text-muted-foreground";

// ── helpers for theme ─────────────────────────────────────────────────────────

function applyTheme(theme: "light" | "dark") {
  if (theme === "dark") {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }
}

// ── SectionCard ────────────────────────────────────────────────────────────────

function SectionCard({
  icon,
  title,
  children,
  expandable = false,
  expanded = false,
  onToggle,
  "data-ocid": ocid,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
  expandable?: boolean;
  expanded?: boolean;
  onToggle?: () => void;
  "data-ocid"?: string;
}) {
  return (
    <div
      className="bg-card rounded-2xl border border-border/60 overflow-hidden card-elevated"
      data-ocid={ocid}
    >
      {expandable ? (
        <button
          type="button"
          onClick={onToggle}
          className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-muted/30 transition-smooth"
        >
          <div className="flex items-center gap-3">
            <span className="text-primary">{icon}</span>
            <span className="font-semibold text-sm text-foreground">
              {title}
            </span>
          </div>
          <ChevronRight
            size={16}
            className={`text-muted-foreground transition-smooth ${expanded ? "rotate-90" : ""}`}
          />
        </button>
      ) : (
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border/40">
          <span className="text-primary">{icon}</span>
          <span className="font-semibold text-sm text-foreground">{title}</span>
        </div>
      )}
      {(!expandable || expanded) && (
        <div className="px-4 pb-4 pt-1">{children}</div>
      )}
    </div>
  );
}

// ── ToggleRow ──────────────────────────────────────────────────────────────────

function ToggleRow({
  label,
  description,
  checked,
  onChange,
  "data-ocid": ocid,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  "data-ocid"?: string;
}) {
  return (
    <div className="flex items-center justify-between py-2.5">
      <div className="min-w-0 flex-1 pr-4">
        <p className="text-sm font-medium text-foreground">{label}</p>
        {description && (
          <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
        )}
      </div>
      <Switch checked={checked} onCheckedChange={onChange} data-ocid={ocid} />
    </div>
  );
}

// ── DeleteModal ────────────────────────────────────────────────────────────────

function DeleteModal({
  onCancel,
  onConfirm,
}: {
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <dialog
      open
      className="fixed inset-0 z-50 w-full h-full m-0 p-4 flex items-end justify-center bg-foreground/30 backdrop-blur-sm animate-fade-in border-0 max-w-none"
      aria-label="Delete account confirmation"
      onKeyDown={(e) => {
        if (e.key === "Escape") onCancel();
      }}
    >
      <div className="bg-card w-full max-w-sm rounded-3xl p-5 border border-border card-premium animate-fade-in-up">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-11 h-11 rounded-2xl bg-destructive/10 flex items-center justify-center shrink-0">
            <Trash2 size={20} className="text-destructive" />
          </div>
          <div>
            <p className="font-bold text-foreground text-sm">
              Delete Everything?
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              This action cannot be undone
            </p>
          </div>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed mb-4">
          This will permanently delete all your health data, cycle history,
          logs, and profile. You cannot undo this.
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            data-ocid="delete-cancel"
            className="flex-1 py-2.5 rounded-xl border border-border text-sm text-muted-foreground hover:bg-muted/40 transition-smooth"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            data-ocid="delete-confirm"
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white bg-destructive hover:opacity-90 transition-smooth"
          >
            Delete Everything
          </button>
        </div>
      </div>
    </dialog>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────────

export default function SettingsPage() {
  const router = useRouter();

  const [profile, setProfileState] = useState<UserProfile | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [cityOpen, setCityOpen] = useState(false);
  const [lifeStageOpen, setLifeStageOpen] = useState(false);

  // profile form
  const [pName, setPName] = useState("");
  const [pDob, setPDob] = useState("");
  const [pHeightCm, setPHeightCm] = useState(0);
  const [pFt, setPFt] = useState(5);
  const [pIn, setPIn] = useState(4);
  const [pWeight, setPWeight] = useState(0);
  const [heightUnit, setHeightUnit] = useState<"cm" | "ft">("cm");
  const [profileError, setProfileError] = useState("");

  // city form
  const [cityVal, setCityVal] = useState("");
  const [citySaved, setCitySaved] = useState(false);

  // life stage
  const [stageVal, setStageVal] = useState<LifeStage>("regular");
  const [stageSaved, setStageSaved] = useState(false);

  // appearance
  const [darkMode, setDarkMode] = useState(false);

  // notifications
  const [periodReminders, setPeriodReminders] = useState(false);
  const [ovulationAlerts, setOvulationAlerts] = useState(false);
  const [dailyTips, setDailyTips] = useState(true);

  // privacy
  const [dataSharing, setDataSharing] = useState(false);

  // dialogs
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);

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
    setCityVal(p.city ?? "");
    setStageVal(p.lifeStage as LifeStage);

    // theme
    const savedTheme = p.settings?.theme ?? "light";
    const isDark = savedTheme === "dark";
    setDarkMode(isDark);
    applyTheme(isDark ? "dark" : "light");

    // notifications
    const notifs = p as UserProfile & {
      periodReminders?: boolean;
      ovulationAlerts?: boolean;
      dailyTips?: boolean;
    };
    setPeriodReminders(notifs.periodReminders ?? true);
    setOvulationAlerts(notifs.ovulationAlerts ?? true);
    setDailyTips(notifs.dailyTips ?? true);
    setDataSharing(p.dataSharing ?? p.settings?.dataSharing ?? false);
  }, []);

  const age = profile
    ? calcAgeFromDob(profile.dob ?? profile.dateOfBirth ?? "")
    : 0;

  function getEffectiveHeightCm(): number {
    return heightUnit === "cm" ? pHeightCm : ftInToCm(pFt, pIn);
  }

  function saveProfile() {
    if (!profile) return;
    setProfileError("");
    const name = pName.trim();
    if (!name) {
      setProfileError("Name cannot be empty.");
      return;
    }
    const ageCheck = calcAgeFromDob(pDob);
    if (ageCheck < 10 || ageCheck > 60) {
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
    };
    setProfile(updated);
    setProfileState(updated);
    setProfileOpen(false);
  }

  function saveCity() {
    if (!profile) return;
    const updated = { ...profile, city: cityVal.trim() };
    setProfile(updated);
    setProfileState(updated);
    setCitySaved(true);
    setTimeout(() => setCitySaved(false), 2000);
    setCityOpen(false);
  }

  function saveLifeStage() {
    if (!profile) return;
    const updated = { ...profile, lifeStage: stageVal };
    setProfile(updated);
    setProfileState(updated);
    setStageSaved(true);
    setTimeout(() => setStageSaved(false), 2000);
    setLifeStageOpen(false);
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

  function saveToggle(key: string, val: boolean) {
    if (!profile) return;
    const updated = { ...profile, [key]: val };
    setProfile(updated as UserProfile);
    setProfileState(updated as UserProfile);
  }

  function handlePeriodReminders(v: boolean) {
    if (v && "Notification" in window) {
      Notification.requestPermission().catch(() => {});
    }
    setPeriodReminders(v);
    saveToggle("periodReminders", v);
  }

  function handleOvulationAlerts(v: boolean) {
    setOvulationAlerts(v);
    saveToggle("ovulationAlerts", v);
  }

  function handleDailyTips(v: boolean) {
    setDailyTips(v);
    saveToggle("dailyTips", v);
  }

  function handleDataSharing(v: boolean) {
    setDataSharing(v);
    saveToggle("dataSharing", v);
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
    setTimeout(() => setExportSuccess(false), 3000);
  }

  function handleLogout() {
    clearUserData();
    router.navigate({ to: "/onboarding" });
  }

  function handleDeleteConfirm() {
    clearUserData();
    router.navigate({ to: "/onboarding" });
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
      <div className="flex flex-col gap-4 animate-fade-in-up pb-2">
        {/* Page header */}
        <div className="pt-2 pb-1">
          <h1 className="text-2xl font-bold text-foreground font-display">
            Settings
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage your account and preferences
          </p>
        </div>

        {/* Profile banner */}
        <div
          className="rounded-3xl p-4 card-premium"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.95 0.06 355 / 0.9), oklch(0.93 0.05 290 / 0.8))",
          }}
          data-ocid="profile-banner"
        >
          <div className="flex items-center gap-4">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-white text-xl font-bold shrink-0"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.72 0.18 0), oklch(0.55 0.22 25))",
              }}
              aria-label="User avatar"
            >
              {profile.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="font-bold text-foreground text-lg truncate">
                {profile.name}
              </p>
              <p className="text-sm text-muted-foreground">
                {age > 0 ? `${age} years · ` : ""}
                {profile.city}
              </p>
              <p className="text-xs text-primary font-medium mt-0.5">
                {LIFE_STAGE_LABELS[profile.lifeStage as LifeStage]}
              </p>
            </div>
          </div>
        </div>

        {/* ── SECTION 1: EDIT PROFILE ────────────────────────────────────── */}
        <SectionCard
          icon={<User size={18} />}
          title="Edit Profile"
          expandable
          expanded={profileOpen}
          onToggle={() => {
            setProfileOpen((v) => !v);
            setProfileError("");
          }}
          data-ocid="section-edit-profile"
        >
          <div className="flex flex-col gap-3 pt-2">
            <div>
              <label
                htmlFor="sp-name"
                className="text-xs font-medium text-muted-foreground block mb-1"
              >
                Full Name
              </label>
              <input
                id="sp-name"
                type="text"
                value={pName}
                onChange={(e) => setPName(e.target.value)}
                className={inputCls}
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
                <label
                  htmlFor={
                    heightUnit === "cm" ? "sp-height-cm" : "sp-height-ft"
                  }
                  className="text-xs font-medium text-muted-foreground"
                >
                  Height
                </label>
                <div className="flex rounded-lg overflow-hidden border border-border text-xs">
                  {(["cm", "ft"] as const).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setHeightUnit(u)}
                      className={`px-2.5 py-1 transition-smooth ${heightUnit === u ? "bg-primary text-primary-foreground font-semibold" : "bg-card text-muted-foreground hover:bg-muted/50"}`}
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
            {profileError && (
              <p
                className="text-xs text-destructive bg-destructive/8 rounded-lg px-3 py-2 animate-fade-in"
                data-ocid="sp-error"
              >
                {profileError}
              </p>
            )}
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  setProfileError("");
                }}
                className="flex-1 py-2.5 rounded-xl border border-border text-sm text-muted-foreground hover:bg-muted/40 transition-smooth"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveProfile}
                data-ocid="sp-save"
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-primary-foreground transition-smooth hover:opacity-90"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(0.72 0.18 0), oklch(0.55 0.22 25))",
                }}
              >
                Save Changes
              </button>
            </div>
          </div>
        </SectionCard>

        {/* ── SECTION 2: LOCATION ───────────────────────────────────────── */}
        <SectionCard
          icon={<MapPin size={18} />}
          title="Location"
          expandable
          expanded={cityOpen}
          onToggle={() => setCityOpen((v) => !v)}
          data-ocid="section-location"
        >
          <div className="flex flex-col gap-3 pt-2">
            <p className="text-xs text-muted-foreground">
              Used to suggest local healthcare providers when needed.
            </p>
            <div>
              <label
                htmlFor="sp-city"
                className="text-xs font-medium text-muted-foreground block mb-1"
              >
                Your City
              </label>
              <input
                id="sp-city"
                type="text"
                value={cityVal}
                onChange={(e) => setCityVal(e.target.value)}
                placeholder="e.g. Mumbai"
                className={inputCls}
                data-ocid="sp-city"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setCityOpen(false)}
                className="flex-1 py-2.5 rounded-xl border border-border text-sm text-muted-foreground hover:bg-muted/40 transition-smooth"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveCity}
                data-ocid="sp-save-city"
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-primary-foreground transition-smooth hover:opacity-90"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(0.72 0.18 0), oklch(0.55 0.22 25))",
                }}
              >
                {citySaved ? "✓ Saved" : "Save City"}
              </button>
            </div>
          </div>
        </SectionCard>

        {/* ── SECTION 3: APPEARANCE ─────────────────────────────────────── */}
        <SectionCard
          icon={<Moon size={18} />}
          title="Appearance"
          data-ocid="section-appearance"
        >
          <div className="pt-1">
            <ToggleRow
              label="Dark Mode"
              description="Switch to a darker interface for comfortable viewing"
              checked={darkMode}
              onChange={handleDarkMode}
              data-ocid="toggle-dark-mode"
            />
            <div className="mt-1 flex items-center gap-1.5">
              <div
                className="w-8 h-4 rounded-full shrink-0"
                style={{
                  background: darkMode
                    ? "oklch(0.3 0.02 280)"
                    : "oklch(0.95 0.04 50)",
                }}
              />
              <span className="text-xs text-muted-foreground">
                {darkMode ? "Dark theme active" : "Light theme active"} — saved
                to your profile
              </span>
            </div>
          </div>
        </SectionCard>

        {/* ── SECTION 4: NOTIFICATIONS ──────────────────────────────────── */}
        <SectionCard
          icon={<Bell size={18} />}
          title="Notifications"
          data-ocid="section-notifications"
        >
          <div className="divide-y divide-border/40">
            <ToggleRow
              label="Period Reminders"
              description="Get notified 2 days before your expected period"
              checked={periodReminders}
              onChange={handlePeriodReminders}
              data-ocid="toggle-period-reminders"
            />
            <ToggleRow
              label="Ovulation Alerts"
              description="Be aware of your fertile window each cycle"
              checked={ovulationAlerts}
              onChange={handleOvulationAlerts}
              data-ocid="toggle-ovulation-alerts"
            />
            <ToggleRow
              label="Daily Health Tips"
              description="Receive daily wellness insights and motivation"
              checked={dailyTips}
              onChange={handleDailyTips}
              data-ocid="toggle-daily-tips"
            />
          </div>
          <p className="text-xs text-muted-foreground mt-2 flex items-start gap-1.5">
            <BellRing size={11} className="mt-0.5 shrink-0 text-primary/60" />
            Informational reminders — requires browser notification permission
            when enabled.
          </p>
        </SectionCard>

        {/* ── SECTION 5: PRIVACY & DATA ─────────────────────────────────── */}
        <SectionCard
          icon={<Shield size={18} />}
          title="Privacy & Data"
          data-ocid="section-privacy"
        >
          <div className="pt-1">
            <ToggleRow
              label="Share anonymous data for insights"
              description="Help improve women's health insights (no personal info shared)"
              checked={dataSharing}
              onChange={handleDataSharing}
              data-ocid="toggle-data-sharing"
            />
            <div className="mt-2 mb-3 flex items-start gap-1.5">
              <Lock size={11} className="mt-0.5 shrink-0 text-primary/60" />
              <p className="text-xs text-muted-foreground">
                All your personal data is stored only on this device and is
                never sent to any server.
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportData}
              data-ocid="export-data"
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-border text-sm font-medium text-foreground hover:bg-muted/40 transition-smooth"
            >
              <Download size={15} />
              {exportSuccess ? "✓ Data Exported!" : "Export My Data"}
            </button>
          </div>
        </SectionCard>

        {/* ── SECTION 6: LIFE STAGE ─────────────────────────────────────── */}
        <SectionCard
          icon={<Sliders size={18} />}
          title="Life Stage"
          expandable
          expanded={lifeStageOpen}
          onToggle={() => setLifeStageOpen((v) => !v)}
          data-ocid="section-life-stage"
        >
          <div className="flex flex-col gap-3 pt-2">
            <p className="text-xs text-muted-foreground">
              Select the stage that best describes your current focus.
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
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setLifeStageOpen(false)}
                className="flex-1 py-2.5 rounded-xl border border-border text-sm text-muted-foreground hover:bg-muted/40 transition-smooth"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveLifeStage}
                data-ocid="sp-save-stage"
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-primary-foreground transition-smooth hover:opacity-90"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(0.72 0.18 0), oklch(0.55 0.22 25))",
                }}
              >
                {stageSaved ? "✓ Saved" : "Save Stage"}
              </button>
            </div>
          </div>
        </SectionCard>

        {/* ── SECTION 7: ABOUT ──────────────────────────────────────────── */}
        <SectionCard
          icon={<Info size={18} />}
          title="About CyraSense"
          data-ocid="section-about"
        >
          <div className="flex items-center gap-3 py-2">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl shrink-0"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.95 0.06 355), oklch(0.93 0.05 290))",
              }}
            >
              🌸
            </div>
            <div>
              <p className="font-semibold text-foreground text-sm">CyraSense</p>
              <p className="text-xs text-primary font-medium">Version 1.0.0</p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed mt-1 mb-3">
            CyraSense is a smart women's health assistant designed to help you
            understand your body through personalized cycle tracking, health
            insights, and empathetic guidance.
          </p>
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => router.navigate({ to: "/support" })}
              data-ocid="support-link"
              className="text-left text-sm text-primary hover:underline font-medium"
            >
              Support & Help →
            </button>
            <p className="text-xs text-muted-foreground italic">
              This app provides informational guidance only and is not a
              substitute for professional medical advice.
            </p>
          </div>
        </SectionCard>

        {/* ── ACCOUNT ACTIONS ───────────────────────────────────────────── */}
        <div className="flex flex-col gap-3" data-ocid="section-account">
          {/* Logout */}
          {!showLogoutConfirm ? (
            <button
              type="button"
              onClick={() => setShowLogoutConfirm(true)}
              data-ocid="logout-trigger"
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl border border-primary/40 text-primary text-sm font-semibold hover:bg-primary/5 transition-smooth"
            >
              <LogOut size={16} />
              Log Out
            </button>
          ) : (
            <div
              className="bg-card rounded-2xl border border-primary/30 p-4 animate-fade-in card-elevated"
              data-ocid="logout-confirm-dialog"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <LogOut size={18} className="text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-sm text-foreground">
                    Log out of CyraSense?
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Your data will remain saved on this device.
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowLogoutConfirm(false)}
                  className="flex-1 py-2.5 rounded-xl border border-border text-sm text-muted-foreground hover:bg-muted/40 transition-smooth"
                  data-ocid="logout-cancel"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  data-ocid="logout-confirm"
                  className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-primary-foreground hover:opacity-90 transition-smooth"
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
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl border border-destructive/40 text-destructive text-sm font-semibold hover:bg-destructive/5 transition-smooth"
          >
            <Trash2 size={16} />
            Delete Account
          </button>
        </div>

        {/* Footer */}
        <p className="text-xs text-muted-foreground text-center pb-4">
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

      {/* Delete Modal */}
      {showDeleteModal && (
        <DeleteModal
          onCancel={() => setShowDeleteModal(false)}
          onConfirm={handleDeleteConfirm}
        />
      )}
    </Layout>
  );
}
