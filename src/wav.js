/** Packs an AudioBuffer into a 16 bit WAV file. */
export function toWav(buffer) {
  const channels = buffer.numberOfChannels, frames = buffer.length, bytes = frames * channels * 2, view = new DataView(new ArrayBuffer(44 + bytes));
  const text = (at, s) => { for (let i = 0; i < s.length; i++) view.setUint8(at + i, s.charCodeAt(i)); };
  text(0, "RIFF"); view.setUint32(4, 36 + bytes, true); text(8, "WAVEfmt "); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, channels, true);
  view.setUint32(24, buffer.sampleRate, true); view.setUint32(28, buffer.sampleRate * channels * 2, true); view.setUint16(32, channels * 2, true); view.setUint16(34, 16, true); text(36, "data"); view.setUint32(40, bytes, true);
  const data = Array.from({ length: channels }, (_, c) => buffer.getChannelData(c));
  for (let i = 0, at = 44; i < frames; i++) for (let c = 0; c < channels; c++, at += 2) { const v = Math.max(-1, Math.min(1, data[c][i])); view.setInt16(at, v < 0 ? v * 32768 : v * 32767, true); }
  return new Blob([view], { type: "audio/wav" });
}
