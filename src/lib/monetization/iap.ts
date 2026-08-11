/**
 * In-app purchases — store-ready product catalog.
 * Lanes: gem packs (→ gem skins), remove ads, BP, starter, premium skins M/F + duo.
 */
import { AnalyticsEvents, track } from "../analytics";
import { isNativePlatform, purchaseNativeSku, initNativeIap, restoreNativePurchases } from "../native";
import type { MetaSave, SkinId } from "../../game/types";
import { saveMeta, unlockSkinGrant } from "../../game/meta";

export type IapProductId =
  | "gems_s"
  | "gems_m"
  | "gems_l"
  | "remove_ads"
  | "bp_premium"
  | "starter_pack"
  | "skin_apex_m"
  | "skin_apex_f"
  | "skin_apex_duo"
  | "skin_runway_pack"
  | "trail_cyan"
  | "trail_rose"
  | "trail_gold";

export type IapProduct = {
  id: IapProductId;
  title: string;
  blurb: string;
  priceUsd: number;
  storeSkuIos: string;
  storeSkuAndroid: string;
  gems?: number;
  coins?: number;
  removeAds?: boolean;
  bpPremium?: boolean;
  /** skins unlocked on purchase */
  skins?: SkinId[];
  /** cosmetic echo trail id */
  echoTrail?: string;
};

export const IAP_CATALOG: IapProduct[] = [
  {
    id: "trail_cyan",
    title: "Cyan Memory Trail",
    blurb: "Echo ghost trail · cosmetic only · Looks ≠ Power",
    priceUsd: 2.99,
    storeSkuIos: "com.mnemora.game.trail_cyan",
    storeSkuAndroid: "trail_cyan",
    echoTrail: "cyan",
    coins: 100,
  },
  {
    id: "trail_rose",
    title: "Rose Afterimage Trail",
    blurb: "Desire trail for your Echo · no combat power",
    priceUsd: 4.99,
    storeSkuIos: "com.mnemora.game.trail_rose",
    storeSkuAndroid: "trail_rose",
    echoTrail: "rose",
    coins: 200,
  },
  {
    id: "trail_gold",
    title: "Gold Echo Trail",
    blurb: "Premium ghost FX · identity, not stats",
    priceUsd: 7.99,
    storeSkuIos: "com.mnemora.game.trail_gold",
    storeSkuAndroid: "trail_gold",
    echoTrail: "gold",
    coins: 400,
    gems: 40,
  },
  {
    id: "skin_runway_pack",
    title: "Runway Fashion Pack",
    blurb: "Unlock Runway Ace M + F couture suits",
    priceUsd: 4.99,
    storeSkuIos: "com.mnemora.game.skin_runway",
    storeSkuAndroid: "skin_runway_pack",
    coins: 0,
    gems: 0,
    skins: ["male_runway", "female_runway"],
    removeAds: false,
  },
  {
    id: "gems_s",
    title: "Gem Pouch",
    blurb: "◆80 + soft coins — buy Void skins",
    priceUsd: 0.99,
    storeSkuIos: "com.mnemora.game.gems_s",
    storeSkuAndroid: "gems_s",
    gems: 80,
    coins: 200,
  },
  {
    id: "gems_m",
    title: "Gem Crate",
    blurb: "Best value · unlock gem cosmetics",
    priceUsd: 4.99,
    storeSkuIos: "com.mnemora.game.gems_m",
    storeSkuAndroid: "gems_m",
    gems: 500,
    coins: 1200,
  },
  {
    id: "gems_l",
    title: "Gem Vault",
    blurb: "Whale pack · gems + coins",
    priceUsd: 9.99,
    storeSkuIos: "com.mnemora.game.gems_l",
    storeSkuAndroid: "gems_l",
    gems: 1200,
    coins: 3000,
  },
  {
    id: "remove_ads",
    title: "Remove Ads",
    blurb: "No interstitial · rewards still optional",
    priceUsd: 2.99,
    storeSkuIos: "com.mnemora.game.remove_ads",
    storeSkuAndroid: "remove_ads",
    removeAds: true,
  },
  {
    id: "bp_premium",
    title: "Season Pass",
    blurb: "Premium battle pass track",
    priceUsd: 4.99,
    storeSkuIos: "com.mnemora.game.bp_premium",
    storeSkuAndroid: "bp_premium",
    bpPremium: true,
    coins: 400,
  },
  {
    id: "starter_pack",
    title: "Starter Pack",
    blurb: "One-time after Boss 1 · gems + coins + remove-ads trial value · cosmetics fuel",
    priceUsd: 1.99,
    storeSkuIos: "com.mnemora.game.starter",
    storeSkuAndroid: "starter_pack",
    gems: 220,
    coins: 1500,
  },
  {
    id: "skin_apex_m",
    title: "Apex Legend · Male",
    blurb: "Premium male suit (cosmetic)",
    priceUsd: 2.99,
    storeSkuIos: "com.mnemora.game.skin_apex_m",
    storeSkuAndroid: "skin_apex_m",
    skins: ["male_apex"],
  },
  {
    id: "skin_apex_f",
    title: "Apex Legend · Female",
    blurb: "Premium female suit (cosmetic)",
    priceUsd: 2.99,
    storeSkuIos: "com.mnemora.game.skin_apex_f",
    storeSkuAndroid: "skin_apex_f",
    skins: ["female_apex"],
  },
  {
    id: "skin_apex_duo",
    title: "Apex Duo Bundle",
    blurb: "Both Apex suits · save vs single",
    priceUsd: 4.49,
    storeSkuIos: "com.mnemora.game.skin_apex_duo",
    storeSkuAndroid: "skin_apex_duo",
    skins: ["male_apex", "female_apex"],
    gems: 40,
  },
];

