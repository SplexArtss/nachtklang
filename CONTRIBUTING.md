# Contributing

The best way to take part is a new sound. Each one is a single file of 20 to 50 lines, so it makes a good first pull request. Improving one that does not convince you is just as welcome.

## Set up

You need Node 20 or newer and Chrome, Edge or Chromium.

```
git clone https://github.com/SplexArtss/nachtklang
cd nachtklang
npm install
npm start
```

Open the address it prints. There is no build step: change a file, reload, listen.

## Add a sound

```
npm run new -- harbour
```

This creates `src/sounds/harbour.js` with a working example and adds it to the lists in `src/index.js`, `src/index.d.ts` and the README. The demo page shows it in the mixer automatically.

A sound has two halves:

- **What keeps going.** Water, wind, a hum. Use `kit.loop()` with filtered noise and let it move with `kit.drift()` and `kit.sway()`, otherwise it sounds like a machine.
- **What happens now and then.** A drop, a call, a creak. Put it in `events` and use `kit.burst()` for noise and `kit.tone()` for pitch.

The `amount` slider changes how much is going on, not only how loud it is.

Some things that helped with the existing sounds:

- Listen to the real thing first and write down what you hear, in order.
- Never repeat anything exactly. Take pitch, length, pan and pauses from `kit.random()`. Do not use `Math.random()`, because the same seed has to give the same night.
- Two or three layers are usually enough.
- Quiet is fine. These sounds play for hours.

## Balance it

`npm run levels -- harbour` prints the loudness. At amount 0.5, steady sounds sit near -25 LUFS and small ones such as the clock near -34. Correct it with `trim`, in dB.

## Test it

`npm test -- harbour` checks your sound: no broken samples, no clipping, audible at both ends of the slider. `npm test` runs everything in about a minute.

The tests cannot tell whether it sounds good. Please listen on headphones and on small speakers.

## Rules

- No recordings and no audio files. That is the point of the library.
- No runtime dependencies.
- Tools, AI included, are fine. You answer for what you send in: you have read it, listened to it and can explain it.
- Be kind. Everyone here does this for fun.
