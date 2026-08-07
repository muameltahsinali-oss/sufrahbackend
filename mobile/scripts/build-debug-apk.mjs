import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const mobileRoot = path.join(root, "..");
const androidDir = path.join(mobileRoot, "android");

const javaCandidates = [
  process.env.JAVA_HOME,
  "C:\\Program Files\\Microsoft\\jdk-21.0.12.8-hotspot",
  "C:\\Program Files\\Microsoft\\jdk-17.0.20.8-hotspot",
  "C:\\Program Files\\Android\\Android Studio\\jbr",
].filter(Boolean);

let javaHome = javaCandidates.find((p) => existsSync(p));
if (!javaHome) {
  console.error("No suitable JDK found. Install JDK 21.");
  process.exit(1);
}

process.env.JAVA_HOME = javaHome;
process.env.ANDROID_HOME = process.env.ANDROID_HOME || path.join(process.env.LOCALAPPDATA || "", "Android", "Sdk");
process.env.ANDROID_SDK_ROOT = process.env.ANDROID_HOME;

const gradlew = path.join(androidDir, process.platform === "win32" ? "gradlew.bat" : "gradlew");
const result = spawnSync(gradlew, ["assembleDebug", "--no-daemon"], {
  cwd: androidDir,
  env: process.env,
  stdio: "inherit",
  shell: true,
});

if (result.status !== 0) process.exit(result.status || 1);

const apkSrc = path.join(androidDir, "app", "build", "outputs", "apk", "debug", "app-debug.apk");
const distDir = path.join(mobileRoot, "dist");
mkdirSync(distDir, { recursive: true });
const apkDest = path.join(distDir, "tawlah-restaurant-debug.apk");
copyFileSync(apkSrc, apkDest);
console.log(`APK ready: ${apkDest}`);
