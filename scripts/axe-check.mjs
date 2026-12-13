import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { chromium } from "playwright-core";

const host = "127.0.0.1";
const port = 4173;
const base = `http://${host}:${port}`;
const server = spawn(process.execPath, ["node_modules/vite/bin/vite.js", "preview", "--host", host, "--port", String(port), "--strictPort"], { stdio: "ignore" });
let browser;

async function waitForServer() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const response = await fetch(base);
      if (response.ok) return;
    } catch { /* server is still starting */ }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error("Vite preview did not become ready on port 4173.");
}

try {
  await waitForServer();
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/usr/bin/chromium", headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
  const report = { generatedAt: new Date().toISOString(), pages: [] };
  for (const route of ["/", "/check", "/method", "/review", "/replay"]) {
    const context = await browser.newContext({ viewport: { width: 1365, height: 900 } });
    const page = await context.newPage();
    await page.goto(`${base}${route}`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    if (route === "/check") {
      await page.locator("#sellability").scrollIntoViewIfNeeded();
      await page.waitForTimeout(700);
      await page.evaluate(() => window.scrollTo(0, 0));
    }
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    const pageResult = {
      route,
      violations: results.violations.map(({ id, impact, help, helpUrl, nodes }) => ({ id, impact, help, helpUrl, nodeCount: nodes.length, nodes: nodes.map((node) => ({ target: node.target, summary: node.failureSummary })) })),
      passes: results.passes.length,
      incomplete: results.incomplete.length,
    };
    report.pages.push(pageResult);
    const serious = results.violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical");
    console.log(`${route}: ${results.violations.length} axe violation(s), ${serious.length} serious/critical; ${results.passes.length} rules passed.`);
    await context.close();
    if (serious.length) {
      mkdirSync("reports", { recursive: true });
      writeFileSync("reports/axe-pass5.json", JSON.stringify(report, null, 2));
      process.exitCode = 1;
    }
  }
  mkdirSync("reports", { recursive: true });
  writeFileSync("reports/axe-pass5.json", JSON.stringify(report, null, 2));
} finally {
  if (browser) await browser.close();
  server.kill("SIGTERM");
}
