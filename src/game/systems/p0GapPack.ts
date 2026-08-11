/**
 * Feature-gap P0 pack · v3.46.3
 * #12 dailies claim UX · #13 BP30 · #14 liveops90 · #26 Echo FTUE · #29 FTUE speed
 */
import {
  getDailyChallenges,
  loadChallengeProgress,
  claimChallengeReward,
  getSeasonInfo,
  getWeeklyModifier,
} from "../../lib/monetization/liveops";
import { BP_MAX_TIER, BP_SEASON_NAME, bpTierFromXp, bpNextXp } from "./battlePass";
import { track } from "../../lib/analytics";

export const P0_GAP = {
  version: "3.46.3",
  items: [12, 13, 14, 18, 25, 26, 29] as const,
  label: "feature-gap-p0",
} as const;

/* ─── #12 Daily strip model ─── */

export function dailyStripModel(bankCoins: number) {
  const dailies = getDailyChallenges();
  const prog = loadChallengeProgress();
  const rows = dailies.map((ch) => {
    const v = prog.values[ch.id] ?? 0;
    const done = v >= ch.target;
    const claimed = !!prog.claimed[ch.id];
    return {
      ...ch,
      value: Math.min(v, ch.target),
      pct: Math.min(100, Math.round((v / Math.max(1, ch.target)) * 100)),
      done,
      claimed,
      claimable: done && !claimed,
    };
  });
  const claimable = rows.filter((r) => r.claimable);
  const doneN = rows.filter((r) => r.done).length;
  return {
    rows,
    doneN,
    total: rows.length,
    claimableN: claimable.length,
    bankCoins,
    headline: claimable.length
      ? `CLAIM ${claimable.length} REWARD${claimable.length > 1 ? "S" : ""}`
      : `DAILY ${doneN}/${rows.length}`,
  };
}

export function claimOneDaily(challengeId: string, bankCoins: number) {
  const r = claimChallengeReward(challengeId, bankCoins);
  if (r.ok) {
    track("p0_daily_claim", { id: challengeId, reward: r.reward });
    track("p0_daily_engagement", { id: challengeId });
  }
  return r;
}

export function claimAllDailies(bankCoins: number) {
  const model = dailyStripModel(bankCoins);
  let coins = bankCoins;
  let total = 0;
  let n = 0;
  for (const row of model.rows) {
    if (!row.claimable) continue;
    const r = claimChallengeReward(row.id, coins);
    if (r.ok) {
      coins = r.bankCoins;
      total += r.reward;
      n++;
    }
  }
  if (n > 0) track("p0_daily_claim_all", { n, total });
  return { ok: n > 0, n, reward: total, total, bankCoins: coins };
}

/* ─── #14 Liveops 90-day calendar ─── */

export type LiveopsDayPlan = {
  day: number; // 1..90
  kind: "crisis" | "fashion" | "boss" | "return" | "standard";
  title: string;
  rewardHint: string;
};

const KINDS: LiveopsDayPlan["kind"][] = [
  "standard",
  "fashion",
  "standard",
  "crisis",
  "standard",
  "boss",
  "return",
];

export function liveops90Calendar(now = new Date()): {
  season: ReturnType<typeof getSeasonInfo>;
  week: ReturnType<typeof getWeeklyModifier>;
  todayIndex: number;
  days: LiveopsDayPlan[];
  today: LiveopsDayPlan;
} {
  const season = getSeasonInfo(now);
  const week = getWeeklyModifier(now);
  const start = Date.UTC(2026, 0, 1);
  const dayIndex = Math.floor((now.getTime() - start) / 86400000) % 90;
  const days: LiveopsDayPlan[] = [];
  for (let i = 0; i < 90; i++) {
    const kind = KINDS[i % KINDS.length]!;
    const titles: Record<LiveopsDayPlan["kind"], string> = {
      standard: "Ops Day",
      fashion: "Fashion Spotlight",
      crisis: "Crisis Rule",
      boss: "Boss Day",
      return: "Return Hook",
    };
    const rewards: Record<LiveopsDayPlan["kind"], string> = {
      standard: "+soft coins",
      fashion: "skin spotlight",
      crisis: "coin mul 1.15",
      boss: "boss chest boost",
      return: "login ladder",
    };
    days.push({
      day: i + 1,
      kind,
      title: titles[kind],
      rewardHint: rewards[kind],
    });
  }
  const today = days[dayIndex]!;
  return { season, week, todayIndex: dayIndex, days, today };
}

export function liveopsTodayChip() {
  const cal = liveops90Calendar();
  return {
    label: `${cal.today.title} · D${cal.today.day}/90`,
    sub: `${cal.season.theme} · ${cal.week.label}`,
    kind: cal.today.kind,
    color:
      cal.today.kind === "crisis"
        ? "#f97316"
        : cal.today.kind === "fashion"
          ? "#f9a8d4"
          : cal.today.kind === "boss"
            ? "#f87171"
            : cal.today.kind === "return"
              ? "#34d399"
              : "#67e8f9",
  };
}

/* ─── #13 BP strip ─── */

export function bpHomeStrip(bpXp: number) {
  const tier = bpTierFromXp(bpXp);
  const next = bpNextXp(bpXp);
  return {
    tier,
    max: BP_MAX_TIER,
    season: BP_SEASON_NAME,
    pct: next.pct,
    label: `BP T${tier}/${BP_MAX_TIER}`,
    cta: tier < BP_MAX_TIER ? "OPEN PASS" : "MAXED",
  };
}

/* ─── #26 Echo FTUE / mastery copy ─── */

export const ECHO_FTUE = {
  title: "ECHO DASH",
  body: "Dash (space / button) leaves a ghost that shoots your last aim. Mastery levels deepen the echo.",
  hud: "ECHO",
  masteryLine: (lv: number) => `Echo mastery Lv.${Math.max(1, lv)}`,
} as const;

export function echoMasteryHud(masteryLv: number, active: boolean, dashCount: number) {
  return {
    label: active ? "ECHO LIVE" : "ECHO",
    sub: ECHO_FTUE.masteryLine(masteryLv),
    tip: dashCount < 1 ? "Dash once to learn Echo" : dashCount < 5 ? `${5 - dashCount} dashes → Echo scar` : "Echo scar ready",
    pulse: active,
  };
}

/* ─── #29 FTUE speed copy ─── */

export const FTUE_P0_FAST = {
  homeSteps: ["welcome", "play"] as const,
  runSteps: ["move", "fight", "echo", "done"] as const,
  firstKillTargetSec: 45,
  copy: {
    move: "Drag · auto-shoot fires for you",
    fight: "Clear the room — first kill goal",
    echo: "DASH · leave an Echo ghost",
    done: "You're live · push Stage 5 boss",
  },
} as const;

export function p0GapDevPanel(): string {
  const d = dailyStripModel(0);
  const l = liveopsTodayChip();
  const b = bpHomeStrip(0);
  return [
    `P0 GAP ${P0_GAP.version}`,
    `dailies ${d.doneN}/${d.total} claimable ${d.claimableN}`,
    `liveops ${l.label}`,
    `bp ${b.label}`,
    `echo FTUE ready · FTUE first-kill <${FTUE_P0_FAST.firstKillTargetSec}s`,
  ].join("\n");
}
