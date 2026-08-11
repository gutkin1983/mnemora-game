/**
 * Global growth 1·2·3·5 · MNEMORA v3.48.1
 * 1 Return Ribbon · 2 Postcard UA · 3 Scar Evolution (look only) · 5 Biome Light Rigs
 * Additive only — zero combat power.
 */
import { track } from "../../lib/analytics";
import { BRAND } from "../brand";
import { GAME_IDENTITY } from "../config";
import type { MetaSave } from "../types";
import { SCAR_DEFS, type ScarId } from "./notArcheroP0";
import { loadNemesis, type NemesisSave } from "./top5GrowthPack";
import { chapterKeyArtForStage, paintChapterKeyArt } from "./growthRestPack";

export const GROWTH_GLOBAL_1235 = {
  version: "3.48.1",
  items: ["return_ribbon", "postcard_ua", "scar_evolution", "biome_light_rigs"] as const,
} as const;

/* ═══════════════════════════════════════════════════════════
 * #1 Return Ribbon — "your nemesis waits on stage N"
 * ═══════════════════════════════════════════════════════════ */

export type ReturnRibbon = {
  show: boolean;
  title: string;
  line: string;
  stage: number;
  hoursAway: number;
  accent: string;
};

const LAST_OPEN_KEY = "mnemora_last_open_ts_v1";
const RIBBON_SEEN_KEY = "mnemora_return_ribbon_seen_v1";

export function touchLastOpen(now = Date.now()): void {
  try {
    localStorage.setItem(LAST_OPEN_KEY, String(now));
  } catch {
    /* */
  }
}

export function hoursSinceLastOpen(now = Date.now()): number {
  try {
    const raw = localStorage.getItem(LAST_OPEN_KEY);
    if (!raw) return 0;
    const prev = Number(raw);
    if (!Number.isFinite(prev) || prev <= 0) return 0;
    return Math.max(0, (now - prev) / 3600000);
  } catch {
    return 0;
  }
}

export function computeReturnRibbon(now = Date.now()): ReturnRibbon {
  const hours = hoursSinceLastOpen(now);
  const n = loadNemesis();
  const stage = n?.stage ?? 0;
  // Show after 12h away if we have a nemesis, or 48h soft return
  const longAway = hours >= 48;
  const midAway = hours >= 12 && !!n;
  const show = midAway || longAway;

  let title = "WELCOME BACK";
  let line = "The run still remembers you.";
  if (n && stage > 0) {
    title = "NEMESIS WAITING";
    line = `Your past self holds Stage ${stage}. Dash ready.`;
  } else if (longAway) {
    title = "MEMORY CALLS";
    line = "A quiet hangar · your scars are still here.";
  }

  return {
    show,
    title,
    line,
    stage,
    hoursAway: Math.round(hours * 10) / 10,
    accent: n ? "#a78bfa" : BRAND.color.accent,
  };
}

export function markRibbonSeen(dayKey?: string): void {
  try {
    localStorage.setItem(RIBBON_SEEN_KEY, dayKey || new Date().toISOString().slice(0, 10));
  } catch {
    /* */
  }
}

export function ribbonSeenToday(): boolean {
  try {
    return localStorage.getItem(RIBBON_SEEN_KEY) === new Date().toISOString().slice(0, 10);
  } catch {
    return false;
  }
}

export function shouldShowReturnRibbon(now = Date.now()): boolean {
  if (ribbonSeenToday()) return false;
  return computeReturnRibbon(now).show;
}

/* ═══════════════════════════════════════════════════════════
 * #2 Postcard UA — shareable key art + grade deep link
 * ═══════════════════════════════════════════════════════════ */

export type PostcardInput = {
  stage: number;
  grade: string;
  kills: number;
  weapon?: string;
  scars?: string[];
  biome?: string;
};

export function postcardDeepLink(opts: { stage: number; grade: string }): string {
  // Web-safe campaign params (no real store URL required in sandbox)
  const q = new URLSearchParams({
    utm_source: "postcard",
    utm_medium: "share",
    utm_campaign: "mnemora_memory",
    stage: String(opts.stage),
    grade: opts.grade,
  });
  return `https://mnemora.game/play?${q.toString()}`;
}

