/**
 * Growth pack 1–4 · MNEMORA v3.47.1
 * 1 Boss Signature Teach · 2 Fashion Runway Live
 * 3 Fair Meter · 4 Echo Replay mid-run toast
 */
import { track } from "../../lib/analytics";
import { getBossLegend } from "./bossLegends";
import type { MetaSave, SkinId } from "../types";
import { SKIN_DEFS } from "../skins";
import { paintEchoReplayCard, type EchoReplayMoment, shouldPromptEchoReplay } from "./top5GrowthPack";
import { GAME_IDENTITY } from "../config";

export const GROWTH_1234 = {
  version: "3.47.1",
  items: ["boss_teach", "fashion_runway", "fair_meter", "echo_midrun"] as const,
} as const;

/* ═══════════════════════════════════════════════════════════
 * #1 Boss Signature Teach — silent 1.2s icons before fight
 * ═══════════════════════════════════════════════════════════ */

export type BossTeachIcon = {
  id: string;
  icon: string; // emoji / short glyph
  label: string;
  color: string;
};

export function bossSignatureTeach(bossId?: string | null): {
  legend: ReturnType<typeof getBossLegend>;
  icons: BossTeachIcon[];
  holdSec: number;
  silentLine: string;
} {
  const legend = getBossLegend(bossId);
  const base: BossTeachIcon[] = [
    { id: "dodge", icon: "↗", label: "DODGE RED", color: "#ff4d6d" },
    { id: "dash", icon: "💨", label: "DASH GAPS", color: "#3dd9d4" },
    { id: "punish", icon: "✦", label: "PUNISH OPEN", color: "#ffd166" },
  ];
  // Specialize tip → icons
  const tip = (legend.tip || "").toLowerCase();
  const icons = [...base];
  if (tip.includes("freeze") || tip.includes("slow")) {
    icons[0] = { id: "keep_move", icon: "⟳", label: "KEEP MOVING", color: "#7dd3fc" };
  }
  if (tip.includes("drone") || tip.includes("add")) {
    icons[2] = { id: "adds", icon: "◎", label: "ADDS FIRST", color: "#f9a8d4" };
  }
  if (tip.includes("charge") || tip.includes("side")) {
    icons[1] = { id: "side", icon: "↔", label: "SIDE-STEP", color: "#a78bfa" };
  }
  if (tip.includes("blink") || tip.includes("teleport")) {
    icons[0] = { id: "blink", icon: "◇", label: "WATCH BLINK", color: "#c4b5fd" };
  }
  return {
    legend,
    icons: icons.slice(0, 3),
    holdSec: 1.2,
    silentLine: legend.tip,
  };
}

/* ═══════════════════════════════════════════════════════════
 * #2 Fashion Runway Live — weekly look challenge
 * ═══════════════════════════════════════════════════════════ */

export type RunwayWeek = {
  weekKey: string;
  theme: string;
  biomeHint: string;
  bonusGems: number;
  desc: string;
};

const RUNWAY_THEMES = [
  { theme: "Meadow Couture", biomeHint: "green meadow light", desc: "Soft greens · clean pilots" },
  { theme: "Frost Runway", biomeHint: "snow peak glow", desc: "Ice whites · cyan trails" },
  { theme: "Neon Afterdark", biomeHint: "neon rift", desc: "Magenta + cyan clash" },
  { theme: "Desert Gold", biomeHint: "drylands heat", desc: "Warm gold accents" },
];

export function currentRunwayWeek(now = new Date()): RunwayWeek {
  const start = Date.UTC(2026, 0, 1);
  const week = Math.floor((now.getTime() - start) / (7 * 86400000));
  const t = RUNWAY_THEMES[((week % RUNWAY_THEMES.length) + RUNWAY_THEMES.length) % RUNWAY_THEMES.length]!;
  const weekKey = `RW-${now.getUTCFullYear()}-W${week}`;
  return {
    weekKey,
    theme: t.theme,
    biomeHint: t.biomeHint,
    bonusGems: 5,
    desc: t.desc,
  };
}

const RUNWAY_KEY = "mnemora_runway_v1";

export type RunwaySave = {
  weekKey: string;
  skinId: string;
  submitted: boolean;
  claimed: boolean;
};

export function loadRunway(): RunwaySave | null {
  try {
    const raw = localStorage.getItem(RUNWAY_KEY);
    return raw ? (JSON.parse(raw) as RunwaySave) : null;
  } catch {
    return null;
  }
}

export function saveRunway(s: RunwaySave): void {
  try {
    localStorage.setItem(RUNWAY_KEY, JSON.stringify(s));
  } catch {
    /* */
  }
}

export function submitRunwayLook(skinId: SkinId | string): RunwaySave {
  const w = currentRunwayWeek();
  const s: RunwaySave = { weekKey: w.weekKey, skinId: String(skinId), submitted: true, claimed: false };
  saveRunway(s);
  track("runway_submit", { week: w.weekKey, skin: skinId });
  return s;
}

export function claimRunwayBonus(meta: MetaSave): { meta: MetaSave; ok: boolean; gems: number } {
  const w = currentRunwayWeek();
  const s = loadRunway();
  if (!s || s.weekKey !== w.weekKey || !s.submitted || s.claimed) {
    return { meta, ok: false, gems: 0 };
  }
  s.claimed = true;
  saveRunway(s);
  track("runway_claim", { week: w.weekKey, gems: w.bonusGems });
  return {
    ok: true,
    gems: w.bonusGems,
    meta: { ...meta, gems: (meta.gems || 0) + w.bonusGems },
  };
}

