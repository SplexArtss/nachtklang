import { createRandom, hash } from "./random.js";

const SECONDS = { white: 5, pink: 9, brown: 11 };
const LEAD = 0.25;

/**
 * Creates looping stereo noise on demand and keeps it, because all sounds share it.
 * The end of each buffer fades into its own beginning, so the loop has no audible seam.
 */
export function createNoise(ctx, seed) {
  const made = new Map();
  return (colour) => {
    if (made.has(colour)) return made.get(colour);
    if (!SECONDS[colour]) throw new Error(`Unknown noise "${colour}". Use white, pink or brown.`);
    const rate = ctx.sampleRate, lead = Math.floor(rate * LEAD), length = Math.floor(rate * SECONDS[colour]);
    const buffer = ctx.createBuffer(2, length, rate);
    for (let channel = 0; channel < 2; channel++) {
      const random = createRandom(seed ^ hash(colour + channel)), out = buffer.getChannelData(channel);
      const raw = new Float32Array(length + lead);
      let x = 0, y = 0, z = 0, b = 0;
      for (let i = -9000; i < raw.length; i++) {
        const w = random() * 2 - 1;
        x = 0.99765 * x + w * 0.099046; y = 0.963 * y + w * 0.2965164; z = 0.57 * z + w * 1.0526913;
        b = (b + 0.02 * w) / 1.02;
        if (i >= 0) raw[i] = colour === "white" ? w : colour === "pink" ? (x + y + z + w * 0.1848) * 0.2 : b * 3.5;
      }
      out.set(raw.subarray(0, length));
      // The samples after the end lead into the start
      for (let i = 0; i < lead; i++) {
        const f = (i / lead) * Math.PI / 2;
        out[i] = raw[i] * Math.sin(f) + raw[length + i] * Math.cos(f);
      }
    }
    made.set(colour, buffer);
    return buffer;
  };
}
