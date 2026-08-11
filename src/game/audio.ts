import { playBgmBed, setBgmBedIntensity, stopBgmBed, type BgmMode } from "./audioBeds";
import { playSample, warmAudioSamples } from "./audioSamples";
/**
 * Web Audio mixer — master / music / sfx.
 * Adaptive soundtrack: hub → combat → boss intensity.
 * Layered SFX with pitch variance (mobile-safe, no external assets).
 */

let ctx: AudioContext | null = null;
let unlocked = false;
let master: GainNode | null = null;
let musicBus: GainNode | null = null;
let sfxBus: GainNode | null = null;
let musicTimer: number | null = null;
let musicStep = 0;
let musicMode: "hub" | "combat" | "boss" | "victory" | "tense" = "hub";
let musicIntensity = 0; // 0..1 smoothed
/** 1 = normal; <1 lowers pitch of new tones / samples (slow-mo) */
let simTimeScale = 1;
let duckUntil = 0;

function ac(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC({ latencyHint: "interactive" });
    master = ctx.createGain();
    musicBus = ctx.createGain();
    sfxBus = ctx.createGain();
    master.gain.value = 0.88;
    musicBus.gain.value = 0.2;
    sfxBus.gain.value = 0.92;
    musicBus.connect(master);
    sfxBus.connect(master);
    master.connect(ctx.destination);
  }
  return ctx;
}

export function unlockAudio() {
  const c = ac();
  if (!c) return;
  if (c.state === "suspended") void c.resume();
  unlocked = true;
    try {
      if (musicBus) playBgmBed(musicMode as BgmMode, musicBus, musicIntensity);
    } catch {
      /* */
    }
  warmAudioSamples();
  startMusic();
}

if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    const c = ac();
    if (!c) return;
    if (document.visibilityState === "visible" && unlocked) void c.resume();
    else if (document.visibilityState === "hidden" && musicTimer != null) {
      // keep interval but tones no-op when suspended
    }
  });
}

function ramp(g: GainNode, v: number, t = 0.04) {
  const c = ac();
  if (!c) return;
  g.gain.cancelScheduledValues(c.currentTime);
  g.gain.setTargetAtTime(v, c.currentTime, t);
}

function tone(
  freq: number,
  dur: number,
  type: OscillatorType = "square",
  gain = 0.08,
  slide = 0,
  bus: "sfx" | "music" = "sfx",
  filterHz?: number,
) {
  const c = ac();
  if (!c || !unlocked || !sfxBus || !musicBus) return;
  const t0 = c.currentTime;
  const o = c.createOscillator();
  const g = c.createGain();
  const dest = bus === "music" ? musicBus : sfxBus;
  o.type = type;
  const rate = (1 + (Math.random() * 2 - 1) * 0.035) * (0.55 + 0.45 * simTimeScale);
  o.frequency.setValueAtTime(freq * rate, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, (freq + slide) * rate), t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  if (filterHz) {
    const f = c.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = filterHz;
    o.connect(f);
    f.connect(g);
  } else {
    o.connect(g);
  }
  g.connect(dest);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

function noiseBurst(dur: number, gain = 0.05, freq = 900) {
  const c = ac();
  if (!c || !unlocked || !sfxBus) return;
  const n = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, n, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.2);
  const src = c.createBufferSource();
  src.buffer = buf;
  try { src.playbackRate.value = Math.max(0.5, Math.min(1.15, 0.65 + 0.35 * simTimeScale)); } catch { /* */ }
  const g = c.createGain();
  const f = c.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = freq + Math.random() * 400;
  f.Q.value = 0.8;
  g.gain.value = gain * (0.85 + Math.random() * 0.3);
  src.connect(f);
  f.connect(g);
  g.connect(sfxBus);
  src.start();
}

/** Sidechain duck music briefly under big SFX */
function duckMusic(ms = 120, depth = 0.55) {
  const c = ac();
  if (!c || !musicBus) return;
  const bus = musicBus;
  duckUntil = performance.now() + ms;
  const base = musicModeGain() * 0.28;
  ramp(bus, base * depth, 0.02);
  setTimeout(() => {
    if (performance.now() >= duckUntil - 10) ramp(bus, base, 0.08);
  }, ms);
}

