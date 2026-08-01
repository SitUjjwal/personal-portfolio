import axeCore from "axe-core";
import * as chromeLauncher from "chrome-launcher";
import lighthouse from "lighthouse";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, devices } from "playwright";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 4311;
const BASE_URL = `http://127.0.0.1:${PORT}`;

let exitCode = 0;

function fail(message) {
  console.error(`✖ ${message}`);
  exitCode = 1;
}

function pass(message) {
  console.log(`✔ ${message}`);
}

async function waitForServer(url, timeoutMs = 120000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const response = await fetch(url);
      if (response.ok || response.status < 500) return;
    } catch {
      // retry until ready
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`Server did not become ready at ${url}`);
}

function spawnCommand(command, args) {
  return spawn(command, args, {
    cwd: ROOT,
    stdio: "inherit",
    shell: process.platform === "win32",
    env: { ...process.env },
  });
}

async function runBuild() {
  console.log("Building production bundle…");
  await new Promise((resolve, reject) => {
    const build = spawnCommand("npm", ["run", "build"]);
    build.on("exit", (code) =>
      code === 0 ? resolve(undefined) : reject(new Error("Build failed")),
    );
  });
}

async function startProductionServer() {
  const child = spawnCommand("npx", [
    "next",
    "start",
    "-p",
    String(PORT),
    "-H",
    "127.0.0.1",
  ]);
  await waitForServer(BASE_URL);
  return child;
}

async function checkResponsiveness(browser) {
  const scenarios = [
    { name: "mobile", options: devices["iPhone 13"] },
    { name: "tablet", options: { viewport: { width: 768, height: 1024 } } },
    { name: "desktop", options: { viewport: { width: 1440, height: 900 } } },
  ];

  for (const scenario of scenarios) {
    const context = await browser.newContext(scenario.options);
    const page = await context.newPage();
    await page.goto(BASE_URL, { waitUntil: "networkidle" });

    const checks = await page.evaluate(() => {
      const overflowX =
        document.documentElement.scrollWidth > window.innerWidth + 1;
      return {
        hasHeader: Boolean(document.querySelector("header")),
        hasMain: Boolean(document.querySelector("main")),
        hasFooter: Boolean(document.querySelector("footer")),
        hasHero: Boolean(document.querySelector("#top")),
        hasNav: Boolean(
          document.querySelector(
            'nav[aria-label="Primary"], nav[aria-label="Mobile"]',
          ),
        ),
        overflowX,
        width: window.innerWidth,
      };
    });

    if (
      !checks.hasHeader ||
      !checks.hasMain ||
      !checks.hasFooter ||
      !checks.hasHero ||
      !checks.hasNav
    ) {
      fail(`${scenario.name}: missing core landmarks`);
    } else if (checks.overflowX) {
      fail(`${scenario.name}: horizontal overflow at ${checks.width}px`);
    } else {
      pass(`${scenario.name} responsive layout ok (${checks.width}px)`);
    }

    await context.close();
  }
}

async function checkAccessibility(browser) {
  const page = await browser.newPage();
  await page.goto(BASE_URL, { waitUntil: "networkidle" });
  await page.addScriptTag({ content: axeCore.source });

  const results = await page.evaluate(async () => {
    return window.axe.run(document, {
      resultTypes: ["violations"],
      runOnly: ["wcag2a", "wcag2aa", "best-practice"],
    });
  });

  if (results.violations.length > 0) {
    for (const violation of results.violations) {
      console.error(
        `  a11y [${violation.impact}] ${violation.id}: ${violation.help}`,
      );
    }
    fail(`Accessibility: ${results.violations.length} violation(s)`);
  } else {
    pass("Accessibility: no axe violations");
  }

  await page.close();
}

async function checkConsoleErrors(browser) {
  const page = await browser.newPage();
  const errors = [];

  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => {
    errors.push(error.message);
  });

  await page.goto(BASE_URL, { waitUntil: "networkidle" });
  await new Promise((resolve) => setTimeout(resolve, 1500));

  const filtered = errors.filter(
    (message) =>
      !message.includes("Download the React DevTools") &&
      !message.toLowerCase().includes("favicon"),
  );

  if (filtered.length > 0) {
    for (const message of filtered) console.error(`  console: ${message}`);
    fail(`Console: ${filtered.length} error(s)`);
  } else {
    pass("Console: no errors");
  }

  await page.close();
}

async function checkLighthouse() {
  // Warm the server so first-byte latency does not skew the score.
  await fetch(BASE_URL);

  const chrome = await chromeLauncher.launch({
    chromeFlags: ["--headless", "--no-sandbox", "--disable-gpu"],
  });

  try {
    const result = await lighthouse(BASE_URL, {
      port: chrome.port,
      output: "json",
      logLevel: "error",
      onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
      formFactor: "mobile",
      screenEmulation: {
        mobile: true,
        width: 412,
        height: 915,
        deviceScaleFactor: 2.625,
      },
    });

    const categories = result?.lhr?.categories ?? {};
    const scores = {
      performance: Math.round((categories.performance?.score ?? 0) * 100),
      accessibility: Math.round((categories.accessibility?.score ?? 0) * 100),
      bestPractices: Math.round(
        (categories["best-practices"]?.score ?? 0) * 100,
      ),
      seo: Math.round((categories.seo?.score ?? 0) * 100),
    };

    console.log(
      `  Lighthouse → perf ${scores.performance}, a11y ${scores.accessibility}, bp ${scores.bestPractices}, seo ${scores.seo}`,
    );

    if (scores.performance < 80) {
      const audits = result?.lhr?.audits ?? {};
      for (const key of [
        "largest-contentful-paint",
        "total-blocking-time",
        "cumulative-layout-shift",
        "unused-javascript",
      ]) {
        const audit = audits[key];
        if (audit) {
          console.error(`  ${key}: ${audit.displayValue ?? audit.title}`);
        }
      }
      fail(`Lighthouse performance below 80 (${scores.performance})`);
    } else {
      pass(`Lighthouse performance ${scores.performance}`);
    }

    if (scores.accessibility < 90) {
      fail(`Lighthouse accessibility below 90 (${scores.accessibility})`);
    } else {
      pass(`Lighthouse accessibility ${scores.accessibility}`);
    }
  } finally {
    try {
      await chrome.kill();
    } catch {
      // Windows may throw EPERM while cleaning temp profiles.
    }
  }
}

async function main() {
  await runBuild();
  const server = await startProductionServer();
  const browser = await chromium.launch({
    headless: true,
    channel: "chrome",
  });

  try {
    console.log("\nRunning verification suite…\n");
    await checkResponsiveness(browser);
    await checkAccessibility(browser);
    await checkConsoleErrors(browser);
    await checkLighthouse();
  } finally {
    await browser.close();
    server.kill();
  }

  if (exitCode !== 0) {
    console.error("\nVerification failed.");
    process.exit(exitCode);
  }

  console.log("\nAll verifications passed.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
