import { defineSound } from "../mix.js";

// One set of gusts moves everything together: the low push, the tree tops and the whistling at the corner of the house.
export default defineSound({
  name: "wind", title: "Wind", about: "Gusts around the house.", amount: ["breeze", "storm"], trim: -7,
  build(kit) {
    const gusts = kit.drift(27, 10), turns = kit.drift(41, 13), floor = kit.filter("highpass", 60);
    const push = kit.loop("pink", { type: "lowpass", freq: 380, q: -2, gain: 0, to: floor }), tops = kit.loop("pink", { type: "bandpass", freq: 1000, q: 0.5, gain: 0 });
    const whistle = kit.loop("pink", { type: "bandpass", freq: 640, q: 11, gain: 0, pan: -0.3 }), howl = kit.loop("pink", { type: "bandpass", freq: 410, q: 14, gain: 0, pan: 0.4 });
    kit.sway(gusts, push.sway, 0.55); kit.sway(gusts, push.freq, 170); kit.sway(gusts, tops.sway, 0.75); kit.sway(gusts, tops.freq, 320);
    kit.sway(turns, whistle.sway, 0.8); kit.sway(turns, whistle.freq, 210); kit.sway(turns, howl.sway, 0.8); kit.sway(gusts, howl.freq, 90);
    return { amount(a) { kit.glide(push.gain, kit.mix(0.3, 0.62, a)); kit.glide(tops.gain, kit.mix(0.03, 0.24, a)); kit.glide(whistle.gain, 0.55 * a ** 2); kit.glide(howl.gain, 0.8 * a ** 2.5); } };
  },
});
