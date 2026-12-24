import rain from "./sounds/rain.js";
import window from "./sounds/window.js";
import thunder from "./sounds/thunder.js";
import wind from "./sounds/wind.js";
import leaves from "./sounds/leaves.js";
import stream from "./sounds/stream.js";
import sea from "./sounds/sea.js";
import cave from "./sounds/cave.js";
import fire from "./sounds/fire.js";
import crickets from "./sounds/crickets.js";
import frogs from "./sounds/frogs.js";
import birds from "./sounds/birds.js";
import owl from "./sounds/owl.js";
import cat from "./sounds/cat.js";
import train from "./sounds/train.js";
import clock from "./sounds/clock.js";
import bell from "./sounds/bell.js";
import foghorn from "./sounds/foghorn.js";
import fan from "./sounds/fan.js";

import { createMixWith, defineSound } from "./mix.js";
import { toWav } from "./wav.js";

/** Everything that comes with the library. */
export const sounds = [rain, window, thunder, wind, leaves, stream, sea, cave, fire, crickets, frogs, birds, owl, cat, train, clock, bell, foghorn, fan];

export const createMix = (options = {}) => createMixWith(sounds, options);
export { defineSound, toWav };
