/**
 * Chart / $1M-scale KPI scaffolding.
 * Code cannot print money — this wires the measurement + ops targets
 * UA managers need for scale (industry hybridcasual benchmarks).
 */
import { track } from "../analytics";
import { GAME_IDENTITY } from "../../game/config";
import { formatKpiDashboard } from "../analytics/kpiDash";

/** Industry targets for hybridcasual room-shooter (soft launch → scale). */
export const KPI_TARGETS = {
  d1_retention: 0.4,
  d7_retention: 0.15,
  d30_retention: 0.06,
  session_min: 3,
  session_max: 8,
  tutorial_complete_rate: 0.75,
  boss1_reach_rate: 0.35,
  payer_conversion: 0.03,
  arpdau_usd: 0.08,
  /** Soft launch UA efficiency gates before scale */
  cpi_soft_max_usd: 1.2,
  roas_d7_target: 0.4,
  /** Scale gate narrative (not automatic) */
  monthly_revenue_goal_usd: 1_000_000,
} as const;

export const UA_FUNNEL_EVENTS = [
  "app_open",
  "tutorial_complete",
  "stage_clear",
  "boss_clear",
  "ad_impression",
  "ad_reward",
  "iap_click",
  "iap_purchase",
  "first_purchase",
  "hangar_upgrade",
  "day1_return",
] as const;

const RET_KEY = "revoxel-retention-v1";

type RetState = {
  firstOpenDay: string;
  lastOpenDay: string;
  openDays: string[];
};

function dayKey(d = new Date()) {
  return d.toISOString().slice(0, 10);
}

export function trackRetentionPulse(): void {
  if (typeof window === "undefined") return;
  let st: RetState;
  try {
    st = JSON.parse(localStorage.getItem(RET_KEY) || "null") as RetState;
  } catch {
    st = { firstOpenDay: dayKey(), lastOpenDay: dayKey(), openDays: [] };
  }
  if (!st?.firstOpenDay) {
    st = { firstOpenDay: dayKey(), lastOpenDay: dayKey(), openDays: [] };
  }
  const today = dayKey();
  if (!st.openDays.includes(today)) st.openDays.push(today);
  if (st.openDays.length > 60) st.openDays = st.openDays.slice(-60);

  const first = Date.parse(st.firstOpenDay);
  const daysSince = Math.floor((Date.now() - first) / 86400000);
  if (daysSince >= 1 && st.lastOpenDay !== today) {
    track("day1_return", { days_since_install: daysSince });
  }
  if (daysSince >= 7 && !st.openDays.includes(dayKey(new Date(first + 7 * 86400000)))) {
    /* d7 measured server-side ideally */
  }
  st.lastOpenDay = today;
  try {
    localStorage.setItem(RET_KEY, JSON.stringify(st));
  } catch {
    /* */
  }
  track("session_start", {
    version: GAME_IDENTITY.version,
    days_since_install: daysSince,
    open_day_count: st.openDays.length,
  });
}

export function getKpiDashboardCopy(): string {
  return [
    formatKpiDashboard(),
    `Targets: D1≥${KPI_TARGETS.d1_retention * 100}% · D7≥${KPI_TARGETS.d7_retention * 100}% · boss_s1≥${KPI_TARGETS.boss1_reach_rate * 100}%`,
    `Scale if CPI≤$${KPI_TARGETS.cpi_soft_max_usd} & D7 ROAS≥${KPI_TARGETS.roas_d7_target}`,
  ].join(" · ");
}
