import { useCallback, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import Backdrop from "./components/Backdrop";
import Home from "./components/screens/Home";
import LeaderboardScreen from "./components/screens/Leaderboard";
import ProfileScreen from "./components/screens/Profile";
import Quiz from "./components/screens/Quiz";
import Results from "./components/screens/Results";
import { EASE } from "./components/ui";
import type { ArenaId, DifficultyId } from "./data/questions";
import {
  loadProfile,
  recordGame,
  resetProfile,
  type Achievement,
  type Profile,
} from "./lib/profile";
import {
  clearLeaderboard,
  loadLeaderboard,
  loadPlayerName,
  savePlayerName,
  saveScore,
  type GameResult,
  type LeaderboardEntry,
} from "./lib/quiz";
import { isMuted, play, setMuted } from "./lib/sound";

type Screen =
  | { name: "home" }
  | { name: "quiz"; player: string; arena: ArenaId; difficulty: DifficultyId; gameId: number }
  | {
      name: "results";
      player: string;
      result: GameResult;
      unlocked: Achievement[];
      personalBest: boolean;
      saved: boolean;
    }
  | { name: "leaderboard" }
  | { name: "profile" };

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: "home" });
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(loadLeaderboard);
  const [profile, setProfile] = useState<Profile>(loadProfile);
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const [muted, setMutedState] = useState(isMuted);

  const toggleMute = useCallback(() => {
    const nextMuted = !isMuted();
    setMuted(nextMuted);
    setMutedState(nextMuted);
    if (!nextMuted) play("click");
  }, []);

  const startGame = useCallback((player: string, arena: ArenaId, difficulty: DifficultyId) => {
    savePlayerName(player);
    play("start");
    setScreen({ name: "quiz", player, arena, difficulty, gameId: Date.now() });
  }, []);

  const finishGame = useCallback((player: string, result: GameResult) => {
    const { entry, entries, saved } = saveScore(player, result);
    const outcome = recordGame(result);
    setLeaderboard(entries);
    setHighlightId(saved ? entry.id : null);
    setProfile(outcome.profile);
    setScreen({
      name: "results",
      player,
      result,
      unlocked: outcome.unlocked,
      personalBest: outcome.personalBest,
      saved,
    });
  }, []);

  const goHome = useCallback(() => setScreen({ name: "home" }), []);
  const goLeaderboard = useCallback(() => setScreen({ name: "leaderboard" }), []);

  const screenKey = screen.name === "quiz" ? `quiz-${screen.gameId}` : screen.name;

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-dvh font-body text-white">
        <Backdrop />

        <AnimatePresence mode="wait" onExitComplete={() => window.scrollTo(0, 0)}>
          <motion.div
            key={screenKey}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.38, ease: EASE }}
            className="min-h-dvh"
          >
            {screen.name === "home" && (
              <Home
                profile={profile}
                muted={muted}
                onToggleMute={toggleMute}
                onStart={startGame}
                onLeaderboard={goLeaderboard}
                onProfile={() => setScreen({ name: "profile" })}
              />
            )}

            {screen.name === "quiz" && (
              <Quiz
                arena={screen.arena}
                difficulty={screen.difficulty}
                muted={muted}
                onToggleMute={toggleMute}
                onFinish={(result) => finishGame(screen.player, result)}
                onQuit={goHome}
              />
            )}

            {screen.name === "results" && (
              <Results
                result={screen.result}
                playerName={screen.player}
                unlocked={screen.unlocked}
                personalBest={screen.personalBest}
                saved={screen.saved}
                onPlayAgain={() =>
                  startGame(screen.player, screen.result.arena, screen.result.difficulty)
                }
                onHome={goHome}
                onLeaderboard={goLeaderboard}
              />
            )}

            {screen.name === "leaderboard" && (
              <LeaderboardScreen
                entries={leaderboard}
                highlightId={highlightId}
                onHome={goHome}
                onClear={() => {
                  setLeaderboard(clearLeaderboard());
                  setHighlightId(null);
                }}
              />
            )}

            {screen.name === "profile" && (
              <ProfileScreen
                profile={profile}
                playerName={loadPlayerName()}
                onHome={goHome}
                onReset={() => setProfile(resetProfile())}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
