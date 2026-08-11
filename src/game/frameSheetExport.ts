/**
 * Export MagicaVoxel-style frame sheets as data URLs (Unity / art handoff).
 * Same grid as charAtlas: idle + walk0-3 + shoot.
 */
import {
  ensureCharAtlas,
  getCharCanvas,
  type CharAtlasKey,
  type AnimFrame,
} from "./charAtlas";

const ROLES: CharAtlasKey[] = [
  "hero",
  "runner",
  "swarmling",
  "assassin",
  "shooter",
  "sniper",
  "turret",
  "drone",
  "tank",
  "brute",
  "elite",
  "grenadier",
  "shaman",
  "frost",
  "pyro",
  "boss",
];

const FRAMES: AnimFrame[] = ["idle", "walk0", "walk1", "walk2", "walk3", "shoot"];

/** Horizontal sheet: frames left→right */
export function exportRoleSheetDataUrl(role: CharAtlasKey): string | null {
  if (typeof document === "undefined") return null;
  ensureCharAtlas();
  const fw = 96;
  const fh = 96;
  const c = document.createElement("canvas");
  c.width = fw * FRAMES.length;
  c.height = fh;
  const ctx = c.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  FRAMES.forEach((fr, i) => {
    const frame = getCharCanvas(role, fr);
    if (frame) ctx.drawImage(frame, i * fw, 0);
  });
  return c.toDataURL("image/png");
}

export function listExportRoles(): CharAtlasKey[] {
  return [...ROLES];
}

export function exportAllSheets(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const r of ROLES) {
    const u = exportRoleSheetDataUrl(r);
    if (u) out[r] = u;
  }
  return out;
}
