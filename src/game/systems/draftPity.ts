/**
 * Draft pity + ban-1-card.
 * After N consecutive common-only drafts, force rare+.
 * Player can ban one ability id for the rest of the run.
 */
import type { AbilityId } from "../types";
import { ABILITIES, LEVEL_POOL, START_POOL } from "../abilities";
import { DRAFT } from "../config";

const STORAGE = "revoxel_draft_pity_v1";

export type PityState = {
  commonStreak: number;
  /** banned ability this run (not persisted long-term) */
  banId?: AbilityId | null;
  banUsed?: boolean;
};

export function loadPity(): PityState {
  try {
    const raw = localStorage.getItem(STORAGE);
    if (raw) {
      const p = JSON.parse(raw) as PityState;
      return { commonStreak: p.commonStreak ?? 0, banId: null, banUsed: false };
    }
  } catch {
    /* */
  }
  return { commonStreak: 0, banId: null, banUsed: false };
}

export function savePity(s: PityState) {
  try {
    localStorage.setItem(STORAGE, JSON.stringify({ commonStreak: s.commonStreak }));
  } catch {
    /* */
  }
}

export function setBan(pity: PityState, id: AbilityId): PityState {
  if (pity.banUsed) return pity;
  return { ...pity, banId: id, banUsed: true };
}

export function pickChoicesWithPity(
  owned: Map<AbilityId, number>,
  pool: AbilityId[] = LEVEL_POOL,
  count: number = DRAFT.choices,
  pity: PityState = loadPity(),
  weightMul: (id: AbilityId) => number = () => 1,
): { picks: AbilityId[]; pity: PityState; forcedRare: boolean } {
  const available = pool.filter((id) => {
    if (pity.banId && id === pity.banId) return false;
    const stacks = owned.get(id) ?? 0;
    return stacks < ABILITIES[id].maxStacks;
  });

  const forceRare = pity.commonStreak >= 2;
  const picks: AbilityId[] = [];
  const used = new Set<AbilityId>();

  if (forceRare) {
    const rares = available.filter((id) => {
      const r = ABILITIES[id].rarity;
      return r === "rare" || r === "epic" || r === "legend";
    });
    if (rares.length) {
      const weighted: AbilityId[] = [];
      for (const id of rares) {
        const r = ABILITIES[id].rarity;
        const n = r === "legend" ? 3 : r === "epic" ? 2 : 1;
        for (let i = 0; i < n; i++) weighted.push(id);
      }
      const pick = weighted[Math.floor(Math.random() * weighted.length)]!;
      picks.push(pick);
      used.add(pick);
    }
  }

  const weighted: AbilityId[] = [];
  for (const id of available) {
    if (used.has(id)) continue;
    const r = ABILITIES[id].rarity;
    const w = DRAFT.rarityWeight[r] * Math.max(0.25, weightMul(id));
    const n = Math.max(1, Math.round(w * 2));
    for (let i = 0; i < n; i++) weighted.push(id);
  }

  let guard = 0;
  while (picks.length < count && weighted.length > 0 && guard++ < 200) {
    const pick = weighted[Math.floor(Math.random() * weighted.length)]!;
    if (used.has(pick)) continue;
    used.add(pick);
    picks.push(pick);
  }
  while (picks.length < count) picks.push("heal");

  let best: "common" | "rare" | "epic" | "legend" = "common";
  for (const id of picks) {
    const r = ABILITIES[id].rarity;
    if (r === "legend") best = "legend";
    else if (r === "epic" && best !== "legend") best = "epic";
    else if (r === "rare" && best === "common") best = "rare";
  }
  const next: PityState = {
    ...pity,
    commonStreak: best === "common" ? pity.commonStreak + 1 : 0,
  };
  savePity(next);

  return { picks, pity: next, forcedRare: forceRare };
}

export function startPoolWithPity(owned: Map<AbilityId, number>, pity: PityState = loadPity()) {
  return pickChoicesWithPity(owned, START_POOL, DRAFT.choices, pity);
}
