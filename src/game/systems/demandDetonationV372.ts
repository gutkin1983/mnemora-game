/**
 * Demand Detonation · P0 P1 P2 · MNEMORA v3.72.0
 * Unique wedge — NOT Archero 2 clone.
 * Fantasy: "The run remembers you. Your ghost keeps shooting."
 *
 * P0 Echo Cinema · One Perfect Dash
 * P1 Memory Debt · Ghost Duel (async)
 * P2 Echo Signature share card
 */
import { track } from "../../lib/analytics";
import type { MetaSave } from "../types";

export const DEMAND = {
  version: "3.72.0",
  codename: "demand-detonation",
  fantasy: "The run remembers you",
  antiClone: "No gear gacha · No energy wall · Echo is the build",
  packs: ["P0_CINEMA", "P0_PERFECT_DASH", "P1_MEMORY_DEBT", "P1_GHOST_DUEL", "P2_SIGNATURE"] as const,
} as const;

/* ─── P0 One Perfect Dash ─── */

export const PERFECT_DASH = {
  /** Once per run */
  perRun: 1,
  /** Spawns this many ghosts in a fan */
  ghostCount: 3,
  /** Life multiplier vs normal echo */
  lifeMul: 1.85,
  /** Fire rate mul (lower interval = faster) */
  fireIntervalMul: 0.72,
  /** Short invuln bonus seconds */
  invulnBonus: 0.12,
  label: "PERFECT DASH",
  teach: "PERFECT ready · double-tap DASH",
  color: "#f0abfc",
} as const;

export type PerfectDashState = {
  remaining: number;
  used: number;
  armed: boolean;
  lastDashAt: number;
  /** double-tap window ms */
  doubleTapMs: number;
};

export function createPerfectDash(): PerfectDashState {
  return {
    remaining: PERFECT_DASH.perRun,
    used: 0,
    armed: true,
    lastDashAt: 0,
    doubleTapMs: 280,
  };
}

/** Returns true if this dash should be Perfect (double-tap while remaining) */
export function tryConsumePerfectDash(state: PerfectDashState, now = Date.now()): {
  state: PerfectDashState;
  isPerfect: boolean;
} {
  if (state.remaining <= 0) {
    return { state: { ...state, armed: false }, isPerfect: false };
  }
  const dt = now - (state.lastDashAt || 0);
  const isDouble = state.lastDashAt > 0 && dt > 40 && dt <= state.doubleTapMs;
  if (isDouble) {
    return {
      state: {
        ...state,
        remaining: state.remaining - 1,
        used: state.used + 1,
        armed: false,
        lastDashAt: now,
      },
      isPerfect: true,
    };
  }
  return { state: { ...state, lastDashAt: now }, isPerfect: false };
}

export function perfectDashGhostOffsets(facingX: number, facingY: number): { ox: number; oy: number; fx: number; fy: number }[] {
  const ang = Math.atan2(facingY, facingX);
  const spreads = [-0.45, 0, 0.45];
  return spreads.map((s, i) => {
    const a = ang + s;
    return {
      ox: Math.cos(a + Math.PI) * (12 + i * 4),
      oy: Math.sin(a + Math.PI) * (12 + i * 4),
      fx: Math.cos(a),
      fy: Math.sin(a),
    };
  });
}

/* ─── P0 Echo Cinema ─── */

export type CinemaBeat = {
  t: number;
  kind: "dash" | "kill" | "perfect" | "boss" | "death" | "clear";
  x: number;
  y: number;
  label?: string;
  color?: string;
};

export type EchoCinemaReel = {
  stage: number;
  kills: number;
  dashes: number;
  perfects: number;
  beats: CinemaBeat[];
  grade: string;
  tagline: string;
};

const MAX_BEATS = 24;

export function createCinemaReel(stage: number): EchoCinemaReel {
  return {
    stage,
    kills: 0,
    dashes: 0,
    perfects: 0,
    beats: [],
    grade: "C",
    tagline: DEMAND.fantasy,
  };
}

export function cinemaPush(
  reel: EchoCinemaReel,
  beat: Omit<CinemaBeat, "t">,
  t = performance.now?.() || Date.now(),
): EchoCinemaReel {
  const beats = [...reel.beats, { ...beat, t }].slice(-MAX_BEATS);
  let kills = reel.kills;
  let dashes = reel.dashes;
  let perfects = reel.perfects;
  if (beat.kind === "kill") kills += 1;
  if (beat.kind === "dash") dashes += 1;
  if (beat.kind === "perfect") perfects += 1;
  return { ...reel, beats, kills, dashes, perfects };
}

