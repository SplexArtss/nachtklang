import { createMix, defineSound, toWav } from "../src/index.js";
import { createScene } from "./scene.js";

const $ = (q) => document.querySelector(q), round = (x) => Math.round(x * 100) / 100;
const PRESETS = {
  "Cabin in the rain": { rain: [.5, .5], window: [.45, .4], fire: [.65, .5], clock: [.3, 0] },
  "Storm at the coast": { wind: [.7, .8], sea: [.75, .9], thunder: [.7, .5], rain: [.4, .8], foghorn: [.35, .3] },
  "Sleeping car": { train: [.75, .5], window: [.35, .5], thunder: [.25, .1] },
  "Summer pond": { crickets: [.7, .7], frogs: [.45, .4], stream: [.3, .2], owl: [.4, .4], leaves: [.25, .3] },
  "Cat on the sill": { cat: [.7, .5], fire: [.4, .3], bell: [.3, .2], wind: [.25, .3] },
  "Before sunrise": { birds: [.55, .6], stream: [.35, .4], leaves: [.4, .3], bell: [.3, .3] },
};
const mix = createMix(), names = Object.fromEntries(mix.sounds.map((s) => [s.name, s])), rows = {};
const scene = createScene($("#scene"), { onToggle: toggle, onPoint(name, at) { const tip = $("#tip"); tip.hidden = !name; if (!name) return; tip.textContent = names[name].title; tip.style.left = `${Math.min(innerWidth - 80, Math.max(80, at[0]))}px`; tip.style.top = `${at[1] - 34}px`; } });
mix.on("*", ({ sound, strength }) => scene.hit(sound, strength));

// ---- the list -----------------------------------------------------------------
for (const { name, title, about, amount } of mix.sounds) {
  const li = document.createElement("li");
  li.innerHTML = `<div class="top"><button type="button" aria-pressed="false" title="${about}">${title}</button><input type="range" min="0" max="1" step="0.01" value="0" aria-label="${title}: level"></div><div class="more" hidden><span>${amount[0]}</span><input type="range" min="0" max="1" step="0.01" value="0.5" aria-label="${title}: from ${amount[0]} to ${amount[1]}"><span>${amount[1]}</span></div>`;
  const [level, much] = li.querySelectorAll("input"); rows[name] = { li, button: li.querySelector("button"), level, much, more: li.querySelector(".more"), last: .5 };
  li.querySelector("button").onclick = () => toggle(name);
  level.oninput = () => { mix.set(name, +level.value, { fade: .15 }); if (+level.value) { rows[name].last = +level.value; play(); } show(); };
  much.oninput = () => { mix.set(name, mix.state()[name]?.level ?? 0, { amount: +much.value }); show(); };
  $("#list").append(li);
}
for (const [title, sounds] of Object.entries(PRESETS)) {
  const b = document.createElement("button"); b.type = "button"; b.textContent = title;
  b.onclick = () => { mix.load(Object.fromEntries(Object.entries(sounds).map(([n, [level, amount]]) => [n, { level, amount }]))); play(); show(); }; $("#presets").append(b);
}

function toggle(name) { const on = mix.state()[name]; if (on) { rows[name].last = on.level; mix.set(name, 0); } else { mix.set(name, rows[name].last, { amount: +rows[name].much.value }); play(); } show(); }
async function play() { if (mix.running) return; own?.stop(); try { await mix.start(); } catch (e) { $("#said").textContent = `This browser cannot play sound: ${e.message}`; } show(); }

