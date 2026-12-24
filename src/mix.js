import { createEngine } from "./engine.js";

const AHEAD = 1.4, TICK = 300;
const range = (x, what) => { if (typeof x !== "number" || !(x >= 0 && x <= 1)) throw new RangeError(`${what} must be a number from 0 to 1, got ${x}.`); return x; };

/** Describes one sound. Only checks that the basics are there and hands it back. */
export function defineSound(sound) {
  if (!/^[a-z][a-z0-9-]*$/.test(sound?.name ?? "")) throw new Error(`A sound needs a lowercase name, got "${sound?.name}".`);
  if (typeof sound.build !== "function") throw new Error(`The sound "${sound.name}" needs a build(kit) function.`);
  return Object.freeze({ title: sound.name, ...sound });
}

export function createMixWith(defaults, options = {}) {
  const { volume = 0.8, seed = Math.floor(Math.random() * 2 ** 32), context = null, destination = null } = options;
  const sounds = new Map((options.sounds ?? defaults).map((s) => [s.name, s]));
  const wanted = new Map(), listeners = new Map(), timers = new Set();
  let ctx = context, engine = null, out = null, running = false, loud = range(volume, "volume"), interval = 0, sleeping = 0, gone = false;

  const find = (name) => { if (!sounds.has(name)) throw new Error(`Unknown sound "${name}". Available: ${[...sounds.keys()].join(", ")}.`); return name; };
  const alive = () => { if (gone) throw new Error("This mix has been disposed. Create a new one."); };
  const plan = () => engine.schedule(ctx.currentTime + (globalThis.document?.hidden ? AHEAD * 2.5 : AHEAD));

  // Events are planned ahead of time. Who is listening is decided when they are heard.
  function report(event) {
    const wait = event.time - ctx.currentTime + (ctx.outputLatency || 0);
    const timer = setTimeout(() => {
      timers.delete(timer); if (!running) return;
      for (const call of [...(listeners.get(event.sound) ?? []), ...(listeners.get("*") ?? [])]) call(event);
    }, Math.max(0, wait * 1000));
    timers.add(timer);
  }

  const mix = {
    /** Names and titles of everything this mix can play. */
    get sounds() { return [...sounds.values()].map(({ name, title, about, amount }) => ({ name, title, about, amount })); },
    get running() { return running; },
    get context() { return ctx; },
    get volume() { return loud; },
    set volume(value) { loud = range(value, "volume"); if (running) out.gain.setTargetAtTime(loud, ctx.currentTime, 0.1); },

    /** Adds your own sound (see defineSound). */
    add(sound) { alive(); const s = defineSound(sound); if (wanted.has(s.name)) mix.set(s.name, 0, { fade: 0 }); sounds.set(s.name, s); return mix; },

    /** mix.set("rain", 0.6) · mix.set("rain", 0.6, { amount: 0.9, fade: 3 }) · mix.set({ rain: 0.6, fire: { level: 0.4, amount: 0.2 } }) */
    set(name, level, { amount, fade = 0.6 } = {}) {
      alive();
      if (typeof name === "object") { for (const [n, v] of Object.entries(name)) typeof v === "number" ? mix.set(n, v, level) : mix.set(n, v.level, { ...level, amount: v.amount }); return mix; }
      const before = wanted.get(find(name)), next = { level: range(level, `The level of "${name}"`), amount: range(amount ?? before?.amount ?? 0.5, `The amount of "${name}"`) };
      if (next.level > 0) wanted.set(name, next); else wanted.delete(name);
      if (engine) { engine.set(name, next.level, next.amount, fade); if (running) plan(); }
      return mix;
    },
    /** What is playing right now: { rain: { level, amount } }. Pass it to load() to get the mix back. */
    state() { return Object.fromEntries([...wanted].map(([n, v]) => [n, { ...v }])); },
    load(state, { fade = 1.2 } = {}) { for (const n of [...wanted.keys()]) if (!(n in state)) mix.set(n, 0, { fade }); return mix.set(state, { fade }); },

    /** Call this from a click or key press. Browsers block sound otherwise. */
    async start({ fade = 1 } = {}) {
      alive(); clearTimeout(sleeping);
      if (!ctx) ctx = new AudioContext();
      if (!engine) {
        out = ctx.createGain(); out.gain.value = 0; out.connect(destination ?? ctx.destination);
        engine = createEngine({ ctx, destination: out, sounds, seed, onEvent: report });
        for (const [n, v] of wanted) engine.set(n, v.level, v.amount, 0);
      }
      running = true; await ctx.resume(); if (!running) return mix;
      out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setTargetAtTime(loud, ctx.currentTime, fade / 3);
      clearInterval(interval); plan(); interval = setInterval(plan, TICK);
      return mix;
    },
    /** Fades out. The context sleeps afterwards and costs nothing. */
    async stop({ fade = 0.6 } = {}) {
      if (!running) return mix;
      running = false; clearInterval(interval); for (const t of timers) clearTimeout(t); timers.clear();
      out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setTargetAtTime(0, ctx.currentTime, fade / 5);
      await new Promise((done) => { clearTimeout(sleeping); sleeping = setTimeout(done, fade * 1000 + 50); setTimeout(done, fade * 1000 + 60); });
      if (!running && !context && !gone) await ctx.suspend();
      return mix;
    },

    /** Calls back in the moment something is heard: mix.on("thunder", ({ strength }) => flash(strength)). Returns a function that ends it. */
    on(name, call) { if (name !== "*") find(name); if (!listeners.has(name)) listeners.set(name, new Set()); listeners.get(name).add(call); return () => listeners.get(name).delete(call); },

    /** Computes the current mix faster than real time and returns an AudioBuffer. */
    async render(seconds, { sampleRate = 44100 } = {}) {
      alive(); if (!(seconds > 0)) throw new RangeError("render() needs a length in seconds.");
      const off = new OfflineAudioContext(2, Math.ceil(seconds * sampleRate), sampleRate), level = off.createGain(); level.gain.value = loud; level.connect(off.destination);
      const e = createEngine({ ctx: off, destination: level, sounds, seed });
      for (const [n, v] of wanted) e.set(n, v.level, v.amount, 0);
      e.schedule(seconds);
      return off.startRendering();
    },

    /** Ends everything for good. */
    async dispose() {
      if (gone) return; gone = true; running = false; clearInterval(interval); clearTimeout(sleeping); for (const t of timers) clearTimeout(t);
      engine?.destroy(); out?.disconnect(); listeners.clear(); if (ctx && !context) await ctx.close();
    },
  };
  return mix;
}
