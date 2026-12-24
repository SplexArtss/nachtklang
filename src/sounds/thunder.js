import { defineSound } from "../mix.js";

// Every strike has a distance. Close ones crack first, far ones only roll.
export default defineSound({
  name: "thunder", title: "Thunder", about: "Strikes at different distances. Emits an event with its strength.", amount: ["far away", "right above"], trim: -3.5, seconds: 60,
  build(kit) {
    const valley = kit.space({ seconds: 4.5, dark: 0.12, wet: 0.9, delay: 0.06 });
    return { events: [{
      every: (a) => [kit.mix(28, 9, a), kit.mix(60, 22, a)], first: () => kit.random(1.5, 4),
      play(t, a) {
        const near = Math.min(1, Math.max(0.05, a * 0.75 + kit.random(-0.2, 0.3))), pan = kit.random(-0.6, 0.6); kit.emit(t, near);
        if (near > 0.45) for (let i = 0, u = t; i < 9; i++) { kit.burst(u, { length: kit.random(0.05, 0.22), freq: kit.random(900, 3200), end: 400, q: 0.5, gain: 0.42 * near * kit.random(0.3, 1), pan, to: valley }); u += kit.random(0.015, 0.09); }
        const rolls = 5 + Math.floor(kit.random(0, 5)); let u = t + (1 - near) * 0.25;
        for (let i = 0; i < rolls; i++) { const fade = 1 - i / (rolls + 1); kit.burst(u, { colour: "brown", type: "lowpass", length: kit.random(1.4, 3.4), attack: kit.random(0.03, 0.3) * (1.6 - near), freq: kit.mix(130, 420, near) * kit.random(0.7, 1.2), end: 55, q: 0.4, gain: kit.mix(0.6, 1.5, near) * fade * kit.random(0.5, 1), pan: pan + kit.random(-0.3, 0.3), to: valley }); u += kit.random(0.25, 1.1); }
      },
    }] };
  },
});
