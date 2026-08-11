# See also: [CAPACITOR.md](./CAPACITOR.md) for full Capacitor plugin setup.

# Native monetization + analytics — release checklist

## P0 required before store UA spend

### 1. Firebase Analytics
- [ ] Create Firebase project + web app
- [ ] Enable Google Analytics
- [ ] Set in `.env.production`:
  - `VITE_FIREBASE_API_KEY`
  - `VITE_FIREBASE_AUTH_DOMAIN`
  - `VITE_FIREBASE_PROJECT_ID`
  - `VITE_FIREBASE_APP_ID`
  - `VITE_FIREBASE_MEASUREMENT_ID`
- [ ] Run `npm run check:release` (must exit 0)

### 2. AdMob rewarded
- [ ] Create AdMob app + rewarded unit
- [ ] Set `VITE_ADMOB_APP_ID`, `VITE_ADMOB_REWARDED_UNIT`
- [ ] Capacitor shell: `@capacitor-community/admob`
- [ ] iOS ATT prompt before first ad
- [ ] GDPR / consent before ads + analytics

### 3. IAP
- [ ] Products: `coins_*`, `gems_*`, `remove_ads`, `bp_premium`
- [ ] Plugin: `@capgo/native-purchases` or `cordova-plugin-purchase`
- [ ] Production: `VITE_IAP_SANDBOX` unset (sandbox grants disabled)

### 4. Verify
```bash
npm run check:release
npm run build
# native: npx cap sync && open Xcode / Android Studio
```

Runtime probe: `probeNativeMonetization()` on home (`monReadinessLine()`).
