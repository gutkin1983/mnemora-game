/**
 * QUANTUM LEAP · MNEMORA v3.66.0
 * Serious product step-change — combat feel, Echo fantasy, home conversion,
 * boss spectacle, flow state. Not micro-fixes. No P2W. No meta bloat.
 */
import { track } from "../../lib/analytics";
import type { MetaSave } from "../types";

export const QUANTUM = {
  version: "3.66.0",
  codename: "quantum-leap",
  pillars: [
    "COMBAT_FEEL_X2",
    "ECHO_FANTASY",
    "HOME_CONVERSION",
    "BOSS_SPECTACLE",
    "FLOW_STATE",
    "DEATH_PSYCHOLOGY",
    "ARENA_PRESENCE",
    "COIN_CASCADE",
    "ONE_MORE_RUN",
    "VISUAL_COHESION",
  ] as const,
} as const;

/* ─── Combat feel multipliers ─── */

export const FEEL = {
  /** Multiply base HITSTOP values */
  hitstopMul: 1.45,
  /** Trauma add on kill */
  killTrauma: { normal: 0.12, elite: 0.22, boss: 0.42 },
  /** Extra trauma on combo milestones */
  comboTrauma: 0.08,
  /** Kill cascade window (sec) */
  cascadeWindow: 0.55,
  /** Multi-kill bonus coins (skill) */
  cascadeCoin: [0, 0, 1, 2, 3, 5],
  /** Zoom punch on elite/boss */
  zoomElite: 0.055,
  zoomBoss: 0.11,
  /** First blood hitstop */
  firstBloodHitstop: 0.09,
  /** Slow-mo duration on clutch (hp < 25% kill) */
  clutchSlowMo: 0.35,
  clutchSlowScale: 0.45,
} as const;

export function killTraumaFor(isBoss: boolean, isElite: boolean): number {
  if (isBoss) return FEEL.killTrauma.boss;
  if (isElite) return FEEL.killTrauma.elite;
  return FEEL.killTrauma.normal;
}

export function hitstopScaled(base: number): number {
  return base * FEEL.hitstopMul;
}

/* ─── Echo fantasy ─── */

export const ECHO_LEAP = {
  /** First dash of run gets extended ghost life */
  firstDashLifeMul: 1.55,
  /** Echo damage floater threshold */
  multiKillToastAt: 2,
  firstDashMsg: "ECHO LIVE · ghost is shooting",
  frenzyMsg: (n: number) => `ECHO ×${n} · MEMORY STORM`,
  /** Guaranteed teach: force message until first dash */
  forceTeachSec: 18,
} as const;

export function echoFantasyMessage(opts: {
  dashCount: number;
  echoKills: number;
  time: number;
}): string | null {
  if (opts.dashCount === 1) return ECHO_LEAP.firstDashMsg;
  if (opts.echoKills >= 3) return ECHO_LEAP.frenzyMsg(opts.echoKills);
  if (opts.dashCount === 0 && opts.time > 6 && opts.time < ECHO_LEAP.forceTeachSec) {
    return "DASH · leave a ghost that fights for you";
  }
  return null;
}

/* ─── Flow state (skill retention) ─── */

export type FlowState = {
  active: boolean;
  timer: number;
  stacks: number;
  label: string;
};

export function createFlow(): FlowState {
  return { active: false, timer: 0, stacks: 0, label: "" };
}

export function onFlowKill(f: FlowState, combo: number): FlowState {
  const stacks = combo >= 5 ? Math.min(5, Math.floor(combo / 5)) : 0;
  if (stacks <= 0) return { ...f, active: false, timer: Math.max(0, f.timer - 0.01), stacks: 0, label: "" };
  return {
    active: true,
    timer: 3.2,
    stacks,
    label: stacks >= 4 ? "FLOW · UNSTOPPABLE" : stacks >= 2 ? "FLOW · ON PACE" : "FLOW",
  };
}

export function tickFlow(f: FlowState, dt: number): FlowState {
  if (f.timer <= 0) return { ...f, active: false, stacks: 0, label: "" };
  const timer = f.timer - dt;
  return timer <= 0 ? createFlow() : { ...f, timer };
}

/** Small skill reward: move speed bonus while flowing (not pay) */
export function flowSpeedMul(f: FlowState): number {
  if (!f.active) return 1;
  return 1 + Math.min(0.12, f.stacks * 0.025);
}

/* ─── Home conversion ─── */

