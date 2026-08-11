# E1.2 iOS TestFlight

## In repo (ready)
- `ios/App` Capacitor project
- `npx cap sync ios` copies `native-www` → `ios/App/App/public`
- Display name MNEMORA in capacitor config

## On Mac (required)
```bash
npm run build:native
npx cap open ios
# Xcode:
# - Team + Bundle ID (match App Store Connect)
# - Signing & Capabilities
# - Product → Archive
# - Distribute → App Store Connect → TestFlight
```

## App Store Connect
1. New app MNEMORA
2. Privacy Policy URL: `https://YOURDOMAIN/privacy.html`
3. TestFlight internal group 10–20 testers
4. Soft country later: PH

## Cannot complete in Linux sandbox
No Xcode. Project synced; human Archive required.
