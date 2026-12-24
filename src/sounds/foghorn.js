import { defineSound } from "../mix.js";

export default defineSound({
  name: "foghorn", title: "Foghorn", about: "A lighthouse in the mist. Emits an event for every blast.", amount: ["rarely", "often"], trim: -11.5, seconds: 60,
  build(kit) {
    const bay = kit.space({ seconds: 5, dark: 0.12, wet: 0.8, delay: 0.12 }), mist = kit.filter("lowpass", 480, 0.4, bay);
    return { events: [{ every: (a) => [kit.mix(38, 13, a), kit.mix(60, 20, a)], first: () => 1, play(t) {
      const long = kit.random(2.2, 3); kit.emit(t, 1);
      for (const [f, g] of [[98, 0.24], [98.7, 0.2], [147, 0.1]]) { kit.tone(t, { length: long, path: [[0, f * 0.94], [0.3, f], [long, f * 0.985]], gain: g, wave: "sawtooth", attack: 0.22, to: mist }); kit.tone(t + long, { length: 0.7, path: [[0, f * 0.78], [0.7, f * 0.72]], gain: g * 0.8, wave: "sawtooth", attack: 0.04, to: mist }); }
      kit.burst(t, { colour: "pink", length: long + 0.6, attack: 0.3, hold: long - 0.5, freq: 380, q: 0.6, gain: 0.09, to: mist });
    } }] };
  },
});
