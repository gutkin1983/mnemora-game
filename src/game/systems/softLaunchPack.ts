/**
 * Soft-launch pack P0–P2 — competitive gap closers.
 * Central knobs + pure helpers (engine/UI wire these).
 */
import type { MetaSave } from "../types";
import { chapterStars } from "./retentionPack";
import { readyEvos, EVOS, type EvoId } from "../progress";
import type { AbilityId } from "../types";
// AbilityId used for owned map keys

/** P0 combat / climax fairness */
export const SL_P0 = {
  /** Heal to at least this HP ratio when entering boss if below */
  bossEnterMinHpRatio: 0.42,
  /** Extra free medkit if still low after heal */
  bossEnterGrantMedkitIfBelow: 0.35,
  bossEnterHealMessage: "BOSS PREP · field meds",
  /** Treasure guidance */
  treasureHintSec: 2.4,
  treasureSpawnYFrac: 0.72,
  treasureChestYFrac: 0.42,
  /** Hit juice multipliers vs baseline trauma/hitstop */
  critTraumaMul: 1.35,
  bigHitTraumaMul: 1.25,
  critHitStop: 0.07,
  normalHitStop: 0.032,
  critZoom: 0.06,
  /** Weapon swap readability */
  weaponSwapBannerSec: 1.1,
  weaponSwapSilhouetteScale: 1.35,
} as const;

/** P1 retention chrome */
export const SL_P1 = {
  evoBannerSec: 2.2,
  almostMinStage: 4,
  almostRetryHpRatio: 0.55,
  almostRetryInvuln: 2.0,
  almostLabel: "ALMOST! · RETRY BOSS APPROACH",
  bossPhaseHud: true,
} as const;

/** P2 polish hooks */
export const SL_P2 = {
  hapticEnabledDefault: true,
  bpHomeShowTiers: 5,
  secondaryFxBoost: 1.15,
} as const;

export function bossEnterHealAmount(hp: number, maxHp: number): {
  hp: number;
  healed: number;
  grantMedkit: boolean;
  message: string | null;
} {
  const ratio = maxHp > 0 ? hp / maxHp : 1;
  if (ratio >= SL_P0.bossEnterMinHpRatio) {
    return { hp, healed: 0, grantMedkit: false, message: null };
  }
  const target = Math.round(maxHp * SL_P0.bossEnterMinHpRatio);
  const healed = Math.max(0, target - hp);
  return {
    hp: Math.min(maxHp, Math.max(hp, target)),
    healed,
    grantMedkit: ratio < SL_P0.bossEnterGrantMedkitIfBelow,
    message: SL_P0.bossEnterHealMessage,
  };
}

export function evoReadyList(
  owned: Map<AbilityId, number>,
  unlocked: Set<EvoId>,
): { id: EvoId; name: string; color: string }[] {
  return readyEvos(owned, unlocked).map((id) => ({
    id,
    name: EVOS[id].name,
    color: EVOS[id].color,
  }));
}

export function almostEligible(stage: number, diedOnBoss: boolean): boolean {
  return stage >= SL_P1.almostMinStage && (diedOnBoss || stage % 5 === 0 || stage >= 4);
}

export function chapterStarSummary(meta: MetaSave, chapter: number): {
  stars: number;
  claimed: boolean;
  label: string;
} {
  const stars = chapterStars(meta.bestStage, chapter);
  const claimed = (meta.chapterStarClaimed ?? []).includes(chapter);
  const label =
    stars >= 3 ? (claimed ? "★★★ CLAIMED" : "★★★ CLAIM REWARD") : "★".repeat(stars) + "☆".repeat(3 - stars);
  return { stars, claimed, label };
}

/** Light haptic via Vibration API (Capacitor/web) */
export function haptic(kind: "light" | "medium" | "heavy" | "success" | "error" = "light") {
  try {
    if (typeof navigator === "undefined" || !("vibrate" in navigator)) return;
    const pat =
      kind === "heavy"
        ? [18]
        : kind === "medium"
          ? [12]
          : kind === "success"
            ? [8, 30, 12]
            : kind === "error"
              ? [30, 40, 30]
              : [6];
    navigator.vibrate(pat);
  } catch {
    /* no haptic */
  }
}
