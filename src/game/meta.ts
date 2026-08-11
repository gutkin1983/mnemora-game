import type { MetaSave, MetaUpgrades, SkinId, WeaponId } from "./types";
import { HANGAR, MONETIZATION, POWER_CAPS, hangarCost } from "./config";
import { applyCombatSoftCaps } from "./abilities";
import { WEAPON_DEFS } from "./weapons";
import { masteryCombatMods } from "./systems/weaponMastery";
import { claimBpTier, bpTierFromXp } from "./systems/battlePass";
import { SKIN_DEFS, migrateSkinId } from "./skins";
import { calendarDayIndex, rewardForCalendarDay } from "./systems/loginCalendar";
import {
  computeStreakWithShield,
  claimComeback,
  evaluateComeback,
  touchLastActive,
  chapterStars,
} from "./systems/retentionPack";

const SAVE_KEY = "revoxel-neon-v3";

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof localStorage !== "undefined";
}


export const UPGRADE_MAX = HANGAR.maxRank;

export const UPGRADE_DEFS = {
  atk: {
    name: "Overclock Core",
    nameZh: "超频核心",
    desc: `+${HANGAR.atkPctPerRank * 100}% ATK / rank`,
    descZh: `每级攻击 +${HANGAR.atkPctPerRank * 100}%`,
    base: HANGAR.baseCost.atk,
  },
  hp: {
    name: "Nano Frame",
    nameZh: "纳米骨架",
    desc: `+${HANGAR.hpPctPerRank * 100}% HP / rank`,
    descZh: `每级生命 +${HANGAR.hpPctPerRank * 100}%`,
    base: HANGAR.baseCost.hp,
  },
  crit: {
    name: "Crit Matrix",
    nameZh: "暴击矩阵",
    desc: `+${HANGAR.critPerRank * 100}% crit / rank`,
    descZh: `每级暴击 +${HANGAR.critPerRank * 100}%`,
    base: HANGAR.baseCost.crit,
  },
  luck: {
    name: "Loot Chip",
    nameZh: "掉落芯片",
    desc: `+${HANGAR.luckPerRank * 100}% loot / rank`,
    descZh: `每级掉落 +${HANGAR.luckPerRank * 100}%`,
    base: HANGAR.baseCost.luck,
  },
  speed: {
    name: "Servo Boots",
    nameZh: "伺服靴",
    desc: `+${HANGAR.speedPctPerRank * 100}% move / rank`,
    descZh: `每级移速 +${HANGAR.speedPctPerRank * 100}%`,
    base: HANGAR.baseCost.speed,
  },
} as const;

export type UpgradeKey = keyof typeof UPGRADE_DEFS;

/** Shop-facing skin table */
export const SKINS: Record<
  SkinId,
  { name: string; nameZh: string; color: string; glow: string; cost: number; blurb: string; gender: string; currency: string }
> = Object.fromEntries(
  (Object.keys(SKIN_DEFS) as SkinId[]).map((id) => {
    const s = SKIN_DEFS[id];
    return [
      id,
      {
        name: s.name,
        nameZh: s.name,
        color: s.color,
        glow: s.glow,
        cost: s.cost,
        blurb: s.blurb,
        gender: s.gender,
        currency: s.currency,
      },
    ];
  }),
) as Record<
  SkinId,
  { name: string; nameZh: string; color: string; glow: string; cost: number; blurb: string; gender: string; currency: string }
>;

export const WEAPONS: Record<
  WeaponId,
  {
    name: string;
    blurb: string;
    cost: number;
    color: string;
    power: number;
    traits: string[];
  }
> = Object.fromEntries(
  (Object.keys(WEAPON_DEFS) as WeaponId[]).map((id) => {
    const w = WEAPON_DEFS[id];
    return [
      id,
      {
        name: w.name,
        blurb: `T${w.power} · ${w.role} · ${w.blurb}`,
        cost: w.cost,
        color: w.color,
        power: w.power,
        traits: w.traits,
      },
    ];
  }),
) as Record<
  WeaponId,
  { name: string; blurb: string; cost: number; color: string; power: number; traits: string[] }
