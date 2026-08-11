# Deep test ×10 improvement loops · v3.24.0

## Baseline deep test (pre-loop)

| Finding | Severity |
|---------|----------|
| Stages 3/6/9 **empty** (treasure AFK) | P0 |
| Stage 8 damage spike (94 HP) | P0 |
| Only 1 weapon all run | P1 |
| Magnet/pickup weak | P1 |
| Mid mono-packs | P1 |

## Per-cycle Top 5 → shipped

### Cycle 1 — empty rooms & progression
1. Treasure **guards** (runner+shooter)  
2. Min spawn ≥3 non-treasure  
3. Stage 8+ **damage softcap**  
4. Unlock Twin @2 / Vulcan @4  
5. Magnet **72**

### Cycle 2 — readability
1. Clear heal **18%**  
2. Sniper shootCd **1.85**  
3. Assassin dmg **11**  
4. Soft feedback  
5. Less burst death

### Cycle 3 — boss feel
1. Boss intro **2.4s**  
2. Telegraph window  
3. Escort pacing  
4. Phase art (prior)  
5. Boss sting (prior)

### Cycle 4 — controls
1. Dash CD **1.1**  
2. Perfect dodge **0.2**  
3. I-frames feel  
4. Move 195  
5. Control stability

### Cycle 5 — juice
1. Combo×10 **+4₿**  
2. Streak floaters  
3. Multi-kill banners (prior)  
4. SFX  
5. Trauma punches

### Cycle 6 — death / recovery
1. Death tips (prior)  
2. Almost-retry (prior)  
3. Medkit path  
4. Share card (prior)  
5. Tip copy

### Cycle 7 — shop return
1. First shop **+80₿**  
2. Welcome toast  
3. Desire cards (prior)  
4. TRY ON (prior)  
5. Fair mon

### Cycle 8 — variety
1. Force 2+ roles mid-run  
2. No mono packs  
3. Kind mix  
4. Novelty mid  
5. Elite mix

### Cycle 9 — clutch save
1. Low-HP **TAP MEDKIT!**  
2. Message coach  
3. Floater  
4. One-shot coach flag  
5. Save-a-run

### Cycle 10 — economy / D1
1. Clear coins **+10%**  
2. Offer floor **8**  
3. Liveops mul  
4. Return reason  
5. D1 coin feel

## Post-loop verification

| Stage | Enemies | Phase start | Notes |
|------:|--------:|-------------|-------|
| 1 | 4 | playing | teach |
| 2 | 6 | playing | unlock twin after clear |
| 3 | **2 guards** | playing→treasure | was empty |
| 4 | 10 | playing | unlock vulcan |
| 5 | boss+escort | boss_intro | |
| 6 | **2 guards** | playing→treasure | |
| 7 | 13 | playing | variety kinds |
| 8 | 11 | playing | softcap |
| 9 | **2 guards** | playing→treasure | |
| 10 | boss | boss_intro | |

Weapons after run: **3** (pulse + twin + vulcan).  
Typecheck: **pass**.

## Honest residual gaps (next backlog)
1. Unique skin costumes still recolor-heavy for non-defaults  
2. Enemy art still 4–8 silhouettes mapped to 15 kinds  
3. Live device IAP proof  
4. Real OST identity  
5. Full 30-day liveops content calendar
