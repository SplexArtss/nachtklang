// Runs in the browser. Turns an AudioBuffer into numbers that say whether it is fit to be heard.
const db = (x) => 20 * Math.log10(Math.max(x, 1e-9));

function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let size = 2; size <= n; size <<= 1) {
    const step = -2 * Math.PI / size;
    for (let k = 0; k < size / 2; k++) { const c = Math.cos(step * k), s = Math.sin(step * k); for (let i = k; i < n; i += size) { const j = i + size / 2, x = re[j] * c - im[j] * s, y = re[j] * s + im[j] * c; re[j] = re[i] - x; im[j] = im[i] - y; re[i] += x; im[i] += y; } }
  }
}

/** Average power spectrum, 4096 points. */
export function spectrum(buffer) {
  const n = 4096, power = new Float64Array(n / 2), d = buffer.getChannelData(0), e = buffer.getChannelData(1), hop = Math.max(n, Math.floor((d.length - n) / 260));
  for (let at = 0; at + n <= d.length; at += hop) { const re = new Float64Array(n), im = new Float64Array(n); for (let i = 0; i < n; i++) re[i] = (d[at + i] + e[at + i]) / 2 * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / n)); fft(re, im); for (let i = 0; i < n / 2; i++) power[i] += re[i] ** 2 + im[i] ** 2; }
  return { power, width: buffer.sampleRate / n };
}

/** Loudness after ITU-R BS.1770: weighted for the ear, silence does not count. */
export async function loudness(buffer) {
  const c = new OfflineAudioContext(2, buffer.length, buffer.sampleRate), s = c.createBufferSource(), shelf = c.createBiquadFilter(), low = c.createBiquadFilter();
  shelf.type = "highshelf"; shelf.frequency.value = 1500; shelf.gain.value = 4; low.type = "highpass"; low.frequency.value = 38; low.Q.value = -6; s.buffer = buffer; s.connect(shelf).connect(low).connect(c.destination); s.start();
  const out = await c.startRendering(), size = Math.floor(buffer.sampleRate * 0.4), blocks = [];
  for (let at = 0; at + size <= out.length; at += size >> 2) { let sum = 0; for (let ch = 0; ch < 2; ch++) { const d = out.getChannelData(ch); for (let i = at; i < at + size; i++) sum += d[i] ** 2; } blocks.push(sum / size); }
  const toDb = (m) => -0.691 + 10 * Math.log10(Math.max(m, 1e-12)), mean = (l) => l.reduce((a, b) => a + b, 0) / Math.max(1, l.length);
  const loud = blocks.filter((b) => toDb(b) > -70), gate = toDb(mean(loud)) - 10; return toDb(mean(loud.filter((b) => toDb(b) > gate)));
}

/** Counts steps that are far larger than everything right before and after them. The ear hears them as clicks. */
export function clicks(buffer) {
  const rate = buffer.sampleRate, size = Math.round(rate * 0.002), found = [];
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    const d = buffer.getChannelData(c); let peak = 0; for (const v of d) peak = Math.max(peak, Math.abs(v));
    const calm = (from, to, limit) => { let more = 0; for (let i = Math.max(1, from); i < Math.min(d.length, to); i++) if (Math.abs(d[i] - d[i - 1]) > limit && ++more > size * 0.05) return false; return true; };
    for (let i = 1; i < d.length; i++) { const jump = Math.abs(d[i] - d[i - 1]); if (jump > Math.max(0.004, peak * 0.06) && calm(i - size, i - 1, jump / 7) && calm(i + 3, i + size, jump / 7)) { found.push(i / rate); i += size; } }
  }
  return found;
}

export async function measure(buffer) {
  let peak = 0, broken = 0, jump = 0, dc = 0;
  for (let c = 0; c < buffer.numberOfChannels; c++) { const d = buffer.getChannelData(c); let sum = 0; for (let i = 0; i < d.length; i++) { const v = d[i]; if (!Number.isFinite(v)) broken++; else { peak = Math.max(peak, Math.abs(v)); sum += v; if (i) jump = Math.max(jump, Math.abs(v - d[i - 1])); } } dc = Math.max(dc, Math.abs(sum / d.length)); }
  const { power, width } = spectrum(buffer); let total = 0, weighted = 0, best = 0; for (let i = 2; i < power.length; i++) { total += power[i]; weighted += power[i] * i * width; if (power[i] > power[best] || !best) best = i; }
  return { broken, peak: +db(peak).toFixed(1), loudness: +(await loudness(buffer)).toFixed(1), jump: +jump.toFixed(3), dc: +dc.toFixed(4), centre: Math.round(weighted / total), strongest: Math.round(best * width) };
}