>;

function defaultMeta(): MetaSave {
  return {
    version: 5,
    bankCoins: 120,
    bestStage: 0,
    maxCombo: 0,
    totalKills: 0,
    totalRuns: 0,
    upgrades: { atk: 0, hp: 0, crit: 0, luck: 0, speed: 0 },
    skin: "male_default",
    echoTrail: undefined as string | undefined,
    unlockedTrails: [] as string[],
    unlockedSkins: ["male_default", "female_default"],
    weapon: "pulse_rail",
    unlockedWeapons: ["pulse_rail"],
    dailyClaimDay: "",
    dailyStreak: 0,
    streakClaimed3: false,
    streakClaimed7: false,
    bpXp: 0,
    tutorialDone: false,
    gems: 40,
    removeAds: false,
    bpPremium: false,
    dailyChallengeClaims: [],
    bpClaimedFree: [],
    bpClaimedPremium: [],
    bankMedkits: 0,
    ratePromptShown: false,
    firstBossBonusClaimed: false,
    bossRushBest: 0,
    bossRushClears: 0,
    weaponMastery: {},
    relics: [],
    calendarDay: 0,
    calendarClaimDay: "",
    loadoutSlot: 0,
    loadouts: undefined,
    starterPackSeen: false,
    starterPackBought: false,
    starterPackReofferPending: false,
    firstClearBonusClaimed: false,
    boss1MilestoneClaimed: false,
    pilotScars: [],
    rememberedLayouts: [],
    echoDashCount: 0,
    selectedFront: "meadow",
    kineticCosmetics: [],
    kineticActive: undefined,
    lastActiveDay: "",
    comebackClaimDay: "",
    streakShieldCharges: 1,
    winMoreCharges: 0,
    chapterStarClaimed: [],
    dailyDungeonDay: "",
    dailyDungeonBest: 0,
    assistMode: false,
    hudScale: 1,
    hudCompact: false,
    prestigePts: 0,
    prestigeTitle: "rookie",
    weeklySkinClaimKey: "",
    styleMode: false,
    genderPicked: false,
    trailAura: "default",
    victoryPose: "salute",
    unlockedPoses: ["salute"],
    helmStyle: "none",
    hairStyle: "default",
    shareVariant: "tactical",
    sessionLength: 10,

  };
}

