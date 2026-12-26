import {
  ARENAS,
  DIFFICULTIES,
  arenaIdByName,
  isArenaId,
  type ArenaId,
  type CategoryId,
  type DifficultyId,
} from "../data/questions";

export interface LeaderboardEntry {
  id: string;
  name: string;
  score: number;
  correct: number;
  total: number;
  /** Arena display name — kept for compatibility with scores saved by older versions. */
  category: string;
  arena?: ArenaId;
  difficulty?: DifficultyId;
  date: string;
  ts: number;
}

export interface AnswerRecord {
  q: string;
  options: string[];
  answer: number;
  /** null = the clock ran out */
  selected: number | null;
  ms: number;
  points: number;
  category: CategoryId;
}

export interface GameResult {
  arena: ArenaId;
  difficulty: DifficultyId;
  score: number;
  correct: number;
  total: number;
  bestStreak: number;
  avgMs: number;
  lifelinesUsed: number;
  answers: AnswerRecord[];
}

const LEADERBOARD_KEY = "quiz-master-pro:leaderboard";
const PLAYER_KEY = "quiz-master-pro:player";
const DIFFICULTY_KEY = "quiz-master-pro:difficulty";
const MAX_ENTRIES = 50;
export const LEADERBOARD_SHOWN = 10;

function isEntry(value: unknown): value is LeaderboardEntry {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "string" &&
    typeof v.name === "string" &&
    typeof v.score === "number" &&
    typeof v.correct === "number" &&
    typeof v.total === "number" &&
    typeof v.category === "string"
  );
}

export function loadLeaderboard(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(LEADERBOARD_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isEntry) : [];
  } catch {
    return [];
  }
}

export function saveScore(
  name: string,
  result: GameResult,
): { entry: LeaderboardEntry; entries: LeaderboardEntry[]; saved: boolean } {
  const entry: LeaderboardEntry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name,
    score: result.score,
    correct: result.correct,
    total: result.total,
    category: ARENAS[result.arena].name,
    arena: result.arena,
    difficulty: result.difficulty,
    ts: Date.now(),
    date: new Date().toLocaleDateString(undefined, { month: "short", day: "numeric" }),
  };
  const entries = [...loadLeaderboard(), entry]
    .sort((a, b) => b.score - a.score || b.correct - a.correct)
    .slice(0, MAX_ENTRIES);
  let persisted = true;
  try {
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(entries));
  } catch {
    persisted = false;
  }
  // `saved` is false if storage failed or the score fell outside the stored list.
  return { entry, entries, saved: persisted && entries.some((e) => e.id === entry.id) };
}

export function clearLeaderboard(): LeaderboardEntry[] {
  try {
    localStorage.removeItem(LEADERBOARD_KEY);
  } catch {
    /* storage unavailable */
  }
  return [];
}

/** Arena an entry belongs to; entries from older versions only stored the display name. */
export function entryArena(entry: LeaderboardEntry): ArenaId {
  if (isArenaId(entry.arena)) return entry.arena;
  return arenaIdByName(entry.category) ?? "gk";
}

export function loadPlayerName(): string {
  try {
    return localStorage.getItem(PLAYER_KEY) ?? "";
  } catch {
    return "";
  }
}

export function savePlayerName(name: string): void {
  try {
    localStorage.setItem(PLAYER_KEY, name);
  } catch {
    /* storage unavailable */
  }
}

export function loadDifficulty(): DifficultyId {
  try {
    const raw = localStorage.getItem(DIFFICULTY_KEY);
    return raw && raw in DIFFICULTIES ? (raw as DifficultyId) : "normal";
  } catch {
    return "normal";
  }
}

export function saveDifficulty(id: DifficultyId): void {
  try {
    localStorage.setItem(DIFFICULTY_KEY, id);
  } catch {
    /* storage unavailable */
  }
}

/**
 * (100 base + up to 120 speed bonus + 25 per streak link, capped at 150) × pace multiplier.
 * `timeLeftFraction` is the share of the clock still remaining, 0–1.
 */
export function gainedPoints(
  timeLeftFraction: number,
  streakAfter: number,
  multiplier: number,
): number {
  const frac = Math.min(1, Math.max(0, timeLeftFraction));
  const timeBonus = Math.round(120 * frac);
  const streakBonus = Math.min(Math.max(streakAfter - 1, 0), 6) * 25;
  return Math.round((100 + timeBonus + streakBonus) * multiplier);
}

export function buildShareText(player: string, result: GameResult): string {
  const grid = result.answers
    .map((a) => (a.selected === a.answer ? "🟩" : a.selected === null ? "⬛" : "🟥"))
    .join("");
  return [
    `Quiz Master Pro — ${ARENAS[result.arena].name} (${DIFFICULTIES[result.difficulty].label})`,
    `${player}: ${result.score.toLocaleString("en-US")} pts · ${result.correct}/${result.total} correct · best streak ×${result.bestStreak}`,
    grid,
  ].join("\n");
}

/** Copies text to the clipboard; resolves to whether it actually worked. */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to the legacy path */
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}
