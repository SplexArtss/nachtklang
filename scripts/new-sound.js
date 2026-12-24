// npm run new -- harbour   creates src/sounds/harbour.js and adds it to every list
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const name = process.argv[2] ?? "", id = name.replace(/-(\w)/g, (_, c) => c.toUpperCase()), file = `src/sounds/${name}.js`;
if (!/^[a-z][a-z0-9-]*$/.test(name)) { console.error("Give it a name in lowercase, for example: npm run new -- harbour"); process.exit(1); }
if (existsSync(file)) { console.error(`${file} exists already.`); process.exit(1); }
const title = name[0].toUpperCase() + name.slice(1).replaceAll("-", " ");

const edits = [
  ["src/index.js", [[/((?:import \w+ from "\.\/sounds\/[^\n]+\n)+)/, (m) => `${m}import ${id} from "./sounds/${name}.js";\n`], [/(export const sounds = \[[^\]]*?),?\s*\];/, (m, list) => `${list}, ${id}];`]]],
  ["src/index.d.ts", [[/ \| \(string & \{\}\);/, () => ` | "${name}" | (string & {});`]]],
  ["README.md", [[/\n<!-- new sounds go above this line -->/, (m) => `\n| \`${name}\` | ${title} | low, high |${m}`]]],
].map(([path, changes]) => { let text = readFileSync(path, "utf8"); for (const [find, put] of changes) { if (!find.test(text)) throw new Error(`Did not find the list in ${path}. Nothing was changed.`); text = text.replace(find, put); } return [path, text]; });

writeFileSync(file, `import { defineSound } from "../mix.js";

export default defineSound({
  name: "${name}",
  title: "${title}",
  about: "Say in one sentence what we hear.",
  amount: ["low", "high"],
  trim: 0,
  build(kit) {
    // What keeps going
    const base = kit.loop("pink", { type: "lowpass", freq: 500, gain: 0.3 });
    kit.sway(kit.drift(6), base.sway, 0.4);

    return {
      // What the second slider does, a goes from 0 to 1
      amount(a) { kit.glide(base.gain, kit.mix(0.15, 0.4, a)); },
      // What happens now and then
      events: [{
        every: (a) => [kit.mix(6, 1, a), kit.mix(12, 3, a)],
        play(t) { kit.burst(t, { length: 0.3, freq: kit.random(700, 1200), q: 3, gain: 0.3, pan: kit.random(-0.6, 0.6) }); },
      }],
    };
  },
});
`);
for (const [path, text] of edits) writeFileSync(path, text);
console.log(`Created ${file}\nListen:  npm start\nCheck:   npm test -- ${name}\nBalance: npm run levels -- ${name}`);
