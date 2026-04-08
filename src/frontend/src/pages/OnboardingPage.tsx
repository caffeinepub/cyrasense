import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigate } from "@tanstack/react-router";
import { ArrowLeft, CheckCircle2, ChevronRight, Flower2 } from "lucide-react";
import { useState } from "react";
import { setProfile } from "../lib/storage";
import type { LifeStage, UserProfile } from "../types";

type UnitSystem = "metric" | "imperial";

interface FormState {
  name: string;
  age: string;
  heightCm: string;
  heightFt: string;
  heightIn: string;
  weightKg: string;
  weightLbs: string;
  city: string;
  lifeStage: LifeStage | "";
  unitSystem: UnitSystem;
}

const LIFE_STAGES: {
  value: LifeStage;
  label: string;
  subtitle: string;
  emoji: string;
}[] = [
  { value: "teen", label: "Teen", subtitle: "Ages 13–17", emoji: "🌸" },
  { value: "adult", label: "Adult", subtitle: "Ages 18–45", emoji: "💫" },
  {
    value: "expecting",
    label: "Expecting",
    subtitle: "Pregnancy Aware",
    emoji: "🌿",
  },
  {
    value: "perimenopause",
    label: "Perimenopause",
    subtitle: "Hormonal Transition",
    emoji: "🌙",
  },
];

