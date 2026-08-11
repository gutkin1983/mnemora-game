/**
 * One-shot: prepare web assets + add/sync Capacitor platforms when possible.
 * Run on a Mac (iOS) or any machine with Android Studio (Android).
 *
 *   node scripts/setup-native-platforms.mjs
 *   node scripts/setup-native-platforms.mjs --android-only
 *   node scripts/setup-native-platforms.mjs --ios-only
 */
import { existsSync } from "fs";
import { spawnSync } from "child_process";
import { join } from "path";

const root = process.cwd();
const args = new Set(process.argv.slice(2));
const androidOnly = args.has("--android-only");
const iosOnly = args.has("--ios-only");

function run(cmd, cargs, opts = {}) {
  console.log(">", cmd, cargs.join(" "));
  const r = spawnSync(cmd, cargs, { stdio: "inherit", shell: false, ...opts });
  if (r.status !== 0) {
    console.error("Command failed:", cmd, cargs.join(" "));
    process.exit(r.status ?? 1);
  }
}

// 1) Ensure web build exists
const hasStatic =
  existsSync(join(root, ".vercel/output/static")) ||
  existsSync(join(root, "dist/client")) ||
  existsSync(join(root, "dist"));
if (!hasStatic) {
  console.log("[setup] Building web…");
  run("npm", ["run", "build"]);
}

// 2) prepare native-www
run("node", ["scripts/prepare-native.mjs"]);

// 3) add platforms
if (!iosOnly && !existsSync(join(root, "android"))) {
  console.log("[setup] Adding Android platform…");
  run("npx", ["cap", "add", "android"]);
}
if (!androidOnly && !existsSync(join(root, "ios"))) {
  if (process.platform === "darwin") {
    console.log("[setup] Adding iOS platform…");
    run("npx", ["cap", "add", "ios"]);
  } else {
    console.warn(
      "[setup] Skipping iOS (requires macOS + Xcode). Run on a Mac: npx cap add ios",
    );
  }
}

// 4) sync
run("npx", ["cap", "sync"]);

console.log(`
[setup] Done.

  Android Studio:  npx cap open android
  Xcode (Mac):     npx cap open ios

  Snippets to merge:
    native-templates/android/AndroidManifest.snippet.xml
    native-templates/ios/Info.plist.snippet.xml

  Full guide: docs/IOS_ANDROID_LAUNCH.md
`);
