/**
 * Top-5 growth pack · MNEMORA v3.47.0
 * 1 Echo Replay Card · 2 Memory Nemesis · 3 Modal Governor
 * 4 Splash phonetics · 5 Second Wind draft
 */
import { track } from "../../lib/analytics";
import { BRAND } from "../brand";
import { GAME_IDENTITY } from "../config";
import type { MetaSave, WeaponId, SkinId } from "../types";

export const TOP5_GROWTH = {
  version: "3.47.0",
  items: ["echo_replay", "memory_nemesis", "modal_governor", "splash_phonetics", "second_wind"] as const,
} as const;

/* ═══════════════════════════════════════════════════════════
 * #4 Splash phonetics + genre
 * ═══════════════════════════════════════════════════════════ */

export const SPLASH_BRAND = {
  phonetic: "neh-MOH-rah",
  genreChip: "AUTO-SHOOT · DRAFT · BOSS",
  tagline: BRAND.tagline,
  title: GAME_IDENTITY.title,
} as const;

/* ═══════════════════════════════════════════════════════════
 * #3 Modal stack governor — one overlay family at a time
 * ═══════════════════════════════════════════════════════════ */

export type ModalFamily =
  | "none"
  | "boot_splash"
  | "privacy"
  | "gender"
  | "home_ftue"
  | "run_modal" // levelup, revive, clear_offer, boss, treasure, second_wind
  | "mon_modal" // starter, rate
  | "liveops_toast";

const MODAL_PRIORITY: ModalFamily[] = [
  "boot_splash",
  "privacy",
  "gender",
  "run_modal",
  "home_ftue",
  "mon_modal",
  "liveops_toast",
  "none",
];

export function modalWinner(active: ModalFamily[]): ModalFamily {
  const set = new Set<ModalFamily>(active);
  for (const p of MODAL_PRIORITY) {
    if (p !== "none" && set.has(p)) return p;
  }
  return "none";
}

/** Can this family render right now? */
export function modalAllows(family: ModalFamily, active: ModalFamily[]): boolean {
  return modalWinner(active) === family;
}

/* ═══════════════════════════════════════════════════════════
 * #5 Second Wind — one clutch draft under 15% HP
 * ═══════════════════════════════════════════════════════════ */

export const SECOND_WIND = {
  hpThreshold: 0.15,
  oncePerRun: true,
  /** Defensive / clutch picks (map to existing ProgressPick ids when possible) */
  pickIds: ["shield_bubble", "dash_master", "vampiric", "iron_skin", "second_wind_heal"] as const,
  banner: "SECOND WIND",
  sub: "One clutch pick · survive the memory",
} as const;

export function shouldOfferSecondWind(opts: {
  hp: number;
  maxHp: number;
  used: boolean;
  phase: string;
}): boolean {
  if (opts.used) return false;
  if (opts.phase !== "playing") return false;
  if (opts.maxHp <= 0) return false;
  return opts.hp > 0 && opts.hp / opts.maxHp <= SECOND_WIND.hpThreshold;
}

/* ═══════════════════════════════════════════════════════════
 * #1 Echo Replay Card — peak echo moment share
 * ═══════════════════════════════════════════════════════════ */

export type EchoReplayMoment = {
  stage: number;
  weapon: string;
  killsDuringEcho: number;
  combo: number;
  mastery: number;
  ts: number;
};

export function scoreEchoMoment(m: EchoReplayMoment): number {
  return m.killsDuringEcho * 12 + m.combo * 2 + m.mastery * 3 + m.stage;
}

export function shouldPromptEchoReplay(best: EchoReplayMoment | null): boolean {
  if (!best) return false;
  return best.killsDuringEcho >= 2 || scoreEchoMoment(best) >= 24;
}

