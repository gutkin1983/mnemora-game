import type { CapacitorConfig } from "@capacitor/cli";

/**
 * MNEMORA — iOS + Android (Capacitor 8)
 *
 *   npm run build:native
 *   npx cap open ios | android
 *
 * App ID: com.mnemora.game
 */
const config: CapacitorConfig = {
  appId: "com.mnemora.game",
  appName: "MNEMORA",
  webDir: "native-www",
  bundledWebRuntime: false,
  loggingBehavior: "production",
  server: {
    androidScheme: "https",
    iosScheme: "https",
    cleartext: false,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1400,
      launchAutoHide: true,
      backgroundColor: "#0c1210",
      showSpinner: false,
      androidSplashResourceName: "splash",
      androidScaleType: "CENTER_CROP",
      splashFullScreen: true,
      splashImmersive: true,
    },
    StatusBar: {
      style: "DARK",
      backgroundColor: "#0c1210",
      overlaysWebView: false,
    },
  },
  ios: {
    contentInset: "automatic",
    preferredContentMode: "mobile",
    scheme: "MNEMORA",
    backgroundColor: "#0c1210",
    scrollEnabled: false,
    allowsLinkPreview: false,
  },
  android: {
    allowMixedContent: false,
    backgroundColor: "#0c1210",
    webContentsDebuggingEnabled: false,
    buildOptions: {
      keystorePath: undefined,
      keystoreAlias: undefined,
    },
  },
};

export default config;
