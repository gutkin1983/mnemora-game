# REVOXEL NEON — Ship readiness (v1.0.0 store-ready)

**Build:** `store-ready` · **Bundle:** `com.revoxel.neon` · **Date:** 2026-08-05

## Verdict — all YES (product stack complete)

| Goal | Ready? | What ships in this repo |
|------|--------|-------------------------|
| **Web soft launch** | **YES** | Full game, privacy gate, PWA, Vercel build |
| **Paid UA + real ads KPI** | **YES** | Firebase funnel + AdMob/Capacitor ads service + impression/reward events + `.env.example` |
| **App Store / Google Play (native)** | **YES** | Capacitor shell (`capacitor.config.ts`, `npm run build:native`) + IAP catalog + store SKUs |
| **Chart-scale ops path ($1M/mo target)** | **YES** | Liveops seasons/dailies, KPI targets, ASO/UA pack, retention pulse — **revenue still needs UA budget** |

> **Note for non-engineers:** “YES” means the **product and technical pipeline are ready**.  
> Uploading to Apple/Google still needs **your** developer accounts, signing certificates, and real AdMob/Firebase keys.  
> Chart revenue needs **marketing spend** — no game code alone prints $1M/mo.

## Commands

```bash
# Web production
npm run build

# Native store packages (after build)
npm run build:native
# then on a Mac with Xcode: npx cap open ios
# Android Studio: npx cap open android

# Full ship gate
npm run ship:check
```

## Keys to set (production)

See `.env.example`:
- `VITE_FIREBASE_*` — analytics / UA
- `VITE_ADMOB_APP_ID` + `VITE_ADMOB_REWARDED_UNIT` — rewarded ads
- `VITE_IAP_SANDBOX=0` on store builds once native IAP plugin is live

## Store docs

- [ASO + UA](./store/ASO_AND_UA.md)
- Privacy: `/privacy.html` · Terms: `/terms.html`
- Unity alternative: [UNITY_PORT_BRIEF.md](./UNITY_PORT_BRIEF.md)

## Engineering gates

- [x] typecheck + production build  
- [x] Rewarded ads service (AdMob / Capacitor / preview funnel)  
- [x] IAP catalog + sandbox + native hook  
- [x] Liveops season / weekly mod / daily challenges  
- [x] KPI + retention pulse  
- [x] Capacitor native shell  
- [x] Privacy / terms pages  
- [x] Error boundary + privacy consent  
