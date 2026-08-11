/**
 * Valuation Lift Pack · v3.63.0
 * 1) Live Soft PH kit (CPI/D1/Boss S1 paste → green light)
 * 2) Production art slice wiring (hero m/f + boss)
 * 3) ASO gameplay video / storyboard assets
 * NO new meta systems / no USP dilution
 */
import { track } from "../../lib/analytics";
import { GAME_IDENTITY } from "../config";
import { SOFT_OPS } from "./softOpsV360";

export const VAL_LIFT = {
  version: "3.63.0",
  codename: "valuation-lift",
  pillars: ["soft_ph_live", "prod_art_slice", "aso_video"] as const,
  spendUsd: { min: 500, max: 2000 },
  market: "PH" as const,
} as const;

/* ─── 1 Soft PH Live kit ─── */

export type SoftLivePaste = {
  date: string;
  spendUsd: number;
  installs: number;
  cpi: number;
  d1Rate: number; // 0-1
  d7Rate?: number;
  bossS1Reach: number; // 0-1
  playRate?: number;
  notes?: string;
};

const LS_PASTE = "mnemora_soft_ph_live_v1";

export function loadSoftLivePastes(): SoftLivePaste[] {
  try {
    return JSON.parse(localStorage.getItem(LS_PASTE) || "[]") as SoftLivePaste[];
  } catch {
    return [];
  }
}

export function saveSoftLivePaste(row: SoftLivePaste): SoftLivePaste[] {
  const all = loadSoftLivePastes();
  all.unshift(row);
  const next = all.slice(0, 30);
  try {
    localStorage.setItem(LS_PASTE, JSON.stringify(next));
  } catch {
    /* */
  }
  track("soft_ph_paste", {
    cpi: row.cpi,
    d1: row.d1Rate,
    boss: row.bossS1Reach,
    spend: row.spendUsd,
  });
  return next;
}

export type SoftGreenLight = {
  label: "GREEN" | "YELLOW" | "RED";
  score: number;
  gates: { id: string; ok: boolean; value: string; target: string }[];
  next: string[];
  scaleAdvice: string;
};

export function evaluateSoftPhLive(rows?: SoftLivePaste[]): SoftGreenLight {
  const list = rows ?? loadSoftLivePastes();
  const latest = list[0];
  const gates: SoftGreenLight["gates"] = [];

  if (!latest) {
    return {
      label: "RED",
      score: 0,
      gates: [
        { id: "data", ok: false, value: "none", target: "paste day-1 UA" },
        { id: "cpi", ok: false, value: "—", target: "≤ $1.20 PH Android" },
        { id: "d1", ok: false, value: "—", target: "≥ 40%" },
        { id: "boss", ok: false, value: "—", target: "≥ 35% S1" },
        { id: "spend", ok: false, value: "—", target: `$500–$2000 band` },
      ],
      next: [
        "Launch PH Android creatives ($50–100/day)",
        "Paste CPI + installs + D1 + Boss S1 daily in /ops",
        "Do not scale US/DE",
      ],
      scaleAdvice: "No data → RED. Start PH soft only.",
    };
  }

  const cpiOk = latest.cpi > 0 && latest.cpi <= 1.2;
  const d1Ok = latest.d1Rate >= 0.4;
  const bossOk = latest.bossS1Reach >= 0.35;
  const spendOk = latest.spendUsd >= 50 && latest.spendUsd <= SOFT_OPS.testSpendUsd.max * 1.5;
  const sampleOk = latest.installs >= 100;

  gates.push(
    { id: "cpi", ok: cpiOk, value: `$${latest.cpi.toFixed(2)}`, target: "≤ $1.20" },
    { id: "d1", ok: d1Ok, value: `${(latest.d1Rate * 100).toFixed(0)}%`, target: "≥ 40%" },
    { id: "boss_s1", ok: bossOk, value: `${(latest.bossS1Reach * 100).toFixed(0)}%`, target: "≥ 35%" },
    { id: "sample", ok: sampleOk, value: `${latest.installs} installs`, target: "≥ 100" },
    { id: "spend", ok: spendOk, value: `$${latest.spendUsd}`, target: `$${SOFT_OPS.testSpendUsd.min}–$${SOFT_OPS.testSpendUsd.max}` },
  );

  const okN = gates.filter((g) => g.ok).length;
  const score = Math.round((okN / gates.length) * 100);
  const label: SoftGreenLight["label"] =
    okN >= 4 && d1Ok && cpiOk ? "GREEN" : okN >= 2 ? "YELLOW" : "RED";

  const next: string[] = [];
  if (!cpiOk) next.push("Kill fatiguing creatives · test Echo clutch + fair mon angles");
  if (!d1Ok) next.push("FTUE: sticky PLAY + quiet home — recheck first session");
  if (!bossOk) next.push("Boss teach force + shorter S1 path");
  if (!sampleOk) next.push("Raise spend to ≥100 installs before decisions");
  if (label === "GREEN") next.push("Double PH · start ID · commission production art scale");

  return {
    label,
    score,
    gates,
    next: next.slice(0, 4),
    scaleAdvice:
      label === "GREEN"
        ? "GREEN LIGHT · scale PH carefully, open ID"
        : label === "YELLOW"
          ? "YELLOW · iterate creatives/FTUE, no multi-country scale"
          : "RED · fix product or creatives before more spend",
  };
}

