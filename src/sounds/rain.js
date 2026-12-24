import { defineSound } from "../mix.js";

// Thousands of tiny drops painted into two loops of different length, plus the hiss of everything further away.
const drops = (kit, seconds, count, low, high, tail) => kit.texture(seconds, (add, n) => {
  for (let k = 0; k < count; k++) {
    const at = Math.floor(kit.random(0, n)), side = kit.random(0, 1), f = kit.random(low, high) * 2 * Math.PI / kit.rate, loud = kit.random(0, 1) ** 4, length = Math.floor(kit.rate * tail * kit.random(0.5, 1.5));
    for (let i = 0; i < length; i++) { const v = Math.sin(f * i * (1 + 0.15 * i / length)) * Math.exp(-6 * i / length) * loud * Math.min(1, i / 12); add(0, at + i, v * Math.sqrt(1 - side)); add(1, at + i, v * Math.sqrt(side)); }
  }
});

export default defineSound({
  name: "rain", title: "Rain", about: "Rain on leaves and ground.", amount: ["drizzle", "downpour"], trim: -5.5,
  build(kit) {
    const near = kit.loop(drops(kit, 7.3, 1100, 1500, 5200, 0.012), { gain: 0 });
    const far = kit.loop(drops(kit, 5.1, 14000, 2200, 9000, 0.005), { gain: 0 });
    const hiss = kit.loop("pink", { type: "highpass", freq: 1100, q: 0.4, gain: 0 }), roar = kit.loop("pink", { type: "lowpass", freq: 420, q: 0.3, gain: 0 });
    const gusts = kit.drift(23, 8); kit.sway(gusts, hiss.sway, 0.22); kit.sway(gusts, far.sway, 0.18);
    return { amount(a) { kit.glide(near.gain, kit.mix(0.5, 0.42, a)); kit.glide(far.gain, kit.mix(0.06, 0.34, a)); kit.glide(hiss.gain, 0.02 + 0.3 * a ** 1.4); kit.glide(roar.gain, 0.22 * a ** 2); } };
  },
});
