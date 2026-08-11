/**
 * Audit P0+P1+P2 pack · MNEMORA v3.56.0
 * P0: art leap helpers · home footer declutter
 * P1: boss spectacle · weapon projectile fantasy · chapter elite beat
 * P2: dial-only combat HUD · soft UA runbook
 */
import { track } from "../../lib/analytics";
import { GAME_IDENTITY } from "../config";
import { BRAND } from "../brand";

export const AUDIT_PACK = {
  version: "3.56.0",
  codename: "audit-p012",
  items: [
    "p0_art_leap",
    "p0_home_footer",
    "p1_boss_spectacle",
    "p1_weapon_vfx",
    "p1_chapter_elite",
    "p2_dial_only",
    "p2_ua_runbook",
  ] as const,
} as const;

/* ─── P0 Art leap — procedural silhouette / idle polish profiles ─── */

export type ArtLeapProfile = {
  idleBob: number;
  outline: number;
  weaponGlow: number;
  enemyPulse: number;
  label: string;
};

export function artLeapProfile(quality: "low" | "med" | "high", time: number): ArtLeapProfile {
  const bob = quality === "low" ? 0 : Math.sin(time * 4.2) * (quality === "high" ? 1.8 : 1.1);
  return {
    idleBob: bob,
    outline: quality === "high" ? 1.25 : quality === "med" ? 1.1 : 1,
    weaponGlow: quality === "low" ? 0.15 : 0.35 + 0.1 * Math.sin(time * 3),
    enemyPulse: 0.85 + 0.15 * Math.sin(time * 2.4),
    label: "ART LEAP",
  };
}

/** Distinct per-kind enemy accent for readability leap */
export const ENEMY_ART_ACCENT: Record<string, string> = {
  runner: "#86efac",
  shooter: "#7dd3fc",
  brute: "#fb923c",
  sniper: "#fde047",
  elite: "#e879f9",
  drone: "#a5b4fc",
  assassin: "#f472b6",
  swarmling: "#a3e635",
  boss: "#f43f5e",
};

/* ─── P1 Boss spectacle ─── */

export type BossSpectacle = {
  phase: number;
  title: string;
  telegraph: string;
  color: string;
  ringPulse: number;
  slamFlash: number;
};

export function bossSpectacleFor(opts: {
  phase?: number;
  hpRatio?: number;
  teachTip?: string;
  time?: number;
}): BossSpectacle {
  const hp = opts.hpRatio ?? 1;
  const phase =
    opts.phase ??
    (hp > 0.66 ? 0 : hp > 0.33 ? 1 : hp > 0.12 ? 2 : 3);
  const table = [
    { title: "PHASE I · PROBE", telegraph: "Learn the arc · don't greed", color: "#fbbf24" },
    { title: "PHASE II · FURY", telegraph: "Dash the slam · punish recovery", color: "#fb923c" },
    { title: "PHASE III · BREAK", telegraph: "Burst window after roar", color: "#f43f5e" },
    { title: "PHASE IV · LAST", telegraph: "One mistake ends the myth", color: "#e11d48" },
  ] as const;
  const row = table[Math.min(3, Math.max(0, phase))]!;
  const t = opts.time ?? 0;
  return {
    phase,
    title: row.title,
    telegraph: opts.teachTip || row.telegraph,
    color: row.color,
    ringPulse: 0.55 + 0.45 * Math.abs(Math.sin(t * 2.8)),
    slamFlash: phase >= 2 ? 0.3 + 0.2 * Math.sin(t * 6) : 0,
  };
}

/* ─── P1 Weapon projectile fantasy ─── */

export type WeaponVfx = {
  core: string;
  glow: string;
  trail: string;
  shape: "bolt" | "orb" | "beam" | "shard" | "ring" | "flame";
  scale: number;
  tip: string;
};

const WEAPON_VFX: Record<string, WeaponVfx> = {
  starter: { core: "#e2e8f0", glow: "#94a3b8", trail: "#64748b88", shape: "bolt", scale: 1, tip: "STANDARD" },
  pulse_rifle: { core: "#67e8f9", glow: "#22d3ee", trail: "#06b6d488", shape: "bolt", scale: 1.05, tip: "PULSE" },
  cryo_lance: { core: "#a5f3fc", glow: "#38bdf8", trail: "#0ea5e988", shape: "beam", scale: 1.15, tip: "CRYO" },
  flame_cannon: { core: "#fdba74", glow: "#f97316", trail: "#ea580c99", shape: "flame", scale: 1.2, tip: "FLAME" },
  void_scatter: { core: "#d8b4fe", glow: "#a855f7", trail: "#7c3aed88", shape: "shard", scale: 0.95, tip: "VOID" },
  rail_spike: { core: "#fef08a", glow: "#eab308", trail: "#ca8a0488", shape: "beam", scale: 1.25, tip: "RAIL" },
  nova_orb: { core: "#f9a8d4", glow: "#ec4899", trail: "#db277788", shape: "orb", scale: 1.3, tip: "NOVA" },
  echo_prism: { core: "#5eead4", glow: "#14b8a6", trail: "#0d948888", shape: "ring", scale: 1.1, tip: "PRISM" },
};

