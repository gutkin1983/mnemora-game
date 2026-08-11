/**
 * Call once from client entry / GameApp mount.
 */
import { bootstrapCapacitor, isNativePlatform } from "./capacitor";
import { initNativeAdMob } from "./admob";
import { initNativeIap } from "./iap";
import { initAds } from "../monetization/ads";
import { IAP_CATALOG } from "../monetization/iap";

let started = false;

export async function startNativeServices(): Promise<void> {
  if (typeof window === "undefined" || started) return;
  started = true;

  await bootstrapCapacitor();
  await initAds();

  if (isNativePlatform()) {
    await initNativeAdMob();
    const skus = IAP_CATALOG.flatMap((p) => [p.storeSkuIos, p.storeSkuAndroid]).filter(
      Boolean,
    ) as string[];
    await initNativeIap(skus);
  }
}
