import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";

const host = "127.0.0.1";
const port = 4173;
const base = `http://${host}:${port}`;
const server = spawn(process.execPath, ["node_modules/vite/bin/vite.js", "preview", "--host", host, "--port", String(port), "--strictPort"], { stdio: "ignore" });

async function waitForServer() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      if ((await fetch(base)).ok) return;
    } catch { /* server is still starting */ }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error("Vite preview did not become ready on port 4173.");
}

try {
  await waitForServer();
  mkdirSync("reports", { recursive: true });
  for (const [route, name] of [["/", "home"], ["/check", "check"], ["/method", "method"], ["/review", "review"], ["/replay", "replay"]]) {
    const output = `reports/lighthouse-final-${name}-mobile.json`;
    const result = spawnSync("pnpm", ["exec", "lighthouse", `${base}${route}`, `--chrome-path=${process.env.CHROME_PATH || "/usr/bin/chromium"}`, "--chrome-flags=--no-sandbox --headless --disable-dev-shm-usage", "--form-factor=mobile", "--throttling-method=simulate", "--only-categories=performance,accessibility,best-practices", "--output=json", `--output-path=${output}`, "--quiet"], { encoding: "utf8", timeout: 180000 });
    if (result.status !== 0) throw new Error(`Lighthouse failed for ${route}: ${result.stderr || result.stdout}`);
    const report = JSON.parse(readFileSync(output, "utf8"));
    const score = (id) => Math.round((report.categories[id]?.score ?? 0) * 100);
    console.log(`${route}: Performance ${score("performance")}, Accessibility ${score("accessibility")}, Best Practices ${score("best-practices")} — ${output}`);
  }
} finally {
  server.kill("SIGTERM");
}