export type PurchaseResult = {
  ok: boolean;
  productId: IapProductId;
  network: "storekit" | "play" | "web_checkout" | "sandbox";
  meta?: MetaSave;
  error?: string;
};

function applyProduct(meta: MetaSave, p: IapProduct): MetaSave {
  let next: MetaSave = {
    ...meta,
    bankCoins: meta.bankCoins + (p.coins ?? 0),
    gems: (meta.gems ?? 0) + (p.gems ?? 0),
    removeAds: meta.removeAds || Boolean(p.removeAds),
    bpPremium: meta.bpPremium || Boolean(p.bpPremium),
    starterPackBought: meta.starterPackBought || p.id === "starter_pack",
    echoTrail: p.echoTrail || meta.echoTrail,
    unlockedTrails: Array.from(new Set([...(meta.unlockedTrails || []), ...(p.echoTrail ? [p.echoTrail] : [])])),
    starterPackSeen: meta.starterPackSeen || p.id === "starter_pack",
  };
  if (p.skins?.length) {
    for (const sid of p.skins) {
      next = unlockSkinGrant(next, sid, sid === p.skins[0]);
    }
  }
  saveMeta(next);
  return next;
}

/** Purchase product — native store when available, else sandbox grant. */
export async function purchaseProduct(
  meta: MetaSave,
  productId: IapProductId,
): Promise<PurchaseResult> {
  const product = IAP_CATALOG.find((p) => p.id === productId);
  if (!product) return { ok: false, productId, network: "sandbox", error: "unknown_product" };

  track(AnalyticsEvents.IAP_CLICK, {
    product_id: productId,
    price_usd: product.priceUsd,
  });

  // Native Capacitor IAP (@capgo/native-purchases)
  if (isNativePlatform()) {
    const sku =
      typeof navigator !== "undefined" && /iphone|ipad|ios/i.test(navigator.userAgent)
        ? product.storeSkuIos
        : product.storeSkuAndroid;
    await initNativeIap([product.storeSkuIos, product.storeSkuAndroid].filter(Boolean) as string[]);
    const res = await purchaseNativeSku(productId, sku);
    if (res.ok) {
      const next = applyProduct(meta, product);
      track(AnalyticsEvents.IAP_PURCHASE, {
        product_id: productId,
        price_usd: product.priceUsd,
        network: res.network,
      });
      try {
        const k = "revoxel_first_purchase";
        if (!localStorage.getItem(k)) {
          localStorage.setItem(k, "1");
          track(AnalyticsEvents.FIRST_PURCHASE, {
            product_id: productId,
            value: product.priceUsd,
            currency: "USD",
          });
        }
      } catch { /* */ }
      return { ok: true, productId, network: res.network === "none" ? "sandbox" : res.network, meta: next };
    }
    if (res.error && res.error !== "cancelled") {
      track(AnalyticsEvents.IAP_ERROR, { product_id: productId, message: res.error });
    }
    // On native, do not sandbox-grant in production
    if (!import.meta.env.DEV) {
      return { ok: false, productId, network: res.network === "none" ? "sandbox" : res.network, error: res.error ?? "purchase_failed" };
    }
  }

  // Production honesty: sandbox free-grant only in DEV or explicit VITE_IAP_SANDBOX=1
  const sandboxOn =
    import.meta.env.VITE_IAP_SANDBOX === "1" ||
    (import.meta.env.DEV && import.meta.env.VITE_IAP_SANDBOX !== "0");
  if (!sandboxOn) {
    track(AnalyticsEvents.IAP_ERROR, {
      product_id: productId,
      message: "store_required_prod",
    });
    return {
      ok: false,
      productId,
      network: "web_checkout",
      error: "Connect App Store / Play Billing — sandbox grants disabled in production",
    };
  }

  await new Promise((r) => setTimeout(r, 400));
  const next = applyProduct(meta, product);
  track(AnalyticsEvents.IAP_PURCHASE, {
    product_id: productId,
    price_usd: product.priceUsd,
    network: "sandbox",
  });
  // first_purchase only once
  try {
    const k = "revoxel_first_purchase";
    if (!localStorage.getItem(k)) {
      localStorage.setItem(k, "1");
      track(AnalyticsEvents.FIRST_PURCHASE, {
        product_id: productId,
        value: product.priceUsd,
        currency: "USD",
      });
    }
  } catch {
    /* ignore */
  }
  return { ok: true, productId, network: "sandbox", meta: next };
}

/** Restore StoreKit / Play purchases (native only). */
export async function restorePurchases(
  meta: MetaSave,
): Promise<{ ok: boolean; meta: MetaSave; error?: string; network?: string }> {
  if (!isNativePlatform()) {
    return {
      ok: false,
      meta,
      error: "Restore on device build (StoreKit / Play)",
      network: "web",
    };
  }
  try {
    const res = await restoreNativePurchases();
    if (!res.ok) {
      return { ok: false, meta, error: res.error ?? "restore_failed", network: "native" };
    }
    // Soft re-apply durable flags already on meta (removeAds / bp / apex skins)
    // Production: receipt validation server should set flags; client keeps owned state.
    track(AnalyticsEvents.IAP_PURCHASE, { product_id: "restore_all", network: "native" });
    return { ok: true, meta, network: "native" };
  } catch (e) {
    return { ok: false, meta, error: String(e).slice(0, 80), network: "native" };
  }
}
