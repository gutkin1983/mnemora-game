# Firebase for KPI · REVOXEL NEON v3.42+

## 1. Create project (Firebase Console)

1. [console.firebase.google.com](https://console.firebase.google.com/) → **Add project**
2. Enable **Google Analytics** (GA4)
3. **Add app → Web** → register `revoxel-neon`
4. Copy config values into `.env.local`:

```bash
cp .env.example .env.local
# fill:
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=PROJECT.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=PROJECT
VITE_FIREBASE_APP_ID=1:....:web:....
VITE_FIREBASE_MEASUREMENT_ID=G-XXXXXXXX
VITE_FIREBASE_DEBUG=1
VITE_ANALYTICS_DEBUG=1
```

5. Restart dev server (`npm run dev`) so Vite picks env.

## 2. Code already wired

| Layer | File |
|-------|------|
| SDK init | `src/lib/analytics/firebase.ts` |
| Event names | `src/lib/analytics/events.ts` |
| Local KPI dash | `src/lib/analytics/kpiDash.ts` → emits to Firebase |
| Soft-country | `src/lib/analytics/softCountryKpi.ts` → dual-write GA4 |
| KPI bridge | `src/lib/analytics/firebaseKpi.ts` |
| Boot + consent | `GameApp.tsx` → `initAnalytics` + `pushKpiSnapshotToFirebase` |

**Consent:** events only after privacy accept (`revoxel-privacy-v1`).

## 3. Core KPI events (GA4)

| Event | When |
|-------|------|
| `session_start` | App open / consent |
| `first_play` | PLAY |
| `run_start` | Run begins |
| `stage_clear` | Room clear |
| `boss_intro` | Boss stage reach |
| `boss_kill` | Boss dead |
| `player_death` / `revive` | Death loop |
| `echo_use` | Echo Dash |
| `return_hook_claim` | Home claim |
| `liveops_claim` | Daily liveops |
| `shop_open` / `iap_view` | Mon surface |
| `kpi_snapshot` | Boot / manual / soft milestones |
| `soft_kpi` | Soft-country rates |
| `soft_green_light` | Soft UA green |

Also dual-write `soft_<event>` for easy DebugView filters.

## 4. GA4 custom definitions (register once)

**Admin → Custom definitions → Create custom dimension**

| Param | Name | Scope |
|-------|------|-------|
| `stage` | Stage | Event |
| `boss_id` | Boss ID | Event |
| `market` | Soft market | Event |
| `cohort` | Soft cohort | Event |
| `build` | App build | Event |
| `soft_market` | User soft market | User |
| `green_light` | Soft green light | User |
| `install_day` | Install day | User |

## 5. Recommended funnels (Explorations)

1. **FTUE → Boss1:** `session_start` → `first_play` → `stage_clear` → `boss_intro` → `boss_kill`
2. **Echo adoption:** `first_play` → `echo_use` → `stage_clear`
3. **Mon surface:** `first_play` → `shop_open` → `iap_view` → `iap_click`
4. **Return:** `stage_clear` → `return_hook_claim` → `session_start` (D1)

## 6. Soft-country markets

PH · ID · BR · TR · MX — auto-hint from `navigator.language`.

Gates (local + mirrored in `soft_kpi`):
- sessions ≥ 3
- echo use rate
- return days ≥ 2
- iap view seen

**Green light** event `soft_green_light` = OK for small UA test.

## 7. Verify (DebugView)

1. `.env.local` filled, server restarted  
2. Open `http://127.0.0.1:8080/?firebase_debug=1&analytics_debug=1`  
3. Accept privacy → PLAY → DASH → clear room  
4. Firebase Console → **Analytics → DebugView**  
5. Expect: `session_start`, `app_open`, `first_play`, `echo_use`, `kpi_snapshot`  
6. In-game: open KPI panel → **PUSH KPI SNAPSHOT TO FIREBASE**

Console without keys: `[fb-kpi:local]` / `[kpi:local]` logs still work.

## 8. Production (Vercel / CI)

Set the same `VITE_FIREBASE_*` as build env vars.  
Empty keys → game runs, `window.__REVOXEL_RELEASE_FAIL__ = "firebase_missing"`.

## 9. BigQuery (optional)

GA4 → BigQuery link for SQL on `kpi_snapshot` and funnels.

## 10. Privacy

- Analytics storage granted after consent  
- Ads storage denied by default  
- User can decline privacy → collection off  
