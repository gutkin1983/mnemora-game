/**
 * Future Success Features · MNEMORA v3.65.0
 * Expert top roadmap — no power P2W, no full multiplayer, no crypto.
 *
 * 1 Echo onboarding room
 * 2 Weapon evolution (play-earned)
 * 3 Season boss + cosmetic reward
 * 4 Daily seed race / light LB
 * 5 Chapter mutators (readable)
 * 6 Elite icon language
 * 7 Clip export helper
 * 8 Async ghost race (local ghost)
 * 9 Cosmetics BP season hook
 * 10 Art slice registry (enemies/bosses paths)
 */
import { track } from "../../lib/analytics";
import type { MetaSave } from "../types";

export const FUTURE_SUCCESS = {
  version: "3.65.0",
  codename: "future-success",
  features: [
    "ECHO_ONBOARD",
    "WEAPON_EVO",
    "SEASON_BOSS",
    "DAILY_RACE",
    "CHAPTER_MUTATOR",
    "ELITE_ICONS",
    "CLIP_EXPORT",
    "GHOST_RACE",
    "COSMETIC_BP",
    "ART_SLICE_REG",
  ] as const,
} as const;

/* ─── 1 Echo onboarding room ─── */

const LS_ECHO_ONBOARD = "mnemora_echo_onboard_v365";

export function needsEchoOnboard(): boolean {
  try {
    return localStorage.getItem(LS_ECHO_ONBOARD) !== "done";
  } catch {
    return true;
  }
}

export function markEchoOnboardDone(): void {
  try {
    localStorage.setItem(LS_ECHO_ONBOARD, "done");
  } catch {
    /* */
  }
  track("echo_onboard_done", {});
}

export type EchoOnboardStep = {
  n: number;
  title: string;
  body: string;
  cta: string;
};

export function echoOnboardSteps(): EchoOnboardStep[] {
  return [
    {
      n: 1,
      title: "ECHO ROOM",
      body: "This is not a normal stage. You learn one rule: dash leaves a ghost.",
      cta: "NEXT",
    },
    {
      n: 2,
      title: "DASH = MEMORY",
      body: "When you dash, a ghost stays and keeps firing your weapon for a moment.",
      cta: "NEXT",
    },
    {
      n: 3,
      title: "CLUTCH CLEAR",
      body: "Dash through a pack — ghost shots finish what you started. Looks never buy this.",
      cta: "ENTER TRAINING",
    },
  ];
}

export function echoOnboardTrainingHint(): string {
  return "TRAINING · Dash through the dummies — watch the ghost fire";
}

/* ─── 2 Weapon evolution (play-earned) ─── */

export type WeaponEvoNode = {
  id: string;
  weapon: string;
  name: string;
  requiresKills: number;
  requiresRuns: number;
  trail: string;
  core: string;
  blurb: string;
  /** cosmetic + feel only — no raw damage % */
  kickMul: number;
  spark: boolean;
};

export const WEAPON_EVO: WeaponEvoNode[] = [
  {
    id: "pistol_v1",
    weapon: "pistol",
    name: "Pistol · Primer",
    requiresKills: 0,
    requiresRuns: 0,
    trail: "#94a3b8",
    core: "#e2e8f0",
    blurb: "Starter rounds",
    kickMul: 1,
    spark: false,
  },
  {
    id: "pistol_v2",
    weapon: "pistol",
    name: "Pistol · Echo Cap",
    requiresKills: 40,
    requiresRuns: 2,
    trail: "#67e8f9",
    core: "#a5f3fc",
    blurb: "Cyan tip · play-earned",
    kickMul: 1.05,
    spark: true,
  },
  {
    id: "rifle_v1",
    weapon: "rifle",
    name: "Rifle · Core",
    requiresKills: 0,
    requiresRuns: 0,
    trail: "#22d3ee",
    core: "#67e8f9",
    blurb: "Straight tracers",
    kickMul: 1,
    spark: false,
  },
  {
    id: "rifle_v2",
    weapon: "rifle",
    name: "Rifle · Memory Bore",
    requiresKills: 80,
    requiresRuns: 4,
    trail: "#2dd4bf",
    core: "#5eead4",
    blurb: "Longer trail · mastery look",
    kickMul: 1.08,
    spark: true,
  },
  {
    id: "shotgun_v1",
    weapon: "shotgun",
    name: "Shotgun · Scatter",
    requiresKills: 0,
    requiresRuns: 0,
    trail: "#fb923c",
    core: "#fdba74",
    blurb: "Wide cone",
    kickMul: 1,
    spark: false,
  },
  {
    id: "shotgun_v2",
    weapon: "shotgun",
    name: "Shotgun · Ember",
    requiresKills: 60,
    requiresRuns: 3,
    trail: "#f97316",
    core: "#fdba74",
    blurb: "Ember sparks · play-earned",
    kickMul: 1.1,
    spark: true,
  },
  {
    id: "sniper_v1",
    weapon: "sniper",
    name: "Sniper · Pin",
    requiresKills: 0,
    requiresRuns: 0,
    trail: "#c084fc",
    core: "#e9d5ff",
    blurb: "Thin rail",
    kickMul: 1,
    spark: false,
  },
  {
    id: "sniper_v2",
    weapon: "sniper",
    name: "Sniper · Silence",
    requiresKills: 50,
    requiresRuns: 3,
    trail: "#a78bfa",
    core: "#ddd6fe",
    blurb: "Violet rail · clutch look",
    kickMul: 1.12,
    spark: true,
  },
];

