/**
 * Crash / exception reporting — web analytics + native Crashlytics best-effort.
 */
import { track, AnalyticsEvents } from "./index";

let installed = false;

export function installCrashReporting(): void {
  if (typeof window === "undefined" || installed) return;
  installed = true;

  window.addEventListener("error", (ev) => {
    reportError("window_error", ev.message || "error", {
      source: ev.filename,
      line: ev.lineno,
      col: ev.colno,
    });
  });
  window.addEventListener("unhandledrejection", (ev) => {
    const reason = ev.reason;
    const msg =
      reason instanceof Error
        ? reason.message
        : typeof reason === "string"
          ? reason
          : "unhandledrejection";
    reportError("unhandled_rejection", msg, {});
  });
}

export function reportError(
  kind: string,
  message: string,
  extra: Record<string, unknown> = {},
): void {
  try {
    track(AnalyticsEvents.APP_ERROR, {
      kind,
      message: String(message).slice(0, 200),
      ...extra,
    });
  } catch {
    /* */
  }
  if (import.meta.env.DEV) {
    console.warn("[crash]", kind, message, extra);
  }
  try {
    const w = window as unknown as {
      Capacitor?: { Plugins?: Record<string, { recordException?: (o: unknown) => void }> };
    };
    const plug =
      w.Capacitor?.Plugins?.FirebaseCrashlytics ?? w.Capacitor?.Plugins?.Crashlytics;
    plug?.recordException?.({ message: `${kind}: ${message}` });
  } catch {
    /* */
  }
}

export function breadcrumb(msg: string, data?: Record<string, unknown>): void {
  try {
    track(AnalyticsEvents.BREADCRUMB, { msg: msg.slice(0, 120), ...data });
  } catch {
    /* */
  }
}
