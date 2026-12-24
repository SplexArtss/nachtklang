import { defineSound } from "../mix.js";

// Drops hitting a pane: a bright tick from the glass and a dull knock from the frame.
export default defineSound({
  name: "window", title: "Rain on the window", about: "Drops on glass, heard from inside.", amount: ["a few drops", "pouring"], trim: -2.5,
  build(kit) {
    const taps = (seconds, count) => kit.texture(seconds, (add, n) => {
      for (let k = 0; k < count; k++) {
        const at = Math.floor(kit.random(0, n)), side = kit.random(0.1, 0.9), glass = kit.random(1700, 3900), frame = kit.random(240, 520), loud = kit.random(0.05, 1) ** 3, length = Math.floor(kit.rate * 0.045);
        for (let i = 0; i < length; i++) { const t = i / kit.rate, v = loud * Math.min(1, i / 8) * (0.55 * Math.sin(glass * 6.283 * t) * Math.exp(-t * 340) + 0.5 * Math.sin(frame * 6.283 * t) * Math.exp(-t * 110)); add(0, at + i, v * Math.sqrt(1 - side)); add(1, at + i, v * Math.sqrt(side)); }
      }
    });
    const some = kit.loop(taps(11.7, 190), { gain: 0 }), many = kit.loop(taps(8.3, 900), { gain: 0 }), outside = kit.loop("pink", { type: "lowpass", freq: 700, q: 0.2, gain: 0 });
    const gusts = kit.drift(19, 9); kit.sway(gusts, many.sway, 0.45); kit.sway(gusts, outside.sway, 0.3);
    return { amount(a) { kit.glide(some.gain, 0.6); kit.glide(many.gain, 0.6 * a ** 1.3); kit.glide(outside.gain, 0.04 + 0.26 * a); } };
  },
});
