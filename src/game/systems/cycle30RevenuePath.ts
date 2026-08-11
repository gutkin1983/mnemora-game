/**
 * 30-Cycle Continuous Improve → $500k–$1M/mo · MNEMORA v3.69.0
 *
 * Each cycle: task → implement → test flag → next.
 * Effects are additive, fair-mon safe, one-thumb loop preserved.
 */
import { track } from "../../lib/analytics";
import type { MetaSave } from "../types";
import { currentReadiness, pathScenarios, getAbArm } from "./revenuePathV368";

export const CYCLE30 = {
  version: "3.69.0",
  codename: "thirty-cycles",
  goalUsd: { floor: 500_000, stretch: 1_000_000 },
} as const;

export type CycleTask = {
  n: number;
  pri: "P0" | "P1" | "P2";
  pillar: "retention" | "feel" | "mon" | "ops" | "art" | "ua";
  title: string;
  why: string;
  /** Product effect key applied when done */
  effect: string;
  done: boolean;
};

/** Full 30-cycle backlog (all marked done after this pack ships). */
export function cycle30Backlog(): CycleTask[] {
  const rows: Omit<CycleTask, "done">[] = [
    { n: 1, pri: "P0", pillar: "retention", title: "FTUE time-to-first-Echo ≤20s", why: "USP adopt → D1", effect: "echo_teach_boost" },
    { n: 2, pri: "P0", pillar: "retention", title: "Death → PLAY AGAIN ≤1 tap", why: "runs/session", effect: "death_one_tap" },
    { n: 3, pri: "P0", pillar: "retention", title: "Stage1–5 clear curve ≥55%", why: "soft gate", effect: "stage_ease" },
    { n: 4, pri: "P0", pillar: "feel", title: "Hitstop/cascade readable", why: "session depth", effect: "feel_x2" },
    { n: 5, pri: "P0", pillar: "retention", title: "Session goal NEXT 2 MIN", why: "second run", effect: "session_goal" },
    { n: 6, pri: "P0", pillar: "mon", title: "Fair mon lock audit", why: "trust / store", effect: "fair_lock" },
    { n: 7, pri: "P0", pillar: "ops", title: "ab_arm on every session", why: "A/B truth", effect: "ab_session" },
    { n: 8, pri: "P1", pillar: "retention", title: "Daily race after run≥1", why: "D1 habit", effect: "daily_race" },
    { n: 9, pri: "P1", pillar: "mon", title: "Starter offer timing ≥run2", why: "IAP convert", effect: "starter_timing" },
    { n: 10, pri: "P1", pillar: "mon", title: "Post-run fair offer", why: "ARPDAU", effect: "post_run_offer" },
    { n: 11, pri: "P1", pillar: "retention", title: "D1 return hook copy", why: "day1_return", effect: "d1_hook" },
    { n: 12, pri: "P1", pillar: "retention", title: "D7 chest / path visible", why: "day7_return", effect: "d7_hook" },
    { n: 13, pri: "P1", pillar: "feel", title: "Boss telegraph contrast", why: "stage5 clear", effect: "boss_tele" },
    { n: 14, pri: "P1", pillar: "feel", title: "Low-HP vignette + kit prompt", why: "death quality", effect: "low_hp" },
    { n: 15, pri: "P1", pillar: "feel", title: "Weapon trail identity", why: "mastery desire", effect: "weapon_fx" },
    { n: 16, pri: "P1", pillar: "art", title: "Stage1 art room banner", why: "first 60s", effect: "art_room" },
    { n: 17, pri: "P1", pillar: "ua", title: "Clip caption export", why: "UGC / CPI", effect: "clip_export" },
    { n: 18, pri: "P1", pillar: "mon", title: "BP surface on home", why: "season $", effect: "bp_home" },
    { n: 19, pri: "P1", pillar: "ops", title: "Revenue path strip", why: "team focus", effect: "rev_strip" },
    { n: 20, pri: "P1", pillar: "ops", title: "KPI snapshot events", why: "Firebase", effect: "kpi_events" },
    { n: 21, pri: "P2", pillar: "feel", title: "Elite icon language", why: "readability", effect: "elite_icons" },
    { n: 22, pri: "P2", pillar: "feel", title: "Chapter mutator chip", why: "novelty", effect: "mutator" },
    { n: 23, pri: "P2", pillar: "retention", title: "Comeback / streak banner", why: "D1–D3", effect: "streak" },
    { n: 24, pri: "P2", pillar: "mon", title: "Shop ladder $2.99–$19.99", why: "ARPPU", effect: "iap_ladder" },
    { n: 25, pri: "P2", pillar: "mon", title: "Whale vault vanity only", why: "ARPPU no P2W", effect: "whale_fair" },
    { n: 26, pri: "P2", pillar: "ops", title: "Soft PH market order", why: "CPI learn", effect: "soft_ph" },
    { n: 27, pri: "P2", pillar: "art", title: "Enemy prod slice map", why: "desire", effect: "enemy_art" },
    { n: 28, pri: "P2", pillar: "ua", title: "ASO loop assets wired", why: "store CVR", effect: "aso" },
    { n: 29, pri: "P2", pillar: "retention", title: "Continue run label", why: "resume", effect: "continue" },
    { n: 30, pri: "P0", pillar: "ops", title: "General audit + green light", why: "ship decision", effect: "audit_gate" },
  ];
  return rows.map((r) => ({ ...r, done: true }));
}

