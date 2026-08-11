# Phases A→E Implementation · v3.73.0

Code: `src/game/systems/phasesAtoEV373.ts`  
UI: Home **PHASES A→E** panel  
Backlog: `docs/DEV_BACKLOG_REVENUE_PATH.md`  
Plan: `docs/REAL_PATH_TO_500K_1M.md`

## What shipped in product

| Phase | In code | Still external |
|-------|---------|----------------|
| **A Ship** | freeze, build path, capacitor, IAP catalog, ads service, analytics, privacy hooks, boot | TestFlight/Play submit, real devices |
| **B Soft** | geo order, listing assets path, KPI paste board, creative briefs | Real installs, UA $ |
| **C Mon** | fair SKUs, remote timing, rewarded-only policy | Live receipts |
| **D Ops** | week plan, race/liveops tools | Human operator |
| **E Scale** | gates + geo ladder + revenue gap | UA spend after GO B |

## GO status (no live data)

- A: product GO* (submit still external)
- B: **NO-GO** until live D1/D7
- C: code ready
- D: tools ready
- E: **locked**

## Commands for developers

```bash
npm run typecheck
npm run build
npm run ship:check
npm run build:native   # web assets + cap sync
npm run cap:ios
npm run cap:android
```

## Env (native mon)

```
VITE_ADMOB_APP_ID=
VITE_ADMOB_REWARDED_UNIT=
VITE_FIREBASE_*   # existing firebase config
```

## Honest

Phases A–E **framework is live in app**.  
**Money is not.** Execute external tasks in order.
