# Native release checklist (App Store / Play)

## One-time setup (publisher machine)

1. Apple Developer + App Store Connect app `com.revoxel.neon`
2. Google Play Console app `com.revoxel.neon`
3. Firebase iOS + Android apps → download `GoogleService-Info.plist` / `google-services.json`
4. AdMob app + rewarded unit → fill `.env` / CI secrets
5. Create IAP products matching `src/lib/monetization/iap.ts` SKUs

## Build pipeline

```bash
npm ci
# export VITE_* secrets
npm run build:native
npx cap add ios      # first time only
npx cap add android  # first time only
npx cap sync
npx cap open ios     # Archive → Upload
npx cap open android # Bundle → Play Console
```

## App Review notes (paste)

- Gameplay: one-thumb move, auto-fire, no account required  
- Ads: rewarded optional; free skip always  
- IAP: cosmetics/gems/season pass; restore purchases via store  
- Privacy policy URL required  

## TestFlight / internal track

1. Soft launch geos  
2. Validate ad_impression → ad_reward in Firebase DebugView  
3. Validate one sandbox IAP  
4. 48h crash-free before paid UA  
