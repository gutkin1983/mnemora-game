import { GAME_IDENTITY } from "./config";
import { buildShareMomentText, prestigeTitleFor } from "./systems/storeHitP012";
/**
 * Death share card — canvas PNG for USP "Death is content".
 */
export type DeathShareInput = {
  grade: string;
  killer: string;
  tip: string;
  stage: number;
  kills: number;
  combo: number;
  version: string;
  weapon?: string;
};

const deathFrameImg: { el: HTMLImageElement | null; ready: boolean } = {
  el: null,
  ready: false,
};

function ensureDeathFrame() {
  if (typeof Image === "undefined") return;
  if (!deathFrameImg.el) {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      deathFrameImg.ready = true;
    };
    img.src = "/ui/death-card-frame.png?v=345";
    deathFrameImg.el = img;
  }
}

/** Build a 1080×1350 portrait share card; returns data URL or null on SSR. */
export function renderDeathShareCard(input: DeathShareInput): string | null {
  if (typeof document === "undefined") return null;
  ensureDeathFrame();
  const W = 1080;
  const H = 1350;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d");
  if (!ctx) return null;

  // background
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#1a0a12");
  g.addColorStop(0.45, "#0c1210");
  g.addColorStop(1, "#05080a");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // ART-3 ornate death frame (under content)
  try {
    const fr = deathFrameImg.el;
    if (fr && fr.complete && fr.naturalWidth > 0) {
      ctx.globalAlpha = 0.92;
      ctx.drawImage(fr, 0, 0, W, H);
      ctx.globalAlpha = 1;
      // readable panel in center
      ctx.fillStyle = "rgba(6,10,12,0.72)";
      roundRect(ctx, 90, 160, W - 180, H - 320, 28);
      ctx.fill();
    }
  } catch {
    /* */
  }

  // P2 voxel frame — same language as combat (not photo)
  ctx.strokeStyle = "rgba(92,242,255,0.08)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 20; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 54, 0);
    ctx.lineTo(i * 54, H);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * 68);
    ctx.lineTo(W, i * 68);
    ctx.stroke();
  }
  // cube corners
  ctx.fillStyle = "rgba(61,217,212,0.35)";
  for (const [x, y] of [[40, 40], [W - 60, 40], [40, H - 60], [W - 60, H - 60]]) {
    ctx.fillRect(x, y, 20, 20);
    ctx.fillStyle = "rgba(255,209,102,0.4)";
    ctx.fillRect(x + 4, y + 4, 12, 6);
    ctx.fillStyle = "rgba(61,217,212,0.35)";
  }
  ctx.strokeStyle = "rgba(255,209,102,0.5)";
  ctx.lineWidth = 6;
  ctx.strokeRect(28, 28, W - 56, H - 56);

  // vignette rings
  ctx.strokeStyle = "rgba(255,45,149,0.35)";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(W / 2, H * 0.38, 280, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(45,226,230,0.2)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(W / 2, H * 0.38, 340, 0, Math.PI * 2);
  ctx.stroke();

  // brand
  ctx.fillStyle = "#3dd9d4";
  ctx.font = "800 42px system-ui,Segoe UI,sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(GAME_IDENTITY.title, W / 2, 120);
  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.font = "700 28px system-ui,sans-serif";
  ctx.fillText("DEATH IS CONTENT", W / 2, 170);

  // grade badge
  ctx.fillStyle = "rgba(255,45,149,0.25)";
  roundRect(ctx, W / 2 - 160, 220, 320, 120, 24);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,120,160,0.7)";
  ctx.lineWidth = 4;
  roundRect(ctx, W / 2 - 160, 220, 320, 120, 24);
  ctx.stroke();
  ctx.fillStyle = "#fecdd3";
  ctx.font = "900 72px system-ui,sans-serif";
  ctx.fillText(`RANK ${input.grade || "—"}`, W / 2, 300);

  // DOWN
  ctx.fillStyle = "#fff1f2";
  ctx.font = "900 110px system-ui,sans-serif";
  ctx.fillText("DOWN", W / 2, 480);

  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.font = "700 32px system-ui,sans-serif";
  ctx.fillText("DOWNED BY", W / 2, 560);
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 56px system-ui,sans-serif";
  const killer = (input.killer || "FOE").slice(0, 22);
  ctx.fillText(killer, W / 2, 630);

  // tip box
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  roundRect(ctx, 80, 700, W - 160, 220, 28);
  ctx.fill();
  ctx.fillStyle = "#fda4af";
  ctx.font = "700 28px system-ui,sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("💡 TIP", 120, 760);
  ctx.fillStyle = "rgba(255,255,255,0.88)";
  ctx.font = "600 34px system-ui,sans-serif";
  wrapText(ctx, input.tip || "Strafe · DASH · focus fire", 120, 820, W - 240, 44);

  // stats row
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  ctx.font = "700 32px system-ui,sans-serif";
  ctx.fillText(`STAGE ${input.stage}`, W * 0.25, 1000);
  ctx.fillText(`${input.kills} KILLS`, W * 0.5, 1000);
  ctx.fillText(`COMBO ${input.combo}`, W * 0.75, 1000);
  if (input.weapon) {
    ctx.fillStyle = "#5cf2ff";
    ctx.font = "700 30px system-ui,sans-serif";
    ctx.fillText(input.weapon.replace(/_/g, " ").toUpperCase(), W / 2, 1060);
  }

  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.font = "600 26px system-ui,sans-serif";
  ctx.fillText(`v${input.version} · share your wipe`, W / 2, 1180);

  try {
    return c.toDataURL("image/png");
  } catch {
    return null;
  }
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxW: number,
  lineH: number,
) {
  const words = text.split(" ");
  let line = "";
  let yy = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = w;
      yy += lineH;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
}

/** Trigger browser download of data URL */
export function downloadDataUrl(dataUrl: string, filename: string) {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = filename;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
}
