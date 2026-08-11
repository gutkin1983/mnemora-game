/**
 * Deep-10 creative pack · MNEMORA v3.51.0
 * From 10 lab tests → 10 deep systems (loop-safe, fair mon intact)
 *
 * P1 Echo Resonance Chord
 * P2 Scar Constellation Navigator
 * P3 Weapon Mood Ring
 * P4 Quiet Room Lottery
 * P5 Almost Reliquary Shards
 * P6 Style Shadow Coach
 * P7 Soft Pulse (data helpers)
 * P8 Threat Whisper Lines
 * P9 Death Ecology Weather
 * P10 Ops Investor Share Card
 */
import { track } from "../../lib/analytics";
import type { EcoNode } from "./omegaPack";
import { loadEcology, weaponAffinity } from "./omegaPack";
import type { PlayerStyle } from "./omegaPack";
import { GAME_IDENTITY } from "../config";
import { BRAND } from "../brand";

export const DEEP10 = {
  version: "3.51.0",
  items: [
    "echo_chord",
    "scar_constellation",
    "weapon_mood_ring",
    "quiet_room",
    "reliquary",
    "style_coach",
    "soft_pulse",
    "threat_whisper",
    "eco_weather",
    "ops_share_card",
  ] as const,
} as const;

/* ─── P1 Echo Resonance Chord ─── */

const NOTES = ["C", "E", "G", "B♭", "D"] as const;

export type EchoChordState = {
  notes: string[];
  chordReady: boolean;
  bloomT: number;
  lastNote: string;
};

export function createEchoChord(): EchoChordState {
  return { notes: [], chordReady: false, bloomT: 0, lastNote: "" };
}

export function pushEchoNote(s: EchoChordState, killIndex: number): EchoChordState {
  const note = NOTES[killIndex % NOTES.length]!;
  const notes = [...s.notes, note].slice(-5);
  const chordReady = notes.length >= 3;
  if (chordReady) {
    track("echo_chord", { n: notes.length, note });
  }
  return {
    notes,
    chordReady,
    bloomT: chordReady ? 0.55 : s.bloomT,
    lastNote: note,
  };
}

export function tickEchoChord(s: EchoChordState, dt: number): EchoChordState {
  if (s.bloomT <= 0) return s.chordReady ? { ...s, chordReady: false } : s;
  const bloomT = Math.max(0, s.bloomT - dt);
  return { ...s, bloomT, chordReady: bloomT > 0 ? s.chordReady : false };
}

export function echoChordLabel(s: EchoChordState): string {
  if (!s.notes.length) return "";
  if (s.bloomT > 0) return `CHORD · ${s.notes.slice(-3).join("–")}`;
  return `NOTE ${s.lastNote}`;
}

/* ─── P2 Scar Constellation ─── */

export type ConstellationEdge = {
  a: string;
  b: string;
  story: string;
};

export type Constellation = {
  nodes: EcoNode[];
  edges: ConstellationEdge[];
  title: string;
  focusHint: string;
};

const STORIES: Record<string, string> = {
  "scoped-boss": "The scope found a crown",
  "swarm-elite": "Packs taught you patience",
  "boss-echo": "You died learning the dash",
  "scoped-swarm": "Long shot into the crowd",
  "elite-hazard": "Marked then burned",
  "echo-scoped": "Ghost met the rail",
};

export function buildConstellation(nodes?: EcoNode[]): Constellation {
  const list = (nodes || loadEcology()).slice(-8);
  const edges: ConstellationEdge[] = [];
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      const a = list[i]!;
      const b = list[j]!;
      if (Math.hypot(a.x - b.x, a.y - b.y) < 0.42) {
        const key = `${a.kind}-${b.kind}`;
        const rev = `${b.kind}-${a.kind}`;
        edges.push({
          a: a.id,
          b: b.id,
          story: STORIES[key] || STORIES[rev] || `${a.label} · ${b.label}`,
        });
      }
    }
  }
  const top = [...list].sort((x, y) => y.count - x.count)[0];
  return {
    nodes: list,
    edges: edges.slice(0, 12),
    title: top ? `CONSTELLATION · ${top.label.toUpperCase()}` : "EMPTY SKY",
    focusHint: top ? `Director leans ${top.kind}` : "Die to etch stars",
  };
}

