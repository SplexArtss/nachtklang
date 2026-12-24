import { defineSound } from "../mix.js";

export default defineSound({
  name: "cave", title: "Cave", about: "Single drops in a large stone room.", amount: ["rare", "steady"], trim: -2.5, seconds: 30,
  build(kit) {
    const hall = kit.space({ seconds: 5, dark: 0.3, wet: 0.8, delay: 0.03 }), air = kit.loop("brown", { type: "lowpass", freq: 180, q: 0.2, gain: 0.12 }), slow = kit.drift(31, 7); kit.sway(slow, air.sway, 0.4);
    const places = [-0.7, -0.25, 0.2, 0.75].map((pan) => ({ pan, f: kit.random(700, 1500) }));
    return { events: [{ every: (a) => [kit.mix(1.6, 0.25, a), kit.mix(5, 1.1, a)], play(t) {
      const { pan, f } = kit.pick(places), g = kit.random(0.1, 0.3), s = kit.random(0.96, 1.05);
      kit.burst(t, { length: 0.012, freq: 4200, q: 1, gain: g * 0.4, pan, to: hall });
      kit.tone(t + 0.012, { length: 0.11, path: [[0, f * s], [0.03, f * s * 0.86], [0.11, f * s * 1.55]], gain: g, attack: 0.004, pan, to: hall });
    } }] };
  },
});
