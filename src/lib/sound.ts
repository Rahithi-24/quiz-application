/** Tiny synthesized sound effects — no audio files, just Web Audio oscillators. */

export type SoundName =
  | "click"
  | "start"
  | "correct"
  | "wrong"
  | "tick"
  | "timeout"
  | "lifeline"
  | "finish";

const MUTE_KEY = "quiz-master-pro:muted";

let ctx: AudioContext | null = null;
let muted = readMuted();

function readMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

export function isMuted(): boolean {
  return muted;
}

export function setMuted(value: boolean): void {
  muted = value;
  try {
    localStorage.setItem(MUTE_KEY, value ? "1" : "0");
  } catch {
    /* storage unavailable */
  }
}

function audio(): AudioContext | null {
  if (!ctx) {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(
  c: AudioContext,
  freq: number,
  offset: number,
  duration: number,
  type: OscillatorType = "sine",
  peak = 0.07,
): void {
  const t0 = c.currentTime + offset;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(peak, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.03);
}

export function play(name: SoundName): void {
  if (muted) return;
  try {
    const c = audio();
    if (!c) return;
    switch (name) {
      case "click":
        tone(c, 620, 0, 0.07, "triangle", 0.05);
        break;
      case "start":
        tone(c, 440, 0, 0.12, "triangle");
        tone(c, 554, 0.09, 0.12, "triangle");
        tone(c, 659, 0.18, 0.2, "triangle");
        break;
      case "correct":
        tone(c, 660, 0, 0.12, "sine", 0.09);
        tone(c, 990, 0.09, 0.22, "sine", 0.09);
        break;
      case "wrong":
        tone(c, 220, 0, 0.16, "sawtooth", 0.04);
        tone(c, 165, 0.12, 0.26, "sawtooth", 0.04);
        break;
      case "tick":
        tone(c, 1040, 0, 0.045, "square", 0.018);
        break;
      case "timeout":
        tone(c, 330, 0, 0.16, "triangle", 0.07);
        tone(c, 247, 0.14, 0.18, "triangle", 0.07);
        tone(c, 196, 0.3, 0.3, "triangle", 0.07);
        break;
      case "lifeline":
        tone(c, 520, 0, 0.1, "sine");
        tone(c, 780, 0.07, 0.1, "sine");
        tone(c, 1040, 0.14, 0.16, "sine");
        break;
      case "finish":
        tone(c, 523, 0, 0.14, "triangle", 0.08);
        tone(c, 659, 0.12, 0.14, "triangle", 0.08);
        tone(c, 784, 0.24, 0.14, "triangle", 0.08);
        tone(c, 1047, 0.36, 0.4, "triangle", 0.08);
        break;
    }
  } catch {
    /* audio is a nice-to-have; never let it break the game */
  }
}
