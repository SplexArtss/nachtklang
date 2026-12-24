// The landscape. Everything is cut from flat shapes; each sound moves one part of it.
const C = { hills: ["#3f7f82", "#2b6469", "#1c4a51", "#123a42", "#0a232a"], moon: "#ffb092", lamp: "#ffd27a", foam: "#eaf5f0", coral: "#ff9d7e", dark: "#071a20" };
const TAU = Math.PI * 2;

/** Where each sound lives in the picture. x from 0 to 1, y in units of the picture height. */
const PLACES = { thunder: [.6, .13], rain: [.52, .3], bell: [.7, .44], train: [.42, .555], foghorn: [.925, .5], sea: [.9, .68], birds: [.83, .3], wind: [.76, .22], window: [.215, .69], fire: [.262, .55], cat: [.245, .69], clock: [.23, .61], fan: [.292, .69], owl: [.595, .59], leaves: [.64, .72], stream: [.46, .77], cave: [.37, .74], frogs: [.52, .9], crickets: [.13, .92] };
/** On a phone there is less width, so the places move together. */
const NARROW = { ...PLACES, thunder: [.33, .43], rain: [.12, .5], bell: [.44, .54], train: [.3, .595], foghorn: [.91, .54], sea: [.88, .7], birds: [.86, .42], wind: [.64, .39], window: [.13, .74], owl: [.56, .63], stream: [.53, .765], cave: [.45, .75], frogs: [.6, .9], crickets: [.2, .94] };
/** These belong to the house or the tree and move with them. */
const PARTS = { fire: ["window", 92, -100], cat: ["window", 40, 0], clock: ["window", 34, -73], fan: ["window", 94, -4], leaves: ["owl", 80, 140] };

