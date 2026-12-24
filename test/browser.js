import { chromium } from "playwright-core";

/** Uses a browser that is already installed. Set BROWSER_PATH to choose another one. */
export async function openBrowser() {
  const args = ["--autoplay-policy=no-user-gesture-required"], tries = process.env.BROWSER_PATH ? [{ executablePath: process.env.BROWSER_PATH }] : [{ channel: "chrome" }, { channel: "msedge" }, {}];
  for (const how of tries) { try { return await chromium.launch({ ...how, args }); } catch { /* try the next one */ } }
  throw new Error("No Chrome, Edge or Chromium found. Install one, or set BROWSER_PATH.");
}
