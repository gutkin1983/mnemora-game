# IAP Native Proof · v3.22.0 (P2)

## Scope
Documented path for **real** StoreKit (iOS) / Play Billing (Android) on Capacitor build. Web remains sandbox.

## Product IDs (match skins / weapons / BP)
| Product | Platform id | Lane |
|---------|-------------|------|
| Apex Legend M | `skin_apex_m` | IAP skin |
| Apex Legend F | `skin_apex_f` | IAP skin |
| Remove Ads | `remove_ads` | QoL |
| BP Premium | `bp_premium` | Pass |
| Gem pack S/M/L | `gems_100` / `gems_500` / `gems_1200` | Currency |

## Capacitor plugins
```bash
npm i @capacitor-community/in-app-purchases
# or @capgo/native-purchases
npx cap sync
```

## Proof checklist (publisher)
1. [ ] App Store Connect / Play Console products created with **same ids**
2. [ ] Sandbox Apple tester / Play license tester purchase succeeds
3. [ ] Receipt validated (server or store kit local)
4. [ ] `removeAds` / skin unlocks persist after reinstall (restore purchases)
5. [ ] Analytics: `iap_success`, `iap_fail`, `iap_restore`
6. [ ] No energy soft-lock without network

## Web sandbox
`doSkin` / IAP buttons grant locally with toast "Sandbox IAP" — never claim production.

## Code touchpoints
- `src/game/skins.ts` — `iapId` on apex skins
- `GameApp` shop IAP tab
- Capacitor bridge (native only) — wire `purchase` / `restore` in native shell