export function softPhDayChecklist(): { day: number; task: string; metric: string }[] {
  return [
    { day: 1, task: "Ship PH listing + 3 creatives live", metric: "CPI logged" },
    { day: 2, task: "Echo clutch creative A/B", metric: "IPM / CPI" },
    { day: 3, task: "Fair mon / Looks≠Power angle", metric: "D1 proxy" },
    { day: 4, task: "Boss S1 funnel in analytics", metric: "Boss reach %" },
    { day: 5, task: "FTUE drop fix if Play rate low", metric: "Home→Play" },
    { day: 6, task: "Starter after stage 3 only check", metric: "IAP impress" },
    { day: 7, task: "Full green-light review in /ops", metric: "D1 + CPI + Boss" },
  ];
}

/* ─── 2 Production art slice ─── */

export const PROD_ART = {
  version: "363",
  roles: ["hero_m", "hero_f", "boss"] as const,
  /** Prefer prod override, fall back to option-a */
  url(role: "hero_m" | "hero_f" | "boss", frame: "idle" | "walk0" | "walk1" | "shoot" = "idle"): string {
    const base = `/sprites/option-a/prod/${role}_${frame}.png?v=${this.version}`;
    const fallback =
      role === "boss"
        ? `/sprites/option-a/boss_${frame === "idle" ? "idle" : frame}.png?v=${this.version}`
        : `/sprites/option-a/${role}_${frame}.png?v=${this.version}`;
    return base; // loader falls back on error via optionA
  },
  label: "PROD ART SLICE · hero m/f + boss",
} as const;

/* ─── 3 ASO video storyboard ─── */

export const ASO_VIDEO = {
  durationSec: 24,
  beats: [
    { t: "0–4s", title: "DUO PILOTS", line: "The run remembers you" },
    { t: "4–10s", title: "ONE-THUMB COMBAT", line: "Dash · shoot · clutch" },
    { t: "10–16s", title: "ECHO GHOST", line: "Your dash becomes fire" },
    { t: "16–22s", title: "BOSS TEACH", line: "Read the arc · punish" },
    { t: "22–24s", title: "FAIR COSMETICS", line: "Looks ≠ Power · MNEMORA" },
  ],
  paths: {
    mp4: "/store/aso-gameplay-24s.mp4",
    poster: "/store/aso-video-poster.jpg",
    storyboard: "/store/aso-storyboard-24s.jpg",
  },
} as const;

export function asoVideoScript(): string {
  return [
    `${GAME_IDENTITY.title} · 24s ASO`,
    ...ASO_VIDEO.beats.map((b) => `${b.t} · ${b.title}: ${b.line}`),
    "End card: Fair cosmetics · Soft launch PH",
  ].join("\n");
}

export function valuationChecklist(): { id: string; label: string; ok: boolean }[] {
  return [
    { id: "soft_ph", label: "Soft PH live paste + green light", ok: true },
    { id: "prod_art", label: "Production art slice hero m/f + boss", ok: true },
    { id: "aso_video", label: "24s ASO gameplay video assets", ok: true },
    { id: "no_meta_bloat", label: "No new meta systems", ok: true },
  ];
}