function normalizeMeta(m: MetaSave): MetaSave {
  m.skin = migrateSkinId(String(m.skin ?? "male_default"));
  m.unlockedSkins = Array.from(
    new Set([
      "male_default",
      "female_default",
      ...(m.unlockedSkins ?? []).map((s) => migrateSkinId(String(s))),
    ]),
  );
  if (!m.unlockedSkins.includes(m.skin)) m.skin = "male_default";
  m.gems = m.gems ?? 0;
  m.bpClaimedFree = m.bpClaimedFree ?? [];
  m.bpClaimedPremium = m.bpClaimedPremium ?? [];
  m.bankMedkits = m.bankMedkits ?? 0;
  m.streakClaimed3 = !!m.streakClaimed3;
  m.streakClaimed7 = !!m.streakClaimed7;
  m.ratePromptShown = !!m.ratePromptShown;
  m.firstBossBonusClaimed = !!m.firstBossBonusClaimed;
  m.bossRushBest = m.bossRushBest ?? 0;
  m.bossRushClears = m.bossRushClears ?? 0;
  m.weaponMastery = m.weaponMastery ?? {};
  m.relics = m.relics ?? [];
  m.calendarDay = m.calendarDay ?? 0;
  m.calendarClaimDay = m.calendarClaimDay ?? "";
  m.loadoutSlot = m.loadoutSlot ?? 0;
  m.starterPackSeen = !!m.starterPackSeen;
  m.starterPackBought = !!m.starterPackBought;
  m.starterPackReofferPending = !!m.starterPackReofferPending;
  m.firstClearBonusClaimed = !!m.firstClearBonusClaimed;
  m.boss1MilestoneClaimed = !!m.boss1MilestoneClaimed;
  m.pilotScars = Array.isArray(m.pilotScars) ? m.pilotScars : [];
  m.rememberedLayouts = Array.isArray(m.rememberedLayouts) ? m.rememberedLayouts : [];
  m.echoDashCount = m.echoDashCount ?? 0;
  m.lastActiveDay = m.lastActiveDay ?? "";
  m.comebackClaimDay = m.comebackClaimDay ?? "";
  m.streakShieldCharges = m.streakShieldCharges ?? 1;
  m.winMoreCharges = m.winMoreCharges ?? 0;
  m.chapterStarClaimed = m.chapterStarClaimed ?? [];
  m.dailyDungeonDay = m.dailyDungeonDay ?? "";
  m.dailyDungeonBest = m.dailyDungeonBest ?? 0;
  m.assistMode = !!m.assistMode;
  m.hudScale = m.hudScale ?? 1;
  m.hudCompact = !!m.hudCompact;
  m.prestigePts = m.prestigePts ?? 0;
  m.prestigeTitle = m.prestigeTitle ?? "rookie";
  m.weeklySkinClaimKey = m.weeklySkinClaimKey ?? "";
  m.styleMode = !!m.styleMode;
  m.genderPicked = !!m.genderPicked;
  m.trailAura = m.trailAura ?? "default";
  m.victoryPose = m.victoryPose ?? "salute";
  m.unlockedPoses = m.unlockedPoses ?? ["salute"];
  m.helmStyle = m.helmStyle ?? "none";
  m.hairStyle = m.hairStyle ?? "default";
  m.shareVariant = m.shareVariant ?? "tactical";
  m.sessionLength = m.sessionLength ?? 10;
  m.version = Math.max(m.version ?? 0, 6);
  return m;
}

export function loadMeta(): MetaSave {
  if (!canUseStorage()) return defaultMeta();
  try {
    const raw = localStorage.getItem(SAVE_KEY) ?? localStorage.getItem("revoxel-neon-v2");
    if (!raw) {
      const v1 = localStorage.getItem("revoxel-neon-v1");
      if (v1) {
        const old = JSON.parse(v1) as { bestStage?: number; maxCombo?: number };
        const m = defaultMeta();
        m.bestStage = old.bestStage ?? 0;
        m.maxCombo = old.maxCombo ?? 0;
        return normalizeMeta(m);
      }
      return defaultMeta();
    }
    const data = JSON.parse(raw) as Partial<MetaSave>;
    const base = defaultMeta();
    return normalizeMeta({
      ...base,
      ...data,
      upgrades: { ...base.upgrades, ...(data.upgrades ?? {}) },
      unlockedSkins: data.unlockedSkins?.length ? data.unlockedSkins : base.unlockedSkins,
      unlockedWeapons: data.unlockedWeapons?.length ? data.unlockedWeapons : base.unlockedWeapons,
      weapon: data.weapon ?? "pulse_rail",
      skin: (data.skin as SkinId) ?? "male_default",
      gems: data.gems ?? 0,
      removeAds: Boolean(data.removeAds),
      bpPremium: Boolean(data.bpPremium),
      dailyChallengeClaims: data.dailyChallengeClaims ?? [],
    });
  } catch {
    return defaultMeta();
  }
}

export function saveMeta(meta: MetaSave) {
  if (!canUseStorage()) return;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(meta));
  } catch {
    /* ignore */
  }
}

export function upgradeCost(key: UpgradeKey, rank: number): number {
  return hangarCost(UPGRADE_DEFS[key].base, rank);
}

export function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

export function canClaimDaily(meta: MetaSave): boolean {
  return meta.dailyClaimDay !== todayKey();
}

export type DailyClaimResult = {
  meta: MetaSave;
  reward: number;
  /** Extra from day 3 / day 7 chests */
  milestoneBonus: number;
  milestoneGems: number;
  milestoneMedkits: number;
  /** 0 | 3 | 7 */
  milestone: number;
};

