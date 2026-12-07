import { Config } from "@remotion/cli/config";
import { findBrowserExecutable } from "./scripts/lib/browser";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);

const browser = findBrowserExecutable();
if (browser) Config.setBrowserExecutable(browser);
