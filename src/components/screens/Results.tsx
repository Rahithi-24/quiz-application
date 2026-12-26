import { useEffect, useMemo, useState } from "react";
import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type Variants,
} from "framer-motion";
import {
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Flame,
  LayoutGrid,
  RotateCcw,
  Share2,
  Sparkles,
  Target,
  Trophy,
  X,
  Zap,
} from "lucide-react";
import { ARENAS, DIFFICULTIES } from "../../data/questions";
import type { Achievement } from "../../lib/profile";
import { buildShareText, copyText, type GameResult } from "../../lib/quiz";
import { EASE } from "../ui";

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.15 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 26, filter: "blur(6px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.8, ease: EASE } },
};

function verdictFor(accuracyPct: number): { title: string; sub: string } {
  if (accuracyPct === 100)
    return { title: "Flawless Victory", sub: "Not a single miss. The arena bows to you." };
  if (accuracyPct >= 80)
    return { title: "Certified Genius", sub: "Outstanding — just a slip or two from perfect." };
  if (accuracyPct >= 60)
    return { title: "Sharp Mind", sub: "A strong run with room to climb higher." };
  if (accuracyPct >= 40)
    return { title: "Solid Effort", sub: "Good instincts — keep sharpening them." };
  return { title: "Warming Up", sub: "Every master was once a beginner. Go again." };
}

const CONFETTI_COLORS = ["#f0abfc", "#a78bfa", "#22d3ee", "#fde047", "#34d399", "#fb7185"];

function Confetti() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 44 }, (_, i) => {
        const angle = Math.random() * Math.PI * 2;
        const distance = 150 + Math.random() * 320;
        return {
          id: i,
          x: Math.cos(angle) * distance,
          y: Math.sin(angle) * distance * 0.5,
          fall: 240 + Math.random() * 240,
          rotate: (Math.random() - 0.5) * 720,
          color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
          w: 5 + Math.random() * 6,
          h: 8 + Math.random() * 8,
          delay: 0.3 + Math.random() * 0.3,
          duration: 2.1 + Math.random() * 0.9,
          round: Math.random() > 0.6,
        };
      }),
    [],
  );

  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden>
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          className="absolute left-1/2 top-[220px]"
          style={{
            width: p.w,
            height: p.h,
            background: p.color,
            borderRadius: p.round ? 999 : 2,
          }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
          animate={{
            x: p.x,
            y: [0, p.y, p.y + p.fall],
            opacity: [1, 1, 0],
            rotate: p.rotate,
          }}
          transition={{ duration: p.duration, delay: p.delay, ease: [0.15, 0.6, 0.45, 1] }}
        />
      ))}
    </div>
  );
}

type ShareState = "idle" | "copied" | "failed";

interface ResultsProps {
  result: GameResult;
  playerName: string;
  unlocked: Achievement[];
  personalBest: boolean;
  /** Whether the score was actually stored in the Hall of Fame. */
  saved: boolean;
  onPlayAgain: () => void;
  onHome: () => void;
  onLeaderboard: () => void;
}