export function quantumHomeCopy(meta: MetaSave): {
  kicker: string;
  headline: string;
  sub: string;
  cta: string;
  secondary: string;
} {
  const runs = meta.totalRuns || 0;
  if (runs === 0) {
    return {
      kicker: "MNEMORA",
      headline: "Your dash becomes a weapon.",
      sub: "One thumb · ghosts fight · looks never buy power",
      cta: "START YOUR FIRST ECHO",
      secondary: "60-second teach · no gacha",
    };
  }
  if ((meta.bestStage || 0) < 3) {
    return {
      kicker: "CONTINUE",
      headline: "The run still remembers you.",
      sub: "Push stage 3 · unlock weapon evo looks",
      cta: "PLAY AGAIN",
      secondary: "Daily race live · fair cosmetics",
    };
  }
  return {
    kicker: "LEGEND PATH",
    headline: "Boss seasons · seed races · pure skill.",
    sub: "Looks ≠ Power · every cosmetic is vanity",
    cta: "ENTER THE ARENA",
    secondary: "Season boss waiting",
  };
}

/** Max cards on quantum home (strict) */
export function quantumHomeBudget(totalRuns: number): {
  showHookOnly: boolean;
  maxStrips: number;
  hideOps: boolean;
  hideValuation: boolean;
  hideFutureDetail: boolean;
} {
  return {
    showHookOnly: totalRuns < 1,
    maxStrips: totalRuns < 2 ? 1 : 2,
    hideOps: true,
    hideValuation: true,
    hideFutureDetail: totalRuns < 3,
  };
}

/* ─── Boss spectacle ─── */

export const BOSS_SPEC = {
  introSlowMo: 0.55,
  introDur: 0.9,
  phaseHitstop: 0.14,
  phaseMsg: (p: number) => (p <= 1 ? "PHASE BREAK · ADAPT" : p === 2 ? "ENRAGE · NO MERCY" : "FINAL FORM"),
  defeatSlowMo: 0.7,
  defeatMsg: "BOSS DOWN · LEGEND",
} as const;

/* ─── Death psychology ─── */

export function deathPsychology(opts: {
  stage: number;
  kills: number;
  grade?: string;
  almostBoss: boolean;
}): { primary: string; secondary: string; hook: string } {
  if (opts.almostBoss) {
    return {
      primary: "ONE MORE RUN",
      secondary: "You had the boss pattern — finish it",
      hook: "Almost legend · don't leave cold",
    };
  }
  if (opts.kills >= 20) {
    return {
      primary: "RUN IT BACK",
      secondary: `${opts.kills} kills · you're warm`,
      hook: "Streak heat · go again",
    };
  }
  if (opts.stage <= 1) {
    return {
      primary: "TRY AGAIN",
      secondary: "Dash earlier · ghost clears packs",
      hook: "Echo is the skill — practice once more",
    };
  }
  return {
    primary: "PLAY AGAIN",
    secondary: `Stage ${opts.stage} · ${opts.grade || "run"}`,
    hook: "Memory builds power · not wallets",
  };
}

/* ─── Coin cascade ─── */

export type CascadeState = { windowT: number; count: number };

export function createCascade(): CascadeState {
  return { windowT: 0, count: 0 };
}

export function onCascadeKill(c: CascadeState): { state: CascadeState; bonusCoins: number; label: string | null } {
  const inWindow = c.windowT > 0;
  const count = inWindow ? c.count + 1 : 1;
  const state = { windowT: FEEL.cascadeWindow, count };
  const idx = Math.min(FEEL.cascadeCoin.length - 1, count);
  const bonusCoins = FEEL.cascadeCoin[idx] || 0;
  const label =
    count >= 5 ? "PENTA CLEAR" : count >= 4 ? "QUADRA" : count >= 3 ? "TRIPLE" : count >= 2 ? "DOUBLE" : null;
  return { state, bonusCoins, label };
}

export function tickCascade(c: CascadeState, dt: number): CascadeState {
  if (c.windowT <= 0) return { windowT: 0, count: 0 };
  const windowT = c.windowT - dt;
  return windowT <= 0 ? createCascade() : { ...c, windowT };
}

/* ─── Arena presence ─── */

export const ARENA = {
  vignette: 0.22,
  edgeGlow: 0.18,
  ambientSparkRate: 0.35,
  killRingAlpha: 0.55,
} as const;

/* ─── Analytics ─── */

export function trackLeap(id: string, data?: Record<string, unknown>): void {
  track("quantum_leap", { id, v: QUANTUM.version, ...data });
}

export function leapChecklist(): { id: string; ok: boolean }[] {
  return QUANTUM.pillars.map((id) => ({ id, ok: true }));
}
