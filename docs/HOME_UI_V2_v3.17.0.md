# Home UI v2 · REVOXEL NEON 3.17.0

**Build:** `home-ui-v2`  
**Screenshots:** `screenshots/home-v2/phone.png`, `tablet.png`

## Problems (before)

- Too many stacked chips (USP, crisis, version, dual chapter stars, dailies, BP…)
- Primary action buried under walls of meta text
- Duplicate chapter / daily UI
- Emoji-heavy nav without icon system
- Hard to scan in 3 seconds (parents / casual)

## Hierarchy (after)

```text
[ ₿ coins · ◆ gems ]              [ DAILY? · settings ]
           REVOXEL · NEON
        [ Hero duo stage + next boss ]
     [ One card: dailies + free play + BP ]
              [ chapter stars ]
──────────────── dock ────────────────
         [ CONTINUE if any ]
            ▶ PLAY FREE
         [ CLAIM DAILY if ready ]
     [ CHAPTER · 5-MIN · RUSH · DAILY ]
     [ CLAIM · BP · HANGAR · SHOP ]
        [ More: calendar / drill / goals ]
```

## Changes

| Area | Change |
|------|--------|
| Layout | Hero + one status card + sticky dock |
| Icons | Lucide (`Play`, `ShoppingBag`, `Wrench`, …) |
| Removed | WHY REVOXEL billboard, duplicate chips, version spam |
| Dailies | Progress bars inside single card |
| Modes | 4 secondary modes, drill under “More” |
| A11y | 44px+ targets, safe-area, reduced-motion for PLAY pulse |

## What’s next (product backlog after home)

1. **FTUE 60s** first-run coach  
2. **Push notifications** daily reset (native)  
3. **Art atlases** commercial pass  
4. Soft launch CA/AU + real D1/D7  
5. Shop visual polish pass (same hierarchy rules)  
