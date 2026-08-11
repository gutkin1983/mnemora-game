/**
 * Persona wishes pack · MNEMORA v3.58.0
 * All competitive multi-persona test wishes in one additive pack.
 *
 * 1 Art leap (hero/enemy motion polish)
 * 2 First-week goals map
 * 3 Memory/Echo USP lean
 * 4 Boss spectacle+ (telegraph juice)
 * 5 Female runway parity
 * 6 Local soft pack pricing
 * 7 Quiet home adult path
 * 8 Share postcard ASO boost
 * 9 Weapon mastery feedback
 */
import { track } from "../../lib/analytics";
import { GAME_IDENTITY } from "../config";
import { BRAND } from "../brand";
import type { MetaSave } from "../types";

export const WISHES_PACK = {
  version: "3.58.0",
  codename: "persona-wishes",
  items: [
    "art_leap_motion",
    "week1_goals",
    "echo_usp_lean",
    "boss_spectacle_plus",
    "female_runway",
    "local_soft_pack",
    "quiet_home_adult",
    "share_postcard_aso",
    "weapon_mastery_fx",
  ] as const,
} as const;

/* ─── 1 Art leap motion ─── */

export function artMotionPhase(time: number, quality: "low" | "med" | "high"): {
  bob: number;
  squash: number;
  outline: number;
  enemySway: number;
} {
  if (quality === "low") return { bob: 0, squash: 1, outline: 1, enemySway: 0 };
  const bob = Math.sin(time * 5.2) * (quality === "high" ? 2.2 : 1.4);
  const squash = 1 + Math.sin(time * 10) * (quality === "high" ? 0.04 : 0.025);
  return {
    bob,
    squash,
    outline: quality === "high" ? 1.35 : 1.15,
    enemySway: Math.sin(time * 3.1 + 1.2) * (quality === "high" ? 1.6 : 1),
  };
}

/* ─── 2 First-week goals map ─── */

export type Week1Goal = {
  id: string;
  day: number;
  title: string;
  blurb: string;
  target: number;
  metric: "runs" | "stage" | "kills" | "boss" | "echo" | "shop_view";
  reward: string;
};

export const WEEK1_GOALS: Week1Goal[] = [
  { id: "d1_run", day: 1, title: "First echo", blurb: "Finish 1 run", target: 1, metric: "runs", reward: "+50₿" },
  { id: "d1_stage", day: 1, title: "Reach stage 3", blurb: "See the biome open", target: 3, metric: "stage", reward: "+1 medkit" },
  { id: "d2_echo", day: 2, title: "Dash ghost", blurb: "Land 5 Echo dashes", target: 5, metric: "echo", reward: "+80₿" },
  { id: "d3_boss", day: 3, title: "Face a boss", blurb: "Reach any boss room", target: 1, metric: "boss", reward: "Boss tip card" },
  { id: "d4_kills", day: 4, title: "Memory streak", blurb: "Get 40 kills in a run", target: 40, metric: "kills", reward: "+100₿" },
  { id: "d5_stage", day: 5, title: "Stage 8", blurb: "Push the frontier", target: 8, metric: "stage", reward: "Style chip" },
  { id: "d6_shop", day: 6, title: "Runway visit", blurb: "Open shop once", target: 1, metric: "shop_view", reward: "Featured look" },
  { id: "d7_boss", day: 7, title: "Week clear", blurb: "Clear a boss", target: 1, metric: "boss", reward: "Week chest" },
];

const WEEK1_LS = "mnemora_week1_goals_v1";

export type Week1Progress = {
  startedAt: number;
  claimed: string[];
  runs: number;
  bestStage: number;
  killsBest: number;
  bosses: number;
  echos: number;
  shopViews: number;
};

export function loadWeek1(): Week1Progress {
  try {
    const raw = localStorage.getItem(WEEK1_LS);
    if (raw) return JSON.parse(raw) as Week1Progress;
  } catch {
    /* */
  }
  return {
    startedAt: Date.now(),
    claimed: [],
    runs: 0,
    bestStage: 0,
    killsBest: 0,
    bosses: 0,
    echos: 0,
    shopViews: 0,
  };
}

export function saveWeek1(p: Week1Progress): void {
  try {
    localStorage.setItem(WEEK1_LS, JSON.stringify(p));
  } catch {
    /* */
  }
}

export function week1Metric(p: Week1Progress, m: Week1Goal["metric"]): number {
  switch (m) {
    case "runs":
      return p.runs;
    case "stage":
      return p.bestStage;
    case "kills":
      return p.killsBest;
    case "boss":
      return p.bosses;
    case "echo":
      return p.echos;
    case "shop_view":
      return p.shopViews;
  }
}

export function week1DayIndex(p: Week1Progress): number {
  const days = Math.floor((Date.now() - p.startedAt) / 86400000) + 1;
  return Math.min(7, Math.max(1, days));
}