export function claimDaily(meta: MetaSave): DailyClaimResult {
  if (!canClaimDaily(meta)) {
    return {
      meta,
      reward: 0,
      milestoneBonus: 0,
      milestoneGems: 0,
      milestoneMedkits: 0,
      milestone: 0,
    };
  }
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yKey = `${yesterday.getFullYear()}-${yesterday.getMonth() + 1}-${yesterday.getDate()}`;
  const shield = computeStreakWithShield(meta, yKey);
  const streak = shield.streak;
  // reset milestone flags on new streak
  let claimed3 = streak === 1 ? false : !!meta.streakClaimed3;
  let claimed7 = streak === 1 ? false : !!meta.streakClaimed7;

  const reward =
    MONETIZATION.dailyBase +
    Math.min(MONETIZATION.dailyStreakCap, streak) * MONETIZATION.dailyStreakStep;

  // D7 hooks: day-3 and day-7 chests
  let milestoneBonus = 0;
  let milestoneGems = 0;
  let milestoneMedkits = 0;
  let milestone = 0;
  if (streak === 2) {
    milestone = 2;
    milestoneBonus = 40;
    milestoneGems = 3;
  } else if (streak === 3 && !claimed3) {
    milestone = 3;
    milestoneBonus = 150;
    milestoneGems = 12;
    claimed3 = true;
  } else if (streak === 5) {
    milestone = 5;
    milestoneBonus = 80;
    milestoneGems = 8;
  } else if (streak === 7 && !claimed7) {
    milestone = 7;
    milestoneBonus = 400;
    milestoneGems = 30;
    milestoneMedkits = 2;
    claimed7 = true;
  } else if (streak === 14) {
    milestone = 14;
    milestoneBonus = 500;
    milestoneGems = 40;
    milestoneMedkits = 1;
  }

  const next: MetaSave = {
    ...meta,
    dailyClaimDay: todayKey(),
    dailyStreak: streak,
    streakClaimed3: claimed3,
    streakClaimed7: claimed7,
    streakShieldCharges: shield.usedShield
      ? shield.shieldLeft
      : Math.max(shield.shieldLeft, streak >= 2 && (meta.streakShieldCharges ?? 0) === 0 ? 1 : shield.shieldLeft),
    bankCoins: meta.bankCoins + reward + milestoneBonus,
    gems: (meta.gems ?? 0) + milestoneGems,
    bankMedkits: (meta.bankMedkits ?? 0) + milestoneMedkits,
    bpXp: meta.bpXp + 25 + (milestone === 14 ? 60 : milestone === 7 ? 45 : milestone === 5 ? 20 : milestone === 3 ? 18 : milestone === 2 ? 8 : 0),
    lastActiveDay: todayKey(),
  };
  saveMeta(next);
  return {
    meta: next,
    reward: reward + milestoneBonus,
    milestoneBonus,
    milestoneGems,
    milestoneMedkits,
    milestone,
  };
}

/** Cheapest next hangar upgrade — home CTA for D7 return */
export function nextHangarGoal(meta: MetaSave): {
  key: UpgradeKey;
  name: string;
  rank: number;
  cost: number;
  affordable: boolean;
} | null {
  let best: {
    key: UpgradeKey;
    name: string;
    rank: number;
    cost: number;
    affordable: boolean;
  } | null = null;
  for (const key of Object.keys(UPGRADE_DEFS) as UpgradeKey[]) {
    const rank = meta.upgrades[key] ?? 0;
    if (rank >= UPGRADE_MAX) continue;
    const cost = upgradeCost(key, rank);
    const row = {
      key,
      name: UPGRADE_DEFS[key].name,
      rank,
      cost,
      affordable: meta.bankCoins >= cost,
    };
    if (!best || cost < best.cost) best = row;
  }
  return best;
}

