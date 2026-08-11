# Device AdMob / IAP proof checklist

Web mon QA smoke is **not** store proof. Use this on TestFlight / Play Internal.

## Soft launch (web + code)

1. Open app → version chip → **RUN MON QA SMOKE** → mon gate green  
2. `node scripts/death-e2e.mjs`  
3. Env: `VITE_FIREBASE_*`, `VITE_ADMOB_*`, `VITE_IAP_SANDBOX=0`  

## Device proof (required for scale)

| Step | iOS | Android |
|------|-----|---------|
| 1 | `npm run build` + Capacitor sync | same |
| 2 | TestFlight build | Internal testing track |
| 3 | Rewarded ad completes | Rewarded ad completes |
| 4 | Sandbox IAP purchase | License test IAP |
| 5 | Crashlytics non-fatal test | same |
| 6 | Set `VITE_DEVICE_MON_PROOF=1` in CI env for store build **only after** steps 3–5 pass | same |

## Commands

```bash
node scripts/device-mon-check.mjs
npx cap sync ios   # after prepare-native
npx cap sync android
```

Mark proof only after human QA signs off — never auto-green scale from web alone.
