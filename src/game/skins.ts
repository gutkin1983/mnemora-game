/**
 * Hero skins — M/F roster + monetization lanes.
 * Cosmetics only (no power). Free bases → coins → gems → real-money IAP.
 */
import type { SkinCurrency, SkinGender, SkinId } from "./types";

export interface SkinDef {
  id: SkinId;
  name: string;
  blurb: string;
  gender: SkinGender;
  /** soft / hard / paid lane */
  currency: SkinCurrency;
  /** coins or gems cost; 0 if free/iap */
  cost: number;
  /** IAP product id when currency === iap */
  iapId?: string;
  color: string;
  glow: string;
  /** silhouette accent for icon */
  accent: string;
  sort: number;
}

export const SKIN_DEFS: Record<SkinId, SkinDef> = {
  male_default: {
    id: "male_default",
    name: "Apex Rookie M",
    blurb: "Default male pilot — free",
    gender: "male",
    currency: "free",
    cost: 0,
    color: "#2de2e6",
    glow: "rgba(45,226,230,0.55)",
    accent: "#7df9ff",
    sort: 0,
  },
  female_default: {
    id: "female_default",
    name: "Apex Rookie F",
    blurb: "Default female pilot — free",
    gender: "female",
    currency: "free",
    cost: 0,
    color: "#5cf2ff",
    glow: "rgba(92,242,255,0.55)",
    accent: "#a5f3fc",
    sort: 1,
  },
  male_scout: {
    id: "male_scout",
    name: "Forest Scout M",
    blurb: "Camo field suit",
    gender: "male",
    currency: "coins",
    cost: 350,
    color: "#4ade80",
    glow: "rgba(74,222,128,0.5)",
    accent: "#86efac",
    sort: 10,
  },
  female_scout: {
    id: "female_scout",
    name: "Forest Scout F",
    blurb: "Camo field suit",
    gender: "female",
    currency: "coins",
    cost: 350,
    color: "#34d399",
    glow: "rgba(52,211,153,0.5)",
    accent: "#6ee7b7",
    sort: 11,
  },
  male_sakura: {
    id: "male_sakura",
    name: "Sakura Blade M",
    blurb: "Pink combat glaze",
    gender: "male",
    currency: "coins",
    cost: 550,
    color: "#ff6bb5",
    glow: "rgba(255,45,149,0.55)",
    accent: "#fda4d4",
    sort: 20,
  },
  female_sakura: {
    id: "female_sakura",
    name: "Sakura Blade F",
    blurb: "Pink combat glaze",
    gender: "female",
    currency: "coins",
    cost: 550,
    color: "#f472b6",
    glow: "rgba(244,114,182,0.55)",
    accent: "#fbcfe8",
    sort: 21,
  },
  male_gold: {
    id: "male_gold",
    name: "Gold Protocol M",
    blurb: "Champion gold trim",
    gender: "male",
    currency: "coins",
    cost: 900,
    color: "#ffd166",
    glow: "rgba(255,209,102,0.55)",
    accent: "#fde68a",
    sort: 30,
  },
  female_gold: {
    id: "female_gold",
    name: "Gold Protocol F",
    blurb: "Champion gold trim",
    gender: "female",
    currency: "coins",
    cost: 900,
    color: "#fbbf24",
    glow: "rgba(251,191,36,0.55)",
    accent: "#fcd34d",
    sort: 31,
  },
  male_void: {
    id: "male_void",
    name: "Void Runner M",
    blurb: "Deep void aura — gems",
    gender: "male",
    currency: "gems",
    cost: 120,
    color: "#a78bfa",
    glow: "rgba(167,139,250,0.55)",
    accent: "#c4b5fd",
    sort: 40,
  },
  female_void: {
    id: "female_void",
    name: "Void Runner F",
    blurb: "Deep void aura — gems",
    gender: "female",
    currency: "gems",
    cost: 120,
    color: "#c084fc",
    glow: "rgba(192,132,252,0.55)",
    accent: "#e9d5ff",
    sort: 41,
  },
  male_apex: {
    id: "male_apex",
    name: "Apex Legend M",
    blurb: "Premium legendary suit",
    gender: "male",
    currency: "iap",
    cost: 0,
    iapId: "skin_apex_m",
    color: "#f97316",
    glow: "rgba(249,115,22,0.6)",
    accent: "#fdba74",
    sort: 50,
  },
  male_idol: {
    id: "male_idol",
    name: "Neon Idol M",
    blurb: "Fashion stage suit · female-led drop twin",
    gender: "male",
    currency: "gems",
    cost: 180,
    color: "#f0abfc",
    glow: "rgba(240,171,252,0.55)",
    accent: "#e879f9",
    sort: 60,
  },
  female_idol: {
    id: "female_idol",
    name: "Neon Idol F",
    blurb: "Fashion stage suit · flagship desire",
    gender: "female",
    currency: "gems",
    cost: 180,
    color: "#f9a8d4",
    glow: "rgba(249,168,212,0.6)",
    accent: "#fb7185",
    sort: 61,
  },
  male_runway: {
    id: "male_runway",
    name: "Runway Ace M",
    blurb: "Couture combat coat",
    gender: "male",
    currency: "iap",
    cost: 0,
    iapId: "skin_runway_pack",
    color: "#fde68a",
    glow: "rgba(253,230,138,0.55)",
    accent: "#fbbf24",
    sort: 70,
  },
  female_runway: {
    id: "female_runway",
    name: "Runway Ace F",
    blurb: "Couture combat coat · hero drop",
    gender: "female",
    currency: "iap",
    cost: 0,
    iapId: "skin_runway_pack",
    color: "#fda4af",
    glow: "rgba(253,164,175,0.6)",
    accent: "#fb7185",
    sort: 71,
  },
  female_apex: {
    id: "female_apex",
    name: "Apex Legend F",
    blurb: "Premium legendary suit",
    gender: "female",
    currency: "iap",
    cost: 0,
    iapId: "skin_apex_f",
    color: "#fb7185",
    glow: "rgba(251,113,133,0.6)",
    accent: "#fda4af",
    sort: 51,
  },
  male_tactical: {
    id: "male_tactical",
    name: "Urban Tactical M",
    blurb: "Black ops armor · male-first",
    gender: "male",
    currency: "coins",
    cost: 480,
    color: "#64748b",
    glow: "rgba(100,116,139,0.55)",
    accent: "#94a3b8",
    sort: 15,
  },
  male_street: {
    id: "male_street",
    name: "Street Phantom M",
    blurb: "Hoodie mask · free ladder",
    gender: "male",
    currency: "free",
    cost: 0,
    color: "#94a3b8",
    glow: "rgba(148,163,184,0.5)",
    accent: "#cbd5e1",
    sort: 5,
  },
  male_cyber: {
    id: "male_cyber",
    name: "Cyber Ronin M",
    blurb: "Neon coat · arc trails",
    gender: "male",
    currency: "gems",
    cost: 150,
    color: "#22d3ee",
    glow: "rgba(34,211,238,0.55)",
    accent: "#67e8f9",
    sort: 45,
  },
};

