/**
 * Run fantasy systems (from genre research research):
 * - Ability EVOs (combo → power spike, main replaying driver)
 * - Build archetypes (Orbit / Barrage / Element) for identity + social share
 * - FTUE steps (first-session D1)
 */
import type { AbilityId, PlayerStats } from "./types";
import { ABILITIES, applyAbility } from "./abilities";

export type ArchetypeId = "orbit" | "barrage" | "element" | "hybrid";

export type EvoId =
  | "railstorm"
  | "neon_halo"
  | "cryo_chain"
  | "prism_beam"
  | "blood_grid"
  | "fortress_core"
  | "nova_surge"
  | "shadow_volley";

export type ProgressId = AbilityId | EvoId;

export interface EvoDef {
  id: EvoId;
  name: string;
  nameZh: string;
  desc: string;
  descZh: string;
  color: string;
  /** minimum stacks of base abilities */
  requires: Partial<Record<AbilityId, number>>;
  /** stat bumps applied once when evo unlocks */
  apply: (s: PlayerStats) => PlayerStats;
}

export const EVOS: Record<EvoId, EvoDef> = {
  railstorm: {
    id: "railstorm",
    name: "Railstorm",
    nameZh: "轨道风暴",
    desc: "Multishot+Pierce → dense piercing barrage",
    descZh: "多重+穿透 → 高密度穿透弹幕",
    color: "#2de2e6",
    requires: { multishot: 2, pierce: 1 },
    apply: (s) => ({
      ...s,
      multishot: s.multishot + 1,
      pierce: s.pierce + 1,
      damage: Math.round(s.damage * 1.12),
      attackRate: s.attackRate * 1.08,
    }),
  },
  neon_halo: {
    id: "neon_halo",
    name: "Neon Halo",
    nameZh: "霓虹光环",
    desc: "Orbit+Damage → deadly rotating blades",
    descZh: "环绕+伤害 → 致命环刃",
    color: "#ff2d95",
    requires: { orbit: 2, damage: 1 },
    apply: (s) => ({
      ...s,
      orbit: s.orbit + 1,
      damage: Math.round(s.damage * 1.15),
      thorns: s.thorns + 1,
    }),
  },
  cryo_chain: {
    id: "cryo_chain",
    name: "Cryo Chain",
    nameZh: "冰链",
    desc: "Freeze+Bolt → freeze spreads on chain",
    descZh: "冰冻+闪电 → 连锁冰爆",
    color: "#7dd3fc",
    requires: { freeze: 1, bolt: 1 },
    apply: (s) => ({
      ...s,
      freeze: s.freeze + 1,
      bolt: s.bolt + 1,
      crit: Math.min(0.85, s.crit + 0.08),
    }),
  },
  prism_beam: {
    id: "prism_beam",
    name: "Prism Beam",
    nameZh: "棱镜射线",
    desc: "Laser+Split → prismatic multi-beam",
    descZh: "激光+分裂 → 棱镜多重射线",
    color: "#c084fc",
    requires: { laser: 1, split: 1 },
    apply: (s) => ({
      ...s,
      laser: s.laser + 1,
      split: s.split + 1,
      damage: Math.round(s.damage * 1.1),
    }),
  },
  blood_grid: {
    id: "blood_grid",
    name: "Blood Grid",
    nameZh: "血网",
    desc: "Vampire+Thorns → lifesteal fortress",
    descZh: "吸血+荆棘 → 续航壁垒",
    color: "#fb7185",
    requires: { vampire: 1, thorns: 1 },
    apply: (s) => ({
      ...s,
      vampire: s.vampire + 1,
      thorns: s.thorns + 1,
      maxHp: Math.round(s.maxHp * 1.12),
      hp: Math.min(Math.round(s.maxHp * 1.12), s.hp + Math.round(s.maxHp * 0.15)),
    }),
  },
  fortress_core: {
    id: "fortress_core",
    name: "Fortress Core",
    nameZh: "堡垒核心",
    desc: "Shield+Max HP → tank fortress",
    descZh: "护盾+生命 → 坦克壁垒",
    color: "#94a3b8",
    requires: { shield: 1, max_hp: 1 },
    apply: (s) => ({
      ...s,
      shield: s.shield + 1,
      maxHp: Math.round(s.maxHp * 1.18),
      hp: Math.min(Math.round(s.maxHp * 1.18), s.hp + Math.round(s.maxHp * 0.2)),
      thorns: s.thorns + 1,
    }),
  },
  nova_surge: {
    id: "nova_surge",
    name: "Nova Surge",
    nameZh: "新星涌动",
    desc: "Blaze+Death Bomb → explosion cascade",
    descZh: "燃烧+爆裂 → 连锁爆炸",
    color: "#fb923c",
    requires: { blaze: 1, death_bomb: 1 },
    apply: (s) => ({
      ...s,
      blaze: s.blaze + 1,
      deathBomb: s.deathBomb + 1,
      damage: Math.round(s.damage * 1.12),
      giant: s.giant + 1,
    }),
  },
  shadow_volley: {
    id: "shadow_volley",
    name: "Shadow Volley",
    nameZh: "影弹幕",
    desc: "Rear+Side → full surround fire",
    descZh: "后方+侧射 → 全向火力",
    color: "#a78bfa",
    requires: { rear: 1, side: 1 },
    apply: (s) => ({
      ...s,
      rear: s.rear + 1,
      side: s.side + 1,
      multishot: s.multishot + 1,
      attackRate: s.attackRate * 1.06,
    }),
  },
};

