// Never runs. The compiler checks that the types fit the way the library is used in the README.
import { createMix, defineSound, sounds, toWav } from "nachtklang";
import { createMix as createSmall } from "nachtklang/core";
import rain from "nachtklang/sounds/rain";

const mix = createMix({ seed: 3 }).set("rain", 0.6, { amount: 0.8 }).set({ fire: 0.4, train: { level: 0.3, amount: 1 } });
const end: () => void = mix.on("thunder", ({ strength }) => strength.toFixed(1)); end();
const small = createSmall({ sounds: [rain] }); await small.start({ fade: 2 });
const file: Blob = toWav(await mix.render(10)); file.size; sounds.length; mix.load(mix.state());
mix.add(defineSound({ name: "beep", build(kit) { return { events: [{ every: () => [1, 2], play: (t) => kit.tone(t, { path: [[0, 440], [0.1, 660]], ring: true }) }] }; } }));
// @ts-expect-error a level has to be a number
mix.set("rain", "loud");
