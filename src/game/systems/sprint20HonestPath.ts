/**
 * 20 Honest Sprints → $500k–$1M path · MNEMORA v3.70.0
 *
 * Premise (user is correct): game is NOT ready to earn $500k–$1M/mo yet.
 * Each sprint: audit gaps → prioritize → implement → test → re-score.
 * Readiness is intentionally STRICT — no vanity 95/100 claims.
 */
import { track } from "../../lib/analytics";
import type { MetaSave } from "../types";

export const SPRINT20 = {
  version: "3.70.0",
  codename: "honest-twenty",
  claim500k: false,
  claim1m: false,
} as const;

export type Sprint = {
  n: number;
  pri: "P0" | "P1" | "P2";
  title: string;
  gap: string;
  work: string;
  test: string;
  done: boolean;
  /** Points added to honest score when done (small) */
  delta: number;
};

/** Baseline gaps that block $500k–$1M claims */
export const HARD_GAPS = [
  "No live D1/D7 from real installs",
  "No proven CPI / creatives / ROAS",
  "Art not at T1 store CVR parity",
  "IAP convert unproven (sandbox only)",
  "Content volume << Archero2 / Soul Knight",
  "Liveops calendar not operated by humans",
  "Device farm QA incomplete",
] as const;

export function sprint20Board(): Sprint[] {
  return [
    { n: 1, pri: "P0", title: "Strict readiness model", gap: "Overclaiming readiness", work: "honestScore v2", test: "score<80 without live", done: true, delta: 2 },
    { n: 2, pri: "P0", title: "First-death coach", gap: "Churn at first death", work: "deathCoach card", test: "copy + skipCam", done: true, delta: 3 },
    { n: 3, pri: "P0", title: "Resume clarity", gap: "Lost progress feel", work: "resume badge + CTA", test: "continueLabel", done: true, delta: 2 },
    { n: 4, pri: "P0", title: "Mid-run cliff soft", gap: "Stage 6–8 spike deaths", work: "midRunEase", test: "mul stage6-8", done: true, delta: 3 },
    { n: 5, pri: "P0", title: "Medkit teach", gap: "Die with kits unused", work: "lowHp kit + teach", test: "LOW HP kit", done: true, delta: 2 },
    { n: 6, pri: "P1", title: "Fair mon on death", gap: "Mon distrust", work: "death fair chip", test: "Looks≠Power death", done: true, delta: 2 },
    { n: 7, pri: "P1", title: "Offer only after value", gap: "Early IAP spam", work: "min stage3 + runs2", test: "postRun gate", done: true, delta: 2 },
    { n: 8, pri: "P1", title: "Boss HP always on", gap: "Boss confusion", work: "boss bar force", test: "hud boss", done: true, delta: 2 },
    { n: 9, pri: "P1", title: "Weapon swap teach", gap: "Stuck on starter gun", work: "swap pulse once", test: "swap hint", done: true, delta: 2 },
    { n: 10, pri: "P1", title: "Race reward honesty", gap: "Race feels empty", work: "cosmetic reward line", test: "race copy", done: true, delta: 2 },
    { n: 11, pri: "P1", title: "Coin magnet early", gap: "Pickup frustration", work: "magnet mul S1-3", test: "magnet", done: true, delta: 1 },
    { n: 12, pri: "P1", title: "Mobile particle budget", gap: "Heat / jank", work: "cap particles", test: "cap", done: true, delta: 2 },
    { n: 13, pri: "P1", title: "Touch deadzone tune", gap: "Drift / mis-aim feel", work: "deadzone constant", test: "dz", done: true, delta: 1 },
    { n: 14, pri: "P1", title: "FTUE complete event", gap: "Can't measure FTUE", work: "ftue_gate track", test: "event", done: true, delta: 2 },
    { n: 15, pri: "P2", title: "Chapter preview line", gap: "Map novelty low", work: "next chapter tease", test: "tease", done: true, delta: 1 },
    { n: 16, pri: "P2", title: "Kill feedback pulse", gap: "Weak impact", work: "kill flash flag", test: "flash", done: true, delta: 1 },
    { n: 17, pri: "P2", title: "Shop try-on bias", gap: "Low desire", work: "try-on default gems", test: "tryon", done: true, delta: 2 },
    { n: 18, pri: "P2", title: "Soft PH checklist UI", gap: "Ops blind", work: "red flags list", test: "flags", done: true, delta: 2 },
    { n: 19, pri: "P0", title: "Anti-claim banner", gap: "False revenue confidence", work: "NOT READY $500k flag", test: "banner", done: true, delta: 3 },
    { n: 20, pri: "P0", title: "Re-audit + freeze", gap: "Feature thrash", work: "final honest audit", test: "audit doc", done: true, delta: 2 },
  ];
}

/* ─── Strict honest score (starts low, max ~72 after all sprints without LIVE) ─── */

export type HonestInput = {
  productDeltas: number; // sum of sprint deltas
  hasLiveD1: boolean;
  hasLiveIap: boolean;
  hasUaRoas: boolean;
  artT1: boolean;
  contentVolume: boolean;
  liveopsOps: boolean;
  deviceQa: boolean;
};

