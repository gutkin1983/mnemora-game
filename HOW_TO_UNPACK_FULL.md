# How to get the FULL project (no quality loss)

Download **both** archives and unpack into the **same folder**:

1. `REVOXEL-NEON-v3.14.0-SOURCE-CORE.zip` — full `src/`, scripts, docs, package.json  
2. `REVOXEL-NEON-v3.14.0-NATIVE-PLATFORMS.zip` — `android/`, `ios/`, `native-www/`

```bash
mkdir REVOXEL-NEON-v3.14.0 && cd REVOXEL-NEON-v3.14.0
unzip -o ../REVOXEL-NEON-v3.14.0-SOURCE-CORE.zip
unzip -o ../REVOXEL-NEON-v3.14.0-NATIVE-PLATFORMS.zip
npm ci
npx cap open android   # or ios on Mac
```

Optional single file (larger): `REVOXEL-NEON-v3.14.0-FULL-iOS-Android-SOURCE.zip` (all-in-one).