export default function OnboardingPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [error, setError] = useState("");
  const [form, setForm] = useState<FormState>({
    name: "",
    age: "",
    heightCm: "",
    heightFt: "",
    heightIn: "",
    weightKg: "",
    weightLbs: "",
    city: "",
    lifeStage: "",
    unitSystem: "metric",
  });

  function update(field: keyof FormState, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError("");
  }

  function validateStep(): boolean {
    switch (step) {
      case 2: {
        const name = form.name.trim();
        if (name.length < 2) {
          setError("Please enter a name with at least 2 characters.");
          return false;
        }
        if (name.length > 50) {
          setError("Name must be under 50 characters.");
          return false;
        }
        return true;
      }
      case 3: {
        const age = Number.parseInt(form.age, 10);
        if (Number.isNaN(age) || form.age.trim() === "") {
          setError("Please enter a valid age.");
          return false;
        }
        if (age < 13) {
          setError("CyraSense is designed for users aged 13 and older.");
          return false;
        }
        if (age > 60) {
          setError("Please enter an age between 13 and 60.");
          return false;
        }
        return true;
      }
      case 4: {
        const { unitSystem } = form;
        let heightCm = 0;
        let weightKg = 0;

        if (unitSystem === "metric") {
          heightCm = Number.parseFloat(form.heightCm);
          weightKg = Number.parseFloat(form.weightKg);
          if (Number.isNaN(heightCm) || heightCm < 100 || heightCm > 250) {
            setError("Please enter a valid height between 100cm and 250cm.");
            return false;
          }
          if (Number.isNaN(weightKg) || weightKg < 25 || weightKg > 300) {
            setError("Please enter a valid weight between 25kg and 300kg.");
            return false;
          }
        } else {
          const ft = Number.parseFloat(form.heightFt);
          const inch = Number.parseFloat(form.heightIn || "0");
          const lbs = Number.parseFloat(form.weightLbs);
          if (Number.isNaN(ft) || ft < 3 || ft > 8) {
            setError("Please enter a valid height (3–8 feet).");
            return false;
          }
          if (Number.isNaN(lbs) || lbs < 55 || lbs > 660) {
            setError("Please enter a valid weight (55–660 lbs).");
            return false;
          }
          heightCm = ft * 30.48 + (Number.isNaN(inch) ? 0 : inch) * 2.54;
          weightKg = lbs * 0.453592;
        }

        const bmi = weightKg / (heightCm / 100) ** 2;
        if (bmi < 10 || bmi > 60) {
          setError("These values seem unusual. Please check your inputs.");
          return false;
        }
        return true;
      }
      case 5: {
        const city = form.city.trim();
        if (!city) {
          setError("Please enter your city.");
          return false;
        }
        if (!/^[a-zA-Z\s,'.()-]+$/.test(city)) {
          setError("City name should only contain letters and spaces.");
          return false;
        }
        return true;
      }
      case 6: {
        if (!form.lifeStage) {
          setError("Please select your life stage to continue.");
          return false;
        }
        return true;
      }
      default:
        return true;
    }
  }

  function nextStep() {
    if (!validateStep()) return;
    if (step < 6) {
      setStep((s) => s + 1);
      setError("");
    } else {
      handleComplete();
    }
  }

  function handleComplete() {
    const { unitSystem } = form;
    let heightCm: number;
    let weightKg: number;

    if (unitSystem === "metric") {
      heightCm = Number.parseFloat(form.heightCm);
      weightKg = Number.parseFloat(form.weightKg);
    } else {
      const ft = Number.parseFloat(form.heightFt);
      const inch = Number.parseFloat(form.heightIn || "0");
      heightCm = ft * 30.48 + (Number.isNaN(inch) ? 0 : inch) * 2.54;
      weightKg = Number.parseFloat(form.weightLbs) * 0.453592;
    }

    const profile: UserProfile = {
      id: `user_${Date.now()}`,
      name: form.name.trim(),
      age: Number.parseInt(form.age, 10),
      height: Math.round(heightCm),
      heightUnit: "cm",
      heightCm: Math.round(heightCm),
      weight: Math.round(weightKg),
      weightUnit: "kg",
      weightKg: Math.round(weightKg),
      city: form.city.trim(),
      lifeStage: form.lifeStage as LifeStage,
      createdAt: new Date().toISOString(),
      settings: { theme: "light", notifications: true, dataSharing: false },
    };

    setProfile(profile);
    navigate({ to: "/dashboard" });
  }

  const progressPercent = ((step - 1) / 5) * 100;

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        background:
          "linear-gradient(160deg, oklch(0.98 0.025 355) 0%, oklch(0.97 0.04 12) 40%, oklch(0.98 0.028 57) 100%)",
      }}
    >
      {/* Progress bar */}
      <div className="w-full h-1.5 bg-border/30" aria-hidden="true">
        <div
          className="h-full transition-all duration-500 ease-out rounded-full"
          style={{
            width: `${progressPercent}%`,
            background:
              "linear-gradient(90deg, oklch(0.72 0.18 5) 0%, oklch(0.55 0.22 28) 100%)",
          }}
        />
      </div>

      {/* Step header */}
      <div className="flex items-center justify-between px-5 pt-4 pb-2">
        <div>
          {step > 1 && (
            <button
              type="button"
              onClick={() => {
                setStep((s) => s - 1);
                setError("");
              }}
              className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-smooth"
              aria-label="Go back"
              data-ocid="onboarding-back"
            >
              <ArrowLeft size={18} />
            </button>
          )}
        </div>
        {step > 1 && (
          <span className="text-xs font-medium text-muted-foreground">
            Step {step} of 6
          </span>
        )}
        <div className="w-8" />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 pb-12">
        <div
          className="w-full max-w-sm animate-fade-in-up"
          key={`step-${step}`}
        >
          {step === 1 && <StepWelcome onStart={nextStep} />}
          {step === 2 && (
            <StepName
              value={form.name}
              onChange={(v) => update("name", v)}
              error={error}
              onNext={nextStep}
            />
          )}
          {step === 3 && (
            <StepAge
              value={form.age}
              onChange={(v) => update("age", v)}
              error={error}
              onNext={nextStep}
            />
          )}
          {step === 4 && (
            <StepBodyMetrics
              form={form}
              onChange={update}
              error={error}
              onNext={nextStep}
            />
          )}
          {step === 5 && (
            <StepCity
              value={form.city}
              onChange={(v) => update("city", v)}
              error={error}
              onNext={nextStep}
            />
          )}
          {step === 6 && (
            <StepLifeStage
              selected={form.lifeStage}
              onChange={(v) => update("lifeStage", v)}
              error={error}
              onNext={nextStep}
            />
          )}
        </div>
      </div>
    </div>
  );
}

