# External Artist Brief — REVOXEL NEON · ART-1 / Path to 8.5

**Version:** 3.43.0  
**Style lock:** Neon Tactical Chibi (Option A+)  
**Source of truth:** `src/game/artBible.ts`  
**Reference pack in build:** `public/ui/title-duo-art1.png`, `public/sprites/art-pass-v343/`, `public/shop/weapons_v3/`

---

## 1. Goal

Close **art desire gap** vs Archero 2 / Soul Knight without leaving hybrid-casual room shooter.

| Metric | Now | Target after this brief |
|--------|-----|-------------------------|
| Art desire (playtest 1–10) | ~7.1 | **≥ 8.0** |
| M/F proportion match | fixed in pass | keep identical envelope |
| Shop weapon desire | weak | clear MODE-readable icons |
| Meadow room screenshot | procedural | painted seamless + props |

**Not in scope:** full 3D, Fate War RTS, photoreal skins, purple void UI.

---

## 2. Style bible (must match)

| Rule | Spec |
|------|------|
| Proportions | Head ~34% height, total hero ~64px world / 256×288 sprite canvas |
| Outline | ~2px dark `#1a1410` |
| Light | Top-left; rim cyan `#5cf2ff` + magenta `#ff7eb6` |
| Shading | Cel / soft painted cubes — **not** photo |
| Gender | Same height, head size, shoulder envelope; only hair / soft hip / color differ |
| Facing combat | Default gun toward top of screen (north) |
| Shop = combat | Same art language as in-run sprites |

Palette: see `ART_BIBLE.palette` / `factions` / `biomes.meadow`.

---

## 3. Deliverables checklist (production)

### P0 — Surface (week 1)

- [ ] **Home duo** male + female, same proportions, meadow BG, 720×1080 + 1080×1920 store
- [ ] **Hero M** idle / walk×4 / shoot (transparent PNG, 256×288 cells)
- [ ] **Hero F** idle / walk×4 / shoot (**same cell size as M**)
- [ ] **Meadow seamless ground** 1024×1024 tileable
- [ ] **Cottage + oak + bush** props, magenta or alpha
- [ ] **Weapon icons ×8** 256×256: beam, stream, spray, lock, blast, pierce, starter, crystal

### P1 — Cast (week 2–3)

- [ ] 8 enemies: CLAW, ARCHER, SNIPER, TURRET, SHIELD, MORTAR, LEECH, SPLIT — idle + walk + attack tell
- [ ] Elite chrome overlay
- [ ] Boss ×3 phases (body + tint guides)
- [ ] Projectile set (6 player MODE + 6 enemy)

### P2 — Mon / liveops (week 4)

- [ ] 4 male + 4 female shop skins (card + in-game)
- [ ] Kinetic trail / aura / war-card frame
- [ ] Liveops banners ×4
- [ ] App icon 1024 + feature graphic

---

## 4. File naming (engine-ready)

```
public/sprites/option-a/hero_m_idle.png
public/sprites/option-a/hero_m_walk0..3.png
public/sprites/option-a/hero_m_shoot.png
public/sprites/option-a/hero_f_*.png   # same names
public/maps/meadow_ground_art1.png
public/props/cottage_art1.png
public/shop/weapons_v3/{beam,stream,spray,lock,blast,pierce,starter,crystal}.png
public/ui/title-duo-art1.png
public/ui/store-key-art1.png
```

Export: PNG-32, sRGB, no baked drop-shadow under feet (engine draws shadow).

---

## 5. References already in repo (study)

| File | Use |
|------|-----|
| `public/ui/title-duo-art1.png` | Home / store direction |
| `public/sprites/art-pass-v343/hero_*` | Proportion lock |
| `public/maps/meadow_ground_art1.png` | Meadow floor tone |
| `public/shop/weapons_v3/*.png` | Icon clarity bar |
| Competitors | Archero 2 room read, Soul Knight weapon fantasy — **do not copy** |

---

## 6. QC gate (reject if fail)

1. M and F differ by **>8% height** or head ratio  
2. Different outline weight between assets  
3. Photoreal skin or photo grass  
4. Muddy purple ground  
5. Weapon icon unreadable at 48px  
6. Cottage style ≠ meadow grass style  
7. Gun points “down screen” as default rest pose  

---

## 7. Contact package for artist

Send zip of:

1. This brief  
2. `src/game/artBible.ts` (or PDF export of tokens)  
3. Current `public/ui/title-duo-art1.png` + hero pair  
4. 3 competitor screenshots (fair use reference only)  
5. Weapon MODE list: BEAM / STREAM / SPRAY / LOCK / BLAST / PIERCE  

**Budget band (1 mid 2D):** ART-1 only $3–6k · full P0–P2 $25–40k.

---

## 8. Engineering note

Runtime already points to ART-1 paths (`titleArt`, `shopArt`, meadow floor pattern). Drop-in replace files with same names — no code change required for v2 artist polish.
