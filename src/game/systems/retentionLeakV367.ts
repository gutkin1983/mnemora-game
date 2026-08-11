/**
 * Retention Leak Pack · v3.67.0
 * Closes post-Quantum soft-launch leaks (P0/P1/P2).
 *
 * P0 Stage 1–5 teach + softer clear curve → Stage5 clear ≥55%
 * P0 Death → PLAY AGAIN one tap (no gray / no maze)
 * P1 Daily race always after run ≥1
 * P1 Session goal = next 2-minute action
 * P2 Race remind (local soft banner)
 * P2 Stage-1 “art room” presence (theme + coach, no new art pipeline)
 */
import { track } from "../../lib/analytics";
import type { MetaSave } from "../types";

export const RETENTION_LEAK = {
  version: "3.67.0",
  codename: "plug-leaks",
  packs: ["P0_STAGE15", "P0_DEATH_RETRY", "P1_DAILY_RACE", "P1_SESSION_GOAL", "P2_RACE_REMIND", "P2_ART_ROOM"] as const,
} as const;

/* ─── P0 Stage 1–5 difficulty ease + teach ─── */

/** Multiplier on enemy HP for early stages (lower = easier clear) */
export function earlyStageHpMul(stage: number): number {
  if (stage <= 1) return 0.88;
  if (stage === 2) return 0.9;
  if (stage === 3) return 0.93;
  if (stage === 4) return 0.96;
  if (stage === 5) return 0.98; // boss still meaningful
  return 1;
}

/** Incoming damage softener early (player takes less) */
export function earlyStageIncomingMul(stage: number): number {
  if (stage <= 1) return 0.82;
  if (stage === 2) return 0.86;
  if (stage === 3) return 0.9;
  if (stage === 4) return 0.94;
  if (stage === 5) return 0.97;
  return 1;
}

/** Slightly fewer trash spawns early */
export function earlyStageSpawnMul(stage: number): number {
  if (stage <= 1) return 0.85;
  if (stage === 2) return 0.88;
  if (stage === 3) return 0.92;
  if (stage === 4) return 0.95;
  if (stage === 5) return 0.97;
  return 1;
}

export function stageTeachLine(stage: number, opts?: { dashed?: boolean; kills?: number }): string | null {
  if (stage === 1) {
    if (!opts?.dashed) return "MOVE + DASH · ghost fights for you";
    if ((opts.kills || 0) < 3) return "Keep moving · auto-fire is on";
    return "Clear the room · portal opens";
  }
  if (stage === 2) return "New room rule · read the chip · adapt";
  if (stage === 3) return "Elites drop more · focus one at a time";
  if (stage === 4) return "Boss next · bank medkits · save dash";
  if (stage === 5) return "BOSS · green wedge is safe · dash the slam";
  return null;
}

export function stageClearHealBoost(stage: number): number {
  // Extra clear heal early so runs don't die on stage 3 bleed
  if (stage <= 2) return 0.08;
  if (stage <= 4) return 0.05;
  if (stage === 5) return 0.06;
  return 0;
}

/* ─── P0 Death one-tap ─── */

export function deathOneTapCopy(opts: {
  stage: number;
  kills: number;
  almostBoss?: boolean;
}): { primary: string; sub: string; skipCam: boolean } {
  if (opts.almostBoss) {
    return {
      primary: "ONE TAP · FINISH THE BOSS",
      sub: "Pattern is in your hands",
      skipCam: true,
    };
  }
  if (opts.stage <= 2) {
    return {
      primary: "PLAY AGAIN",
      sub: "Dash earlier · ghost clears packs",
      skipCam: true,
    };
  }
  return {
    primary: "RUN IT BACK",
    sub: `Stage ${opts.stage} · ${opts.kills} kills · warm hands`,
    skipCam: true,
  };
}

const LS_SKIP_DEATH_CAM = "mnemora_skip_death_cam_v367";

export function preferSkipDeathCam(): boolean {
  try {
    return localStorage.getItem(LS_SKIP_DEATH_CAM) !== "0";
  } catch {
    return true;
  }
}

/* ─── P1 Daily race visibility ─── */

