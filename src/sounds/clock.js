import { defineSound } from "../mix.js";

export default defineSound({
  name: "clock", title: "Clock", about: "An old wall clock. Emits an event for every tick.", amount: ["grandfather clock", "alarm clock"], trim: -1,
  build(kit) {
    const room = kit.space({ seconds: 0.5, dark: 0.4, wet: 0.3, delay: 0.006 }); let tock = false; const beat = (a) => (a < 0.34 ? 1 : a < 0.67 ? 0.5 : 0.25);
    return { events: [{ every: (a) => [beat(a), beat(a)], first: () => 0.1, play(t, a) {
      tock = !tock; kit.emit(t, tock ? 0.6 : 1); const body = kit.mix(520, 1300, a) * (tock ? 0.82 : 1), g = tock ? 0.8 : 1;
      kit.burst(t, { length: 0.012, freq: tock ? 2600 : 3300, q: 2, gain: 0.6 * g, to: room }); kit.tone(t, { length: 0.09, path: [[0, body]], gain: 0.22 * g, attack: 0.001, ring: true, to: room }); kit.tone(t + 0.018, { length: 0.05, path: [[0, body * 2.7]], gain: 0.07 * g, attack: 0.001, ring: true, to: room });
    } }] };
  },
});