/** Canvas share card for a peak Echo moment */
export function paintEchoReplayCard(m: EchoReplayMoment): string {
  const W = 1080;
  const H = 1350;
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

  // memory trails
  for (let i = 0; i < 10; i++) {
    ctx.strokeStyle = i % 2 === 0 ? "rgba(61,217,212,0.2)" : "rgba(232,93,140,0.15)";
    ctx.lineWidth = 14 - i;
    ctx.beginPath();
    ctx.moveTo(80 + i * 20, 200);
    ctx.quadraticCurveTo(W * 0.5, 400 + i * 30, W - 100 - i * 15, 900);
    ctx.stroke();
  }

  ctx.fillStyle = "#3dd9d4";
  ctx.font = "800 28px Orbitron, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("ECHO REPLAY", W / 2, 120);

  ctx.fillStyle = "#f2f5f0";
  ctx.font = "800 72px Orbitron, system-ui, sans-serif";
  ctx.fillText(GAME_IDENTITY.title, W / 2, 220);

  ctx.fillStyle = "#ffd166";
  ctx.font = "800 120px Orbitron, system-ui, sans-serif";
  ctx.fillText(`${m.killsDuringEcho}`, W / 2, 480);
  ctx.fillStyle = "#8fa096";
  ctx.font = "700 32px system-ui, sans-serif";
  ctx.fillText("ECHO KILLS", W / 2, 540);

  ctx.fillStyle = "#f2f5f0";
  ctx.font = "600 28px system-ui, sans-serif";
  ctx.fillText(`Stage ${m.stage} · Combo ${m.combo} · ${m.weapon}`, W / 2, 640);
  ctx.fillText(`Mastery Lv.${m.mastery}`, W / 2, 690);

  ctx.fillStyle = "#e85d8c";
  ctx.font = "700 24px system-ui, sans-serif";
  ctx.fillText(BRAND.tagline.toUpperCase(), W / 2, 820);

  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.font = "600 20px system-ui, sans-serif";
  ctx.fillText("The dash that remembered · share your ghost", W / 2, 920);

  track("echo_replay_paint", { kills: m.killsDuringEcho, stage: m.stage });
  return c.toDataURL("image/png");
}

export function echoReplayShareText(m: EchoReplayMoment): string {
  return `${GAME_IDENTITY.title} · ECHO REPLAY\n${m.killsDuringEcho} kills in one ghost · Stage ${m.stage}\nCombo ${m.combo} · ${m.weapon}\n${BRAND.tagline}`;
}

/* ═══════════════════════════════════════════════════════════
 * #2 Memory Nemesis — yesterday-you as PvE shadow
 * ═══════════════════════════════════════════════════════════ */

export type NemesisSave = {
  stage: number;
  weapon: WeaponId | string;
  skin: SkinId | string;
  kills: number;
  day: string;
};

const NEMESIS_KEY = "mnemora_nemesis_v1";

export function saveNemesis(n: NemesisSave): void {
  try {
    localStorage.setItem(NEMESIS_KEY, JSON.stringify(n));
    track("nemesis_saved", { stage: n.stage, weapon: String(n.weapon) });
  } catch {
    /* */
  }
}

export function loadNemesis(): NemesisSave | null {
  try {
    const raw = localStorage.getItem(NEMESIS_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as NemesisSave;
  } catch {
    return null;
  }
}

export function nemesisFromDeath(opts: {
  stage: number;
  weapon: WeaponId | string;
  skin: SkinId | string;
  kills: number;
}): NemesisSave {
  const day = new Date().toISOString().slice(0, 10);
  return {
    stage: opts.stage,
    weapon: opts.weapon,
    skin: opts.skin,
    kills: opts.kills,
    day,
  };
}

export function shouldSpawnNemesis(stage: number, n: NemesisSave | null, already: boolean): boolean {
  if (already || !n) return false;
  // Spawn when player reaches the stage they died (or next)
  return stage >= Math.max(1, n.stage - 1) && stage <= n.stage + 1;
}

export function nemesisStats(n: NemesisSave, stage: number) {
  const power = 1 + n.stage * 0.08 + Math.min(0.4, n.kills / 200);
  return {
    hp: Math.round(90 * power * (1 + stage * 0.05)),
    damage: Math.round(8 * power),
    speed: 78 + Math.min(40, n.stage * 2),
    label: "MEMORY NEMESIS",
    color: "#a78bfa",
    rewardCoins: 40 + n.stage * 8,
    rewardBp: 12,
  };
}

export function onNemesisKilled(meta: MetaSave, n: NemesisSave): MetaSave {
  track("nemesis_kill", { stage: n.stage });
  // clear so it doesn't spam every run
  try {
    localStorage.removeItem(NEMESIS_KEY);
  } catch {
    /* */
  }
  return {
    ...meta,
    bankCoins: (meta.bankCoins || 0) + 25,
    bpXp: (meta.bpXp || 0) + 15,
    gems: (meta.gems || 0) + 2,
  };
}

export function top5DevPanel(): string {
  const n = loadNemesis();
  return [
    `TOP5 GROWTH ${TOP5_GROWTH.version}`,
    `splash ${SPLASH_BRAND.phonetic}`,
    `nemesis ${n ? `S${n.stage} ${n.weapon}` : "none"}`,
    `second_wind @${SECOND_WIND.hpThreshold * 100}% HP`,
  ].join("\n");
}