export function paintPostcard(input: PostcardInput): string {
  const W = 1080;
  const H = 1350;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;

  // biome plate from key art
  try {
    const art = chapterKeyArtForStage(input.stage);
    const plate = paintChapterKeyArt(art, W, Math.round(H * 0.55));
    const img = new Image();
    // draw plate synchronously via second canvas path — paintChapterKeyArt already returns dataURL
    // We re-paint biome directly for sync
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, art.sky[0]);
    g.addColorStop(0.45, art.sky[1]);
    g.addColorStop(1, "#0c1210");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = art.accent;
    ctx.globalAlpha = 0.15;
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.arc(W * 0.2 + i * 100, H * 0.25, 80 + i * 10, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    void plate;
    void img;
  } catch {
    ctx.fillStyle = "#0c1210";
    ctx.fillRect(0, 0, W, H);
  }

  ctx.fillStyle = "rgba(12,18,16,0.55)";
  ctx.fillRect(0, H * 0.48, W, H * 0.52);

  ctx.fillStyle = BRAND.color.accent;
  ctx.font = "800 28px Orbitron, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(GAME_IDENTITY.title, W / 2, H * 0.56);

  ctx.fillStyle = "#ffd166";
  ctx.font = "800 140px Orbitron, system-ui, sans-serif";
  ctx.fillText(input.grade || "A", W / 2, H * 0.7);

  ctx.fillStyle = "#f2f5f0";
  ctx.font = "700 32px system-ui, sans-serif";
  ctx.fillText(`Stage ${input.stage} · ${input.kills} kills`, W / 2, H * 0.76);

  if (input.weapon) {
    ctx.fillStyle = "#8fa096";
    ctx.font = "600 22px system-ui, sans-serif";
    ctx.fillText(input.weapon, W / 2, H * 0.8);
  }

  if (input.scars?.length) {
    ctx.fillStyle = "#e85d8c";
    ctx.font = "600 18px system-ui, sans-serif";
    ctx.fillText(input.scars.slice(-3).join(" · "), W / 2, H * 0.85);
  }

  ctx.fillStyle = BRAND.color.gold;
  ctx.font = "700 22px Orbitron, system-ui, sans-serif";
  ctx.fillText(BRAND.tagline.toUpperCase(), W / 2, H * 0.92);

  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.font = "600 16px system-ui, sans-serif";
  ctx.fillText("mnemora.game · memory postcard", W / 2, H * 0.96);

  track("postcard_paint", { stage: input.stage, grade: input.grade });
  return c.toDataURL("image/png");
}

export function postcardShareText(input: PostcardInput): string {
  const link = postcardDeepLink({ stage: input.stage, grade: input.grade });
  return `${GAME_IDENTITY.title} · Grade ${input.grade}\nStage ${input.stage} · ${input.kills} kills\n${BRAND.tagline}\n${link}`;
}

/* ═══════════════════════════════════════════════════════════
 * #3 Scar Evolution — visual-only silhouette marks
 * ═══════════════════════════════════════════════════════════ */

export type ScarVisual = {
  id: string;
  name: string;
  icon: string;
  /** CSS/canvas accent on pilot plate */
  rimColor: string;
  /** badge placement */
  slot: "shoulder" | "chest" | "arm" | "trail" | "eye";
  glyph: string;
  lookOnly: true;
};

const SCAR_VISUALS: Record<string, Omit<ScarVisual, "id" | "name" | "icon" | "lookOnly">> = {
  scar_sniper: { rimColor: "#fde047", slot: "eye", glyph: "◎" },
  scar_elite: { rimColor: "#fb923c", slot: "shoulder", glyph: "◆" },
  scar_boss: { rimColor: "#f43f5e", slot: "chest", glyph: "☠" },
  scar_swarm: { rimColor: "#a3e635", slot: "arm", glyph: "※" },
  scar_hazard: { rimColor: "#f97316", slot: "trail", glyph: "▲" },
  scar_comeback: { rimColor: "#34d399", slot: "chest", glyph: "↺" },
  scar_nohit: { rimColor: "#e0f2fe", slot: "trail", glyph: "✧" },
  scar_echo: { rimColor: "#3dd9d4", slot: "trail", glyph: "〰" },
};

