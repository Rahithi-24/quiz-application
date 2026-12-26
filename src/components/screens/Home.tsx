import { useMemo, useRef, useState } from "react";
import { motion, type Variants } from "framer-motion";
import { ArrowRight, Award, Sparkles, Trophy, User, Zap } from "lucide-react";
import {
  ARENAS,
  ARENA_ORDER,
  CATEGORY_ORDER,
  DIFFICULTIES,
  DIFFICULTY_ORDER,
  ROUND_SIZE,
  TOTAL_QUESTIONS,
  questionCount,
  type ArenaId,
  type DifficultyId,
} from "../../data/questions";
import { ACHIEVEMENTS, type Profile } from "../../lib/profile";
import { loadDifficulty, loadPlayerName, saveDifficulty } from "../../lib/quiz";
import { play } from "../../lib/sound";
import { ARENA_ICONS, EASE, SoundToggle } from "../ui";

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.08 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 24, filter: "blur(6px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.7, ease: EASE } },
};

const MARQUEE_ITEMS = CATEGORY_ORDER.map((id) => ARENAS[id].name);

interface HomeProps {
  profile: Profile;
  muted: boolean;
  onToggleMute: () => void;
  onStart: (name: string, arena: ArenaId, difficulty: DifficultyId) => void;
  onLeaderboard: () => void;
  onProfile: () => void;
}

