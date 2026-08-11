#!/usr/bin/env node
import fs from "fs";
const checks = {
  androidProject: fs.existsSync("android/app/build.gradle"),
  capSynced: fs.existsSync("android/app/src/main/assets/public"),
  nativeWww: fs.existsSync("native-www") || fs.existsSync(".vercel/output/static"),
  doc: fs.existsSync("docs/ANDROID_AAB.md"),
  sdk: Boolean(process.env.ANDROID_HOME),
};
console.log(JSON.stringify({ task: "E1.1", checks, next: checks.sdk ? "run ./gradlew bundleRelease" : "set ANDROID_HOME + keystore on dev machine" }, null, 2));
process.exit(checks.androidProject && checks.doc ? 0 : 1);
