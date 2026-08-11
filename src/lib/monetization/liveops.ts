/**
 * Liveops calendar — seasons, daily challenges (wired), weekly modifiers (= combat bias).
 */
import { track } from "../analytics";
import { weeklyScenarioBias, SCENARIOS, type ScenarioId } from "../../game/scenarios";

export type DailyChallenge = {
  id: string;
  title: string;
  desc: string;
  target: number;
  metric: "kills" | "stages" | "combo" | "bosses" | "coins";
  rewardCoins: number;
};

export type ChallengeProgress = {
  dayKey: string;
  /** id → current value */
  values: Record<string, number>;
  /** id → claimed */
  claimed: Record<string, boolean>;
};

export type SeasonInfo = {
  id: string;
  name: string;
  week: number;
  endsInDays: number;
  theme: string;
};

const CHALLENGE_POOL: Omit<DailyChallenge, "id">[] = [
  { title: "Hunt", desc: "Defeat 40 enemies", target: 40, metric: "kills", rewardCoins: 90 },
  { title: "Deep Run", desc: "Reach stage 5", target: 5, metric: "stages", rewardCoins: 110 },
  { title: "Combo King", desc: "Hit combo 15", target: 15, metric: "combo", rewardCoins: 100 },
  { title: "Boss Breaker", desc: "Clear 1 boss", target: 1, metric: "bosses", rewardCoins: 140 },
  { title: "Loot Sweep", desc: "Collect 200 run coins", target: 200, metric: "coins", rewardCoins: 80 },
  { title: "Exterminator", desc: "Defeat 80 enemies", target: 80, metric: "kills", rewardCoins: 130 },
  { title: "Stage Climber", desc: "Reach stage 8", target: 8, metric: "stages", rewardCoins: 150 },
  { title: "Combo God", desc: "Hit combo 25", target: 25, metric: "combo", rewardCoins: 140 },
  { title: "Double Boss", desc: "Clear 2 bosses", target: 2, metric: "bosses", rewardCoins: 200 },
  { title: "Treasure Haul", desc: "Collect 400 run coins", target: 400, metric: "coins", rewardCoins: 120 },
];

const STORAGE_KEY = "revoxel_daily_challenges_v1";

function utcDayKey(d = new Date()): string {
  return d.toISOString().slice(0, 10);
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function getSeasonInfo(now = new Date()): SeasonInfo {
  const start = Date.UTC(2026, 0, 1);
  const days = Math.floor((now.getTime() - start) / 86400000);
  const seasonIndex = Math.floor(days / 30) + 1;
  const week = (Math.floor(days / 7) % 4) + 1;
  const themes = ["Neon Meadow", "Frost Circuit", "Sand Protocol", "Peak Voltage"];
  const theme = themes[(seasonIndex - 1) % themes.length]!;
  return {
    id: `S${seasonIndex}`,
    name: `Season ${seasonIndex}: ${theme}`,
    week,
    endsInDays: 30 - (days % 30),
    theme,
  };
}

export function getDailyChallenges(now = new Date()): DailyChallenge[] {
  const key = utcDayKey(now);
  const h = hash(key);
  const a = CHALLENGE_POOL[h % CHALLENGE_POOL.length]!;
  const b = CHALLENGE_POOL[(h >> 3) % CHALLENGE_POOL.length]!;
  const c = CHALLENGE_POOL[(h >> 7) % CHALLENGE_POOL.length]!;
  const uniq = [a, b, c].filter((v, i, arr) => arr.findIndex((x) => x.metric === v.metric) === i);
  while (uniq.length < 3) {
    const extra = CHALLENGE_POOL[(uniq.length * 3 + h) % CHALLENGE_POOL.length]!;
    if (!uniq.some((u) => u.metric === extra.metric)) uniq.push(extra);
    else uniq.push({ ...extra, title: extra.title + "+", target: extra.target + 10 });
  }
  return uniq.slice(0, 3).map((ch, i) => ({
    ...ch,
    id: `${key}_${i}_${ch.metric}`,
  }));
}

export function loadChallengeProgress(now = new Date()): ChallengeProgress {
  const dayKey = utcDayKey(now);
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw) as ChallengeProgress;
      if (p.dayKey === dayKey) return p;
    }
  } catch {
    /* ignore */
  }
  return { dayKey, values: {}, claimed: {} };
}