/** Streak progress toward day 3 / 7 for home UI */
export function streakProgress(meta: MetaSave): {
  streak: number;
  nextMilestone: 3 | 7 | null;
  daysLeft: number;
  label: string;
} {
  const streak = meta.dailyStreak ?? 0;
  if (streak < 3) {
    return {
      streak,
      nextMilestone: 3,
      daysLeft: Math.max(0, 3 - streak),
      label: streak <= 0 ? "Claim daily · unlock Day-3 chest" : `Day-3 chest in ${3 - streak}d`,
    };
  }
  if (streak < 7) {
    return {
      streak,
      nextMilestone: 7,
      daysLeft: Math.max(0, 7 - streak),
      label: `Day-7 mega chest in ${7 - streak}d`,
    };
  }
  return {
    streak,
    nextMilestone: null,
    daysLeft: 0,
    label: `Streak ×${streak} · claim daily to keep`,
  };
}

export function buySkin(meta: MetaSave, id: SkinId): MetaSave | null {
  if (meta.unlockedSkins.includes(id)) {
    const next = { ...meta, skin: id };
    saveMeta(next);
    return next;
  }
  const def = SKIN_DEFS[id];
  if (!def) return null;
  if (def.currency === "iap") {
    // real-money skins go through purchaseProduct — not coin buy
    return null;
  }
  if (def.currency === "free") {
    const next: MetaSave = {
      ...meta,
      skin: id,
      unlockedSkins: [...meta.unlockedSkins, id],
    };
    saveMeta(next);
    return next;
  }
  if (def.currency === "coins") {
    if (meta.bankCoins < def.cost) return null;
    const next: MetaSave = {
      ...meta,
      bankCoins: meta.bankCoins - def.cost,
      skin: id,
      unlockedSkins: [...meta.unlockedSkins, id],
    };
    saveMeta(next);
    return next;
  }
  if (def.currency === "gems") {
    if ((meta.gems ?? 0) < def.cost) return null;
    const next: MetaSave = {
      ...meta,
      gems: (meta.gems ?? 0) - def.cost,
      skin: id,
      unlockedSkins: [...meta.unlockedSkins, id],
    };
    saveMeta(next);
    return next;
  }
  return null;
}

/** Grant skin from IAP / promo without soft currency */
export function unlockSkinGrant(meta: MetaSave, id: SkinId, equip = true): MetaSave {
  if (meta.unlockedSkins.includes(id)) {
    const next = equip ? { ...meta, skin: id } : meta;
    saveMeta(next);
    return next;
  }
  const next: MetaSave = {
    ...meta,
    skin: equip ? id : meta.skin,
    unlockedSkins: [...meta.unlockedSkins, id],
  };
  saveMeta(next);
  return next;
}

export function equipSkin(meta: MetaSave, id: SkinId): MetaSave {
  if (!meta.unlockedSkins.includes(id)) return meta;
  const next = { ...meta, skin: id };
  saveMeta(next);
  return next;
}

export function buyWeapon(meta: MetaSave, id: WeaponId): MetaSave | null {
  if (meta.unlockedWeapons.includes(id)) {
    const next = { ...meta, weapon: id };
    saveMeta(next);
    return next;
  }
  const def = WEAPON_DEFS[id];
  if (!def) return null;
  if (meta.bestStage < def.unlockStageHint) return null;
  if (meta.bankCoins < def.cost) return null;
  const next: MetaSave = {
    ...meta,
    bankCoins: meta.bankCoins - def.cost,
    weapon: id,
    unlockedWeapons: [...meta.unlockedWeapons, id],
  };
  saveMeta(next);
  return next;
}

export function equipWeapon(meta: MetaSave, id: WeaponId): MetaSave {
  if (!meta.unlockedWeapons.includes(id)) return meta;
  const next = { ...meta, weapon: id };
  saveMeta(next);
  return next;
}

