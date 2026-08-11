import type { AbilityDef, AbilityId, MetaUpgrades, PlayerStats } from "./types";
import { DRAFT, HANGAR, PLAYER_BASE, POWER_CAPS, STAGE_RULES } from "./config";

export const ABILITIES: Record<AbilityId, AbilityDef> = {
  multishot: {
    id: "multishot",
    name: "Multishot",
    nameZh: "多重射击",
    desc: "+1 forward projectile",
    descZh: "前方多一发子弹",
    rarity: "rare",
    color: "#2de2e6",
    maxStacks: 3,
    icon: "⫸",
    tag: "offense",
  },
  diagonal: {
    id: "diagonal",
    name: "Diagonal",
    nameZh: "斜角射击",
    desc: "Fire at ±45°",
    descZh: "±45° 斜向射击",
    rarity: "rare",
    color: "#7c5cff",
    maxStacks: 2,
    icon: "✕",
    tag: "offense",
  },
  side: {
    id: "side",
    name: "Side Arms",
    nameZh: "侧翼火力",
    desc: "Fire left & right",
    descZh: "左右各一发",
    rarity: "epic",
    color: "#ff2d95",
    maxStacks: 1,
    icon: "⇔",
    tag: "offense",
  },
  rear: {
    id: "rear",
    name: "Rear Guard",
    nameZh: "后方护卫",
    desc: "Fire backward",
    descZh: "向后射击",
    rarity: "common",
    color: "#9b94c7",
    maxStacks: 2,
    icon: "↓",
    tag: "offense",
  },
  ricochet: {
    id: "ricochet",
    name: "Ricochet",
    nameZh: "弹射",
    desc: "Bounce to nearby foes",
    descZh: "弹射到附近敌人",
    rarity: "epic",
    color: "#ffd166",
    maxStacks: 3,
    icon: "↻",
    tag: "offense",
  },
  pierce: {
    id: "pierce",
    name: "Piercing",
    nameZh: "穿透",
    desc: "Bullets pierce +1",
    descZh: "子弹穿透 +1",
    rarity: "rare",
    color: "#3dff9a",
    maxStacks: 3,
    icon: "⇉",
    tag: "offense",
  },
  damage: {
    id: "damage",
    name: "Overclock",
    nameZh: "超频伤害",
    desc: "+18% damage",
    descZh: "伤害 +18%",
    rarity: "common",
    color: "#ff4d6d",
    maxStacks: 8,
    icon: "⚔",
    tag: "offense",
  },
  attack_speed: {
    id: "attack_speed",
    name: "Rapid Fire",
    nameZh: "连射",
    desc: "+14% attack speed",
    descZh: "攻速 +18%",
    rarity: "common",
    color: "#2de2e6",
    maxStacks: 6,
    icon: "⚡",
    tag: "offense",
  },
  max_hp: {
    id: "max_hp",
    name: "Nano Armor",
    nameZh: "纳米装甲",
    desc: "+20% max HP & heal",
    descZh: "最大生命 +20% 并治疗",
    rarity: "common",
    color: "#3dff9a",
    maxStacks: 5,
    icon: "♥",
    tag: "defense",
  },
  heal: {
    id: "heal",
    name: "Med-Patch",
    nameZh: "急救包",
    desc: "Restore 30% HP",
    descZh: "恢复 40% 生命",
    rarity: "common",
    color: "#3dff9a",
    maxStacks: 99,
    icon: "+",
    tag: "defense",
  },
  freeze: {
    id: "freeze",
    name: "Cryo Chip",
    nameZh: "冰冻芯片",
    desc: "Slow enemies on hit",
    descZh: "命中减速敌人",
    rarity: "rare",
    color: "#7ecbff",
    maxStacks: 3,
    icon: "❄",
    tag: "element",
  },
  poison: {
    id: "poison",
    name: "Virus Load",
    nameZh: "病毒载荷",
    desc: "DoT poison on hit",
    descZh: "命中附加毒伤",
    rarity: "rare",
    color: "#a8ff60",
    maxStacks: 3,
    icon: "☠",
    tag: "element",
  },
  bolt: {
    id: "bolt",
    name: "Chain Bolt",
    nameZh: "连锁电弧",
    desc: "Arc to a nearby foe",
    descZh: "电弧连锁附近敌人",
    rarity: "epic",
    color: "#b8f3ff",
    maxStacks: 3,
    icon: "↯",
    tag: "element",
  },
  blaze: {
    id: "blaze",
    name: "Blaze Core",
    nameZh: "烈焰核心",
    desc: "Burn DoT on hit",
    descZh: "命中灼烧",
    rarity: "rare",
    color: "#ff8a3d",
    maxStacks: 3,
    icon: "▲",
    tag: "element",
  },
  shield: {
    id: "shield",
    name: "Hard Light",
    nameZh: "硬光护盾",
    desc: "+1 shield charge",
    descZh: "护盾层数 +1",
    rarity: "epic",
    color: "#7c5cff",
    maxStacks: 3,
    icon: "⬡",
    tag: "defense",
  },
  magnet: {
    id: "magnet",
    name: "Loot Magnet",
    nameZh: "磁力拾取",
    desc: "Pull pickups farther",
    descZh: "拾取范围扩大",
    rarity: "common",
    color: "#ffd166",
    maxStacks: 3,
    icon: "◎",
    tag: "utility",
  },
  crit: {
    id: "crit",
    name: "Crit Matrix",
    nameZh: "暴击矩阵",
    desc: "+12% crit chance",
    descZh: "暴击率 +12%",
    rarity: "rare",
    color: "#ffd166",
    maxStacks: 5,
    icon: "★",
    tag: "offense",
  },
  move_speed: {
    id: "move_speed",
    name: "Dash Boots",
    nameZh: "疾行靴",
    desc: "+12% move speed",
    descZh: "移速 +12%",
    rarity: "common",
    color: "#9b94c7",
    maxStacks: 4,
    icon: "»",
    tag: "utility",
  },
  orbit: {
    id: "orbit",
    name: "Orbit Blades",
    nameZh: "环绕刃",
    desc: "Spinning damage blades",
    descZh: "环绕切割敌人",
    rarity: "epic",
    color: "#ff2d95",
    maxStacks: 3,
    icon: "◉",
    tag: "offense",
  },
  death_bomb: {
    id: "death_bomb",
    name: "Death Bomb",
    nameZh: "死亡爆弹",
    desc: "Enemies explode on death",
    descZh: "敌人死亡时爆炸",
    rarity: "epic",
    color: "#ff8a3d",
    maxStacks: 2,
    icon: "✸",
    tag: "offense",
  },
  laser: {
    id: "laser",
    name: "Beam Core",
    nameZh: "光束核心",
    desc: "Periodic piercing beam",
    descZh: "周期性穿透光束",
    rarity: "legend",
    color: "#ff2d95",
    maxStacks: 2,
    icon: "║",
    tag: "offense",
  },
  split: {
    id: "split",
    name: "Split Shot",
    nameZh: "分裂弹",
    desc: "Bullets split on hit",
    descZh: "命中后分裂子弹",
    rarity: "epic",
    color: "#2de2e6",
    maxStacks: 2,
    icon: "※",
    tag: "offense",
  },
  vampire: {
    id: "vampire",
    name: "Nano Leech",
    nameZh: "纳米吸血",
    desc: "Heal on kills",
    descZh: "击杀回复生命",
    rarity: "rare",
    color: "#ff4d6d",
    maxStacks: 3,
    icon: "✧",
    tag: "defense",
  },
  thorns: {
    id: "thorns",
    name: "Reflect Mesh",
    nameZh: "反伤网",
    desc: "Reflect melee damage",
    descZh: "近战反伤",
    rarity: "rare",
    color: "#a8ff60",
    maxStacks: 3,
    icon: "※",
    tag: "defense",
  },
  giant: {
    id: "giant",
    name: "Giant Rounds",
    nameZh: "巨型弹头",
    desc: "Bigger bullets +15% dmg",
    descZh: "子弹变大，伤害 +15%",
    rarity: "rare",
    color: "#ffd166",
    maxStacks: 3,
    icon: "●",
    tag: "offense",
  },
  lucky: {
    id: "lucky",
    name: "Lucky Bit",
    nameZh: "幸运比特",
    desc: "+20% coins & XP",
    descZh: "金币与经验 +20%",
    rarity: "common",
    color: "#ffd166",
    maxStacks: 3,
    icon: "◆",
    tag: "utility",
  },
};