function musicModeGain() {
  switch (musicMode) {
    case "boss":
      return 1.15;
    case "combat":
      return 1;
    case "tense":
      return 0.9;
    case "victory":
      return 0.85;
    default:
      return 0.75;
  }
}

/** Adaptive loops — multi-layer beds (pad + bass + motif) per mode */
function startMusic() {
  const c = ac();
  if (!c || !musicBus || musicTimer != null) return;
  musicStep = 0;
  const tick = () => {
    if (!unlocked || !c || c.state !== "running") return;
    const step = musicStep++;
    const i = musicIntensity;
    const bar = step % 16;

    if (musicMode === "hub") {
      // v3.3 richer beds — meadow hymn
      const pads = [196, 246.94, 293.66, 329.63, 349.23];
      const p = pads[Math.floor(bar / 4) % pads.length]!;
      if (bar % 4 === 0) {
        tone(p * 0.5, 1.2, "sine", 0.032, 0, "music", 600);
        tone(p, 1.05, "triangle", 0.018, 0, "music", 900);
        tone(p * 1.5, 0.95, "sine", 0.012, 0, "music");
        tone(p * 2, 0.8, "sine", 0.008, 0, "music", 1400);
      }
      if (bar % 8 === 4) {
        tone(392, 0.4, "sine", 0.016, 20, "music");
        tone(493.88, 0.28, "triangle", 0.01, 30, "music");
      }
      if (step % 2 === 0) tone(98, 0.3, "triangle", 0.034, 0, "music", 350);
      if (bar === 15) tone(523.25, 0.2, "sine", 0.014, 0, "music");
    } else if (musicMode === "combat" || musicMode === "tense") {
      // v3.3 combat — denser groove
      const roots = [110, 116.54, 123.47, 130.81, 138.59];
      const root = roots[Math.floor(bar / 4) % roots.length]!;
      tone(root * 0.5, 0.26, "sine", 0.048 + i * 0.018, 0, "music", 280);
      if (bar % 2 === 0) tone(root, 0.18, "triangle", 0.026 + i * 0.012, 0, "music", 500);
      if (bar % 4 === 0) {
        tone(root * 2, 0.75, "sine", 0.014 + i * 0.01, 0, "music", 1200);
        tone(root * 2.5, 0.7, "triangle", 0.011, 0, "music");
        tone(root * 3, 0.55, "sine", 0.008, 0, "music", 1600);
      }
      if (bar === 2 || bar === 6 || bar === 10 || bar === 14)
        tone(root * 3, 0.14, "square", 0.014 + i * 0.012, -20, "music", 1800);
      if (bar % 2 === 1) noiseBurst(0.032, 0.012 + i * 0.014, 4500);
      if (i > 0.4 && bar % 3 === 0) tone(root * 4, 0.08, "sawtooth", 0.012 + i * 0.012, -60, "music", 2200);
      if (musicMode === "tense" && bar % 4 === 1) tone(root * 5, 0.06, "square", 0.01, -40, "music", 2400);
    } else if (musicMode === "boss") {
      // Distinct boss beds by intensity — industrial hymn
      const stomps = [55, 55, 61.74, 55, 73.42, 55, 82.41, 65.41];
      const b = stomps[bar % stomps.length]!;
      tone(b, 0.3, "sawtooth", 0.05, 0, "music", 320);
      tone(b * 0.5, 0.34, "sine", 0.048, 0, "music");
      // dark pad
      if (bar % 4 === 0) {
        tone(b * 3, 0.85, "triangle", 0.02, 0, "music", 800);
        tone(b * 3.5, 0.8, "sine", 0.012, 0, "music");
      }
      if (bar % 2 === 0) noiseBurst(0.055, 0.032, 180);
      if (bar === 0 || bar === 8) tone(b * 4, 0.2, "square", 0.025, -30, "music", 1000);
      if (bar === 4 || bar === 12) {
        tone(233, 0.2, "sawtooth", 0.028, 100, "music", 900);
        tone(277, 0.18, "square", 0.016, 80, "music");
      }
      if (i > 0.65 && bar % 2 === 0) tone(370 + (bar % 5) * 30, 0.09, "sawtooth", 0.02, -100, "music", 2400);
    } else if (musicMode === "victory") {
      const v = [523.25, 659.25, 783.99, 1046.5][bar % 4]!;
      tone(v, 0.28, "sine", 0.036, 25, "music");
      tone(v * 0.5, 0.32, "triangle", 0.024, 0, "music");
      if (bar % 4 === 0) tone(v * 1.5, 0.4, "sine", 0.014, 0, "music");
    }
  };
  tick();
  musicTimer = window.setInterval(tick, musicMode === "boss" ? 240 : musicMode === "hub" ? 320 : 280) as unknown as number;
}

