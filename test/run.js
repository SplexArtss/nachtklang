// npm test, or npm test -- thunder to run only what matches
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { serve } from "../scripts/serve.js";
import { openBrowser } from "./browser.js";
import { testDemo } from "./demo.js";

const filter = process.argv[2] ?? "", began = Date.now(); let failed = 0, done = 0;
const report = (name, error, note) => { done++; if (error) failed++; console.log(`${error ? "FAIL" : "ok  "} ${name}${error ? `: ${error}` : note ? `  ${note}` : ""}`); };

if (!filter) {
  try { execFileSync(process.execPath, ["node_modules/typescript/bin/tsc", "-p", "."], { encoding: "utf8" }); report("types"); } catch (e) { report("types", e.stdout || e.message); }
  const index = readFileSync("src/index.js", "utf8"), types = readFileSync("src/index.d.ts", "utf8"), readme = readFileSync("README.md", "utf8"), files = readdirSync("src/sounds").map((f) => f.replace(".js", ""));
  const missing = files.flatMap((f) => [!index.includes(`./sounds/${f}.js`) && `${f} in src/index.js`, !types.includes(`"${f}"`) && `${f} in src/index.d.ts`, !readme.includes(`\`${f}\``) && `${f} in README.md`].filter(Boolean)); report("every sound is listed", missing.length && `missing: ${missing.join(", ")}`);
}
const server = await serve(), browser = await openBrowser(), url = `${server.url}test/page.html`;
const first = await browser.newPage(); await first.goto(url); const names = (await first.evaluate(async () => Object.keys((await import("/test/suite.js")).tests))).filter((n) => n.includes(filter)); await first.close();
const run = async (list) => { const page = await browser.newPage(); await page.goto(url); while (list.length) { const name = list.shift(); const [error, note] = await page.evaluate(async (n) => { try { return [null, await (await import("/test/suite.js")).tests[n]()]; } catch (e) { return [e.message || String(e), null]; } }, name); report(name, error, note); } await page.close(); };
const offline = names.filter((n) => !n.startsWith("live")); await Promise.all([0, 1, 2, 3].map(() => run(offline)));
await run(names.filter((n) => n.startsWith("live")));   // one after the other, because they measure time
await browser.close(); server.close();
if (!filter || filter === "demo") await testDemo(report);
console.log(`\n${done - failed} of ${done} passed in ${Math.round((Date.now() - began) / 1000)} s`); process.exit(failed ? 1 : 0);
