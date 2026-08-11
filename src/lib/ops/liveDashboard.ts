/**
 * One-page live dashboard data — soft + art + local KPI + mon funnel.
 */
import { GAME_IDENTITY } from "../../game/config";
import { evaluateSoftLaunch, type SoftVerdict, SOFT_OPS } from "../monetization/softLaunchV350";
import { loadMonFunnel } from "../monetization/softLaunchPack";
import { getKpiSnapshot, getKpiDash } from "../analytics/kpiDash";
import { ART_DESIRE_PACK, artDesireChecklist } from "../../game/systems/artDesirePackV350";
import { loadEcology, ecologySummary, loadMuseum, loadStyleProfile } from "../../game/systems/omegaPack";
import { computeThreatBudget, loadThreatSamples } from "../../game/systems/reactorsR2R3R1";
import { REACTORS } from "../../game/systems/reactorsR2R3R1";
import { OMEGA } from "../../game/systems/omegaPack";
import { GROWTH_GLOBAL_1235 } from "../../game/systems/growthGlobal1235";

export type UaPaste = {
  cpi?: number;
  roasD7?: number;
  d1Rate?: number;
  d7Rate?: number;
  spend?: number;
  revenue?: number;
};

const UA_KEY = "mnemora_ua_paste_v1";

export function loadUaPaste(): UaPaste {
  try {
    return JSON.parse(localStorage.getItem(UA_KEY) || "{}") as UaPaste;
  } catch {
    return {};
  }
}

export function saveUaPaste(u: UaPaste): void {
  try {
    localStorage.setItem(UA_KEY, JSON.stringify(u));
  } catch {
    /* */
  }
}

export type LiveDashboardModel = {
  title: string;
  version: string;
  build: string;
  generatedAt: string;
  soft: SoftVerdict;
  ua: UaPaste;
  mon: ReturnType<typeof loadMonFunnel>;
  kpiLine: string;
  art: {
    version: string;
    promise: string;
    checklist: { id: string; ok: boolean; label: string }[];
  };
  systems: { name: string; version: string }[];
  ecology: string;
  museumCount: number;
  style: string;
  threat: string;
  revenueProxy: {
    sessions: number;
    adRewards: number;
    starterViews: number;
    starterBuys: number;
    note: string;
  };
};

export function buildLiveDashboard(ua?: UaPaste): LiveDashboardModel {
  const paste = { ...loadUaPaste(), ...ua };
  const soft = evaluateSoftLaunch(paste);
  const kpi = getKpiSnapshot();
  const dash = getKpiDash();
  const threat = computeThreatBudget({});
  const style = loadStyleProfile();

  return {
    title: GAME_IDENTITY.title,
    version: GAME_IDENTITY.version,
    build: GAME_IDENTITY.build,
    generatedAt: new Date().toISOString(),
    soft,
    ua: paste,
    mon: loadMonFunnel(),
    kpiLine: kpi.line,
    art: {
      version: ART_DESIRE_PACK.version,
      promise: ART_DESIRE_PACK.promise,
      checklist: artDesireChecklist(),
    },
    systems: [
      { name: "Soft ops", version: SOFT_OPS.version },
      { name: "Art desire", version: ART_DESIRE_PACK.version },
      { name: "Reactors", version: REACTORS.version },
      { name: "Omega", version: OMEGA.version },
      { name: "Global 1235", version: GROWTH_GLOBAL_1235.version },
    ],
    ecology: ecologySummary(loadEcology()),
    museumCount: loadMuseum().length,
    style: style ? `${style.style} (${Math.round(style.confidence * 100)}%)` : "unclassified",
    threat: `${threat.label} form=${threat.form} samples=${loadThreatSamples().length}`,
    revenueProxy: {
      sessions: dash.sessions,
      adRewards: dash.adRewards + soft.funnel.ad_reward,
      starterViews: soft.funnel.starter_view,
      starterBuys: soft.funnel.starter_buy,
      note:
        paste.revenue != null
          ? `UA revenue paste $${paste.revenue}`
          : "Paste UA revenue for real $ · local is proxy only",
    },
  };
}

export function dashboardMarkdown(m: LiveDashboardModel): string {
  const g = m.soft.gates
    .map((x) => `| ${x.label} | ${x.target} | ${x.actual} | ${x.ok ? "OK" : "—"} |`)
    .join("\n");
  return `# ${m.title} Live Dashboard · ${m.version}

**Build** ${m.build} · **Soft** ${m.soft.label} ${m.soft.score}/100 · **Green light** ${m.soft.greenLight ? "YES" : "NO"}
Generated ${m.generatedAt}

## Gates
| Gate | Target | Actual | |
|------|--------|--------|--|
${g}

## Markets
${m.soft.markets.map((x) => `- ${x.code} ${x.name} (CPI~$${x.cpi}) — ${x.note}`).join("\n")}

## Next
${m.soft.nextActions.map((a) => `- ${a}`).join("\n")}

## Art desire ${m.art.version}
${m.art.promise}
${m.art.checklist.map((c) => `- [${c.ok ? "x" : " "}] ${c.label}`).join("\n")}

## Local KPI
${m.kpiLine}

## Systems
${m.systems.map((s) => `- ${s.name} ${s.version}`).join("\n")}
`;
}