function restartMusicClock() {
  if (musicTimer != null) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
  if (unlocked) startMusic();
}

/** Short boss intro hit (P1 audio) */
export function playUltStinger() {
  if (!unlocked) return;
  tone(196, 0.12, "sawtooth", 0.05, 0, "sfx", 800);
  tone(392, 0.18, "square", 0.04, 30, "sfx", 1200);
  tone(523, 0.25, "triangle", 0.035, 50, "sfx");
  noiseBurst(0.08, 0.04, 400);
}

export function playBossStinger() {
  if (!unlocked) return;
  tone(55, 0.35, "sawtooth", 0.08, 0, "sfx", 400);
  tone(82.41, 0.4, "square", 0.05, 40, "sfx", 600);
  tone(110, 0.5, "triangle", 0.04, 80, "sfx");
  noiseBurst(0.12, 0.06, 200);
}

export function setMusicMode(mode: typeof musicMode) {
  // layered sample beds under sequencer
  try {
    if (musicBus && unlocked) playBgmBed(mode as BgmMode, musicBus, musicIntensity);
  } catch { /* */ }

  if (musicMode === mode) return;
  musicMode = mode;
  if (musicBus) ramp(musicBus, musicModeGain() * 0.28, 0.12);
  restartMusicClock();
}

/** Drive SFX/music pitch from game time scale (call each frame from engine) */
export function setSimTimeScale(scale: number) {
  simTimeScale = Math.max(0.15, Math.min(1, scale <= 0 ? 0.15 : scale));
  // Soft-duck music a bit in deep bullet-time
  if (musicBus && unlocked) {
    const base = musicModeGain() * 0.28;
    const duck = simTimeScale < 0.9 ? 0.72 + simTimeScale * 0.28 : 1;
    try {
      musicBus.gain.setTargetAtTime(base * duck, ac()?.currentTime ?? 0, 0.05);
    } catch {
      /* */
    }
  }
}

export function getSimTimeScale() {
  return simTimeScale;
}

export function setMusicIntensity(v: number) {
  musicIntensity = Math.max(0, Math.min(1, v));
  try {
    setBgmBedIntensity(musicIntensity);
  } catch {
    /* */
  }
}

