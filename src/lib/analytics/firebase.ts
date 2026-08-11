/**
 * Firebase Analytics bootstrap (browser only).
 * Config via VITE_FIREBASE_* env. Without config → no-op, events stay in debug log.
 *
 * Setup:
 * 1. Firebase Console → Project → Add Web App → copy config
 * 2. Enable Google Analytics on the project
 * 3. Put keys in .env.local (see .env.example)
 * 4. DebugView: Chrome + ?firebase_debug=1 or VITE_FIREBASE_DEBUG=1
 */
import type { FirebaseApp } from "firebase/app";
import type { Analytics } from "firebase/analytics";
import { AnalyticsEvents } from "./events";

export type FirebaseWebConfig = {
  apiKey: string;
  authDomain: string;
  projectId: string;
  appId: string;
  measurementId: string;
  storageBucket?: string;
  messagingSenderId?: string;
};

let app: FirebaseApp | null = null;
let analytics: Analytics | null = null;
let initPromise: Promise<boolean> | null = null;
let ready = false;
let collectionEnabled = true;

export function readFirebaseConfig(): FirebaseWebConfig | null {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY as string | undefined;
  const authDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined;
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined;
  const appId = import.meta.env.VITE_FIREBASE_APP_ID as string | undefined;
  const measurementId = import.meta.env.VITE_FIREBASE_MEASUREMENT_ID as string | undefined;
  if (!apiKey || !projectId || !appId || !measurementId) return null;
  return {
    apiKey,
    authDomain: authDomain || `${projectId}.firebaseapp.com`,
    projectId,
    appId,
    measurementId,
    storageBucket: (import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string) || undefined,
    messagingSenderId: (import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string) || undefined,
  };
}

export function isFirebaseConfigured(): boolean {
  return readFirebaseConfig() !== null;
}

export function getAnalyticsInstance(): Analytics | null {
  return analytics;
}

export function getFirebaseApp(): FirebaseApp | null {
  return app;
}

/** GDPR-style opt-out / in after privacy gate */
export async function setAnalyticsCollection(enabled: boolean): Promise<void> {
  collectionEnabled = enabled;
  if (!analytics) return;
  try {
    const { setAnalyticsCollectionEnabled } = await import("firebase/analytics");
    setAnalyticsCollectionEnabled(analytics, enabled);
  } catch {
    /* ignore */
  }
}

export async function initFirebaseAnalytics(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const config = readFirebaseConfig();
    if (!config) {
      ready = false;
      if (import.meta.env.DEV || import.meta.env.VITE_ANALYTICS_DEBUG === "1") {
        console.info(
          "[analytics] Firebase not configured — set VITE_FIREBASE_* in .env.local",
        );
      }
      return false;
    }

    try {
      const { initializeApp, getApps } = await import("firebase/app");
      const {
        getAnalytics,
        isSupported,
        setAnalyticsCollectionEnabled,
        setConsent,
      } = await import("firebase/analytics");

      const supported = await isSupported();
      if (!supported) {
        console.warn("[analytics] Firebase Analytics not supported here");
        return false;
      }

      app = getApps().length ? getApps()[0]! : initializeApp(config);

      // Consent defaults: grant analytics after privacy accept (app sets true later)
      try {
        setConsent({
          analytics_storage: "granted",
          ad_storage: "denied",
          ad_user_data: "denied",
          ad_personalization: "denied",
        });
      } catch {
        /* older SDK */
      }

      analytics = getAnalytics(app);
      setAnalyticsCollectionEnabled(analytics, collectionEnabled);
      ready = true;

      const params = new URLSearchParams(window.location.search);
      if (params.get("firebase_debug") === "1" || import.meta.env.VITE_FIREBASE_DEBUG === "1") {
        // Enables GA DebugView when using analytics debug chrome extension / debug_mode param
        console.info(
          "[analytics] Firebase ready · DebugView: Console → Analytics → DebugView · URL ?firebase_debug=1",
        );
      }

      return true;
    } catch (err) {
      console.error("[analytics] Firebase init failed", err);
      analytics = null;
      ready = false;
      return false;
    }
  })();

  return initPromise;
}

export function isFirebaseReady(): boolean {
  return ready && analytics !== null && collectionEnabled;
}

export async function logFirebaseEvent(
  name: string,
  params?: Record<string, unknown>,
): Promise<void> {
  if (!analytics || !collectionEnabled) return;
  try {
    const { logEvent } = await import("firebase/analytics");
    const cleaned: Record<string, string | number> = {};
    if (params) {
      let n = 0;
      for (const [k, v] of Object.entries(params)) {
        if (n >= 25) break;
        if (v === undefined || v === null) continue;
        const key = k.slice(0, 40);
        if (typeof v === "boolean") cleaned[key] = v ? 1 : 0;
        else if (typeof v === "number") cleaned[key] = Number.isFinite(v) ? v : 0;
        else cleaned[key] = String(v).slice(0, 100);
        n++;
      }
    }
    // debug_mode for DebugView when query flag set
    if (
      typeof window !== "undefined" &&
      (new URLSearchParams(window.location.search).get("firebase_debug") === "1" ||
        import.meta.env.VITE_FIREBASE_DEBUG === "1")
    ) {
      cleaned.debug_mode = 1;
    }
    const eventName = name.slice(0, 40);
    logEvent(analytics, eventName as typeof AnalyticsEvents.APP_OPEN, cleaned);
  } catch (err) {
    console.warn("[analytics] logEvent failed", name, err);
  }
}

export async function setFirebaseUserId(uid: string | null): Promise<void> {
  if (!analytics) return;
  try {
    const { setUserId } = await import("firebase/analytics");
    setUserId(analytics, uid);
  } catch {
    /* ignore */
  }
}

export async function setFirebaseUserProperties(
  props: Record<string, string>,
): Promise<void> {
  if (!analytics) return;
  try {
    const { setUserProperties } = await import("firebase/analytics");
    const clipped: Record<string, string> = {};
    for (const [k, v] of Object.entries(props)) {
      clipped[k.slice(0, 24)] = String(v).slice(0, 36);
    }
    setUserProperties(analytics, clipped);
  } catch {
    /* ignore */
  }
}