export default function Home({
  profile,
  muted,
  onToggleMute,
  onStart,
  onLeaderboard,
  onProfile,
}: HomeProps) {
  const [name, setName] = useState(loadPlayerName);
  const [hadSavedName] = useState(() => loadPlayerName() !== "");
  const [difficulty, setDifficulty] = useState<DifficultyId>(loadDifficulty);
  const [errorNonce, setErrorNonce] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const nameMissing = errorNonce > 0 && !name.trim();
  const unlockedCount = ACHIEVEMENTS.filter((a) => a.id in profile.achievements).length;

  const shake = useMemo(
    () => (errorNonce > 0 ? { x: [0, -10, 10, -7, 7, -4, 0] } : { x: 0 }),
    [errorNonce],
  );

  const pick = (arena: ArenaId) => {
    const trimmed = name.trim();
    if (!trimmed) {
      setErrorNonce((n) => n + 1);
      inputRef.current?.focus();
      inputRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }
    onStart(trimmed, arena, difficulty);
  };

  const chooseDifficulty = (id: DifficultyId) => {
    setDifficulty(id);
    saveDifficulty(id);
    play("click");
  };

  const MixIcon = ARENA_ICONS.mix;
  const mixBest = profile.best.mix;

  return (
    <div className="flex min-h-dvh flex-col">
      {/* Top bar */}
      <header className="flex items-center justify-between gap-3 px-5 py-5 sm:px-8">
        <span className="font-display text-sm font-semibold uppercase tracking-[0.3em] text-white/60">
          QUIZ MASTER <span className="text-fuchsia-300">PRO</span>
        </span>
        <div className="flex items-center gap-2">
          <SoundToggle muted={muted} onToggle={onToggleMute} />
          <button
            type="button"
            onClick={onProfile}
            aria-label={`Profile and badges, ${unlockedCount} of ${ACHIEVEMENTS.length} unlocked`}
            className="inline-flex h-9 items-center gap-2 rounded-full border border-white/15 px-3.5 text-xs font-medium uppercase tracking-[0.2em] text-white/60 transition-all hover:border-fuchsia-300/50 hover:text-fuchsia-200"
          >
            <Award className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Profile</span>
            <span className="tabular-nums tracking-normal text-white/40">
              {unlockedCount}/{ACHIEVEMENTS.length}
            </span>
          </button>
          <button
            type="button"
            onClick={onLeaderboard}
            aria-label="Hall of Fame"
            className="inline-flex h-9 items-center gap-2 rounded-full border border-white/15 px-3.5 text-xs font-medium uppercase tracking-[0.2em] text-white/60 transition-all hover:border-amber-300/40 hover:text-amber-200"
          >
            <Trophy className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Hall of Fame</span>
          </button>
        </div>
      </header>

      {/* Hero */}
      <motion.section
        variants={container}
        initial="hidden"
        animate="show"
        className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center px-5 pb-14 pt-6 text-center sm:pt-10"
      >
        <motion.p
          variants={item}
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-[10px] font-medium uppercase tracking-[0.35em] text-white/50"
        >
          <Sparkles className="h-3 w-3 text-fuchsia-300" />
          The Trivia Arena
        </motion.p>

        <motion.h1
          variants={item}
          className="mt-6 font-display font-semibold leading-[0.9] tracking-tight"
        >
          <span className="block text-[clamp(3rem,10vw,7.5rem)]">QUIZ</span>
          <span className="block text-[clamp(3rem,10vw,7.5rem)] text-outline">MASTER</span>
        </motion.h1>

        <motion.p
          variants={item}
          className="mt-5 max-w-md text-balance text-sm leading-relaxed text-white/50 sm:text-base"
        >
          {ARENA_ORDER.length} arenas, {TOTAL_QUESTIONS} questions, {ROUND_SIZE} per round.
          Answer fast, build streaks and spend your three lifelines wisely.
        </motion.p>

        {/* Name input */}
        <motion.div variants={item} className="mt-9 w-full max-w-sm">
          <motion.div
            animate={shake}
            transition={{ duration: 0.5, ease: "easeInOut" }}
            className={`flex items-center gap-3 rounded-2xl border bg-white/[0.04] px-5 backdrop-blur transition-colors duration-300 ${
              nameMissing
                ? "border-rose-400/50"
                : "border-white/10 focus-within:border-fuchsia-400/60"
            }`}
          >
            <User className="h-4 w-4 shrink-0 text-white/40" />
            <input
              ref={inputRef}
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={15}
              placeholder="Enter your name"
              aria-label="Your name"
              aria-invalid={nameMissing}
              autoComplete="nickname"
              autoFocus={!hadSavedName}
              className="w-full bg-transparent py-4 text-base text-white placeholder:text-white/30 focus:outline-none"
            />
            <span className="shrink-0 text-[10px] tabular-nums uppercase tracking-widest text-white/25">
              {name.length}/15
            </span>
          </motion.div>
          <p
            role="alert"
            className={`mt-2 h-4 text-xs text-rose-300/90 ${nameMissing ? "" : "invisible"}`}
          >
            Add your name to enter the arena
          </p>
        </motion.div>

        {/* Pace */}
        <motion.div variants={item} className="mt-5 w-full max-w-sm">
          <p className="text-[10px] font-medium uppercase tracking-[0.4em] text-white/35">
            Set your pace
          </p>
          <div
            role="radiogroup"
            aria-label="Pace"
            className="mt-3 grid grid-cols-3 gap-1.5 rounded-2xl border border-white/10 bg-white/[0.03] p-1.5"
          >
            {DIFFICULTY_ORDER.map((id) => {
              const d = DIFFICULTIES[id];
              const active = id === difficulty;
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => chooseDifficulty(id)}
                  className={`rounded-xl px-2 py-2.5 transition-all duration-300 ${
                    active
                      ? "bg-white text-ink shadow-lg"
                      : "text-white/55 hover:bg-white/[0.06] hover:text-white"
                  }`}
                >
                  <span className="block font-display text-sm font-semibold">{d.label}</span>
                  <span
                    className={`mt-0.5 block text-[10px] tabular-nums ${
                      active ? "text-ink/60" : "text-white/35"
                    }`}
                  >
                    {d.timeMs / 1000}s · ×{d.multiplier}
                  </span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Arenas */}
        <motion.p
          variants={item}
          className="mt-10 text-[10px] font-medium uppercase tracking-[0.4em] text-white/35"
        >
          Choose your arena
        </motion.p>

        <div className="mt-4 grid w-full grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          {/* Featured: mixed round */}
          <motion.button
            type="button"
            variants={item}
            onClick={() => pick("mix")}
            className={`group relative col-span-full flex items-center gap-4 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-4 text-left backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:bg-white/[0.07] sm:gap-5 sm:p-6 ${ARENAS.mix.hoverBorder}`}
          >
            <div className="pointer-events-none absolute -left-10 -top-20 h-52 w-72 rounded-full bg-fuchsia-500/20 opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100" />
            <div className="pointer-events-none absolute -bottom-24 right-10 h-52 w-72 rounded-full bg-cyan-400/15 opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100" />
            <span
              className={`relative grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${ARENAS.mix.tile} shadow-lg sm:h-14 sm:w-14`}
            >
              <MixIcon className="h-5 w-5 text-ink sm:h-6 sm:w-6" />
            </span>
            <span className="relative min-w-0 flex-1">
              <span className="block font-display text-lg font-semibold text-white sm:text-2xl">
                {ARENAS.mix.name}
              </span>
              <span className="mt-1 block text-xs leading-relaxed text-white/50 sm:text-sm">
                {ARENAS.mix.tagline}
              </span>
              <span className="mt-2 block text-[10px] font-medium uppercase tracking-[0.25em] text-white/35">
                {mixBest !== undefined
                  ? `Your best ${mixBest.toLocaleString()}`
                  : `${questionCount("mix")} questions`}
              </span>
            </span>
            <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/15 text-white/50 transition-all duration-300 group-hover:border-white/50 group-hover:text-white">
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </span>
          </motion.button>

          {CATEGORY_ORDER.map((id) => {
            const arena = ARENAS[id];
            const Icon = ARENA_ICONS[id];
            const best = profile.best[id];
            return (
              <motion.button
                type="button"
                key={id}
                variants={item}
                onClick={() => pick(id)}
                className={`group relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-4 text-left backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:bg-white/[0.07] sm:p-6 ${arena.hoverBorder}`}
              >
                <div
                  className={`pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full ${arena.glow} opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100`}
                />
                <span
                  className={`relative mb-4 grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br ${arena.tile} shadow-lg sm:mb-5 sm:h-12 sm:w-12`}
                >
                  <Icon className="h-5 w-5 text-white" />
                </span>
                <span className="relative block font-display text-[15px] font-semibold leading-tight text-white sm:text-xl">
                  {arena.name}
                </span>
                <span className="relative mt-2 hidden text-sm leading-relaxed text-white/50 sm:block">
                  {arena.tagline}
                </span>
                <span className="relative mt-auto flex items-center justify-between gap-2 pt-4 sm:pt-6">
                  <span className="whitespace-nowrap text-[10px] font-medium uppercase tracking-[0.08em] text-white/35 sm:tracking-[0.2em]">
                    {best !== undefined
                      ? `Best ${best.toLocaleString()}`
                      : `${questionCount(id)} questions`}
                  </span>
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/15 text-white/50 transition-all duration-300 group-hover:border-white/50 group-hover:text-white sm:h-9 sm:w-9">
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                  </span>
                </span>
              </motion.button>
            );
          })}
        </div>

        <motion.p
          variants={item}
          className="mt-8 inline-flex max-w-2xl items-start gap-2 text-left text-[11px] leading-relaxed text-white/35 sm:items-center sm:text-center"
        >
          <Zap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300/70 sm:mt-0" />
          100 pts per correct answer · up to +120 for speed · +25 per streak link · all
          multiplied by your pace
        </motion.p>
      </motion.section>

      {/* Marquee */}
      <footer
        className="relative overflow-hidden border-t border-white/10 bg-white/[0.02] py-4"
        aria-hidden
      >
        <div className="flex w-max animate-marquee items-center">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map(
            (label, i) => (
              <span
                key={i}
                className="flex items-center gap-10 pr-10 text-[11px] font-medium uppercase tracking-[0.35em] text-white/30"
              >
                {label}
                <span className="h-1 w-1 rounded-full bg-fuchsia-400/50" />
              </span>
            ),
          )}
        </div>
      </footer>
    </div>
  );
}
