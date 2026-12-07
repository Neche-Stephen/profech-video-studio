import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

/**
 * Cloud sessions ship a pre-installed headless Chromium under /opt/pw-browsers.
 * On laptops this returns null and Remotion downloads its own browser.
 */
export const findBrowserExecutable = (): string | null => {
  if (process.env.REMOTION_BROWSER) return process.env.REMOTION_BROWSER;
  const root = "/opt/pw-browsers";
  if (!existsSync(root)) return null;
  for (const dir of readdirSync(root).filter((d) => d.startsWith("chromium_headless_shell-")).sort().reverse()) {
    for (const sub of readdirSync(join(root, dir))) {
      const candidate = join(root, dir, sub, "chrome-headless-shell");
      if (existsSync(candidate)) return candidate;
    }
  }
  return null;
};

/** Full Chromium for Playwright (Portfolio Recordings) in cloud sessions; null on laptops. */
export const findPlaywrightChromium = (): string | null => {
  const p = "/opt/pw-browsers/chromium";
  return existsSync(p) ? p : null;
};
