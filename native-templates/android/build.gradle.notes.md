# Android Gradle notes (REVOXEL NEON)

## minSdk / target

Capacitor 8 defaults are fine for hybridcasual. Recommended:

- `minSdkVersion`: 24+
- `targetSdkVersion` / `compileSdkVersion`: 35 (match Android Studio AGP)

## Signing (release AAB)

1. Create upload keystore (once):
```bash
keytool -genkey -v -keystore revoxel-upload.jks -keyalg RSA -keysize 2048 -validity 10000 -alias revoxel
```

2. `android/key.properties` (git-ignore):
```
storePassword=****
keyPassword=****
keyAlias=revoxel
storeFile=/absolute/path/revoxel-upload.jks
```

3. Wire in `android/app/build.gradle` signingConfigs (Android Studio wizard can do this).

4. Build:
```bash
cd android
./gradlew bundleRelease
# → android/app/build/outputs/bundle/release/app-release.aab
```

## Product IDs (Play Console)

| SKU (Android) | Type |
|---------------|------|
| gems_s | consumable |
| gems_m | consumable |
| gems_l | consumable |
| remove_ads | non-consumable |
| bp_premium | non-consumable |
| starter_pack | non-consumable |
| skin_apex_m | non-consumable |
| skin_apex_f | non-consumable |
| skin_apex_duo | non-consumable |