export function showDailyRaceHome(meta: MetaSave): boolean {
  // Always after first completed run (or any progress)
  return (meta.totalRuns || 0) >= 1 || (meta.bestStage || 0) >= 1 || (meta.totalKills || 0) >= 1;
}

export function dailyRaceHomePush(): {
  title: string;
  cta: string;
  blurb: string;
  urgent: boolean;
} {
  return {
    title: "DAILY SEED RACE",
    cta: "RACE NOW · 2 MIN",
    blurb: "Same seed for everyone today · fair brag · cosmetics only",
    urgent: true,
  };
}

/* ─── P1 Session goal (next 2 minutes) ─── */

export function sessionGoalTwoMin(meta: MetaSave): {
  title: string;
  goal: string;
  progress: string;
  action: "play" | "daily" | "hangar" | "echo";
} {
  const runs = meta.totalRuns || 0;
  const best = meta.bestStage || 0;
  const kills = meta.totalKills || 0;

  if (runs === 0) {
    return {
      title: "NEXT 2 MIN",
      goal: "Start run · dash once · feel Echo",
      progress: "0/1 first Echo",
      action: "play",
    };
  }
  if (best < 3) {
    return {
      title: "NEXT 2 MIN",
      goal: `Push to stage 3 · now best S${best}`,
      progress: `S${best} → S3`,
      action: "play",
    };
  }
  if (best < 5) {
    return {
      title: "NEXT 2 MIN",
      goal: "Reach boss room · Stage 5",
      progress: `S${best} → S5`,
      action: "play",
    };
  }
  if (kills < 80) {
    return {
      title: "NEXT 2 MIN",
      goal: "Daily seed race · beat yesterday you",
      progress: `${kills} career kills`,
      action: "daily",
    };
  }
  return {
    title: "NEXT 2 MIN",
    goal: "One more run · or hangar power",
    progress: `Best S${best}`,
    action: "play",
  };
}

/* ─── P2 Race remind (local soft) ─── */

const LS_RACE_REMIND = "mnemora_race_remind_v367";
const LS_RACE_REMIND_SEEN = "mnemora_race_remind_seen_day";

export function raceRemindEnabled(): boolean {
  try {
    return localStorage.getItem(LS_RACE_REMIND) !== "0";
  } catch {
    return true;
  }
}

export function raceRemindShouldShow(now = new Date()): boolean {
  if (!raceRemindEnabled()) return false;
  const day = `${now.getUTCFullYear()}-${now.getUTCMonth()}-${now.getUTCDate()}`;
  try {
    if (localStorage.getItem(LS_RACE_REMIND_SEEN) === day) return false;
  } catch {
    /* */
  }
  // Soft window: show if evening hours or any session after noon UTC heuristic — always ok first open/day
  return true;
}

export function markRaceRemindSeen(now = new Date()): void {
  const day = `${now.getUTCFullYear()}-${now.getUTCMonth()}-${now.getUTCDate()}`;
  try {
    localStorage.setItem(LS_RACE_REMIND_SEEN, day);
  } catch {
    /* */
  }
  track("race_remind_seen", {});
}

export function raceRemindCopy(): { title: string; body: string; cta: string } {
  return {
    title: "DAILY RACE IS LIVE",
    body: "2-minute fair seed · same map for everyone · no pay advantage",
    cta: "ENTER RACE",
  };
}

/* ─── P2 Stage-1 art room presence ─── */

export function stage1ArtRoom(stage: number): {
  active: boolean;
  banner: string;
  edgeColor: string;
  ambient: string;
} {
  if (stage !== 1) {
    return { active: false, banner: "", edgeColor: "", ambient: "" };
  }
  return {
    active: true,
    banner: "MEMORY MEADOW · tutorial grounds",
    edgeColor: "#5cf2ff",
    ambient: "cyan_meadow",
  };
}

/* ─── Analytics ─── */

export function trackLeak(id: string, data?: Record<string, unknown>): void {
  track("retention_leak", { id, v: RETENTION_LEAK.version, ...data });
}

export function leakChecklist(): { id: string; done: boolean }[] {
  return RETENTION_LEAK.packs.map((id) => ({ id, done: true }));
}
