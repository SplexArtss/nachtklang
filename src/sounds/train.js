import { defineSound } from "../mix.js";

// Two axles, a short gap, two axles: the rhythm of a carriage crossing rail joints.
export default defineSound({
  name: "train", title: "Night train", about: "Inside a sleeping car. Emits an event at every rail joint.", amount: ["slow", "express"], trim: -3.5,
  build(kit) {
    const rocking = kit.drift(9, 12), floor = kit.loop("brown", { type: "lowpass", freq: 240, q: 0.3, gain: 0 }), air = kit.loop("pink", { type: "bandpass", freq: 520, q: 0.4, gain: 0 }); kit.sway(rocking, floor.sway, 0.25); kit.sway(rocking, air.sway, 0.35);
    const joint = (a) => kit.mix(2.1, 0.95, a), box = kit.space({ seconds: 0.35, dark: 0.3, wet: 0.35, delay: 0.004 });
    const wheel = (t, g, pan) => { kit.burst(t, { colour: "pink", length: 0.09, freq: 210, q: 1.6, gain: g * 5, pan, to: box }); kit.burst(t, { length: 0.028, freq: kit.random(1150, 1450), q: 2.5, gain: g * 0.9, pan, to: box }); };
    return {
      amount(a) { kit.glide(floor.gain, kit.mix(0.22, 0.5, a)); kit.glide(air.gain, kit.mix(0.03, 0.16, a)); },
      events: [
        { every: (a) => [joint(a), joint(a)], first: () => 0.2, play(t, a) { const s = joint(a), g = kit.random(0.24, 0.34); kit.emit(t, 0.5); wheel(t, g, -0.25); wheel(t + s * 0.11, g * 0.85, -0.2); wheel(t + s * 0.42, g * 0.6, 0.3); wheel(t + s * 0.53, g * 0.5, 0.35); } },
        { every: () => [5, 17], play(t) { for (let i = 0; i < 5; i++) kit.burst(t + i * kit.random(0.05, 0.08), { length: 0.02, freq: kit.random(2600, 4200), q: 6, gain: 0.05 * (1 - i / 6), pan: 0.5, to: box }); } },
      ],
    };
  },
});
