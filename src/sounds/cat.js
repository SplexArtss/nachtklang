import { defineSound } from "../mix.js";

// Purring is a flutter of about 25 beats a second that hardly stops between breathing in and out.
export default defineSound({
  name: "cat", title: "Cat", about: "A purring cat, very close.", amount: ["dozing", "delighted"], trim: -7,
  build(kit) {
    const breath = kit.gain(0), flutter = kit.gain(0.35, breath), soft = kit.filter("lowpass", 170, 0.5, flutter.gain), beat = kit.hum(25, { wave: "sawtooth", gain: 0.45, to: soft });   // without "soft" every beat ends in a click
    kit.loop("brown", { type: "lowpass", freq: 320, q: 0.6, gain: 1.6, to: flutter }); const throat = kit.loop("pink", { type: "bandpass", freq: 620, q: 0.7, gain: 0.35, to: flutter }), nose = kit.loop("pink", { type: "bandpass", freq: 1900, q: 0.8, gain: 0.05, to: breath });
    let inwards = false; const pace = (a) => kit.mix(1.55, 1.15, a);
    return {
      amount(a) { kit.glide(throat.gain, kit.mix(0.2, 0.7, a)); kit.glide(nose.gain, kit.mix(0.07, 0.03, a)); },
      events: [{ every: (a) => [pace(a), pace(a) * 1.06], first: () => 0, play(t, a) {
        inwards = !inwards; const g = breath.gain, d = pace(a), top = inwards ? 0.72 : 1;
        beat.freq.setTargetAtTime(inwards ? 27 : 24, t, 0.05); g.setTargetAtTime(top, t, 0.09); g.setTargetAtTime(top * 0.7, t + d * 0.45, 0.2); g.setTargetAtTime(0.12, t + d * 0.88, 0.05);
      } }],
    };
  },
});