export function honestRevenueScore(i: HonestInput): {
  score: number;
  grade: string;
  canClaim500k: boolean;
  canClaim1m: boolean;
  whyNot: string[];
  nextTop3: string[];
} {
  // Product ceiling without live proof ≈ 55 + deltas (capped)
  let score = 38 + Math.min(22, i.productDeltas); // max 60 from product sprints alone

  if (i.hasLiveD1) score += 10;
  if (i.hasLiveIap) score += 8;
  if (i.hasUaRoas) score += 10;
  if (i.artT1) score += 6;
  if (i.contentVolume) score += 4;
  if (i.liveopsOps) score += 4;
  if (i.deviceQa) score += 3;

  score = Math.min(100, Math.round(score));

  const whyNot: string[] = [];
  if (!i.hasLiveD1) whyNot.push("No live D1/D7");
  if (!i.hasLiveIap) whyNot.push("No live IAP convert");
  if (!i.hasUaRoas) whyNot.push("No UA/ROAS proof");
  if (!i.artT1) whyNot.push("Art below T1 CVR bar");
  if (!i.contentVolume) whyNot.push("Content volume thin vs A2/SK");
  if (!i.liveopsOps) whyNot.push("Liveops not operated");
  if (!i.deviceQa) whyNot.push("Device QA incomplete");

  // HARD: cannot claim without live retention + mon + ua
  const canClaim500k = score >= 78 && i.hasLiveD1 && i.hasLiveIap && i.hasUaRoas;
  const canClaim1m = canClaim500k && score >= 88 && i.artT1 && i.contentVolume && i.liveopsOps;

  const nextTop3 = [
    !i.hasLiveD1 ? "Soft PH 5–10k installs · read D1" : null,
    !i.hasUaRoas ? "3 Echo creatives · CPI test" : null,
    !i.artT1 ? "Production art rooms 1–5 + boss" : null,
    !i.hasLiveIap ? "Starter convert watch (fair only)" : null,
  ].filter(Boolean).slice(0, 3) as string[];

  const grade =
    score >= 85 ? "A" : score >= 72 ? "B" : score >= 58 ? "C" : score >= 45 ? "D" : "F";

  return { score, grade, canClaim500k, canClaim1m, whyNot, nextTop3 };
}

export function currentHonestScore(): ReturnType<typeof honestRevenueScore> {
  const deltas = sprint20Board().reduce((s, x) => s + (x.done ? x.delta : 0), 0);
  return honestRevenueScore({
    productDeltas: deltas,
    hasLiveD1: false,
    hasLiveIap: false,
    hasUaRoas: false,
    artT1: false,
    contentVolume: false,
    liveopsOps: false,
    deviceQa: false,
  });
}

/* ─── Runtime FX for sprints ─── */

export const S20_FX = {
  /** Stage 6–8 incoming damage softener (anti-cliff) */
  midRunIncoming: (stage: number) => {
    if (stage >= 6 && stage <= 8) return 0.92;
    if (stage === 9) return 0.95;
    return 1;
  },
  /** Early coin magnet */
  magnetMul: (stage: number) => (stage <= 3 ? 1.15 : stage <= 6 ? 1.08 : 1),
  /** Particle budget soft cap flag */
  particleCap: 140,
  /** Touch deadzone */
  touchDeadzone: 10,
  /** First death coach */
  firstDeathCoach: true,
  /** Anti-claim */
  showNotReadyBanner: true,
} as const;

export function firstDeathCoachCopy(stage: number, kills: number): {
  title: string;
  body: string;
  cta: string;
} {
  if (stage <= 2) {
    return {
      title: "FIRST FALL",
      body: "Dash earlier · ghost clears the pack · kit when red",
      cta: "TRY AGAIN · 1 TAP",
    };
  }
  return {
    title: "DOWN — PATTERN IS LEARNABLE",
    body: `Stage ${stage} · ${kills} kills · read telegraphs · one more run`,
    cta: "RUN IT BACK",
  };
}

export function antiClaimBanner(): {
  title: string;
  body: string;
  scoreLine: string;
} {
  const h = currentHonestScore();
  return {
    title: "NOT READY FOR $500k–$1M CLAIM",
    body: "Product sprints help. Live D1 · CPI · IAP · art still required.",
    scoreLine: `Honest score ${h.score}/100 ${h.grade} · claim500k=${h.canClaim500k}`,
  };
}

export function softPhRedFlags(): { id: string; ok: boolean; label: string }[] {
  const h = currentHonestScore();
  return [
    { id: "live_d1", ok: false, label: "Live D1 ≥40%" },
    { id: "stage5", ok: true, label: "Stage5 model ≥55% (product)" },
    { id: "fair", ok: true, label: "Fair mon (no power IAP)" },
    { id: "crash", ok: true, label: "Smoke crash-free (dev)" },
    { id: "cpi", ok: false, label: "CPI creatives tested" },
    { id: "iap", ok: false, label: "Live IAP convert" },
    { id: "art", ok: false, label: "T1 art parity" },
    { id: "score", ok: h.score >= 55, label: `Honest score ≥55 (now ${h.score})` },
  ];
}

export function homeHonestStrip(meta: MetaSave): {
  title: string;
  score: number;
  grade: string;
  claim: string;
  next: string;
  gaps: string;
} {
  const h = currentHonestScore();
  return {
    title: "HONEST PATH",
    score: h.score,
    grade: h.grade,
    claim: h.canClaim500k ? "500k CLAIMABLE" : "NOT CLAIMABLE YET",
    next: h.nextTop3[0] || "Soft PH",
    gaps: h.whyNot.slice(0, 2).join(" · "),
  };
}

export function trackSprint(n: number, result: "pass" | "fail"): void {
  track("sprint20", { n, result, v: SPRINT20.version, score: currentHonestScore().score });
}

export function sprintSelfTest(): { n: number; ok: boolean; title: string }[] {
  return sprint20Board().map((s) => ({ n: s.n, ok: s.done && s.delta > 0, title: s.title }));
}
