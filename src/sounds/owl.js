import { defineSound } from "../mix.js";

export default defineSound({
  name: "owl", title: "Owl", about: "A tawny owl. Emits an event for every call.", amount: ["rarely", "often"], trim: -9.5, seconds: 60,
  build(kit) {
    const wood = kit.space({ seconds: 2.4, dark: 0.25, wet: 0.7 }), pan = kit.random(-0.7, 0.7);
    return { events: [{ every: (a) => [kit.mix(18, 7, a), kit.mix(40, 14, a)], first: () => kit.random(1, 4), play(t) {
      const f = kit.random(395, 425); kit.emit(t, 1);
      for (const [m, g] of [[1, 0.3], [2, 0.03]]) {
        const h = f * m, o = { pan, attack: 0.09, to: wood };
        kit.tone(t, { ...o, length: 0.75, path: [[0, h * 0.92], [0.2, h], [0.75, h * 0.93]], gain: g });
        kit.tone(t + 1.7, { ...o, length: 0.17, attack: 0.05, path: [[0, h * 0.95], [0.17, h * 0.93]], gain: g * 0.5 });
        kit.tone(t + 2.1, { ...o, attack: 0.04, path: [[0, h * 0.96], [0.3, h], [0.8, h * 1.01], [1.3, h * 0.9]], gain: g, pulse: { count: 12, gap: 0.108, floor: 0.35 } });
      }
    } }] };
  },
});