/** Fashion look card for share / runway */
export function paintRunwayCard(opts: {
  skinId: string;
  skinName: string;
  theme: string;
  weekKey: string;
}): string {
  const W = 1080;
  const H = 1350;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#1a1020");
  g.addColorStop(0.5, "#0c1210");
  g.addColorStop(1, "#152028");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // runway lights
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 ? "rgba(232,93,140,0.15)" : "rgba(61,217,212,0.12)";
    ctx.beginPath();
    ctx.ellipse(W / 2, 200 + i * 70, 280 - i * 8, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "#e85d8c";
  ctx.font = "800 26px Orbitron, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("FASHION RUNWAY LIVE", W / 2, 100);

  ctx.fillStyle = "#f2f5f0";
  ctx.font = "800 48px Orbitron, system-ui, sans-serif";
  ctx.fillText(opts.theme.toUpperCase(), W / 2, 180);

  // pilot plate
  ctx.fillStyle = "rgba(22,31,28,0.9)";
  roundRect(ctx, 140, 280, W - 280, 520, 40);
  ctx.fill();
  ctx.strokeStyle = "rgba(232,93,140,0.5)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = "#3dd9d4";
  ctx.font = "800 120px Orbitron, system-ui, sans-serif";
  ctx.fillText("M", W / 2, 520);
  ctx.fillStyle = "#f2f5f0";
  ctx.font = "700 42px Orbitron, system-ui, sans-serif";
  ctx.fillText(opts.skinName, W / 2, 620);
  ctx.fillStyle = "#8fa096";
  ctx.font = "600 22px system-ui, sans-serif";
  ctx.fillText(opts.weekKey, W / 2, 680);

  ctx.fillStyle = "#ffd166";
  ctx.font = "700 28px system-ui, sans-serif";
  ctx.fillText(`${GAME_IDENTITY.title} · LOOKS ONLY · NO P2W`, W / 2, 900);

  ctx.fillStyle = "rgba(255,255,255,0.4)";
  ctx.font = "600 20px system-ui, sans-serif";
  ctx.fillText("Weekly look challenge · share your pilot", W / 2, 980);

  return c.toDataURL("image/png");
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function skinDisplayName(id: string): string {
  return SKIN_DEFS[id as SkinId]?.name || id;
}

/* ═══════════════════════════════════════════════════════════
 * #3 Fair Meter — combat power from play only
 * ═══════════════════════════════════════════════════════════ */

export type FairMeter = {
  playPower: number; // 0..100
  cosmeticPower: number; // always 0 by design
  hangarRank: number;
  masteryPts: number;
  relics: number;
  label: string;
  sub: string;
  trustLine: string;
};

export function computeFairMeter(meta: MetaSave): FairMeter {
  const hangar =
    (meta.upgrades?.atk || 0) +
    (meta.upgrades?.hp || 0) +
    (meta.upgrades?.speed || 0) +
    (meta.upgrades?.luck || 0);
  const mastery = Object.values(meta.weaponMastery || {}).reduce((a, b) => a + (b || 0), 0);
  const relics = (meta.relics || []).length;
  const scars = (meta.pilotScars || []).length;
  // Soft normalize to 0..100 (play systems only)
  const raw = hangar * 4 + Math.min(40, mastery / 8) + relics * 6 + scars * 3 + Math.min(20, (meta.bestStage || 0) * 1.2);
  const playPower = Math.max(5, Math.min(100, Math.round(raw)));
  return {
    playPower,
    cosmeticPower: 0,
    hangarRank: hangar,
    masteryPts: mastery,
    relics,
    label: "FAIR METER",
    sub: `${playPower}% combat from play · ${0}% from looks`,
    trustLine: "Skins & fashion never change damage, HP, or fire rate.",
  };
}

/* ═══════════════════════════════════════════════════════════
 * #4 Echo mid-run toast — celebrate without waiting for death
 * ═══════════════════════════════════════════════════════════ */

export const ECHO_MIDRUN = {
  minKills: 2,
  toastSec: 2.4,
  cooldownSec: 12,
} as const;

export function shouldEchoMidRunToast(opts: {
  killsInWindow: number;
  toastCd: number;
  alreadyBest: boolean;
}): boolean {
  if (opts.toastCd > 0) return false;
  return opts.killsInWindow >= ECHO_MIDRUN.minKills;
}

export function echoMidRunMessage(kills: number): string {
  return kills >= 5 ? `ECHO FRENZY · ${kills}` : `ECHO REPLAY · ${kills} kills`;
}

export function buildMidRunEchoCard(m: EchoReplayMoment): string {
  if (!shouldPromptEchoReplay(m)) {
    // still paint lighter moment
    return paintEchoReplayCard(m);
  }
  return paintEchoReplayCard(m);
}

export function growth1234Panel(): string {
  const w = currentRunwayWeek();
  return [
    `GROWTH 1-4 ${GROWTH_1234.version}`,
    `runway ${w.theme}`,
    `boss teach icons ×3`,
    `fair meter ready`,
    `echo mid-run @${ECHO_MIDRUN.minKills}+ kills`,
  ].join("\n");
}
