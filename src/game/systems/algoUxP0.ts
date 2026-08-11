/**
 * Playtest P0 UX · plain language for top-algo · v3.32
 */
import type { EmoState } from "./topAlgoPack";

/** Parent/casual-safe labels — never show A² / hash / N0.xx */
export function plainEmoLabel(state?: string | null): { title: string; sub: string; color: string } {
  const s = (state || "calm") as EmoState | string;
  switch (s) {
    case "flow":
      return { title: "IN THE ZONE", sub: "Nice pace · room adds a challenge", color: "#34d399" };
    case "tilt":
      return { title: "EASY MODE ON", sub: "Softer hits · Assist ready", color: "#fb7185" };
    case "greed":
      return { title: "HIGH RISK", sub: "Bigger rewards · careful", color: "#fbbf24" };
    case "dominance":
      return { title: "YOU'RE HOT", sub: "Room adapts to stop you", color: "#e879f9" };
    case "comeback":
      return { title: "COMEBACK", sub: "Short power boost", color: "#5cf2ff" };
    default:
      return { title: "BALANCED", sub: "Room adapts as you play", color: "#94a3b8" };
  }
}

export function plainAlgoReason(reason?: string | null): string {
  if (!reason) return "";
  const r = reason.toLowerCase();
  if (r.includes("emo:dominance") || r.includes("dominance")) return "Room counters your pace";
  if (r.includes("emo:greed") || r.includes("greed")) return "High-risk room loaded";
  if (r.includes("emo:tilt") || r.includes("tilt")) return "Softer challenge while you recover";
  if (r.includes("emo:flow") || r.includes("flow")) return "Flow spice added";
  if (r.includes("dash")) return "Tighter paths · less free dashing";
  if (r.includes("sniper") || r.includes("spacing")) return "Closer fights · less camping";
  if (r.includes("orbit")) return "More bullets · stress your orbs";
  if (r.includes("brawl") || r.includes("punish")) return "Space out · don't sit in melee";
  if (r.includes("a2") || r.includes("novelty")) return "New room layout for variety";
  if (r.includes("balanced")) return "Room adapts to you";
  // strip jargon tokens
  return reason
    .replace(/A²|A2|N0\.\d+|hash:\w+/gi, "")
    .replace(/^emo:\w+/i, "Room mood")
    .trim() || "Room adapts to you";
}

export function plainCombatChip(input: {
  emoState?: string | null;
  emoBanner?: string | null;
  algoReason?: string | null;
}): { line: string; color: string } {
  const emo = plainEmoLabel(input.emoState);
  const reason = plainAlgoReason(input.algoReason || input.emoBanner);
  // Prefer plain banner if already human
  let sub = reason;
  if (input.emoBanner && !/A²|N0\.|hash/i.test(input.emoBanner)) {
    // still rewrite known jargon banners
    sub = plainAlgoReason(input.emoBanner) || input.emoBanner;
  }
  if (sub && sub !== emo.sub) {
    return { line: `${emo.title} · ${sub}`, color: emo.color };
  }
  return { line: `${emo.title} · ${emo.sub}`, color: emo.color };
}