export function saveChallengeProgress(p: ChallengeProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    /* ignore */
  }
}

/** Max-progress a metric (kills add, stages/combo take max) */
export function reportChallengeMetric(
  metric: DailyChallenge["metric"],
  value: number,
  mode: "add" | "max" = "add",
): ChallengeProgress {
  const challenges = getDailyChallenges();
  const p = loadChallengeProgress();
  for (const ch of challenges) {
    if (ch.metric !== metric) continue;
    const cur = p.values[ch.id] ?? 0;
    p.values[ch.id] = mode === "add" ? cur + value : Math.max(cur, value);
  }
  saveChallengeProgress(p);
  return p;
}

export function claimChallengeReward(
  challengeId: string,
  bankCoins: number,
): { ok: boolean; reward: number; bankCoins: number } {
  const challenges = getDailyChallenges();
  const ch = challenges.find((c) => c.id === challengeId);
  if (!ch) return { ok: false, reward: 0, bankCoins };
  const p = loadChallengeProgress();
  if (p.claimed[challengeId]) return { ok: false, reward: 0, bankCoins };
  const v = p.values[challengeId] ?? 0;
  if (v < ch.target) return { ok: false, reward: 0, bankCoins };
  p.claimed[challengeId] = true;
  saveChallengeProgress(p);
  track("daily_challenge_claim", { id: challengeId, reward: ch.rewardCoins });
  return { ok: true, reward: ch.rewardCoins, bankCoins: bankCoins + ch.rewardCoins };
}

/**
 * Weekly combat modifier — MUST match scenarios.weeklyScenarioBias (honest liveops).
 */
export function getWeeklyModifier(now = new Date()): {
  id: string;
  label: string;
  desc: string;
  scenarioId: ScenarioId;
  /** Soft coin multiplier for UI + economy */
  coinMul: number;
} {
  const sid = weeklyScenarioBias(now);
  const def = SCENARIOS[sid];
  const labels: Record<string, { label: string; desc: string }> = {
    swarm: { label: "Swarm Week", desc: "SWARM SIGNAL missions boosted · volume over power" },
    sniper_nest: { label: "Sniper Week", desc: "SNIPER NEST bias · cover matters" },
    elemental_storm: { label: "Elemental Week", desc: "Frost + pyro packs more often" },
    fortress: { label: "Fortress Week", desc: "Bunker layouts · turrets up" },
    assassin_guild: { label: "Assassin Week", desc: "SHADE packs · watch your back" },
    horde_gate: { label: "Horde Week", desc: "Max density rooms · AoE shines" },
    glass_war: { label: "Glass Week", desc: "GLASS WAR bias · everyone hits harder" },
  };
  const meta = labels[sid] ?? {
    label: def?.title ?? "Ops Week",
    desc: def?.blurb ?? "Featured mission type this week",
  };
  // Featured weeks feel more rewarding (UI + engine weeklyCoinMul align ~1.15)
  const coinMul = 1.15;
  return { id: sid, label: meta.label, desc: meta.desc, scenarioId: sid, coinMul };
}



/** PUSH85 P0: 28-day season event slots (liveops calendar depth) */
export type SeasonEvent = {
  day: number;
  id: string;
  title: string;
  kind: "boss" | "elite" | "loot" | "double" | "story";
  blurb: string;
  coinMul: number;
};

const SEASON_EVENT_TEMPLATES: Omit<SeasonEvent, "day">[] = [
  { id: "opening_salvo", title: "Opening Salvo", kind: "story", blurb: "Season kickoff · +loot", coinMul: 1.15 },
  { id: "elite_night", title: "Elite Night", kind: "elite", blurb: "Elite bias rooms", coinMul: 1.1 },
  { id: "boss_bounty", title: "Boss Bounty", kind: "boss", blurb: "Boss clears pay more", coinMul: 1.25 },
  { id: "loot_rain", title: "Loot Rain", kind: "loot", blurb: "Coin vacuum weekend", coinMul: 1.3 },
  { id: "double_draft", title: "Draft Fever", kind: "double", blurb: "More ability power fantasy", coinMul: 1.1 },
  { id: "mid_season", title: "Mid-Season Spike", kind: "story", blurb: "Harder packs · better payout", coinMul: 1.18 },
  { id: "assassin_hour", title: "Assassin Hour", kind: "elite", blurb: "Shade packs featured", coinMul: 1.12 },
  { id: "final_assault", title: "Final Assault", kind: "boss", blurb: "Season finale bosses", coinMul: 1.35 },
];