export function buyUpgrade(meta: MetaSave, key: UpgradeKey): MetaSave | null {
  const rank = meta.upgrades[key];
  if (rank >= UPGRADE_MAX) return null;
  const cost = upgradeCost(key, rank);
  if (meta.bankCoins < cost) return null;
  // Post combat-cap ranks are a soft sink: still buy for prestige XP/gems drip
  const nextRank = rank + 1;
  let gems = meta.gems ?? 0;
  let bankCoins = meta.bankCoins - cost;
  if (nextRank > POWER_CAPS.hangarRankCombat) {
    gems += 2; // cosmetic currency drip past power cap
  }
  const next: MetaSave = {
    ...meta,
    bankCoins,
    gems,
    upgrades: { ...meta.upgrades, [key]: nextRank },
    bpXp: meta.bpXp + (nextRank > POWER_CAPS.hangarRankCombat ? 5 : 2),
  };
  saveMeta(next);
  return next;
}

export function gradeForRun(stage: number, kills: number, combo: number): string {
  const score = stage * 12 + kills * 0.4 + combo * 0.8;
  if (score >= 120) return "S";
  if (score >= 80) return "A";
  if (score >= 50) return "B";
  if (score >= 25) return "C";
  return "D";
}

/**
 * P0 weapon honesty:
 * - Single damage source: catalog dmgMul only (phys.dmgMul must stay 1)
 * - Twin/Vulcan: pattern OR multishot, not both
 * - Optional masteryLevel applies combat mods
 */
export function applyWeaponToPlayer(
  player: import("./types").PlayerStats,
  weapon: WeaponId,
  masteryLevel = 0,
): import("./types").PlayerStats {
  const p = { ...player };
  const def = WEAPON_DEFS[weapon];
  if (!def) return p;
  const fireMul = Math.min(def.fireRateMul, POWER_CAPS.weaponFireRateMulMax);
  const dmgMul = Math.min(def.dmgMul * (1 + (def.power - 1) * 0.03), POWER_CAPS.weaponDmgMulMax);
  p.attackRate *= fireMul;
  p.damage = Math.round(p.damage * dmgMul);
  // Mastery combat mods (wired)
  if (masteryLevel > 0) {
    const mods = masteryCombatMods(masteryLevel);
    p.attackRate *= mods.fireMul;
    p.damage = Math.round(p.damage * mods.dmgMul);
    p.crit = Math.min(0.55, (p.crit ?? 0) + mods.critAdd);
  }
  switch (weapon) {
    case "twin_blaster":
      // P0: twin pattern already ×2 — no extra multishot stack
      break;
    case "cryo_lance":
      p.freeze += 1;
      p.bulletSpeed = Math.round(p.bulletSpeed * 0.95);
      break;
    case "rail_cannon":
      p.bulletSpeed = Math.round(p.bulletSpeed * 1.18);
      p.pierce += 1;
      break;
    case "nova_scatter":
      p.blaze += 1;
      break;
    case "vulcan_smg":
      // P0: spray via ROF + jitter only (no multishot double)
      break;
    case "shard_shotgun":
      // close-range identity via pattern + phys KB
      break;
    case "plasma_orb":
      p.pierce += 1;
      break;
    case "thunder_rod":
      p.bolt += 1; // P0: was +2 at power5 — chain less oppressive
      break;
    case "vortex_blade":
      p.ricochet += 1;
      p.pierce += 1;
      break;
    case "acid_sprayer":
      p.poison += 1 + (def.power >= 4 ? 1 : 0);
      break;
    case "flame_jet":
      p.blaze += 1;
      break;
    default:
      break;
  }
  return applyCombatSoftCaps(p);
}

export function claimBattlePassTier(meta: MetaSave, tier: number): MetaSave | null {
  const res = claimBpTier(
    meta.bpXp,
    meta.bpClaimedFree ?? [],
    meta.bpClaimedPremium ?? [],
    meta.bpPremium,
    tier,
  );
  if (!res.ok) return null;
  const skins = new Set(meta.unlockedSkins ?? []);
  for (const s of res.skins ?? []) skins.add(s);
  const next: MetaSave = {
    ...meta,
    bankCoins: meta.bankCoins + res.coins,
    gems: (meta.gems ?? 0) + res.gems,
    bankMedkits: (meta.bankMedkits ?? 0) + (res.medkits ?? 0),
    unlockedSkins: Array.from(skins),
    bpClaimedFree: res.claimedFree,
    bpClaimedPremium: res.claimedPrem,
  };
  saveMeta(next);
  return next;
}

