# E1.1 Android signed AAB

## In repo (ready)
- `android/` Capacitor project
- `applicationId` `com.revoxel.neon`
- `npm run build && node scripts/prepare-native.mjs && npx cap sync android`
- Web assets synced to `android/app/src/main/assets/public`

## On developer machine (required)
```bash
# 1) SDK
export ANDROID_HOME=...   # or android/local.properties sdk.dir=

# 2) Web → native
cd /path/to/repo
npm ci
npm run build:native

# 3) Keystore (once)
keytool -genkey -v -keystore mnemora-upload.jks -keyalg RSA -keysize 2048 -validity 10000 -alias mnemora

# 4) android/key.properties
storePassword=***
keyPassword=***
keyAlias=mnemora
storeFile=../mnemora-upload.jks

# 5) AAB
cd android
./gradlew bundleRelease
# → app/build/outputs/bundle/release/app-release.aab
```

## Play Console
1. Create app **MNEMORA** (or update existing)
2. Internal testing track
3. Upload AAB
4. Country: **Philippines** first (soft)
5. Testers email list 10–20

## Cannot complete in cloud sandbox
No `ANDROID_HOME` / signing secrets here. Path + project are prepared.