export function isEvoId(id: string): id is EvoId {
  return id in EVOS;
}

export function meetsReq(
  owned: Map<AbilityId, number>,
  req: Partial<Record<AbilityId, number>>,
): boolean {
  for (const [k, v] of Object.entries(req) as [AbilityId, number][]) {
    if ((owned.get(k) ?? 0) < v) return false;
  }
  return true;
}

/** Evos player qualifies for but has not unlocked yet */
export function readyEvos(
  owned: Map<AbilityId, number>,
  unlocked: Set<EvoId>,
): EvoId[] {
  return (Object.keys(EVOS) as EvoId[]).filter(
    (id) => !unlocked.has(id) && meetsReq(owned, EVOS[id].requires),
  );
}

export function applyEvo(stats: PlayerStats, id: EvoId): PlayerStats {
  return EVOS[id].apply({ ...stats });
}

export function applyProgress(stats: PlayerStats, id: ProgressId): PlayerStats {
  if (isEvoId(id)) return applyEvo(stats, id);
  return applyAbility(stats, id);
}

export function progressLabel(id: ProgressId, lang: "en" | "zh") {
  if (isEvoId(id)) {
    const e = EVOS[id];
    return {
      name: lang === "zh" ? e.nameZh : e.name,
      desc: lang === "zh" ? e.descZh : e.desc,
      color: e.color,
      rarity: "legend" as const,
      evo: true,
    };
  }
  const a = ABILITIES[id];
  return {
    name: lang === "zh" ? a.nameZh : a.name,
    desc: lang === "zh" ? a.descZh : a.desc,
    color: a.color,
    rarity: a.rarity,
    evo: false,
  };
}

/** Build identity — research: players share "my orbit build" not raw stats */
export function detectArchetype(owned: Map<AbilityId, number>, evos: Set<EvoId>) {
  let orbit = (owned.get("orbit") ?? 0) * 3 + (owned.get("thorns") ?? 0) + (owned.get("death_bomb") ?? 0);
  let barrage =
    (owned.get("multishot") ?? 0) * 2 +
    (owned.get("pierce") ?? 0) * 2 +
    (owned.get("diagonal") ?? 0) +
    (owned.get("ricochet") ?? 0) +
    (owned.get("side") ?? 0) * 2;
  let element =
    (owned.get("freeze") ?? 0) * 2 +
    (owned.get("poison") ?? 0) * 2 +
    (owned.get("blaze") ?? 0) * 2 +
    (owned.get("bolt") ?? 0) * 2 +
    (owned.get("laser") ?? 0);

  if (evos.has("neon_halo")) orbit += 5;
  if (evos.has("railstorm")) barrage += 5;
  if (evos.has("cryo_chain") || evos.has("prism_beam")) element += 4;
  if (evos.has("blood_grid") || evos.has("fortress_core")) orbit += 3;
  if (evos.has("nova_surge")) element += 3;
  if (evos.has("shadow_volley")) barrage += 4;

  const max = Math.max(orbit, barrage, element);
  let id: ArchetypeId = "hybrid";
  if (max <= 1) id = "hybrid";
  else if (orbit === max) id = "orbit";
  else if (barrage === max) id = "barrage";
  else id = "element";

  const meta: Record<
    ArchetypeId,
    { name: string; nameZh: string; color: string; blurb: string; blurbZh: string }
  > = {
    orbit: {
      name: "ORBIT",
      nameZh: "环刃",
      color: "#ff2d95",
      blurb: "Close-range blade storm",
      blurbZh: "近身环刃风暴",
    },
    barrage: {
      name: "BARRAGE",
      nameZh: "弹幕",
      color: "#2de2e6",
      blurb: "Piercing bullet hell",
      blurbZh: "穿透弹幕火力",
    },
    element: {
      name: "ELEMENT",
      nameZh: "元素",
      color: "#7dd3fc",
      blurb: "Status & beam control",
      blurbZh: "元素与射线控场",
    },
    hybrid: {
      name: "HYBRID",
      nameZh: "混合",
      color: "#ffd166",
      blurb: "Flexible mix",
      blurbZh: "灵活混合构筑",
    },
  };

  return { id, score: max, ...meta[id] };
}

export type FtueStep =
  | "none"
  | "move"
  | "fight"
  | "draft"
  | "portal"
  | "boss_goal"
  | "echo"
  | "done";

export const FTUE_COPY = {
  move: {
    en: "① MOVE — drag stick · you auto-fire",
    zh: "① 移动 — 拖动摇杆 · 自动射击",
  },
  fight: {
    en: "② CLEAR the room — dash through shots",
    zh: "② 清房 — 冲刺躲避子弹",
  },
  echo: {
    en: "③ ECHO DASH — leave a ghost that shoots",
    zh: "③ 回声冲刺 — 残影射击",
  },
  draft: {
    en: "③ PICK one power — builds win runs",
    zh: "③ 选一项能力 — 构筑取胜",
  },
  portal: {
    en: "④ CONTINUE — next stage toward boss",
    zh: "④ 继续 — 下一关靠近Boss",
  },
  boss_goal: {
    en: "⑤ GOAL — Stage 5 BOSS climax",
    zh: "⑤ 目标 — 第5关Boss高潮",
  },
} as const;
