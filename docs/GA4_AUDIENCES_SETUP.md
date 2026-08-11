# GA4 Audiences (event-based) · REVOXEL NEON

Source of truth: `src/lib/analytics/ga4Audiences.ts`  
Client mirror: `syncGa4Audiences()` → user props + `audience_join` events.

## 1. Create in GA4 Admin (one-time)

**Admin → Audiences → New audience → Create a custom audience**

Use the exact **GA4 name** from the table. Membership duration: **30 days** (90 for payers/D7).

### Priority list (create at least P1–P12)

| # | GA4 name | Include condition | Use |
|--:|----------|-------------------|-----|
| 1 | RV · All players | `session_start` ≥ 1 | Baseline |
| 2 | RV · FTUE complete | `first_play` ≥ 1 | Funnel |
| 3 | RV · Echo adopters | `echo_use` ≥ 1 | USP LAL |
| 4 | RV · Echo power users | `echo_use` ≥ 5 | Mastery |
| 5 | RV · Boss1 reachers | `boss_intro` ≥ 1 | Quality |
| 6 | RV · Boss1 killers | `boss_kill` ≥ 1 | High intent |
| 7 | RV · Shop browsers | `iap_view` OR `shop_open` ≥ 1 | Mon soft |
| 8 | RV · IAP clickers | `iap_click` ≥ 1 | Remarketing |
| 9 | RV · Payers | `iap_purchase` ≥ 1 | VIP / exclude prospecting |
| 10 | RV · Return hook claimers | `return_hook_claim` ≥ 1 | Retention |
| 11 | RV · Liveops claimers | `liveops_claim` ≥ 1 | Liveops |
| 12 | RV · D1 returners | `day1_return` ≥ 1 | UA quality |
| 13 | RV · D7 returners | `day7_return` ≥ 1 | Long-term |
| 14 | RV · Soft-country green light | user prop `green_light` = yes | Scale UA only if growing |
| 15 | RV · Soft market PH/ID/BR | `soft_market` = PH/ID/BR | Country split |
| 16 | RV · Mode swappers | `mode_swap` ≥ 1 | Weapon fantasy |
| 17 | RV · Death card sharers | `death_share` ≥ 1 | K-factor |
| 18 | RV · Crisis opt-in | `crisis_optin` ≥ 1 | Liveops depth |
| 19 | RV · Hangar investors | `hangar_upgrade` ≥ 1 | Meta |
| 20 | RV · Deep runners | `stage_clear` stage≥10 OR stage_max≥10 | Hardcore |
| 21 | RV · Rewarded ad watchers | `ad_reward` ≥ 1 | Ads |
| 22 | RV · Churn risk | first_play ≥1 AND NOT return_hook_claim | Win-back |
| 23 | RV · UA exclude (payers) | same as Payers — use as **exclusion** | Prospecting hygiene |

## 2. User properties used for audiences

Set automatically by `syncGa4Audiences` / KPI snapshot:

| Property | Values |
|----------|--------|
| `soft_market` | PH, ID, BR, TR, MX, XX |
| `green_light` | yes / no |
| `stage_max` | number string |
| `install_day` | yyyy-m-d |
| `aud_tags` | comma ids |
| `aud_echo_adopters` etc. | "1" / "0" |

Register these as **User-scoped custom dimensions** if not already.

## 3. Client behavior

| Trigger | Action |
|---------|--------|
| KPI snapshot (boot/consent/manual) | `syncGa4Audiences` |
| softTrack: first_play, echo_use, boss_*, return_hook, iap_view, liveops | `syncGa4Audiences` |
| First enter segment | event `audience_join` + user props |

## 4. Google Ads / UA wiring

1. Link GA4 property → Google Ads  
2. Import audiences (Echo adopters, Boss1, Soft green, D1)  
3. Prospecting: target lookalikes of **Boss1 killers** + **Echo adopters**  
4. Exclude **RV · UA exclude (payers)** from broad install  
5. Soft countries: PH/ID/BR audiences for bid splits  
6. Do **not** scale spend until **Soft-country green light** audience grows

## 5. Verify

1. `?analytics_debug=1` → play → echo → shop  
2. Console: `[ga4:audiences] … ['ftue_done','echo_adopters',…]`  
3. KPI panel shows current memberships  
4. DebugView: `audience_join` + user properties  

## 6. Suggested remarketing sequences

| Day | Audience | Message |
|-----|----------|---------|
| D0 | FTUE complete, not Echo | “Dash leaves an Echo” |
| D1 | Churn risk | Return hook ripe |
| D2 | Boss1 reachers not killers | “One more room” |
| D3 | Shop browsers non-payers | Fair starter kit |
| D7 | D1 returners not D7 | Liveops weekend |
