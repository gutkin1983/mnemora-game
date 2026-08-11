/**
 * Local re-engagement push stubs (audit P1).
 * Web: analytics + console. Native: best-effort dynamic schedule.
 */
import { track, AnalyticsEvents } from "../analytics";

export type PushTemplateId = "daily_claim" | "streak_break" | "boss_ready" | "weekly_mod";

const COPY: Record<PushTemplateId, { title: string; body: string }> = {
  daily_claim: {
    title: "Daily reward ready",
    body: "Your Day streak chest is waiting · free coins inside",
  },
  streak_break: {
    title: "Streak at risk!",
    body: "Claim today to keep your Day-7 mega chest path",
  },
  boss_ready: {
    title: "Boss climax awaits",
    body: "One more room · free revive ready if you fall",
  },
  weekly_mod: {
    title: "Weekly MOD live",
    body: "New coin multiplier and combat spice this week",
  },
};

export async function scheduleReengagementPush(
  id: PushTemplateId,
  delayHours = 22,
): Promise<boolean> {
  const copy = COPY[id];
  track(AnalyticsEvents.LIVEOPS_IMPRESSION, {
    kind: "push_schedule",
    template: id,
    delay_h: delayHours,
  });
  try {
    const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } })
      .Capacitor;
    if (!cap?.isNativePlatform?.()) {
      if (import.meta.env.DEV) {
        console.info(`[push:web-stub] ${copy.title} in ${delayHours}h`);
      }
      return false;
    }
    // Avoid hard dependency on @capacitor/local-notifications types
    const w = window as unknown as {
      Capacitor?: { Plugins?: { LocalNotifications?: { schedule: (x: unknown) => Promise<void> } } };
    };
    const ln = w.Capacitor?.Plugins?.LocalNotifications;
    if (!ln?.schedule) return false;
    await ln.schedule({
      notifications: [
        {
          id: Math.floor(Math.random() * 1e6),
          title: copy.title,
          body: copy.body,
          schedule: { at: new Date(Date.now() + delayHours * 3600_000) },
        },
      ],
    });
    return true;
  } catch {
    return false;
  }
}

export function planDefaultReturnPushes(opts: {
  canClaimDaily: boolean;
  streak: number;
}): void {
  if (opts.canClaimDaily) {
    void scheduleReengagementPush("daily_claim", 20);
  } else if (opts.streak > 0) {
    void scheduleReengagementPush("streak_break", 23);
  }
  void scheduleReengagementPush("boss_ready", 26);
}
