import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigate } from "@tanstack/react-router";
import { Check, ChevronRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { setProfile } from "../lib/storage";
import { LIFE_STAGE_LABELS } from "../types";
import type { LifeStage, UserProfile } from "../types";

// ── Constants ─────────────────────────────────────────────────────────────────

const LIFE_STAGE_DESCRIPTIONS: Record<LifeStage, string> = {
  regular: "Track your monthly cycle and predict upcoming periods with ease.",
  ttc: "Get insights tailored for your conception journey and fertile window.",
  irregular:
    "Identify patterns in your cycles and understand your body better.",
  awareness: "Learn about reproductive health and how your body works.",
};

const LIFE_STAGE_ICONS: Record<LifeStage, string> = {
  regular: "🌸",
  ttc: "🌟",
  irregular: "🌀",
  awareness: "💡",
};

const LIFE_STAGES: LifeStage[] = ["regular", "ttc", "irregular", "awareness"];

// ── Types ─────────────────────────────────────────────────────────────────────

interface FormState {
  name: string;
  dobMode: "dob" | "age";
  dobOrAge: string;
  heightMode: "cm" | "ft";
  heightCm: string;
  heightFt: string;
  heightIn: string;
  weightKg: string;
  city: string;
  lifeStage: LifeStage | "";
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function getAgeFromForm(form: FormState): number | null {
  if (form.dobMode === "age") {
    const n = Number(form.dobOrAge);
    return Number.isNaN(n) || form.dobOrAge.trim() === "" ? null : n;
  }
  if (!form.dobOrAge) return null;
  const birth = new Date(form.dobOrAge);
  if (Number.isNaN(birth.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const mDiff = today.getMonth() - birth.getMonth();
  if (mDiff < 0 || (mDiff === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

function getHeightCm(form: FormState): number | null {
  if (form.heightMode === "cm") {
    const v = Number.parseFloat(form.heightCm);
    return Number.isNaN(v) ? null : v;
  }
  const ft = Number.parseFloat(form.heightFt);
  if (Number.isNaN(ft)) return null;
  const inch = Number.parseFloat(form.heightIn || "0");
  return ft * 30.48 + (Number.isNaN(inch) ? 0 : inch) * 2.54;
}

function validateStep(step: number, form: FormState): string | null {
  switch (step) {
    case 1: {
      if (!form.name.trim()) return "Please enter your name.";
      if (form.name.trim().length < 2)
        return "Name must be at least 2 characters.";
      return null;
    }
    case 2: {
      const age = getAgeFromForm(form);
      if (age === null) {
        return form.dobMode === "age"
          ? "Please enter your age."
          : "Please enter a valid date of birth.";
      }
      if (age < 10 || age > 60) return "Age must be between 10 and 60 years.";
      if (form.dobMode === "dob" && new Date(form.dobOrAge) > new Date()) {
        return "Date of birth cannot be in the future.";
      }
      return null;
    }
    case 3: {
      const cm = getHeightCm(form);
      if (cm === null) return "Please enter your height.";
      if (cm < 100 || cm > 250)
        return "Height must be between 100–250 cm (3'3\" – 8'2\").";
      return null;
    }
    case 4: {
      const cm = getHeightCm(form);
      const w = Number.parseFloat(form.weightKg);
      if (Number.isNaN(w) || form.weightKg.trim() === "")
        return "Please enter your weight.";
      if (w < 20 || w > 300)
        return "Please enter a realistic weight (20–300 kg).";
      if (cm !== null) {
        const minWeight = (cm - 100) * 0.4;
        if (w < minWeight) {
          return "Your entered details seem unusual. Please recheck your height and weight for accuracy.";
        }
      }
      if (!form.city.trim()) return "Please enter your city.";
      return null;
    }
    case 5: {
      if (!form.lifeStage) return "Please select your life stage to continue.";
      return null;
    }
    default:
      return null;
  }
}

// ── Step Indicator ────────────────────────────────────────────────────────────

function StepIndicator({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex flex-col items-center gap-2 mb-7">
      <div className="flex items-center">
        {Array.from({ length: total }, (_, i) => (
          <div key={`step-${i + 1}`} className="flex items-center">
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-smooth ${
                i + 1 < current
                  ? "bg-primary text-primary-foreground"
                  : i + 1 === current
                    ? "bg-primary text-primary-foreground ring-4 ring-primary/20 scale-110"
                    : "bg-muted text-muted-foreground"
              }`}
            >
              {i + 1 < current ? <Check size={12} /> : i + 1}
            </div>
            {i < total - 1 && (
              <div
                className={`h-0.5 w-7 transition-smooth ${
                  i + 1 < current ? "bg-primary" : "bg-border"
                }`}
              />
            )}
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        Step {current} of {total}
      </p>
    </div>
  );
}

// ── Step 1: Name ──────────────────────────────────────────────────────────────

function Step1({
  form,
  onUpdate,
  error,
}: {
  form: FormState;
  onUpdate: (u: Partial<FormState>) => void;
  error: string | null;
}) {
  return (
    <div className="flex flex-col items-center text-center gap-5">
      <div className="text-5xl" aria-hidden="true">
        🌺
      </div>
      <div>
        <h2 className="font-display text-2xl font-bold text-foreground mb-1.5">
          Welcome to CyraSense
        </h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Your intelligent companion for understanding your body and making
          empowered health decisions.
        </p>
      </div>
      <div className="w-full text-left">
        <Label
          htmlFor="ob-name"
          className="text-sm font-semibold text-foreground mb-1.5 block"
        >
          What's your name?
        </Label>
        <Input
          id="ob-name"
          data-ocid="onboarding-name"
          type="text"
          placeholder="e.g. Priya"
          value={form.name}
          onChange={(e) => onUpdate({ name: e.target.value })}
          className="h-12 rounded-xl text-base border-input bg-card/70 focus:ring-2 focus:ring-primary/30"
          autoFocus
          autoComplete="given-name"
        />
        {error && (
          <p className="mt-2 text-sm text-destructive font-medium animate-fade-in">
            {error}
          </p>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2.5 w-full">
        {["Cycle Tracking", "Daily Logging", "Smart Insights", "Self-Care"].map(
          (f) => (
            <div
              key={f}
              className="rounded-xl px-3 py-2.5 text-xs font-medium text-foreground/80 border border-border/50"
              style={{ background: "oklch(0.96 0.03 12 / 0.5)" }}
            >
              {f}
            </div>
          ),
        )}
      </div>
    </div>
  );
}

// ── Step 2: Age / DOB ─────────────────────────────────────────────────────────

function Step2({
  form,
  onUpdate,
  error,
}: {
  form: FormState;
  onUpdate: (u: Partial<FormState>) => void;
  error: string | null;
}) {
  return (
    <div className="flex flex-col gap-5">
      <div className="text-center">
        <div className="text-5xl mb-2" aria-hidden="true">
          🎂
        </div>
        <h2 className="font-display text-2xl font-bold text-foreground mb-1">
          Your Age
        </h2>
        <p className="text-sm text-muted-foreground">
          This helps personalise your cycle insights.
        </p>
      </div>
      <div className="flex rounded-xl border border-input overflow-hidden">
        <button
          type="button"
          onClick={() => onUpdate({ dobMode: "dob", dobOrAge: "" })}
          className={`flex-1 py-2.5 text-sm font-semibold transition-smooth ${
            form.dobMode === "dob"
              ? "bg-primary text-primary-foreground"
              : "bg-card text-muted-foreground hover:bg-muted"
          }`}
        >
          Date of Birth
        </button>
        <button
          type="button"
          onClick={() => onUpdate({ dobMode: "age", dobOrAge: "" })}
          className={`flex-1 py-2.5 text-sm font-semibold transition-smooth ${
            form.dobMode === "age"
              ? "bg-primary text-primary-foreground"
              : "bg-card text-muted-foreground hover:bg-muted"
          }`}
        >
          Enter Age
        </button>
      </div>
      {form.dobMode === "dob" ? (
        <div>
          <Label
            htmlFor="ob-dob"
            className="text-sm font-semibold text-foreground mb-1.5 block"
          >
            Date of Birth
          </Label>
          <Input
            id="ob-dob"
            data-ocid="onboarding-dob"
            type="date"
            value={form.dobOrAge}
            onChange={(e) => onUpdate({ dobOrAge: e.target.value })}
            max={new Date().toISOString().split("T")[0]}
            className="h-12 rounded-xl text-base border-input bg-card/70"
          />
        </div>
      ) : (
        <div>
          <Label
            htmlFor="ob-age"
            className="text-sm font-semibold text-foreground mb-1.5 block"
          >
            Your Age (years)
          </Label>
          <Input
            id="ob-age"
            data-ocid="onboarding-age"
            type="number"
            placeholder="e.g. 24"
            min={10}
            max={60}
            value={form.dobOrAge}
            onChange={(e) => onUpdate({ dobOrAge: e.target.value })}
            className="h-12 rounded-xl text-base border-input bg-card/70"
          />
        </div>
      )}
      <p className="text-xs text-muted-foreground text-center">
        Valid age range: 10–60 years
      </p>
      {error && (
        <p className="text-sm text-destructive font-medium animate-fade-in">
          {error}
        </p>
      )}
    </div>
  );
}

// ── Step 3: Height ────────────────────────────────────────────────────────────

function Step3({
  form,
  onUpdate,
  error,
}: {
  form: FormState;
  onUpdate: (u: Partial<FormState>) => void;
  error: string | null;
}) {
  return (
    <div className="flex flex-col gap-5">
      <div className="text-center">
        <div className="text-5xl mb-2" aria-hidden="true">
          📏
        </div>
        <h2 className="font-display text-2xl font-bold text-foreground mb-1">
          Your Height
        </h2>
        <p className="text-sm text-muted-foreground">
          Helps calculate BMI and personalise guidance.
        </p>
      </div>
      <div className="flex rounded-xl border border-input overflow-hidden">
        <button
          type="button"
          onClick={() => onUpdate({ heightMode: "cm" })}
          className={`flex-1 py-2.5 text-sm font-semibold transition-smooth ${
            form.heightMode === "cm"
              ? "bg-primary text-primary-foreground"
              : "bg-card text-muted-foreground hover:bg-muted"
          }`}
        >
          Centimetres
        </button>
        <button
          type="button"
          onClick={() => onUpdate({ heightMode: "ft" })}
          className={`flex-1 py-2.5 text-sm font-semibold transition-smooth ${
            form.heightMode === "ft"
              ? "bg-primary text-primary-foreground"
              : "bg-card text-muted-foreground hover:bg-muted"
          }`}
        >
          Feet / Inches
        </button>
      </div>
      {form.heightMode === "cm" ? (
        <div>
          <Label
            htmlFor="ob-height-cm"
            className="text-sm font-semibold text-foreground mb-1.5 block"
          >
            Height (cm)
          </Label>
          <div className="relative">
            <Input
              id="ob-height-cm"
              data-ocid="onboarding-height-cm"
              type="number"
              placeholder="e.g. 163"
              min={100}
              max={250}
              value={form.heightCm}
              onChange={(e) => onUpdate({ heightCm: e.target.value })}
              className="h-12 rounded-xl text-base border-input bg-card/70 pr-14"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-medium">
              cm
            </span>
          </div>
        </div>
      ) : (
        <div className="flex gap-3">
          <div className="flex-1">
            <Label
              htmlFor="ob-height-ft"
              className="text-sm font-semibold text-foreground mb-1.5 block"
            >
              Feet
            </Label>
            <div className="relative">
              <Input
                id="ob-height-ft"
                data-ocid="onboarding-height-ft"
                type="number"
                placeholder="5"
                min={3}
                max={8}
                value={form.heightFt}
                onChange={(e) => onUpdate({ heightFt: e.target.value })}
                className="h-12 rounded-xl text-base border-input bg-card/70 pr-10"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                ft
              </span>
            </div>
          </div>
          <div className="flex-1">
            <Label
              htmlFor="ob-height-in"
              className="text-sm font-semibold text-foreground mb-1.5 block"
            >
              Inches
            </Label>
            <div className="relative">
              <Input
                id="ob-height-in"
                data-ocid="onboarding-height-in"
                type="number"
                placeholder="4"
                min={0}
                max={11}
                value={form.heightIn}
                onChange={(e) => onUpdate({ heightIn: e.target.value })}
                className="h-12 rounded-xl text-base border-input bg-card/70 pr-10"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                in
              </span>
            </div>
          </div>
        </div>
      )}
      <p className="text-xs text-muted-foreground text-center">
        Valid range: 100–250 cm (3'3" – 8'2")
      </p>
      {error && (
        <p className="text-sm text-destructive font-medium animate-fade-in">
          {error}
        </p>
      )}
    </div>
  );
}

// ── Step 4: Weight + City ─────────────────────────────────────────────────────

function Step4({
  form,
  onUpdate,
  error,
}: {
  form: FormState;
  onUpdate: (u: Partial<FormState>) => void;
  error: string | null;
}) {
  const heightCm = getHeightCm(form);
  const heightDisplay =
    form.heightMode === "cm"
      ? `${form.heightCm} cm`
      : `${form.heightFt}' ${form.heightIn || "0"}"`;

  return (
    <div className="flex flex-col gap-5">
      <div className="text-center">
        <div className="text-5xl mb-2" aria-hidden="true">
          ⚖️
        </div>
        <h2 className="font-display text-2xl font-bold text-foreground mb-1">
          Weight & Location
        </h2>
        <p className="text-sm text-muted-foreground">
          Used to personalise insights and find nearby care.
        </p>
      </div>
      <div
        className="rounded-xl px-4 py-3 flex items-center gap-3 border border-border/50"
        style={{ background: "oklch(0.96 0.04 12 / 0.4)" }}
      >
        <span className="text-primary text-xl">📏</span>
        <div>
          <p className="text-xs text-muted-foreground">Your height</p>
          <p className="text-sm font-semibold text-foreground">
            {heightDisplay}
            {heightCm ? ` ≈ ${Math.round(heightCm)} cm` : ""}
          </p>
        </div>
      </div>
      <div>
        <Label
          htmlFor="ob-weight"
          className="text-sm font-semibold text-foreground mb-1.5 block"
        >
          Weight (kg)
        </Label>
        <div className="relative">
          <Input
            id="ob-weight"
            data-ocid="onboarding-weight"
            type="number"
            placeholder="e.g. 58"
            min={20}
            max={300}
            step={0.1}
            value={form.weightKg}
            onChange={(e) => onUpdate({ weightKg: e.target.value })}
            className="h-12 rounded-xl text-base border-input bg-card/70 pr-14"
          />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-medium">
            kg
          </span>
        </div>
      </div>
      <div>
        <Label
          htmlFor="ob-city"
          className="text-sm font-semibold text-foreground mb-1.5 block"
        >
          City
        </Label>
        <Input
          id="ob-city"
          data-ocid="onboarding-city"
          type="text"
          placeholder="e.g. Mumbai"
          value={form.city}
          onChange={(e) => onUpdate({ city: e.target.value })}
          className="h-12 rounded-xl text-base border-input bg-card/70"
          autoComplete="address-level2"
        />
      </div>
      {error && (
        <p className="text-sm text-destructive font-medium animate-fade-in">
          {error}
        </p>
      )}
    </div>
  );
}

// ── Step 5: Life Stage ────────────────────────────────────────────────────────

function Step5({
  form,
  onUpdate,
  error,
}: {
  form: FormState;
  onUpdate: (u: Partial<FormState>) => void;
  error: string | null;
}) {
  return (
    <div className="flex flex-col gap-5">
      <div className="text-center">
        <div className="text-5xl mb-2" aria-hidden="true">
          ✨
        </div>
        <h2 className="font-display text-2xl font-bold text-foreground mb-1">
          Your Journey
        </h2>
        <p className="text-sm text-muted-foreground">
          What brings you to CyraSense?
        </p>
      </div>
      <div className="flex flex-col gap-2.5">
        {LIFE_STAGES.map((stage) => (
          <button
            key={stage}
            type="button"
            data-ocid={`onboarding-stage-${stage}`}
            onClick={() => onUpdate({ lifeStage: stage })}
            className={`w-full text-left p-4 rounded-2xl border-2 transition-smooth flex items-start gap-3.5 ${
              form.lifeStage === stage
                ? "border-primary bg-primary/10"
                : "border-border bg-card/60 hover:border-primary/40 hover:bg-card/80"
            }`}
          >
            <span className="text-2xl flex-shrink-0 mt-0.5" aria-hidden="true">
              {LIFE_STAGE_ICONS[stage]}
            </span>
            <div className="min-w-0 flex-1">
              <p
                className={`font-semibold text-sm leading-tight ${form.lifeStage === stage ? "text-primary" : "text-foreground"}`}
              >
                {LIFE_STAGE_LABELS[stage]}
              </p>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                {LIFE_STAGE_DESCRIPTIONS[stage]}
              </p>
            </div>
            {form.lifeStage === stage && (
              <Check size={16} className="text-primary flex-shrink-0 mt-0.5" />
            )}
          </button>
        ))}
      </div>
      {error && (
        <p className="text-sm text-destructive font-medium animate-fade-in">
          {error}
        </p>
      )}
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

const TOTAL_STEPS = 5;

export default function OnboardingPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState<FormState>({
    name: "",
    dobMode: "dob",
    dobOrAge: "",
    heightMode: "cm",
    heightCm: "",
    heightFt: "",
    heightIn: "",
    weightKg: "",
    city: "",
    lifeStage: "",
  });

  function update(updates: Partial<FormState>) {
    setForm((prev) => ({ ...prev, ...updates }));
    setError(null);
  }

  function handleNext() {
    const err = validateStep(step, form);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    if (step < TOTAL_STEPS) {
      setDirection(1);
      setStep((s) => s + 1);
    } else {
      handleSubmit();
    }
  }

  function handleBack() {
    setError(null);
    setDirection(-1);
    setStep((s) => s - 1);
  }

  function handleSubmit() {
    const heightCm = getHeightCm(form);
    if (!heightCm || !form.lifeStage) return;

    let dob: string;
    if (form.dobMode === "dob") {
      dob = form.dobOrAge;
    } else {
      const year = new Date().getFullYear() - Number(form.dobOrAge);
      dob = `${year}-06-15`;
    }

    const profile: UserProfile = {
      id: crypto.randomUUID(),
      name: form.name.trim(),
      dob,
      heightCm: Math.round(heightCm * 10) / 10,
      weightKg: Number.parseFloat(form.weightKg),
      city: form.city.trim(),
      lifeStage: form.lifeStage,
      createdAt: new Date().toISOString(),
      notificationsEnabled: true,
      dataSharing: false,
    };

    setProfile(profile);
    navigate({ to: "/dashboard" });
  }

  const stepProps = { form, onUpdate: update, error };
  const STEP_COMPONENTS = [
    <Step1 key={1} {...stepProps} />,
    <Step2 key={2} {...stepProps} />,
    <Step3 key={3} {...stepProps} />,
    <Step4 key={4} {...stepProps} />,
    <Step5 key={5} {...stepProps} />,
  ];

  return (
    <div
      className="min-h-screen flex items-start justify-center px-4 py-8 sm:items-center"
      style={{
        background:
          "linear-gradient(145deg, oklch(0.97 0.04 55) 0%, oklch(0.96 0.05 10) 55%, oklch(0.95 0.035 285) 100%)",
      }}
    >
      {/* Decorative background orbs */}
      <div
        className="fixed top-[-5%] right-[-5%] w-80 h-80 rounded-full pointer-events-none opacity-25"
        style={{
          background:
            "radial-gradient(circle, oklch(0.72 0.18 0) 0%, transparent 70%)",
        }}
        aria-hidden="true"
      />
      <div
        className="fixed bottom-[-8%] left-[-5%] w-64 h-64 rounded-full pointer-events-none opacity-15"
        style={{
          background:
            "radial-gradient(circle, oklch(0.75 0.12 284) 0%, transparent 70%)",
        }}
        aria-hidden="true"
      />

      <div className="w-full max-w-md">
        {/* Brand header */}
        <div className="text-center mb-5 animate-fade-in">
          <div className="inline-flex items-center gap-2">
            <span className="text-2xl" aria-hidden="true">
              🌸
            </span>
            <span className="font-display font-bold text-xl text-gradient-primary tracking-tight">
              CyraSense
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Smart Women's Health
          </p>
        </div>

        {/* Card */}
        <div className="bg-card/90 backdrop-blur-sm rounded-3xl card-premium p-6 sm:p-7 border border-white/30">
          <StepIndicator current={step} total={TOTAL_STEPS} />

          {/* Animated step content */}
          <div className="overflow-hidden" style={{ minHeight: "340px" }}>
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={step}
                custom={direction}
                variants={{
                  enter: (d: number) => ({ x: d * 36, opacity: 0 }),
                  center: { x: 0, opacity: 1 },
                  exit: (d: number) => ({ x: d * -36, opacity: 0 }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
              >
                {STEP_COMPONENTS[step - 1]}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Navigation buttons */}
          <div className="flex gap-3 mt-5">
            {step > 1 && (
              <Button
                type="button"
                variant="outline"
                onClick={handleBack}
                data-ocid="onboarding-back"
                className="flex-1 h-12 rounded-xl font-semibold border-border hover:bg-muted transition-smooth"
              >
                Back
              </Button>
            )}
            <Button
              type="button"
              onClick={handleNext}
              data-ocid={
                step === TOTAL_STEPS ? "onboarding-submit" : "onboarding-next"
              }
              className="flex-1 h-12 rounded-xl font-semibold transition-smooth text-white"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.67 0.20 5) 0%, oklch(0.55 0.22 25) 100%)",
              }}
            >
              {step === TOTAL_STEPS ? (
                "Start My Journey 🌸"
              ) : (
                <span className="flex items-center justify-center gap-1.5">
                  Continue <ChevronRight size={16} />
                </span>
              )}
            </Button>
          </div>

          <p className="text-center text-xs text-muted-foreground mt-4">
            All data stays private and secure on your device.
          </p>
        </div>

        {/* Disclaimer */}
        <p className="text-center text-xs text-muted-foreground mt-4 px-4">
          This is informational guidance, not medical advice.
        </p>
      </div>
    </div>
  );
}
