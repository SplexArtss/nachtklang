import { defineSound } from "../mix.js";

export default defineSound({
  name: "leaves", title: "Leaves", about: "Dry leaves shifting on the ground.", amount: ["still", "restless"], trim: -2.5,
  build(kit) {
    const gusts = kit.drift(21, 11), rustle = kit.loop("white", { type: "bandpass", freq: 5000, q: 0.6, gain: 0 }); kit.sway(gusts, rustle.sway, 0.8); kit.sway(gusts, rustle.freq, 900);
    return {
      amount(a) { kit.glide(rustle.gain, kit.mix(0.015, 0.07, a)); },
      events: [{ every: (a) => [kit.mix(1.8, 0.3, a), kit.mix(5, 1.3, a)], play(t) {
        const from = kit.random(-0.8, 0.6), n = 7 + Math.floor(kit.random(0, 10)); let u = t;
        for (let i = 0; i < n; i++) { kit.burst(u, { length: kit.random(0.02, 0.09), freq: kit.random(2500, 6500), q: 0.8, gain: kit.random(0.1, 0.55) * Math.sin((i + 1) / (n + 1) * Math.PI), pan: from + i * 0.02 }); u += kit.random(0.02, 0.1); }
      } }],
    };
  },
});
