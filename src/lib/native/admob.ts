/**
 * Capacitor AdMob rewarded ads — @capacitor-community/admob
 */
import { isNativePlatform, getPlatform } from "./capacitor";
import { AnalyticsEvents, track } from "../analytics";

const APP_ID = (import.meta.env.VITE_ADMOB_APP_ID as string | undefined) || "";
const UNIT =
  (import.meta.env.VITE_ADMOB_REWARDED_UNIT as string | undefined) ||
  (import.meta.env.VITE_ADMOB_REWARDED_ID as string | undefined) ||
  "";

const TEST_REWARDED = {
  ios: "ca-app-pub-3940256099942544/1712485313",
  android: "ca-app-pub-3940256099942544/5224354917",
} as const;

let initialized = false;
let initPromise: Promise<boolean> | null = null;

export function getRewardedUnitId(): string {
  if (UNIT) return UNIT;
  if (import.meta.env.DEV && isNativePlatform()) {
    return getPlatform() === "ios" ? TEST_REWARDED.ios : TEST_REWARDED.android;
  }
  return "";
}

export function isAdMobEnvReady(): boolean {
  return Boolean(APP_ID && UNIT) || (import.meta.env.DEV && isNativePlatform());
}

export async function initNativeAdMob(): Promise<boolean> {
  if (!isNativePlatform()) return false;
  if (initPromise) return initPromise;
  initPromise = (async () => {
    try {
      const { AdMob } = await import("@capacitor-community/admob");
      await AdMob.initialize({
        initializeForTesting: import.meta.env.DEV || !UNIT,
      });
      try {
        await AdMob.requestTrackingAuthorization();
      } catch {
        /* android / denied */
      }
      initialized = true;
      track(AnalyticsEvents.AD_READY, {
        network: "capacitor",
        unit: getRewardedUnitId() ? 1 : 0,
        testing: import.meta.env.DEV || !UNIT ? 1 : 0,
      });
      return true;
    } catch (e) {
      track(AnalyticsEvents.AD_ERROR, {
        message: `init:${String(e).slice(0, 60)}`,
      });
      initialized = false;
      return false;
    }
  })();
  return initPromise;
}

export type NativeRewardResult = {
  rewarded: boolean;
  error?: string;
};

export async function showNativeRewarded(placement: string): Promise<NativeRewardResult> {
  if (!isNativePlatform()) {
    return { rewarded: false, error: "not_native" };
  }
  const ok = await initNativeAdMob();
  if (!ok) return { rewarded: false, error: "admob_init_failed" };

  const adId = getRewardedUnitId();
  if (!adId) return { rewarded: false, error: "no_unit_id" };

  try {
    const { AdMob } = await import("@capacitor-community/admob");
    await AdMob.prepareRewardVideoAd({
      adId,
      isTesting: import.meta.env.DEV || !UNIT,
    });
    // Resolves with reward item when user earns reward; rejects / fails otherwise
    const reward = await AdMob.showRewardVideoAd();
    const rewarded = Boolean(reward);
    if (rewarded) {
      track(AnalyticsEvents.AD_REWARD, { placement, network: "capacitor" });
    } else {
      track(AnalyticsEvents.AD_SKIP, { placement, network: "capacitor" });
    }
    return { rewarded };
  } catch (e) {
    const message = String(e).slice(0, 80);
    if (/cancel|dismiss|closed/i.test(message)) {
      track(AnalyticsEvents.AD_SKIP, { placement, network: "capacitor" });
      return { rewarded: false, error: "dismissed" };
    }
    track(AnalyticsEvents.AD_ERROR, { placement, message });
    return { rewarded: false, error: message };
  }
}

export function isNativeAdMobReady(): boolean {
  return initialized && isNativePlatform();
}
