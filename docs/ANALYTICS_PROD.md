# E1.3 Analytics production

## Code
- `src/lib/analytics` → Firebase when `VITE_FIREBASE_*` set
- Else debug ring buffer (dev)

## Setup
1. Firebase Console → Web app + GA4
2. Copy config into `.env` / CI secrets (never commit secrets)
3. Enable Crashlytics for native builds (separate native SDK step)
4. Verify DebugView with `?firebase_debug=1`

## Events to watch (soft)
- session_start / app_open
- echo_use / perfect_dash
- stage_clear / death
- iap_success / ad_reward
- day1_return (cohort)

## Done in sandbox
Wiring + docs. **Keys are external** — set before store traffic.
