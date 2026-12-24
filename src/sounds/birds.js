import { defineSound } from "../mix.js";

// Every bird invents one phrase when the mix starts and keeps singing it, slightly different each time.
export default defineSound({
  name: "birds", title: "Birds", about: "The first birds in the morning.", amount: ["one bird", "dawn chorus"], trim: -1.5, seconds: 30,
  build(kit) {
    const wood = kit.space({ seconds: 1.5, wet: 0.4 });
    const birds = Array.from({ length: 7 }, (_, i) => ({ pan: kit.random(-0.9, 0.9), far: kit.random(0.35, 1), motif: Array.from({ length: 2 + (i % 4) + 1 }, () => ({ f: kit.random(2100, 3200) + i * 260, up: kit.random(1.03, 1.35), down: kit.random(0.76, 1.05), length: kit.random(0.05, 0.17), pause: kit.random(0.02, 0.09) })) }));
    return { events: [{ every: (a) => [kit.mix(2.2, 0.15, a), kit.mix(6, 0.9, a)], play(t, a) {
      const b = birds[Math.floor(kit.random(0, 1 + a * 5.99))], times = 1 + Math.floor(kit.random(0, 3)); let u = t;
      for (let k = 0; k < times; k++) for (const n of b.motif) { const s = kit.random(0.985, 1.015), f = n.f * s; kit.tone(u, { length: n.length, path: [[0, f], [n.length / 2, f * n.up], [n.length, f * n.down]], gain: 0.16 * b.far * kit.random(0.7, 1), pan: b.pan, attack: 0.012, to: wood }); u += n.length + n.pause; }
    } }] };
  },
});
