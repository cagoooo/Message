#!/usr/bin/env node
/**
 * 把 scripts/og-image.html 拍成 1200×630 的分享圖 public/og-image.png
 * 用電腦裡現成的 Chrome／Edge（無視窗模式），中文字型才會和網站一致
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const output = resolve(here, "..", "public", "og-image.png");
const browser = [
  process.env.CHROME_PATH,
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
].find((p) => p && existsSync(p));

if (!browser) {
  console.error("✗ 找不到 Chrome 或 Edge，可以用環境變數 CHROME_PATH 指定位置");
  process.exit(1);
}

// 用一次性的設定資料夾，不會動到使用者正在開的瀏覽器
const profile = mkdtempSync(join(tmpdir(), "og-image-"));
try {
  execFileSync(
    browser,
    [
      "--headless=new",
      `--user-data-dir=${profile}`,
      "--hide-scrollbars",
      "--window-size=1200,630",
      "--virtual-time-budget=10000",
      `--screenshot=${output}`,
      pathToFileURL(resolve(here, "og-image.html")).href,
    ],
    { stdio: "ignore", timeout: 60_000 },
  );
} finally {
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
}
console.log(`✓ 分享圖完成：${output}（${Math.round(statSync(output).size / 1024)} KB）`);
