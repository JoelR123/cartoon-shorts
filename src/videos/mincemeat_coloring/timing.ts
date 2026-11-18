// Narration timing: everything visual is keyed to word indices in public/words.json (a copy of voice/words.json).
// Drop in a new voice + words.json with the same word list and every cut, punch, kick and caption follows.
// Nothing in the film may hard-code seconds: use wordFrame(i) (+ frame offsets) instead.
import WORDS_JSON from "../../../public/words.json";
import type { Word } from "./contract";

export const FPS = 30;
/** film length (SPEC: 66.0 s). Hard stop: the last rendered frame is TOTAL - 1 = 1979. */
export const TOTAL = 1980;
export const WORDS = WORDS_JSON as Word[];

/** frame at which word i starts (clamped to the word list) */
export const wordFrame = (i: number) => Math.round(WORDS[Math.max(0, Math.min(WORDS.length - 1, i))].t * FPS);

/** SPEC shot table: the word index each of the 35 shots starts on */
export const SHOT_WORDS = [
  0, 6, 8, 13, 24, 32, 39, 44, 52, 62, 75, 80, 90, 93, 99, 102, 107, 119, 128, 139,
  147, 151, 159, 167, 170, 180, 184, 191, 201, 205, 215, 224, 231, 239, 249,
];
/** shots begin this many frames before their word */
export const SHOT_LEAD = 2;
/** first frame of shot k (0-based) */
export const shotStartFrame = (k: number) => (k === 0 ? 0 : Math.max(0, wordFrame(SHOT_WORDS[k]) - SHOT_LEAD));
export const SHOT_STARTS = SHOT_WORDS.map((_, k) => shotStartFrame(k));
