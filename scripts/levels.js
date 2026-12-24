// Prints how loud every sound is. Handy when you add one: npm run levels, or npm run levels -- rain fire
import { serve } from "./serve.js";
import { openBrowser } from "../test/browser.js";
const only = process.argv.slice(2), server = await serve(), browser = await openBrowser(), page = await browser.newPage();
await page.goto(server.url + "test/page.html");
const names = await page.evaluate(async (only) => { const { sounds } = await import("/src/index.js"); return sounds.map((s) => s.name).filter((n) => !only.length || only.includes(n)); }, only);
for (const name of names) {
  const row = await page.evaluate(async (name) => {
    const { createMix, sounds } = await import("/src/index.js"), { measure } = await import("/test/measure.js"), s = sounds.find((x) => x.name === name), out = [];
    for (const amount of [0, 0.5, 1]) { const mix = createMix({ seed: 7, volume: 1 }).set(name, 1, { amount }), t = performance.now(), b = await mix.render(s.seconds ?? 20); out.push({ ...(await measure(b)), ms: Math.round(performance.now() - t) }); }
    return out;
  }, name);
  console.log(name.padEnd(10), row.map((r) => `${String(r.loudness).padStart(6)} LUFS ${String(r.peak).padStart(6)} dB  ~${String(r.centre).padStart(5)} Hz  top ${String(r.strongest).padStart(4)}  ${r.broken ? "BROKEN" : ""}${String(r.ms).padStart(4)}ms`).join("  |  "));
}
await browser.close(); server.close();
