/**
 * RUN IDENTITY P0 · v3.34
 * Signature: "The Run Remembers You"
 * 1. Echo Dash — dash leaves a firing ghost
 * 2. Weapon modes — top guns are distinct gameplay verbs
 * 3. War Death Card — full death-as-brand
 * 4. Adaptive room always plain
 * 5. Pilot scars — light meta memory
 */
import type { MetaSave, WeaponId } from "../types";
import { WEAPON_DEFS } from "../weapons";
import { plainCombatChip } from "./algoUxP0";

export const RUN_IDENTITY = {
  version: "3.34.0",
  fantasy: "The Run Remembers You",
  pillars: ["echo_dash", "weapon_modes", "war_death_card", "adaptive_surface", "pilot_scars"],
} as const;

/* ═══ 1. ECHO DASH ═══ */

export interface EchoGhost {
  x: number;
  y: number;
  facingX: number;
  facingY: number;
  life: number;
  maxLife: number;
  fireCd: number;
  fireInterval: number;
  color: string;
  weaponId?: string;
  masteryLv?: number;
  label?: string;
  style?: string;
  doubleEcho?: boolean;
}

export const ECHO_DASH = {
  life: 0.55,
  fireInterval: 0.14,
  dmgMul: 0.55,
  color: "#5cf2ff",
} as const;

export function spawnEchoGhost(
  x: number,
  y: number,
  fx: number,
  fy: number,
  color: string = ECHO_DASH.color as string,
  extra?: Partial<EchoGhost>,
): EchoGhost {
  const life = extra?.life ?? ECHO_DASH.life;
  return {
    x,
    y,
    facingX: fx,
    facingY: fy,
    life,
    maxLife: life,
    fireCd: 0.05,
    fireInterval: extra?.fireInterval ?? ECHO_DASH.fireInterval,
    color,
    weaponId: extra?.weaponId,
    masteryLv: extra?.masteryLv,
    label: extra?.label,
    style: extra?.style,
    doubleEcho: extra?.doubleEcho,
  };
}

/* ═══ 2. WEAPON MODES (gameplay verbs) ═══ */

export type WeaponModeId =
  | "rail_beam"
  | "twin_stream"
  | "vulcan_spray"
  | "cryo_lock"
  | "shard_blast"
  | "cannon_pierce"
  | "generic";

export interface WeaponMode {
  id: WeaponModeId;
  verb: string;
  /** short combat chip */
  tag: string;
  bulletScale: number;
  speedMul: number;
  knockback: number;
  pierce: number;
  homing: number;
  spreadJitter: number;
  trail: "line" | "dots" | "flame" | "ice" | "spark" | "heavy";
  secondaryEvery: number; // shots between secondary FX pulse
  secondary: "none" | "shockwave" | "freeze_ring" | "ember" | "split_spark" | "rail_line";
}