export function weaponEvoProgress(meta: MetaSave): {
  kills: number;
  runs: number;
  unlocked: string[];
  next: WeaponEvoNode | null;
} {
  const kills = meta.totalKills || 0;
  const runs = meta.totalRuns || 0;
  const unlocked = WEAPON_EVO.filter((n) => kills >= n.requiresKills && runs >= n.requiresRuns).map((n) => n.id);
  const next = WEAPON_EVO.find((n) => !unlocked.includes(n.id)) || null;
  return { kills, runs, unlocked, next };
}

export function bestWeaponEvo(weaponKey: string, meta: MetaSave): WeaponEvoNode {
  const k = (weaponKey || "pistol").toLowerCase();
  const { unlocked } = weaponEvoProgress(meta);
  const nodes = WEAPON_EVO.filter((n) => k.includes(n.weapon) && unlocked.includes(n.id));
  return nodes[nodes.length - 1] || WEAPON_EVO.find((n) => n.weapon === "pistol")!;
}

export function weaponEvoHudLine(meta: MetaSave): string {
  const p = weaponEvoProgress(meta);
  if (!p.next) return `EVO MAX · ${p.unlocked.length} forms`;
  return `EVO · ${p.next.name} @ ${p.next.requiresKills} kills`;
}

/* ─── 3 Season boss + cosmetic ─── */

export type SeasonBoss = {
  id: string;
  name: string;
  week: number;
  blurb: string;
  cosmeticReward: string;
  accent: string;
};

export function currentSeasonBoss(now = Date.now()): SeasonBoss {
  const week = Math.floor(now / (7 * 86400000)) % 4;
  const bosses: SeasonBoss[] = [
    {
      id: "season_thorn_king",
      name: "Thorn King",
      week,
      blurb: "Season boss · edge thorns + slam",
      cosmeticReward: "Crown of Thorns (looks only)",
      accent: "#86efac",
    },
    {
      id: "season_ember_duke",
      name: "Ember Duke",
      week,
      blurb: "Season boss · heat cones",
      cosmeticReward: "Ember Mantle (looks only)",
      accent: "#fb923c",
    },
    {
      id: "season_frost_matron",
      name: "Frost Matron",
      week,
      blurb: "Season boss · freeze rings",
      cosmeticReward: "Rime Visor (looks only)",
      accent: "#7dd3fc",
    },
    {
      id: "season_void_warden",
      name: "Void Warden",
      week,
      blurb: "Season boss · echo null zones",
      cosmeticReward: "Void Trim (looks only)",
      accent: "#c084fc",
    },
  ];
  return bosses[week]!;
}

const LS_SEASON = "mnemora_season_claim_v365";

export function seasonBossState(): {
  boss: SeasonBoss;
  claimed: boolean;
  canClaim: boolean;
} {
  const boss = currentSeasonBoss();
  let claimed = false;
  try {
    claimed = localStorage.getItem(LS_SEASON) === boss.id;
  } catch {
    /* */
  }
  let best = 0;
  try {
    best = Number(localStorage.getItem("mnemora_season_boss_best") || "0");
  } catch {
    /* */
  }
  return { boss, claimed, canClaim: !claimed && best >= 1 };
}

export function markSeasonBossWin(): void {
  try {
    const n = Number(localStorage.getItem("mnemora_season_boss_best") || "0") + 1;
    localStorage.setItem("mnemora_season_boss_best", String(n));
  } catch {
    /* */
  }
  track("season_boss_win", {});
}

