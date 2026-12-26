import { useEffect, useState } from "react";
import { motion, type Variants } from "framer-motion";
import { ArrowLeft, ArrowRight, Award, Lock, RotateCcw } from "lucide-react";
import { ARENAS, ARENA_ORDER } from "../../data/questions";
import { ACHIEVEMENTS, type Profile } from "../../lib/profile";
import { ARENA_ICONS, EASE } from "../ui";

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
};

interface ProfileProps {
  profile: Profile;
  playerName: string;
  onHome: () => void;
  onReset: () => void;
}

export default function ProfileScreen({ profile, playerName, onHome, onReset }: ProfileProps) {
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const t = window.setTimeout(() => setArmed(false), 2600);
    return () => window.clearTimeout(t);
  }, [armed]);

  const hasPlayed = profile.games > 0;
  const accuracy =
    profile.totalAnswered > 0
      ? Math.round((profile.totalCorrect / profile.totalAnswered) * 100)
      : null;
  const unlockedCount = ACHIEVEMENTS.filter((a) => a.id in profile.achievements).length;
  const topBest = Math.max(1, ...ARENA_ORDER.map((id) => profile.best[id] ?? 0));

  const stats = [
    { label: "Rounds played", value: profile.games.toLocaleString() },
    { label: "Best score", value: hasPlayed ? profile.bestScore.toLocaleString() : "—" },
    { label: "Accuracy", value: accuracy !== null ? `${accuracy}%` : "—" },
    { label: "Best streak", value: hasPlayed ? `×${profile.bestStreak}` : "—" },
  ];

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col px-5 py-8 sm:py-12">
      <motion.div variants={container} initial="hidden" animate="show">
        {/* Header */}
        <motion.div variants={rise} className="flex items-end justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-fuchsia-500 to-violet-600 shadow-lg shadow-fuchsia-500/20 sm:h-14 sm:w-14">
              <Award className="h-6 w-6 text-white" />
            </span>
            <div className="min-w-0">
              <h1 className="truncate font-display text-3xl font-semibold tracking-tight text-white sm:text-5xl">
                {playerName || "Your profile"}
              </h1>
              <p className="mt-1.5 text-sm text-white/45">
                Progress and badges saved on this device.
              </p>
            </div>
          </div>

        </motion.div>

        {/* Stats */}
        <motion.dl variants={rise} className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-4"
            >
              <dt className="text-[10px] font-medium uppercase tracking-[0.25em] text-white/35">
                {s.label}
              </dt>
              <dd className="mt-2 font-display text-2xl font-semibold tabular-nums text-white">
                {s.value}
              </dd>
            </div>
          ))}
        </motion.dl>

        {!hasPlayed && (
          <motion.div
            variants={rise}
            className="mt-4 flex flex-col items-start gap-4 rounded-2xl border border-dashed border-white/15 px-5 py-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <p className="text-sm text-white/50">
              Nothing here yet — finish a round and your stats and first badge will appear.
            </p>
            <button
              type="button"
              onClick={onHome}
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-ink transition-transform duration-300 hover:scale-[1.04]"
            >
              Play a round
              <ArrowRight className="h-4 w-4" />
            </button>
          </motion.div>
        )}

        {/* Badges */}
        <motion.section variants={rise} className="mt-10">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-xl font-semibold text-white">Badges</h2>
            <span className="text-xs tabular-nums text-white/40">
              {unlockedCount} of {ACHIEVEMENTS.length} unlocked
            </span>
          </div>
          <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {ACHIEVEMENTS.map((badge) => {
              const unlocked = badge.id in profile.achievements;
              return (
                <li
                  key={badge.id}
                  className={`flex items-center gap-3.5 rounded-2xl border px-4 py-3.5 ${
                    unlocked
                      ? "border-amber-300/25 bg-amber-300/[0.06]"
                      : "border-white/10 bg-white/[0.02]"
                  }`}
                >
                  <span
                    className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                      unlocked
                        ? "bg-gradient-to-br from-amber-300 to-orange-500 shadow-lg shadow-amber-500/20"
                        : "border border-white/10 bg-white/[0.03]"
                    }`}
                  >
                    {unlocked ? (
                      <badge.icon className="h-5 w-5 text-ink" />
                    ) : (
                      <Lock className="h-4 w-4 text-white/25" />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span
                      className={`block font-display text-sm font-semibold ${
                        unlocked ? "text-white" : "text-white/55"
                      }`}
                    >
                      {badge.title}
                      <span className="sr-only">{unlocked ? " (unlocked)" : " (locked)"}</span>
                    </span>
                    <span className="block text-xs leading-snug text-white/45">{badge.desc}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </motion.section>

        {/* Arena bests */}
        <motion.section variants={rise} className="mt-10">
          <h2 className="font-display text-xl font-semibold text-white">Arena bests</h2>
          <ul className="mt-4 divide-y divide-white/5 overflow-hidden rounded-[1.5rem] border border-white/10 bg-white/[0.03]">
            {ARENA_ORDER.map((id) => {
              const arena = ARENAS[id];
              const Icon = ARENA_ICONS[id];
              const best = profile.best[id];
              const plays = profile.plays[id] ?? 0;
              return (
                <li key={id} className="flex items-center gap-4 px-4 py-3.5 sm:px-5">
                  <span
                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${arena.tile} ${
                      plays === 0 ? "opacity-40" : ""
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${id === "mix" ? "text-ink" : "text-white"}`} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="truncate text-sm font-medium text-white/85">{arena.name}</p>
                      <p className="shrink-0 text-[11px] tabular-nums text-white/35">
                        {plays === 0
                          ? "Not played yet"
                          : `${plays} ${plays === 1 ? "round" : "rounds"}`}
                      </p>
                    </div>
                    <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/[0.07]">
                      <div
                        className={`h-full rounded-full ${arena.bar}`}
                        style={{ width: `${((best ?? 0) / topBest) * 100}%` }}
                      />
                    </div>
                  </div>
                  <p className="w-14 shrink-0 text-right font-display text-sm font-semibold tabular-nums text-white">
                    {best !== undefined ? best.toLocaleString() : "—"}
                  </p>
                </li>
              );
            })}
          </ul>
        </motion.section>
      </motion.div>

      {/* Footer */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onHome}
          className="inline-flex items-center gap-2.5 rounded-full border border-white/15 px-6 py-3.5 text-sm font-semibold text-white/70 transition-all duration-300 hover:border-white/50 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to the arena
        </button>
        {hasPlayed && (
          <button
            type="button"
            onClick={() => (armed ? onReset() : setArmed(true))}
            className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-semibold transition-all duration-300 ${
              armed
                ? "border-rose-400/50 bg-rose-400/10 text-rose-300"
                : "border-white/15 text-white/50 hover:border-white/40 hover:text-white"
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {armed ? "Erase progress?" : "Reset"}
          </button>
        )}
      </div>
    </div>
  );
}