export function scarEvolutionList(meta: MetaSave): ScarVisual[] {
  const ids = meta.pilotScars || [];
  return ids.map((id) => {
    const def = SCAR_DEFS[id as ScarId] || { name: id, icon: "•", blurb: "" };
    const v = SCAR_VISUALS[id] || { rimColor: "#e85d8c", slot: "shoulder" as const, glyph: "•" };
    return {
      id,
      name: def.name,
      icon: def.icon,
      rimColor: v.rimColor,
      slot: v.slot,
      glyph: v.glyph,
      lookOnly: true as const,
    };
  });
}

/** Dominant scar for hangar/home pilot rim — look only */
export function dominantScarVisual(meta: MetaSave): ScarVisual | null {
  const list = scarEvolutionList(meta);
  if (!list.length) return null;
  // prefer boss > echo > last
  const prio = ["scar_boss", "scar_echo", "scar_nohit", "scar_elite"];
  for (const p of prio) {
    const hit = list.find((s) => s.id === p);
    if (hit) return hit;
  }
  return list[list.length - 1]!;
}

export function scarPowerClaim(): string {
  return "Scars change your look only — never ATK, HP, or fire rate.";
}

/** Draw scar badges around a point (canvas hangar/combat optional) */
export function drawScarBadges(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scars: ScarVisual[],
  scale = 1,
): void {
  const show = scars.slice(-4);
  show.forEach((s, i) => {
    const ang = -Math.PI / 2 + (i / Math.max(1, show.length)) * Math.PI * 2;
    const r = 28 * scale;
    const x = cx + Math.cos(ang) * r;
    const y = cy + Math.sin(ang) * r;
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.beginPath();
    ctx.arc(x, y, 9 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = s.rimColor;
    ctx.lineWidth = 1.5 * scale;
    ctx.stroke();
    ctx.fillStyle = s.rimColor;
    ctx.font = `${10 * scale}px system-ui`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(s.glyph, x, y);
    ctx.restore();
  });
}

/* ═══════════════════════════════════════════════════════════
 * #5 Biome Light Rigs — runtime tint/fog (no mesh rewrite)
 * ═══════════════════════════════════════════════════════════ */

export type LightRig = {
  id: string;
  biome: string;
  /** multiply wash */
  wash: string;
  washAlpha: number;
  /** vignette color */
  vignette: string;
  vignetteAlpha: number;
  /** top sky glow */
  skyGlow: string;
  skyAlpha: number;
  /** particle mote tint */
  mote: string;
  grade: string;
};

export const BIOME_LIGHT_RIGS: Record<string, LightRig> = {
  meadow: {
    id: "rig_meadow",
    biome: "meadow",
    wash: "#4ade80",
    washAlpha: 0.06,
    vignette: "#052e16",
    vignetteAlpha: 0.22,
    skyGlow: "#86efac",
    skyAlpha: 0.1,
    mote: "#bbf7d0",
    grade: "soft dawn",
  },
  frost: {
    id: "rig_frost",
    biome: "frost",
    wash: "#7dd3fc",
    washAlpha: 0.08,
    vignette: "#0c4a6e",
    vignetteAlpha: 0.28,
    skyGlow: "#e0f2fe",
    skyAlpha: 0.12,
    mote: "#bae6fd",
    grade: "cold blue",
  },
  sand: {
    id: "rig_sand",
    biome: "sand",
    wash: "#fbbf24",
    washAlpha: 0.07,
    vignette: "#451a03",
    vignetteAlpha: 0.25,
    skyGlow: "#fde68a",
    skyAlpha: 0.1,
    mote: "#fcd34d",
    grade: "heat haze",
  },
  peak: {
    id: "rig_peak",
    biome: "peak",
    wash: "#c4b5fd",
    washAlpha: 0.08,
    vignette: "#2e1065",
    vignetteAlpha: 0.3,
    skyGlow: "#ddd6fe",
    skyAlpha: 0.11,
    mote: "#c4b5fd",
    grade: "storm violet",
  },
  rift: {
    id: "rig_rift",
    biome: "rift",
    wash: "#e85d8c",
    washAlpha: 0.09,
    vignette: "#4a044e",
    vignetteAlpha: 0.32,
    skyGlow: "#f9a8d4",
    skyAlpha: 0.12,
    mote: "#f472b6",
    grade: "neon memory",
  },
  // aliases from engine biomes
  snow: {
    id: "rig_snow",
    biome: "snow",
    wash: "#7dd3fc",
    washAlpha: 0.08,
    vignette: "#0c4a6e",
    vignetteAlpha: 0.28,
    skyGlow: "#e0f2fe",
    skyAlpha: 0.12,
    mote: "#bae6fd",
    grade: "cold blue",
  },
  desert: {
    id: "rig_desert",
    biome: "desert",
    wash: "#fbbf24",
    washAlpha: 0.07,
    vignette: "#451a03",
    vignetteAlpha: 0.25,
    skyGlow: "#fde68a",
    skyAlpha: 0.1,
    mote: "#fcd34d",
    grade: "heat haze",
  },
  highlands: {
    id: "rig_highlands",
    biome: "highlands",
    wash: "#c4b5fd",
    washAlpha: 0.07,
    vignette: "#1e1b4b",
    vignetteAlpha: 0.26,
    skyGlow: "#a5b4fc",
    skyAlpha: 0.1,
    mote: "#c7d2fe",
    grade: "ridge air",
  },
  neon: {
    id: "rig_neon",
    biome: "neon",
    wash: "#e85d8c",
    washAlpha: 0.09,
    vignette: "#4a044e",
    vignetteAlpha: 0.32,
    skyGlow: "#3dd9d4",
    skyAlpha: 0.1,
    mote: "#f472b6",
    grade: "neon dual",
  },
};

export function lightRigForBiome(biome: string): LightRig {
  const k = (biome || "meadow").toLowerCase();
  return BIOME_LIGHT_RIGS[k] || BIOME_LIGHT_RIGS.meadow!;
}

export function lightRigForStage(stage: number): LightRig {
  const art = chapterKeyArtForStage(stage);
  return lightRigForBiome(art.biome);
}

/**
 * Apply light rig overlay on full canvas (call after world draw).
 * Safe additive pass — no gameplay impact.
 */
export function applyBiomeLightRig(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  rig: LightRig,
): void {
  ctx.save();
  // sky glow
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.45);
  sky.addColorStop(0, rig.skyGlow);
  sky.addColorStop(1, "rgba(0,0,0,0)");
  ctx.globalAlpha = rig.skyAlpha;
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h * 0.45);

  // color wash
  ctx.globalAlpha = rig.washAlpha;
  ctx.fillStyle = rig.wash;
  ctx.fillRect(0, 0, w, h);

  // vignette
  const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.25, w / 2, h / 2, Math.max(w, h) * 0.72);
  vg.addColorStop(0, "rgba(0,0,0,0)");
  vg.addColorStop(1, rig.vignette);
  ctx.globalAlpha = rig.vignetteAlpha;
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, w, h);

  ctx.restore();
}

export function global1235Panel(meta?: MetaSave): string {
  const r = computeReturnRibbon();
  const scars = meta ? scarEvolutionList(meta).length : 0;
  const rig = lightRigForStage(1);
  return [
    `GLOBAL 1-2-3-5 ${GROWTH_GLOBAL_1235.version}`,
    `ribbon ${r.show ? r.title : "hidden"}`,
    `scars visual ${scars}`,
    `light ${rig.id}`,
    `postcard ready`,
  ].join("\n");
}

// keep type import used
export type { NemesisSave };
