/**
 * Phase 1 — one-shot sample bank (offline-rendered PCM buffers).
 * Real "sample" quality without shipping large audio files; synth fallback remains in audio.ts.
 */
let ctx: AudioContext | null = null;
const bank = new Map<string, AudioBuffer>();

function getCtx(): AudioContext | null {
  if (typeof AudioContext === "undefined") return null;
  if (!ctx) ctx = new AudioContext();
  return ctx;
}

function render(
  seconds: number,
  fn: (t: number, sampleRate: number) => number,
): AudioBuffer | null {
  const c = getCtx();
  if (!c) return null;
  const sr = c.sampleRate;
  const n = Math.max(1, Math.floor(seconds * sr));
  const buf = c.createBuffer(1, n, sr);
  const data = buf.getChannelData(0);
  for (let i = 0; i < n; i++) {
    data[i] = Math.max(-1, Math.min(1, fn(i / sr, sr)));
  }
  return buf;
}

function ensureBank() {
  if (bank.size) return;
  // kick / stomp
  bank.set(
    "kick",
    render(0.18, (t) => {
      const env = Math.exp(-t * 28);
      return Math.sin(2 * Math.PI * (90 * Math.exp(-t * 12)) * t) * env * 0.9;
    })!,
  );
  // laser shot
  bank.set(
    "laser",
    render(0.12, (t) => {
      const env = Math.exp(-t * 40);
      const f = 900 - t * 4000;
      return Math.sin(2 * Math.PI * f * t) * env * 0.55 + (Math.random() * 2 - 1) * 0.05 * env;
    })!,
  );
  // hit
  bank.set(
    "hit",
    render(0.1, (t) => {
      const env = Math.exp(-t * 50);
      return (Math.random() * 2 - 1) * env * 0.6 + Math.sin(2 * Math.PI * 180 * t) * env * 0.3;
    })!,
  );
  // coin
  bank.set(
    "coin",
    render(0.16, (t) => {
      const env = Math.exp(-t * 12);
      return (
        Math.sin(2 * Math.PI * 1400 * t) * env * 0.35 +
        Math.sin(2 * Math.PI * 2100 * t) * env * 0.25
      );
    })!,
  );
  // boss sting
  bank.set(
    "boss_sting",
    render(0.55, (t) => {
      const env = Math.exp(-t * 3.2);
      return (
        Math.sin(2 * Math.PI * 55 * t) * env * 0.5 +
        Math.sin(2 * Math.PI * 110 * t) * env * 0.35 +
        Math.sin(2 * Math.PI * (220 + t * 40) * t) * env * 0.2
      );
    })!,
  );
  // level up chime
  bank.set(
    "levelup",
    render(0.35, (t) => {
      const notes = [523.25, 659.25, 783.99];
      const ni = Math.min(2, Math.floor(t * 9));
      const env = Math.exp(-((t % 0.12) * 18));
      return Math.sin(2 * Math.PI * notes[ni]! * t) * env * 0.4;
    })!,
  );
  // explosion
  bank.set(
    "explode",
    render(0.28, (t) => {
      const env = Math.exp(-t * 9);
      return (Math.random() * 2 - 1) * env * 0.7 + Math.sin(2 * Math.PI * 60 * t) * env * 0.4;
    })!,
  );
  // pickup
  bank.set(
    "pickup",
    render(0.14, (t) => {
      const env = Math.exp(-t * 16);
      return Math.sin(2 * Math.PI * (600 + t * 800) * t) * env * 0.45;
    })!,
  );
  // UI click
  bank.set(
    "ui",
    render(0.06, (t) => {
      const env = Math.exp(-t * 60);
      return Math.sin(2 * Math.PI * 880 * t) * env * 0.25;
    })!,
  );
  // dash whoosh
  bank.set(
    "dash",
    render(0.15, (t) => {
      const env = Math.exp(-t * 18);
      return (Math.random() * 2 - 1) * env * 0.35 * (1 - t * 4);
    })!,
  );
  // crit sparkle
  bank.set(
    "crit",
    render(0.2, (t) => {
      const env = Math.exp(-t * 14);
      return (
        Math.sin(2 * Math.PI * 1320 * t) * env * 0.3 +
        Math.sin(2 * Math.PI * 1760 * t) * env * 0.22
      );
    })!,
  );
  // portal
  bank.set(
    "portal",
    render(0.4, (t) => {
      const env = Math.exp(-t * 4);
      return Math.sin(2 * Math.PI * (200 + Math.sin(t * 20) * 80) * t) * env * 0.4;
    })!,
  );
}

export function playSample(
  name: string,
  dest: AudioNode,
  when = 0,
  gain = 0.8,
  rate = 1,
) {
  ensureBank();
  const c = getCtx();
  const buf = bank.get(name);
  if (!c || !buf) return false;
  try {
    if (c.state === "suspended") void c.resume();
    const src = c.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate * (0.97 + Math.random() * 0.06);
    const g = c.createGain();
    g.gain.value = gain;
    src.connect(g);
    g.connect(dest);
    src.start(c.currentTime + when);
    return true;
  } catch {
    return false;
  }
}

export function warmAudioSamples() {
  ensureBank();
}

export const SAMPLE_NAMES = [
  "kick",
  "laser",
  "hit",
  "coin",
  "boss_sting",
  "levelup",
  "explode",
  "pickup",
  "ui",
  "dash",
  "crit",
  "portal",
] as const;
