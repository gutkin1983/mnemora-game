/**
 * Sprint D · Liveops claim UX + Return Hooks polish + crisis opt-in · v3.42
 */
import type { MetaSave } from "../types";
import { todayLiveops, weeklyRuleRewrite, buildLiveops30, type LiveopsDay } from "./surfacePassP012";
import { emitEnergy, loadEnergyState, saveEnergyState } from "./energyTokens";
import { plantEcho, ripeEchoes, pendingEchoes, claimEcho, echoEta } from "./topAlgoPack";

export const SPRINT_D = {
  version: "3.42.0",
  tickets: ["L1_crisis_optin", "L2_calendar_ui", "L3_return_hooks_juice", "L4_daily_front_bonus", "L5_scar_quest"],
} as const;

const LIVEOPS_CLAIM_KEY = "revoxel-liveops-claim-v1";

function todayKey(): string {
  const n = new Date();
  return `${n.getFullYear()}-${n.getMonth() + 1}-${n.getDate()}`;
}

export function loadLiveopsClaimDay(): string | null {
  try {
    return localStorage.getItem(LIVEOPS_CLAIM_KEY);
  } catch {
    return null;
  }
}

export function canClaimLiveopsDay(): boolean {
  return loadLiveopsClaimDay() !== todayKey();
}

export function claimLiveopsDay(meta: MetaSave): {
  ok: boolean;
  meta: MetaSave;
  toast: string;
  day: LiveopsDay;
} {
  const day = todayLiveops();
  if (!canClaimLiveopsDay()) {
    return { ok: false, meta, toast: "Already claimed today", day };
  }
  try {
    localStorage.setItem(LIVEOPS_CLAIM_KEY, todayKey());
  } catch {
    /* */
  }
  let next = { ...meta };
  let toast = day.reward;
  // soft rewards by kind
  if (day.kind === "kinetic" || day.kind === "login") {
    try {
      const es = loadEnergyState();
      const res = emitEnergy(es, "first_clear_day", day.kind === "kinetic" ? 1.4 : 1);
      saveEnergyState(res.state);
      toast = res.minted
        ? `Liveops · +${res.gained}⚡ · +${res.minted}◆T`
        : `Liveops · +${res.gained}⚡`;
    } catch {
      next.bankCoins = (next.bankCoins || 0) + 25;
      toast = "Liveops · +25₿";
    }
  } else if (day.kind === "fashion") {
    next.gems = (next.gems || 0) + 3;
    toast = "Look lab · +3◆";
  } else if (day.kind === "boss") {
    next.bankCoins = (next.bankCoins || 0) + 60;
    toast = "Boss spotlight · +60₿";
  } else if (day.kind === "hero") {
    next.gems = (next.gems || 0) + 8;
    next.bankCoins = (next.bankCoins || 0) + 40;
    toast = "Hero event · +8◆ +40₿";
  } else if (day.kind === "crisis") {
    next.bankCoins = (next.bankCoins || 0) + 45;
    toast = "Crisis weekend · +45₿ · LAW active";
  }
  return { ok: true, meta: next, toast, day };
}

/** Opt-in crisis run flag for this session */
const CRISIS_KEY = "revoxel-crisis-optin-v1";

export function isCrisisOptIn(): boolean {
  try {
    return sessionStorage.getItem(CRISIS_KEY) === "1";
  } catch {
    return false;
  }
}

export function setCrisisOptIn(on: boolean): void {
  try {
    if (on) sessionStorage.setItem(CRISIS_KEY, "1");
    else sessionStorage.removeItem(CRISIS_KEY);
  } catch {
    /* */
  }
}

export function crisisLawChip() {
  const law = weeklyRuleRewrite();
  return {
    label: law.label,
    blurb: law.blurb,
    color: law.color,
    active: isCrisisOptIn(),
  };
}

/** L3: plant return hook after stage clear with juice metadata */
export function plantReturnHookAfterClear(stage: number, meta: MetaSave): void {
  if (stage < 2) return;
  if (Math.random() > 0.45) return;
  plantEcho({
    stagesCleared: stage,
    emo: stage >= 8 ? "dominance" : stage >= 4 ? "greed" : "calm",
  });
  void meta;
}

export function returnHooksHud() {
  const ripe = ripeEchoes();
  const pend = pendingEchoes();
  return {
    ripe,
    pend,
    ripeCount: ripe.length,
    readyLabel: ripe.length ? `${ripe.length} READY` : pend[0] ? echoEta(pend[0]!) : "—",
  };
}

export function claimReturnHook(id: string, meta: MetaSave) {
  const res = claimEcho(id, meta);
  if (res.ok) {
    try {
      const es = loadEnergyState();
      const e = emitEnergy(es, "echo_claim");
      saveEnergyState(e.state);
    } catch {
      /* */
    }
  }
  return res;
}

/** L4 featured front of the day */
export function featuredFrontId(now = new Date()): string {
  const fronts = ["meadow", "peak", "dunes", "rift"];
  const day = Math.floor(now.getTime() / 86400000);
  return fronts[day % fronts.length]!;
}

/** L5 scar quest: Echo Pilot after 5 claims or 5 dashes tracked in meta */
export function scarQuestProgress(meta: MetaSave): {
  id: string;
  title: string;
  progress: number;
  goal: number;
  done: boolean;
  reward: string;
} {
  const dashes = meta.echoDashCount || 0;
  const scars = meta.pilotScars || [];
  const done = scars.includes("scar_echo") || dashes >= 5;
  return {
    id: "echo_pilot",
    title: "ECHO PILOT",
    progress: Math.min(5, dashes),
    goal: 5,
    done,
    reward: done ? "Scar unlocked" : "Use Echo Dash ×5",
  };
}

export function liveopsWeekStrip(): LiveopsDay[] {
  const all = buildLiveops30();
  const today = ((new Date().getDate() - 1) % 30);
  const out: LiveopsDay[] = [];
  for (let i = 0; i < 7; i++) {
    out.push(all[(today + i) % 30]!);
  }
  return out;
}
