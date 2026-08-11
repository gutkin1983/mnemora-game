# Downloads — REVOXEL NEON v3.14.0

## Files (workspace root)

| File | Size ~ | What |
|------|--------|------|
| **REVOXEL-NEON-v3.14.0-MOBILE-HANDOFF.zip** | ~200 MB | Full: source + native-www + **android/** + video + docs |
| **REVOXEL-NEON-v3.14.0-SOURCE-NATIVEWWW.zip** | ~132 MB | Source + native-www + video (add platforms with Cap) |
| **REVOXEL-NEON-v3.14.0-VIDEO-AND-GUIDE.zip** | ~4.3 MB | **Video + mobile instruction only** |
| **artifacts/videos/revoxel-neon-v3.14-gameplay.mp4** | ~1.8 MB | Gameplay video alone |

## Recommended

1. Stakeholders / you: download **VIDEO-AND-GUIDE** first  
2. Developers: **MOBILE-HANDOFF** (has Android project)  
3. Read: `docs/MOBILE_HANDOFF_v3.14.0.md` inside the archive  

## Mobile build (summary)

```bash
npm ci
npm run build:native
npx cap open android   # Android Studio
# Mac:
npx cap add ios && npx cap sync ios && npx cap open ios
```

App ID: `com.revoxel.neon`
