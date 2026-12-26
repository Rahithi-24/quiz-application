import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Clock3,
  Flame,
  Percent,
  SkipForward,
  Timer,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  ARENAS,
  buildRound,
  DIFFICULTIES,
  EXTRA_TIME_MS,
  shuffle,
  type ArenaId,
  type DifficultyId,
} from "../../data/questions";
import { gainedPoints, type AnswerRecord, type GameResult } from "../../lib/quiz";
import { play } from "../../lib/sound";
import { EASE, SoundToggle } from "../ui";

const LETTERS = ["A", "B", "C", "D"];

/** Time for a new question to animate in before the clock starts and answers are accepted. */
const GRACE_MS = 450;

const pad = (n: number) => String(n).padStart(2, "0");

function timerGradient(frac: number): string {
  if (frac <= 0.34) return "linear-gradient(90deg,#fb7185,#f43f5e)";
  if (frac <= 0.56) return "linear-gradient(90deg,#fbbf24,#fb923c)";
  return "linear-gradient(90deg,#34d399,#22d3ee)";
}

type LifelineId = "fifty" | "time" | "skip";

const LIFELINES: { id: LifelineId; label: string; hint: string; icon: LucideIcon }[] = [
  { id: "fifty", label: "50:50", hint: "Remove two wrong answers", icon: Percent },
  { id: "time", label: `+${EXTRA_TIME_MS / 1000}s`, hint: "Add extra time to the clock", icon: Timer },
  { id: "skip", label: "Skip", hint: "Swap this question for a new one", icon: SkipForward },
];

interface QuizProps {
  arena: ArenaId;
  difficulty: DifficultyId;
  muted: boolean;
  onToggleMute: () => void;
  onFinish: (result: GameResult) => void;
  onQuit: () => void;
}

