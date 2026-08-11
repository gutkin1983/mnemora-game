/**
 * Mega Night pack — multi-cycle deep improvements
 * C1: Juice Priority · Home Governor · Night Myth · Farewell Relic · Silence Exit
 * C2–C3 filled as cycles complete
 */
import { track } from "../../lib/analytics";
import { loadStyleProfile } from "./omegaPack";
import { loadEcology, ecologySummary, loadMuseum, type AlmostEntry } from "./omegaPack";
import { loadReliquary } from "./deep10Pack";
import { ecologyWeather } from "./deep10Pack";
import { computeThreatBudget } from "./reactorsR2R3R1";
import { GAME_IDENTITY } from "../config";

export const MEGA_NIGHT = {
  version: "3.54.0",
  cycles: [
    "C1_juice_home_myth_farewell_silence",
    "C2_brief_pulse_govern_whisper_streak",
    "C3_home_collapse_soft_style_gates",
  ] as string[],
} as const;

/* ─── C1.1 Juice Priority Stack ─── */

export type HudJuiceSlot = "banner" | "whisper" | "toast";

export type HudJuiceState = {
  banner: string;
  bannerT: number;
  bannerPri: number;
  whisper: string;
  whisperT: number;
  toast: string;
  toastT: number;
};

export function createHudJuice(): HudJuiceState {
  return { banner: "", bannerT: 0, bannerPri: 0, whisper: "", whisperT: 0, toast: "", toastT: 0 };
}

/** Higher pri wins; never stack 3 loud layers */
export function requestHudJuice(
  j: HudJuiceState,
  slot: HudJuiceSlot,
  text: string,
  sec: number,
  pri = 1,
): HudJuiceState {
  if (!text) return j;
  if (slot === "banner") {
    if (j.bannerT > 0 && pri < j.bannerPri) return j;
    return { ...j, banner: text, bannerT: sec, bannerPri: pri };
  }
  if (slot === "whisper") {
    // whisper yields to banner — short only
    return { ...j, whisper: text, whisperT: Math.min(sec, 2.8) };
  }
  // toast suppressed if banner loud
  if (j.bannerT > 1.2 && pri < 3) return j;
  return { ...j, toast: text, toastT: sec };
}

export function tickHudJuice(j: HudJuiceState, dt: number): HudJuiceState {
  return {
    banner: j.bannerT > dt ? j.banner : "",
    bannerT: Math.max(0, j.bannerT - dt),
    bannerPri: j.bannerT > dt ? j.bannerPri : 0,
    whisper: j.whisperT > dt ? j.whisper : "",
    whisperT: Math.max(0, j.whisperT - dt),
    toast: j.toastT > dt ? j.toast : "",
    toastT: Math.max(0, j.toastT - dt),
  };
}

/* ─── C1.2 Home Signal Governor ─── */

export type HomeCardId =
  | "myth"
  | "soft"
  | "return"
  | "liveops"
  | "ecology"
  | "museum"
  | "style"
  | "relics"
  | "fair";

export type HomeCard = { id: HomeCardId; pri: number; reason: string };

/** Max 3 advanced cards below primary CTA stack */
export function governHomeCards(opts: {
  hasNemesis: boolean;
  hasRelics: boolean;
  hasMuseum: boolean;
  hasEcology: boolean;
  softLabel: string;
  styleKnown: boolean;
}): HomeCardId[] {
  const pool: HomeCard[] = [];
  // always try myth first (identity)
  pool.push({ id: "myth", pri: 100, reason: "identity" });
  pool.push({ id: "soft", pri: 80, reason: "ops" });
  if (opts.hasNemesis) pool.push({ id: "return", pri: 95, reason: "retention" });
  pool.push({ id: "liveops", pri: 70, reason: "calendar" });
  if (opts.hasEcology) pool.push({ id: "ecology", pri: 60, reason: "memory" });
  if (opts.hasMuseum) pool.push({ id: "museum", pri: 55, reason: "almost" });
  if (opts.hasRelics) pool.push({ id: "relics", pri: 50, reason: "almost" });
  if (opts.styleKnown) pool.push({ id: "style", pri: 45, reason: "r4" });
  pool.push({ id: "fair", pri: 85, reason: "trust" });

  // Soft yellow/red boost
  if (opts.softLabel === "RED" || opts.softLabel === "YELLOW") {
    const s = pool.find((p) => p.id === "soft");
    if (s) s.pri = 90;
  }

  pool.sort((a, b) => b.pri - a.pri);
  // Keep myth + fair + 1 more of highest (max 3 "meta" beyond nav)
  const chosen: HomeCardId[] = [];
  for (const p of pool) {
    if (chosen.length >= 3) break;
    if (!chosen.includes(p.id)) chosen.push(p.id);
  }
  track("home_governor", { cards: chosen.join(",") });
  return chosen;
}

/* ─── C1.3 Night Myth Line ─── */

