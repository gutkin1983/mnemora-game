# Unity Firebase drop-in — REVOXEL NEON

Copy this folder to:

```
Assets/Scripts/Analytics/
```

## Setup order
1. Read `docs/FIREBASE_UNITY_SETUP.md`
2. Create Firebase iOS + Android apps
3. Drop `google-services.json` + `GoogleService-Info.plist` into `Assets/`
4. Import Firebase Analytics Unity SDK (+ Crashlytics optional)
5. Add scripting define: `FIREBASE_ANALYTICS` (and `FIREBASE_CRASHLYTICS` if used)
6. Add empty GameObject on Boot scene + `AnalyticsBootstrap`
7. Call `GameAnalytics.*` from game flow

## Files
| File | Purpose |
|------|---------|
| AnalyticsEvents.cs | Event name constants (= web) |
| IAnalytics.cs | Interface |
| FirebaseAnalyticsService.cs | Production sink |
| DebugAnalyticsService.cs | Editor / fallback |
| GameAnalytics.cs | Typed API |
| AnalyticsBootstrap.cs | Init + DontDestroyOnLoad |

## Event contract
Must match `src/lib/analytics/events.ts` and web prototype.