export function weaponVfxFor(weaponId: string): WeaponVfx {
  const id = (weaponId || "starter").toLowerCase();
  if (WEAPON_VFX[id]) return WEAPON_VFX[id]!;
  // fuzzy
  if (id.includes("cryo") || id.includes("ice")) return WEAPON_VFX.cryo_lance!;
  if (id.includes("flame") || id.includes("fire")) return WEAPON_VFX.flame_cannon!;
  if (id.includes("void") || id.includes("scatter")) return WEAPON_VFX.void_scatter!;
  if (id.includes("rail") || id.includes("sniper")) return WEAPON_VFX.rail_spike!;
  if (id.includes("nova") || id.includes("orb")) return WEAPON_VFX.nova_orb!;
  if (id.includes("echo") || id.includes("prism")) return WEAPON_VFX.echo_prism!;
  if (id.includes("pulse") || id.includes("rifle")) return WEAPON_VFX.pulse_rifle!;
  // hash fallback color
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  const hue = h % 360;
  return {
    core: `hsl(${hue} 90% 75%)`,
    glow: `hsl(${hue} 85% 55%)`,
    trail: `hsl(${hue} 70% 40% / 0.5)`,
    shape: (["bolt", "orb", "shard", "beam"] as const)[h % 4]!,
    scale: 1 + (h % 5) * 0.04,
    tip: id.slice(0, 8).toUpperCase() || "ARM",
  };
}

export function drawWeaponProjectile(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  ang: number,
  vfx: WeaponVfx,
  fromPlayer: boolean,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  const s = vfx.scale * (fromPlayer ? 1 : 0.85);
  ctx.shadowColor = vfx.glow;
  ctx.shadowBlur = fromPlayer ? 12 : 6;
  ctx.fillStyle = vfx.core;
  ctx.strokeStyle = vfx.glow;
  ctx.lineWidth = 1.5;
  if (vfx.shape === "orb") {
    ctx.beginPath();
    ctx.arc(0, 0, 5 * s, 0, Math.PI * 2);
    ctx.fill();
  } else if (vfx.shape === "beam") {
    ctx.fillRect(-10 * s, -1.5 * s, 18 * s, 3 * s);
    ctx.fillStyle = vfx.glow;
    ctx.fillRect(6 * s, -0.8 * s, 6 * s, 1.6 * s);
  } else if (vfx.shape === "shard") {
    ctx.beginPath();
    ctx.moveTo(8 * s, 0);
    ctx.lineTo(-4 * s, 3.5 * s);
    ctx.lineTo(-2 * s, 0);
    ctx.lineTo(-4 * s, -3.5 * s);
    ctx.closePath();
    ctx.fill();
  } else if (vfx.shape === "ring") {
    ctx.beginPath();
    ctx.arc(0, 0, 5.5 * s, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 2 * s, 0, Math.PI * 2);
    ctx.fill();
  } else if (vfx.shape === "flame") {
    ctx.beginPath();
    ctx.moveTo(7 * s, 0);
    ctx.quadraticCurveTo(0, -5 * s, -6 * s, 0);
    ctx.quadraticCurveTo(0, 5 * s, 7 * s, 0);
    ctx.fill();
  } else {
    // bolt
    ctx.beginPath();
    ctx.moveTo(7 * s, 0);
    ctx.lineTo(-5 * s, 2.5 * s);
    ctx.lineTo(-3 * s, 0);
    ctx.lineTo(-5 * s, -2.5 * s);
    ctx.closePath();
    ctx.fill();
  }
  // trail
  ctx.shadowBlur = 0;
  ctx.globalAlpha = 0.45;
  ctx.strokeStyle = vfx.trail;
  ctx.beginPath();
  ctx.moveTo(-4 * s, 0);
  ctx.lineTo(-14 * s, 0);
  ctx.stroke();
  ctx.restore();
}

/* ─── P1 Chapter elite beat ─── */

export type ChapterBeat = {
  chapter: number;
  biome: string;
  eliteId: string;
  eliteName: string;
  eliteColor: string;
  ostHint: string;
  blurb: string;
};

