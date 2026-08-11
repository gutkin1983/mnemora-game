/**
 * Capacitor IAP via @capgo/native-purchases
 * Fallback: legacy Plugins.InAppPurchase bridge
 */
import { isNativePlatform, getPlatform } from "./capacitor";
import { AnalyticsEvents, track } from "../analytics";

export type NativePurchaseResult = {
  ok: boolean;
  productId: string;
  transactionId?: string;
  error?: string;
  network: "storekit" | "play" | "none";
};

let productsReady = false;

export async function initNativeIap(productIds: string[]): Promise<boolean> {
  if (!isNativePlatform()) return false;
  try {
    const { NativePurchases } = await import("@capgo/native-purchases");
    // isBillingSupported
    const supported = await NativePurchases.isBillingSupported().catch(() => ({
      isBillingSupported: false,
    }));
    if (!supported?.isBillingSupported && getPlatform() === "android") {
      // still try get products
    }
    if (productIds.length) {
      await NativePurchases.getProducts({
        productIdentifiers: productIds,
      }).catch(() => undefined);
    }
    productsReady = true;
    return true;
  } catch {
    // try legacy plugin presence
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const p = (window as any).Capacitor?.Plugins?.InAppPurchase;
      productsReady = Boolean(p);
      return productsReady;
    } catch {
      return false;
    }
  }
}

export function isNativeIapAvailable(): boolean {
  return isNativePlatform() && productsReady;
}

export async function purchaseNativeSku(
  productId: string,
  storeSku: string,
): Promise<NativePurchaseResult> {
  if (!isNativePlatform()) {
    return { ok: false, productId, network: "none", error: "not_native" };
  }

  const network = getPlatform() === "ios" ? "storekit" : "play";

  track(AnalyticsEvents.IAP_CLICK, { product_id: productId, sku: storeSku });

  // Prefer @capgo/native-purchases
  try {
    const { NativePurchases, PURCHASE_TYPE } = await import("@capgo/native-purchases");
    const result = await NativePurchases.purchaseProduct({
      productIdentifier: storeSku,
      productType: PURCHASE_TYPE?.INAPP ?? ("inapp" as never),
      quantity: 1,
    });
    track(AnalyticsEvents.IAP_PURCHASE, {
      product_id: productId,
      network,
      sku: storeSku,
    });
    return {
      ok: true,
      productId,
      transactionId: (result as { transactionId?: string })?.transactionId,
      network,
    };
  } catch (e1) {
    // Legacy bridge
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const IAP = (window as any).Capacitor?.Plugins?.InAppPurchase as
        | { purchase: (o: { productId: string }) => Promise<{ productId: string }> }
        | undefined;
      if (IAP) {
        await IAP.purchase({ productId: storeSku });
        track(AnalyticsEvents.IAP_PURCHASE, {
          product_id: productId,
          network,
          sku: storeSku,
          legacy: 1,
        });
        return { ok: true, productId, network };
      }
    } catch (e2) {
      const message = String(e2).slice(0, 80);
      track(AnalyticsEvents.IAP_ERROR, { product_id: productId, message });
      return { ok: false, productId, network, error: message };
    }
    const message = String(e1).slice(0, 80);
    // User cancel is not always an error
    if (/cancel|user.?cancel|purchase.?cancelled/i.test(message)) {
      return { ok: false, productId, network, error: "cancelled" };
    }
    track(AnalyticsEvents.IAP_ERROR, { product_id: productId, message });
    return { ok: false, productId, network, error: message };
  }
}

export async function restoreNativePurchases(): Promise<{ ok: boolean; error?: string }> {
  if (!isNativePlatform()) return { ok: false, error: "not_native" };
  try {
    const { NativePurchases } = await import("@capgo/native-purchases");
    await NativePurchases.restorePurchases();
    track(AnalyticsEvents.IAP_PURCHASE, { restore: 1 });
    return { ok: true };
  } catch (e) {
    return { ok: false, error: String(e).slice(0, 80) };
  }
}