export function claimSeasonCosmetic(): { ok: boolean; reward: string } {
  const st = seasonBossState();
  if (!st.canClaim) return { ok: false, reward: "" };
  try {
    localStorage.setItem(LS_SEASON, st.boss.id);
  } catch {
    /* */
  }
  track("season_cosmetic_claim", { id: st.boss.id });
  return { ok: true, reward: st.boss.cosmeticReward };
}

/* ─── 4 Daily seed race ─── */

export function dailyRaceSeed(now = new Date()): string {
  const y = now.getUTCFullYear();
  const m = now.getUTCMonth() + 1;
  const d = now.getUTCDate();
  return `race-${y}${String(m).padStart(2, "0")}${String(d).padStart(2, "0")}`;
}

export type DailyRaceScore = {
  seed: string;
  stage: number;
  kills: number;
  grade: string;
  at: number;
};

const LS_RACE = "mnemora_daily_race_v365";
const LS_RACE_LB = "mnemora_daily_race_lb_v365";

export function loadDailyRace(): DailyRaceScore | null {
  try {
    const raw = localStorage.getItem(LS_RACE);
    if (!raw) return null;
    const s = JSON.parse(raw) as DailyRaceScore;
    if (s.seed !== dailyRaceSeed()) return null;
    return s;
  } catch {
    return null;
  }
}

export function submitDailyRace(score: Omit<DailyRaceScore, "seed" | "at">): DailyRaceScore {
  const row: DailyRaceScore = { ...score, seed: dailyRaceSeed(), at: Date.now() };
  const prev = loadDailyRace();
  const better =
    !prev ||
    score.stage > prev.stage ||
    (score.stage === prev.stage && score.kills > prev.kills);
  if (better) {
    try {
      localStorage.setItem(LS_RACE, JSON.stringify(row));
      const lb = loadRaceLb();
      lb.unshift(row);
      localStorage.setItem(LS_RACE_LB, JSON.stringify(lb.slice(0, 10)));
    } catch {
      /* */
    }
    track("daily_race_submit", { stage: score.stage, kills: score.kills });
  }
  return better ? row : prev!;
}

export function loadRaceLb(): DailyRaceScore[] {
  try {
    const seed = dailyRaceSeed();
    const lb = JSON.parse(localStorage.getItem(LS_RACE_LB) || "[]") as DailyRaceScore[];
    return lb.filter((x) => x.seed === seed).slice(0, 5);
  } catch {
    return [];
  }
}

export function dailyRaceCard(): { title: string; seed: string; best: string; blurb: string } {
  const best = loadDailyRace();
  return {
    title: "DAILY SEED RACE",
    seed: dailyRaceSeed(),
    best: best ? `Best S${best.stage} · ${best.kills} kills · ${best.grade}` : "No run today",
    blurb: "Same seed for everyone today · fair race · cosmetics brag only",
  };
}

/* ─── 5 Chapter mutators ─── */

export type Mutator = {
  chapter: number;
  id: string;
  icon: string;
  name: string;
  rule: string;
};

export const MUTATORS: Mutator[] = [
  { chapter: 1, id: "thorn", icon: "🌿", name: "Thorn Lanes", rule: "Edges slow you · hold center" },
  { chapter: 2, id: "haze", icon: "🌫", name: "Heat Haze", rule: "Long shots blur · close gaps" },
  { chapter: 3, id: "frost", icon: "❄", name: "Frost Bite", rule: "Standing freezes · keep moving" },
  { chapter: 4, id: "alt", icon: "⛰", name: "Altitude", rule: "Hits knock farther · brace dash" },
  { chapter: 5, id: "warp", icon: "👻", name: "Echo Warp", rule: "Dash leaves delayed blast" },
];

export function mutatorForStage(stage: number): Mutator {
  const ch = Math.max(1, Math.min(5, Math.ceil(stage / 5)));
  return MUTATORS[ch - 1] || MUTATORS[0]!;
}

/* ─── 6 Elite icon language ─── */

export type EliteIcon = { id: string; icon: string; color: string; short: string };