// ── Step 1: Welcome ────────────────────────────────────────────────────────────

function StepWelcome({ onStart }: { onStart: () => void }) {
  return (
    <div className="text-center">
      <div
        className="w-24 h-24 rounded-3xl mx-auto mb-6 flex items-center justify-center shadow-lg"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.72 0.18 5) 0%, oklch(0.55 0.22 28) 100%)",
        }}
      >
        <Flower2 size={44} className="text-primary-foreground" />
      </div>
      <h1
        className="text-4xl font-display font-bold mb-2 text-gradient-primary"
        style={{ fontFamily: "var(--font-display)" }}
      >
        CyraSense
      </h1>
      <p className="text-muted-foreground text-base mb-2 font-medium">
        Your Intelligent Health Companion
      </p>
      <p className="text-sm text-muted-foreground/80 mb-10 leading-relaxed px-2">
        Empowering you with personalized cycle insights, self-care guidance, and
        wellness support — all in one place.
      </p>
      <Button
        onClick={onStart}
        className="w-full py-4 text-base font-semibold rounded-2xl text-white"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.72 0.18 5) 0%, oklch(0.55 0.22 28) 100%)",
        }}
        data-ocid="onboarding-get-started"
      >
        Get Started
        <ChevronRight size={18} className="ml-1" />
      </Button>
      <p className="text-xs text-muted-foreground/60 mt-4">
        Your data stays private and secure on your device
      </p>
    </div>
  );
}

// ── Step 2: Name ───────────────────────────────────────────────────────────────

function StepName({
  value,
  onChange,
  error,
  onNext,
}: {
  value: string;
  onChange: (v: string) => void;
  error: string;
  onNext: () => void;
}) {
  return (
    <div>
      <StepHeader
        emoji="👋"
        title="What's your name?"
        subtitle="We'll use this to personalize your experience."
      />
      <Label
        htmlFor="ob-name"
        className="text-sm font-medium text-foreground/80 mb-2 block"
      >
        Full Name
      </Label>
      <Input
        id="ob-name"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="e.g. Priya Sharma"
        className="rounded-xl py-3 text-base"
        autoFocus
        onKeyDown={(e) => e.key === "Enter" && onNext()}
        data-ocid="onboarding-name"
        aria-describedby={error ? "name-error" : undefined}
      />
      <ErrorMsg id="name-error" message={error} />
      <NextButton onNext={onNext} />
    </div>
  );
}

// ── Step 3: Age ────────────────────────────────────────────────────────────────

function StepAge({
  value,
  onChange,
  error,
  onNext,
}: {
  value: string;
  onChange: (v: string) => void;
  error: string;
  onNext: () => void;
}) {
  return (
    <div>
      <StepHeader
        emoji="🎂"
        title="How old are you?"
        subtitle="We use your age to tailor cycle insights and health guidance."
      />
      <Label
        htmlFor="ob-age"
        className="text-sm font-medium text-foreground/80 mb-2 block"
      >
        Age (years)
      </Label>
      <Input
        id="ob-age"
        type="number"
        min={13}
        max={60}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="e.g. 25"
        className="rounded-xl py-3 text-base"
        autoFocus
        onKeyDown={(e) => e.key === "Enter" && onNext()}
        data-ocid="onboarding-age"
        aria-describedby={error ? "age-error" : undefined}
      />
      <p className="text-xs text-muted-foreground mt-1.5">
        Valid range: 13–60 years
      </p>
      <ErrorMsg id="age-error" message={error} />
      <NextButton onNext={onNext} />
    </div>
  );
}

// ── Step 4: Body Metrics ───────────────────────────────────────────────────────

