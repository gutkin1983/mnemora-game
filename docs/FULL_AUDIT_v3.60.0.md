# Full Multi-Lens Audit · MNEMORA v3.60.0

**Date:** 2026-08-09T08:56:31.277Z  
**Overall: 7.69/10** · Console errors: 0  
**Code:** GameApp 7082 · engine 5685 · systems 72

## Method (non-standard angles)
- first60
- combat
- mon_ethics
- meta
- ops
- systems_api
- a11y
- inversion
- red_team
- retention_funnel
- persona_spot
- tech_debt

## Scorecard
| Lens | Score |
|------|------:|
| first60 | 6.1 |
| combat | 7.6 |
| mon | 9.1 |
| art | 7.3 |
| meta | 7.2 |
| ops | 8.6 |
| a11y | 8 |
| retention | 7.8 |
| tech | 6.8 |
| competitive | 7.5 |
| identity | 8.9 |
| publisher_ready | 7.4 |

## Persona spot
- ph_f: 8.2
- ph_m: 8
- mom: 6.2
- whale_skeptic: 8.5

## Findings by severity

### P0 (4)
- **[first60] Home cognitive overload** — 40 meta tokens visible → _Quiet default: max 2 meta cards + PLAY_
- **[inversion] What kills D1: confused home** — Many simultaneous systems (soft, week1, ritual, ops, cards) → _Default Quiet Home ON for new users_
- **[inversion] What kills conversion: art still < Habby** — art_desire ~7.3 vs A2 ~8.8 → _1 production hero+boss pass post soft signal_
- **[funnel] Install → Play friction** — Modals/cards before PLAY → _Governor: only ritual OR week1 tip, never both stack_

### P1 (8)
- **[first60] Home vertical essay** — 119 text lines → _Collapse Week1/soft into single strip_
- **[systems_bloat] Feature pack sprawl** — 10 packs loaded in audit sample → _Freeze new packs; consolidate HUD governors_
- **[inversion] What kills D7: predictable rooms** — Chapter beats exist but content volume thin → _1 unique elite mechanic per chapter only_
- **[inversion] What kills trust: future power creep mon** — Soft packs ok now → _Hard lock: no damage IAP forever + Fair Meter audit_
- **[red_team] Publisher DD: single-dev codebase risk** — GameApp 7k+ LOC · engine 5k+ · 70+ systems → _Module map + kill unused packs_
- **[funnel] Play → Boss S1 teach** — Boss set-piece exists; teach may skip → _Force 1-line telegraph first boss always_
- **[funnel] Day0 → Day1 return** — Ritual+ember good → _Push copy only for nemesis/ember, not spam_
- **[tech_debt] GameApp monolith** — 7082 lines → _Split screens: Home, Shop, Hangar, RunHud_

### P2 (7)
- **[first60] Many sub-40px targets** — 16 small buttons → _Min 44px touch_
- **[combat] Memory dial not always visible** — no dial text → _Ensure dial after draft_
- **[red_team] IP: 'archero-like' ASO keyword risk** — listing keywords may include archero like → _Use 'one-thumb roguelite' not competitor trademarks in store_
- **[red_team] Analytics honesty** — local KPI ≠ live MMP → _Soft ops already warns; require UA paste before green_
- **[funnel] Payer path** — Starter local framing → _Show starter once after stage 3 clear only_
- **[tech_debt] Systems folder explosion** — 72 files → _Archive experimental packs behind flags_
- **[tech_debt] Engine size** — 5685 lines → _Extract AI/boss/stage modules_

### OK signals
- Core path present
- Canvas runs
- No obvious power P2W copy
- Fair meter visible
- Soft ops present
- UI Atelier a11y present

## Improvement plan (prioritized)

| Pri | ID | Title | Effort | Impact |
|-----|-----|-------|--------|--------|
| P0 | HOME-QUIET-DEFAULT | New users: Quiet Home ON + single meta strip | S | D1 |
| P0 | CTA-STICKY | Sticky PLAY / Return Ritual CTA above fold always | S | FTUE |
| P0 | CARD-GOVERNOR-V2 | Hard max 2 home cards (ritual XOR week1 tip) | S | Clarity |
| P1 | COMBAT-CHROME-MIN | Dial + HP + stage only mid-fight | S | Feel |
| P1 | BOSS-TEACH-FORCE | First boss always set-piece + 1 telegraph line | M | D1 depth |
| P1 | ART-PROD-SLICE | Production hero m/f 4 frames OR one boss anim (post soft signal) | L | CVR |
| P1 | CHAPTER-ONE-MECH | One unique elite rule per chapter (not more systems) | M | D7 |
| P1 | HANGAR-FTUE | First hangar visit: only 1 upgrade path highlighted | S | Comprehension |
| P1 | LISTING-IP-SAFE | ASO keywords without competitor trademarks | S | Legal |
| P2 | SPLIT-GAMEAPP | Split GameApp screens (tech debt) | L | Dev speed |
| P2 | PACK-FREEZE | Freeze new feature packs; flag archive omega/deep10 UI | M | Stability |
| P2 | STARTER-TIMING | Starter offer only after stage 3 clear | S | IAP |

### Suggested sprints
1. **Sprint Q (quality/D1):** HOME-QUIET-DEFAULT · CTA-STICKY · CARD-GOVERNOR-V2 · COMBAT-CHROME-MIN · LISTING-IP-SAFE  
2. **Sprint R (retention):** BOSS-TEACH-FORCE · CHAPTER-ONE-MECH · HANGAR-FTUE · STARTER-TIMING  
3. **Sprint A (after soft data):** ART-PROD-SLICE · optional SPLIT-GAMEAPP  

### Freeze
- No new meta packs / reactors until Sprint Q ships  
- Soft markets PH→ID→BR unchanged  

## Honest bottom line
- **Identity + fair mon + ops** are product strengths.  
- **Home overload + art ceiling + monolith** are the real soft-launch risks.  
- Non-standard lenses agree: kill confusion first, not add features.

## Screenshots
`/workspace/screenshots/full-audit-v360/`
