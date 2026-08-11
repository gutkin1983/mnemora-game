# Growth 1–4 · MNEMORA v3.47.1

| # | Feature | Where |
|---|---------|--------|
| 1 | **Boss Signature Teach** | `boss_intro` — 3 silent icons + tip |
| 2 | **Fashion Runway Live** | Shop strip + share card + weekly claim ◆ |
| 3 | **Fair Meter** | Hangar — play power % · looks 0% combat |
| 4 | **Echo mid-run toast** | In-run when ≥2 echo kills |

## Code
- `src/game/systems/growthPack1234.ts`
- engine: boss teach on intro, echo toast timers
- GameApp: UI for all four

## QA
1. Reach stage 5 boss → 3 icons (DODGE / DASH / PUNISH variants)
2. Shop → ENTER LOOK → SHARE LOOK card
3. Hangar → FAIR METER bar · tap for trust line
4. Dash + multi-kill → cyan ECHO LIVE toast mid-run
