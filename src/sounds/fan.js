import { defineSound } from "../mix.js";

export default defineSound({
  name: "fan", title: "Fan", about: "An electric fan. Steady, for sleeping and for covering up other noise.", amount: ["low", "high"], trim: -9,
  build(kit) {
    const blades = kit.gain(1), air = kit.loop("pink", { type: "lowpass", freq: 900, q: 0.2, gain: 0, to: blades }), rush = kit.loop("pink", { type: "bandpass", freq: 2400, q: 0.3, gain: 0, to: blades });
    const chop = kit.hum(14, { gain: 0.08, to: blades.gain }), motor = kit.hum(100, { gain: 0.02 }), over = kit.hum(200, { gain: 0.01 });
    return { amount(a) { kit.glide(air.gain, kit.mix(0.3, 0.5, a)); kit.glide(rush.gain, kit.mix(0.04, 0.25, a)); kit.glide(air.freq, kit.mix(600, 1500, a)); kit.glide(chop.freq, kit.mix(11, 23, a)); kit.glide(motor.gain, kit.mix(0.03, 0.02, a)); kit.glide(over.gain, 0.01); } };
  },
});
