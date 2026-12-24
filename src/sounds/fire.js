import { defineSound } from "../mix.js";

export default defineSound({
  name: "fire", title: "Fire", about: "A wood fire. Emits an event for every loud pop.", amount: ["embers", "blazing"], trim: -4.5,
  build(kit) {
    const flicker = kit.drift(5.3, 22), draught = kit.loop("pink", { type: "lowpass", freq: 210, q: 0.4, gain: 0 }), flames = kit.loop("pink", { type: "bandpass", freq: 620, q: 0.4, gain: 0 });
    kit.sway(flicker, draught.sway, 0.4); kit.sway(flicker, flames.sway, 0.6); kit.sway(flicker, flames.freq, 160);
    return {
      amount(a) { kit.glide(draught.gain, kit.mix(0.12, 0.5, a)); kit.glide(flames.gain, kit.mix(0.02, 0.22, a)); },
      events: [
        { every: (a) => [0.02, kit.mix(0.5, 0.1, a)], play(t) { const n = kit.chance(0.1) ? 5 : 1; for (let i = 0; i < n; i++) kit.burst(t + i * kit.random(0.01, 0.045), { length: kit.random(0.006, 0.03), freq: kit.random(1300, 5600), q: 1.4, gain: 0.04 + 0.5 * kit.random(0, 1) ** 3, pan: kit.random(-0.3, 0.3) }); } },
        { every: (a) => [kit.mix(6, 2, a), kit.mix(16, 6, a)], play(t) { const pan = kit.random(-0.3, 0.3), g = kit.random(0.4, 0.9); kit.emit(t, g); kit.burst(t, { length: 0.05, freq: kit.random(700, 1400), q: 0.8, gain: g, pan }); kit.burst(t + 0.004, { length: 0.14, colour: "pink", freq: 260, q: 0.8, gain: g, pan }); } },
      ],
    };
  },
});
