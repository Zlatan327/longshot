import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { chromium } from "playwright-core";

const host = "127.0.0.1";
const port = 4174;
const base = `http://${host}:${port}`;
const server = spawn(process.execPath, ["node_modules/vite/bin/vite.js", "preview", "--host", host, "--port", String(port), "--strictPort"], { stdio: "ignore" });
let browser;

async function waitForServer() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try { if ((await fetch(base)).ok) return; } catch { /* server is still starting */ }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error("Vite preview did not become ready on port 4174.");
}

async function capture(page, suffix) {
  await page.goto(`${base}/check`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.locator("#verdict").scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "Verify payload hash" }).click();
  await page.getByText("Payload matches the displayed SHA-256 hash.").waitFor();
  await page.waitForTimeout(180);
  await page.addStyleTag({ content: ".site-header { position: relative !important; }" });
  await page.screenshot({ path: `screenshots/pass-2-verdict-${suffix}.png`, fullPage: false });
  const cardSuffix = suffix.endsWith("375") ? "mobile-375" : "desktop";
  await page.locator("article.verdict-card").screenshot({ path: `screenshots/pass-2-verdict-card-${cardSuffix}.png` });
}

try {
  await waitForServer();
  mkdirSync("screenshots", { recursive: true });
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/usr/bin/chromium", headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
  const desktop = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  await capture(desktop, "verified-desktop");
  await desktop.close();
  const mobile = await browser.newPage({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await capture(mobile, "verified-mobile-375");
  await mobile.screenshot({ path: "screenshots/pass-2-check-mobile-375.png", fullPage: true });
  await mobile.close();
  console.log("Captured Pass 2 verdict and verified attestation at desktop and 375px mobile.");
} finally {
  if (browser) await browser.close();
  server.kill("SIGTERM");
}
