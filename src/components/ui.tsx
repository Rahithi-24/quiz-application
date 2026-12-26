import {
  Compass,
  Cpu,
  Dumbbell,
  FlaskConical,
  Gamepad2,
  Globe2,
  Shuffle,
  Volume2,
  VolumeX,
  type LucideIcon,
} from "lucide-react";
import type { ArenaId } from "../data/questions";

export const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const ARENA_ICONS: Record<ArenaId, LucideIcon> = {
  mix: Shuffle,
  gk: Globe2,
  fun: Gamepad2,
  science: FlaskConical,
  geo: Compass,
  sports: Dumbbell,
  tech: Cpu,
};

export function SoundToggle({ muted, onToggle }: { muted: boolean; onToggle: () => void }) {
  const Icon = muted ? VolumeX : Volume2;
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={!muted}
      aria-label={muted ? "Turn sound on" : "Turn sound off"}
      title={muted ? "Sound is off" : "Sound is on"}
      className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border transition-all hover:border-white/40 hover:text-white ${
        muted ? "border-white/10 text-white/30" : "border-white/15 text-white/60"
      }`}
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}