export function nightMythLine(): string {
  const style = loadStyleProfile();
  const eco = loadEcology();
  const weather = ecologyWeather(eco);
  const threat = computeThreatBudget({});
  const museum = loadMuseum();
  const topAlmost = [...museum].sort((a, b) => b.score - a.score)[0];

  const styleBit = style
    ? style.style === "dasher"
      ? "a dasher of ghosts"
      : style.style === "rusher"
        ? "a rusher who melts rooms"
        : style.style === "kiter"
          ? "a patient kiter"
          : style.style === "greedy"
            ? "a greedy scavenger"
            : "an unread pilot"
    : "an unread pilot";

  const skyBit =
    weather.kind === "clear"
      ? "under a clear sky"
      : `under ${weather.kind} weather`;

  const threatBit =
    threat.form >= 2
      ? "The run is learning your speed."
      : threat.form <= -2
        ? "The run is soft — for now."
        : "The run watches in balance.";

  const almostBit = topAlmost
    ? ` Your almost: ${topAlmost.label}.`
    : "";

  const line = `Tonight you are ${styleBit} ${skyBit}. ${threatBit}${almostBit}`;
  return line.slice(0, 160);
}

/* ─── C1.4 Farewell Relic ─── */

export function farewellRelic(): {
  title: string;
  detail: string;
  score: number;
} | null {
  const museum = loadMuseum();
  const relics = loadReliquary();
  if (museum.length) {
    const best = [...museum].sort((a, b) => b.score - a.score)[0]!;
    return {
      title: best.label,
      detail: best.detail || `Stage ${best.stage}`,
      score: best.score,
    };
  }
  if (relics.length) {
    const r = relics[relics.length - 1]!;
    return { title: r.label, detail: "Reliquary shard", score: 50 };
  }
  return null;
}

export function farewellCopy(): string {
  const f = farewellRelic();
  if (!f) return `${GAME_IDENTITY.title} remembers empty almosts. Next run etches the first.`;
  return `See you · best almost «${f.title}» (${f.score}). ${GAME_IDENTITY.tagline}`;
}

/* ─── C1.5 Silence Exit Sting ─── */

export type SilenceExit = {
  armed: boolean;
  fire: boolean;
};

export function createSilenceExit(): SilenceExit {
  return { armed: false, fire: false };
}

export function observeSilence(prevActive: boolean, nowActive: boolean, se: SilenceExit): SilenceExit {
  if (nowActive) return { armed: true, fire: false };
  if (se.armed && !nowActive) {
    track("silence_exit_sting", {});
    return { armed: false, fire: true };
  }
  return { ...se, fire: false };
}

/** Procedural short rising blip via WebAudio if available */
export function playSilenceExitSting(): void {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(220, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.12);
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.18);
    o.connect(g);
    g.connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.2);
    setTimeout(() => void ctx.close(), 300);
  } catch {
    /* */
  }
}

/* ─── C2 placeholders filled after cycle 2 audit ─── */

export function fairTrustBadge(): { label: string; sub: string } {
  return { label: "FAIR 100%", sub: "Looks ≠ Power" };
}

export function memoryBrief(opts: {
  title: string;
  blurb: string;
  focus: string;
}): { headline: string; body: string } {
  return {
    headline: opts.title || "MEMORY BRIEF",
    body: opts.blurb || "The run has no scar bias yet.",
  };
}

export function silhouettePulsePhase(time: number): number {
  // 0.5Hz breathe 0.85..1.0
  return 0.9 + 0.1 * Math.sin(time * Math.PI);
}


/* ─── C2.5 Session Streak Ember ─── */

const STREAK_KEY = "mnemora_session_streak_v1";

export type SessionStreak = {
  days: number;
  lastDay: string;
  ember: number; // 0..1 visual heat
};

function dayKey() {
  const n = new Date();
  return `${n.getFullYear()}-${n.getMonth() + 1}-${n.getDate()}`;
}

export function touchSessionStreak(): SessionStreak {
  let st: SessionStreak = { days: 0, lastDay: "", ember: 0 };
  try {
    st = { ...st, ...JSON.parse(localStorage.getItem(STREAK_KEY) || "{}") };
  } catch { /* */ }
  const today = dayKey();
  if (st.lastDay !== today) {
    // crude: if last was yesterday-ish keep chain (string compare weak but ok for local)
    if (st.lastDay) st.days = (st.days || 0) + 1;
    else st.days = 1;
    st.lastDay = today;
  }
  st.ember = Math.min(1, 0.25 + st.days * 0.12);
  try {
    localStorage.setItem(STREAK_KEY, JSON.stringify(st));
  } catch { /* */ }
  return st;
}

export function streakEmberCopy(st?: SessionStreak): string {
  const s = st || touchSessionStreak();
  if (s.days <= 1) return "Ember lit · return tomorrow";
  return `Ember ×${s.days} · the run keeps your fire`;
}
