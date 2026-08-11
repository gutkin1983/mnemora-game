# Art direction options · REVOXEL NEON

User feedback (v3.19): voxel/cube art + heavy juice made **controls feel worse** and **enemies jerky**.  
Soft fix shipped in **3.19.1** (smoother anim, smaller hero, less aura). Below: **strategic style choices**.

---

## Why current art feels bad (honest)

| Problem | Cause |
|---------|--------|
| "Lego / primitive" | Procedural Magica cubes, low silhouette craft |
| Jerky enemies | 4 walk frames with body bob + squash |
| Worse control feel | Larger hero, visual noise (auras/trails), bob |
| Shop vs combat | Was photoreal then combat cubes — trust break |

**Cube path can be cute (Minecraft/Archero-lite) but only with professional sheets + smooth anim — not code blocks alone.**

---

## Option A — Keep hybrid Archero (recommended for this genre)

**Style:** Stylized 3D-lite / painted characters (Habby-like), not photo, not pure cubes.

| Pros | Cons |
|------|------|
| Matches market expectation for Archero-class | Needs real art production (sheets or 3D→2D) |
| Clear silhouettes, good at small size | Higher cost/time |
| Shop = combat natural | — |

**Pipeline:** MagicaVoxel *or* Blender lowpoly → orthographic renders → sprite sheets (idle/walk/shoot) → atlas.  
**Time:** 2–4 weeks with one artist or generate2dsprite + strict style lock.

---

## Option B — Clean HD pixel / chibi pixel

**Style:** 32–48px hand-pixel or AI pixel sheets, limited palette, big readable eyes/weapons.

| Pros | Cons |
|------|------|
| Charming, honest, mobile-friendly | Less "AAA poster" |
| Animation can be buttery with 4–6 frames | Different from Archero screenshots |
| generate2dsprite skill fits well | Need to redo props/floors to pixel |

**Good if:** you want **cute action** over "premium 3D".  
**Refs:** Dead Cells UI discipline, Vampire Survivors honesty, Eastward-adjacent polish.

---

## Option C — Flat vector / modern casual

**Style:** Bold shapes, flat color, soft shadow (Among Us / Squad Busters casual).

| Pros | Cons |
|------|------|
| Very readable, cheap to animate | May look "hypercasual" — lower IAP ceiling |
| Easy gender/skin recolors | Weaker boss spectacle |
| Fast shop variants | Harder to pitch as Archero competitor |

---

## Option D — Photoreal / high 3D (Fate War bar)

**Style:** Full 3D characters + lit environments.

| Pros | Cons |
|------|------|
| Marketing wow | **Bad fit** for webview/Capacitor perf |
| — | Huge budget; still need same style in combat |
| — | We already failed this as shop-only photoreal |

**Not recommended** for current stack.

---

## Option E — Minimal abstract (shapes only)

Neon shapes, no characters — only for prototype. **Not for store.**

---

## Comparison (for decision)

| Option | Market fit Archero | Cost | Control clarity | Your taste risk |
|--------|-------------------:|-----:|----------------:|-----------------|
| **A Stylized Archero** | ★★★★★ | High | High | Low if executed |
| **B HD Pixel** | ★★★ | Med | Very high | Medium |
| **C Flat casual** | ★★ | Low | Very high | Medium |
| **D Photoreal 3D** | ★★★★ | Very high | Med | High (perf) |
| Current cubes | ★★ | Low | Med | **You dislike** |

---

## Recommendation

1. **Short term (done in 3.19.1):** fix jerk + control — keep playable.  
2. **Strategy:** pick **A** if goal is publisher/chart in Archero lane; pick **B** if you want honest charming art faster.  
3. **Do not** invest more in procedural cubes as final art — only as placeholder.  
4. Next production step after you choose: freeze **one** style bible + 1 hero M/F + 4 enemies + 1 boss sheet, then expand.

## Ask
Reply with **A / B / C** (or hybrid A+B) and we implement that pipeline next (not more cube polish).
