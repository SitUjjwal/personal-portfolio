import axeCore from "axe-core";
import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 4312;
const BASE_URL = `http://127.0.0.1:${PORT}`;

function loadEnvLocal() {
  const envPath = path.join(ROOT, ".env.local");
  if (!existsSync(envPath)) return;
  for (const line of readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const index = trimmed.indexOf("=");
    if (index === -1) continue;
    const key = trimmed.slice(0, index);
    const value = trimmed.slice(index + 1);
    if (!process.env[key]) process.env[key] = value;
  }
}

loadEnvLocal();

let exitCode = 0;

function pass(message) {
  console.log(`✔ ${message}`);
}

function fail(message) {
  console.error(`✖ ${message}`);
  exitCode = 1;
}

async function waitForServer(url, timeoutMs = 120000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const response = await fetch(url);
      if (response.ok || response.status < 500) return;
    } catch {
      // retry
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`Server not ready at ${url}`);
}

function spawnCommand(command, args) {
  return spawn(command, args, {
    cwd: ROOT,
    stdio: "inherit",
    shell: process.platform === "win32",
    env: { ...process.env },
  });
}

async function main() {
  console.log("Building…");
  await new Promise((resolve, reject) => {
    const build = spawnCommand("npm", ["run", "build"]);
    build.on("exit", (code) =>
      code === 0 ? resolve(undefined) : reject(new Error("Build failed")),
    );
  });

  const server = spawnCommand("npx", [
    "next",
    "start",
    "-p",
    String(PORT),
    "-H",
    "127.0.0.1",
  ]);
  await waitForServer(BASE_URL);

  const browser = await chromium.launch({
    headless: true,
    channel: "chrome",
  });

  try {
    // Download verification
    const download = await fetch(`${BASE_URL}/api/resume/download`);
    const disposition = download.headers.get("content-disposition") ?? "";
    const contentType = download.headers.get("content-type") ?? "";
    if (!download.ok) fail(`Resume download failed (${download.status})`);
    else if (!contentType.includes("pdf"))
      fail(`Unexpected download type: ${contentType}`);
    else if (!disposition.includes("attachment"))
      fail("Missing attachment disposition");
    else pass("Resume download headers ok");

    const ADMIN_TOKEN =
      process.env.ADMIN_TOKEN || process.env.PROJECTS_ADMIN_TOKEN || "";

    // Upload verification (memory/cloudinary fallback)
    const pdf = new Blob(["%PDF-1.4 verify"], { type: "application/pdf" });
    const resumeForm = new FormData();
    resumeForm.set("title", "Verify Resume");
    resumeForm.set("file", pdf, "verify.pdf");
    const uploadResume = await fetch(`${BASE_URL}/api/resume/upload`, {
      method: "POST",
      headers: ADMIN_TOKEN ? { Authorization: `Bearer ${ADMIN_TOKEN}` } : {},
      body: resumeForm,
    });
    if (uploadResume.status === 201) pass("Resume upload ok");
    else fail(`Resume upload failed (${uploadResume.status})`);

    const pngHeader = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
    const certForm = new FormData();
    certForm.set("title", "Verify Certificate");
    certForm.set("issuer", "Verifier");
    certForm.set(
      "file",
      new Blob([pngHeader], { type: "image/png" }),
      "verify.png",
    );
    const uploadCert = await fetch(`${BASE_URL}/api/certificates`, {
      method: "POST",
      headers: ADMIN_TOKEN ? { Authorization: `Bearer ${ADMIN_TOKEN}` } : {},
      body: certForm,
    });
    if (uploadCert.status === 201) pass("Certificate upload ok");
    else fail(`Certificate upload failed (${uploadCert.status})`);

    const page = await browser.newPage();
    await page.goto(BASE_URL, { waitUntil: "networkidle" });

    // Image optimization checks
    const imageChecks = await page.evaluate(() => {
      const images = [...document.querySelectorAll("#certificates img")];
      return {
        count: images.length,
        allHaveAlt: images.every((img) => Boolean(img.getAttribute("alt"))),
        nextOptimized: images.every((img) => {
          const src = img.getAttribute("src") || "";
          return src.includes("/_next/image") || src.startsWith("http");
        }),
      };
    });

    if (imageChecks.count === 0) fail("No certificate images found");
    else if (!imageChecks.allHaveAlt)
      fail("Certificate images missing alt text");
    else if (!imageChecks.nextOptimized)
      fail("Certificate images not optimized via next/image");
    else pass(`Image optimization ok (${imageChecks.count} images)`);

    // Resume preview presence + responsive sections
    const layout = await page.evaluate(() => {
      const resume = document.querySelector(
        "#resume iframe, #resume [role='status']",
      );
      const certificates = document.querySelector("#certificates");
      const overflow =
        document.documentElement.scrollWidth > window.innerWidth + 1;
      return {
        hasResume: Boolean(resume),
        hasCertificates: Boolean(certificates),
        overflow,
        width: window.innerWidth,
      };
    });

    if (!layout.hasResume || !layout.hasCertificates)
      fail("Resume/certificates sections missing");
    else if (layout.overflow) fail("Horizontal overflow on home page");
    else pass("Responsive media sections ok");

    await page.addScriptTag({ content: axeCore.source });
    const a11yHome = await page.evaluate(async () =>
      window.axe.run(document, {
        resultTypes: ["violations"],
        runOnly: ["wcag2a", "wcag2aa"],
      }),
    );
    if (a11yHome.violations.length) {
      for (const violation of a11yHome.violations) {
        console.error(`  a11y home [${violation.id}] ${violation.help}`);
      }
      fail(`Home a11y violations: ${a11yHome.violations.length}`);
    } else pass("Home accessibility ok");

    await page.goto(`${BASE_URL}/admin`, { waitUntil: "networkidle" });
    const adminChecks = await page.evaluate(() => ({
      hasResumeForm: Boolean(document.querySelector("#resume-file")),
      hasCertForm: Boolean(document.querySelector("#cert-file")),
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
    }));
    if (!adminChecks.hasResumeForm || !adminChecks.hasCertForm) {
      fail("Admin upload forms missing");
    } else if (adminChecks.overflow) {
      fail("Admin page horizontal overflow");
    } else {
      pass("Admin upload interface ok");
    }

    await page.addScriptTag({ content: axeCore.source });
    const a11yAdmin = await page.evaluate(async () =>
      window.axe.run(document, {
        resultTypes: ["violations"],
        runOnly: ["wcag2a", "wcag2aa"],
      }),
    );
    if (a11yAdmin.violations.length) {
      for (const violation of a11yAdmin.violations) {
        console.error(`  a11y admin [${violation.id}] ${violation.help}`);
      }
      fail(`Admin a11y violations: ${a11yAdmin.violations.length}`);
    } else pass("Admin accessibility ok");

    await page.close();
  } finally {
    await browser.close();
    server.kill();
  }

  if (exitCode !== 0) {
    console.error("\nMedia verification failed.");
    process.exit(exitCode);
  }
  console.log("\nAll media verifications passed.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