/** Hard-unique feel for first 6 cost ladder weapons */
export const WEAPON_MODES: Partial<Record<WeaponId, WeaponMode>> = {
  pulse_rail: {
    id: "rail_beam",
    verb: "BEAM",
    tag: "Rail bolts",
    bulletScale: 1.05,
    speedMul: 1.12,
    knockback: 0.15,
    pierce: 0,
    homing: 0,
    spreadJitter: 0.02,
    trail: "line",
    secondaryEvery: 4,
    secondary: "rail_line",
  },
  twin_blaster: {
    id: "twin_stream",
    verb: "STREAM",
    tag: "Dual stream",
    bulletScale: 0.85,
    speedMul: 1.05,
    knockback: 0.08,
    pierce: 0,
    homing: 0,
    spreadJitter: 0.04,
    trail: "dots",
    secondaryEvery: 6,
    secondary: "split_spark",
  },
  vulcan_smg: {
    id: "vulcan_spray",
    verb: "SPRAY",
    tag: "Spray & pray",
    bulletScale: 0.72,
    speedMul: 0.95,
    knockback: 0.05,
    pierce: 0,
    homing: 0,
    spreadJitter: 0.14,
    trail: "spark",
    secondaryEvery: 8,
    secondary: "ember",
  },
  cryo_lance: {
    id: "cryo_lock",
    verb: "LOCK",
    tag: "Ice lock-on",
    bulletScale: 1.1,
    speedMul: 0.88,
    knockback: 0.2,
    pierce: 0,
    homing: 0.55,
    spreadJitter: 0,
    trail: "ice",
    secondaryEvery: 3,
    secondary: "freeze_ring",
  },
  shard_shotgun: {
    id: "shard_blast",
    verb: "BLAST",
    tag: "Point blank",
    bulletScale: 0.9,
    speedMul: 0.9,
    knockback: 0.55,
    pierce: 0,
    homing: 0,
    spreadJitter: 0.08,
    trail: "spark",
    secondaryEvery: 2,
    secondary: "shockwave",
  },
  rail_cannon: {
    id: "cannon_pierce",
    verb: "PIERCE",
    tag: "Heavy pierce",
    bulletScale: 1.35,
    speedMul: 1.25,
    knockback: 0.4,
    pierce: 2,
    homing: 0,
    spreadJitter: 0,
    trail: "heavy",
    secondaryEvery: 1,
    secondary: "rail_line",
  },
  acid_sprayer: {
    id: "generic",
    verb: "MELT",
    tag: "Poison cone",
    bulletScale: 0.95,
    speedMul: 0.92,
    knockback: 0.12,
    pierce: 0,
    homing: 0.1,
    spreadJitter: 0.06,
    trail: "flame",
    secondaryEvery: 3,
    secondary: "ember",
  },
  nova_scatter: {
    id: "generic",
    verb: "NOVA",
    tag: "Arc burn",
    bulletScale: 1.0,
    speedMul: 1.0,
    knockback: 0.22,
    pierce: 0,
    homing: 0,
    spreadJitter: 0.05,
    trail: "flame",
    secondaryEvery: 2,
    secondary: "shockwave",
  },
  plasma_orb: {
    id: "generic",
    verb: "ORB",
    tag: "Fat seeker",
    bulletScale: 1.45,
    speedMul: 0.78,
    knockback: 0.35,
    pierce: 0,
    homing: 0.7,
    spreadJitter: 0,
    trail: "heavy",
    secondaryEvery: 2,
    secondary: "split_spark",
  },
  flame_jet: {
    id: "generic",
    verb: "BLAZE",
    tag: "Short melt",
    bulletScale: 0.88,
    speedMul: 0.85,
    knockback: 0.18,
    pierce: 0,
    homing: 0,
    spreadJitter: 0.12,
    trail: "flame",
    secondaryEvery: 4,
    secondary: "ember",
  },
  thunder_rod: {
    id: "generic",
    verb: "BOLT",
    tag: "Triple chain",
    bulletScale: 1.05,
    speedMul: 1.18,
    knockback: 0.25,
    pierce: 1,
    homing: 0.15,
    spreadJitter: 0.03,
    trail: "spark",
    secondaryEvery: 3,
    secondary: "rail_line",
  },
  vortex_blade: {
    id: "generic",
    verb: "RETURN",
    tag: "Boomerang",
    bulletScale: 1.15,
    speedMul: 0.95,
    knockback: 0.45,
    pierce: 1,
    homing: 0.2,
    spreadJitter: 0,
    trail: "line",
    secondaryEvery: 2,
    secondary: "shockwave",
  },
  prism_beam: {
    id: "generic",
    verb: "PRISM",
    tag: "Rainbow pierce",
    bulletScale: 1.2,
    speedMul: 1.35,
    knockback: 0.3,
    pierce: 3,
    homing: 0,
    spreadJitter: 0,
    trail: "line",
    secondaryEvery: 1,
    secondary: "rail_line",
  },
  hex_drone: {
    id: "generic",
    verb: "DRONE",
    tag: "Orbit field",
    bulletScale: 0.8,
    speedMul: 0.9,
    knockback: 0.1,
    pierce: 0,
    homing: 0.4,
    spreadJitter: 0.05,
    trail: "dots",
    secondaryEvery: 5,
    secondary: "freeze_ring",
  },
  solar_bow: {
    id: "generic",
    verb: "SOLAR",
    tag: "Sun arrows",
    bulletScale: 1.15,
    speedMul: 1.15,
    knockback: 0.28,
    pierce: 1,
    homing: 0.1,
    spreadJitter: 0.02,
    trail: "flame",
    secondaryEvery: 2,
    secondary: "ember",
  },

};

export function modeForWeapon(id: WeaponId | string): WeaponMode {
  const m = WEAPON_MODES[id as WeaponId];
  if (m) return m;
  // Growth #5 extra modes filled via EXTRA_MODE_LOOKUP (avoid cycle: growthRest imports types only)
  const extra = (globalThis as unknown as { __EXTRA_WEAPON_MODES?: Record<string, WeaponMode> }).__EXTRA_WEAPON_MODES?.[String(id)];
  if (extra) return extra;
  const def = WEAPON_DEFS[id as WeaponId];
  return {
    id: "generic",
    verb: def?.role?.toUpperCase() || "FIRE",
    tag: def?.traits?.[0] || "Shot",
    bulletScale: 1,
    speedMul: 1,
    knockback: 0.1,
    pierce: 0,
    homing: def?.style === "cryo" || def?.style === "plasma" ? 0.35 : 0,
    spreadJitter: 0.03,
    trail: "line",
    secondaryEvery: 5,
    secondary: "none",
  };
}

