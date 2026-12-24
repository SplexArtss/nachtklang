# nachtklang

Night sounds for the web, calculated live in the browser. Rain, thunder, a fire, a purring cat, a night train. No audio files, no dependencies.

```js
import { createMix } from "nachtklang";

const night = createMix().set({ rain: 0.5, fire: 0.6, train: { level: 0.4, amount: 0.8 } });

button.onclick = () => (night.running ? night.stop() : night.start());
```

- **Never loops.** Drops, crackles and calls are placed by chance, so nothing repeats after two minutes.
- **Small.** 9.4 kB for all 19 sounds, minified and compressed. 5.0 kB with only the rain.
- **In step with your page.** Get a callback in the moment it thunders and let the lightning flash.
- **Repeatable.** The same seed gives the same night.
- **Yours to extend.** A sound is one short file.

## Install

```
npm install SplexArtss/nachtklang
```

This installs it straight from GitHub, it is not on npm yet. It is plain ES modules with types included. You can also copy the `src` folder and import `src/index.js`.

Browsers only allow sound after a click or key press, so call `start()` from there.

## Sounds

| Name | What you hear | `amount` goes from, to |
| --- | --- | --- |
| `rain` | Rain on leaves and ground. | drizzle, downpour |
| `window` | Drops on glass, heard from inside. | a few drops, pouring |
| `thunder` | Strikes at different distances. Emits an event with its strength. | far away, right above |
| `wind` | Gusts around the house. | breeze, storm |
| `leaves` | Dry leaves shifting on the ground. | still, restless |
| `stream` | A brook running over stones. | trickle, rushing |
| `sea` | Waves on a beach. Emits an event for every wave. | calm, heavy |
| `cave` | Single drops in a large stone room. | rare, steady |
| `fire` | A wood fire. Emits an event for every loud pop. | embers, blazing |
| `crickets` | A meadow on a warm night. | one or two, a whole meadow |
| `frogs` | Frogs answering each other across a pond. | a pair, a chorus |
| `birds` | The first birds in the morning. | one bird, dawn chorus |
| `owl` | A tawny owl. Emits an event for every call. | rarely, often |
| `cat` | A purring cat, very close. | dozing, delighted |
| `train` | Inside a sleeping car. Emits an event at every rail joint. | slow, express |
| `clock` | An old wall clock. Emits an event for every tick. | grandfather clock, alarm clock |
| `bell` | A bell in the next valley. Emits an event for every stroke. | rarely, often |
| `foghorn` | A lighthouse in the mist. Emits an event for every blast. | rarely, often |
| `fan` | An electric fan. Steady, for sleeping and for covering up other noise. | low, high |
<!-- new sounds go above this line -->

## Use

### createMix(options)

| Option | Meaning |
| --- | --- |
| `seed` | A number. The same one gives the same night again. |
| `volume` | 0 to 1, default 0.8. |
| `context`, `destination` | Your own `AudioContext` and where the sound should go. |
| `sounds` | Your own sounds. |

### The mix

| | |
| --- | --- |
| `set(name, level, { amount, fade })` | Level and amount go from 0 to 1, fade is in seconds. Level 0 removes the sound. |
| `set({ rain: 0.5, owl: { level: 0.3, amount: 1 } })` | Several at once. |
| `start({ fade })`, `stop({ fade })` | Both return a promise. |
| `state()`, `load(state)` | Save a mix as plain JSON and bring it back. |
| `on(name, callback)` | Called when an event is heard, with `{ sound, time, strength }`. Use `"*"` for all. Returns a function that ends it. |
| `render(seconds)` | Calculates an `AudioBuffer` faster than real time. |
| `volume`, `running`, `sounds`, `context` | Properties. |
| `dispose()` | Lets go of everything. |

### Lightning with the thunder

```js
night.on("thunder", ({ strength }) => {
  sky.animate([{ opacity: strength }, { opacity: 0 }], 400);
});
```

Please respect `prefers-reduced-motion` when you flash.

### Only what you need

```js
import { createMix } from "nachtklang/core";
import rain from "nachtklang/sounds/rain";

const mix = createMix({ sounds: [rain] }).set("rain", 0.6);
```

### Save a file

```js
import { createMix, toWav } from "nachtklang";

const blob = toWav(await createMix({ seed: 7 }).set("sea", 0.8).render(60));
```

### Your own sound

```js
import { createMix, defineSound } from "nachtklang";

const harbour = defineSound({
  name: "harbour",
  build(kit) {
    const water = kit.loop("pink", { type: "lowpass", freq: 500, gain: 0.3 });
    kit.sway(kit.drift(6), water.sway, 0.6);
    return {
      events: [{
        every: () => [1.5, 4],
        play: (t) => kit.burst(t, { freq: 900, q: 4, length: 0.2, gain: 0.3 }),
      }],
    };
  },
});

createMix({ sounds: [harbour] }).set("harbour", 0.8);
```

Everything in the `kit` is described in [src/index.d.ts](src/index.d.ts). If your sound turns out well, [send it in](CONTRIBUTING.md).

## Good to know

- The tests run in Chromium browsers. Firefox and Safari have what the library needs, but nobody has checked them yet. Reports are welcome.
- Phones usually stop the sound when the screen locks. That is up to the system.
- These are calculated sounds, not recordings. Rain and wind come close, animals are more of a drawing.

## Licence

[MIT](LICENSE). The fonts on the demo page, Bagel Fat One and Atkinson Hyperlegible Next, are under the SIL Open Font License, see `demo/fonts`.