export const START_POOL: AbilityId[] = [
  "multishot",
  "diagonal",
  "damage",
  "attack_speed",
  "freeze",
  "pierce",
  "ricochet",
  "crit",
  "orbit",
  "giant",
];

export const LEVEL_POOL: AbilityId[] = Object.keys(ABILITIES) as AbilityId[];

export const CHAPTERS = [
  { id: 1, name: "GREEN MEADOW", nameZh: "绿野", theme: "japan" as const },
  { id: 2, name: "SNOW PEAK", nameZh: "雪峰", theme: "neon" as const },
  { id: 3, name: "DRYLANDS", nameZh: "荒土", theme: "factory" as const },
  { id: 4, name: "HIGHLANDS", nameZh: "高地", theme: "void" as const },
  { id: 5, name: "NEON RIFT", nameZh: "霓虹裂隙", theme: "neon" as const },
  { id: 6, name: "ASH HARBOR", nameZh: "灰港", theme: "harbor" as const },
  { id: 7, name: "CRYSTAL CRYPT", nameZh: "水晶墓", theme: "crypt" as const },
];

/** New biome every 5 stages — campaign acts */
export function chapterForStage(stage: number) {
  const idx = Math.min(CHAPTERS.length - 1, Math.max(0, Math.floor((stage - 1) / 5)));
  return CHAPTERS[idx]!;
}

