#!/usr/bin/env node
import fs from "fs";
const checks = {
  T0_freeze: fs.existsSync("docs/FREEZE.md") && fs.readFileSync("src/game/config.ts","utf8").includes("FEATURE_FREEZE = true"),
  T1_kpi: fs.existsSync("docs/KPI_SHEET.md"),
  T2_aab: fs.existsSync("docs/ANDROID_AAB.md") && fs.existsSync("android/app/build.gradle"),
  T3_tf: fs.existsSync("docs/IOS_TESTFLIGHT.md") && fs.existsSync("ios/App"),
  T4_analytics: fs.existsSync("docs/ANALYTICS_PROD.md") && fs.existsSync("src/lib/analytics/firebase.ts"),
  T5_privacy: fs.existsSync("public/privacy.html") && fs.existsSync("public/support.html"),
};
const done = Object.values(checks).filter(Boolean).length;
const total = Object.keys(checks).length;
console.log(JSON.stringify({ task: "0-5", done, total, pct: Math.round(done/total*100), checks }, null, 2));
process.exit(done === total ? 0 : 1);