/* ─── P3 Weapon Mood Ring ─── */

export type MoodRing = {
  verb: string;
  loves: string[];
  hates: string[];
  color: string;
  tip: string;
  angle: number;
};

export function weaponMoodRing(weaponId: string, time = 0): MoodRing {
  const a = weaponAffinity(weaponId);
  return {
    verb: a.verb,
    loves: a.loves.slice(0, 3),
    hates: a.hates.slice(0, 2),
    color: a.color,
    tip: a.tip,
    angle: time * 0.7,
  };
}

export function moodRingHudLine(m: MoodRing): string {
  return `${m.verb} · ♥${m.loves[0] || "—"} · ✕${m.hates[0] || "—"}`;
}

/* ─── P4 Quiet Room Lottery ─── */

export function shouldQuietRoom(stage: number, seed: number): boolean {
  if (stage <= 2) return false;
  // ~8% after stage 3, deterministic per stage+seed
  const h = Math.imul(stage ^ seed, 2654435761) >>> 0;
  return h % 100 < 8;
}

export const QUIET_ROOM = {
  silenceSec: 1.65,
  banner: "QUIET ROOM",
  blurb: "Hold breath · then chaos",
} as const;

/* ─── P5 Almost Reliquary ─── */

export type RelicShard = {
  id: string;
  label: string;
  color: string;
  born: number;
};

