import { defineSound } from "../mix.js";

// Water sounds like water because of its bubbles: short tones that rise as each bubble shrinks.
export default defineSound({
  name: "stream", title: "Stream", about: "A brook running over stones.", amount: ["trickle", "rushing"], trim: -10,
  build(kit) {
    const bubbles = (seconds, count, low, high) => kit.texture(seconds, (add, n) => {
      for (let k = 0; k < count; k++) {
        const at = Math.floor(kit.random(0, n)), side = kit.random(0.1, 0.9), f = low * (high / low) ** kit.random(0, 1), rise = kit.random(1.1, 1.7), loud = kit.random(0, 1) ** 3, length = Math.floor(kit.rate * kit.random(0.02, 0.08)); let phase = 0;
        for (let i = 0; i < length; i++) { const x = i / length; phase += f * (1 + (rise - 1) * x) * 6.283 / kit.rate; const v = Math.sin(phase) * loud * Math.sin(Math.PI * Math.sqrt(x)) ** 2; add(0, at + i, v * Math.sqrt(1 - side)); add(1, at + i, v * Math.sqrt(side)); }
      }
    });
    const small = kit.loop(bubbles(9.1, 800, 420, 1600), { gain: 0 }), busy = kit.loop(bubbles(6.7, 2600, 300, 2200), { gain: 0 });
    const flow = kit.drift(7.3, 20), low = kit.loop("pink", { type: "bandpass", freq: 750, q: 0.6, gain: 0 }), high = kit.loop("pink", { type: "bandpass", freq: 2600, q: 0.8, gain: 0 });
    kit.sway(flow, low.sway, 0.25); kit.sway(flow, low.freq, 130); kit.sway(flow, high.sway, 0.35); kit.sway(flow, high.freq, 450);
    return { amount(a) { kit.glide(small.gain, kit.mix(0.32, 0.22, a)); kit.glide(busy.gain, 0.24 * a); kit.glide(low.gain, kit.mix(0.05, 0.5, a)); kit.glide(high.gain, kit.mix(0.03, 0.3, a)); } };
  },
});
