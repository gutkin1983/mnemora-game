/**
 * Capacitor platform bootstrap — App, StatusBar, SplashScreen, Haptics.
 * Safe on web: all calls no-op when not native.
 */
import { Capacitor } from "@capacitor/core";

export function isNativePlatform(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export function getPlatform(): "ios" | "android" | "web" {
  try {
    const p = Capacitor.getPlatform();
    if (p === "ios" || p === "android") return p;
    return "web";
  } catch {
    return "web";
  }
}

export function getPlugin<T>(name: string): T | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const reg = (Capacitor as any).Plugins?.[name] as T | undefined;
    if (reg) return reg;
    if (typeof window !== "undefined") {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return ((window as any).Capacitor?.Plugins?.[name] as T) ?? null;
    }
  } catch {
    /* */
  }
  return null;
}

let bootstrapped = false;

/** Call once on app start (client only). */
export async function bootstrapCapacitor(): Promise<void> {
  if (typeof window === "undefined" || bootstrapped) return;
  bootstrapped = true;

  if (!isNativePlatform()) return;

  // Status bar — Path B dark shell
  try {
    const { StatusBar, Style } = await import("@capacitor/status-bar");
    await StatusBar.setStyle({ style: Style.Dark });
    await StatusBar.setBackgroundColor({ color: "#0c1210" }).catch(() => undefined);
    if (getPlatform() === "android") {
      await StatusBar.setOverlaysWebView({ overlay: false }).catch(() => undefined);
    }
  } catch {
    /* optional */
  }

  // Hide splash after first frame paints
  try {
    const { SplashScreen } = await import("@capacitor/splash-screen");
    await SplashScreen.hide({ fadeOutDuration: 280 });
  } catch {
    /* optional */
  }

  // Lifecycle: pause audio when backgrounded (iOS audio session + Android focus)
  try {
    const { App } = await import("@capacitor/app");
    App.addListener("appStateChange", ({ isActive }) => {
      void import("../../game/audio")
        .then((m) => m.setMusicVolume(isActive ? 1 : 0))
        .catch(() => undefined);
      window.dispatchEvent(
        new CustomEvent("revoxel:app-state", { detail: { isActive } }),
      );
    });
    // Android hardware back — exit only on root game screens
    App.addListener("backButton", ({ canGoBack }) => {
      window.dispatchEvent(new CustomEvent("revoxel:back-button"));
      if (!canGoBack) {
        App.exitApp();
      } else {
        window.history.back();
      }
    });
  } catch {
    /* optional */
  }

  // Prefer portrait for portrait room-shooter controls
  try {
    // Screen orientation plugin is optional; CSS + Xcode/manifest also lock portrait
    const orient = getPlugin<{ lock: (o: { orientation: string }) => Promise<void> }>(
      "ScreenOrientation",
    );
    if (orient?.lock) await orient.lock({ orientation: "portrait" });
  } catch {
    /* */
  }
}

export async function hapticImpact(
  style: "light" | "medium" | "heavy" = "medium",
): Promise<void> {
  if (!isNativePlatform()) return;
  try {
    const { Haptics, ImpactStyle } = await import("@capacitor/haptics");
    const map = {
      light: ImpactStyle.Light,
      medium: ImpactStyle.Medium,
      heavy: ImpactStyle.Heavy,
    };
    await Haptics.impact({ style: map[style] });
  } catch {
    /* */
  }
}

export async function hapticNotification(
  type: "success" | "warning" | "error" = "success",
): Promise<void> {
  if (!isNativePlatform()) return;
  try {
    const { Haptics, NotificationType } = await import("@capacitor/haptics");
    const map = {
      success: NotificationType.Success,
      warning: NotificationType.Warning,
      error: NotificationType.Error,
    };
    await Haptics.notification({ type: map[type] });
  } catch {
    /* */
  }
}
