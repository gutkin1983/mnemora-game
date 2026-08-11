/**
 * Native monetization readiness probe.
 * Uses Capacitor core + optional AdMob / NativePurchases plugins.
 */
import { isNativePlatform, getPlatform } from "../native/capacitor";
import { isAdMobEnvReady, isNativeAdMobReady } from "../native/admob";
import { isNativeIapAvailable } from "../native/iap";
import { isFirebaseConfigured } from "../analytics/firebase";
import { isAdsConfigured } from "./ads";

export type NativeMonStatus = {
  isNative: boolean;
  platform: "ios" | "android" | "web";
  adsConfigured: boolean;
  admobPlugin: boolean;
  iapPlugin: boolean;
  firebaseConfigured: boolean;
  readyForStore: boolean;
  missing: string[];
};

export function probeNativeMonetization(): NativeMonStatus {
  const missing: string[] = [];
  const isNative = isNativePlatform();
  const platform = getPlatform();

  let admobPlugin = isNativeAdMobReady();
  let iapPlugin = isNativeIapAvailable();

  // Sync probe of module presence without init
  if (typeof window !== "undefined" && isNative) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const p = (window as any).Capacitor?.Plugins ?? {};
      if (p.AdMob) admobPlugin = true;
      if (p.NativePurchases || p.InAppPurchase || p.InAppPurchase2) iapPlugin = true;
    } catch {
      /* */
    }
  }

  // Web package presence (bundled) — developers can ship with plugins linked
  if (!admobPlugin) {
    try {
      // dynamic flag set after successful initNativeAdMob
      admobPlugin = false;
    } catch {
      /* */
    }
  }

  const adsConfigured = isAdsConfigured() || isAdMobEnvReady();
  const firebaseConfigured = isFirebaseConfigured();

  if (!adsConfigured) missing.push("VITE_ADMOB_APP_ID + VITE_ADMOB_REWARDED_UNIT");
  if (!firebaseConfigured) missing.push("VITE_FIREBASE_*");
  if (isNative && !admobPlugin) missing.push("AdMob plugin init (call bootstrap)");
  if (isNative && !iapPlugin) missing.push("NativePurchases plugin");

  const readyForStore =
    adsConfigured &&
    firebaseConfigured &&
    (!isNative || (admobPlugin && iapPlugin));

  return {
    isNative,
    platform,
    adsConfigured,
    admobPlugin,
    iapPlugin,
    firebaseConfigured,
    readyForStore,
    missing,
  };
}

export function tryAutoMarkNativeMonProof(): boolean {
  const s = probeNativeMonetization();
  if (s.isNative && s.readyForStore) {
    try {
      localStorage.setItem("revoxel-mon-qa-pass", "1");
      localStorage.setItem("revoxel-mon-qa-at", new Date().toISOString().slice(0, 19));
      localStorage.setItem("revoxel-mon-qa-detail", "native-ready-auto");
    } catch {
      /* */
    }
    return true;
  }
  return false;
}

export function monReadinessLine(): string {
  const s = probeNativeMonetization();
  if (s.readyForStore) return `Mon · ${s.platform.toUpperCase()} READY`;
  // always note crash layer is installed on client
  if (!s.isNative) {
    return s.missing.length
      ? `Mon · web · ${s.missing.length} env gap(s)`
      : "Mon · web preview";
  }
  return `Mon · ${s.platform} · ${s.missing.length} gap(s)`;
}
