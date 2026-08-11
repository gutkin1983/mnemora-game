/**
 * Sample-quality BGM beds — offline-rendered PCM loops (hub / combat / boss).
 * Higher density than step-sequencer tones; falls back silently if AudioContext blocked.
 */
let ctx: AudioContext | null = null;
const beds = new Map<string, AudioBuffer>();
let currentSrc: AudioBufferSourceNode | null = null;
let currentGain: GainNode | null = null;
let currentMode = "";

function ac(): AudioContext | null {
  if (typeof AudioContext === "undefined") return null;
  if (!ctx) ctx = new AudioContext();
  return ctx;
}

function render(seconds: number, fn: (t: number, sr: number) => number): AudioBuffer | null {
  const c = ac();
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

function ensureBeds() {
  if (beds.size) return;
  // Hub — REVOXEL identity: neon meadow arpeggio + pad (richer brand)
  beds.set(
    "hub",
    render(6, (t) => {
      const arpNotes = [196, 246.94, 293.66, 369.99, 293.66, 246.94];
      const n = arpNotes[Math.floor(t * 3) % arpNotes.length]!;
      const arp = Math.sin(2 * Math.PI * n * t) * Math.exp(-((t * 3) % 1) * 4) * 0.1;
      const pad =
        Math.sin(2 * Math.PI * 196 * t) * 0.07 +
        Math.sin(2 * Math.PI * 246.94 * t) * 0.05 +
        Math.sin(2 * Math.PI * 311.13 * t) * 0.035;
      const bass = Math.sin(2 * Math.PI * 65.4 * t) * 0.12;
      const shimmer = Math.sin(2 * Math.PI * 784 * t + Math.sin(t * 2)) * 0.015;
      const env = 0.7 + 0.3 * Math.sin(2 * Math.PI * 0.2 * t);
      return (arp + pad + bass + shimmer) * env;
    })!,
  );
  // Combat — driving 4-on-floor + neon lead
  beds.set(
    "combat",
    render(3.2, (t) => {
      const step = (t * 5) % 1;
      const kick = Math.sin(2 * Math.PI * 65 * Math.exp(-step * 10) * t) * Math.pow(1 - step, 2) * 0.42;
      const snare = ((Math.random() * 2 - 1) * Math.pow(1 - ((t * 2.5 + 0.5) % 1), 6)) * 0.08;
      const bass = Math.sin(2 * Math.PI * (90 + 20 * Math.floor((t * 2.5) % 4)) * t) * 0.14;
      const lead = Math.sin(2 * Math.PI * (330 + 55 * Math.sin(t * 4)) * t) * 0.07;
      const hat = ((Math.random() * 2 - 1) * Math.pow(1 - ((t * 10) % 1), 5)) * 0.045;
      return kick + snare + bass + lead + hat;
    })!,
  );
  // Boss — darker half-time stomp + dissonant growl (identity sting bed)
  beds.set(
    "boss",
    render(3, (t) => {
      const stomp = Math.pow(1 - ((t * 1.5) % 1), 1.4);
      const low = Math.sin(2 * Math.PI * 48 * t) * stomp * 0.45;
      const sub = Math.sin(2 * Math.PI * 36 * t) * stomp * 0.2;
      const growl = Math.sin(2 * Math.PI * 73 * t + Math.sin(t * 22)) * 0.14;
      const disson = Math.sin(2 * Math.PI * 155 * t) * Math.sin(2 * Math.PI * 164 * t) * 0.05;
      const noise = (Math.random() * 2 - 1) * stomp * 0.07;
      const riser = Math.sin(2 * Math.PI * (200 + t * 40) * t) * (t % 3) * 0.02;
      return low + sub + growl + disson + noise + riser;
    })!,
  );
  // Victory — triumphant major fanfare loop
  beds.set(
    "victory",
    render(3, (t) => {
      const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25];
      const n = notes[Math.floor(t * 3) % notes.length]!;
      const env = Math.exp(-((t * 3) % 1) * 2.5);
      const lead = Math.sin(2 * Math.PI * n * t) * env * 0.16;
      const fifth = Math.sin(2 * Math.PI * n * 1.5 * t) * env * 0.07;
      const bass = Math.sin(2 * Math.PI * n * 0.25 * t) * 0.1;
      return lead + fifth + bass;
    })!,
  );
  // Tense — pre-boss pressure bed
  beds.set(
    "tense",
    render(2.8, (t) => {
      const pulse = 0.5 + 0.5 * Math.sin(2 * Math.PI * 2 * t);
      const drone = Math.sin(2 * Math.PI * 55 * t) * 0.15 * pulse;
      const tick = ((Math.random() * 2 - 1) * Math.pow(1 - ((t * 6) % 1), 8)) * 0.06;
      const tense = Math.sin(2 * Math.PI * 415 * t) * 0.04 * pulse;
      return drone + tick + tense;
    })!,
  );
  // Studio brand stinger ~1.6s (boot / title / share)
  beds.set(
    "stinger",
    render(1.6, (t) => {
      const notes = [392, 493.88, 587.33, 784];
      const n = notes[Math.min(3, Math.floor(t * 4))]!;
      const env = Math.exp(-t * 1.8) * (t < 0.05 ? t / 0.05 : 1);
      const lead = Math.sin(2 * Math.PI * n * t) * env * 0.22;
      const fifth = Math.sin(2 * Math.PI * n * 1.5 * t) * env * 0.1;
      const sub = Math.sin(2 * Math.PI * 98 * t) * env * 0.12;
      const whoosh = (Math.random() * 2 - 1) * Math.exp(-t * 8) * 0.04;
      return lead + fifth + sub + whoosh;
    })!,
  );
}

export type BgmMode = "hub" | "combat" | "boss" | "victory" | "tense" | "stinger";

export function stopBgmBed() {
  try {
    currentSrc?.stop();
  } catch {
    /* */
  }
  currentSrc = null;
  currentGain = null;
  currentMode = "";
}

/** Crossfade-ish start of looping bed under music bus */
export function playBgmBed(mode: BgmMode, dest: AudioNode, intensity = 0.5) {
  const c = ac();
  if (!c) return;
  ensureBeds();
  const key = mode; // dedicated tense bed
  if (key === currentMode && currentSrc) {
    if (currentGain) {
      currentGain.gain.setTargetAtTime(0.12 + intensity * 0.12, c.currentTime, 0.08);
    }
    return;
  }
  stopBgmBed();
  const buf = beds.get(key);
  if (!buf) return;
  const src = c.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const g = c.createGain();
  g.gain.value = 0.001;
  src.connect(g);
  g.connect(dest);
  src.start();
  g.gain.setTargetAtTime(0.1 + intensity * 0.14, c.currentTime, 0.12);
  currentSrc = src;
  currentGain = g;
  currentMode = key;
}

export function setBgmBedIntensity(v: number) {
  if (!currentGain || !ctx) return;
  currentGain.gain.setTargetAtTime(0.1 + Math.max(0, Math.min(1, v)) * 0.14, ctx.currentTime, 0.1);
}