export function createBasePlayer(upgrades?: MetaUpgrades): PlayerStats {
  const u = upgrades ?? { atk: 0, hp: 0, crit: 0, luck: 0, speed: 0 };
  // Power honesty: only first hangarRankCombat ranks apply in combat
  const cap = POWER_CAPS.hangarRankCombat;
  const hpR = Math.min(u.hp, cap);
  const atkR = Math.min(u.atk, cap);
  const spdR = Math.min(u.speed, cap);
  const critR = Math.min(u.crit, cap);
  const luckR = Math.min(u.luck, cap);
  let hpMul = 1 + hpR * HANGAR.hpPctPerRank;
  let atkMul = 1 + atkR * HANGAR.atkPctPerRank;
  hpMul = Math.min(hpMul, POWER_CAPS.metaHpMulMax);
  atkMul = Math.min(atkMul, POWER_CAPS.metaDamageMulMax);
  const maxHp = Math.round(PLAYER_BASE.maxHp * hpMul);
  return {
    hp: maxHp,
    maxHp,
    damage: Math.round(PLAYER_BASE.damage * atkMul),
    attackRate: PLAYER_BASE.attackRate,
    bulletSpeed: PLAYER_BASE.bulletSpeed,
    moveSpeed: PLAYER_BASE.moveSpeed * (1 + spdR * HANGAR.speedPctPerRank),
    radius: PLAYER_BASE.radius,
    multishot: 0,
    diagonal: 0,
    side: 0,
    rear: 0,
    ricochet: 0,
    pierce: 0,
    freeze: 0,
    poison: 0,
    bolt: 0,
    blaze: 0,
    shield: 0,
    magnet: 1,
    crit: Math.min(0.45, PLAYER_BASE.crit + critR * HANGAR.critPerRank),
    orbit: 0,
    deathBomb: 0,
    laser: 0,
    split: 0,
    vampire: 0,
    thorns: 0,
    giant: 0,
    lucky: 0 + Math.floor(luckR / 3),
    xp: 0,
    level: 1,
    coins: 0,
    invuln: 0,
    dashCd: 0,
    dashLeft: 0,
    medkits: 1,
    medkitCd: 0,
  };
}

/** Soft-cap stacked combat stats after ability/weapon apply */
export function applyCombatSoftCaps(stats: PlayerStats): PlayerStats {
  const s = { ...stats };
  s.multishot = Math.min(s.multishot, POWER_CAPS.multishot);
  s.diagonal = Math.min(s.diagonal, POWER_CAPS.diagonal);
  s.side = Math.min(s.side, POWER_CAPS.side);
  s.rear = Math.min(s.rear, POWER_CAPS.rear);
  s.ricochet = Math.min(s.ricochet, POWER_CAPS.ricochet);
  s.pierce = Math.min(s.pierce, POWER_CAPS.pierce);
  s.attackRate = Math.min(s.attackRate, POWER_CAPS.attackRateMax);
  return s;
}