export const ALL_SKIN_IDS = (Object.keys(SKIN_DEFS) as SkinId[]).sort(
  (a, b) => SKIN_DEFS[a].sort - SKIN_DEFS[b].sort,
);

/** Legacy save ids → current */
export function migrateSkinId(raw: string): SkinId {
  const map: Record<string, SkinId> = {
    default: "male_default",
    sakura: "female_sakura",
    gold: "male_gold",
    void: "male_void",
  };
  if (raw in SKIN_DEFS) return raw as SkinId;
  return map[raw] ?? "male_default";
}

/** Canvas portrait for shop (gender silhouette + suit color). */
const iconCache = new Map<string, string>();

export function getSkinIconDataUrl(id: SkinId, size = 128): string {

  const key = `${id}_${size}`;
  const hit = iconCache.get(key);
  if (hit) return hit;
  if (typeof document === "undefined") return "";
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  if (!ctx) return "";
  drawSkinIcon(ctx, id, size);
  const url = c.toDataURL("image/png");
  iconCache.set(key, url);
  return url;
}

export function drawSkinIcon(ctx: CanvasRenderingContext2D, id: SkinId, size: number): void {
  const def = SKIN_DEFS[id];
  ctx.clearRect(0, 0, size, size);
  const g = ctx.createLinearGradient(0, 0, size, size);
  g.addColorStop(0, "#151a24");
  g.addColorStop(1, "#0a0d14");
  ctx.fillStyle = g;
  round(ctx, 4, 4, size - 8, size - 8, size * 0.18);
  ctx.fill();
  ctx.strokeStyle = def.color + "aa";
  ctx.lineWidth = 2;
  round(ctx, 4, 4, size - 8, size - 8, size * 0.18);
  ctx.stroke();

  ctx.save();
  ctx.translate(size * 0.5, size * 0.55);
  const s = size / 72;
  ctx.scale(s, s);
  drawBodySilhouette(ctx, def.gender, def.color, def.accent);
  ctx.restore();

  // lane badge
  ctx.fillStyle =
    def.currency === "free"
      ? "#3dff9a"
      : def.currency === "coins"
        ? "#ffd166"
        : def.currency === "gems"
          ? "#7ecbff"
          : "#f97316";
  ctx.font = `bold ${Math.max(9, size * 0.12)}px system-ui`;
  ctx.textAlign = "left";
  ctx.fillText(
    def.currency === "free"
      ? "FREE"
      : def.currency === "coins"
        ? "₿"
        : def.currency === "gems"
          ? "◆"
          : "$",
    8,
    size - 8,
  );

  // M / F
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.textAlign = "right";
  ctx.fillText(def.gender === "male" ? "♂" : "♀", size - 8, size - 8);
}