const CHAPTER_BEATS: ChapterBeat[] = [
  { chapter: 1, biome: "meadow", eliteId: "thorn_warden", eliteName: "Thorn Warden", eliteColor: "#86efac", ostHint: "pastoral tension", blurb: "Green lanes · first scars" },
  { chapter: 2, biome: "desert", eliteId: "sand_raider", eliteName: "Sand Raider", eliteColor: "#fbbf24", ostHint: "dry percussion", blurb: "Heat haze · long sightlines" },
  { chapter: 3, biome: "snow", eliteId: "frost_marksman", eliteName: "Frost Marksman", eliteColor: "#7dd3fc", ostHint: "cold pad", blurb: "Ice glint · punish freezes" },
  { chapter: 4, biome: "mountain", eliteId: "ridge_brute", eliteName: "Ridge Brute", eliteColor: "#fb923c", ostHint: "stone drums", blurb: "Altitude · heavy steps" },
  { chapter: 5, biome: "neon", eliteId: "echo_specter", eliteName: "Echo Specter", eliteColor: "#c084fc", ostHint: "glitch choir", blurb: "Memory warps · dash or die" },
];

export function chapterBeatForStage(stage: number): ChapterBeat {
  const ch = Math.max(1, Math.min(5, Math.ceil(stage / 5)));
  return CHAPTER_BEATS[ch - 1] || CHAPTER_BEATS[0]!;
}

export function chapterEliteHint(stage: number): string {
  const b = chapterBeatForStage(stage);
  return `Ch.${b.chapter} elite · ${b.eliteName}`;
}

/* ─── P2 Soft UA runbook ─── */

export const UA_RUNBOOK = {
  title: "MNEMORA Soft UA Runbook",
  version: AUDIT_PACK.version,
  markets: ["PH", "ID", "BR", "TR", "MX"],
  days: 14,
  daily: [
    "Check D1 / CPI / D7 ROAS in MMP + paste into /ops",
    "Play 20 instrumented runs or pull cohort sample",
    "Watch boss S1 reach · target ≥35%",
    "Confirm rewarded ad + starter pack impressions",
    "No scale if CPI > $1.2 or D7 ROAS < 0.4",
  ],
  gates: {
    d1: 0.4,
    d7: 0.15,
    cpiMax: 1.2,
    roasD7: 0.4,
    bossS1: 0.35,
  },
  killCriteria: [
    "D1 < 30% after 5k installs → FTUE/art fix before spend",
    "Boss S1 < 25% → difficulty / teach",
    "Payer < 1% with fair mon only → offer packaging, not power P2W",
  ],
} as const;

export function uaRunbookMarkdown(): string {
  return `# ${UA_RUNBOOK.title}

**Game** ${GAME_IDENTITY.title} · **Build** ${UA_RUNBOOK.version}  
**Markets** ${UA_RUNBOOK.markets.join(" · ")} · **Window** ${UA_RUNBOOK.days} days

## Daily checklist
${UA_RUNBOOK.daily.map((d, i) => `${i + 1}. ${d}`).join("\n")}

## Gates
- D1 ≥ ${UA_RUNBOOK.gates.d1 * 100}%
- D7 ≥ ${UA_RUNBOOK.gates.d7 * 100}%
- CPI ≤ $${UA_RUNBOOK.gates.cpiMax}
- D7 ROAS ≥ ${UA_RUNBOOK.gates.roasD7}
- Boss S1 reach ≥ ${UA_RUNBOOK.gates.bossS1 * 100}%

## Kill / pivot
${UA_RUNBOOK.killCriteria.map((k) => `- ${k}`).join("\n")}

## Dashboard
Open **/ops** → paste CPI / D1 / D7 / ROAS → Soft KPI Truth + Share Card.

${GAME_IDENTITY.tagline}
`;
}

export function paintUaRunbookCard(): string {
  const W = 1200;
  const H = 675;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#0c1210");
  g.addColorStop(1, "#152028");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = BRAND.color.accent;
  ctx.font = "800 26px Orbitron, system-ui, sans-serif";
  ctx.fillText(GAME_IDENTITY.title + " · SOFT UA RUNBOOK", 48, 64);
  ctx.fillStyle = "#f2f5f0";
  ctx.font = "700 22px system-ui, sans-serif";
  let y = 120;
  for (const line of [
    `Markets: ${UA_RUNBOOK.markets.join(" · ")}`,
    `D1≥40% · D7≥15% · CPI≤$1.2 · D7 ROAS≥0.4`,
    `Boss S1 reach ≥35% · 14-day window`,
    `Paste UA into /ops before green light`,
    `No power P2W · fair cosmetics only`,
  ]) {
    ctx.fillText(line, 48, y);
    y += 48;
  }
  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.font = "600 16px system-ui, sans-serif";
  ctx.fillText(UA_RUNBOOK.version + " · " + GAME_IDENTITY.tagline, 48, 620);
  track("ua_runbook_card", {});
  return c.toDataURL("image/png");
}
