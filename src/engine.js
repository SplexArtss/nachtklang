import { createKit } from "./kit.js";
import { createNoise } from "./noise.js";
import { createRandom, hash } from "./random.js";

const clamp = (x) => Math.min(1, Math.max(0, x));
/** Sliders feel even when loudness follows a curve instead of a straight line. */
const curve = (level) => level ** 1.7;

/** Plays a set of sounds into any audio context, live or offline. */
export function createEngine({ ctx, destination, sounds, seed, onEvent = () => {} }) {
  // The compressor adds a few dB of its own, so the bus in front of it stays below 1
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -12; limiter.knee.value = 8; limiter.ratio.value = 12; limiter.connect(destination);
  const rumble = ctx.createBiquadFilter(); rumble.type = "highpass"; rumble.frequency.value = 32; rumble.connect(limiter); // nobody hears it, but it eats headroom
  const bus = ctx.createGain(); bus.gain.value = 0.6; bus.connect(rumble);
  const noise = createNoise(ctx, seed), playing = new Map();
  let until = ctx.currentTime;

  function build(name, amount) {
    const sound = sounds.get(name), random = createRandom(seed ^ hash(name));
    const fader = ctx.createGain(), trim = ctx.createGain(); fader.gain.value = 0; trim.gain.value = 10 ** ((sound.trim ?? 0) / 20);
    trim.connect(fader).connect(bus);
    const { kit, settled, stop } = createKit({ ctx, out: trim, random, noise, emit: (t, strength) => onEvent({ sound: name, time: t, strength: clamp(strength) }) });
    const parts = sound.build(kit) ?? {}, begin = Math.max(until, ctx.currentTime);
    parts.amount?.(amount); settled();
    const events = (parts.events ?? []).map((event) => { const [a, b] = event.every(amount); return { ...event, next: begin + 0.05 + (event.first ? event.first(amount) : kit.random(a, b) * 0.4) }; });
    return { kit, parts, events, fader, amount, level: 0, silentAt: Infinity, remove() { stop(); fader.disconnect(); } };
  }

  return {
    set(name, level, amount, fade = 0.6) {
      let p = playing.get(name);
      if (!p) { if (level <= 0) return; p = build(name, amount); playing.set(name, p); }
      if (amount !== p.amount) { p.amount = amount; p.parts.amount?.(amount); }
      if (level === p.level) return;
      p.level = level; p.silentAt = level > 0 ? Infinity : ctx.currentTime + fade * 2.5 + 0.1;
      if (fade > 0) p.fader.gain.setTargetAtTime(curve(level), ctx.currentTime, fade / 3); else p.fader.gain.setValueAtTime(curve(level), ctx.currentTime);
    },
    /** Plans everything that happens up to the given time. */
    schedule(target) {
      const now = ctx.currentTime; if (until < now) until = now;
      for (const [name, p] of playing) {
        if (now > p.silentAt) { p.remove(); playing.delete(name); continue; }
        if (p.level <= 0) continue;
        for (const e of p.events) {
          if (e.next < now) e.next = now + 0.03;
          while (e.next < target) { e.play(e.next, p.amount); const [a, b] = e.every(p.amount); e.next += Math.max(0.005, p.kit.random(a, b)); }
        }
      }
      until = Math.max(until, target);
    },
    get active() { return [...playing.keys()]; },
    destroy() { for (const p of playing.values()) p.remove(); playing.clear(); bus.disconnect(); rumble.disconnect(); limiter.disconnect(); },
  };
}
