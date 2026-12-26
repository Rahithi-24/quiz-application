import { useEffect, useMemo, useState } from "react";
import { motion, type Variants } from "framer-motion";
import { ArrowLeft, ArrowRight, Medal, Trash2, Trophy } from "lucide-react";
import { ARENAS, ARENA_ORDER, DIFFICULTIES, type ArenaId } from "../../data/questions";
import { entryArena, LEADERBOARD_SHOWN, type LeaderboardEntry } from "../../lib/quiz";
import { EASE } from "../ui";

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
};

const RANK_COLORS = ["text-amber-300", "text-slate-300", "text-orange-400"];
const RANK_LABELS = ["1st place", "2nd place", "3rd place"];

type Filter = ArenaId | "all";

interface LeaderboardProps {
  entries: LeaderboardEntry[];
  highlightId: string | null;
  onHome: () => void;
  onClear: () => void;
}

export default function LeaderboardScreen({
  entries,
  highlightId,
  onHome,
  onClear,
}: LeaderboardProps) {
  const [armed, setArmed] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => {
    if (!armed) return;
    const t = window.setTimeout(() => setArmed(false), 2600);
    return () => window.clearTimeout(t);
  }, [armed]);

  const tagged = useMemo(
    () => entries.map((entry) => ({ entry, arena: entryArena(entry) })),
    [entries],
  );

  // Only offer filters for arenas that actually have scores.
  const arenasWithScores = useMemo(
    () => ARENA_ORDER.filter((id) => tagged.some((t) => t.arena === id)),
    [tagged],
  );

  const activeFilter: Filter =
    filter !== "all" && !arenasWithScores.includes(filter) ? "all" : filter;

  const shown = useMemo(
    () =>
      tagged
        .filter((t) => activeFilter === "all" || t.arena === activeFilter)
        .slice(0, LEADERBOARD_SHOWN),
    [tagged, activeFilter],
  );

  const filterOptions: { id: Filter; label: string }[] = [
    { id: "all", label: "All arenas" },
    ...arenasWithScores.map((id) => ({ id, label: ARENAS[id].name })),
  ];

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col px-5 py-8 sm:py-12">
      <motion.div variants={container} initial="hidden" animate="show">
        {/* Header */}
        <motion.div variants={rise} className="flex items-end justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg shadow-amber-500/20 sm:h-14 sm:w-14">
              <Trophy className="h-6 w-6 text-white" />
            </span>
            <div className="min-w-0">
              <h1 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-5xl">
                Hall of Fame
              </h1>
              <p className="mt-1.5 text-sm text-white/45">
                The top {LEADERBOARD_SHOWN} runs on this device, ranked by points.
              </p>
            </div>
          </div>

        </motion.div>

        {/* Filters */}
        {arenasWithScores.length > 1 && (
          <motion.div
            variants={rise}
            className="-mx-5 mt-7 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]"
          >
            {filterOptions.map((option) => {
              const active = option.id === activeFilter;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(option.id)}
                  className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-300 ${
                    active
                      ? "border-white bg-white text-ink"
                      : "border-white/15 text-white/55 hover:border-white/40 hover:text-white"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </motion.div>
        )}

        {/* List */}
        <motion.div variants={rise} className="mt-6">
          {entries.length === 0 ? (
            <div className="flex flex-col items-center rounded-[2rem] border border-dashed border-white/15 px-6 py-20 text-center">
              <span className="grid h-16 w-16 place-items-center rounded-full border border-white/10 bg-white/[0.04]">
                <Trophy className="h-6 w-6 text-white/30" />
              </span>
              <p className="mt-5 font-display text-xl font-semibold text-white">
                No champions yet
              </p>
              <p className="mt-2 max-w-xs text-sm text-white/45">
                The hall is empty. Pick an arena, play a round, and your score
                will be the first one here.
              </p>
              <button
                type="button"
                onClick={onHome}
                className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink transition-transform duration-300 hover:scale-[1.04]"
              >
                Start a round
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <ol
              key={activeFilter}
              className="divide-y divide-white/5 overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/[0.03] backdrop-blur-sm"
            >
              {shown.map(({ entry, arena }, i) => {
                const meta = ARENAS[arena];
                const pace = entry.difficulty ? DIFFICULTIES[entry.difficulty] : undefined;
                const isHighlight = entry.id === highlightId;
                return (
                  <li
                    key={entry.id}
                    className={`grid grid-cols-[2.5rem_1fr_auto] items-center gap-3 px-4 py-4 transition-colors sm:grid-cols-[3.25rem_1fr_auto] sm:gap-4 sm:px-6 ${
                      isHighlight ? "bg-white/[0.06]" : "hover:bg-white/[0.03]"
                    }`}
                  >
                    <span className="grid h-9 w-9 place-items-center sm:h-10 sm:w-10">
                      {i < 3 ? (
                        <Medal className={`h-6 w-6 ${RANK_COLORS[i]}`} aria-label={RANK_LABELS[i]} />
                      ) : (
                        <span className="font-display text-sm font-semibold tabular-nums text-white/30">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                      )}
                    </span>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate font-display text-base font-semibold text-white sm:text-lg">
                          {entry.name}
                        </p>
                        {isHighlight && (
                          <span className="shrink-0 rounded-full bg-fuchsia-400/15 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.2em] text-fuchsia-200">
                            Latest
                          </span>
                        )}
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[9px] font-medium uppercase tracking-[0.15em] ${meta.chip}`}
                        >
                          {meta.name}
                        </span>
                        {pace && (
                          <span className="rounded-full border border-white/10 px-2 py-0.5 text-[9px] font-medium uppercase tracking-[0.15em] text-white/45">
                            {pace.label}
                          </span>
                        )}
                        <span className="text-[11px] text-white/30">
                          {entry.correct}/{entry.total} correct
                          {entry.date ? ` · ${entry.date}` : ""}
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="font-display text-lg font-semibold tabular-nums text-white sm:text-xl">
                        {entry.score.toLocaleString()}
                      </p>
                      <p className="text-[9px] uppercase tracking-[0.3em] text-white/35">pts</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </motion.div>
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
        {entries.length > 0 && (
          <button
            type="button"
            onClick={() => (armed ? onClear() : setArmed(true))}
            className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-semibold transition-all duration-300 ${
              armed
                ? "border-rose-400/50 bg-rose-400/10 text-rose-300"
                : "border-white/15 text-white/50 hover:border-white/40 hover:text-white"
            }`}
          >
            <Trash2 className="h-3.5 w-3.5" />
            {armed ? "Delete all?" : "Clear"}
          </button>
        )}
      </div>
    </div>
  );
}