/* ═══ 3. WAR DEATH CARD ═══ */

export function warDeathCard(input: {
  stage: number;
  kills: number;
  grade: string;
  killer: string;
  tip: string;
  weapon: string;
  scars: string[];
  emo?: string;
  version?: string;
}): {
  title: string;
  subtitle: string;
  line: string;
  shareLine: string;
  scarsLine: string;
} {
  const title = "WAR CARD";
  const subtitle = `${input.grade}-RANK WIPE · STAGE ${input.stage}`;
  const line = `Downed by ${input.killer} · ${input.kills} kills · ${input.weapon}`;
  const scarsLine = input.scars.length
    ? `Scars: ${input.scars.slice(0, 3).join(" · ")}`
    : "First blood on the record";
  const shareLine = [
    `REVOXEL NEON · ${input.grade}-rank`,
    `Stage ${input.stage} · ${input.kills} kills`,
    `by ${input.killer}`,
    input.tip ? `💡 ${input.tip}` : "",
    scarsLine,
    "The run remembers you.",
  ]
    .filter(Boolean)
    .join("\n");
  return { title, subtitle, line, shareLine, scarsLine };
}

/* ═══ 4. Adaptive surface (always on) ═══ */

export function adaptiveRoomLine(input: {
  emoState?: string | null;
  emoBanner?: string | null;
  algoReason?: string | null;
}): { line: string; color: string } {
  const chip = plainCombatChip(input);
  // Always show — even calm
  if (!chip.line.includes("·")) {
    return { line: `${chip.line} · Room adapts to you`, color: chip.color };
  }
  return chip;
}

/* ═══ 5. PILOT SCARS ═══ */

export type ScarId =
  | "scar_sniper"
  | "scar_elite"
  | "scar_boss"
  | "scar_swarm"
  | "scar_hazard"
  | "scar_comeback"
  | "scar_nohit"
  | "scar_echo";

export const SCAR_DEFS: Record<
  ScarId,
  { name: string; blurb: string; icon: string }
> = {
  scar_sniper: { name: "Scoped", blurb: "Fell to long range", icon: "◎" },
  scar_elite: { name: "Marked", blurb: "Elite took you down", icon: "◆" },
  scar_boss: { name: "Scarred", blurb: "Boss chapter wound", icon: "☠" },
  scar_swarm: { name: "Overrun", blurb: "Swarm pressure", icon: "※" },
  scar_hazard: { name: "Burned", blurb: "Hazard lesson", icon: "▲" },
  scar_comeback: { name: "Unbroken", blurb: "Revived and pushed", icon: "↺" },
  scar_nohit: { name: "Ghost Touch", blurb: "No-hit room etched", icon: "✧" },
  scar_echo: { name: "Echo Pilot", blurb: "Lived by the afterimage", icon: "〰" },
};

export function scarFromDeath(killer: string, stage: number, isBoss: boolean): ScarId {
  const k = (killer || "").toLowerCase();
  if (isBoss || stage % 5 === 0) return "scar_boss";
  if (/sniper|rail|scope/.test(k)) return "scar_sniper";
  if (/elite|champion|armored|vampiric/.test(k)) return "scar_elite";
  if (/hazard|trap|bomb|lava|storm/.test(k)) return "scar_hazard";
  if (/swarm|runner|pack|fodder/.test(k)) return "scar_swarm";
  return "scar_elite";
}

export function addPilotScar(meta: MetaSave, scar: ScarId): MetaSave {
  const list = [...(meta.pilotScars || [])];
  if (!list.includes(scar)) list.push(scar);
  // keep last 12
  const pilotScars = list.slice(-12);
  return { ...meta, pilotScars };
}

export function scarNames(meta: MetaSave): string[] {
  return (meta.pilotScars || []).map((id) => SCAR_DEFS[id as ScarId]?.name || id);
}

export function rememberedLayoutNote(meta: MetaSave, layoutId?: string): string {
  const mem = meta.rememberedLayouts || [];
  if (layoutId && mem.includes(layoutId)) {
    return "You know this ground";
  }
  if (mem.length >= 3) return `${mem.length} grounds remembered`;
  return "New ground";
}

export function rememberLayout(meta: MetaSave, layoutId: string): MetaSave {
  if (!layoutId) return meta;
  const rememberedLayouts = [...new Set([...(meta.rememberedLayouts || []), layoutId])].slice(-20);
  return { ...meta, rememberedLayouts };
}

/** @deprecated use RUN_IDENTITY */
export const NOT_ARCHERO = RUN_IDENTITY;
