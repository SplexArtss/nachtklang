import { defineSound } from "../mix.js";

// The partials of a church bell are not a harmonic series. The minor third (1.2) gives it its sad colour.
const PARTIALS = [[0.5, 0.5, 9], [1, 0.8, 7], [1.2, 0.55, 5], [1.5, 0.3, 4], [2, 1, 3.6], [2.52, 0.3, 2.2], [3.01, 0.32, 1.8], [4.17, 0.2, 1.1], [5.43, 0.12, 0.7]];
export default defineSound({
  name: "bell", title: "Church bell", about: "A bell in the next valley. Emits an event for every stroke.", amount: ["rarely", "often"], trim: -3, seconds: 60,
  build(kit) {
    const valley = kit.space({ seconds: 4, dark: 0.18, wet: 0.7, delay: 0.09 }), far = kit.filter("lowpass", 2400, 0.3, valley), f = kit.random(190, 235);
    return { events: [{ every: (a) => [kit.mix(40, 14, a), kit.mix(70, 24, a)], first: () => 1, play(t) {
      const strokes = 1 + Math.floor(kit.random(0, 4));
      for (let i = 0; i < strokes; i++) { const u = t + i * 2.6, g = kit.random(0.85, 1); kit.emit(u, 1); kit.burst(u, { length: 0.03, freq: 1800, q: 0.8, gain: 0.05, to: far }); for (const [m, loud, length] of PARTIALS) { kit.tone(u, { length, path: [[0, f * m]], gain: 0.085 * loud * g, attack: 0.004, ring: true, pan: -0.25, to: far }); if (m <= 2) kit.tone(u, { length, path: [[0, f * m * 1.0025]], gain: 0.045 * loud * g, attack: 0.004, ring: true, pan: -0.2, to: far }); } }
    } }] };
  },
});
