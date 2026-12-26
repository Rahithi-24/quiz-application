import {
  Award,
  Compass,
  Crown,
  Flame,
  Footprints,
  Rocket,
  ShieldCheck,
  Star,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { ARENA_ORDER, isArenaId, type ArenaId } from "../data/questions";
import type { GameResult } from "./quiz";

export interface Profile {
  games: number;
  totalScore: number;
  totalCorrect: number;
  totalAnswered: number;
  bestScore: number;
  bestStreak: number;
  /** Best score per arena */
  best: Partial<Record<ArenaId, number>>;
  /** Rounds played per arena */
  plays: Partial<Record<ArenaId, number>>;
  /** Achievement id → unlock timestamp */
  achievements: Record<string, number>;
}

export interface Achievement {
  id: string;
  title: string;
  desc: string;
  icon: LucideIcon;
  /** Evaluated with the just-finished round and the profile after it was recorded. */
  earned: (result: GameResult, profile: Profile) => boolean;
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "first-round",
    title: "First Steps",
    desc: "Finish your first round.",
    icon: Footprints,
    earned: (_r, p) => p.games >= 1,
  },
  {
    id: "flawless",
    title: "Flawless",
    desc: "Answer every question in a round correctly.",
    icon: Crown,
    earned: (r) => r.total > 0 && r.correct === r.total,
  },
  {
    id: "on-fire",
    title: "On Fire",
    desc: "Build a streak of 5 correct answers.",
    icon: Flame,
    earned: (r) => r.bestStreak >= 5,
  },
  {
    id: "quick-draw",
    title: "Quick Draw",
    desc: "Get 8+ correct while averaging under 4 seconds per answer.",
    icon: Zap,
    earned: (r) => r.correct >= 8 && r.avgMs < 4000,
  },
  {
    id: "blitz-survivor",
    title: "Blitz Survivor",
    desc: "Get 7+ correct at Blitz pace.",
    icon: Rocket,
    earned: (r) => r.difficulty === "hard" && r.correct >= 7,
  },
  {
    id: "no-safety-net",
    title: "No Safety Net",
    desc: "Get 8+ correct without using a lifeline.",
    icon: ShieldCheck,
    earned: (r) => r.correct >= 8 && r.lifelinesUsed === 0,
  },
  {
    id: "big-league",
    title: "Big League",
    desc: "Score 2,000 points or more in a single round.",
    icon: Star,
    earned: (r) => r.score >= 2000,
  },
  {
    id: "explorer",
    title: "Explorer",
    desc: "Play a round in every arena.",
    icon: Compass,
    earned: (_r, p) => ARENA_ORDER.every((id) => (p.plays[id] ?? 0) > 0),
  },
  {
    id: "regular",
    title: "Regular",
    desc: "Finish 10 rounds.",
    icon: Award,
    earned: (_r, p) => p.games >= 10,
  },
];

const PROFILE_KEY = "quiz-master-pro:profile";

export function emptyProfile(): Profile {
  return {
    games: 0,
    totalScore: 0,
    totalCorrect: 0,
    totalAnswered: 0,
    bestScore: 0,
    bestStreak: 0,
    best: {},
    plays: {},
    achievements: {},
  };
}

const num = (value: unknown): number =>
  typeof value === "number" && Number.isFinite(value) ? value : 0;

function numberMap<K extends string>(value: unknown, isKey: (k: string) => k is K) {
  const out: Partial<Record<K, number>> = {};
  if (typeof value !== "object" || value === null) return out;
  for (const [key, v] of Object.entries(value)) {
    if (isKey(key) && typeof v === "number" && Number.isFinite(v)) out[key] = v;
  }
  return out;
}

export function loadProfile(): Profile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return emptyProfile();
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return emptyProfile();
    const p = parsed as Record<string, unknown>;
    return {
      games: num(p.games),
      totalScore: num(p.totalScore),
      totalCorrect: num(p.totalCorrect),
      totalAnswered: num(p.totalAnswered),
      bestScore: num(p.bestScore),
      bestStreak: num(p.bestStreak),
      best: numberMap(p.best, isArenaId),
      plays: numberMap(p.plays, isArenaId),
      achievements: numberMap(p.achievements, (_k): _k is string => true) as Record<string, number>,
    };
  } catch {
    return emptyProfile();
  }
}

function persist(profile: Profile): void {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    /* storage unavailable */
  }
}

/** Pure: folds a finished round into a profile. */
export function applyResult(
  prev: Profile,
  result: GameResult,
  now: number = Date.now(),
): { profile: Profile; unlocked: Achievement[]; personalBest: boolean } {
  const profile: Profile = {
    games: prev.games + 1,
    totalScore: prev.totalScore + result.score,
    totalCorrect: prev.totalCorrect + result.correct,
    totalAnswered: prev.totalAnswered + result.total,
    bestScore: Math.max(prev.bestScore, result.score),
    bestStreak: Math.max(prev.bestStreak, result.bestStreak),
    best: {
      ...prev.best,
      [result.arena]: Math.max(prev.best[result.arena] ?? 0, result.score),
    },
    plays: { ...prev.plays, [result.arena]: (prev.plays[result.arena] ?? 0) + 1 },
    achievements: { ...prev.achievements },
  };

  const unlocked = ACHIEVEMENTS.filter(
    (a) => !(a.id in profile.achievements) && a.earned(result, profile),
  );
  for (const a of unlocked) profile.achievements[a.id] = now;

  return {
    profile,
    unlocked,
    // A first-ever round is not a "new" best — there was nothing to beat.
    personalBest: prev.games > 0 && result.score > prev.bestScore,
  };
}

export function recordGame(result: GameResult) {
  const outcome = applyResult(loadProfile(), result);
  persist(outcome.profile);
  return outcome;
}

export function resetProfile(): Profile {
  try {
    localStorage.removeItem(PROFILE_KEY);
  } catch {
    /* storage unavailable */
  }
  return emptyProfile();
}