export function cinemaFinalize(reel: EchoCinemaReel, stage: number, totalKills: number): EchoCinemaReel {
  const score = totalKills * 2 + reel.perfects * 15 + reel.dashes * 1 + (stage >= 5 ? 20 : 0);
  const grade = score >= 120 ? "S" : score >= 80 ? "A" : score >= 45 ? "B" : score >= 20 ? "C" : "D";
  const tagline =
    reel.perfects > 0
      ? "Perfect Dash tore the room · the run remembers"
      : reel.dashes >= 5
        ? "Ghosts held the line"
        : "One more memory";
  return { ...reel, stage, kills: totalKills, grade, tagline };
}

export function cinemaShareText(reel: EchoCinemaReel): string {
  return (
    `MNEMORA · Echo Cinema ${reel.grade}\n` +
    `Stage ${reel.stage} · ${reel.kills} kills · ${reel.dashes} dashes · ${reel.perfects} perfect\n` +
    `${reel.tagline}\n` +
    `Your ghost keeps shooting. Looks ≠ Power.\n` +
    `#MNEMORA #EchoCinema #NotArchero`
  );
}

/** Canvas-free data URL via offscreen-like 2d (browser) */
export function paintEchoCinemaCard(reel: EchoCinemaReel): string {
  try {
    const W = 720;
    const H = 1280;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const ctx = c.getContext("2d");
    if (!ctx) return "";
    // background
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#0b1220");
    g.addColorStop(0.5, "#1a1030");
    g.addColorStop(1, "#0f172a");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // vignette rings
    for (let i = 0; i < 5; i++) {
      ctx.strokeStyle = `rgba(92,242,255,${0.08 + i * 0.03})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(W / 2, H * 0.42, 80 + i * 40, 0, Math.PI * 2);
      ctx.stroke();
    }
    // title
    ctx.fillStyle = "#5cf2ff";
    ctx.font = "bold 28px system-ui,sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("ECHO CINEMA", W / 2, 100);
    ctx.fillStyle = "#f0abfc";
    ctx.font = "black 96px system-ui,sans-serif";
    ctx.fillText(reel.grade, W / 2, 220);
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "bold 36px system-ui,sans-serif";
    ctx.fillText(`STAGE ${reel.stage}`, W / 2, 290);
    ctx.font = "28px system-ui,sans-serif";
    ctx.fillStyle = "#94a3b8";
    ctx.fillText(`${reel.kills} kills · ${reel.dashes} echoes · ${reel.perfects} perfect`, W / 2, 340);
    // beat constellation
    const beats = reel.beats.slice(-12);
    beats.forEach((b, i) => {
      const px = 120 + (i % 4) * 140;
      const py = 420 + Math.floor(i / 4) * 120;
      const col =
        b.kind === "perfect" ? "#f0abfc" : b.kind === "kill" ? "#fbbf24" : b.kind === "dash" ? "#5cf2ff" : "#c084fc";
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(px, py, b.kind === "perfect" ? 18 : 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "12px system-ui";
      ctx.fillText(b.kind.toUpperCase(), px, py + 36);
    });
    // tagline
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 26px system-ui,sans-serif";
    wrapText(ctx, reel.tagline, W / 2, 880, 560, 34);
    ctx.fillStyle = "#86efac";
    ctx.font = "bold 22px system-ui,sans-serif";
    ctx.fillText("Looks ≠ Power · Your ghost is the build", W / 2, 1040);
    ctx.fillStyle = "#5cf2ff";
    ctx.font = "bold 32px system-ui,sans-serif";
    ctx.fillText("MNEMORA", W / 2, 1140);
    ctx.fillStyle = "#64748b";
    ctx.font = "16px system-ui,sans-serif";
    ctx.fillText(DEMAND.antiClone, W / 2, 1185);
    return c.toDataURL("image/png");
  } catch {
    return "";
  }
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxW: number,
  lh: number,
) {
  const words = text.split(" ");
  let line = "";
  let yy = y;
  for (const w of words) {
    const test = line + w + " ";
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line.trim(), x, yy);
      line = w + " ";
      yy += lh;
    } else line = test;
  }
  ctx.fillText(line.trim(), x, yy);
}

/* ─── P1 Memory Debt ─── */

export type MemoryDebt = {
  active: boolean;
  fromStage: number;
  roomName: string;
  enemyMul: number;
  rewardMul: number;
  patternHint: string;
  createdAt: number;
  /** day key */
  day: string;
};

const LS_DEBT = "mnemora_memory_debt_v372";

function dayKey(d = new Date()): string {
  return `${d.getUTCFullYear()}-${d.getUTCMonth()}-${d.getUTCDate()}`;
}

export function loadMemoryDebt(): MemoryDebt | null {
  try {
    const raw = localStorage.getItem(LS_DEBT);
    if (!raw) return null;
    const m = JSON.parse(raw) as MemoryDebt;
    // expire after 2 days
    if (Date.now() - m.createdAt > 86400000 * 2) return null;
    return m;
  } catch {
    return null;
  }
}

export function saveMemoryDebt(d: MemoryDebt | null): void {
  try {
    if (!d) localStorage.removeItem(LS_DEBT);
    else localStorage.setItem(LS_DEBT, JSON.stringify(d));
  } catch {
    /* */
  }
}

/** On death — bank a debt room for tomorrow / next session */
export function bankMemoryDebt(stage: number, kills: number, deathSource: string): MemoryDebt {
  const rooms = ["Your Last Stand", "Unfinished Echo", "Debt Corridor", "Almost Boss Hall", "Scar Room"];
  const roomName = rooms[Math.min(rooms.length - 1, Math.max(0, stage - 1))]!;
  const debt: MemoryDebt = {
    active: true,
    fromStage: stage,
    roomName,
    enemyMul: 1.08 + Math.min(0.2, stage * 0.02),
    rewardMul: 1.35 + Math.min(0.4, kills * 0.005),
    patternHint: deathSource ? `Died to ${deathSource} · pattern waits` : "The room remembers how you fell",
    createdAt: Date.now(),
    day: dayKey(),
  };
  saveMemoryDebt(debt);
  track("memory_debt_bank", { stage, kills });
  return debt;
}

export function consumeMemoryDebt(): MemoryDebt | null {
  const d = loadMemoryDebt();
  if (!d?.active) return null;
  saveMemoryDebt(null);
  track("memory_debt_consume", { stage: d.fromStage });
  return d;
}

export function memoryDebtHomeCard(): {
  show: boolean;
  title: string;
  body: string;
  cta: string;
} {
  const d = loadMemoryDebt();
  if (!d?.active) {
    return { show: false, title: "", body: "", cta: "" };
  }
  return {
    show: true,
    title: "MEMORY DEBT",
    body: `${d.roomName} · ×${d.rewardMul.toFixed(2)} loot · ${d.patternHint}`,
    cta: "ENTER DEBT ROOM",
  };
}

/* ─── P1 Ghost Duel (async) ─── */

export type GhostDuelGhost = {
  name: string;
  dashPattern: number[]; // timings 0..1 in a 8s loop
  aggressiveness: number;
  stage: number;
  title: string;
};

export type GhostDuelResult = {
  won: boolean;
  youScore: number;
  foeScore: number;
  foeName: string;
  line: string;
};

const LS_DUEL = "mnemora_ghost_duel_v372";

export function weeklyGhostRival(now = new Date()): GhostDuelGhost {
  const week = Math.ceil(((now.getTime() - new Date(now.getFullYear(), 0, 1).getTime()) / 86400000 + 1) / 7);
  const rivals: GhostDuelGhost[] = [
    { name: "MIRROR_ACE", dashPattern: [0.1, 0.25, 0.4, 0.55, 0.7, 0.88], aggressiveness: 0.9, stage: 8, title: "Weekly Ace Echo" },
    { name: "SLOW_BLADE", dashPattern: [0.2, 0.5, 0.8], aggressiveness: 0.55, stage: 6, title: "Patient Ghost" },
    { name: "STORM_KID", dashPattern: [0.05, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9], aggressiveness: 1, stage: 7, title: "Dash Storm" },
    { name: "BOSS_HUNTER", dashPattern: [0.12, 0.35, 0.62, 0.85], aggressiveness: 0.75, stage: 9, title: "Throne Rival" },
  ];
  return rivals[week % rivals.length]!;
}

/** Simulate duel from local pattern quality (no server) */
export function resolveGhostDuel(meta: MetaSave, rival = weeklyGhostRival()): GhostDuelResult {
  const yourDash = meta.echoDashCount || 0;
  const yourStage = meta.bestStage || 1;
  const yourKills = meta.totalKills || 0;
  // score: mastery of echo + progress
  const youScore = Math.round(yourStage * 12 + Math.min(80, yourDash * 0.4) + Math.min(40, yourKills * 0.08) + Math.random() * 15);
  const foeScore = Math.round(rival.stage * 11 + rival.dashPattern.length * 8 + rival.aggressiveness * 25 + Math.random() * 12);
  const won = youScore >= foeScore;
  const line = won
    ? `You out-echoed ${rival.name}. Share it.`
    : `${rival.name} still owns this seed. Study their rhythm.`;
  try {
    localStorage.setItem(LS_DUEL, JSON.stringify({ youScore, foeScore, won, at: Date.now(), rival: rival.name }));
  } catch {
    /* */
  }
  track("ghost_duel", { won, youScore, foeScore, rival: rival.name });
  return { won, youScore, foeScore, foeName: rival.name, line };
}

export function ghostDuelCard(): {
  title: string;
  rival: string;
  blurb: string;
  cta: string;
} {
  const r = weeklyGhostRival();
  return {
    title: "GHOST DUEL",
    rival: `${r.title} · ${r.name}`,
    blurb: "Async · your Echo mastery vs weekly rival ghost · no live PvP",
    cta: "DUEL THEIR ECHO",
  };
}

/* ─── P2 Echo Signature ─── */

export type EchoSignature = {
  hash: string;
  rhythm: number[]; // 8 bins 0..1 intensity
  color: string;
  title: string;
  subtitle: string;
};

export function buildEchoSignature(meta: MetaSave, reel?: EchoCinemaReel | null): EchoSignature {
  const dashes = meta.echoDashCount || 0;
  const stage = meta.bestStage || 1;
  const kills = meta.totalKills || 0;
  const seed = `${dashes}-${stage}-${kills}-${reel?.perfects || 0}`;
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  const rhythm = Array.from({ length: 8 }, (_, i) => {
    const v = ((h >> (i * 3)) & 7) / 7;
    return Math.round(v * 100) / 100;
  });
  const colors = ["#5cf2ff", "#f0abfc", "#fbbf24", "#86efac", "#fb7185"];
  const color = colors[h % colors.length]!;
  const titles = ["Pulse Weaver", "Afterimage Ace", "Debt Walker", "Throne Whisper", "Seed Ghost"];
  return {
    hash: h.toString(16).padStart(8, "0"),
    rhythm,
    color,
    title: titles[h % titles.length]!,
    subtitle: `SIG ${h.toString(16).slice(0, 4).toUpperCase()} · ${dashes} echoes career`,
  };
}

export function paintEchoSignatureCard(sig: EchoSignature, meta: MetaSave): string {
  try {
    const W = 720;
    const H = 900;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const ctx = c.getContext("2d");
    if (!ctx) return "";
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = sig.color;
    ctx.lineWidth = 6;
    ctx.strokeRect(24, 24, W - 48, H - 48);
    ctx.fillStyle = sig.color;
    ctx.font = "bold 22px system-ui";
    ctx.textAlign = "center";
    ctx.fillText("ECHO SIGNATURE", W / 2, 80);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "black 48px system-ui";
    ctx.fillText(sig.title, W / 2, 160);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "20px system-ui";
    ctx.fillText(sig.subtitle, W / 2, 200);
    // rhythm bars
    const barW = 48;
    const gap = 24;
    const totalW = sig.rhythm.length * barW + (sig.rhythm.length - 1) * gap;
    let x0 = (W - totalW) / 2;
    sig.rhythm.forEach((r, i) => {
      const bh = 40 + r * 280;
      ctx.fillStyle = sig.color;
      ctx.globalAlpha = 0.35 + r * 0.65;
      ctx.fillRect(x0 + i * (barW + gap), 520 - bh, barW, bh);
      ctx.globalAlpha = 1;
    });
    // constellation path
    ctx.strokeStyle = sig.color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    sig.rhythm.forEach((r, i) => {
      const x = x0 + i * (barW + gap) + barW / 2;
      const y = 560 + (1 - r) * 80;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "18px system-ui";
    ctx.fillText(`Best S${meta.bestStage || 1} · ${(meta.totalKills || 0)} kills`, W / 2, 720);
    ctx.fillStyle = "#86efac";
    ctx.font = "bold 20px system-ui";
    ctx.fillText("Looks ≠ Power · Skill is the skin", W / 2, 780);
    ctx.fillStyle = sig.color;
    ctx.font = "bold 28px system-ui";
    ctx.fillText("MNEMORA", W / 2, 840);
    return c.toDataURL("image/png");
  } catch {
    return "";
  }
}

export function signatureShareText(sig: EchoSignature): string {
  return `My Echo Signature: ${sig.title} (${sig.hash})\nRhythm is my skin. Ghost keeps shooting.\n#MNEMORA #EchoSignature`;
}

/* ─── Home demand strip ─── */

export function demandHomeStrip(meta: MetaSave): {
  title: string;
  fantasy: string;
  perfectLine: string;
  debt: string;
  duel: string;
} {
  const debt = memoryDebtHomeCard();
  const duel = ghostDuelCard();
  return {
    title: "DEMAND · UNIQUE",
    fantasy: DEMAND.fantasy,
    perfectLine: "Perfect Dash · double-tap once per run",
    debt: debt.show ? debt.title + " ready" : "Fall once · debt room waits",
    duel: duel.rival,
  };
}

export function trackDemand(id: string, data?: Record<string, unknown>): void {
  track("demand_detonation", { id, v: DEMAND.version, ...data });
}
