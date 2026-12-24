export type SoundName =
  | "rain" | "window" | "thunder" | "wind" | "leaves" | "stream" | "sea" | "cave" | "fire" | "crickets"
  | "frogs" | "birds" | "owl" | "cat" | "train" | "clock" | "bell" | "foghorn" | "fan" | (string & {});

export interface SoundState {
  /** How loud, 0 to 1. */
  level: number;
  /** How much is going on, 0 to 1: from drizzle to downpour. Default 0.5. */
  amount?: number;
}
export type MixState = Partial<Record<SoundName, SoundState | number>>;

export interface SoundEvent {
  sound: string;
  /** Time in the clock of the AudioContext. */
  time: number;
  /** 0 to 1. */
  strength: number;
}

export interface MixOptions {
  /** Sounds this mix may play. */
  sounds?: Sound[];
  /** The same number gives the same night again. */
  seed?: number;
  /** 0 to 1, default 0.8. */
  volume?: number;
  /** Use your own AudioContext. It is then never suspended or closed for you. */
  context?: AudioContext;
  /** Where the sound goes. Default: the speakers. Must belong to your own context. */
  destination?: AudioNode;
}

export interface Mix {
  readonly sounds: { name: string; title: string; about?: string; amount?: [string, string] }[];
  readonly running: boolean;
  readonly context: AudioContext | null;
  volume: number;
  add(sound: Sound): Mix;
  set(name: SoundName, level: number, options?: { amount?: number; fade?: number }): Mix;
  set(state: MixState, options?: { fade?: number }): Mix;
  /** What is playing now. Pass it to load() to get it back. */
  state(): Record<string, Required<SoundState>>;
  load(state: MixState, options?: { fade?: number }): Mix;
  /** Call this from a click or key press. Browsers block sound otherwise. */
  start(options?: { fade?: number }): Promise<Mix>;
  stop(options?: { fade?: number }): Promise<Mix>;
  /** Calls back in the moment something is heard. "*" listens to everything. Returns a function that ends it. */
  on(name: SoundName | "*", call: (event: SoundEvent) => void): () => void;
  /** Computes the mix faster than real time. */
  render(seconds: number, options?: { sampleRate?: number }): Promise<AudioBuffer>;
  dispose(): Promise<void>;
}

export type Noise = "white" | "pink" | "brown";
export interface Loop { gain: AudioParam; sway: AudioParam; freq?: AudioParam; rate: AudioParam; node: GainNode }

/** The toolbox a sound is built from. */
export interface Kit {
  readonly ctx: BaseAudioContext;
  readonly out: AudioNode;
  readonly rate: number;
  random(a: number, b: number): number;
  chance(p: number): boolean;
  pick<T>(list: readonly T[]): T;
  mix(a: number, b: number, x: number): number;
  gain(value?: number, to?: AudioNode | AudioParam): GainNode;
  filter(type: BiquadFilterType, freq: number, q?: number, to?: AudioNode | AudioParam): BiquadFilterNode;
  pan(value: number, to?: AudioNode): StereoPannerNode;
  space(options?: { seconds?: number; dark?: number; wet?: number; delay?: number; to?: AudioNode }): GainNode;
  loop(source: Noise | AudioBuffer, options?: { type?: BiquadFilterType; freq?: number; q?: number; gain?: number; pan?: number; rate?: number; to?: AudioNode }): Loop;
  drift(period?: number, parts?: number): OscillatorNode;
  sway(drift: AudioNode, param: AudioParam, depth: number): void;
  hum(freq: number, options?: { wave?: OscillatorType; gain?: number; to?: AudioNode | AudioParam }): { freq: AudioParam; gain: AudioParam };
  texture(seconds: number, paint: (add: (channel: 0 | 1, index: number, value: number) => void, length: number) => void): AudioBuffer;
  burst(time: number, options?: { length?: number; colour?: Noise; type?: BiquadFilterType; freq?: number; end?: number; q?: number; gain?: number; pan?: number; attack?: number; hold?: number; to?: AudioNode }): void;
  tone(time: number, options?: { length?: number; path?: [seconds: number, hertz: number][]; gain?: number; pan?: number; wave?: OscillatorType; attack?: number; ring?: boolean; pulse?: { count: number; gap: number; floor?: number } | null; to?: AudioNode }): void;
  glide(param: AudioParam, value: number, seconds?: number): void;
  emit(time: number, strength?: number): void;
}

export interface Sound {
  /** Lowercase letters, digits and dashes. */
  name: string;
  title?: string;
  about?: string;
  /** What the two ends of the amount slider mean. */
  amount?: [low: string, high: string];
  /** Loudness correction in dB. */
  trim?: number;
  /** How many seconds the tests listen. Use more for rare sounds. */
  seconds?: number;
  build(kit: Kit): {
    amount?(amount: number): void;
    events?: {
      /** Shortest and longest pause until the next one, in seconds. */
      every(amount: number): [min: number, max: number];
      /** Seconds until the first one. */
      first?(amount: number): number;
      play(time: number, amount: number): void;
    }[];
  } | void;
}

/** Everything that comes with the library. */
export const sounds: Sound[];
export function createMix(options?: MixOptions): Mix;
/** Checks a sound and hands it back. */
export function defineSound(sound: Sound): Sound;
/** Packs an AudioBuffer into a 16 bit WAV file. */
export function toWav(buffer: AudioBuffer): Blob;