export function week1VisibleGoals(p: Week1Progress): Array<Week1Goal & { progress: number; done: boolean; claimed: boolean }> {
  const day = week1DayIndex(p);
  return WEEK1_GOALS.filter((g) => g.day <= day).map((g) => {
    const progress = week1Metric(p, g.metric);
    const done = progress >= g.target;
    return { ...g, progress, done, claimed: p.claimed.includes(g.id) };
  });
}

export function claimWeek1Goal(meta: MetaSave, goalId: string): { meta: MetaSave; toast: string; ok: boolean } {
  const p = loadWeek1();
  const g = WEEK1_GOALS.find((x) => x.id === goalId);
  if (!g) return { meta, toast: "Unknown goal", ok: false };
  if (p.claimed.includes(goalId)) return { meta, toast: "Already claimed", ok: false };
  if (week1Metric(p, g.metric) < g.target) return { meta, toast: "Not complete", ok: false };
  p.claimed = [...p.claimed, goalId];
  saveWeek1(p);
  let next = { ...meta };
  if (g.reward.includes("₿")) {
    const n = parseInt(g.reward.replace(/\D/g, ""), 10) || 50;
    next.bankCoins = (next.bankCoins || 0) + n;
  }
  if (g.reward.includes("medkit")) next.bankMedkits = (next.bankMedkits || 0) + 1;
  track("week1_claim", { id: goalId, day: g.day });
  return { meta: next, toast: `WEEK 1 · ${g.title} · ${g.reward}`, ok: true };
}

export function noteWeek1Run(stage: number, kills: number, boss: boolean, echos: number): void {
  const p = loadWeek1();
  p.runs += 1;
  p.bestStage = Math.max(p.bestStage, stage);
  p.killsBest = Math.max(p.killsBest, kills);
  if (boss) p.bosses += 1;
  p.echos += echos;
  saveWeek1(p);
}

export function noteWeek1Shop(): void {
  const p = loadWeek1();
  p.shopViews += 1;
  saveWeek1(p);
}

/* ─── 3 Memory / Echo USP lean ─── */

export const ECHO_USP = {
  homeLine: "THE RUN REMEMBERS YOU",
  subLine: "Dash becomes ghost fire · scars become story",
  combatChip: "ECHO READY",
  ritualPrefix: "MEMORY",
} as const;

export function echoUspHomeBlurb(meta?: MetaSave): string {
  const scars = meta?.pilotScars?.length || 0;
  const dashes = meta?.echoDashCount || 0;
  if (dashes > 20) return `Your echo has spoken ${dashes} times. The map is learning you.`;
  if (scars > 0) return `${scars} pilot scar${scars > 1 ? "s" : ""} · the run keeps receipts.`;
  return ECHO_USP.subLine;
}

/* ─── 4 Boss spectacle+ ─── */

export function bossSpectaclePlus(opts: {
  phase?: number;
  hpRatio?: number;
  time?: number;
}): {
  title: string;
  tele: string;
  color: string;
  pulse: number;
  shock: number;
  warn: string;
} {
  const hp = opts.hpRatio ?? 1;
  const phase = opts.phase ?? (hp > 0.66 ? 0 : hp > 0.33 ? 1 : hp > 0.12 ? 2 : 3);
  const t = opts.time ?? 0;
  const rows = [
    { title: "BOSS · READ", tele: "Watch the arc · dash late", color: "#fbbf24", warn: "LEARN" },
    { title: "BOSS · FURY", tele: "Slam incoming · ghost through", color: "#fb923c", warn: "DASH" },
    { title: "BOSS · BREAK", tele: "Punish the roar", color: "#f43f5e", warn: "BURST" },
    { title: "BOSS · MYTH", tele: "One mistake · legend ends", color: "#e11d48", warn: "CLUTCH" },
  ] as const;
  const r = rows[Math.min(3, Math.max(0, phase))]!;
  return {
    title: r.title,
    tele: r.tele,
    color: r.color,
    pulse: 0.5 + 0.5 * Math.abs(Math.sin(t * 3.4)),
    shock: phase >= 2 ? 0.35 + 0.25 * Math.sin(t * 7) : 0.1,
    warn: r.warn,
  };
}

/* ─── 5 Female runway parity ─── */

export const FEMALE_RUNWAY = {
  title: "RUNWAY · PILOT PAIR",
  blurb: "Male & female heroes · same power · equal spotlight",
  featuredFemale: "/sprites/option-a/hero-female.png",
  featuredMale: "/sprites/option-a/hero-male.png",
  softRoseHint: "Try Soft Rose in UI Atelier",
  ftueTheme: "soft_rose" as const,
} as const;

/* ─── 6 Local soft pack pricing ─── */

export type SoftMarket = "PH" | "ID" | "BR" | "TR" | "MX" | "US" | "DE" | "DEFAULT";

