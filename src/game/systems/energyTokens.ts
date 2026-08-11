/**
 * Achievement Energy → Token Generator · v3.32
 *
 * Non-standard loop:
 *   play actions → ENERGY (kinetic charge)
 *   ENERGY decays slowly but "condenses" into TOKENS at thresholds
 *   TOKENS spend in hangar/shop soft lane (not pay-to-win combat power)
 *
 * Design: feels like the player's progress radiates value, not a second coin pile.
 */
import type { MetaSave } from "../types";
import { applyPrestigeToMeta } from "./storeHitP012";

export const ENERGY_TOKEN = {
  version: "3.32.0",
  /** Energy points to mint 1 token */
  energyPerToken: 100,
  /** Soft cap energy pool (overflow still mints) */
  energySoftCap: 500,
  /** Passive decay per real hour offline (keeps system alive) */
  decayPerHour: 4,
  /** Max tokens banked from this system */
  tokenSoftCap: 9999,
} as const;

/** How much kinetic energy each achievement emits */
export const ENERGY_EVENTS = {
  stage_clear: 18,
  stage_clear_nohit: 28,
  boss_clear: 55,
  elite_kill: 8,
  kill_10: 6,
  first_clear_day: 25,
  combo_5: 5,
  dash_perfect: 4,
  chapter_clear: 40,
  desire_try: 3,
  echo_claim: 12,
  session_start: 5,
} as const;

export type EnergyEvent = keyof typeof ENERGY_EVENTS;

const STORE_KEY = "revoxel-energy-tokens-v1";

export interface EnergyState {
  energy: number;
  tokens: number;
  lifetimeEnergy: number;
  lifetimeTokens: number;
  lastTick: number;
  /** fractional progress 0–1 toward next token */
  charge: number;
  lastEvent?: string;
  lastMint?: number;
}

export function defaultEnergyState(): EnergyState {
  return {
    energy: 0,
    tokens: 0,
    lifetimeEnergy: 0,
    lifetimeTokens: 0,
    lastTick: Date.now(),
    charge: 0,
  };
}

export function loadEnergyState(): EnergyState {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return defaultEnergyState();
    const s = { ...defaultEnergyState(), ...JSON.parse(raw) } as EnergyState;
    return applyOfflineDecay(s);
  } catch {
    return defaultEnergyState();
  }
}

export function saveEnergyState(s: EnergyState): void {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(s));
  } catch {
    /* */
  }
}

export function applyOfflineDecay(s: EnergyState, now = Date.now()): EnergyState {
  const hours = Math.max(0, (now - (s.lastTick || now)) / 3600_000);
  if (hours < 0.05) return { ...s, lastTick: now };
  const decay = Math.floor(hours * ENERGY_TOKEN.decayPerHour);
  return {
    ...s,
    energy: Math.max(0, (s.energy || 0) - decay),
    lastTick: now,
    charge: energyCharge(Math.max(0, (s.energy || 0) - decay)),
  };
}

export function energyCharge(energy: number): number {
  return (energy % ENERGY_TOKEN.energyPerToken) / ENERGY_TOKEN.energyPerToken;
}

/** Core: emit energy from achievement → auto-mint tokens */
export function emitEnergy(
  s: EnergyState,
  event: EnergyEvent,
  mul = 1,
): { state: EnergyState; minted: number; gained: number } {
  const base = ENERGY_EVENTS[event] ?? 0;
  const gained = Math.round(base * mul);
  if (gained <= 0) return { state: s, minted: 0, gained: 0 };

  let energy = (s.energy || 0) + gained;
  let tokens = s.tokens || 0;
  let lifetimeTokens = s.lifetimeTokens || 0;
  let minted = 0;

  // Condensation: every 100 energy → 1 token (can multi-mint)
  while (energy >= ENERGY_TOKEN.energyPerToken) {
    energy -= ENERGY_TOKEN.energyPerToken;
    if (tokens < ENERGY_TOKEN.tokenSoftCap) {
      tokens += 1;
      lifetimeTokens += 1;
      minted += 1;
    }
  }

  // soft cap visual only — still allow mint path above
  if (energy > ENERGY_TOKEN.energySoftCap) {
    // excess bleeds to tokens faster (overflow valve)
    const over = energy - ENERGY_TOKEN.energySoftCap;
    const extra = Math.floor(over / ENERGY_TOKEN.energyPerToken);
    if (extra > 0) {
      energy -= extra * ENERGY_TOKEN.energyPerToken;
      tokens = Math.min(ENERGY_TOKEN.tokenSoftCap, tokens + extra);
      lifetimeTokens += extra;
      minted += extra;
    }
  }

  const state: EnergyState = {
    ...s,
    energy,
    tokens,
    lifetimeEnergy: (s.lifetimeEnergy || 0) + gained,
    lifetimeTokens,
    lastTick: Date.now(),
    charge: energyCharge(energy),
    lastEvent: event,
    lastMint: minted > 0 ? Date.now() : s.lastMint,
  };
  saveEnergyState(state);
  return { state, minted, gained };
}

/** Spend tokens (cosmetics / hangar soft, not combat ATK) */
export function spendTokens(
  s: EnergyState,
  cost: number,
): { ok: boolean; state: EnergyState; toast: string } {
  if ((s.tokens || 0) < cost) {
    return { ok: false, state: s, toast: `Need ${cost} tokens` };
  }
  const state = { ...s, tokens: s.tokens - cost, lastTick: Date.now() };
  saveEnergyState(state);
  return { ok: true, state, toast: `−${cost} tokens` };
}

/** Convert tokens → soft bank coins (sink that isn't P2W) */
export function tokensToCoins(
  s: EnergyState,
  meta: MetaSave,
  amount: number,
): { ok: boolean; state: EnergyState; meta: MetaSave; toast: string } {
  const cost = amount;
  if ((s.tokens || 0) < cost) {
    return { ok: false, state: s, meta, toast: "Not enough tokens" };
  }
  const state = { ...s, tokens: s.tokens - cost };
  saveEnergyState(state);
  const coins = cost * 25; // 1 token = 25 bank coins
  const next = applyPrestigeToMeta({
    ...meta,
    bankCoins: (meta.bankCoins || 0) + coins,
  });
  return { ok: true, state, meta: next, toast: `Converted · +${coins} ₿` };
}

/** Human copy for UI */
export function energyHud(s: EnergyState): {
  energy: number;
  tokens: number;
  chargePct: number;
  nextIn: number;
  label: string;
  blurb: string;
} {
  const nextIn = ENERGY_TOKEN.energyPerToken - ((s.energy || 0) % ENERGY_TOKEN.energyPerToken);
  return {
    energy: s.energy || 0,
    tokens: s.tokens || 0,
    chargePct: Math.round((s.charge || energyCharge(s.energy || 0)) * 100),
    nextIn,
    label: "KINETIC CHARGE",
    blurb: "Play → Energy → Tokens. Tokens buy looks & soft coins, not power.",
  };
}

export function energyEventLabel(ev: EnergyEvent): string {
  const map: Record<EnergyEvent, string> = {
    stage_clear: "Stage clear",
    stage_clear_nohit: "No-hit clear",
    boss_clear: "Boss down",
    elite_kill: "Elite fall",
    kill_10: "Kill streak",
    first_clear_day: "First clear today",
    combo_5: "Combo spark",
    dash_perfect: "Perfect dash",
    chapter_clear: "Chapter clear",
    desire_try: "Look interest",
    echo_claim: "Echo claimed",
    session_start: "Session spark",
  };
  return map[ev] || ev;
}