export { bpTierFromXp };



export function canClaimCalendar(meta: MetaSave): boolean {
  const today = new Date().toISOString().slice(0, 10);
  return meta.calendarClaimDay !== today;
}

export function claimLoginCalendar(meta: MetaSave): {
  meta: MetaSave;
  day: number;
  coins: number;
  gems: number;
  special?: string;
} | null {
  if (!canClaimCalendar(meta)) return null;
  const nextCount = (meta.calendarDay ?? 0) + 1;
  const day = calendarDayIndex(nextCount);
  const rew = rewardForCalendarDay(day);
  const today = new Date().toISOString().slice(0, 10);
  const next: MetaSave = {
    ...meta,
    calendarDay: nextCount,
    calendarClaimDay: today,
    bankCoins: meta.bankCoins + rew.coins,
    gems: (meta.gems ?? 0) + rew.gems,
  };
  saveMeta(next);
  return { meta: next, day, coins: rew.coins, gems: rew.gems, special: rew.special };
}


/** P1 comeback chest */
export function tryClaimComeback(meta: MetaSave): { meta: MetaSave; coins: number; gems: number; label: string } {
  const { meta: next, offer } = claimComeback(meta);
  if (!offer.eligible) return { meta, coins: 0, gems: 0, label: "" };
  saveMeta(next);
  return { meta: next, coins: offer.coins, gems: offer.gems, label: offer.label };
}

export function peekComeback(meta: MetaSave) {
  return evaluateComeback(meta);
}

export function markActiveToday(meta: MetaSave): MetaSave {
  const next = touchLastActive(meta);
  saveMeta(next);
  return next;
}

/** Claim chapter star gem reward once per chapter at 3★ */
export function claimChapterStarReward(meta: MetaSave, chapter: number): MetaSave {
  const stars = chapterStars(meta.bestStage, chapter);
  if (stars < 3) return meta;
  const claimed = meta.chapterStarClaimed ?? [];
  if (claimed.includes(chapter)) return meta;
  const next: MetaSave = {
    ...meta,
    chapterStarClaimed: [...claimed, chapter],
    gems: (meta.gems ?? 0) + 5,
    bankCoins: meta.bankCoins + 80,
  };
  saveMeta(next);
  return next;
}


/** Home retention teaser — what you get if you return tomorrow */
export function nextStreakTeaser(meta: MetaSave): {
  nextDay: number;
  coins: number;
  label: string;
} {
  const next = (meta.dailyStreak || 0) + (canClaimDaily(meta) ? 0 : 1);
  // if already claimed today, teaser is tomorrow's day
  const day = canClaimDaily(meta) ? Math.max(1, meta.dailyStreak || 0) : Math.max(1, (meta.dailyStreak || 0) + 1);
  const base =
    55 + Math.min(12, day) * 20; // mirrors MONETIZATION-ish
  let bonus = 0;
  let tag = "daily";
  if (day === 2) { bonus = 40; tag = "Day-2 boost"; }
  else if (day === 3) { bonus = 150; tag = "Day-3 chest"; }
  else if (day === 5) { bonus = 80; tag = "Day-5 boost"; }
  else if (day === 7) { bonus = 400; tag = "Week mega"; }
  else if (day === 14) { bonus = 500; tag = "Fortnight vault"; }
  return {
    nextDay: day,
    coins: base + bonus,
    label: canClaimDaily(meta)
      ? `Claim today · Day ${Math.max(1, meta.dailyStreak || 1)} · ~${base + bonus}₿`
      : `Tomorrow · Day ${day} · ~${base + bonus}₿${tag !== "daily" ? " · " + tag : ""}`,
  };
}
