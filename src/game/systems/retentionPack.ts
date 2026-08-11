/**
 * P1 + P2 retention pack — soft launch hooks.
 * P1: early ease, streak shield, comeback chest, stale-run bonus, near-boss hook
 * P2: daily seed dungeon, chapter stars, share card
 */
import type { MetaSave } from "../types";
import { DIFFICULTY } from "../config";
import { todayKey } from "../meta";

const MS_DAY = 86_400_000;

export function dayKeyOffset(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

/** Stage tension curve — less free power early (balance 3.13.1) */
export function earlyStageEnemyMul(stage: number): number {
  const e = DIFFICULTY.earlyEnemy;
  if (stage <= 1) return e.s1;
  if (stage === 2) return e.s2;
  if (stage === 3) return e.s3;
  if (stage === 4) return e.s4;
  // gentle climb mid-run
  if (stage <= 8) return 1.06 + (stage - 4) * 0.02;
  return 1.14 + Math.min(0.2, (stage - 8) * 0.018);
}

export function earlyStagePlayerDmgMul(stage: number): number {
  const p = DIFFICULTY.earlyPlayerDmg;
  if (stage <= 1) return p.s1;
  if (stage === 2) return p.s2;
  return 1;
}

/** Stale-run: resume within 24h → coin mul */
export function staleRunCoinMul(checkpointSavedAt: number | null | undefined): number {
  if (!checkpointSavedAt) return 1;
  const age = Date.now() - checkpointSavedAt;
  if (age > 0 && age < MS_DAY) return 1.1;
  return 1;
}

export type ComebackOffer = {
  eligible: boolean;
  daysAway: number;
  coins: number;
  gems: number;
  label: string;
};

/** Comeback after 3+ calendar days without claim/session */
export function evaluateComeback(meta: MetaSave): ComebackOffer {
  const last =
    meta.lastActiveDay ||
    meta.dailyClaimDay ||
    meta.calendarClaimDay ||
    "";
  if (!last) {
    return { eligible: false, daysAway: 0, coins: 0, gems: 0, label: "" };
  }
  if (meta.comebackClaimDay === todayKey()) {
    return { eligible: false, daysAway: 0, coins: 0, gems: 0, label: "" };
  }
  // parse yyyy-m-d
  const [y, m, d] = last.split("-").map(Number);
  if (!y || !m || !d) {
    return { eligible: false, daysAway: 0, coins: 0, gems: 0, label: "" };
  }
  const then = Date.UTC(y, m - 1, d);
  const now = Date.UTC(
    new Date().getFullYear(),
    new Date().getMonth(),
    new Date().getDate(),
  );
  const daysAway = Math.floor((now - then) / MS_DAY);
  if (daysAway < 2) {
    return { eligible: false, daysAway, coins: 0, gems: 0, label: "" };
  }
  const coins = Math.min(800, 200 + daysAway * 50);
  const gems = Math.min(50, 12 + daysAway * 3);
  return {
    eligible: true,
    daysAway,
    coins,
    gems,
    label: `WELCOME BACK · ${daysAway}d away · +${coins}₿ +${gems}◆`,
  };
}

export function claimComeback(meta: MetaSave): { meta: MetaSave; offer: ComebackOffer } {
  const offer = evaluateComeback(meta);
  if (!offer.eligible) return { meta, offer };
  const next: MetaSave = {
    ...meta,
    bankCoins: meta.bankCoins + offer.coins,
    gems: (meta.gems ?? 0) + offer.gems,
    comebackClaimDay: todayKey(),
    lastActiveDay: todayKey(),
    bpXp: meta.bpXp + 25,
  };
  return { meta: next, offer };
}

/**
 * Streak shield: allow one missed day without resetting streak.
 * Uses meta.streakShieldCharges (default 1 when streak ≥ 2).
 */
export function computeStreakWithShield(
  meta: MetaSave,
  yesterdayKey: string,
): { streak: number; usedShield: boolean; shieldLeft: number } {
  const claimed = meta.dailyClaimDay || "";
  if (claimed === yesterdayKey) {
    return {
      streak: (meta.dailyStreak || 0) + 1,
      usedShield: false,
      shieldLeft: meta.streakShieldCharges ?? 1,
    };
  }
  // missed yesterday — try shield if day-before-yesterday matches
  const dayBefore = dayKeyOffset(2);
  const charges = meta.streakShieldCharges ?? (meta.dailyStreak >= 2 ? 1 : 0);
  if (charges > 0 && claimed === dayBefore && (meta.dailyStreak || 0) >= 2) {
    return {
      streak: (meta.dailyStreak || 0) + 1,
      usedShield: true,
      shieldLeft: charges - 1,
    };
  }
  return { streak: 1, usedShield: false, shieldLeft: charges };
}

/** Near-boss death: stage within 1 of boss → win-more soft buff next run */
export function nearBossStage(stage: number, bossEvery = 5): boolean {
  if (stage <= 0) return false;
  const mod = stage % bossEvery;
  return mod === bossEvery - 1 || mod === 0; // stage 4,5,9,10…
}

export function winMoreNextRun(meta: MetaSave): MetaSave {
  return {
    ...meta,
    winMoreCharges: Math.min(3, (meta.winMoreCharges ?? 0) + 1),
    lastActiveDay: todayKey(),
  };
}

export function consumeWinMore(meta: MetaSave): {
  meta: MetaSave;
  active: boolean;
  playerDmgMul: number;
  enemyHpMul: number;
} {
  const charges = meta.winMoreCharges ?? 0;
  if (charges <= 0) {
    return { meta, active: false, playerDmgMul: 1, enemyHpMul: 1 };
  }
  return {
    meta: { ...meta, winMoreCharges: charges - 1 },
    active: true,
    playerDmgMul: 1.15,
    enemyHpMul: 0.9,
  };
}

/** P2: chapter stars 0–3 from best stage in chapter block of 5 */
export function chapterStars(bestStage: number, chapter: number): number {
  // chapter 1 = stages 1–5, etc.
  const clearTarget = chapter * 5;
  if (bestStage >= clearTarget) return 3;
  if (bestStage >= clearTarget - 1) return 2;
  if (bestStage >= clearTarget - 3) return 1;
  return 0;
}

export function allChapterStars(bestStage: number, maxChapter = 6): number[] {
  return Array.from({ length: maxChapter }, (_, i) => chapterStars(bestStage, i + 1));
}

/** Daily seed for dungeon mode */
export function dailyDungeonSeed(): number {
  const d = new Date();
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}

export function dailyDungeonLabel(): string {
  const seed = dailyDungeonSeed();
  const names = ["EMBER", "FROST", "STATIC", "VOID", "MEADOW", "DUNE"];
  return names[seed % names.length]! + " DAILY";
}

/** Share card text */
export function buildShareCard(opts: {
  stage: number;
  kills: number;
  grade?: string;
  killer?: string;
  mode?: string;
}): string {
  const mode = opts.mode || "RUN";
  if (opts.killer) {
    return `MNEMORA · ${mode}\nDown at stage ${opts.stage} · ${opts.kills} kills\nKilled by: ${opts.killer}\nCan you beat my run?`;
  }
  return `MNEMORA · ${mode}\nStage ${opts.stage} · ${opts.kills} kills${opts.grade ? ` · Grade ${opts.grade}` : ""}\nAuto-shoot roguelite — try it!`;
}

export async function shareOrCopy(text: string): Promise<"shared" | "copied" | "failed"> {
  try {
    if (typeof navigator !== "undefined" && navigator.share) {
      await navigator.share({ title: "MNEMORA", text });
      return "shared";
    }
  } catch {
    /* fall through */
  }
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return "copied";
    }
  } catch {
    /* */
  }
  return "failed";
}

export function touchLastActive(meta: MetaSave): MetaSave {
  return { ...meta, lastActiveDay: todayKey() };
}


/** Soft session goal copy for end-of-run / home (D1 sticky) */
export function sessionReturnGoal(meta: MetaSave): string {
  const best = meta.bestStage || 0;
  if (best < 3) return "Goal: clear Stage 3 today · unlock stronger guns";
  if (best < 5) return "Goal: reach first boss (Stage 5) · big chest";
  if ((meta.dailyStreak || 0) < 3) return "Goal: 3-day streak · Day-3 chest waiting";
  if ((meta.dailyStreak || 0) < 7) return `Goal: Day-7 mega · ${7 - (meta.dailyStreak || 0)} days left`;
  return "Goal: push a new best stage · mastery XP on your gun";
}