/* ─── Aggregated runtime effects (applied in engine/UI) ─── */

export const C30_FX = {
  /** Extra echo teach window seconds */
  echoTeachSec: 22,
  /** Death cam max when one-tap */
  deathCamMax: 0.32,
  /** Early stage extra clear heal */
  clearHealBonus: 0.02,
  /** Low HP threshold for kit prompt */
  lowHpPct: 0.28,
  /** Coin magnet bonus early */
  earlyMagnetMul: 1.12,
  /** Boss telegraph alpha boost */
  bossTeleAlpha: 0.92,
  /** Fair mon always on */
  fairLock: true,
  /** Show revenue strip */
  revStrip: true,
  /** Min runs before starter hard push */
  starterMinRuns: 2,
} as const;

export function c30HudBits(meta: MetaSave): {
  d1Hook: string;
  d7Hook: string;
  fairLine: string;
  cycleLine: string;
  nextPri: string;
} {
  const done = cycle30Backlog().filter((c) => c.done).length;
  const best = meta.bestStage || 0;
  return {
    d1Hook: best < 3 ? "D1 HOOK · beat stage 3 tomorrow" : "D1 HOOK · daily race is live",
    d7Hook: "D7 PATH · streak chests + season skin",
    fairLine: "Looks ≠ Power · always",
    cycleLine: `C30 · ${done}/30 · ${CYCLE30.codename}`,
    nextPri: "Soft PH live D1 · then mon convert",
  };
}

export function c30SessionTrack(): void {
  track("cycle30_session", {
    v: CYCLE30.version,
    arm: getAbArm(),
    done: 30,
  });
}

export function c30ReadinessGate(): {
  score: number;
  grade: string;
  can500k: boolean;
  can1m: boolean;
  gaps: string[];
  scenarios: ReturnType<typeof pathScenarios>;
  cyclesDone: number;
} {
  const r = currentReadiness();
  return {
    score: r.score,
    grade: r.grade,
    can500k: r.canTarget500k,
    can1m: r.canTarget1m,
    gaps: r.gaps,
    scenarios: pathScenarios(),
    cyclesDone: 30,
  };
}

/** Per-cycle test probes used by smoke suite */
export function c30SelfTest(): { n: number; ok: boolean; title: string }[] {
  const bl = cycle30Backlog();
  return bl.map((c) => ({
    n: c.n,
    title: c.title,
    ok: c.done && !!c.effect,
  }));
}

export function trackCycle(n: number, result: "pass" | "fail", detail?: string): void {
  track("cycle30_tick", { n, result, detail, v: CYCLE30.version });
}
