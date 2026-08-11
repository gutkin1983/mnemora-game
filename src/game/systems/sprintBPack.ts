/**
 * Sprint B · Desire + Boss juice · v3.40
 * S4 boss tele · S6 front icons · D1 shop MODE · D3 hangar identity · D6 starter art
 */
import type { FrontId } from "./surfacePassP012";
import { FRONTS } from "./surfacePassP012";
import { modeForWeapon } from "./notArcheroP0";
import { WEAPON_DEFS } from "../weapons";
import type { WeaponId } from "../types";

export const SPRINT_B = {
  version: "3.40.0",
  tickets: ["S4_boss_tele", "S6_front_icons", "D1_shop_mode", "D3_hangar_id", "D6_starter_art"],
} as const;

/** S6 front visual chips */
export const FRONT_VISUAL: Record<
  FrontId,
  { emoji: string; sky: string; ground: string; motif: string }
> = {
  meadow: { emoji: "🌿", sky: "#14532d", ground: "#4ade80", motif: "courtyard" },
  peak: { emoji: "❄", sky: "#0c4a6e", ground: "#7dd3fc", motif: "bridge" },
  dunes: { emoji: "🏜", sky: "#78350f", ground: "#fbbf24", motif: "open" },
  rift: { emoji: "✦", sky: "#4c1d95", ground: "#c084fc", motif: "ring" },
};

export function frontVisual(id: FrontId | string) {
  return FRONT_VISUAL[(id as FrontId) in FRONT_VISUAL ? (id as FrontId) : "meadow"]!;
}

/** D1 shop weapon card extras */
export function shopWeaponModeLine(weaponId: string): {
  verb: string;
  tag: string;
  color: string;
  desire: string;
} {
  const mode = modeForWeapon(weaponId);
  const def = WEAPON_DEFS[weaponId as WeaponId];
  const desire =
    mode.verb === "BLAST" || mode.verb === "PIERCE" || mode.verb === "PRISM"
      ? "HIGH DESIRE"
      : mode.verb === "BEAM" || mode.verb === "STREAM"
        ? "STARTER ICONIC"
        : "RUN IDENTITY";
  return {
    verb: mode.verb,
    tag: mode.tag,
    color: def?.color || "#5cf2ff",
    desire,
  };
}

/** S4 boss telegraph intensity helpers */
export const BOSS_TELE = {
  warnSec: 0.72,
  slamR: 130,
  labelHold: 1.1,
  phaseFlash: 0.55,
} as const;

export function bossPhaseBanner(phaseName: string, accent: string): {
  title: string;
  accent: string;
  hold: number;
} {
  return {
    title: phaseName || "PHASE SHIFT",
    accent,
    hold: BOSS_TELE.phaseFlash,
  };
}

/** D6 starter pack content cards */
export const STARTER_SHOWCASE = [
  { icon: "◆", label: "220 Gems", sub: "Void / premium skins" },
  { icon: "₿", label: "1500 Coins", sub: "Hangar + weapons" },
  { icon: "✨", label: "Cosmetics only", sub: "No combat P2W" },
] as const;

export function hangarIdentityCopy(): {
  powerNote: string;
  statsLabel: string;
  atkHint: string;
} {
  return {
    powerNote: "Identity first · combat power soft-capped · kinetic & looks scale desire",
    statsLabel: "SOFT COMBAT (capped in run)",
    atkHint: "Ranks above soft-cap are display only",
  };
}

export { FRONTS };
