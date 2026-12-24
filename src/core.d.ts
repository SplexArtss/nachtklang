import type { Mix, MixOptions } from "./index.js";
export { defineSound, toWav } from "./index.js";
export type * from "./index.js";
/** Creates a mix that only knows the sounds you pass in. */
export function createMix(options?: MixOptions): Mix;