function show() {
  const state = mix.state(), empty = !Object.keys(state).length;
  for (const [n, r] of Object.entries(rows)) { const s = state[n]; r.li.classList.toggle("on", !!s); r.button.setAttribute("aria-pressed", !!s); r.more.hidden = !s; if (document.activeElement !== r.level) r.level.value = s?.level ?? 0; if (s && document.activeElement !== r.much) r.much.value = s.amount; }
  scene.show(mix.running ? state : {}); $("#play").textContent = mix.running ? "Stop" : "Play the night"; $("#save").disabled = empty;
  const body = Object.entries(state).map(([n, s]) => `  ${n}: ${s.amount === .5 ? round(s.level) : `{ level: ${round(s.level)}, amount: ${round(s.amount)} }`},`).join("\n");
  $("#code").textContent = `import { createMix } from "nachtklang";\n\nconst night = createMix().set({\n${body || "  // pick a sound above"}\n});\n\nbutton.onclick = () =>\n  night.running ? night.stop() : night.start();${state.thunder ? "\n\n// lightning exactly when it thunders\nnight.on(\"thunder\", ({ strength }) => flash(strength));" : ""}`;
}

$("#play").onclick = async () => { if (mix.running) { const over = mix.stop(); show(); await over; } else { if (!Object.keys(mix.state()).length) $("#presets button").click(); await play(); } };
$("#volume").oninput = (e) => { mix.volume = +e.target.value; };

// ---- link and file ----------------------------------------------------------------
const pack = () => Object.entries(mix.state()).map(([n, s]) => `${n}=${Math.round(s.level * 100)},${Math.round(s.amount * 100)}`).join("&");
function unpack() { const state = {}; for (const [n, v] of new URLSearchParams(location.hash.slice(1))) { const [level, amount = 50] = v.split(",").map(Number); if (Object.hasOwn(names, n) && level > 0 && level <= 100 && amount >= 0 && amount <= 100) state[n] = { level: level / 100, amount: amount / 100 }; } return state; }
$("#share").onclick = async () => { history.replaceState(null, "", `#${pack()}`); try { await navigator.clipboard.writeText(location.href); $("#said").textContent = "Link copied."; } catch { $("#said").textContent = "The link is in the address bar now."; } };
$("#save").onclick = async (e) => {
  e.target.disabled = true; $("#said").textContent = "Calculating 60 seconds …";
  try { const file = toWav(await mix.render(60)), a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = "nachtklang.wav"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); $("#said").textContent = `Saved nachtklang.wav (${(file.size / 1e6).toFixed(1)} MB).`; } catch (error) { $("#said").textContent = `That did not work: ${error.message}`; }
  e.target.disabled = false;
};
addEventListener("hashchange", () => { mix.load(unpack()); show(); });

// ---- your own sound -------------------------------------------------------------------
$("#editor").value = `({
  name: "harbour",
  build(kit) {
    // keeps going: water against the pier
    const water = kit.loop("pink", { type: "lowpass", freq: 500, gain: 0.3 });
    kit.sway(kit.drift(6), water.sway, 0.6);

    return {
      events: [{
        every: () => [1.5, 4],          // seconds between two creaks
        play(t) {
          const f = kit.random(180, 260);
          kit.tone(t, { path: [[0, f], [0.4, f * 1.3], [0.9, f * 0.9]],
                        length: 0.9, gain: 0.05, wave: "sawtooth", attack: 0.2 });
        },
      }],
    };
  },
})`;
let own = null;
$("#try").onclick = async () => {
  await own?.dispose(); own = null;
  try { const sound = defineSound((0, eval)($("#editor").value)), next = createMix({ sounds: [sound] }).set(sound.name, .8); if (mix.running) { mix.stop(); } own = next; await own.start({ fade: .3 }); $("#result").textContent = `Playing "${sound.name}".`; }
  catch (e) { await own?.dispose(); own = null; $("#result").textContent = `Not yet: ${e.message}`; } show();
};
$("#hush").onclick = async () => { await own?.stop({ fade: .3 }); $("#result").textContent = ""; };

const linked = unpack(); mix.load(Object.keys(linked).length ? linked : Object.fromEntries(Object.entries(PRESETS["Cabin in the rain"]).map(([n, [level, amount]]) => [n, { level, amount }]))); show();
Object.assign(window, { nachtklang: { mix, scene } });