export function setMusicVolume(v: number) {
  if (musicBus) ramp(musicBus, clamp01(v) * 0.28 * musicModeGain());
}
export function setSfxVolume(v: number) {
  if (sfxBus) ramp(sfxBus, clamp01(v));
}
export function setMasterVolume(v: number) {
  if (master) ramp(master, clamp01(v));
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

export const sfx = {
  /** P1 PUSH85: per-weapon identity (Archero/Soul Knight class) */
  weaponShoot(weaponId?: string) {
    const w = weaponId || "pulse_rail";
    const bus = sfxBus;
    switch (w) {
      case "twin_blaster":
        tone(920 + Math.random() * 40, 0.028, "square", 0.024, -380);
        tone(640, 0.03, "square", 0.018, -200);
        tone(180, 0.04, "triangle", 0.012, -40);
        break;
      case "vulcan_smg":
        tone(1100 + Math.random() * 220, 0.02, "square", 0.018, -500);
        noiseBurst(0.02, 0.012, 2000);
        break;
      case "cryo_lance":
        tone(980, 0.06, "sine", 0.03, 180);
        tone(1400, 0.05, "sine", 0.016, 100);
        break;
      case "shard_shotgun":
        noiseBurst(0.05, 0.04, 900);
        tone(220, 0.06, "sawtooth", 0.035, -80);
        tone(140, 0.08, "triangle", 0.02, -40);
        break;
      case "rail_cannon":
        tone(160, 0.08, "sawtooth", 0.04, 300);
        tone(880, 0.06, "square", 0.03, -200);
        if (bus) playSample("laser", bus, 0, 0.65);
        break;
      case "acid_sprayer":
        noiseBurst(0.05, 0.03, 500);
        tone(340, 0.07, "triangle", 0.028, 60);
        break;
      case "nova_scatter":
        tone(520, 0.04, "square", 0.03, 200);
        tone(780, 0.05, "sine", 0.022, 150);
        tone(1040, 0.04, "sine", 0.016, 80);
        break;
      case "plasma_orb":
        tone(280, 0.09, "sine", 0.035, 120);
        tone(560, 0.07, "triangle", 0.022, 80);
        break;
      case "flame_jet":
        noiseBurst(0.06, 0.045, 700);
        tone(200, 0.07, "sawtooth", 0.032, 90);
        break;
      case "thunder_rod":
        tone(180, 0.05, "sawtooth", 0.04, 400);
        tone(1200, 0.04, "square", 0.028, -300);
        noiseBurst(0.03, 0.025, 1800);
        break;
      case "vortex_blade":
        tone(400, 0.06, "sawtooth", 0.03, 200);
        tone(700, 0.05, "triangle", 0.02, 100);
        break;
      default:
        // pulse_rail
        if (bus && playSample("laser", bus, 0, 0.55)) {
          tone(200 + Math.random() * 50, 0.03, "triangle", 0.01, -50);
          return;
        }
        tone(780 + Math.random() * 180, 0.035, "square", 0.026, -420);
        tone(200 + Math.random() * 50, 0.045, "triangle", 0.016, -50);
    }
  },
  shoot(weaponId?: string) {
    if (weaponId) {
      this.weaponShoot(weaponId);
      return;
    }
    if (sfxBus && playSample("laser", sfxBus, 0, 0.55)) {
      tone(200 + Math.random() * 50, 0.03, "triangle", 0.01, -50);
      return;
    }
    tone(780 + Math.random() * 180, 0.035, "square", 0.026, -420);
    tone(200 + Math.random() * 50, 0.045, "triangle", 0.016, -50);
  },
  enemyShoot(kind?: string) {
    if (kind === "sniper" || kind === "boss") {
      tone(160, 0.08, "sawtooth", 0.04, 200);
      tone(900, 0.05, "square", 0.022, -300);
      noiseBurst(0.04, 0.03, 1500);
    } else if (kind === "grenadier") {
      tone(120, 0.1, "triangle", 0.04, -40);
      noiseBurst(0.06, 0.035, 400);
    } else if (kind === "frost") {
      tone(880, 0.07, "sine", 0.03, 200);
      tone(1320, 0.05, "sine", 0.018, 100);
    } else if (kind === "pyro" || kind === "flame") {
      noiseBurst(0.07, 0.04, 600);
      tone(180, 0.08, "sawtooth", 0.03, 80);
    } else {
      tone(420 + Math.random() * 80, 0.04, "square", 0.022, -200);
    }
  },
  hit() {
    if (sfxBus && playSample("hit", sfxBus, 0, 0.7)) return;
    tone(190 + Math.random() * 50, 0.05, "triangle", 0.048, -90);
    noiseBurst(0.032, 0.028, 1000);
  },
  crit() {
    if (sfxBus && playSample("crit", sfxBus, 0, 0.75)) return;
    tone(660, 0.08, "sawtooth", 0.048, 220);
    tone(990, 0.1, "square", 0.028, 120);
    tone(1320, 0.06, "sine", 0.02, 80);
    duckMusic(80, 0.7);
  },
  kill() {
    if (sfxBus && playSample("explode", sfxBus, 0, 0.55)) return;
    tone(170, 0.1, "sawtooth", 0.05, -130);
    noiseBurst(0.09, 0.04, 700);
    tone(90, 0.12, "sine", 0.04, -30);
  },
  levelUp() {
    if (sfxBus && playSample("levelup", sfxBus, 0, 0.7)) return;
    tone(440, 0.09, "square", 0.05);
  },
  coin() {
    if (sfxBus && playSample("coin", sfxBus, 0, 0.65)) return;
    tone(1200, 0.06, "square", 0.03, 400);
    tone(1800, 0.08, "sine", 0.02, 200);
  },
  pickup() {
    if (sfxBus && playSample("pickup", sfxBus, 0, 0.6)) return;
    tone(700, 0.07, "sine", 0.04, 300);
  },
  clear() {
    setMusicMode("victory");
    tone(523, 0.11, "square", 0.05);
    setTimeout(() => tone(659, 0.11, "square", 0.05), 85);
    setTimeout(() => tone(784, 0.16, "square", 0.06), 170);
    setTimeout(() => tone(1046, 0.2, "sine", 0.04), 260);
    setTimeout(() => setMusicMode("combat"), 1600);
  },
  hurt() {
    tone(130, 0.16, "sawtooth", 0.07, -70);
    noiseBurst(0.11, 0.05, 500);
    duckMusic(140, 0.5);
  },
  portal() {
    if (sfxBus && playSample("portal", sfxBus, 0, 0.7)) return;
    tone(200, 0.2, "sine", 0.04, 100);
  },
  click() {
    if (sfxBus && playSample("ui", sfxBus, 0, 0.45)) return;
    tone(880, 0.04, "square", 0.02);
  },
  gameOver() {
    setMusicMode("hub");
    tone(280, 0.2, "sawtooth", 0.06, -160);
    setTimeout(() => tone(170, 0.35, "sawtooth", 0.07, -90), 110);
  },
  boss() {
    if (sfxBus && playSample("boss_sting", sfxBus, 0, 0.85)) {
      playSample("kick", sfxBus, 0.05, 0.7);
      return;
    }
    tone(55, 0.4, "sawtooth", 0.06);
    tone(110, 0.35, "square", 0.04);
    noiseBurst(0.2, 0.05, 200);
  },
  bossSlam() {
    noiseBurst(0.18, 0.09, 120);
    tone(48, 0.35, "sine", 0.1, 8);
    tone(90, 0.2, "sawtooth", 0.06, -20);
    duckMusic(250, 0.35);
  },
  bossEnrage() {
    setMusicIntensity(0.95);
    tone(110, 0.25, "sawtooth", 0.08, 200);
    tone(220, 0.2, "square", 0.05, 300);
    noiseBurst(0.2, 0.06, 800);
  },
  dash() {
    if (sfxBus && playSample("dash", sfxBus, 0, 0.65)) return;
    noiseBurst(0.08, 0.04, 1200);
  },
  laser() {
    tone(220, 0.14, "sawtooth", 0.048, 700);
    tone(880, 0.1, "square", 0.028, -240);
  },
  chest() {
    tone(520, 0.1, "square", 0.055, 200);
    setTimeout(() => tone(780, 0.14, "sine", 0.05, 120), 70);
    setTimeout(() => tone(1040, 0.1, "triangle", 0.03), 140);
  },
  upgrade() {
    tone(360, 0.07, "square", 0.045);
    setTimeout(() => tone(540, 0.09, "square", 0.045), 55);
    setTimeout(() => tone(720, 0.1, "sine", 0.04), 110);
  },
  warn() {
    tone(520, 0.08, "square", 0.04);
    setTimeout(() => tone(520, 0.08, "square", 0.04), 100);
  },
};
