/**
 * Makes Portfolio Recordings of a live school website, in phone and desktop views.
 * Usage: npm run record -- <url> <slug> [--seconds 12]
 * Writes to public/portfolio/<slug>/:
 *   phone.mp4, desktop.mp4             smooth scroll from top to bottom
 *   phone-full.png, desktop-full.png   crisp full-page screenshots (Templates scroll through these)
 *   phone.png, desktop.png             first screen only
 */
import { mkdirSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { chromium, type BrowserContextOptions } from "playwright";
import { findPlaywrightChromium } from "./lib/browser";
import { ffmpeg } from "./lib/ffmpeg";
import { PUBLIC } from "./lib/paths";

const VIEWS: Record<"phone" | "desktop", BrowserContextOptions> = {
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5 },
};
/** Long pages are cut off after this many screens so screenshots stay a sensible size. */
const MAX_SCREENS = 7;

const [url, slug, ...rest] = process.argv.slice(2);
const seconds = Number(rest[rest.indexOf("--seconds") + 1]) || 12;
if (!url || !slug || !/^[a-z0-9-]+$/.test(slug)) {
  console.error("Usage: npm run record -- <url> <slug> [--seconds 12]   (slug: lowercase-with-dashes)");
  process.exit(1);
}

const outDir = join(PUBLIC, "portfolio", slug);
mkdirSync(outDir, { recursive: true });
const executablePath = findPlaywrightChromium() ?? undefined;
const browser = await chromium.launch({ executablePath });

for (const [name, opts] of Object.entries(VIEWS)) {
  const vp = opts.viewport!;
  const rawDir = join(outDir, `.raw-${name}`);
  const contextStart = Date.now();
  const context = await browser.newContext({ ...opts, recordVideo: { dir: rawDir, size: { width: vp.width, height: vp.height } } });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: "load", timeout: 60_000 });
  // Sites often redirect phones to a mobile URL; wait for things to settle.
  await page.waitForLoadState("networkidle", { timeout: 15_000 }).catch(() => {});
  await page.waitForTimeout(800);
  // Scroll through once so lazy-loaded images appear, then go back to the top.
  await page.evaluate(`(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 400) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
    window.scrollTo(0, 0);
  })()`);
  await page.waitForTimeout(1200);
  await page.screenshot({ path: join(outDir, `${name}.png`) });
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.screenshot({
    path: join(outDir, `${name}-full.png`),
    fullPage: true,
    clip: { x: 0, y: 0, width: vp.width, height: Math.min(height, vp.height * MAX_SCREENS) },
  });
  // The recorded part: a pause, an eased scroll, a pause.
  const recordStart = Date.now();
  await page.waitForTimeout(1000);
  // Passed as a string: tsx rewrites named functions in a way the browser can't run.
  const ms = (seconds - 2) * 1000;
  const maxY = vp.height * (MAX_SCREENS - 1);
  await page.evaluate(`new Promise((done) => {
    const target = Math.min(document.documentElement.scrollHeight - innerHeight, ${maxY});
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / ${ms});
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      window.scrollTo(0, target * eased);
      if (t < 1) requestAnimationFrame(step); else done();
    };
    requestAnimationFrame(step);
  })`);
  await page.waitForTimeout(1000);
  const recordedFor = (Date.now() - recordStart) / 1000;
  await context.close();
  const webm = readdirSync(rawDir).find((f) => f.endsWith(".webm"));
  if (!webm) throw new Error(`No recording produced for ${name}`);
  // Keep only the scroll (the recording also contains page loading), as H.264 for Remotion.
  ffmpeg([
    "-ss", ((recordStart - contextStart) / 1000).toFixed(2),
    "-i", join(rawDir, webm),
    "-t", recordedFor.toFixed(2),
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-an",
    join(outDir, `${name}.mp4`),
  ]);
  rmSync(rawDir, { recursive: true, force: true });
  console.log(`✓ ${name}: public/portfolio/${slug}/${name}.mp4, ${name}-full.png, ${name}.png`);
}
await browser.close();
console.log(`\nUse in a Script as e.g. "portfolio/${slug}/phone-full.png" (crisp scroll) or "portfolio/${slug}/phone.mp4".`);
