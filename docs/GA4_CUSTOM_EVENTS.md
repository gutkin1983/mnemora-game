# GA4 Custom Events · REVOXEL NEON

Code source of truth: `src/lib/analytics/ga4CustomEvents.ts`

## 1. What is configured in code

| Item | Count | Module |
|------|------:|--------|
| Custom events catalog | ~45 | `GA4_CUSTOM_EVENTS` |
| Conversion candidates | ~12 | `GA4_CONVERSION_EVENTS` |
| Event dimensions | 18 | `GA4_EVENT_PARAM_DIMENSIONS` |
| Custom metrics | 6 | `GA4_CUSTOM_METRICS` |
| User properties | 8 | `GA4_USER_PROPERTIES` |

Helpers: `Ga4.echoUse()`, `trackGa4Custom("stage_clear", {…})`, `ga4SetupChecklist()`.

## 2. Console steps (once per GA4 property)

### A. Custom dimensions (event scope)
**Admin → Data display → Custom definitions → Create custom dimensions**

Register each from `GA4_EVENT_PARAM_DIMENSIONS` (stage, boss_id, weapon, market, build, …).

### B. Custom metrics
Create metrics for: `boss_ttk_sec`, `session_min_avg`, `runs`, `deaths`, `value`.

### C. User properties
**Admin → Custom definitions → Custom dimensions → User scope**  
soft_market, green_light, install_day, stage_max, build, locale.

### D. Mark conversions
**Admin → Events →** toggle **Mark as conversion** for:

- `first_play`
- `ftue_complete`
- `stage_clear` (optional — high volume)
- `boss_intro`
- `boss_kill`
- `echo_use`
- `return_hook_claim`
- `day1_return`
- `day7_return`
- `iap_purchase`
- `first_purchase`
- `soft_green_light`

### E. Audiences (recommended)
1. **Echo adopters** — `echo_use` ≥ 1  
2. **Boss1 reachers** — `boss_intro`  
3. **Shop browsers** — `iap_view`  
4. **Soft green** — user prop `green_light = yes`

## 3. Event categories

| Category | Examples |
|----------|----------|
| lifecycle | app_open, session_start, first_play, ftue_complete |
| core_loop | run_start, stage_clear, level_up, ability_pick, run_end |
| combat | boss_*, echo_use, mode_swap, player_death, revive |
| meta | hangar_upgrade, skin_unlock, weapon_equip |
| mon | shop_open, iap_*, ad_* |
| retention | day1_return, return_hook_claim, daily_claim |
| liveops | liveops_claim, crisis_optin, featured_front |
| kpi | kpi_snapshot, soft_kpi, soft_green_light |

## 4. Naming rules (enforced in code)

- snake_case, ≤40 characters  
- ≤25 parameters per event  
- param keys ≤40, values ≤100  
- reserved names prefixed with `rv_` (except intentional `session_start` / `screen_view`)

## 5. Verify

```
?firebase_debug=1&analytics_debug=1
```

Console: `[ga4:custom] echo_use {…}`  
DebugView: same names within ~1 min after privacy accept.

## 6. Funnels (Explorations)

1. session_start → first_play → stage_clear → boss_intro → boss_kill  
2. first_play → echo_use → stage_clear  
3. first_play → shop_open → iap_view → iap_click → iap_purchase  
4. stage_clear → return_hook_claim → session_start (D1)

## 7. BigQuery (optional)

Link GA4 → BigQuery; query `event_params` for `stage`, `market`, `weapon`.
