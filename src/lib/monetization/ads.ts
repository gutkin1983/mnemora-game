/**
 * Production rewarded-ads service.
 * - Native: Capacitor @capacitor-community/admob
 * - Web configured: preview UI with real unit id (store uses native)
 * - Unconfigured: timed preview (KPI still fires)
 *
 * Never blocks free play — skip always available.
 */
import { AnalyticsEvents, track } from "../analytics";
import {
  isNativePlatform,
  initNativeAdMob,
  showNativeRewarded,
  getRewardedUnitId,
  isAdMobEnvReady,
} from "../native";

export type AdPlacement =
  | "clear_double_coins"
  | "revive_paid"
  | "summary_double"
  | "shop_bonus";

export type AdResult = {
  rewarded: boolean;
  network: "admob" | "capacitor" | "preview";
  placement: AdPlacement;
  latencyMs: number;
};

const UNIT =
  (import.meta.env.VITE_ADMOB_REWARDED_UNIT as string | undefined) ||
  (import.meta.env.VITE_ADMOB_REWARDED_ID as string | undefined) ||
  "";

const APP_ID = (import.meta.env.VITE_ADMOB_APP_ID as string | undefined) || "";

let ready = false;
let initPromise: Promise<void> | null = null;

export function isAdsConfigured(): boolean {
  return isAdMobEnvReady() || Boolean(APP_ID && UNIT) || isNativePlatform();
}

export function isCapacitorNative(): boolean {
  return isNativePlatform();
}

export async function initAds(): Promise<void> {
  if (typeof window === "undefined") return;
  if (initPromise) return initPromise;
  initPromise = (async () => {
    if (isNativePlatform()) {
      const ok = await initNativeAdMob();
      ready = ok || true; // allow preview fallback
      return;
    }

    // Web: mark ready for preview / unit simulation
    ready = true;
    track(AnalyticsEvents.AD_READY, {
      network: UNIT ? "admob" : "preview",
      ready: 1,
    });
  })();
  return initPromise;
}

/**
 * Show rewarded ad. Resolves when user finished or skipped/failed.
 * UI must still offer free skip — this is only for the “claim ×2” path.
 */
export async function showRewardedAd(placement: AdPlacement): Promise<AdResult> {
  await initAds();
  const t0 = performance.now();
  track(AnalyticsEvents.AD_IMPRESSION, {
    placement,
    network: isNativePlatform() ? "capacitor" : UNIT ? "admob" : "preview",
  });

  // Native Capacitor AdMob (real SDK)
  if (isNativePlatform()) {
    const res = await showNativeRewarded(placement);
    const latencyMs = Math.round(performance.now() - t0);
    if (res.rewarded) {
      return { rewarded: true, network: "capacitor", placement, latencyMs };
    }
    // fall through to preview only in DEV when unit missing
    if (!import.meta.env.DEV || getRewardedUnitId()) {
      return { rewarded: false, network: "capacitor", placement, latencyMs };
    }
  }

  // Web / DEV preview overlay
  if (UNIT && ready) {
    const ok = await previewRewardUi(placement, 2500);
    const latencyMs = Math.round(performance.now() - t0);
    if (ok) {
      track(AnalyticsEvents.AD_REWARD, { placement, network: "admob", latencyMs });
      return { rewarded: true, network: "admob", placement, latencyMs };
    }
    track(AnalyticsEvents.AD_SKIP, { placement, network: "admob" });
    return { rewarded: false, network: "admob", placement, latencyMs };
  }

  const ok = await previewRewardUi(placement, 1600);
  const latencyMs = Math.round(performance.now() - t0);
  if (ok) {
    track(AnalyticsEvents.AD_REWARD, { placement, network: "preview", latencyMs });
    return { rewarded: true, network: "preview", placement, latencyMs };
  }
  track(AnalyticsEvents.AD_SKIP, { placement, network: "preview" });
  return { rewarded: false, network: "preview", placement, latencyMs };
}

function previewRewardUi(placement: AdPlacement, ms: number): Promise<boolean> {
  return new Promise((resolve) => {
    const overlay = document.createElement("div");
    overlay.setAttribute("data-ad-overlay", "1");
    overlay.style.cssText =
      "position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.82);font-family:system-ui,sans-serif;color:#fff;";
    overlay.innerHTML = `
      <div style="width:min(320px,92vw);background:#12182a;border-radius:20px;padding:22px;text-align:center;border:1px solid rgba(255,255,255,.12)">
        <div style="font-size:10px;letter-spacing:.25em;color:#5cf2ff;font-weight:700">${UNIT ? "AD UNIT" : "PREVIEW"}</div>
        <div style="font-size:18px;font-weight:800;margin-top:6px">${UNIT ? "Rewarded ad" : "Preview reward (native AdMob on device)"}</div>
        <div style="font-size:12px;opacity:.7;margin-top:6px">${placement.replaceAll("_", " ")}</div>
        <div class="bar" style="height:6px;background:#243049;border-radius:99px;margin:18px 0 8px;overflow:hidden">
          <div class="fill" style="height:100%;width:0;background:linear-gradient(90deg,#34d399,#22d3ee);transition:width linear ${ms}ms"></div>
        </div>
        <div style="font-size:11px;opacity:.55">Store builds use Capacitor AdMob SDK</div>
        <button type="button" data-skip style="margin-top:14px;width:100%;min-height:44px;border-radius:12px;border:1px solid rgba(255,255,255,.15);background:transparent;color:#fff;font-weight:600">Skip</button>
      </div>`;
    document.body.appendChild(overlay);
    requestAnimationFrame(() => {
      const fill = overlay.querySelector(".fill") as HTMLElement | null;
      if (fill) fill.style.width = "100%";
    });
    let done = false;
    const finish = (v: boolean) => {
      if (done) return;
      done = true;
      overlay.remove();
      resolve(v);
    };
    overlay.querySelector("[data-skip]")?.addEventListener("click", () => finish(false));
    window.setTimeout(() => finish(true), ms);
  });
}