export default function Quiz({
  arena,
  difficulty,
  muted,
  onToggleMute,
  onFinish,
  onQuit,
}: QuizProps) {
  const meta = ARENAS[arena];
  const pace = DIFFICULTIES[difficulty];
  const timeMs = pace.timeMs;
  const tickFrom = difficulty === "hard" ? 3 : 5;

  const [round, setRound] = useState(() => buildRound(arena));
  const [index, setIndex] = useState(0);
  /** Bumps every time a new question is put on screen (next question or skip). */
  const [qKey, setQKey] = useState(0);
  const [remaining, setRemaining] = useState(timeMs);
  const [reveal, setReveal] = useState<{ selected: number | null } | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [history, setHistory] = useState<boolean[]>([]);
  const [gained, setGained] = useState<{ amount: number; key: number } | null>(null);
  const [hidden, setHidden] = useState<number[]>([]);
  const [available, setAvailable] = useState<Record<LifelineId, boolean>>({
    fifty: true,
    time: true,
    skip: true,
  });
  const [quitArmed, setQuitArmed] = useState(false);

  const startAtRef = useRef(0);
  const endAtRef = useRef(0);
  /** True once the current question has been answered or timed out. */
  const lockedRef = useRef(false);
  const finishedRef = useRef(false);
  const answersRef = useRef<AnswerRecord[]>([]);
  const totalsRef = useRef({ score: 0, correct: 0, bestStreak: 0, lifelinesUsed: 0 });
  const nextBtnRef = useRef<HTMLButtonElement>(null);

  const questions = round.questions;
  const total = questions.length;
  const q = questions[index];
  const revealed = reveal !== null;
  const frac = Math.min(1, Math.max(0, remaining / timeMs));
  const danger = frac <= 0.34;
  const secondsLeft = Math.ceil(Math.max(0, remaining) / 1000);
  const isLast = index + 1 === total;
  const timedOut = revealed && reveal.selected === null;

  function finalize(selected: number | null) {
    if (lockedRef.current) return;
    lockedRef.current = true;

    const now = performance.now();
    const elapsed = Math.max(0, now - startAtRef.current);
    const left = selected === null ? 0 : Math.max(0, endAtRef.current - now);
    const isCorrect = selected !== null && selected === q.answer;
    const streakAfter = isCorrect ? streak + 1 : 0;
    const points = isCorrect ? gainedPoints(left / timeMs, streakAfter, pace.multiplier) : 0;

    answersRef.current.push({
      q: q.q,
      options: [...q.options],
      answer: q.answer,
      selected,
      ms: elapsed,
      points,
      category: q.category,
    });
    totalsRef.current.score += points;
    totalsRef.current.correct += isCorrect ? 1 : 0;
    totalsRef.current.bestStreak = Math.max(totalsRef.current.bestStreak, streakAfter);

    if (isCorrect) {
      setScore((s) => s + points);
      setGained({ amount: points, key: Date.now() });
    }
    play(isCorrect ? "correct" : selected === null ? "timeout" : "wrong");

    setStreak(streakAfter);
    setHistory((h) => [...h, isCorrect]);
    setReveal({ selected });
  }

  // The countdown interval always calls the latest `finalize`.
  const finalizeRef = useRef(finalize);
  finalizeRef.current = finalize;

  // Countdown — (re)starts whenever a new question appears, stops once it is revealed.
  useEffect(() => {
    if (revealed) return;
    const begin = performance.now() + GRACE_MS;
    startAtRef.current = begin;
    endAtRef.current = begin + timeMs;
    lockedRef.current = false;
    setRemaining(timeMs);

    const iv = window.setInterval(() => {
      const now = performance.now();
      if (now < startAtRef.current) return; // question still animating in
      const left = endAtRef.current - now;
      if (left <= 0) {
        window.clearInterval(iv);
        setRemaining(0);
        finalizeRef.current(null);
      } else {
        setRemaining(left);
      }
    }, 100);
    return () => window.clearInterval(iv);
  }, [qKey, revealed, timeMs]);

  // Ticking for the final seconds.
  useEffect(() => {
    if (!revealed && secondsLeft > 0 && secondsLeft <= tickFrom) play("tick");
  }, [secondsLeft, revealed, tickFrom]);

  // Once the answer is revealed, hand focus to the Next button so Enter/Space advances.
  useEffect(() => {
    if (!revealed) return;
    const btn = nextBtnRef.current;
    if (!btn) return;
    btn.focus({ preventScroll: true });
    btn.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [revealed, qKey]);

  // Disarm the quit confirmation after a moment.
  useEffect(() => {
    if (!quitArmed) return;
    const t = window.setTimeout(() => setQuitArmed(false), 2600);
    return () => window.clearTimeout(t);
  }, [quitArmed]);

  /** False while the question is still animating in. */
  const isLive = () => performance.now() >= startAtRef.current;

  function handleSelect(i: number) {
    if (revealed || hidden.includes(i) || !isLive()) return;
    finalize(i);
  }

  function next() {
    if (!revealed || finishedRef.current) return;
    if (isLast) {
      finishedRef.current = true;
      const answers = answersRef.current;
      const avgMs = answers.length
        ? answers.reduce((sum, a) => sum + a.ms, 0) / answers.length
        : 0;
      play("finish");
      onFinish({
        arena,
        difficulty,
        total,
        avgMs,
        answers,
        score: totalsRef.current.score,
        correct: totalsRef.current.correct,
        bestStreak: totalsRef.current.bestStreak,
        lifelinesUsed: totalsRef.current.lifelinesUsed,
      });
      return;
    }
    play("click");
    setIndex((i) => i + 1);
    setQKey((k) => k + 1);
    setReveal(null);
    setHidden([]);
    setRemaining(timeMs);
  }

  function applyLifeline(id: LifelineId) {
    if (revealed || lockedRef.current || !available[id] || !isLive()) return;
    setAvailable((a) => ({ ...a, [id]: false }));
    totalsRef.current.lifelinesUsed += 1;
    play("lifeline");

    if (id === "fifty") {
      const wrong = [0, 1, 2, 3].filter((i) => i !== q.answer);
      setHidden(shuffle(wrong).slice(0, 2));
    } else if (id === "time") {
      endAtRef.current += EXTRA_TIME_MS;
      setRemaining(Math.max(0, endAtRef.current - performance.now()));
    } else {
      setRound((r) => ({
        ...r,
        questions: r.questions.map((item, i) => (i === index ? r.reserve : item)),
      }));
      setHidden([]);
      setRemaining(timeMs);
      setQKey((k) => k + 1);
    }
  }

  // Keyboard: 1–4 / A–D to answer, Enter or Space to continue.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "Enter" || e.key === " ") {
        // A focused button already handles Enter/Space as a click.
        const onButton = e.target instanceof HTMLElement && e.target.closest("button") !== null;
        if (!onButton && revealed) {
          e.preventDefault();
          next();
        }
        return;
      }
      if (e.key.length !== 1) return;
      const key = e.key.toLowerCase();
      const i = "1234".indexOf(key) >= 0 ? "1234".indexOf(key) : "abcd".indexOf(key);
      if (i >= 0) handleSelect(i);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className="relative flex min-h-dvh flex-col">
      {/* Arena ambience */}
      <div
        className={`pointer-events-none absolute left-1/2 top-0 h-72 w-[42rem] max-w-full -translate-x-1/2 rounded-full ${meta.glow} blur-[130px]`}
      />

      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE }}
        className="relative z-10 mx-auto w-full max-w-4xl px-5 pt-4 sm:pt-5"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span
              className={`truncate rounded-full border px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.25em] ${meta.chip}`}
            >
              {meta.name}
            </span>
            <span className="rounded-full border border-white/10 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-white/45">
              {pace.label} ×{pace.multiplier}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <SoundToggle muted={muted} onToggle={onToggleMute} />
            <button
              type="button"
              onClick={() => (quitArmed ? onQuit() : setQuitArmed(true))}
              aria-label={quitArmed ? "Confirm leaving the quiz" : "Leave quiz"}
              className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-full border text-xs font-semibold transition-all ${
                quitArmed
                  ? "border-rose-400/50 bg-rose-400/10 px-3.5 text-rose-300"
                  : "w-9 border-white/10 text-white/40 hover:border-white/40 hover:text-white"
              }`}
            >
              <X className="h-4 w-4" />
              {quitArmed && "Quit?"}
            </button>
          </div>
        </div>

        <div className="mt-4 flex items-end justify-between gap-4">
          <span className="font-display text-sm font-medium tracking-[0.3em] text-white/50">
            {pad(index + 1)}
            <span className="text-white/25"> / {pad(total)}</span>
          </span>

          <div className="flex items-center gap-5">
            <motion.span
              key={streak >= 2 ? `hot-${streak}` : "cold"}
              initial={{ scale: 0.7 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 500, damping: 18 }}
              aria-label={`Streak ${streak}`}
              className={`flex items-center gap-1.5 text-sm font-semibold ${
                streak >= 2 ? "text-amber-300" : "text-white/30"
              }`}
            >
              <Flame className="h-4 w-4" />
              <span className="tabular-nums">{streak}</span>
            </motion.span>

            <div className="relative text-right">
              <span className="block text-[9px] uppercase tracking-[0.3em] text-white/35">
                Score
              </span>
              <span className="font-display text-lg font-semibold tabular-nums leading-tight">
                {score.toLocaleString()}
              </span>
              <AnimatePresence>
                {gained && (
                  <motion.span
                    key={gained.key}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: [0, 1, 1, 0], y: [6, 0, 0, -8] }}
                    transition={{ duration: 1.8, times: [0, 0.12, 0.7, 1] }}
                    className="absolute -bottom-4 right-0 text-xs font-semibold text-emerald-300"
                  >
                    +{gained.amount}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Round history segments */}
        <div className="mt-4 flex gap-1.5" aria-hidden>
          {questions.map((_, i) => {
            let cls = "bg-white/10";
            if (i < history.length) {
              cls = history[i] ? "bg-emerald-400/80" : "bg-rose-400/60";
            } else if (i === index) {
              cls = "bg-white/60";
            }
            return (
              <span
                key={i}
                className={`h-1 flex-1 rounded-full transition-colors duration-500 ${cls}`}
              />
            );
          })}
        </div>

        {/* Timer */}
        <div className="mt-4 flex items-center gap-3">
          <Clock3
            className={`h-4 w-4 shrink-0 transition-colors ${
              danger && !revealed ? "text-rose-300" : "text-white/40"
            }`}
          />
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full"
              style={{
                width: `${frac * 100}%`,
                background: timerGradient(frac),
                transition: "width 100ms linear, background 500ms",
              }}
            />
          </div>
          <span
            className={`w-9 text-right font-display text-sm font-semibold tabular-nums transition-colors ${
              danger && !revealed ? "text-rose-300" : "text-white/50"
            }`}
          >
            {secondsLeft}s
          </span>
        </div>
      </motion.header>

      {/* Question + options */}
      <main className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-5 pb-6 pt-5">
        {/* Lifelines */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <span className="text-[10px] font-medium uppercase tracking-[0.35em] text-white/30">
            Lifelines
          </span>
          <div className="flex items-center gap-2">
            {LIFELINES.map((l) => {
              const used = !available[l.id];
              return (
                <button
                  key={l.id}
                  type="button"
                  disabled={used || revealed}
                  onClick={() => applyLifeline(l.id)}
                  title={used ? `${l.hint} (used)` : l.hint}
                  aria-label={`${l.label} lifeline: ${l.hint}${used ? " (used)" : ""}`}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold tabular-nums transition-all duration-300 ${
                    used
                      ? "border-white/5 text-white/20 line-through"
                      : revealed
                        ? "border-white/10 text-white/30"
                        : "border-white/15 text-white/70 hover:border-white/50 hover:bg-white/[0.06] hover:text-white"
                  }`}
                >
                  <l.icon className="h-3.5 w-3.5" />
                  {l.label}
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={qKey}
            initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -26, filter: "blur(8px)" }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            <div className="flex flex-wrap items-center gap-3">
              <p className={`text-[10px] font-medium uppercase tracking-[0.4em] ${meta.textAccent}`}>
                Question {pad(index + 1)}
              </p>
              {arena === "mix" && (
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[9px] font-medium uppercase tracking-[0.2em] ${ARENAS[q.category].chip}`}
                >
                  {ARENAS[q.category].name}
                </span>
              )}
            </div>
            <h2 className="mt-3 text-balance font-display text-2xl font-semibold leading-[1.15] text-white sm:text-3xl md:text-4xl">
              {q.q}
            </h2>

            <div className="mt-6 grid gap-2.5 sm:gap-3">
              {q.options.map((option, i) => (
                <OptionButton
                  key={i}
                  index={i}
                  label={option}
                  answer={q.answer}
                  reveal={reveal}
                  removed={hidden.includes(i)}
                  onSelect={handleSelect}
                />
              ))}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Next / results CTA */}
        <div className="mt-6 flex h-12 items-center justify-between gap-4">
          <AnimatePresence>
            {revealed && (
              <motion.button
                ref={nextBtnRef}
                type="button"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: EASE }}
                onClick={next}
                className="group inline-flex items-center gap-3 rounded-full bg-white px-7 py-3 text-sm font-semibold text-ink outline-none transition-transform duration-300 hover:scale-[1.04] focus-visible:ring-2 focus-visible:ring-fuchsia-400 focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
              >
                {isLast ? "See my results" : "Next question"}
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                <span className="hidden text-[10px] font-medium uppercase tracking-widest text-ink/40 sm:inline">
                  Enter ↵
                </span>
              </motion.button>
            )}
          </AnimatePresence>
          {!revealed && (
            <p className="hidden text-[10px] uppercase tracking-[0.3em] text-white/25 sm:block">
              Press 1–4 or A–D to answer
            </p>
          )}
          {timedOut && (
            <p className="ml-auto text-[10px] font-medium uppercase tracking-[0.3em] text-rose-300/80">
              Time expired
            </p>
          )}
        </div>
      </main>
    </div>
  );
}

/* ---------- Option button ---------- */

type OptionState = "idle" | "removed" | "correct" | "wrong" | "dim";

const STATE_CLASS: Record<OptionState, string> = {
  idle: "border-white/10 bg-white/[0.04] text-white hover:border-white/40 hover:bg-white/[0.08]",
  removed: "border-white/5 bg-transparent text-white/20",
  correct:
    "border-emerald-400/70 bg-emerald-400/10 text-emerald-50 shadow-[0_0_44px_rgba(52,211,153,0.16)]",
  wrong: "border-rose-400/70 bg-rose-400/10 text-rose-50",
  dim: "border-white/5 bg-white/[0.02] text-white/30",
};

const LETTER_CLASS: Record<OptionState, string> = {
  idle: "border-white/15 bg-white/5 text-white/50",
  removed: "border-white/5 text-white/15",
  correct: "border-emerald-300/40 bg-emerald-400/20 text-emerald-200",
  wrong: "border-rose-300/40 bg-rose-400/20 text-rose-200",
  dim: "border-white/10 text-white/25",
};

function OptionButton({
  index,
  label,
  answer,
  reveal,
  removed,
  onSelect,
}: {
  index: number;
  label: string;
  answer: number;
  reveal: { selected: number | null } | null;
  removed: boolean;
  onSelect: (i: number) => void;
}) {
  const state: OptionState = !reveal
    ? removed
      ? "removed"
      : "idle"
    : index === answer
      ? "correct"
      : index === reveal.selected
        ? "wrong"
        : "dim";

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 16 }}
      animate={{
        opacity: 1,
        y: 0,
        x: state === "wrong" ? [0, -8, 8, -5, 5, 0] : 0,
        scale: state === "correct" ? [1, 1.02, 1] : 1,
      }}
      transition={{
        duration: 0.45,
        delay: state === "idle" || state === "removed" ? 0.08 + index * 0.05 : 0,
        ease: EASE,
        x: { duration: 0.45 },
        scale: { duration: 0.4 },
      }}
      whileTap={state === "idle" ? { scale: 0.98 } : undefined}
      disabled={state !== "idle"}
      onClick={() => onSelect(index)}
      className={`flex w-full items-center gap-4 rounded-2xl border px-4 py-3 text-left backdrop-blur-sm transition-colors duration-300 sm:px-5 sm:py-3.5 ${STATE_CLASS[state]}`}
    >
      <span
        className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl border text-xs font-semibold transition-colors duration-300 ${LETTER_CLASS[state]}`}
      >
        {LETTERS[index]}
      </span>
      <span
        className={`flex-1 text-sm font-medium sm:text-base ${state === "removed" ? "line-through" : ""}`}
      >
        {label}
      </span>
      {state === "correct" && <Check className="h-5 w-5 shrink-0 text-emerald-300" />}
      {state === "wrong" && <X className="h-5 w-5 shrink-0 text-rose-300" />}
    </motion.button>
  );
}