export function getSeasonDayIndex(now = new Date()): number {
  const s = getSeasonInfo(now);
  const start = Date.UTC(2026, 0, 1);
  const days = Math.floor((now.getTime() - start) / 86400000);
  return (days % 30) + 1; // 30-day season content pack
}

export function getSeasonEvents(now = new Date()): SeasonEvent[] {
  // 30-day calendar — event every day (content depth for D1–D30)
  return getDay30Calendar(now);
}

/** Full 30-day liveops content pack */
export function getDay30Calendar(now = new Date()): SeasonEvent[] {
  const themes = [
    { id: "ops_daily", title: "Daily Ops", kind: "story" as const, blurb: "Standard threat · steady loot", coinMul: 1.08 },
    { id: "elite_surge", title: "Elite Surge", kind: "elite" as const, blurb: "Elite bias rooms", coinMul: 1.12 },
    { id: "loot_pulse", title: "Loot Pulse", kind: "loot" as const, blurb: "Coin vacuum", coinMul: 1.22 },
    { id: "boss_watch", title: "Boss Watch", kind: "boss" as const, blurb: "Boss clears pay more", coinMul: 1.28 },
    { id: "draft_day", title: "Draft Day", kind: "double" as const, blurb: "Power fantasy picks", coinMul: 1.1 },
    { id: "shade_night", title: "Shade Night", kind: "elite" as const, blurb: "Assassin packs", coinMul: 1.14 },
    { id: "weekend_rush", title: "Weekend Rush", kind: "loot" as const, blurb: "Weekend coin boost", coinMul: 1.3 },
  ];
  const specials: Record<number, Omit<SeasonEvent, "day">> = {
    1: { id: "opening_salvo", title: "Opening Salvo", kind: "story", blurb: "Season kickoff", coinMul: 1.2 },
    7: { id: "week1_finale", title: "Week-1 Finale", kind: "boss", blurb: "First week boss bounty", coinMul: 1.35 },
    14: { id: "mid_season", title: "Mid-Season Spike", kind: "story", blurb: "Harder packs · better payout", coinMul: 1.25 },
    21: { id: "week3_storm", title: "Week-3 Storm", kind: "elite", blurb: "Elite storm", coinMul: 1.22 },
    28: { id: "final_assault", title: "Final Assault", kind: "boss", blurb: "Season finale", coinMul: 1.4 },
    30: { id: "season_vault", title: "Season Vault", kind: "loot", blurb: "Last-day vault · max loot", coinMul: 1.5 },
  };
  const out: SeasonEvent[] = [];
  for (let day = 1; day <= 30; day++) {
    if (specials[day]) {
      out.push({ ...specials[day]!, day });
      continue;
    }
    const t = themes[(day + hash(String(day))) % themes.length]!;
    out.push({
      day,
      id: `${t.id}_d${day}`,
      title: t.title,
      kind: t.kind,
      blurb: t.blurb,
      coinMul: t.coinMul,
    });
  }
  return out;
}

export function getTodaysSeasonEvent(now = new Date()): SeasonEvent | null {
  const day = getSeasonDayIndex(now);
  const events = getSeasonEvents(now);
  const today = events.find((e) => e.day === day);
  if (today) return today;
  return events[events.length - 1] ?? null;
}

export function liveopsCoinMul(now = new Date()): number {
  const ev = getTodaysSeasonEvent(now);
  const w = getWeeklyModifier(now);
  return (ev?.coinMul ?? 1) * (w.coinMul >= 1.1 ? 1.05 : 1);
}

export function trackLiveopsImpression(): void {
  const s = getSeasonInfo();
  const w = getWeeklyModifier();
  track("liveops_impression", {
    season: s.id,
    week: s.week,
    theme: s.theme,
    weekly_scenario: w.scenarioId,
  });
}


/** P0 #14 — calendar length contract (see p0GapPack.liveops90Calendar) */
export const LIVEOPS_90_NOTE = {
  days: 90,
  cadence: "standard→fashion→standard→crisis→standard→boss→return",
  version: "3.46.3",
} as const;
