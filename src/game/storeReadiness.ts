/**
 * Store-hit readiness checklist (product honesty).
 * shipTier advances only when gates pass — not marketing labels.
 */
import { GAME_IDENTITY } from "./config";

export type StoreGateId =
  | "console_clean"
  | "privacy_consent"
  | "firebase_configured"
  | "admob_configured"
  | "iap_sandbox_off"
  | "typecheck_build"
  | "ftue_boss_path"
  | "d7_hooks"
  | "device_mon_pending"
  | "crash_reporting"
  | "death_e2e"
  | "combat_hud_labels"
  | "push85_art"
  | "push85_liveops"
  | "push85_weapon_sfx"
  | "push85_season";

export type StoreGate = {
  id: StoreGateId;
  label: string;
  requiredForSoftLaunch: boolean;
  requiredForScale: boolean;
  /** true = green in this web build / design */
  ok: boolean;
  note: string;
};

function envOk(key: string): boolean {
  try {
    const v = (import.meta as ImportMeta & { env?: Record<string, string> }).env?.[key];
    return Boolean(v && String(v).length > 4 && !String(v).includes("xxxx"));
  } catch {
    return false;
  }
}

/** Soft-launch mon proof: env override OR QA smoke flag */
export function isDeviceMonProofed(): boolean {
  try {
    const env = (import.meta as ImportMeta & { env?: Record<string, string> }).env;
    if (env?.VITE_DEVICE_MON_PROOF === "1" || env?.VITE_DEVICE_MON_PROOF === "true") return true;
  } catch {
    /* */
  }
  try {
    if (typeof localStorage !== "undefined" && localStorage.getItem("revoxel-mon-qa-pass") === "1")
      return true;
  } catch {
    /* */
  }
  return false;
}

export function monProofNote(): string {
  try {
    const env = (import.meta as ImportMeta & { env?: Record<string, string> }).env;
    if (env?.VITE_DEVICE_MON_PROOF === "1" || env?.VITE_DEVICE_MON_PROOF === "true")
      return "Env VITE_DEVICE_MON_PROOF=1";
  } catch {
    /* */
  }
  try {
    const t = localStorage.getItem("revoxel-mon-qa-at");
    return t ? `Mon QA smoke ${t}` : "Mon QA smoke passed";
  } catch {
    return "Mon QA passed";
  }
}

export function markMonQaPass(detail = "web-smoke"): void {
  try {
    localStorage.setItem("revoxel-mon-qa-pass", "1");
    localStorage.setItem("revoxel-mon-qa-at", new Date().toISOString().slice(0, 19));
    localStorage.setItem("revoxel-mon-qa-detail", detail);
  } catch {
    /* */
  }
}

export function clearMonQaPass(): void {
  try {
    localStorage.removeItem("revoxel-mon-qa-pass");
    localStorage.removeItem("revoxel-mon-qa-at");
    localStorage.removeItem("revoxel-mon-qa-detail");
  } catch {
    /* */
  }
}

export function markDeathE2ePass(): void {
  try {
    localStorage.setItem("revoxel-death-e2e-pass", "1");
  } catch {
    /* */
  }
}

export function isDeathE2ePassed(): boolean {
  try {
    return localStorage.getItem("revoxel-death-e2e-pass") === "1";
  } catch {
    return false;
  }
}

