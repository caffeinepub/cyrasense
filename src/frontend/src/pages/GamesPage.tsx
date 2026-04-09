import { Layout } from "@/components/Layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  MYTH_FACTS,
  generateCouponCode,
  getDailyQuizQuestions,
} from "@/lib/gameUtils";
import type { MythFact, QuizQuestion } from "@/lib/gameUtils";
import {
  getGameProgress,
  getQuizProgress,
  setGameProgress,
  setQuizProgress,
} from "@/lib/storage";
import type { GameProgress, QuizProgress } from "@/types";
import {
  Brain,
  Check,
  CheckCircle,
  ChevronRight,
  Copy,
  Flame,
  Grid3X3,
  Lightbulb,
  RefreshCcw,
  Sparkles,
  Star,
  Timer,
  Trophy,
  Wind,
  XCircle,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

// ── Types ─────────────────────────────────────────────────────────────────────

type Tab = "quiz" | "puzzle" | "breath" | "myth" | "rewards";

type QuizState = "idle" | "playing" | "answered" | "done";
type BreathState = "idle" | "running" | "done";
type MythState = "question" | "revealed" | "done";
type PuzzleState = "idle" | "playing" | "won";

// ── Helpers ───────────────────────────────────────────────────────────────────

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function getLevel(points: number): {
  label: string;
  next: number;
  current: number;
} {
  if (points >= 300) return { label: "Expert 🏆", next: 300, current: 300 };
  if (points >= 150) return { label: "Informed 🌟", next: 300, current: 150 };
  if (points >= 50) return { label: "Aware 💡", next: 150, current: 50 };
  return { label: "Beginner 🌱", next: 50, current: 0 };
}

function breathReaction(secs: number): string {
  if (secs < 15) return "Keep practicing! Deep breathing improves with time. 🌬️";
  if (secs < 30) return "Nice! You're building great breath control. 💪";
  if (secs < 60) return "Excellent! Strong lung capacity! ✨";
  return "Amazing! You have incredible breath control! 🏆";
}

// ── Puzzle Helpers ────────────────────────────────────────────────────────────

const GOAL_STATE = [1, 2, 3, 4, 5, 6, 7, 8, 0]; // 0 = empty

function isSolved(tiles: number[]): boolean {
  return tiles.every((v, i) => v === GOAL_STATE[i]);
}

/** Count inversions to verify solvability */
function isSolvable(tiles: number[]): boolean {
  const arr = tiles.filter((t) => t !== 0);
  let inversions = 0;
  for (let i = 0; i < arr.length - 1; i++) {
    for (let j = i + 1; j < arr.length; j++) {
      if (arr[i] > arr[j]) inversions++;
    }
  }
  return inversions % 2 === 0;
}

function generateSolvablePuzzle(): number[] {
  let tiles: number[];
  do {
    tiles = [...GOAL_STATE].sort(() => Math.random() - 0.5);
  } while (!isSolvable(tiles) || isSolved(tiles));
  return tiles;
}

function formatPuzzleTime(s: number): string {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return m > 0 ? `${m}:${sec.toString().padStart(2, "0")}` : `${sec}s`;
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function GamesPage() {
  const [activeTab, setActiveTab] = useState<Tab>("quiz");

  const tabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: "quiz", label: "Daily Quiz", icon: <Brain className="w-4 h-4" /> },
    {
      key: "puzzle",
      label: "Puzzle",
      icon: <Grid3X3 className="w-4 h-4" />,
    },
    { key: "breath", label: "Breathing", icon: <Wind className="w-4 h-4" /> },
    {
      key: "myth",
      label: "Myth vs Fact",
      icon: <Lightbulb className="w-4 h-4" />,
    },
    { key: "rewards", label: "Rewards", icon: <Trophy className="w-4 h-4" /> },
  ];

  return (
    <Layout showNav>
      <div className="min-h-screen bg-background pb-28">
        {/* Header */}
        <div className="bg-card border-b px-4 pt-6 pb-4 shadow-sm">
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className="w-5 h-5 text-primary" />
              <h1 className="text-xl font-display font-bold text-foreground">
                Games & Rewards
              </h1>
            </div>
            <p className="text-sm text-muted-foreground">
              Learn, play, and earn wellness discounts
            </p>
          </div>
        </div>

        {/* Tab Nav */}
        <div className="bg-card border-b sticky top-0 z-10">
          <div className="max-w-2xl mx-auto flex overflow-x-auto scrollbar-none">
            {tabs.map((tab) => (
              <button
                type="button"
                key={tab.key}
                data-ocid={`games-tab-${tab.key}`}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-1.5 px-3 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors duration-200 flex-1 justify-center ${
                  activeTab === tab.key
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab.icon}
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="max-w-2xl mx-auto px-4 py-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              {activeTab === "quiz" && <DailyQuizSection />}
              {activeTab === "puzzle" && <PuzzleSection />}
              {activeTab === "breath" && <BreathSection />}
              {activeTab === "myth" && <MythFactSection />}
              {activeTab === "rewards" && <RewardsSection />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </Layout>
  );
}

// ── Daily Quiz Section ────────────────────────────────────────────────────────

function DailyQuizSection() {
  const today = todayStr();
  const [quizProgress, setQP] = useState<QuizProgress>(
    () =>
      getQuizProgress() ?? {
        lastQuizDate: "",
        rewardCoupons: [],
        points: 0,
        completedQuizzes: [],
        highScores: {},
      },
  );

  const alreadyDone = quizProgress.lastQuizDate === today;

  const [questions] = useState<QuizQuestion[]>(() =>
    getDailyQuizQuestions(today),
  );
  const [state, setState] = useState<QuizState>(alreadyDone ? "done" : "idle");
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [earnedCoupon, setEarnedCoupon] = useState<string | null>(null);
  const [copiedCoupon, setCopiedCoupon] = useState(false);

  const current = questions[currentIdx];

  function startQuiz() {
    setCurrentIdx(0);
    setSelectedIdx(null);
    setScore(0);
    setState("playing");
  }

  function handleAnswer(idx: number) {
    if (state !== "playing" || selectedIdx !== null) return;
    setSelectedIdx(idx);
    if (idx === current.correctIndex) setScore((s) => s + 1);
    setState("answered");
  }

  function handleNext() {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx((i) => i + 1);
      setSelectedIdx(null);
      setState("playing");
    } else {
      finishQuiz();
    }
  }

  function finishQuiz() {
    const finalScore = score + (selectedIdx === current.correctIndex ? 1 : 0);
    const pointsEarned = finalScore * 10;
    const newPoints = (quizProgress.points ?? 0) + pointsEarned;

    let coupon: string | null = null;
    if (finalScore >= 7) {
      coupon = generateCouponCode();
    } else if (finalScore >= 4) {
      coupon = generateCouponCode();
    }

    const updated: QuizProgress = {
      ...quizProgress,
      points: newPoints,
      lastQuizDate: today,
      completedQuizzes: [...(quizProgress.completedQuizzes ?? []), today],
      rewardCoupons: coupon
        ? [...(quizProgress.rewardCoupons ?? []), coupon]
        : (quizProgress.rewardCoupons ?? []),
      highScores: { ...(quizProgress.highScores ?? {}), [today]: finalScore },
    };

    setQuizProgress(updated);
    setQP(updated);
    setEarnedCoupon(coupon);
    setState("done");
    toast.success(`Quiz complete! You scored ${finalScore}/10 🌸`);
  }

  const finalScore = quizProgress.highScores?.[today] ?? 0;

  const progressPct =
    ((currentIdx + (state === "answered" || state === "done" ? 1 : 0)) /
      questions.length) *
    100;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display font-bold text-lg text-foreground flex items-center gap-2">
          <Brain className="w-5 h-5 text-primary" /> Daily Health Quiz
        </h2>
        {state === "playing" || state === "answered" ? (
          <Badge variant="secondary" className="text-sm font-semibold">
            {currentIdx + 1} / {questions.length}
          </Badge>
        ) : null}
      </div>

      {/* Already done today */}
      {alreadyDone && (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-2xl bg-secondary/40 border border-border p-6 text-center"
        >
          <div className="text-4xl mb-2">🌸</div>
          <h3 className="font-display font-bold text-lg text-foreground mb-1">
            Come back tomorrow!
          </h3>
          <p className="text-muted-foreground text-sm mb-4">
            You've already completed today's quiz.
          </p>
          <div className="inline-flex items-center gap-2 bg-primary text-primary-foreground rounded-full px-5 py-2 font-bold text-lg shadow-sm">
            <Star className="w-5 h-5" /> {finalScore} / 10
          </div>
          {(quizProgress.rewardCoupons?.length ?? 0) > 0 && (
            <p className="mt-3 text-sm text-muted-foreground">
              Check your{" "}
              <span className="text-primary font-medium">Rewards</span> tab for
              earned coupons 🎁
            </p>
          )}
        </motion.div>
      )}

      {/* Idle state */}
      {!alreadyDone && state === "idle" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-card border border-border p-6 text-center space-y-4"
        >
          <div className="text-4xl">🧠</div>
          <h3 className="font-display font-bold text-lg text-foreground">
            Ready for today's quiz?
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Answer 10 women's health questions. Score 7+ to earn a discount
            coupon!
            <br />
            Each correct answer ={" "}
            <span className="text-primary font-medium">+10 points</span>
          </p>
          <div className="flex gap-2 justify-center flex-wrap text-xs text-muted-foreground">
            <span className="bg-muted rounded-full px-3 py-1">
              🥇 7–10 correct → 10% off
            </span>
            <span className="bg-muted rounded-full px-3 py-1">
              ⭐ 4–6 correct → 5% off
            </span>
          </div>
          <Button
            data-ocid="quiz-start-btn"
            onClick={startQuiz}
            className="w-full sm:w-auto px-8"
          >
            Start Quiz →
          </Button>
        </motion.div>
      )}

      {/* Playing / Answered */}
      {(state === "playing" || state === "answered") && (
        <div className="space-y-3">
          <Progress value={progressPct} className="h-2" />

          <motion.div
            key={currentIdx}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="rounded-2xl bg-card border border-border p-5"
          >
            <p className="font-display font-semibold text-base text-foreground leading-snug mb-4">
              Q{currentIdx + 1}. {current.question}
            </p>

            <div className="grid grid-cols-1 gap-2">
              {current.options.map((opt, i) => {
                const isSelected = selectedIdx === i;
                const isCorrect = i === current.correctIndex;
                let extraClass =
                  "border-border text-foreground hover:bg-muted/60 transition-colors";

                if (state === "answered") {
                  if (isCorrect)
                    extraClass =
                      "border-green-400 bg-green-50 text-green-800 font-semibold";
                  else if (isSelected && !isCorrect)
                    extraClass = "border-red-400 bg-red-50 text-red-700";
                }

                return (
                  <button
                    type="button"
                    key={current.options[i]}
                    data-ocid={`quiz-option-${i}`}
                    onClick={() => handleAnswer(i)}
                    disabled={state === "answered"}
                    className={`w-full flex items-center gap-3 rounded-xl border px-4 py-3 text-sm text-left transition-all duration-200 ${extraClass} disabled:cursor-default`}
                  >
                    <span className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-xs font-bold shrink-0">
                      {["A", "B", "C", "D"][i]}
                    </span>
                    <span className="flex-1">{opt}</span>
                    {state === "answered" && isCorrect && (
                      <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                    )}
                    {state === "answered" && isSelected && !isCorrect && (
                      <XCircle className="w-4 h-4 text-red-500 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {state === "answered" && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 rounded-xl bg-muted/50 border border-border px-4 py-3 text-sm text-muted-foreground leading-relaxed"
              >
                💡 {current.explanation}
              </motion.div>
            )}
          </motion.div>

          {state === "answered" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-end"
            >
              <Button
                data-ocid="quiz-next-btn"
                onClick={handleNext}
                className="gap-2"
              >
                {currentIdx < questions.length - 1
                  ? "Next Question"
                  : "See Results"}
                <ChevronRight className="w-4 h-4" />
              </Button>
            </motion.div>
          )}
        </div>
      )}

      {/* Done state (just finished this session) */}
      {state === "done" && !alreadyDone && (
        <QuizResultCard
          score={finalScore}
          coupon={earnedCoupon}
          copiedCoupon={copiedCoupon}
          setCopiedCoupon={setCopiedCoupon}
        />
      )}
    </div>
  );
}

function QuizResultCard({
  score,
  coupon,
  copiedCoupon,
  setCopiedCoupon,
}: {
  score: number;
  coupon: string | null;
  copiedCoupon: boolean;
  setCopiedCoupon: (v: boolean) => void;
}) {
  function copyCoupon() {
    if (!coupon) return;
    navigator.clipboard.writeText(coupon).then(() => {
      setCopiedCoupon(true);
      toast.success("Coupon code copied! 🎉");
      setTimeout(() => setCopiedCoupon(false), 2500);
    });
  }

  const emoji = score >= 7 ? "🏆" : score >= 4 ? "⭐" : "💪";
  const message =
    score >= 7
      ? "You earned a 10% discount! Code:"
      : score >= 4
        ? "Great effort! You earned 5% off. Code:"
        : "Keep learning! Try again tomorrow.";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="rounded-2xl bg-card border border-border p-6 text-center space-y-4"
      data-ocid="quiz-result-card"
    >
      <div className="text-5xl">{emoji}</div>
      <div>
        <div className="text-4xl font-display font-bold text-primary mb-1">
          {score} / 10
        </div>
        <p className="text-muted-foreground text-sm">
          {score >= 7
            ? "Excellent performance!"
            : score >= 4
              ? "Good job!"
              : "Keep practicing!"}
        </p>
      </div>
      <p className="text-sm text-foreground">{message}</p>
      {coupon && (
        <div className="flex items-center justify-center gap-2">
          <div className="bg-secondary/60 border border-border rounded-xl px-5 py-2 font-mono font-bold text-primary tracking-widest text-base">
            {coupon}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={copyCoupon}
            className="gap-1.5"
          >
            {copiedCoupon ? (
              <Check className="w-4 h-4 text-green-500" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
          </Button>
        </div>
      )}
      <p className="text-xs text-muted-foreground">
        Points earned:{" "}
        <span className="text-primary font-semibold">+{score * 10}</span> ✨
      </p>
    </motion.div>
  );
}

// ── Tile Sliding Puzzle Section ───────────────────────────────────────────────

function PuzzleSection() {
  const [gameProgress, setGP] = useState<GameProgress>(
    () =>
      getGameProgress() ?? {
        holdBreathBestTime: 0,
        mythFactScore: 0,
        lastPlayedDate: "",
        puzzleBestMoves: undefined,
        puzzleBestTime: undefined,
      },
  );

  const [tiles, setTiles] = useState<number[]>(() => generateSolvablePuzzle());
  const [state, setPuzzleState] = useState<PuzzleState>("idle");
  const [moves, setMoves] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [rewarded, setRewarded] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const bestMoves = gameProgress.puzzleBestMoves;
  const bestTime = gameProgress.puzzleBestTime;

  // Timer
  useEffect(() => {
    if (state === "playing") {
      intervalRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [state]);

  const handleTileClick = useCallback(
    (idx: number) => {
      if (state !== "playing") return;
      const emptyIdx = tiles.indexOf(0);
      const row = Math.floor(idx / 3);
      const col = idx % 3;
      const emptyRow = Math.floor(emptyIdx / 3);
      const emptyCol = emptyIdx % 3;

      // Only adjacent (up/down/left/right) tiles can slide
      const isAdjacent =
        (Math.abs(row - emptyRow) === 1 && col === emptyCol) ||
        (Math.abs(col - emptyCol) === 1 && row === emptyRow);

      if (!isAdjacent) return;

      const newTiles = [...tiles];
      [newTiles[idx], newTiles[emptyIdx]] = [newTiles[emptyIdx], newTiles[idx]];
      const newMoves = moves + 1;
      setTiles(newTiles);
      setMoves(newMoves);

      if (isSolved(newTiles)) {
        setPuzzleState("won");
        const isNewBestMoves = bestMoves === undefined || newMoves < bestMoves;
        const isNewBestTime = bestTime === undefined || elapsed < bestTime;

        const updated: GameProgress = {
          ...gameProgress,
          lastPlayedDate: todayStr(),
          puzzleBestMoves: isNewBestMoves ? newMoves : (bestMoves ?? newMoves),
          puzzleBestTime: isNewBestTime ? elapsed : (bestTime ?? elapsed),
        };
        setGameProgress(updated);
        setGP(updated);

        if (!rewarded) {
          // Award 20 points
          const qp = getQuizProgress() ?? {
            lastQuizDate: "",
            rewardCoupons: [],
            points: 0,
            completedQuizzes: [],
            highScores: {},
          };
          setQuizProgress({ ...qp, points: (qp.points ?? 0) + 20 });
          setRewarded(true);
        }

        toast.success(
          `Puzzle solved in ${newMoves} moves & ${formatPuzzleTime(elapsed)}! +20 points 🎉`,
        );
      }
    },
    [tiles, state, moves, elapsed, gameProgress, bestMoves, bestTime, rewarded],
  );

  function startPuzzle() {
    setTiles(generateSolvablePuzzle());
    setMoves(0);
    setElapsed(0);
    setRewarded(false);
    setPuzzleState("playing");
  }

  function resetPuzzle() {
    setTiles(generateSolvablePuzzle());
    setMoves(0);
    setElapsed(0);
    setRewarded(false);
    setPuzzleState("playing");
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display font-bold text-lg text-foreground flex items-center gap-2">
          <Grid3X3 className="w-5 h-5 text-primary" /> Tile Sliding Puzzle
        </h2>
        {state === "playing" && (
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Timer className="w-3.5 h-3.5" />
              {formatPuzzleTime(elapsed)}
            </span>
            <span className="flex items-center gap-1">
              <RefreshCcw className="w-3.5 h-3.5" />
              {moves}
            </span>
          </div>
        )}
      </div>

      {/* Idle */}
      {state === "idle" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-card border border-border p-6 text-center space-y-4"
        >
          <div className="text-4xl">🧩</div>
          <h3 className="font-display font-bold text-lg text-foreground">
            Slide the tiles into order!
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Arrange tiles{" "}
            <span className="font-semibold text-foreground">1 – 8</span> from
            left to right, top to bottom. Click a tile adjacent to the empty
            space to slide it.
          </p>
          <div className="flex gap-2 justify-center flex-wrap text-xs text-muted-foreground">
            <span className="bg-muted rounded-full px-3 py-1">
              🏆 Solve it → +20 points
            </span>
            <span className="bg-muted rounded-full px-3 py-1">
              🎯 Beat your best moves
            </span>
          </div>
          {bestMoves !== undefined && (
            <div className="flex items-center justify-center gap-4 text-sm">
              <span className="text-muted-foreground">
                Best:{" "}
                <span className="font-semibold text-foreground">
                  {bestMoves} moves
                </span>
              </span>
              {bestTime !== undefined && (
                <span className="text-muted-foreground">
                  Time:{" "}
                  <span className="font-semibold text-foreground">
                    {formatPuzzleTime(bestTime)}
                  </span>
                </span>
              )}
            </div>
          )}
          <Button
            data-ocid="puzzle-start-btn"
            onClick={startPuzzle}
            className="w-full sm:w-auto px-8"
          >
            Start Puzzle →
          </Button>
        </motion.div>
      )}

      {/* Playing */}
      {state === "playing" && (
        <div className="space-y-4">
          <PuzzleGrid tiles={tiles} onTileClick={handleTileClick} />
          <div className="flex items-center justify-between text-sm text-muted-foreground bg-muted/40 rounded-xl px-4 py-2">
            <span>
              Moves: <strong className="text-foreground">{moves}</strong>
            </span>
            <span>
              Time:{" "}
              <strong className="text-foreground">
                {formatPuzzleTime(elapsed)}
              </strong>
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={resetPuzzle}
              className="gap-1.5 text-xs h-7"
              data-ocid="puzzle-reset-btn"
            >
              <RefreshCcw className="w-3 h-3" /> New Game
            </Button>
          </div>
          <p className="text-xs text-center text-muted-foreground">
            Tap a tile next to the empty space to slide it 👆
          </p>
        </div>
      )}

      {/* Won */}
      {state === "won" && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-4"
        >
          <div
            className="rounded-2xl bg-card border border-border p-6 text-center space-y-4"
            data-ocid="puzzle-result-card"
          >
            <div className="text-5xl">🎊</div>
            <h3 className="font-display font-bold text-xl text-foreground">
              Puzzle Solved!
            </h3>
            <div className="flex items-center justify-center gap-6">
              <div className="text-center">
                <p className="text-3xl font-display font-bold text-primary">
                  {moves}
                </p>
                <p className="text-xs text-muted-foreground">Moves</p>
              </div>
              <div className="w-px h-10 bg-border" />
              <div className="text-center">
                <p className="text-3xl font-display font-bold text-primary">
                  {formatPuzzleTime(elapsed)}
                </p>
                <p className="text-xs text-muted-foreground">Time</p>
              </div>
            </div>
            {bestMoves !== undefined && moves <= bestMoves && (
              <Badge className="bg-primary/10 text-primary border-primary/30">
                🏆 New personal best!
              </Badge>
            )}
            <p className="text-sm text-foreground font-medium">
              +20 points added to your rewards! ✨
            </p>
            <Button
              data-ocid="puzzle-play-again-btn"
              onClick={resetPuzzle}
              className="w-full"
            >
              Play Again
            </Button>
          </div>
          {/* Show solved board */}
          <PuzzleGrid tiles={tiles} onTileClick={() => {}} />
        </motion.div>
      )}
    </div>
  );
}

function PuzzleGrid({
  tiles,
  onTileClick,
}: {
  tiles: number[];
  onTileClick: (idx: number) => void;
}) {
  const emptyIdx = tiles.indexOf(0);

  return (
    <div
      className="grid gap-2 mx-auto"
      style={{ gridTemplateColumns: "repeat(3, 1fr)", maxWidth: 300 }}
      data-ocid="puzzle-grid"
    >
      {tiles.map((tile, position) => {
        const row = Math.floor(position / 3);
        const col = position % 3;
        const emptyRow = Math.floor(emptyIdx / 3);
        const emptyCol = emptyIdx % 3;
        const isAdjacent =
          (Math.abs(row - emptyRow) === 1 && col === emptyCol) ||
          (Math.abs(col - emptyCol) === 1 && row === emptyRow);
        const isEmpty = tile === 0;
        // Use tile value + position encoded as stable key per cell slot
        const cellKey = `pos${row}x${col}`;

        return (
          <motion.button
            type="button"
            key={cellKey}
            data-ocid={`puzzle-tile-${position}`}
            onClick={() => onTileClick(position)}
            disabled={isEmpty || !isAdjacent}
            whileTap={isAdjacent && !isEmpty ? { scale: 0.93 } : {}}
            animate={{ opacity: isEmpty ? 0 : 1 }}
            className={`
              aspect-square rounded-2xl font-display font-bold text-2xl
              flex items-center justify-center select-none
              transition-all duration-150
              ${
                isEmpty
                  ? "bg-transparent border-2 border-dashed border-border/40 cursor-default"
                  : isAdjacent
                    ? "bg-primary text-primary-foreground shadow-md cursor-pointer hover:brightness-105 active:scale-95"
                    : "bg-card border-2 border-border text-foreground cursor-default shadow-sm"
              }
            `}
            style={{ height: 88 }}
          >
            {isEmpty ? "" : tile}
          </motion.button>
        );
      })}
    </div>
  );
}

// ── Breath Section ────────────────────────────────────────────────────────────

function BreathSection() {
  const [state, setState] = useState<BreathState>("idle");
  const [elapsed, setElapsed] = useState(0);
  const [lastTime, setLastTime] = useState(0);
  const [gameProgress, setGP] = useState<GameProgress>(
    () =>
      getGameProgress() ?? {
        holdBreathBestTime: 0,
        mythFactScore: 0,
        lastPlayedDate: "",
      },
  );
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const bestTime = gameProgress.holdBreathBestTime;

  function startTimer() {
    setElapsed(0);
    setState("running");
    intervalRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
  }

  function stopTimer() {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setLastTime(elapsed);
    if (elapsed > bestTime) {
      const updated: GameProgress = {
        ...gameProgress,
        holdBreathBestTime: elapsed,
        lastPlayedDate: todayStr(),
      };
      setGameProgress(updated);
      setGP(updated);
      toast.success(`New personal best: ${elapsed}s! 🏆`);
    }
    setState("done");
  }

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  function reset() {
    setElapsed(0);
    setLastTime(0);
    setState("idle");
  }

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return m > 0 ? `${m}:${sec.toString().padStart(2, "0")}` : `${sec}s`;
  };

  return (
    <div className="space-y-4">
      <h2 className="font-display font-bold text-lg text-foreground flex items-center gap-2">
        <Wind className="w-5 h-5 text-primary" /> Breathing Challenge
      </h2>

      <Card className="border-border">
        <CardContent className="p-6 text-center space-y-6">
          <div className="text-muted-foreground text-sm leading-relaxed">
            Inhale deeply, then hold your breath.
            <br />
            Tap <span className="text-primary font-medium">Start</span> when
            ready.
          </div>

          {/* Timer display */}
          <motion.div
            animate={state === "running" ? { scale: [1, 1.03, 1] } : {}}
            transition={{ repeat: Number.POSITIVE_INFINITY, duration: 2 }}
            className={`mx-auto w-36 h-36 rounded-full flex items-center justify-center text-3xl font-display font-bold shadow-inner border-4 transition-colors ${
              state === "running"
                ? "border-primary bg-secondary/40 text-primary"
                : state === "done"
                  ? "border-green-400 bg-green-50 text-green-700"
                  : "border-border bg-muted/30 text-muted-foreground"
            }`}
          >
            {state === "idle" ? (
              <Wind className="w-10 h-10 opacity-40" />
            ) : state === "running" ? (
              formatTime(elapsed)
            ) : (
              formatTime(lastTime)
            )}
          </motion.div>

          {state === "idle" && (
            <Button
              data-ocid="breath-start-btn"
              onClick={startTimer}
              className="w-full gap-2"
            >
              <Timer className="w-4 h-4" /> Start
            </Button>
          )}

          {state === "running" && (
            <Button
              data-ocid="breath-stop-btn"
              onClick={stopTimer}
              variant="destructive"
              className="w-full gap-2"
            >
              Stop — {formatTime(elapsed)}
            </Button>
          )}

          {state === "done" && (
            <div className="space-y-3">
              <div className="rounded-xl bg-muted/50 border border-border px-4 py-3 text-sm text-foreground leading-relaxed">
                {breathReaction(lastTime)}
              </div>
              {lastTime > bestTime && lastTime > 0 && (
                <Badge className="bg-primary/10 text-primary border-primary/30">
                  🏆 New personal best!
                </Badge>
              )}
              <Button
                data-ocid="breath-retry-btn"
                onClick={reset}
                variant="outline"
                className="w-full"
              >
                Try Again
              </Button>
            </div>
          )}

          {bestTime > 0 && (
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Flame className="w-4 h-4 text-primary" />
              Your best:{" "}
              <span className="font-semibold text-foreground">
                {formatTime(bestTime)}
              </span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// ── Myth vs Fact Section ──────────────────────────────────────────────────────

function MythFactSection() {
  const [cards] = useState<MythFact[]>(() =>
    [...MYTH_FACTS].sort(() => Math.random() - 0.5),
  );
  const [idx, setIdx] = useState(0);
  const [state, setState] = useState<MythState>("question");
  const [sessionScore, setSessionScore] = useState(0);
  const [answered, setAnswered] = useState<boolean | null>(null); // true = correct
  const [gameProgress, setGP] = useState<GameProgress>(
    () =>
      getGameProgress() ?? {
        holdBreathBestTime: 0,
        mythFactScore: 0,
        lastPlayedDate: "",
      },
  );

  const current = cards[idx];
  const total = cards.length;

  function handleAnswer(userSaysMyth: boolean) {
    if (state !== "question") return;
    const correct = userSaysMyth === current.isMyth;
    setAnswered(correct);
    if (correct) setSessionScore((s) => s + 1);
    setState("revealed");
  }

  function handleNext() {
    if (idx < total - 1) {
      setIdx((i) => i + 1);
      setAnswered(null);
      setState("question");
    } else {
      // Save best
      if (sessionScore > gameProgress.mythFactScore) {
        const updated: GameProgress = {
          ...gameProgress,
          mythFactScore: sessionScore,
          lastPlayedDate: todayStr(),
        };
        setGameProgress(updated);
        setGP(updated);
      }
      setState("done");
    }
  }

  function restart() {
    setIdx(0);
    setSessionScore(0);
    setAnswered(null);
    setState("question");
  }

  const progressPct = ((idx + (state !== "question" ? 1 : 0)) / total) * 100;

  if (state === "done") {
    return (
      <div className="space-y-4">
        <h2 className="font-display font-bold text-lg text-foreground flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-primary" /> Myth or Fact?
        </h2>
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-2xl bg-card border border-border p-6 text-center space-y-4"
          data-ocid="myth-result-card"
        >
          <div className="text-4xl">🌟</div>
          <h3 className="font-display font-bold text-xl text-foreground">
            You got {sessionScore}/{total} right!
          </h3>
          <p className="text-sm text-muted-foreground">
            Keep learning about women's health! 🌸
          </p>
          {sessionScore > gameProgress.mythFactScore && (
            <Badge className="bg-primary/10 text-primary border-primary/30">
              🏆 New high score!
            </Badge>
          )}
          <Button
            data-ocid="myth-restart-btn"
            onClick={restart}
            className="w-full"
          >
            Play Again
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display font-bold text-lg text-foreground flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-primary" /> Myth or Fact?
        </h2>
        <Badge variant="secondary">
          {sessionScore} correct · {idx + 1}/{total}
        </Badge>
      </div>

      <Progress value={progressPct} className="h-2" />

      <AnimatePresence mode="wait">
        <motion.div
          key={idx}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
        >
          <Card className="border-border" data-ocid="myth-card">
            <CardContent className="p-6 space-y-5">
              <p className="font-display font-semibold text-base text-foreground leading-snug text-center">
                "{current.statement}"
              </p>

              {state === "question" && (
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    data-ocid="myth-btn-myth"
                    onClick={() => handleAnswer(true)}
                    className="rounded-2xl border-2 border-red-300 bg-red-50 text-red-700 font-bold py-4 text-lg hover:bg-red-100 transition-colors active:scale-95"
                  >
                    MYTH 🚫
                  </button>
                  <button
                    type="button"
                    data-ocid="myth-btn-fact"
                    onClick={() => handleAnswer(false)}
                    className="rounded-2xl border-2 border-green-300 bg-green-50 text-green-700 font-bold py-4 text-lg hover:bg-green-100 transition-colors active:scale-95"
                  >
                    FACT ✅
                  </button>
                </div>
              )}

              {state === "revealed" && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-3"
                >
                  <div
                    className={`flex items-center gap-2 rounded-xl px-4 py-2 font-bold text-sm ${
                      answered
                        ? "bg-green-50 border border-green-300 text-green-700"
                        : "bg-red-50 border border-red-300 text-red-700"
                    }`}
                  >
                    {answered ? (
                      <CheckCircle className="w-4 h-4" />
                    ) : (
                      <XCircle className="w-4 h-4" />
                    )}
                    {answered
                      ? "Correct!"
                      : `Wrong — it's a ${current.isMyth ? "MYTH 🚫" : "FACT ✅"}`}
                  </div>
                  <div className="rounded-xl bg-muted/50 border border-border px-4 py-3 text-sm text-muted-foreground leading-relaxed">
                    💡 {current.explanation}
                  </div>
                  <Button
                    data-ocid="myth-next-btn"
                    onClick={handleNext}
                    className="w-full gap-2"
                  >
                    {idx < total - 1 ? "Next Statement" : "See Results"}
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </motion.div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// ── Rewards Section ───────────────────────────────────────────────────────────

function RewardsSection() {
  const [quizProgress] = useState<QuizProgress>(
    () =>
      getQuizProgress() ?? {
        lastQuizDate: "",
        rewardCoupons: [],
        points: 0,
        completedQuizzes: [],
        highScores: {},
      },
  );
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const points = quizProgress.points ?? 0;
  const coupons = quizProgress.rewardCoupons ?? [];
  const levelInfo = getLevel(points);
  const progressToNext =
    levelInfo.next === levelInfo.current
      ? 100
      : Math.min(
          100,
          Math.round(
            ((points - levelInfo.current) /
              (levelInfo.next - levelInfo.current)) *
              100,
          ),
        );

  function copyCoupon(code: string, i: number) {
    navigator.clipboard.writeText(code).then(() => {
      setCopiedIdx(i);
      toast.success("Coupon copied! 🎉");
      setTimeout(() => setCopiedIdx(null), 2500);
    });
  }

  const earningTips = [
    {
      icon: "🧠",
      text: "Complete daily quizzes",
      points: "Up to +100 pts/day",
    },
    { icon: "🧩", text: "Solve the tile puzzle", points: "+20 pts/solve" },
    { icon: "💡", text: "Play Myth vs Fact", points: "+2 pts/answer" },
  ];

  return (
    <div className="space-y-4">
      <h2 className="font-display font-bold text-lg text-foreground flex items-center gap-2">
        <Trophy className="w-5 h-5 text-primary" /> Points & Rewards
      </h2>

      {/* Points card */}
      <Card className="border-border bg-card" data-ocid="rewards-points-card">
        <CardContent className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium">
                Total Points
              </p>
              <p className="text-3xl font-display font-bold text-primary">
                {points.toLocaleString()}
              </p>
            </div>
            <div className="text-right">
              <Badge className="bg-primary/10 text-primary border-primary/30 text-sm font-semibold px-3 py-1">
                {levelInfo.label}
              </Badge>
            </div>
          </div>

          {points < 300 && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Progress to next level</span>
                <span>{progressToNext}%</span>
              </div>
              <Progress value={progressToNext} className="h-2.5" />
              <p className="text-xs text-muted-foreground">
                {levelInfo.next - points} points to{" "}
                {levelInfo.next >= 300
                  ? "Expert 🏆"
                  : levelInfo.next >= 150
                    ? "Informed 🌟"
                    : "Aware 💡"}
              </p>
            </div>
          )}

          {points >= 300 && (
            <div className="text-center py-2">
              <p className="text-sm font-medium text-primary">
                🏆 You've reached the highest level!
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Coupons */}
      <Card className="border-border" data-ocid="rewards-coupons-card">
        <CardHeader className="pb-3 pt-5 px-5">
          <CardTitle className="text-base font-display font-semibold flex items-center gap-2">
            🎁 Earned Coupons
            {coupons.length > 0 && (
              <Badge variant="secondary" className="text-xs">
                {coupons.length}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="px-5 pb-5 space-y-2">
          {coupons.length === 0 ? (
            <div className="text-center py-6 text-muted-foreground text-sm">
              <p className="text-2xl mb-2">🎟️</p>
              <p>No coupons yet. Complete a daily quiz to earn rewards!</p>
            </div>
          ) : (
            coupons.map((code, i) => (
              <motion.div
                key={code}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center justify-between rounded-xl border border-border bg-secondary/30 px-4 py-3"
                data-ocid={`coupon-item-${i}`}
              >
                <div>
                  <p className="font-mono font-bold text-primary tracking-widest text-sm">
                    {code}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Apply at checkout in the Store
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyCoupon(code, i)}
                  className="gap-1.5 text-xs"
                  data-ocid={`coupon-copy-${i}`}
                >
                  {copiedIdx === i ? (
                    <Check className="w-3.5 h-3.5 text-green-500" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {copiedIdx === i ? "Copied!" : "Copy"}
                </Button>
              </motion.div>
            ))
          )}
        </CardContent>
      </Card>

      {/* How to earn */}
      <Card className="border-border">
        <CardHeader className="pb-3 pt-5 px-5">
          <CardTitle className="text-base font-display font-semibold">
            💪 How to Earn More
          </CardTitle>
        </CardHeader>
        <CardContent className="px-5 pb-5 space-y-2">
          {earningTips.map((tip) => (
            <div
              key={tip.text}
              className="flex items-center justify-between py-2 border-b border-border last:border-0"
            >
              <div className="flex items-center gap-3">
                <span className="text-lg">{tip.icon}</span>
                <span className="text-sm text-foreground">{tip.text}</span>
              </div>
              <Badge variant="secondary" className="text-xs">
                {tip.points}
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
