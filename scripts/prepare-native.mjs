/**
 * Copy Vercel/Nitro static output into native-www for Capacitor.
 * Injects mobile viewport / safe-area meta for iOS + Android WebView.
 */
import {
  cpSync,
  existsSync,
  mkdirSync,
  rmSync,
  writeFileSync,
  readFileSync,
} from "fs";
import { join } from "path";

const root = process.cwd();
const candidates = [
  join(root, ".vercel/output/static"),
  join(root, "dist/client"),
  join(root, "dist"),
];
const src = candidates.find((p) => existsSync(p));
const dest = join(root, "native-www");

if (!src) {
  console.error(
    "[prepare-native] No static build found. Run: npm run build\n  looked for:",
    candidates.join(", "),
  );
  process.exit(1);
}

rmSync(dest, { recursive: true, force: true });
mkdirSync(dest, { recursive: true });
cpSync(src, dest, { recursive: true });

// Strip handoff dumps so iOS/Android packages stay lean
try {
  const dl = join(dest, "downloads");
  if (existsSync(dl)) {
    for (const name of ["REVOXEL-NEON-v3.11.6.zip", "REVOXEL-NEON-FINAL-v1.1.0.zip", "REVOXEL-NEON-FINAL-v1.1.0.tar.gz"]) {
      const f = join(dl, name);
      if (existsSync(f)) rmSync(f, { force: true });
    }
  }
} catch { /* ignore */ }


const index = join(dest, "index.html");
if (!existsSync(index)) {
  const nested = join(dest, "public", "index.html");
  if (existsSync(nested)) {
    cpSync(join(dest, "public"), dest, { recursive: true });
  } else {
    writeFileSync(
      index,
      `<!doctype html><html lang="en"><head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no,maximum-scale=1"/>
<meta name="apple-mobile-web-app-capable" content="yes"/>
<meta name="mobile-web-app-capable" content="yes"/>
<meta name="theme-color" content="#0c1210"/>
<title>MNEMORA</title>
</head><body style="margin:0;background:#0c1210;color:#fff;font-family:system-ui">
<div id="root">Loading MNEMORA…</div>
</body></html>`,
    );
  }
}

try {
  let html = readFileSync(index, "utf8");
  const viewport =
    'content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no,maximum-scale=1"';
  if (/content="width=device-width[^"]*"/.test(html)) {
    html = html.replace(/content="width=device-width[^"]*"/, viewport);
  } else if (html.includes("<head>")) {
    html = html.replace(
      "<head>",
      `<head><meta name="viewport" ${viewport}/>`,
    );
  }
  if (!html.includes("apple-mobile-web-app-capable")) {
    html = html.replace(
      "<head>",
      `<head><meta name="apple-mobile-web-app-capable" content="yes"/><meta name="mobile-web-app-capable" content="yes"/><meta name="theme-color" content="#0c1210"/>`,
    );
  }
  if (!html.includes("touch-action")) {
    html = html.replace(
      "</head>",
      `<style>html,body,#root{height:100%;margin:0;overflow:hidden;background:#0c1210;touch-action:none;-webkit-user-select:none;user-select:none}</style></head>`,
    );
  }
  writeFileSync(index, html);
} catch (e) {
  console.warn("[prepare-native] index patch skipped", e);
}

writeFileSync(
  join(dest, "native-build.json"),
  JSON.stringify(
    {
      builtAt: new Date().toISOString(),
      app: "mnemora",
      appId: "com.mnemora.game",
      appName: "MNEMORA",
      source: src,
      platforms: ["ios", "android"],
      plugins: [
        "@capacitor/app",
        "@capacitor/status-bar",
        "@capacitor/splash-screen",
        "@capacitor/haptics",
        "@capacitor-community/admob",
        "@capgo/native-purchases",
      ],
    },
    null,
    2,
  ),
);

console.log("[prepare-native] native-www ready from", src);
console.log("[prepare-native] Next: npx cap sync && npx cap open ios|android");
console.log("[prepare-native] Guide: docs/IOS_ANDROID_LAUNCH.md");
