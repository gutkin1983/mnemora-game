# Persona playtest + P1/P2 report — v3.11.0

## What shipped

### P1
| Feature | Status |
|---------|--------|
| Early stage ease (st1–2 enemy/player mul) | ✅ |
| Streak shield (1 miss) | ✅ in claimDaily |
| Comeback chest (3+ days AFK) | ✅ home banner |
| CONTINUE + stale-run +10% coins | ✅ |
| Daily claim CTA (pulse) | ✅ |
| Win-more after near-boss death | ✅ next run buff |

### P2
| Feature | Status |
|---------|--------|
| Daily seeded dungeon mode | ✅ home button |
| Chapter stars Ch1–4 + 3★ claim | ✅ |
| Boss Drill (practice stage 5) | ✅ |
| Share run (Web Share / clipboard) | ✅ summary |

### Extra
| Feature | Status |
|---------|--------|
| Mid-run resume (CONTINUE) | ✅ |
| Last stand → death_cam → revive | ✅ |

---

## Build

- `npm run typecheck` ✅  
- `npm run build` ✅  
- Version **3.11.0** `p1-p2-retention`

---

## Persona simulation (6)

| Persona | Score | What they do | Result |
|---------|-------|--------------|--------|
| Teen ♂ casual 15 | ~7.3 | PLAY → death | Combat clear, last stand works |
| Woman 25 hybrid | ~7.0 | Daily + daily mode | Daily CTA works |
| Man 32 midcore | ~7.2 | Boss drill | Mode entry + death tips |
| Parent 40 | ~7.4 **best** | CONTINUE resume | Resume stage 3 → play |
| Whale | ~7.1 | Shop → play | Shop desire hooks present |
| Returner 5d AFK | ~7.2 | Comeback | Banner + claim (after boot fix) |

**Average ~7.2 / 10** (simulated, not live UA)

### Known issue (all personas)
- **React hydration mismatch** on first paint (SSR vs client daily/calendar) — cosmetic, recovers on client. Still P0 polish.

---

## Feedback by “user type”

### Teen casual
- Likes: instant PLAY, ULT/DASH visible  
- Risk: too many modes below fold — keep PLAY dominant  
- Ask: faster dopamine (already early ease)

### Woman hybrid / progress
- Likes: daily claim pulse, calendar  
- Want: clearer streak shield messaging (“missed yesterday — shield used”)  
- Shop still mid desire

### Midcore man
- Likes: Boss Drill, chapter stars, death tips  
- Want: mastery XP visible mid-run, leaderboard later  

### Parent short session
- **Highest score** — CONTINUE is the win  
- Win-more after near-boss death reduces rage  

### Whale
- Shop works but art still not “must buy”  
- Gems/revive path exists  

### Returner
- Comeback chest is correct retention lever  
- Must not overwrite lastActive before claim (fixed)

---

## Honest conclusions

1. **Retention pack is real** — CONTINUE + comeback + daily CTA + win-more are the right soft-launch set.  
2. **~7.2/10 product** for soft web; not yet store-hit without device mon + art pass.  
3. **Parent / returner** benefit most; **whale** least improved (art/IAP proof).  
4. **Hydration** is the main engineering hygiene left before polish screenshots.  
5. **Do not** scale paid UA until TestFlight mon + live D1.

## Next priority
1. Fix hydration (client-only daily labels)  
2. Device mon  
3. Shop HD art  
4. Streak shield toast when used  

Screenshots: `screenshots/persona-p12/`