function drawBodySilhouette(
  ctx: CanvasRenderingContext2D,
  gender: SkinGender,
  color: string,
  accent: string,
): void {
  // shadow
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.ellipse(0, 22, gender === "male" ? 15 : 13, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  if (gender === "male") {
    // blocky pilot: wide shoulders, thick legs, short hair / cap read
    ctx.fillStyle = color;
    ctx.fillRect(-9, 4, 7, 14);
    ctx.fillRect(2, 4, 7, 14);
    round(ctx, -12, -12, 24, 20, 4);
    ctx.fill();
    ctx.fillRect(-15, -10, 7, 9);
    ctx.fillRect(8, -10, 7, 9);
    // head
    ctx.fillStyle = "#f0d5b8";
    ctx.beginPath();
    ctx.arc(0, -18, 8.5, 0, Math.PI * 2);
    ctx.fill();
    // short hair + cap brim
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.arc(0, -20, 8.5, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.fillRect(-11, -24, 22, 5);
    ctx.fillRect(6, -21, 8, 3);
  } else {
    // female pilot: tapered torso, hip flare, slim legs, long hair
    ctx.fillStyle = color;
    // slim legs
    ctx.fillRect(-6, 6, 4.5, 12);
    ctx.fillRect(1.5, 6, 4.5, 12);
    // hip flare
    ctx.beginPath();
    ctx.moveTo(-11, 2);
    ctx.lineTo(11, 2);
    ctx.lineTo(8, 8);
    ctx.lineTo(-8, 8);
    ctx.closePath();
    ctx.fill();
    // tapered torso
    ctx.beginPath();
    ctx.moveTo(-7, -11);
    ctx.lineTo(7, -11);
    ctx.lineTo(9, 3);
    ctx.lineTo(-9, 3);
    ctx.closePath();
    ctx.fill();
    // hip ribbon
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(-9, 1, 18, 3);
    ctx.globalAlpha = 1;
    // slim shoulders
    ctx.fillStyle = color;
    ctx.fillRect(-10, -9, 3.5, 8);
    ctx.fillRect(6.5, -9, 3.5, 8);
    // head smaller
    ctx.fillStyle = "#f0d5b8";
    ctx.beginPath();
    ctx.arc(0, -18, 7, 0, Math.PI * 2);
    ctx.fill();
    // long hair mass + ponytail
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(0, -19, 8, Math.PI * 1.05, -0.05);
    ctx.fill();
    ctx.fillRect(-9, -18, 3.5, 14);
    ctx.fillRect(5.5, -18, 3.5, 10);
    // ponytail
    ctx.beginPath();
    ctx.moveTo(7, -12);
    ctx.quadraticCurveTo(16, -4, 12, 10);
    ctx.quadraticCurveTo(10, 4, 7, -8);
    ctx.fill();
    // bangs
    ctx.fillRect(-6, -22, 12, 3);
  }

  // chest plate glow
  ctx.fillStyle = accent;
  ctx.globalAlpha = 0.85;
  ctx.fillRect(-4, -6, 8, 5);
  ctx.globalAlpha = 1;

  // visor
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(-5, -20, 10, 3);
}

function round(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function skinPriceLabel(def: SkinDef): string {
  if (def.currency === "free") return "FREE";
  if (def.currency === "coins") return `₿ ${def.cost}`;
  if (def.currency === "gems") return `◆ ${def.cost}`;
  return "$ PREMIUM";
}
