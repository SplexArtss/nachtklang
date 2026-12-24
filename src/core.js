import { createMixWith, defineSound } from "./mix.js";
import { toWav } from "./wav.js";

/** Like createMix from "nachtklang", but only with the sounds you pass in. */
export const createMix = (options = {}) => createMixWith([], options);
export { defineSound, toWav };
