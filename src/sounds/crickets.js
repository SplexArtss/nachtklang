import { defineSound } from "../mix.js";

// Each cricket keeps its own pitch, place and tempo, sings for a while and then rests.
export default defineSound({
  name: "crickets", title: "Crickets", about: "A meadow on a warm night.", amount: ["one or two", "a whole meadow"], trim: -4,
  build(kit) {
    const meadow = Array.from({ length: 7 }, (_, i) => ({ f: kit.random(3900, 4700), pan: kit.random(-0.9, 0.9), far: [1, 0.55, 0.75, 0.4, 0.5, 0.3, 0.6][i], beat: kit.random(0.36, 0.5), rest: i < 2 ? 20 : Math.floor(kit.random(-6, 30)) }));
    return { events: meadow.map((c, i) => ({ every: () => [c.beat, c.beat * 1.05], play(t, a) {
      if (i > 0.6 + a * 6) return;
      if (c.rest-- < 0) { if (c.rest < -kit.random(4, 16)) c.rest = Math.floor(kit.random(14, 50)); return; }
      kit.tone(t, { path: [[0, c.f], [0.13, c.f * 0.985]], gain: 0.075 * c.far, pan: c.pan, attack: 0.005, pulse: { count: 4, gap: 0.034, floor: 0.02 } });
    } })) };
  },
});
