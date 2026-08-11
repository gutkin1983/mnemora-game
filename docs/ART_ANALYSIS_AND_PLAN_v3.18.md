# Art analysis & improvement plan · REVOXEL NEON v3.18

**Date:** 2026-08-07  
**Competitive context:** Art/VFX scored **~6.9/10** vs Archero 2 **~9.3** (largest gap in deep test)

---

## 1. What we have today (honest inventory)

| Layer | Tech | Style | Quality |
|-------|------|-------|---------|
| **Combat hero/enemies** | Procedural MagicaVoxel cubes (`charAtlas.ts`, 96px sheet → ~66px on field) | Low-poly voxel pilot | Readable, **not chart** |
| **Shop skins** | HD JPG 784×1168 AI/product renders | Photoreal 3D fashion | High fidelity, **wrong universe** |
| **Shop weapons** | HD JPG product stills | Sci-fi gun photography | Premium desire, **≠ combat guns** |
| **Title duo** | Generated voxel-ish duo PNG | Soft 3D voxel | Better than combat, still soft |
| **Floors/maps** | Photo/tiling JPG (grass, snow…) | Photoreal ground | Clashes with cube characters |
| **Props (houses/trees)** | AI PNG props | Semi-real buildings | Clash with voxel units |
| **Legacy sprites** | `/public/sprites/*.png` | Mixed | Partly unused / orphan |
| **Art Bible** | `artBible.ts` v2.0 | Tokens, factions, outline | Good **intent**, weak **execution** |

### Core problem (one sentence)

> **Three art languages in one product:** photoreal shop, photo floors, and cube combat — so the game never looks like one intentional premium title.

This is why users (and you) feel “primitive” even after polish: the **shop promises AAA desire**, combat delivers **procedural blocks**.

---

## 2. Competitor art models (what “good” means)

| Title | Art model | Why it works |
|-------|-----------|--------------|
| **Archero 2** | Unified hand-painted / stylized 3D-lite characters, same language in UI, combat, marketing | Silhouette + animation + VFX sell power fantasy |
| **Survivor.io** | Consistent chibi/stylized 3D, shared materials | Cheap to read at small size, huge juice |
| **Fate War** class | High-end character illustration + 3D | Marketing and combat feel same IP |
| **Vampire Survivors** | Deliberately low-fi pixel | **One** language; honesty of style |

**Rule they all obey:** *store screenshot = combat screenshot language.*  
We break that rule hard.

---

## 3. Diagnosis by surface

### A. Combat (highest impact)
| Issue | Detail |
|-------|--------|
| Resolution | Atlas cell ~96 with 5px voxels → soft “Lego” at 66px |
| Silhouette | Male/female differ slightly; enemies share body language |
| Animation | Few frames (idle/walk/shoot/dash) — stiff vs Habby |
| Weapons | Code-drawn attachments ≠ shop guns |
| VFX | Particles exist but not branded “weapon personality” trails |
| Outline/rim | Art Bible defines them; still reads as prototype |

### B. Shop / monetization desire
| Issue | Detail |
|-------|--------|
| **Betrayal gap** | Buy “Female Apex” photoreal → get blue cube pilot |
| Trust | Fair mon helps; art mismatch kills conversion long-term |
| Weapons | Beautiful stills, combat look unrelated |

### C. Environment
| Issue | Detail |
|-------|--------|
| Photo grass under voxel heroes | Classic “two games composited” |
| Houses too detailed vs units | User already flagged this historically |
| Biome moods in Bible not fully enforced |

### D. Marketing / home
| Issue | Detail |
|-------|--------|
| Title hero better than combat | First impression ≠ session quality |
| Duo read OK | Still not Archero poster grade |

---

## 4. Style decision (required before more assets)

Pick **one** north star. Do not keep mixing.

### Recommended: **“Premium Voxel-Painted” (Path B unified)**

| Attribute | Spec |
|-----------|------|
| Medium | Stylized voxel / chunky painted 3D-lite (Archero-adjacent, not photoreal) |
| Palette | Art Bible factions + warm grade (already defined) |
| Outline | Dark warm 2–3px, always |
| Shop = Combat | Same mesh/sprite language, only lighting/pose differs |
| Floors | **Painted/tiled stylized**, not photo grass |
| Props | Same voxel grammar as characters |
| Forbidden | Photoreal skin JPGs, photo floors, random AI fashion |

**Alternative (higher budget):** Full hand-painted 2D HD sheets (generate2dsprite pipeline) — better chart potential, more art time.

**Do not choose:** photoreal combat (too expensive + web performance).

---

## 5. How to improve art (concrete pipeline)

