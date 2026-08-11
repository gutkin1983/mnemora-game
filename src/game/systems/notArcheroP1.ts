/**
 * Run Identity P1 · Identity wave · v3.35
 * Pilot dossier · Boss personal counters · Kinetic front-and-center
 */
import type { MetaSave, WeaponId } from "../types";
import { getBossLegend, type BossLegend } from "./bossLegends";
import { SCAR_DEFS, type ScarId, modeForWeapon } from "./notArcheroP0";
import { energyHud, loadEnergyState, type EnergyState } from "./energyTokens";
import { WEAPON_DEFS } from "../weapons";

export const RUN_IDENTITY_P1 = {
  version: "3.35.0",
  pillars: ["pilot_dossier", "boss_counters", "kinetic_front", "legend_depth"],
} as const;

/* ═══ PILOT DOSSIER ═══ */

export type DossierStat = {
  label: string;
  value: string;
  accent: string;
};

export function pilotDossier(meta: MetaSave, energy?: EnergyState): {
  callsign: string;
  rank: string;
  stats: DossierStat[];
  scars: { id: string; name: string; blurb: string; icon: string }[];
  grounds: string[];
  motto: string;
  kinetic: ReturnType<typeof energyHud>;
  weaponLine: string;
} {
  const es = energy ?? loadEnergyState();
  const kinetic = energyHud(es);
  const runs = meta.totalRuns || 0;
  const best = meta.bestStage || 0;
  const scars = (meta.pilotScars || []).map((id) => {
    const d = SCAR_DEFS[id as ScarId];
    return {
      id,
      name: d?.name || id,
      blurb: d?.blurb || "",
      icon: d?.icon || "·",
    };
  });
  const grounds = meta.rememberedLayouts || [];
  const rank =
    best >= 25 ? "WAR VETERAN" : best >= 15 ? "FIELD ACE" : best >= 8 ? "OPERATIVE" : best >= 5 ? "RECRUIT" : "ROOKIE";
  const gender = String(meta.skin || "").startsWith("female") ? "Pilot" : "Pilot";
  const callsign =
    scars.length >= 4 ? `${gender} · Scarred` : scars.some((s) => s.id === "scar_nohit") ? `${gender} · Ghost` : `${gender} · Neon`;

  const w = WEAPON_DEFS[meta.weapon as WeaponId];
  const mode = modeForWeapon(meta.weapon as WeaponId);

  const motto =
    scars.some((s) => s.id === "scar_comeback")
      ? "Unbroken. The run still wants you."
      : scars.some((s) => s.id === "scar_boss")
        ? "Boss blood on the record. Finish it."
        : kinetic.tokens > 0
          ? "Heat becomes tokens. Tokens become legend."
          : "Every room writes your name.";

  return {
    callsign,
    rank,
    stats: [
      { label: "BEST FRONT", value: `Stage ${best}`, accent: "#5cf2ff" },
      { label: "SORTIES", value: String(runs), accent: "#94a3b8" },
      { label: "SCARS", value: String(scars.length), accent: "#fb7185" },
      { label: "GROUNDS", value: String(grounds.length), accent: "#34d399" },
      { label: "◆ TOKENS", value: String(kinetic.tokens), accent: "#a78bfa" },
      { label: "⚡ ENERGY", value: String(kinetic.energy), accent: "#67e8f9" },
    ],
    scars,
    grounds: grounds.slice(-8),
    motto,
    kinetic,
    weaponLine: `${w?.name || meta.weapon} · ${mode.verb} · ${mode.tag}`,
  };
}

/* ═══ BOSS PERSONAL COUNTERS ═══ */

export type BossCounter = {
  legend: BossLegend;
  /** Personal line based on pilot scars / weapon */
  personal: string;
  counters: string[];
  danger: string;
  exploit: string;
  phaseHints: string[];
};

const BOSS_COUNTER_TABLE: Record<
  string,
  { danger: string; exploit: string; phases: string[]; counters: string[] }