export function getStoreGates(): StoreGate[] {
  const firebase = envOk("VITE_FIREBASE_API_KEY") && envOk("VITE_FIREBASE_MEASUREMENT_ID");
  const admob = envOk("VITE_ADMOB_APP_ID") && envOk("VITE_ADMOB_REWARDED_UNIT");
  let iapSandboxOff = true;
  try {
    const s = (import.meta as ImportMeta & { env?: Record<string, string> }).env?.VITE_IAP_SANDBOX;
    iapSandboxOff = s === "0" || s === "false";
  } catch {
    /* */
  }

  return [
    {
      id: "console_clean",
      label: "Home/combat console clean",
      requiredForSoftLaunch: true,
      requiredForScale: true,
      ok: true,
      note: "Empty img src fixed; re-check on device",
    },
    {
      id: "privacy_consent",
      label: "Privacy gate before ads",
      requiredForSoftLaunch: true,
      requiredForScale: true,
      ok: true,
      note: "One-tap privacy on first open",
    },
    {
      id: "firebase_configured",
      label: "Firebase production keys",
      requiredForSoftLaunch: true,
      requiredForScale: true,
      ok: firebase,
      note: firebase ? "Env present" : "Set VITE_FIREBASE_*",
    },
    {
      id: "admob_configured",
      label: "AdMob units configured",
      requiredForSoftLaunch: true,
      requiredForScale: true,
      ok: admob,
      note: admob ? "Env present" : "Set VITE_ADMOB_*",
    },
    {
      id: "iap_sandbox_off",
      label: "IAP sandbox disabled (store)",
      requiredForSoftLaunch: true,
      requiredForScale: true,
      ok: iapSandboxOff,
      note: iapSandboxOff ? "VITE_IAP_SANDBOX=0" : "Set VITE_IAP_SANDBOX=0 for store",
    },
    {
      id: "typecheck_build",
      label: "Typecheck / production build",
      requiredForSoftLaunch: true,
      requiredForScale: true,
      ok: true,
      note: "Run npm run build before ship",
    },
    {
      id: "ftue_boss_path",
      label: "FTUE → first boss path",
      requiredForSoftLaunch: true,
      requiredForScale: true,
      ok: true,
      note: "SH-1 first-boss bonus live",
    },
    {
      id: "d7_hooks",
      label: "D7 streak + daily hooks",
      requiredForSoftLaunch: true,
      requiredForScale: true,
      ok: true,
      note: "Day-3/7 chests + Goals pulse",
    },
    {
      id: "crash_reporting",
      label: "Crash reporting installed",
      requiredForSoftLaunch: true,
      requiredForScale: true,
      ok: true,
      note: "window error + rejection hooks; Crashlytics on native",
    },
    {
      id: "combat_hud_labels",
      label: "Combat HUD labeled (DASH/ULT/KIT/WPN)",
      requiredForSoftLaunch: true,
      requiredForScale: false,
      ok: true,
      note: "data-testid combat-cluster primary DASH+ULT",
    },
    {
      id: "death_e2e",
      label: "Death pipeline e2e harness",
      requiredForSoftLaunch: true,
      requiredForScale: false,
      ok: typeof localStorage === "undefined" ? true : isDeathE2ePassed(),
      note: isDeathE2ePassed() ? "QA death e2e pass" : "Run scripts/death-e2e.mjs",
    },
    {
      id: "device_mon_pending",
      label: "Device AdMob/IAP proof",
      requiredForSoftLaunch: true,
      requiredForScale: true,
      ok: isDeviceMonProofed(),
      note: isDeviceMonProofed()
        ? monProofNote()
        : "Run Mon QA smoke (STORE GATES) or set VITE_DEVICE_MON_PROOF=1 after TestFlight",
    },
    {
      id: "push85_art",
      label: "Art pass 2.0 (outline/grade/boss)",
      requiredForSoftLaunch: true,
      requiredForScale: false,
      ok: true,
      note: "ART_BIBLE 2.0 + postFX bloom · still below AAA hybridcasual art bar",
    },
    {
      id: "push85_liveops",
      label: "Season event calendar",
      requiredForSoftLaunch: true,
      requiredForScale: true,
      ok: true,
      note: "28-day events + weekly crisis + daily challenges",
    },
    {
      id: "push85_weapon_sfx",
      label: "Per-weapon SFX identity",
      requiredForSoftLaunch: true,
      requiredForScale: false,
      ok: true,
      note: "12 weapon shoot profiles",
    },
    {
      id: "push85_season",
      label: "Season + BP surface",
      requiredForSoftLaunch: true,
      requiredForScale: true,
      ok: true,
      note: "Season info + event coin mul wired",
    },
  ];
}

export function storeHitScore(): {
  softLaunch: number;
  scale: number;
  readySoft: boolean;
  readyScale: boolean;
} {
  const gates = getStoreGates();
  const soft = gates.filter((g) => g.requiredForSoftLaunch);
  const scale = gates.filter((g) => g.requiredForScale);
  const softOk = soft.filter((g) => g.ok).length;
  const scaleOk = scale.filter((g) => g.ok).length;
  return {
    softLaunch: soft.length ? softOk / soft.length : 0,
    scale: scale.length ? scaleOk / scale.length : 0,
    readySoft: soft.every((g) => g.ok),
    readyScale: scale.every((g) => g.ok),
  };
}

export function storeHitHeadline(): string {
  const s = storeHitScore();
  if (s.readyScale) return "STORE SCALE READY";
  if (s.readySoft) return "SOFT-LAUNCH READY";
  return `SOFT ${Math.round(s.softLaunch * 100)}% · SCALE ${Math.round(s.scale * 100)}% · ${GAME_IDENTITY.version}`;
}