export function makeRelicShard(label: string): RelicShard {
  return {
    id: `rs_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
    label,
    color: label.includes("ECHO") ? "#3dd9d4" : label.includes("GHOST") ? "#e0f2fe" : "#e85d8c",
    born: Date.now(),
  };
}

const RELIC_KEY = "mnemora_reliquary_v1";

export function loadReliquary(): RelicShard[] {
  try {
    return JSON.parse(localStorage.getItem(RELIC_KEY) || "[]") as RelicShard[];
  } catch {
    return [];
  }
}

export function bankRelic(label: string): RelicShard[] {
  const list = [...loadReliquary(), makeRelicShard(label)].slice(-16);
  try {
    localStorage.setItem(RELIC_KEY, JSON.stringify(list));
  } catch {
    /* */
  }
  track("reliquary_bank", { label });
  return list;
}

/* ─── P6 Style Shadow Coach ─── */

const COACH: Record<PlayerStyle, string> = {
  rusher: "You are RUSHER — don't greed elites without dash exit",
  kiter: "You are KITER — close distance on snipers, don't freeze",
  dasher: "You are DASHER — dive packs, echo cleans the trail",
  greedy: "You are GREEDY — loot after clear, not mid-swarm",
  balanced: "Style forming — the run is still reading you",
};

const COACH_KEY = "mnemora_style_coach_seen_v1";

export function styleCoachLine(style: PlayerStyle): string {
  return COACH[style] || COACH.balanced;
}

export function shouldShowStyleCoach(style: string): boolean {
  try {
    const seen = localStorage.getItem(COACH_KEY) || "";
    return seen !== style;
  } catch {
    return true;
  }
}

export function markStyleCoach(style: string): void {
  try {
    localStorage.setItem(COACH_KEY, style);
  } catch {
    /* */
  }
}

/* ─── P8 Threat Whisper ─── */

export function threatWhisper(label: string, form: number): string {
  const L = (label || "").toUpperCase();
  if (L.includes("STEAMROLL") || form >= 3) return "The room noticed your speed · pressure rises";
  if (L.includes("RISING")) return "Something in the dark is matching your pace";
  if (L.includes("SUPPORT") || form <= -2) return "The run softens · learn, then strike";
  if (L.includes("EASE")) return "Breathing room · don't waste the calm";
  return "Threat holds · fair and watching";
}

/* ─── P9 Ecology Weather ─── */

export type EcoWeather = {
  kind: string;
  wash: string;
  alpha: number;
  label: string;
};

export function ecologyWeather(nodes?: EcoNode[]): EcoWeather {
  const list = nodes || loadEcology();
  if (!list.length) {
    return { kind: "clear", wash: "#3dd9d4", alpha: 0.04, label: "Clear sky" };
  }
  const top = [...list].sort((a, b) => b.count - a.count)[0]!;
  const map: Record<string, { wash: string; label: string }> = {
    scoped: { wash: "#fde047", label: "Gold mist · Scoped weather" },
    swarm: { wash: "#a3e635", label: "Green static · Swarm weather" },
    elite: { wash: "#fb923c", label: "Ember haze · Elite weather" },
    boss: { wash: "#f43f5e", label: "Crimson dusk · Boss weather" },
    hazard: { wash: "#f97316", label: "Heat shimmer · Hazard weather" },
    echo: { wash: "#3dd9d4", label: "Cyan drift · Echo weather" },
    other: { wash: "#a78bfa", label: "Violet dust · Scar weather" },
  };
  const m = map[top.kind] || map.other!;
  return {
    kind: top.kind,
    wash: m.wash,
    alpha: Math.min(0.14, 0.05 + top.count * 0.015),
    label: m.label,
  };
}

/* ─── P10 Ops Investor Share Card ─── */

export function paintOpsShareCard(opts: {
  label: string;
  score: number;
  green: boolean;
  markets: string;
  version: string;
}): string {
  const W = 1200;
  const H = 675;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#0c1210");
  g.addColorStop(0.5, "#152028");
  g.addColorStop(1, "#1a1020");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = BRAND.color.accent;
  ctx.font = "800 28px Orbitron, system-ui, sans-serif";
  ctx.fillText(GAME_IDENTITY.title, 64, 72);
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.font = "600 18px system-ui, sans-serif";
  ctx.fillText("SOFT LAUNCH LIVE CARD · " + opts.version, 64, 104);

  const col =
    opts.label === "GREEN" ? "#34d399" : opts.label === "YELLOW" ? "#fbbf24" : "#f87171";
  ctx.fillStyle = col;
  ctx.font = "800 120px Orbitron, system-ui, sans-serif";
  ctx.fillText(opts.label, 64, 280);
  ctx.fillStyle = "#f2f5f0";
  ctx.font = "800 64px Orbitron, system-ui, sans-serif";
  ctx.fillText(`${opts.score}/100`, 64, 370);

  ctx.fillStyle = opts.green ? "#34d399" : "#8fa096";
  ctx.font = "700 28px system-ui, sans-serif";
  ctx.fillText(opts.green ? "GREEN LIGHT · SCALE READY" : "HOLD SCALE · SOFT ONLY", 64, 430);

  ctx.fillStyle = "rgba(255,255,255,0.7)";
  ctx.font = "600 22px system-ui, sans-serif";
  ctx.fillText("Markets " + opts.markets, 64, 500);
  ctx.fillText(GAME_IDENTITY.tagline, 64, 560);
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.font = "600 16px system-ui, sans-serif";
  ctx.fillText("Fair mon · Echo memory · Investor ops card", 64, 620);

  // mark
  ctx.strokeStyle = BRAND.color.accent;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(W - 140, 120, 48, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = BRAND.color.accent;
  ctx.font = "800 36px Orbitron, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("M", W - 140, 132);
  ctx.textAlign = "left";

  track("ops_share_card", { label: opts.label, score: opts.score, green: opts.green ? 1 : 0 });
  return c.toDataURL("image/png");
}

export function deep10Panel(): string {
  return `DEEP10 ${DEEP10.version} · ${DEEP10.items.length} systems`;
}
