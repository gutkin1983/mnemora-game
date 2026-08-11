# Firebase Analytics — setup & events

## 1. Console setup (5 min)

1. Open [Firebase Console](https://console.firebase.google.com/) → create/select project  
2. **Add app → Web** → copy config  
3. Enable **Google Analytics** for the project (GA4 property)  
4. In GA4: **Admin → Data streams → Web** → note **Measurement ID** (`G-XXXX`)  
5. Optional: **DebugView** for live QA  

## 2. Env keys

Copy to `.env.local` / Vercel / CI:

```bash
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=your.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project
VITE_FIREBASE_APP_ID=1:...:web:...
VITE_FIREBASE_MEASUREMENT_ID=G-XXXXXXXX
VITE_FIREBASE_STORAGE_BUCKET=your.appspot.com   # optional
VITE_FIREBASE_MESSAGING_SENDER_ID=...           # optional
VITE_FIREBASE_DEBUG=1                           # DebugView helper
VITE_ANALYTICS_DEBUG=1                          # console logs
```

Without keys the game still runs — events go to browser console only.

## 3. Code integration (already in build)

| File | Role |
|------|------|
| `src/lib/analytics/firebase.ts` | SDK init, consent, logEvent |
| `src/lib/analytics/index.ts` | `track`, `initAnalytics`, queue flush |
| `src/lib/analytics/events.ts` | Event names |
| `GameApp.tsx` | Init + privacy consent gate |
| `engine.ts` | run/stage/death KPI events |

**Consent:** collection starts after user taps **I understand · Play** (`revoxel-privacy-v1`).

## 4. Key events

`session_start`, `app_open`, `screen_view`, `run_start`, `stage_enter`, `stage_clear`, `boss_kill`, `level_up`, `treasure_open`, `run_end`, `hangar_upgrade`, `skin_unlock`, `weapon_equip`, `ad_*`, `iap_*`, `first_purchase`

## 5. Verify

1. Set env keys, restart `npm run dev`  
2. Open game with `?firebase_debug=1`  
3. Accept privacy → play one stage  
4. Firebase Console → **Analytics → DebugView** — see events in <1 min  

## 6. Production

- Set same `VITE_FIREBASE_*` on Vercel / CI build  
- Do **not** ship empty keys if you need paid UA attribution  
- Link GA4 to Google Ads / MMP as needed  