function StepBodyMetrics({
  form,
  onChange,
  error,
  onNext,
}: {
  form: FormState;
  onChange: (f: keyof FormState, v: string) => void;
  error: string;
  onNext: () => void;
}) {
  const isMetric = form.unitSystem === "metric";

  return (
    <div>
      <StepHeader
        emoji="📏"
        title="Height & Weight"
        subtitle="Used to personalize health insights. All data stays private on your device."
      />

      {/* Unit toggle */}
      <div className="flex rounded-xl border border-border overflow-hidden mb-5">
        {(["metric", "imperial"] as const).map((unit) => (
          <button
            key={unit}
            type="button"
            onClick={() => onChange("unitSystem", unit)}
            className="flex-1 py-2.5 text-sm font-medium transition-smooth"
            style={
              form.unitSystem === unit
                ? {
                    background: "oklch(0.72 0.18 5)",
                    color: "oklch(0.99 0 0)",
                  }
                : {}
            }
            data-ocid={`onboarding-unit-${unit}`}
          >
            {unit === "metric" ? "Metric (cm/kg)" : "Imperial (ft/lbs)"}
          </button>
        ))}
      </div>

      {isMetric ? (
        <div className="space-y-4">
          <div>
            <Label
              htmlFor="ob-height-cm"
              className="text-sm font-medium text-foreground/80 mb-1.5 block"
            >
              Height (cm)
            </Label>
            <Input
              id="ob-height-cm"
              type="number"
              value={form.heightCm}
              onChange={(e) => onChange("heightCm", e.target.value)}
              placeholder="e.g. 163"
              min={100}
              max={250}
              className="rounded-xl"
              data-ocid="onboarding-height-cm"
            />
          </div>
          <div>
            <Label
              htmlFor="ob-weight-kg"
              className="text-sm font-medium text-foreground/80 mb-1.5 block"
            >
              Weight (kg)
            </Label>
            <Input
              id="ob-weight-kg"
              type="number"
              value={form.weightKg}
              onChange={(e) => onChange("weightKg", e.target.value)}
              placeholder="e.g. 58"
              min={25}
              max={300}
              className="rounded-xl"
              data-ocid="onboarding-weight-kg"
            />
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <Label className="text-sm font-medium text-foreground/80 mb-1.5 block">
              Height
            </Label>
            <div className="flex gap-3">
              <Input
                type="number"
                value={form.heightFt}
                onChange={(e) => onChange("heightFt", e.target.value)}
                placeholder="ft"
                min={3}
                max={8}
                className="rounded-xl"
                data-ocid="onboarding-height-ft"
              />
              <Input
                type="number"
                value={form.heightIn}
                onChange={(e) => onChange("heightIn", e.target.value)}
                placeholder="in"
                min={0}
                max={11}
                className="rounded-xl"
                data-ocid="onboarding-height-in"
              />
            </div>
          </div>
          <div>
            <Label
              htmlFor="ob-weight-lbs"
              className="text-sm font-medium text-foreground/80 mb-1.5 block"
            >
              Weight (lbs)
            </Label>
            <Input
              id="ob-weight-lbs"
              type="number"
              value={form.weightLbs}
              onChange={(e) => onChange("weightLbs", e.target.value)}
              placeholder="e.g. 128"
              min={55}
              max={660}
              className="rounded-xl"
              data-ocid="onboarding-weight-lbs"
            />
          </div>
        </div>
      )}

      <ErrorMsg id="body-error" message={error} />
      <NextButton onNext={onNext} />
    </div>
  );
}

// ── Step 5: City ───────────────────────────────────────────────────────────────

function StepCity({
  value,
  onChange,
  error,
  onNext,
}: {
  value: string;
  onChange: (v: string) => void;
  error: string;
  onNext: () => void;
}) {
  return (
    <div>
      <StepHeader
        emoji="📍"
        title="Which city are you in?"
        subtitle="We'll use this to suggest healthcare options near you when needed."
      />
      <Label
        htmlFor="ob-city"
        className="text-sm font-medium text-foreground/80 mb-2 block"
      >
        City
      </Label>
      <Input
        id="ob-city"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="e.g. Mumbai"
        className="rounded-xl py-3 text-base"
        autoFocus
        onKeyDown={(e) => e.key === "Enter" && onNext()}
        data-ocid="onboarding-city"
        aria-describedby={error ? "city-error" : undefined}
      />
      <ErrorMsg id="city-error" message={error} />
      <NextButton onNext={onNext} />
    </div>
  );
}

