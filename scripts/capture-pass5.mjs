import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { chromium } from "playwright-core";

const host = "127.0.0.1";
const port = 4173;
const base = `http://${host}:${port}`;
const server = spawn(process.execPath, ["node_modules/vite/bin/vite.js", "preview", "--host", host, "--port", String(port), "--strictPort"], { stdio: "ignore" });
let browser;

async function waitForServer() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try { if ((await fetch(base)).ok) return; } catch { /* server is still starting */ }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error("Vite preview did not become ready on port 4173.");
}
async function ready(page, route) {
  await page.goto(`${base}${route}`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(750);
}
async function activateCheckChart(page, name) {
  if (name !== "check") return;
  await page.locator("#sellability").scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(100);
}

try {
  await waitForServer();
  mkdirSync("screenshots", { recursive: true });
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/usr/bin/chromium", headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
  for (const [name, route] of [["home", "/"], ["check", "/check"], ["method", "/method"]]) {
    const desktop = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
    await ready(desktop, route);
    await activateCheckChart(desktop, name);
    await desktop.screenshot({ path: `screenshots/pass-5-${name}-desktop.png`, fullPage: true });
    await desktop.close();

    const mobile = await browser.newPage({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    await ready(mobile, route);
    await activateCheckChart(mobile, name);
    await mobile.screenshot({ path: `screenshots/pass-5-${name}-mobile-375.png`, fullPage: true });
    if (name === "check") {
      const details = mobile.locator("details.method-details").first();
      if (await details.count()) {
        await details.evaluate((element) => { element.open = true; });
        await mobile.screenshot({ path: "screenshots/pass-5-check-computation-open-mobile-375.png", fullPage: true });
      }
    }
    if (name === "home") {
      await mobile.getByRole("button", { name: "Menu" }).click();
      await mobile.waitForTimeout(260);
      await mobile.screenshot({ path: "screenshots/pass-5-home-mobile-drawer-375.png", fullPage: true });
    }
    await mobile.close();
  }
  const faq = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await ready(faq, "/");
  await faq.locator(".faq-list details").last().evaluate((element) => { element.open = true; });
  await faq.screenshot({ path: "screenshots/pass-5-home-computed-open-desktop.png", fullPage: true });
  await faq.close();
  console.log("Captured Pass 5 Home, Check and Method at desktop and 375px, plus drawer and disclosures.");
} finally {
  if (browser) await browser.close();
  server.kill("SIGTERM");
}