> = {
  overlord: {
    danger: "Ring shock + add flood",
    exploit: "Dash through ring · Echo ghost on shockwave · burn adds",
    phases: ["Spread", "Shock", "Enrage"],
    counters: ["echo_dash", "orbit", "spray"],
  },
  frost_titan: {
    danger: "Freeze lock feet",
    exploit: "Never stop · cryo-proof movement · punish after mortar",
    phases: ["Frost", "Mortar", "Shatter"],
    counters: ["mobility", "burst", "pierce"],
  },
  sand_colossus: {
    danger: "Charge lanes + dust cone",
    exploit: "Side-step only · shotgun blast at end of charge",
    phases: ["Charge", "Storm", "Slam"],
    counters: ["side_step", "blast", "close"],
  },
  void_wraith: {
    danger: "Blink + plasma",
    exploit: "Hold fire on blink · unload when solid · rail pierce",
    phases: ["Blink", "Barrage", "Rift"],
    counters: ["patience", "pierce", "lock"],
  },
  storm_king: {
    danger: "Pulse crest + drones",
    exploit: "Clear drones first · spray/stream · dash pulse",
    phases: ["Drones", "Pulse", "Throne"],
    counters: ["spray", "echo_dash", "aoe"],
  },
  magma_duke: {
    danger: "Lava rings + thralls",
    exploit: "Don't greed center · kite thralls · pierce duke",
    phases: ["Erupt", "Thralls", "Core"],
    counters: ["kite", "pierce", "dot"],
  },
};

export function bossPersonalCounter(
  bossId: string | null | undefined,
  meta: MetaSave,
): BossCounter {
  const legend = getBossLegend(bossId);
  const id = String(legend.id);
  const table = BOSS_COUNTER_TABLE[id] || {
    danger: legend.threat,
    exploit: legend.tip,
    phases: ["Phase 1", "Phase 2", "Rage"],
    counters: ["dodge", "focus"],
  };
  const scars = meta.pilotScars || [];
  const mode = modeForWeapon(meta.weapon as WeaponId);
  const parts: string[] = [];

  if (scars.includes("scar_boss")) {
    parts.push("You've bled here before — trust the pattern, not the panic.");
  }
  if (scars.includes("scar_echo") || (meta.echoDashCount || 0) >= 3) {
    parts.push("Your Echo Dash is a second gun — drop it on shockwaves.");
  }
  if (scars.includes("scar_nohit")) {
    parts.push("Ghost Touch pilot: one clean phase is worth more than greed DPS.");
  }
  if (mode.verb === "PIERCE" || mode.verb === "BEAM") {
    parts.push(`${mode.verb} mode: punish long openings, don't spray panic.`);
  }
  if (mode.verb === "SPRAY" || mode.verb === "STREAM") {
    parts.push(`${mode.verb} mode: shred adds, then re-focus boss.`);
  }
  if (mode.verb === "LOCK") {
    parts.push("LOCK mode: freeze windows are your reload.");
  }
  if (mode.verb === "BLAST") {
    parts.push("BLAST mode: only commit point-blank after telegraph ends.");
  }
  if (!parts.length) {
    parts.push("Room adapts — so should you. Learn one phase, then strike.");
  }

  return {
    legend,
    personal: parts[0]!,
    counters: table.counters,
    danger: table.danger,
    exploit: table.exploit,
    phaseHints: table.phases,
  };
}

/** Overlay lines for boss intro card */
export function bossCardFromCounter(c: BossCounter): {
  name: string;
  title: string;
  line: string;
  accent: string;
  phases: string[];
  personal: string;
} {
  return {
    name: c.legend.title,
    title: c.legend.epithet,
    line: `${c.danger} · ${c.exploit}`,
    accent: c.legend.color,
    phases: c.phaseHints,
    personal: c.personal,
  };
}

/* ═══ KINETIC FRONT ═══ */

export function kineticCombatHint(es: EnergyState): string {
  const h = energyHud(es);
  if (h.chargePct >= 85) return `⚡ ${h.chargePct}% · TOKEN IMMINENT`;
  if (h.tokens > 0) return `◆${h.tokens} · ${h.energy}⚡`;
  return `⚡ ${h.energy} · next ${h.nextIn}`;
}

export function kineticMilestoneToast(minted: number, gained: number): string {
  if (minted > 0) return `KINETIC MINT · +${minted} ◆T`;
  if (gained >= 20) return `HEAT +${gained}⚡`;
  return "";
}

/** Dossier XP-ish score for UI flex */
export function dossierScore(meta: MetaSave, es?: EnergyState): number {
  const e = es ?? loadEnergyState();
  return (
    (meta.bestStage || 0) * 10 +
    (meta.totalRuns || 0) * 2 +
    (meta.pilotScars || []).length * 15 +
    (meta.rememberedLayouts || []).length * 3 +
    (e.lifetimeTokens || 0) * 5 +
    Math.floor((e.lifetimeEnergy || 0) / 50)
  );
}

/** @deprecated use RUN_IDENTITY_P1 */
export const NOT_ARCHERO_P1 = RUN_IDENTITY_P1;