// ── Step 6: Life Stage ─────────────────────────────────────────────────────────

function StepLifeStage({
  selected,
  onChange,
  error,
  onNext,
}: {
  selected: LifeStage | "";
  onChange: (v: string) => void;
  error: string;
  onNext: () => void;
}) {
  return (
    <div>
      <StepHeader
        emoji="🌺"
        title="Your life stage"
        subtitle="This helps us tailor insights, tone, and recommendations just for you."
      />
      <div className="grid grid-cols-2 gap-3 mb-5">
        {LIFE_STAGES.map((stage) => {
          const isSelected = selected === stage.value;
          return (
            <button
              key={stage.value}
              type="button"
              onClick={() => onChange(stage.value)}
              data-ocid={`onboarding-stage-${stage.value}`}
              className="p-4 rounded-2xl border-2 text-left transition-smooth flex flex-col gap-1.5"
              style={
                isSelected
                  ? {
                      borderColor: "oklch(0.72 0.18 5)",
                      background: "oklch(0.72 0.18 5 / 0.08)",
                    }
                  : {
                      borderColor: "oklch(0.918 0.038 55)",
                      background: "oklch(0.992 0.015 50)",
                    }
              }
              aria-pressed={isSelected}
            >
              <span className="text-2xl">{stage.emoji}</span>
              <span
                className="text-sm font-semibold"
                style={{
                  color: isSelected
                    ? "oklch(0.62 0.18 5)"
                    : "oklch(0.178 0.038 12)",
                }}
              >
                {stage.label}
              </span>
              <span className="text-xs text-muted-foreground leading-tight">
                {stage.subtitle}
              </span>
              {isSelected && (
                <CheckCircle2
                  size={14}
                  style={{ color: "oklch(0.62 0.18 5)" }}
                  className="mt-0.5"
                />
              )}
            </button>
          );
        })}
      </div>
      <ErrorMsg id="stage-error" message={error} />
      <Button
        onClick={onNext}
        className="w-full py-4 text-base font-semibold rounded-2xl mt-2 text-white"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.72 0.18 5) 0%, oklch(0.55 0.22 28) 100%)",
        }}
        data-ocid="onboarding-complete"
      >
        Complete Setup 🌸
      </Button>
    </div>
  );
}

// ── Shared helpers ─────────────────────────────────────────────────────────────

function StepHeader({
  emoji,
  title,
  subtitle,
}: {
  emoji: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="mb-6">
      <span className="text-4xl block mb-3">{emoji}</span>
      <h2
        className="text-2xl font-bold text-foreground mb-1"
        style={{ fontFamily: "var(--font-display)" }}
      >
        {title}
      </h2>
      <p className="text-sm text-muted-foreground leading-relaxed">
        {subtitle}
      </p>
    </div>
  );
}

function ErrorMsg({ id, message }: { id: string; message: string }) {
  if (!message) return null;
  return (
    <p
      id={id}
      role="alert"
      className="mt-2 text-sm rounded-xl px-3 py-2 animate-fade-in"
      style={{
        background: "oklch(0.95 0.03 28)",
        color: "oklch(0.45 0.2 28)",
      }}
    >
      {message}
    </p>
  );
}

function NextButton({ onNext }: { onNext: () => void }) {
  return (
    <Button
      onClick={onNext}
      className="w-full py-4 text-base font-semibold rounded-2xl mt-5 text-white"
      style={{
        background:
          "linear-gradient(135deg, oklch(0.72 0.18 5) 0%, oklch(0.55 0.22 28) 100%)",
      }}
      data-ocid="onboarding-next"
    >
      Continue
      <ChevronRight size={18} className="ml-1" />
    </Button>
  );
}
