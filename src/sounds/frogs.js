import { defineSound } from "../mix.js";

export default defineSound({
  name: "frogs", title: "Frogs", about: "Frogs answering each other across a pond.", amount: ["a pair", "a chorus"], trim: -1, seconds: 30,
  build(kit) {
    const pond = kit.space({ seconds: 1.3, wet: 0.35 }), frogs = Array.from({ length: 6 }, (_, i) => ({ f: kit.random(140, 235), pan: -0.8 + i * 0.32, far: kit.random(0.4, 1) }));
    return { events: [{ every: (a) => [kit.mix(2, 0.25, a), kit.mix(6, 1.2, a)], play(t, a) {
      const frog = frogs[Math.floor(kit.random(0, 2 + a * 3.99))], n = 1 + Math.floor(kit.random(0, 4)), gap = kit.random(0.36, 0.46);
      for (let i = 0; i < n; i++) for (const [m, g] of [[3, 0.2], [7.1, 0.06]]) kit.tone(t + i * gap, { path: [[0, frog.f * m * 0.85], [0.05, frog.f * m], [0.2, frog.f * m * 0.9]], gain: g * frog.far, pan: frog.pan, wave: "triangle", attack: 0.004, pulse: { count: 9, gap: 0.022, floor: 0.05 }, to: pond });
    } }] };
  },
});
