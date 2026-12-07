import { spawnSync } from "node:child_process";
import { ROOT } from "./paths";

/**
 * Runs the ffmpeg/ffprobe that ships with Remotion, so laptops (Windows/Mac) need no separate install.
 */
const run = (tool: "ffmpeg" | "ffprobe", args: string[]) => {
  const r = spawnSync("npx", ["remotion", tool, ...args], { cwd: ROOT, encoding: "utf8", shell: process.platform === "win32" });
  if (r.status !== 0) throw new Error(`${tool} failed:\n${r.stderr || r.stdout}`);
  return r.stdout;
};

export const ffmpeg = (args: string[]) => run("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", ...args]);

export const durationSeconds = (file: string) =>
  Number(run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", file]).trim());
