# NEON ECHO v1.1.0 — Download & run

## What to download

| File | Use |
|------|-----|
| `NEON ECHO-NEON-FINAL-v1.1.0.zip` | Full source for developers |
| `NEON ECHO-NEON-FINAL-v1.1.0.tar.gz` | Same (Linux/mac) |
| `NEON ECHO-NEON-STATIC-WEB-v1.1.0.tar.gz` | Prebuilt web static (hosting) |
| `README_START_HERE.md` | Handoff overview |
| `FIREBASE_ANALYTICS.md` | Analytics setup |
| `MONETIZATION_MODEL.md` | Skins / IAP model |

Package location in this project: **`artifacts/`** and **`public/downloads/`** (served with the app).

### In-app download paths (when preview/server is running)

- `/downloads/NEON ECHO-NEON-FINAL-v1.1.0.zip`
- `/downloads/NEON ECHO-NEON-FINAL-v1.1.0.tar.gz`
- `/downloads/INSTRUCTIONS.md`
- `/downloads/FIREBASE_ANALYTICS.md`

Open those paths from the same origin as the game preview.

---

## Run from source (developers)

```bash
# Node 22+
unzip NEON ECHO-NEON-FINAL-v1.1.0.zip -d revoxel-neon
cd revoxel-neon
npm ci
cp .env.example .env.local
# fill VITE_FIREBASE_* for analytics (optional but recommended)
npm run dev
```

```bash
npm run typecheck
npm run build
npm run build:native   # Capacitor shell for stores
```

---

## Firebase Analytics (summary)

1. Create Firebase Web app + GA4  
2. Put keys in `.env.local` (see `FIREBASE_ANALYTICS.md`)  
3. Accept privacy in game → events flow  
4. Check DebugView with `?firebase_debug=1`  

---

## Product checklist

- Solo room-shooter auto-shoot  
- 12 weapons + M/F skins (free / coins / gems / IAP)  
- Treasure chest anim, stage-clear popup  
- Ads + IAP hooks, hangar, daily  

Bundle ID: `com.revoxel.neon`  
Version: **1.1.0**