export const ELITE_ICONS: Record<string, EliteIcon> = {
  vampiric: { id: "vampiric", icon: "🩸", color: "#fb7185", short: "Lifesteal" },
  shielded: { id: "shielded", icon: "🛡", color: "#38bdf8", short: "Shield" },
  berserk: { id: "berserk", icon: "🔥", color: "#fb923c", short: "Berserk" },
  sniper: { id: "sniper", icon: "◎", color: "#c084fc", short: "Snipe" },
  splitter: { id: "splitter", icon: "✦", color: "#fbbf24", short: "Split" },
  regenerator: { id: "regenerator", icon: "✚", color: "#4ade80", short: "Regen" },
  teleporter: { id: "teleporter", icon: "↦", color: "#22d3ee", short: "Blink" },
  default: { id: "default", icon: "◆", color: "#e879f9", short: "Elite" },
};

export function eliteIconFor(modId?: string): EliteIcon {
  if (!modId) return ELITE_ICONS.default!;
  const k = modId.toLowerCase();
  for (const id of Object.keys(ELITE_ICONS)) {
    if (id !== "default" && k.includes(id)) return ELITE_ICONS[id]!;
  }
  return ELITE_ICONS.default!;
}

/* ─── 7 Clip export helper ─── */

export function clipExportPayload(opts: {
  stage: number;
  kills: number;
  grade?: string;
  moment: string;
}): { text: string; filename: string } {
  const text = [
    `MNEMORA · ${opts.moment}`,
    `Stage ${opts.stage} · ${opts.kills} kills · ${opts.grade || "RUN"}`,
    "Looks ≠ Power · The run remembers you",
    "#MNEMORA #EchoRoguelite",
  ].join("\n");
  return {
    text,
    filename: `mnemora-clip-s${opts.stage}-${Date.now()}.txt`,
  };
}

export async function copyClipExport(opts: {
  stage: number;
  kills: number;
  grade?: string;
  moment: string;
}): Promise<boolean> {
  const { text } = clipExportPayload(opts);
  try {
    await navigator.clipboard.writeText(text);
    track("clip_export_copy", { stage: opts.stage });
    return true;
  } catch {
    return false;
  }
}

/* ─── 8 Async ghost race (local) ─── */

export type GhostFrame = { t: number; x: number; y: number };

const LS_GHOST = "mnemora_ghost_race_v365";

export function saveGhostPath(frames: GhostFrame[]): void {
  try {
    // keep last 80 samples
    const slim = frames.filter((_, i) => i % 2 === 0).slice(-80);
    localStorage.setItem(LS_GHOST, JSON.stringify(slim));
  } catch {
    /* */
  }
}

export function loadGhostPath(): GhostFrame[] {
  try {
    return JSON.parse(localStorage.getItem(LS_GHOST) || "[]") as GhostFrame[];
  } catch {
    return [];
  }
}

export function ghostRaceLabel(): string {
  const g = loadGhostPath();
  return g.length ? `GHOST RACE · rival path loaded (${g.length})` : "GHOST RACE · play a run to leave a rival";
}

/* ─── 9 Cosmetics BP season hook ─── */

export function cosmeticBpSeason(): {
  name: string;
  track: string;
  note: string;
} {
  const boss = currentSeasonBoss();
  return {
    name: `Season · ${boss.name}`,
    track: "Cosmetics only · Looks ≠ Power",
    note: `Earn ${boss.cosmeticReward} via play — never damage`,
  };
}

/* ─── 10 Art slice registry ─── */

export const ART_SLICE = {
  version: "365",
  heroes: {
    male: "/sprites/option-a/prod/hero_m_idle.png",
    female: "/sprites/option-a/prod/hero_f_idle.png",
  },
  boss: "/sprites/option-a/prod/boss_idle.png",
  enemies: {
    // prefer prod when present; fallback option-a / procedural
    grunt: "/sprites/option-a/prod/enemy_grunt.png",
    ranger: "/sprites/option-a/prod/enemy_ranger.png",
    brute: "/sprites/option-a/prod/enemy_brute.png",
  },
  label: "ART SLICE · heroes + boss + enemy keys",
} as const;

export function futureHomeCards(): {
  season: ReturnType<typeof currentSeasonBoss>;
  race: ReturnType<typeof dailyRaceCard>;
  evo: string;
  ghost: string;
  bp: ReturnType<typeof cosmeticBpSeason>;
} {
  return {
    season: currentSeasonBoss(),
    race: dailyRaceCard(),
    evo: weaponEvoHudLine({ totalKills: 0, totalRuns: 0 } as MetaSave),
    ghost: ghostRaceLabel(),
    bp: cosmeticBpSeason(),
  };
}
