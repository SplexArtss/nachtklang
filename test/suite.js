// Runs in the browser. Every test returns nothing, or throws with a reason.
import * as all from "/src/index.js";
import { createMix as createSmall } from "/src/core.js";
import rain from "/src/sounds/rain.js";
import { clicks, loudness, measure } from "./measure.js";

const { createMix, defineSound, sounds, toWav } = all;
const ok = (value, why) => { if (!value) throw new Error(why); };
const throws = (run, part) => { try { run(); } catch (e) { ok(e.message.includes(part), `wrong message: ${e.message}`); return; } throw new Error(`should have failed with "${part}"`); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const same = (a, b) => { const x = a.getChannelData(0), y = b.getChannelData(0); for (let i = 0; i < x.length; i++) if (Math.abs(x[i] - y[i]) > 1e-4) return false; return true; };

export const tests = {};
for (const s of sounds) tests[`sound: ${s.name}`] = async () => {
  ok(s.title && s.about && s.amount?.length === 2, "needs title, about and two words for amount");
  const seconds = s.seconds ?? 20, results = [];
  for (const amount of [0, 0.5, 1]) {
    const sound = await createMix({ seed: 21, volume: 1 }).set(s.name, 1, { amount }).render(seconds), r = await measure(sound), snaps = clicks(sound); results.push(r);
    ok(!snaps.length, `${snaps.length} clicks at amount ${amount}, the first at ${snaps[0]?.toFixed(3)} s. Let sounds and gains start and stop over a few milliseconds`);
    ok(!r.broken, `${r.broken} broken samples at amount ${amount}`); ok(r.peak < -1, `too loud: peak ${r.peak} dB at amount ${amount}`); ok(r.dc < 0.01, `offset ${r.dc}`);
    ok(r.loudness > -48, `can hardly be heard at amount ${amount}: ${r.loudness} LUFS`); ok(r.loudness < -14, `too loud at amount ${amount}: ${r.loudness} LUFS`);
  }
  const [, middle] = results; ok(middle.loudness > -37 && middle.loudness < -19, `out of balance: ${middle.loudness} LUFS`);
  return `${results.map((r) => r.loudness).join(" / ")} LUFS`;
};
tests["same seed, same night"] = async () => { const make = (seed) => createMix({ seed }).set({ rain: 0.5, fire: 0.6, birds: 0.5 }).render(4); const [a, b, c] = await Promise.all([make(5), make(5), make(6)]); ok(same(a, b), "two runs differ"); ok(!same(a, c), "another seed sounds the same"); };
tests["silence is silent"] = async () => { const b = await createMix().render(1); ok(b.getChannelData(0).every((v) => v === 0), "not silent"); };
tests["everything at once does not clip"] = async () => { const m = createMix({ seed: 2, volume: 1 }); for (const s of sounds) m.set(s.name, 1, { amount: 1 }); const r = await measure(await m.render(20)); ok(r.peak < 0 && !r.broken, `peak ${r.peak} dB`); return `peak ${r.peak} dB`; };
tests["loops have no seam"] = async () => {
  const { createNoise } = await import("/src/noise.js"), noise = createNoise(new OfflineAudioContext(2, 1, 44100), 9);
  for (const colour of ["pink", "brown"]) { const d = noise(colour).getChannelData(0), n = d.length; let sum = 0; for (let i = 1; i < n; i++) sum += (d[i] - d[i - 1]) ** 2; const usual = Math.sqrt(sum / n); ok(Math.abs(d[0] - d[n - 1]) < usual * 5, `${colour} jumps`); }
};
tests["level goes up evenly"] = async () => { const l = []; for (const v of [0.25, 0.5, 1]) l.push(await loudness(await createMix({ seed: 4 }).set("rain", v).render(4))); ok(l[0] < l[1] - 4 && l[1] < l[2] - 4, l.map((x) => x.toFixed(1)).join(" / ")); };
tests["mistakes are explained"] = () => { const m = createMix(); throws(() => m.set("rian", 1), "Available: rain"); throws(() => m.set("rain", 2), "0 to 1"); throws(() => m.set("rain", NaN), "0 to 1"); throws(() => m.on("nope", () => {}), "Unknown sound"); throws(() => defineSound({ name: "A b", build() {} }), "lowercase"); throws(() => defineSound({ name: "x" }), "build(kit)"); throws(() => createSmall().set("rain", 1), "Unknown sound"); };
tests["state goes out and comes back"] = () => { const m = createMix().set({ rain: 0.5, owl: { level: 0.2, amount: 0.9 } }), s = m.state(); ok(JSON.stringify(s) === '{"rain":{"level":0.5,"amount":0.5},"owl":{"level":0.2,"amount":0.9}}', JSON.stringify(s)); m.load({ sea: 1 }); ok(Object.keys(m.state()).join() === "sea", "old sounds stayed"); m.set("sea", 0); ok(!Object.keys(m.state()).length, "zero should remove"); };
tests["core only knows what it gets"] = async () => { const m = createSmall({ sounds: [rain], seed: 1 }).set("rain", 1); ok(m.sounds.length === 1, "too many"); ok((await measure(await m.render(3))).loudness > -45, "silent"); };
tests["WAV file is correct"] = async () => { const b = await createMix({ seed: 3 }).set("rain", 1).render(2), file = toWav(b); ok(file.size === 44 + 2 * 2 * 88200, `size ${file.size}`); const c = new OfflineAudioContext(2, 88200, 44100), back = await c.decodeAudioData(await file.arrayBuffer()), x = b.getChannelData(1), y = back.getChannelData(1); for (let i = 0; i < x.length; i += 97) ok(Math.abs(x[i] - y[i]) < 1e-3, `differs at ${i}`); };
tests["your own sound"] = async () => { let calls = 0; const m = createMix({ seed: 1 }).add({ name: "beep", build: (kit) => ({ events: [{ every: () => [0.5, 0.5], play(t) { calls++; kit.tone(t, { ring: true, attack: 0.002 }); } }] }) }).set("beep", 1); const r = await measure(await m.render(5)); ok(calls >= 9 && calls <= 10, `${calls} calls`); ok(Math.abs(r.strongest - 440) < 15, `${r.strongest} Hz`); };
tests["live: starts, reports events, stops"] = async () => {
  const m = createMix({ seed: 1, volume: 0.02 }).set("clock", 1), heard = [], off = m.on("clock", (e) => heard.push([e.time, m.context.currentTime])); await m.start(); ok(m.running && m.context.state === "running", "not running"); await wait(2300);
  ok(heard.length >= 3 && heard.length <= 6, `${heard.length} ticks`); ok(heard.every(([a, b]) => Math.abs(a - b) < 0.25), `events are late: ${heard.map(([a, b]) => (b - a).toFixed(2))}`);
  off(); const n = heard.length; await wait(700); ok(heard.length === n, "listener still called"); await m.stop({ fade: 0.1 }); ok(!m.running && m.context.state === "suspended", `state ${m.context.state}`); await m.start(); ok(m.context.state === "running", "does not start again"); await m.dispose(); ok(m.context.state === "closed", "not closed"); throws(() => m.set("rain", 1), "disposed");
};
tests["live: quick on and off ends in the right state"] = async () => { const m = createMix({ volume: 0.02 }).set("rain", 0.5); for (let i = 0; i < 6; i++) { m.start(); m.stop({ fade: 0.05 }); } await m.start(); await wait(250); ok(m.running && m.context.state === "running", `ended ${m.running} ${m.context.state}`); for (let i = 0; i < 5; i++) { m.start(); m.stop({ fade: 0.05 }); } await wait(400); ok(!m.running && m.context.state === "suspended", `ended ${m.running} ${m.context.state}`); await m.dispose(); };
tests["live: unused sounds are taken apart"] = async () => {
  const c = new AudioContext(), out = c.createGain(); out.gain.value = 0; out.connect(c.destination); let open = 0; const make = c.createBufferSource.bind(c); c.createBufferSource = () => { const s = make(), stop = s.stop.bind(s); open++; s.stop = (t) => { if (t === undefined) open--; stop(t); }; return s; };
  const m = createMix({ context: c, destination: out }).set("wind", 1, { fade: 0 }); await m.start(); await wait(100); const during = open; ok(during >= 4, `${during} loops`); m.set("wind", 0, { fade: 0.05 }); await wait(1000); ok(open === 0, `${open} still running`); await m.dispose(); ok(c.state === "running", "closed a context it does not own"); await c.close();
};
tests["live: no clicks when sliders move"] = async () => {
  // Listens on the audio thread, so a busy page cannot cause gaps that look like clicks
  const code = `registerProcessor("ear", class extends AudioWorkletProcessor { constructor() { super(); this.last = 0; this.jump = 0; this.port.onmessage = () => this.port.postMessage(this.jump); } process([input]) { for (const v of input[0] ?? []) { this.jump = Math.max(this.jump, Math.abs(v - this.last)); this.last = v; } return true; } })`;
  const c = new AudioContext(); await c.audioWorklet.addModule(URL.createObjectURL(new Blob([code], { type: "text/javascript" }))); const ear = new AudioWorkletNode(c, "ear"), out = c.createGain(), mute = c.createGain(); mute.gain.value = 0; out.connect(ear).connect(mute).connect(c.destination);
  const m = createMix({ context: c, destination: out, sounds: [{ name: "hum", build: (kit) => { kit.hum(110, { gain: 0.3 }); } }] }).set("hum", 0.5); await m.start(); for (let i = 0; i < 12; i++) { m.set("hum", i % 2 ? 1 : 0.1); m.volume = i % 3 ? 0.4 : 1; await wait(90); } await m.stop({ fade: 0.3 }); await wait(100); const jump = await new Promise((r) => { ear.port.onmessage = (e) => r(e.data); ear.port.postMessage(0); }); await m.dispose(); await c.close(); ok(jump > 0.0005, "heard nothing"); ok(jump < 0.02, `jump of ${jump.toFixed(3)}`); return `largest step ${jump.toFixed(4)}`;
};
