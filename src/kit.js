/**
 * The toolbox every sound is built from. One kit belongs to one playing sound:
 * it remembers what it started, so the sound can be removed without leftovers.
 */
export function createKit({ ctx, out, random, noise, emit }) {
  const running = new Set();
  let instant = true;
  const R = (a, b) => a + random() * (b - a);

  const kit = {
    ctx, out,
    rate: ctx.sampleRate,

    // ---- chance -------------------------------------------------------------
    random: R,
    chance: (p) => random() < p,
    pick: (list) => list[Math.floor(random() * list.length)],
    /** Straight line between a (at 0) and b (at 1). */
    mix: (a, b, x) => a + (b - a) * x,

    // ---- wiring -------------------------------------------------------------
    gain(value = 1, to = out) { const g = ctx.createGain(); g.gain.value = value; g.connect(to); return g; },
    filter(type, freq, q = 0.7, to = out) { const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; f.connect(to); return f; },
    pan(value, to = out) { const p = ctx.createStereoPanner(); p.pan.value = value; p.connect(to); return p; },
    /** Reverb. Connect things to what it returns: they are heard dry and with an echo of the place. */
    space({ seconds = 1.5, dark = 0.35, wet = 0.45, delay = 0.018, to = out } = {}) {
      const input = kit.gain(1, to), room = ctx.createConvolver(), n = Math.floor(kit.rate * seconds), b = ctx.createBuffer(2, n, kit.rate);
      for (let c = 0; c < 2; c++) {
        const d = b.getChannelData(c); let l = 0;
        for (let i = 0; i < n; i++) { l += dark * (random() * 2 - 1 - l); d[i] = i < kit.rate * delay ? 0 : l * Math.exp((-6.9 * i) / n); }
      }
      room.buffer = b; input.connect(room).connect(kit.gain(wet, to));
      return input;
    },

    // ---- things that keep going ----------------------------------------------
    /** Loops noise ("white", "pink", "brown") or a texture through a filter. */
    loop(source, { type, freq = 1000, q = 0.7, gain = 1, pan = 0, rate = 1, to = out } = {}) {
      const s = ctx.createBufferSource(), level = kit.gain(gain, pan ? kit.pan(pan, to) : to), sway = kit.gain(1, level);
      s.buffer = typeof source === "string" ? noise(source) : source; s.loop = true; s.playbackRate.value = rate;
      let filter = null;
      if (type) { filter = kit.filter(type, freq, q, sway); s.connect(filter); } else s.connect(sway);
      s.start(0, R(0, s.buffer.duration * 0.9)); running.add(s);
      return { gain: level.gain, sway: sway.gain, freq: filter?.frequency, rate: s.playbackRate, node: level };
    },
    /** A slow, never quite repeating movement such as gusts. Add it to any parameter with kit.sway. */
    drift(period = 30, parts = 9) {
      const re = new Float32Array(parts + 1), im = new Float32Array(parts + 1);
      for (let i = 1; i <= parts; i++) { const a = R(0.4, 1) / Math.sqrt(i), p = R(0, Math.PI * 2); re[i] = a * Math.cos(p); im[i] = a * Math.sin(p); }
      const o = ctx.createOscillator(); o.setPeriodicWave(ctx.createPeriodicWave(re, im)); o.frequency.value = 1 / period; o.start(); running.add(o);
      return o;
    },
    sway(drift, param, depth) { const g = ctx.createGain(); g.gain.value = depth; drift.connect(g).connect(param); },
    /** A steady oscillator for hums and for shaking other parameters. */
    hum(freq, { wave = "sine", gain = 1, to = out } = {}) {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = wave; o.frequency.value = freq; g.gain.value = gain;
      o.connect(g).connect(to); o.start(); running.add(o);
      return { freq: o.frequency, gain: g.gain };
    },
    /**
     * Paints your own loop, sample by sample. Cheap way to get thousands of drops at once.
     * paint(add) receives add(channel, index, value); index wraps around, so the loop is seamless.
     */
    texture(seconds, paint) {
      const n = Math.floor(kit.rate * seconds), b = ctx.createBuffer(2, n, kit.rate), d = [b.getChannelData(0), b.getChannelData(1)];
      paint((channel, i, value) => { d[channel][i % n] += value; }, n);
      return b;
    },

    // ---- things that happen once ----------------------------------------------
    /** A short piece of filtered noise at time t: a crackle, a footstep, a wave. */
    burst(t, { length = 0.1, colour = "white", type = "bandpass", freq = 1000, to: target = out, end = freq, q = 1, gain = 0.2, pan = 0, attack = 0.002, hold = 0 } = {}) {
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), p = ctx.createStereoPanner();
      s.buffer = noise(colour); s.loop = true; f.type = type; f.Q.value = q; p.pan.value = pan;
      f.frequency.setValueAtTime(freq, t); if (end !== freq) f.frequency.exponentialRampToValueAtTime(end, t + length);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + attack); if (hold) g.gain.setValueAtTime(gain, t + attack + hold);
      g.gain.exponentialRampToValueAtTime(gain * 0.001 + 1e-6, t + length); g.gain.linearRampToValueAtTime(0, t + length + 0.01);
      s.connect(f).connect(g).connect(p).connect(target); s.start(t, R(0, s.buffer.duration * 0.9)); s.stop(t + length + 0.02);
    },
    /**
     * A pitched voice at time t.
     * path: [[seconds, hertz], ...] · ring: fades like something struck ·
     * pulse: { count, gap, floor } chops the tone into syllables.
     */
    tone(t, { length = 0.3, path = [[0, 440]], gain = 0.1, pan = 0, wave = "sine", attack = 0.02, ring = false, pulse = null, to: target = out } = {}) {
      const o = ctx.createOscillator(), g = ctx.createGain(), p = ctx.createStereoPanner(), a = g.gain;
      o.type = wave; p.pan.value = pan;
      path.forEach(([dt, f], i) => (i ? o.frequency.exponentialRampToValueAtTime(f, t + dt) : o.frequency.setValueAtTime(f, t)));
      a.setValueAtTime(0, t);
      if (ring) { a.linearRampToValueAtTime(gain, t + attack); a.setTargetAtTime(0, t + attack, length / 8); }
      else if (pulse) {
        const { count, gap, floor = 0 } = pulse; length = count * gap;
        for (let i = 0; i < count; i++) {
          const u = t + i * gap, l = gain * (0.75 + 0.25 * Math.min(1, i / 2));
          a.linearRampToValueAtTime(l, u + attack); a.linearRampToValueAtTime(l, u + gap * 0.5); a.linearRampToValueAtTime(i < count - 1 ? l * floor : 0, u + gap * 0.92);
        }
      } else { a.linearRampToValueAtTime(gain, t + attack); a.linearRampToValueAtTime(gain * 0.8, t + Math.max(attack + 0.001, length * 0.6)); a.linearRampToValueAtTime(0, t + length); }
      o.connect(g).connect(p).connect(target); o.start(t); o.stop(t + length + 0.02);
    },

    /** Moves a parameter smoothly. Use it in amount(), so sliders never click. */
    glide(param, value, seconds = 0.4) {
      if (instant) param.setValueAtTime(value, ctx.currentTime); else param.setTargetAtTime(value, ctx.currentTime, seconds / 3);
    },
    /** Tells the page that something audible happens at time t (0..1 = how strong). */
    emit: (t, strength = 1) => emit(t, strength),
  };

  return {
    kit,
    settled() { instant = false; },
    stop() { for (const node of running) { try { node.stop(); } catch { /* already over */ } node.disconnect(); } running.clear(); },
  };
}
