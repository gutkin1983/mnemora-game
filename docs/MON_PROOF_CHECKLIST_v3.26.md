# Device monetization proof · soft launch gate

## Checklist

- [ ] SKUs created iOS App Store Connect + Google Play
- [ ] Sandbox purchase iOS (gems or Runway pack)
- [ ] Sandbox purchase Android
- [ ] Restore Purchases (Shop → STORE)
- [ ] Rewarded ad fill on device
- [ ] Remove-ads persists after kill app
- [ ] Firebase `iap_purchase` + `first_purchase` events

## In-app

Hangar → **DEVICE MON PROOF** expandable list (same items).

## SKUs (code)

| id | iOS sku (example) | Android |
|----|-------------------|---------|
| gems_s/m/l | com.revoxel.neon.gems_* | gems_* |
| remove_ads | … | … |
| skin_runway_pack | com.revoxel.skin_runway | skin_runway_pack |
| skin_apex_m/f/duo | … | … |

Wire real product IDs before production; sandbox grants only when `VITE_IAP_SANDBOX=1` or DEV.