export function createScene(canvas, { onToggle, onPoint }) {
  const g = canvas.getContext("2d"), calm = matchMedia("(prefers-reduced-motion: reduce)"), want = {}, now = {}, amount = {}, hits = {};
  let W = 0, H = 0, frame = 0, before = 0, time = 0, visible = true, blowing = 0, trainAt = -.4;
  const random = (() => { let a = 11; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; })();
  const stars = Array.from({ length: 70 }, () => [random(), random() * .4, .6 + random() * 1.3]), drops = Array.from({ length: 260 }, () => [random(), random(), .6 + random() * .6]), blades = Array.from({ length: 150 }, () => [random(), random(), random()]), falling = Array.from({ length: 16 }, () => [random(), random(), random()]);
  const scale = () => H / 760 * (W < 700 ? .82 : 1);
  const place = (name) => { if (PARTS[name]) { const [of, dx, dy] = PARTS[name], [x, y] = place(of); return [x + dx * scale(), y + dy * scale()]; } const [x, y] = (W < 700 ? NARROW : PLACES)[name]; return [x * W, y * H]; };
  const level = (name) => now[name] ?? 0, hit = (name) => { const h = hits[name]; return h ? h.strength * Math.exp(-(time - h.at) * h.decay) : 0; };
  const shape = (colour, draw) => { g.fillStyle = colour; g.beginPath(); draw(); g.closePath(); g.fill(); }, circle = (x, y, r, colour) => { g.fillStyle = colour; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.fill(); }, box = (x, y, w, h, colour) => { g.fillStyle = colour; g.fillRect(x, y, w, h); };
  const hill = (colour, base, waves) => shape(colour, () => { g.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) { let y = base; for (const [size, length, shift] of waves) y += size * Math.sin(x / W * length + shift); g.lineTo(x, y * H); } g.lineTo(W, H); });
  const line = (colour, width, draw) => { g.strokeStyle = colour; g.lineWidth = width; g.lineCap = "round"; g.beginPath(); draw(); g.stroke(); };

  function tree(x, y, s, lean, crown) {
    shape(C.dark, () => { g.moveTo(x - 9 * s, y); g.quadraticCurveTo(x - 3 * s, y - 60 * s, x - 5 * s + lean * .5, y - 118 * s); g.lineTo(x + 5 * s + lean * .5, y - 118 * s); g.quadraticCurveTo(x + 5 * s, y - 50 * s, x + 12 * s, y); });
    line(C.dark, 7 * s, () => { g.moveTo(x, y - 74 * s); g.quadraticCurveTo(x - 34 * s, y - 84 * s, x - 62 * s + lean * .4, y - 94 * s); });
    for (const [dx, dy, r] of [[0, -160, 48], [-38, -134, 34], [40, -136, 38], [-14, -196, 32], [24, -192, 28]]) circle(x + dx * s + lean * (-dy / 130), y + dy * s, r * s, crown);
  }
  function house(x, y, s) {
    const glow = .35 + .65 * level("fire") * (.85 + .15 * Math.sin(time * 9) * Math.sin(time * 5.3)), pane = (dx, w, lit) => { const c = lit ? C.lamp : "#2b6469"; box(x + dx * s, y - 62 * s, w * s, 34 * s, c); };
    for (let i = 0; i < 6; i++) { const p = (time * .16 + i / 6) % 1, l = level("fire"); if (l > .02) { g.globalAlpha = l * (1 - p) * .5; circle(x + (52 + Math.sin(p * 5 + i) * 8 + p * (20 + blowing * 90)) * s, y - (146 + p * 92) * s, (6 + p * 17) * s, C.foam); g.globalAlpha = 1; } }
    box(x + 42 * s, y - 146 * s, 17 * s, 50 * s, C.dark); box(x - 84 * s, y - 84 * s, 168 * s, 86 * s, C.dark);
    shape("#0c2b33", () => { g.moveTo(x - 100 * s, y - 80 * s); g.lineTo(x, y - 142 * s); g.lineTo(x + 100 * s, y - 80 * s); });
    g.globalAlpha = Math.max(.35, glow); pane(-62, 34, true); pane(-13, 36, true); pane(38, 32, true); g.globalAlpha = 1;
    line(C.dark, 2.5 * s, () => { for (const [dx, w] of [[-62, 34], [-13, 36], [38, 32]]) { g.moveTo(x + (dx + w / 2) * s, y - 62 * s); g.lineTo(x + (dx + w / 2) * s, y - 28 * s); } });
    if (level("window") > .02) for (let i = 0; i < 7; i++) { const p = (time * (.25 + i % 3 * .12) + i * .37) % 1; g.globalAlpha = level("window"); circle(x + (-58 + i * 4.4) * s, y + (-60 + p * 30) * s, 1.7 * s, "#1c4a51"); g.globalAlpha = 1; }
    const cx = x + 5 * s, cy = y - 28 * s, up = level("cat") * (1 + .05 * Math.sin(time * 4.6)), tail = Math.sin(time * 1.3) * 7 * level("cat");   // the cat stands up from the sill
    if (up > .02) { shape(C.dark, () => { g.moveTo(cx - 9 * s, cy); g.quadraticCurveTo(cx - 9 * s, cy - 17 * s * up, cx - 1 * s, cy - 17 * s * up); g.quadraticCurveTo(cx + 9 * s, cy - 15 * s * up, cx + 9 * s, cy); }); circle(cx - 3 * s, cy - 20 * s * up, 6 * s * up, C.dark); shape(C.dark, () => { g.moveTo(cx - 9 * s, cy - 21 * s * up); g.lineTo(cx - 8 * s, cy - 31 * s * up); g.lineTo(cx - 3 * s, cy - 25 * s * up); g.lineTo(cx + 2 * s, cy - 31 * s * up); g.lineTo(cx + 3 * s, cy - 21 * s * up); }); line(C.dark, 3 * s, () => { g.moveTo(cx + 8 * s, cy - 2 * s); g.quadraticCurveTo(cx + 15 * s, cy - 4 * s, cx + (13 + tail * .3) * s, cy - 14 * s * up); }); }
    circle(x, y - 106 * s, 12 * s, C.foam); const a = (hits.clock?.count ?? 3) * TAU / 60; line(C.dark, 2.2 * s, () => { g.moveTo(x, y - 106 * s); g.lineTo(x - 5 * s, y - 109 * s); g.moveTo(x, y - 106 * s); g.lineTo(x + Math.sin(a) * 9 * s, y - 106 * s - Math.cos(a) * 9 * s); });
    const fx = x + 54 * s, fy = y - 45 * s; g.save(); g.translate(fx, fy); g.rotate(time * 9 * level("fan")); for (let i = 0; i < 3; i++) { g.rotate(TAU / 3); shape("#1c4a51", () => g.ellipse(0, -7 * s, 3.6 * s, 7 * s, 0, 0, TAU)); } g.restore();
  }

  function draw() {
    const s = scale(), small = W < 700, flash = hit("thunder"); blowing = level("wind") * (.4 + .6 * (amount.wind ?? .5)) * (.75 + .25 * Math.sin(time * .7) * Math.sin(time * .43 + 1)); const gust = (k) => blowing * 26 * s * (.6 + .4 * Math.sin(time * 1.7 + k));
    const sky = g.createLinearGradient(0, 0, 0, H * .72); sky.addColorStop(0, "#14343f"); sky.addColorStop(.5, "#2f6a72"); sky.addColorStop(1, "#f08a6c"); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    for (const [x, y, r] of stars) if (small ? y > .33 : x > .45 || y > .37) circle(x * W, y * H, r, "rgb(234 245 240 / .7)");
    const [mx, my] = W < 700 ? [W * .8, H * .47] : [W * .8, H * .3]; circle(mx, my, 92 * s, C.moon); circle(mx - 26 * s, my - 18 * s, 13 * s, "#f59a7c"); circle(mx + 30 * s, my + 24 * s, 19 * s, "#f59a7c"); circle(mx + 14 * s, my - 42 * s, 8 * s, "#f59a7c");
    { const l = level("birds"), [bx, by] = place("birds"); for (let i = 0; i < 6; i++) { const f = Math.sin(time * (7 + i) + i) * 7 * s * (l > .02 ? 1 : 0), x = bx + (Math.sin(time * .21 + i * 1.1) * 70 * l + (i - 2.5) * 24) * s, y = by + (Math.sin(time * .5 + i * 2) * 16 * l + (i % 3) * 15) * s; line(C.dark, 3 * s, () => { g.moveTo(x - 10 * s, y - 3 * s - f); g.quadraticCurveTo(x - 4 * s, y - 5 * s, x, y); g.quadraticCurveTo(x + 4 * s, y - 5 * s, x + 10 * s, y - 3 * s - f); }); } }
    { const l = level("wind"), [wx, wy] = place("wind"); g.globalAlpha = .25 + .6 * l; for (let i = 0; i < 3; i++) { const x = wx - 60 * s + ((time * 60 * l + i * 50) % 90 - 30) * s * l, y = wy + (i - 1) * 17 * s; line(C.foam, 3.5 * s, () => { g.moveTo(x, y); g.bezierCurveTo(x + 30 * s, y - 9 * s, x + 56 * s, y + 9 * s, x + (84 + i * 10) * s, y); }); } g.globalAlpha = 1; }
    hill(C.hills[0], .56, [[.05, 5, .6], [.018, 13, 2]]);
    { const [x, y] = place("bell"), b = y + 74 * s, swing = Math.sin(time * 5) * .5 * hit("bell"); shape(C.hills[1], () => { g.moveTo(x - 15 * s, b + 60 * s); g.lineTo(x - 15 * s, y - 14 * s); g.lineTo(x, y - 62 * s); g.lineTo(x + 15 * s, y - 14 * s); g.lineTo(x + 15 * s, b - 32 * s); g.lineTo(x + 58 * s, b - 32 * s); g.lineTo(x + 58 * s, b + 60 * s); }); circle(x, y + 1 * s, 9 * s, "#f0a184"); g.save(); g.translate(x, y - 6 * s); g.rotate(swing); shape(C.dark, () => { g.moveTo(-3 * s, 0); g.quadraticCurveTo(-4 * s, 9 * s, -7 * s, 12 * s); g.lineTo(7 * s, 12 * s); g.quadraticCurveTo(4 * s, 9 * s, 3 * s, 0); }); g.restore(); }
    hill(C.hills[1], .645, [[.03, 6, 2.2], [.012, 17, 0]]);
    { // viaduct with the night train
      const [, y] = place("train"), from = 0, to = W * (W < 700 ? .74 : .66), step = 62 * s, l = level("train"); g.fillStyle = C.hills[2]; g.fillRect(from, y + 12 * s, to, 9 * s); for (let x = from; x < to; x += step) { g.fillRect(x, y + 12 * s, 11 * s, H * .2); shape(C.hills[2], () => { g.moveTo(x + 10 * s, y + 20 * s); g.lineTo(x + step + 1, y + 20 * s); g.lineTo(x + step + 1, y + 40 * s); g.quadraticCurveTo(x + step / 2 + 5 * s, y + 6 * s, x + 10 * s, y + 40 * s); }); }
      if (l > .02) { g.save(); g.beginPath(); g.rect(from, 0, to, H); g.clip(); g.globalAlpha = Math.min(1, l * 4); const jolt = hit("train") * 1.6 * s; for (let i = 0; i < 5; i++) { const x = trainAt * W - i * 92 * s, yy = y - 14 * s - (i % 2 ? jolt : 0); g.fillStyle = C.dark; g.beginPath(); g.roundRect(x, yy, 86 * s, 25 * s, i ? 4 * s : [4 * s, 14 * s, 4 * s, 4 * s]); g.fill(); for (let k = 0; k < 5; k++) box(x + (8 + k * 15) * s, yy + 6 * s, 9 * s, 8 * s, (i * 5 + k) % 4 ? C.lamp : "#2b6469"); } shape("rgb(255 210 122 / .28)", () => { const x = trainAt * W + 84 * s; g.moveTo(x, y - 4 * s); g.lineTo(x + 120 * s, y - 16 * s); g.lineTo(x + 120 * s, y + 14 * s); }); g.restore(); g.globalAlpha = 1; }
    }
    hill(C.hills[2], .735, [[.028, 7, 5.2], [.01, 19, 1]]);
    { // sea, lighthouse
      const [x, y] = place("foghorn"), top = H * .635, l = level("sea"), left = W * (W < 700 ? .72 : .75); shape("#2f7a80", () => { g.moveTo(left - 60 * s, H); g.bezierCurveTo(left - 70 * s, H * .78, left + 70 * s, H * .74, left + 40 * s, top); g.lineTo(W, top); g.lineTo(W, H); });
      for (let i = 0; i < 6; i++) { const yy = top + (18 + i * 22) * s + Math.sin(time * .8 + i) * 5 * s * l + (i === 1 ? -hit("sea") * 9 * s : 0); g.globalAlpha = .3 + .6 * l; line(i % 2 ? C.foam : "#7fc0b8", 3 * s, () => { for (let k = left + (64 - i * 9) * s; k < W + 20; k += 8) { const v = yy + Math.sin(k / (17 * s) + time * (1.1 + i * .13) * (l > .02 ? 1 : 0)) * (2 + 4 * l) * s; k === left + (64 - i * 9) * s ? g.moveTo(k, v) : g.lineTo(k, v); } }); g.globalAlpha = 1; }
      shape(C.dark, () => { g.moveTo(x - 50 * s, y + 112 * s); g.quadraticCurveTo(x, y + 74 * s, x + 58 * s, y + 112 * s); }); shape(C.foam, () => { g.moveTo(x - 13 * s, y + 90 * s); g.lineTo(x - 8 * s, y); g.lineTo(x + 8 * s, y); g.lineTo(x + 13 * s, y + 90 * s); }); shape(C.coral, () => { g.moveTo(x - 11.5 * s, y + 62 * s); g.lineTo(x - 10 * s, y + 34 * s); g.lineTo(x + 10 * s, y + 34 * s); g.lineTo(x + 11.5 * s, y + 62 * s); }); box(x - 9 * s, y - 17 * s, 18 * s, 17 * s, C.lamp); shape(C.dark, () => { g.moveTo(x - 13 * s, y - 16 * s); g.lineTo(x, y - 32 * s); g.lineTo(x + 13 * s, y - 16 * s); });
      const f = hits.foghorn, age = f ? time - f.at : 9; if (age < 4 && level("foghorn") > .02) for (let i = 0; i < 3; i++) { const p = age / 4 - i * .14; if (p > 0) { g.globalAlpha = (1 - p) * .8; line(C.foam, 4 * s, () => g.arc(x, y - 8 * s, (24 + p * 190) * s, Math.PI * .82, Math.PI * 1.18)); g.globalAlpha = 1; } }
    }
    { const [x, y] = place("cave"); shape("#0c2b33", () => { g.moveTo(x - 58 * s, y + 38 * s); g.quadraticCurveTo(x - 46 * s, y - 34 * s, x, y - 36 * s); g.quadraticCurveTo(x + 50 * s, y - 32 * s, x + 58 * s, y + 38 * s); }); shape(C.dark, () => { g.moveTo(x - 32 * s, y + 38 * s); g.quadraticCurveTo(x - 24 * s, y - 12 * s, x, y - 14 * s); g.quadraticCurveTo(x + 26 * s, y - 12 * s, x + 32 * s, y + 38 * s); }); const l = level("cave"), p = (time * .7) % 1; if (l > .02) { g.globalAlpha = l; if (p < .55) circle(x, y + (-10 + (p / .55) ** 2 * 40) * s, 3 * s, "#7fc0b8"); else line("#7fc0b8", 2 * s, () => g.ellipse(x, y + 32 * s, (p - .55) * 50 * s, (p - .55) * 13 * s, 0, 0, TAU)); g.globalAlpha = 1; } }
    hill(C.hills[3], .825, [[.02, 5, 3.6], [.008, 23, 0]]);
    { const [x, y] = place("stream"), [px, py] = place("frogs"), path = () => { g.moveTo(x + 24 * s, y + 30 * s); g.bezierCurveTo(x - 60 * s, y + 46 * s, x + 90 * s, y + 62 * s, px - 6 * s, py - 6 * s); }; shape("#2f7a80", () => { g.moveTo(x + 20 * s, y + 28 * s); g.bezierCurveTo(x - 74 * s, y + 46 * s, x + 70 * s, y + 62 * s, px - 34 * s, py); g.lineTo(px + 26 * s, py); g.bezierCurveTo(x + 112 * s, y + 62 * s, x - 44 * s, y + 46 * s, x + 28 * s, y + 28 * s); }); g.setLineDash([16 * s, 26 * s]); g.lineDashOffset = -time * 55 * s * (level("stream") > .02 ? .4 + level("stream") : 0); g.globalAlpha = .25 + .7 * level("stream"); line(C.foam, 3 * s, path); g.setLineDash([]); g.globalAlpha = 1; }
    { const [x, y] = place("window"); house(x + 34 * s, y + 46 * s, s * 1.12); }
    { // tree, owl, leaves
      const [ox, oy] = place("owl"), k = small ? .78 : 1, x = ox + 66 * s * k, y = oy + 126 * s * k, lean = gust(0); tree(x, y, s * 1.22 * k, lean, "#245a60"); if (!small) tree(x + 128 * s, y + 24 * s, s * .8, gust(2), "#174249");
      const bx = x - 66 * s * k + lean * .4, by = y - 130 * s * k, call = hit("owl"), l = level("owl"), blink = Math.sin(time * .9) > .985 ? .1 : 1; shape(C.dark, () => g.ellipse(bx, by, 15 * s, (20 + call * 2) * s, 0, 0, TAU)); shape(C.dark, () => { g.moveTo(bx - 14 * s, by - 10 * s); g.lineTo(bx - 11 * s, by - 26 * s); g.lineTo(bx, by - 18 * s); g.lineTo(bx + 11 * s, by - 26 * s); g.lineTo(bx + 14 * s, by - 10 * s); }); for (const e of [-6, 6]) { g.fillStyle = l > .02 ? C.lamp : "#3f7f82"; g.beginPath(); g.ellipse(bx + e * s, by - 9 * s, 4.8 * s, 4.8 * s * (l > .02 ? blink : .25), 0, 0, TAU); g.fill(); if (l > .02 && blink === 1) circle(bx + e * s, by - 9 * s, 1.9 * s, C.dark); }
      const v = level("leaves"); for (const [a, b, c] of falling) { const p = (time * (.05 + b * .05) + a) % 1, lx = x + (b * 230 - 70 + Math.sin(time + a * 9) * 14 + p * blowing * 180) * s, ly = v > .02 ? y + (-170 + p * 200) * s : y + (18 + c * 14) * s; g.save(); g.translate(lx, ly); g.rotate(v > .02 ? time * (1 + c) + a * 6 : a * 6); g.globalAlpha = v > .02 ? Math.min(1, (1 - p) * 5) : .9; shape(c > .5 ? C.coral : "#e0785c", () => g.ellipse(0, 0, 6.5 * s, 3.2 * s, 0, 0, TAU)); g.restore(); g.globalAlpha = 1; }
    }
    { const [x, y] = place("frogs"), l = level("frogs"); shape("#2f7a80", () => g.ellipse(x, y, 128 * s, 25 * s, 0, 0, TAU)); for (let i = 0; i < 2; i++) { const p = (time * .35 + i * .5) % 1; g.globalAlpha = l * (1 - p); line(C.foam, 2.4 * s, () => g.ellipse(x + (i ? 52 : -46) * s, y + (i ? 4 : 0), p * 46 * s, p * 10 * s, 0, 0, TAU)); g.globalAlpha = 1; } for (const [dx, k] of [[-46, 0], [52, 2]]) { const puff = l * Math.max(0, Math.sin(time * 2.1 + k)); shape("#5fa07c", () => g.ellipse(x + dx * s, y - 4 * s, 14 * s, 8 * s, 0, 0, TAU)); circle(x + (dx + 11) * s, y - 1 * s, (3 + puff * 6) * s, "#a9d3a4"); for (const e of [4, 11]) circle(x + (dx + e) * s, y - 12 * s, 3 * s, "#5fa07c"); } }
    hill(C.hills[4], .945, [[.012, 4, 1]]);
    { const l = level("crickets"), many = .3 + .7 * (amount.crickets ?? .5); for (const [i, [a, b, c]] of blades.entries()) { const x = a * W, y = H * (.965 + b * .02), h = (24 + c * 40) * s, bend = (c - .5) * 14 * s + gust(a * 8) * .5; line(C.hills[4], 3.4 * s, () => { g.moveTo(x, y); g.quadraticCurveTo(x, y - h * .6, x + bend, y - h); }); if (l > .02 && i % 9 === 0 && b < many && Math.sin(time * 2.3 + i) > .2) { const w = Math.sin(time * 60) * 2 * s; g.globalAlpha = l; line(C.lamp, 2.2 * s, () => { for (const r of [7, 13]) { g.moveTo(x + bend + (r + w) * s, y - h - 4 * s); g.arc(x + bend, y - h - 4 * s, (r + w / s * .4) * s, 0, -.9, true); } }); g.globalAlpha = 1; } } }
    { // cloud, lightning, rain
      const [cx, cy] = place("thunder"), l = Math.max(level("rain"), level("thunder"), level("window")), heavy = level("rain") * (.35 + .65 * (amount.rain ?? .5)); if (heavy > .01) { const slant = 10 + blowing * 90; g.globalAlpha = .75; line("#b7dcd5", 2 * s, () => { for (const [a, b, v] of drops.slice(0, Math.ceil(drops.length * heavy))) { const y = ((b + time * v * 1.25) % 1.1 - .05) * H, x = ((a * 1.3 - .1) * W + slant * y / H * 2) % (W * 1.1); if (y > cy) { g.moveTo(x, y); g.lineTo(x + slant * .16 * s, y + (13 + 9 * v) * s); } } }); g.globalAlpha = 1; }
      const tone = l > .05 ? "#1c4a51" : "#3b7a80"; for (const [dx, dy, r] of [[-86, 12, 30], [-46, -8, 42], [6, -20, 52], [58, -4, 42], [98, 14, 28]]) circle(cx + dx * s, cy + dy * s, r * s * (1 + .12 * l), tone); g.fillStyle = tone; g.beginPath(); g.roundRect(cx - 114 * s, cy + 6 * s, 240 * s, 38 * s, 19 * s); g.fill();
      if (flash > .04 && !calm.matches) { const b = hits.thunder.shape; g.globalAlpha = Math.min(1, flash * 1.6); line(C.lamp, 6 * s, () => { let x = cx + 6 * s, y = cy + 42 * s; g.moveTo(x, y); for (const [dx, dy] of b) { x += dx * s; y += dy * s; g.lineTo(x, y); } }); g.globalAlpha = flash * .22; box(0, 0, W, H, C.foam); g.globalAlpha = 1; }
    }
  }

  function step(t) {
    frame = 0; const dt = Math.min(.05, (t - before) / 1000 || 0); before = t; if (!calm.matches) time += dt;
    let moving = false; for (const n of Object.keys(PLACES)) { const goal = want[n] ?? 0, v = now[n] ?? 0; now[n] = calm.matches ? goal : Math.abs(goal - v) < .004 ? goal : v + (goal - v) * (1 - Math.exp(-3.5 * dt)); if (now[n] > 0 || goal > 0) moving = true; }
    trainAt += dt * (.045 + .13 * (amount.train ?? .5)) * (level("train") > .02 ? 1 : 0); if (trainAt > 1.25) trainAt = -.2;
    draw(); if (moving && !calm.matches) wake();
  }
  const wake = () => { if (!frame && visible && !document.hidden) frame = requestAnimationFrame(step); };
  new ResizeObserver(() => { const d = Math.min(2, devicePixelRatio || 1); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * d; canvas.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); wake(); }).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }).observe(canvas); document.addEventListener("visibilitychange", wake); calm.addEventListener("change", wake);

  const nearest = (e) => { const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let best = null, distance = Math.max(34, H * .075); for (const n of Object.keys(PLACES)) { const [px, py] = place(n), d = Math.hypot(px - x, py - y); if (d < distance) { distance = d; best = n; } } return best; };
  canvas.addEventListener("pointermove", (e) => { const n = e.pointerType === "mouse" ? nearest(e) : null; canvas.style.cursor = n ? "pointer" : ""; onPoint(n, n && place(n)); });
  canvas.addEventListener("pointerleave", () => onPoint(null)); canvas.addEventListener("click", (e) => { const n = nearest(e); if (n) onToggle(n); });
  return {
    show(state) { for (const n of Object.keys(PLACES)) { want[n] = state[n]?.level ?? 0; if (state[n]) amount[n] = state[n].amount; } wake(); },
    hit(name, strength) { hits[name] = { at: time, strength, decay: { thunder: 3.2, bell: .5, train: 9, sea: .7 }[name] ?? 1, count: (hits[name]?.count ?? 0) + 1, shape: Array.from({ length: 5 }, (_, i) => [(i % 2 ? 1 : -1) * (12 + Math.random() * 26), 26 + Math.random() * 22]) }; wake(); },
    place, get frames() { return frame; },
  };
}