### Phase 0 — Unify (1–2 weeks, highest ROI)
1. **Freeze Art Bible 3.0** as single style contract (this doc + tokens).  
2. **Retire shop photoreal JPGs** as combat promises; regenerate shop cards **from combat atlas** (pose + studio lighting only).  
3. **Replace photo floors** with stylized tile sets per biome (grass/snow/desert/mountain) in same grade.  
4. **Prop pass:** houses/tents redrawn or recolored to voxel silhouette matching units.  
5. **Hero scale/read:** keep female pink ring; boost enemy weapon attachments for readability.

*Expected:* art score **6.9 → ~7.6–7.8**, consistency feels “pro” even if not Habby.

### Phase 1 — Character production (2–4 weeks)
| Asset | Spec |
|-------|------|
| Hero M/F | 4–8 frame sheets: idle, walk, shoot, dash, hurt (generate2dsprite or Magica export) |
| 8–12 enemy kinds | Distinct silhouettes + weapon prop |
| 6 bosses | Large body + 2–3 phase tints + telegraph shapes |
| Elite chrome | Shared shield/haste/vamp VFX kit |

Pipeline:
```text
Concept (Bible) → MagicaVoxel or AI sprite sheet (magenta) 
  → chroma postprocess → atlas JSON → drawSprite
Shop card = render of same sheet on pedestal (not new character)
```

*Expected:* **7.8 → ~8.3** if animation + silhouettes land.

### Phase 2 — Juice & weapons (parallel)
| Item | Spec |
|------|------|
| Per-weapon muzzle + projectile + impact | Color/shape unique (already partial in code) |
| Crit/hitstop trails | Bigger readable numbers |
| Boss slam VFX | Screen-space already; need bigger authoring |
| Death share card | Same art language as combat |

### Phase 3 — Marketing parity
| Item | Spec |
|------|------|
| App Store screenshots | Real combat frames, not only shop 3D |
| Icon | Hero silhouette + weapon, 1024 |
| UA video | Gameplay = store promise |

---

## 6. Priority matrix (what to fund first)

| Rank | Work | Impact | Cost | Why |
|-----:|------|--------|------|-----|
| **1** | Kill shop↔combat betrayal (restyle shop from combat) | Conversion + trust | Low | Mon + reviews |
| **2** | Stylized floors (no photo) | Instant “pro” feel | Low–med | Style unity |
| **3** | Hero M/F animation sheets | Core fantasy | Med | Every frame |
| **4** | Enemy silhouette pack | Variety perception | Med | Retention |
| **5** | Boss art + phase VFX | Climax memory | Med–high | D1/D7 |
| **6** | Prop/house restyle | Environment | Med | User complaints history |
| **7** | Full HD painted upgrade | Chart art bar | High | Only after 1–5 |

---

## 7. Technical recommendations (this codebase)

| Area | Action |
|------|--------|
| `charAtlas.ts` | Source of truth for **all** character looks; bump atlas res 96→128/160 if needed |
| `shopArt.ts` | Prefer `getSkinIconDataUrl` / staged combat render; HD JPG only if same style |
| `public/shop/*` | Replace photoreal set with style-matched renders |
| `public/maps/floor-*.jpg` | New painted tiles; keep biome IDs |
| `propAtlas` / props | Voxel or flat-painted, not photo houses |
| `ART_BIBLE` | Bump to 3.0: ban photo textures; document shop=combat rule |
| `generate2dsprite` skill | Use for hero/enemy sheets with **project-native** style lock |
| Render | Stronger outline pass + consistent shadow; no second art path |

### Performance budget
- Atlas sheets > dozens of unique 3D meshes in WebView  
- Cap particle fancy on low tier (already have animPerf)  
- Prefer 1 atlas page per faction over many PNGs

---

## 8. What NOT to do

| Trap | Why |
|------|-----|
| More photoreal shop skins | Widens betrayal gap |
| Random AI styles per asset | Style soup (current pain) |
| Only UI polish | Art gap is combat language |
| Copy Fate War illustration without combat match | Same betrayal |
| “Just increase resolution” of cubes | Still cubes, just bigger |

---

## 9. Success metrics

| Metric | Now (est.) | After Phase 0 | After Phase 1 |
|--------|------------|---------------|---------------|
| Art/VFX score (comp test) | ~6.9 | ~7.6 | ~8.2–8.4 |
| Shop→combat match (user test) | Fail | Pass | Pass |
| “Looks cheap” complaints | High | Medium | Low |
| Soft launch creative CTR | Baseline | + | ++ if sheets good |

---

## 10. Recommended decision for you

1. **Approve style lock:** Premium Voxel-Painted, shop must equal combat.  
2. **Phase 0 immediately** (shop restage + floors + prop grade) — engineering + light art.  
3. **Commission Phase 1** hero/enemy sheets (internal generate2dsprite or external pixel/voxel artist).  
4. **Do not** scale UA hard until Phase 0 done — creatives will lie relative to gameplay.

### One line
> Art is not “low resolution” alone — it is **style fracture**. Unify combat/shop/world into one Magica/painted language, then invest in animated silhouettes and bosses; that is the path from **6.9 → 8.5** art.
