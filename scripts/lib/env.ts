import { existsSync } from "node:fs";
import { ROOT } from "./paths";
import { join } from "node:path";

/** Loads .env from the repo root if present (API keys, Drive settings). Never commit .env. */
const envFile = join(ROOT, ".env");
if (existsSync(envFile)) process.loadEnvFile(envFile);

export const env = (name: string): string | undefined => {
  const v = process.env[name]?.trim();
  return v ? v : undefined;
};

export const requireEnv = (name: string, hint: string): string => {
  const v = env(name);
  if (!v) throw new Error(`Missing ${name}. ${hint}`);
  return v;
};
