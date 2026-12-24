import { defineSound } from "../mix.js";

// A wave swells, breaks and runs back over the sand. The next one starts before it is gone.
export default defineSound({
  name: "sea", title: "Sea", about: "Waves on a beach. Emits an event for every wave.", amount: ["calm", "heavy"], trim: -4, seconds: 40,
  build(kit) {
    const deep = kit.loop("brown", { type: "lowpass", freq: 260, q: 0.2, gain: 0 }), swell = kit.drift(17, 6); kit.sway(swell, deep.sway, 0.3);
    return {
      amount(a) { kit.glide(deep.gain, kit.mix(0.16, 0.5, a)); },
      events: [{ every: (a) => [kit.mix(7.5, 5, a), kit.mix(11, 7.5, a)], first: () => 0.3, play(t, a) {
        const size = kit.random(0.55, 1) * kit.mix(0.55, 1, a), pan = kit.random(-0.4, 0.4), rise = kit.random(2, 3.2); kit.emit(t + rise, size);
        kit.burst(t, { colour: "pink", type: "lowpass", length: rise + 4.5, attack: rise, freq: 320, end: 520, q: 0.3, gain: 0.75 * size, pan });
        kit.burst(t + rise * 0.72, { colour: "pink", type: "bandpass", length: 4.2, attack: rise * 0.3, freq: 1500, end: 700, q: 0.4, gain: 0.85 * size, pan });
        kit.burst(t + rise + 0.2, { colour: "white", type: "highpass", length: kit.random(4, 6), attack: 0.9, freq: 2300, end: 5200, q: 0.3, gain: 0.085 * size, pan: -pan });
      } }],
    };
  },
});