export function detectSoftMarket(lang?: string): SoftMarket {
  const l = (lang || (typeof navigator !== "undefined" ? navigator.language : "") || "").toLowerCase();
  if (/en-ph|fil|tl/.test(l)) return "PH";
  if (/id/.test(l)) return "ID";
  if (/pt/.test(l)) return "BR";
  if (/tr/.test(l)) return "TR";
  if (/es/.test(l)) return "MX";
  if (/de/.test(l)) return "DE";
  if (/en-us|en-gb/.test(l)) return "US";
  return "DEFAULT";
}

/** Display-only local framing (not store price mutation) */
export function localStarterPackCopy(market: SoftMarket): {
  title: string;
  priceLabel: string;
  value: string;
  badge: string;
  bullets: string[];
} {
  const table: Record<SoftMarket, { priceLabel: string; badge: string }> = {
    PH: { priceLabel: "from ₱49", badge: "PH VALUE" },
    ID: { priceLabel: "from Rp15.000", badge: "ID VALUE" },
    BR: { priceLabel: "from R$7,90", badge: "BR VALUE" },
    TR: { priceLabel: "from ₺49", badge: "TR VALUE" },
    MX: { priceLabel: "from $19 MXN", badge: "MX VALUE" },
    US: { priceLabel: "$2.99", badge: "STARTER" },
    DE: { priceLabel: "€2,99", badge: "STARTER" },
    DEFAULT: { priceLabel: "$2.99", badge: "STARTER" },
  };
  const row = table[market] || table.DEFAULT;
  return {
    title: "Starter Memory Pack",
    priceLabel: row.priceLabel,
    value: "Coins · medkit · fair skin trial · no power paywall",
    badge: row.badge,
    bullets: [
      "Looks ≠ Power · cosmetics only",
      "One-time soft launch price framing",
      "Remove ads optional · never required",
    ],
  };
}

/* ─── 7 Quiet home for adults ─── */

export function preferQuietHome(): boolean {
  try {
    // UI density compact or reduce motion or explicit flag
    const ui = localStorage.getItem("mnemora_ui_custom_v1");
    if (ui) {
      const p = JSON.parse(ui) as { density?: string; reduceMotion?: boolean; largeText?: boolean };
      if (p.density === "compact" || p.reduceMotion || p.largeText) return true;
    }
    if (localStorage.getItem("mnemora_quiet_home_v1") === "1") return true;
  } catch {
    /* */
  }
  return false;
}

export function setQuietHome(on: boolean): void {
  try {
    localStorage.setItem("mnemora_quiet_home_v1", on ? "1" : "0");
  } catch {
    /* */
  }
  track("quiet_home", { on: on ? 1 : 0 });
}

/* ─── 8 Share postcard ASO ─── */

export function paintAsoPostcard(opts: {
  stage: number;
  grade?: string;
  kills?: number;
  skin?: string;
}): string {
  const W = 1080;
  const H = 1920;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#0c1210");
  g.addColorStop(0.45, "#123040");
  g.addColorStop(1, "#2a1030");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = BRAND.color.accent;
  ctx.font = "800 42px Orbitron, system-ui, sans-serif";
  ctx.fillText(GAME_IDENTITY.title, 72, 160);

  ctx.fillStyle = "#f2f5f0";
  ctx.font = "800 72px Orbitron, system-ui, sans-serif";
  ctx.fillText("THE RUN", 72, 420);
  ctx.fillText("REMEMBERS YOU", 72, 510);

  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.font = "600 36px system-ui, sans-serif";
  ctx.fillText(`Stage ${opts.stage} · ${opts.grade || "B"} · ${opts.kills || 0} kills`, 72, 620);
  ctx.fillText(ECHO_USP.subLine, 72, 700);

  // frame
  ctx.strokeStyle = BRAND.color.primary;
  ctx.lineWidth = 8;
  ctx.strokeRect(48, 48, W - 96, H - 96);

  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.font = "600 28px system-ui, sans-serif";
  ctx.fillText("One-thumb · Echo · Fair cosmetics", 72, 1780);
  ctx.fillText(WISHES_PACK.version, 72, 1840);

  track("aso_postcard", { stage: opts.stage });
  return c.toDataURL("image/png");
}

/* ─── 9 Weapon mastery feedback ─── */

export function weaponMasteryLine(meta: MetaSave): string {
  const w = meta.weapon || "starter";
  const xp = meta.weaponMastery?.[w as keyof typeof meta.weaponMastery] || 0;
  const lvl = Math.min(10, Math.floor(xp / 100) + 1);
  const tip =
    lvl >= 7 ? "Master cadence unlocked" : lvl >= 4 ? "Trail identity growing" : "Feed the arm · feel the pulse";
  return `${String(w).replace(/_/g, " ").toUpperCase()} · L${lvl} · ${tip}`;
}