export function applyAbility(stats: PlayerStats, id: AbilityId): PlayerStats {
  const s = { ...stats };
  switch (id) {
    case "multishot":
      s.multishot += 1;
      break;
    case "diagonal":
      s.diagonal += 1;
      break;
    case "side":
      s.side += 1;
      break;
    case "rear":
      s.rear += 1;
      break;
    case "ricochet":
      s.ricochet += 1;
      break;
    case "pierce":
      s.pierce += 1;
      break;
    case "damage": {
      // Diminishing returns after soft stacks (balance 3.13.1 — less steamroll)
      const stacks = Math.max(0, Math.round(Math.log(s.damage / PLAYER_BASE.damage) / Math.log(1.18)));
      const mul = stacks >= POWER_CAPS.abilityDamageStacksSoft ? 1.1 : 1.18;
      s.damage = Math.round(s.damage * mul);
      break;
    }
    case "attack_speed":
      s.attackRate = Math.min(POWER_CAPS.attackRateMax, s.attackRate * 1.14);
      break;
    case "max_hp": {
      const gain = Math.round(s.maxHp * 0.2);
      s.maxHp += gain;
      s.hp = Math.min(s.maxHp, s.hp + gain);
      break;
    }
    case "heal":
      s.hp = Math.min(s.maxHp, s.hp + Math.round(s.maxHp * 0.3));
      break;
    case "freeze":
      s.freeze += 1;
      break;
    case "poison":
      s.poison += 1;
      break;
    case "bolt":
      s.bolt += 1;
      break;
    case "blaze":
      s.blaze += 1;
      break;
    case "shield":
      s.shield += 1;
      break;
    case "magnet":
      s.magnet += 1;
      break;
    case "crit":
      s.crit = Math.min(0.8, s.crit + 0.12);
      break;
    case "move_speed":
      s.moveSpeed *= 1.12;
      break;
    case "orbit":
      s.orbit += 1;
      break;
    case "death_bomb":
      s.deathBomb += 1;
      break;
    case "laser":
      s.laser += 1;
      break;
    case "split":
      s.split += 1;
      break;
    case "vampire":
      s.vampire += 1;
      break;
    case "thorns":
      s.thorns += 1;
      break;
    case "giant":
      s.giant += 1;
      s.damage = Math.round(s.damage * 1.15);
      break;
    case "lucky":
      s.lucky += 1;
      break;
  }
  return applyCombatSoftCaps(s);
}

export function xpForLevel(level: number): number {
  // FRIC-2: first draft ~25–40s — faster power fantasy (persona teens/core)
  if (level <= 1) return 22;
  if (level <= 2) return 30;
  if (level <= 3) return 42;
  if (level <= 5) return 58 + level * 22;
  return Math.floor(90 + level * 36 + level * level * 2.2);
}

export function pickChoices(
  owned: Map<AbilityId, number>,
  pool: AbilityId[],
  count: number = DRAFT.choices,
): AbilityId[] {
  const available = pool.filter((id) => {
    const stacks = owned.get(id) ?? 0;
    return stacks < ABILITIES[id].maxStacks;
  });
  const weighted: AbilityId[] = [];
  for (const id of available) {
    const r = ABILITIES[id].rarity;
    const w = DRAFT.rarityWeight[r];
    const n = Math.max(1, Math.round(w * 2));
    for (let i = 0; i < n; i++) weighted.push(id);
  }
  const result: AbilityId[] = [];
  const used = new Set<AbilityId>();
  let guard = 0;
  while (result.length < count && weighted.length > 0 && guard++ < 200) {
    const pick = weighted[Math.floor(Math.random() * weighted.length)]!;
    if (used.has(pick)) continue;
    used.add(pick);
    result.push(pick);
  }
  while (result.length < count) result.push("heal");
  return result;
}