export default function Results({
  result,
  playerName,
  unlocked,
  personalBest,
  saved,
  onPlayAgain,
  onHome,
  onLeaderboard,
}: ResultsProps) {
  const meta = ARENAS[result.arena];
  const pace = DIFFICULTIES[result.difficulty];
  const accuracy = result.total > 0 ? result.correct / result.total : 0;
  const accuracyPct = Math.round(accuracy * 100);
  const verdict = verdictFor(accuracyPct);
  const reduceMotion = useReducedMotion();

  const [reviewOpen, setReviewOpen] = useState(false);
  const [shareState, setShareState] = useState<ShareState>("idle");

  // Count-up score
  const scoreMv = useMotionValue(reduceMotion ? result.score : 0);
  const scoreDisplay = useTransform(scoreMv, (v) => Math.round(v).toLocaleString());
  useEffect(() => {
    if (reduceMotion) {
      scoreMv.set(result.score);
      return;
    }
    const controls = animate(scoreMv, result.score, {
      duration: 1.6,
      delay: 0.5,
      ease: EASE,
    });
    return () => controls.stop();
  }, [result.score, scoreMv, reduceMotion]);

  useEffect(() => {
    if (shareState === "idle") return;
    const t = window.setTimeout(() => setShareState("idle"), 2400);
    return () => window.clearTimeout(t);
  }, [shareState]);

  const share = async () => {
    const ok = await copyText(buildShareText(playerName, result));
    setShareState(ok ? "copied" : "failed");
  };

  const stats = [
    {
      icon: Target,
      iconColor: "text-emerald-300",
      label: "Correct answers",
      value: `${result.correct}/${result.total}`,
    },
    {
      icon: Flame,
      iconColor: "text-amber-300",
      label: "Best streak",
      value: `×${result.bestStreak}`,
    },
    {
      icon: Zap,
      iconColor: "text-cyan-300",
      label: "Avg. time per question",
      value: `${(result.avgMs / 1000).toFixed(1)}s`,
    },
  ];

  const secondary =
    "inline-flex items-center justify-center gap-2.5 rounded-full border border-white/15 px-5 py-4 text-sm font-semibold text-white/70 transition-all duration-300";

  return (
    <div className="relative flex min-h-dvh justify-center px-5 py-14">
      {accuracy >= 0.6 && !reduceMotion && <Confetti />}

      <motion.section
        variants={container}
        initial="hidden"
        animate="show"
        className="relative z-10 mx-auto my-auto flex w-full max-w-2xl flex-col items-center text-center"
      >
        <motion.p
          variants={item}
          className={`rounded-full border px-4 py-2 text-[10px] font-medium uppercase tracking-[0.3em] ${meta.chip}`}
        >
          {meta.name} · {pace.label} · {playerName}
        </motion.p>

        <motion.h1
          variants={item}
          className="mt-6 font-display text-5xl font-semibold leading-[0.95] tracking-tight text-white md:text-6xl"
        >
          {verdict.title}
        </motion.h1>

        <motion.p variants={item} className="mt-3 text-sm text-white/50 sm:text-base">
          {verdict.sub}
        </motion.p>

        {/* Score */}
        <motion.div variants={item} className="mt-8">
          <p className="text-[10px] font-medium uppercase tracking-[0.4em] text-white/40">
            Final score
          </p>
          <p className="mt-1 bg-gradient-to-r from-fuchsia-300 via-violet-300 to-cyan-300 bg-clip-text font-display text-7xl font-semibold tabular-nums text-transparent md:text-8xl">
            <motion.span>{scoreDisplay}</motion.span>
          </p>
          {personalBest && (
            <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-300/10 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.25em] text-amber-200">
              <Sparkles className="h-3 w-3" />
              New personal best
            </p>
          )}
        </motion.div>

        {/* Card: ring + stats */}
        <motion.div
          variants={item}
          className="mt-9 grid w-full items-center gap-8 rounded-[2rem] border border-white/10 bg-white/[0.04] p-7 backdrop-blur-md sm:p-8 md:grid-cols-[auto_1fr] md:gap-10"
        >
          <div className="relative mx-auto">
            <svg viewBox="0 0 164 164" className="h-40 w-40 -rotate-90" aria-hidden>
              <defs>
                <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#e879f9" />
                  <stop offset="100%" stopColor="#22d3ee" />
                </linearGradient>
              </defs>
              <circle cx="82" cy="82" r="68" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="10" />
              {accuracy > 0 && (
                <motion.circle
                  cx="82"
                  cy="82"
                  r="68"
                  fill="none"
                  stroke="url(#ringGrad)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: accuracy }}
                  transition={{ duration: 1.7, ease: EASE, delay: 0.7 }}
                />
              )}
            </svg>
            <div className="absolute inset-0 grid place-items-center">
              <div>
                <p className="font-display text-3xl font-semibold tabular-nums text-white">
                  {accuracyPct}%
                </p>
                <p className="mt-0.5 text-[9px] uppercase tracking-[0.3em] text-white/40">
                  Accuracy
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-1">
            {stats.map((s) => (
              <div
                key={s.label}
                className="flex items-center justify-between gap-4 border-b border-white/5 py-3.5 last:border-none"
              >
                <span className="flex items-center gap-3 text-left text-sm text-white/55">
                  <s.icon className={`h-4 w-4 shrink-0 ${s.iconColor}`} />
                  {s.label}
                </span>
                <span className="font-display text-lg font-semibold tabular-nums text-white">
                  {s.value}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Newly unlocked badges */}
        {unlocked.length > 0 && (
          <motion.div variants={item} className="mt-5 w-full text-left">
            <p className="text-center text-[10px] font-medium uppercase tracking-[0.4em] text-amber-200/70">
              {unlocked.length === 1 ? "Badge unlocked" : `${unlocked.length} badges unlocked`}
            </p>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {unlocked.map((badge) => (
                <div
                  key={badge.id}
                  className="flex items-center gap-3.5 rounded-2xl border border-amber-300/25 bg-amber-300/[0.07] px-4 py-3.5"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-amber-300 to-orange-500 shadow-lg shadow-amber-500/20">
                    <badge.icon className="h-5 w-5 text-ink" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-display text-sm font-semibold text-white">
                      {badge.title}
                    </span>
                    <span className="block text-xs leading-snug text-white/50">{badge.desc}</span>
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Answer review */}
        <motion.div
          variants={item}
          className="mt-5 w-full overflow-hidden rounded-[1.5rem] border border-white/10 bg-white/[0.03] text-left"
        >
          <button
            type="button"
            onClick={() => setReviewOpen((o) => !o)}
            aria-expanded={reviewOpen}
            className="flex w-full items-center justify-between gap-4 px-5 py-4 text-sm font-semibold text-white/75 transition-colors hover:text-white"
          >
            <span className="flex items-center gap-3">
              Review your answers
              <span className="flex gap-1" aria-hidden>
                {result.answers.map((a, i) => (
                  <span
                    key={i}
                    className={`h-1.5 w-1.5 rounded-full ${
                      a.selected === a.answer ? "bg-emerald-400/80" : "bg-rose-400/70"
                    }`}
                  />
                ))}
              </span>
            </span>
            <ChevronDown
              className={`h-4 w-4 shrink-0 transition-transform duration-300 ${
                reviewOpen ? "rotate-180" : ""
              }`}
            />
          </button>
          <AnimatePresence initial={false}>
            {reviewOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.4, ease: EASE }}
                className="overflow-hidden"
              >
                <ol className="divide-y divide-white/5 border-t border-white/5">
                  {result.answers.map((a, i) => {
                    const correct = a.selected === a.answer;
                    return (
                      <li key={i} className="flex gap-3.5 px-5 py-4">
                        <span
                          className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full ${
                            correct
                              ? "bg-emerald-400/15 text-emerald-300"
                              : "bg-rose-400/15 text-rose-300"
                          }`}
                        >
                          {correct ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : a.selected === null ? (
                            <Clock3 className="h-3.5 w-3.5" />
                          ) : (
                            <X className="h-3.5 w-3.5" />
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium leading-snug text-white/90">
                            <span className="mr-1.5 tabular-nums text-white/30">{i + 1}.</span>
                            {a.q}
                          </p>
                          {correct ? (
                            <p className="mt-1.5 text-xs text-emerald-300/90">
                              {a.options[a.answer]}
                            </p>
                          ) : (
                            <p className="mt-1.5 text-xs leading-relaxed text-white/45">
                              <span className="text-rose-300/90">
                                {a.selected === null
                                  ? "Ran out of time"
                                  : `You said ${a.options[a.selected]}`}
                              </span>
                              {" · "}
                              <span className="text-emerald-300/90">
                                Answer: {a.options[a.answer]}
                              </span>
                            </p>
                          )}
                        </div>
                        <div className="shrink-0 text-right">
                          <p
                            className={`font-display text-sm font-semibold tabular-nums ${
                              correct ? "text-white" : "text-white/25"
                            }`}
                          >
                            +{a.points}
                          </p>
                          <p className="text-[10px] tabular-nums text-white/30">
                            {(a.ms / 1000).toFixed(1)}s
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {saved && (
          <motion.p
            variants={item}
            className="mt-5 inline-flex items-center gap-2 text-xs text-white/40"
          >
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300/80" />
            Result saved to the Hall of Fame
          </motion.p>
        )}

        {/* Actions */}
        <motion.div variants={item} className="mt-7 grid w-full grid-cols-2 gap-3 sm:grid-cols-4">
          <button
            type="button"
            onClick={onPlayAgain}
            className={`col-span-2 inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r ${meta.tile} px-5 py-4 text-sm font-semibold ${
              result.arena === "mix" ? "text-ink" : "text-white"
            } shadow-lg transition-transform duration-300 hover:scale-[1.03] sm:col-span-1`}
          >
            <RotateCcw className="h-4 w-4" />
            Play again
          </button>
          <button
            type="button"
            onClick={share}
            className={`${secondary} ${
              shareState === "copied"
                ? "border-emerald-300/40 text-emerald-200"
                : shareState === "failed"
                  ? "border-rose-300/40 text-rose-200"
                  : "hover:border-cyan-300/40 hover:text-cyan-200"
            }`}
          >
            {shareState === "copied" ? (
              <Check className="h-4 w-4" />
            ) : (
              <Share2 className="h-4 w-4" />
            )}
            <span aria-live="polite">
              {shareState === "copied"
                ? "Copied"
                : shareState === "failed"
                  ? "Copy failed"
                  : "Share"}
            </span>
          </button>
          <button
            type="button"
            onClick={onLeaderboard}
            className={`${secondary} hover:border-amber-300/40 hover:text-amber-200`}
          >
            <Trophy className="h-4 w-4" />
            Scores
          </button>
          <button
            type="button"
            onClick={onHome}
            className={`${secondary} col-span-2 hover:border-white/50 hover:text-white sm:col-span-1`}
          >
            <LayoutGrid className="h-4 w-4" />
            Arenas
          </button>
        </motion.div>
      </motion.section>
    </div>
  );
}
