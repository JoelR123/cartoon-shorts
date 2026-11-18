// Narration timing: everything visual is keyed to words in public/cobra_words.json ([{t, w, line}]).
// Beats are found by PHRASE (P("doubles the farms")), so any new take of the same script re-times the whole film.
// Nothing may hard-code seconds.
import WORDS_JSON from "../../../public/cobra_words.json";
import type { Word } from "./contract";

export const FPS = 30;
export const WORDS = WORDS_JSON as Word[];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, "").replace(/^'+|'+$/g, "");
const NW = WORDS.map((w) => norm(w.w));

/** frame at which word i starts (clamped) */
export const wordFrame = (i: number) => Math.round(WORDS[Math.max(0, Math.min(WORDS.length - 1, i))].t * FPS);
/** frame at which word i ends (= next word's start, or +0.4 s for the last) */
export const wordEnd = (i: number) => (i + 1 < WORDS.length ? wordFrame(i + 1) : wordFrame(i) + 12);

/** index of the first word of `phrase` (searching from word `from`); throws if missing so a script/voice mismatch is loud */
export const P = (phrase: string, from = 0): number => {
  const q = phrase.split(/\s+/).map(norm).filter(Boolean);
  for (let i = from; i <= NW.length - q.length; i++) if (q.every((x, k) => NW[i + k] === x)) return i;
  throw new Error(`timing: phrase not found: "${phrase}"`);
};

/** film length: last word end + 0.5 s (hard stop on the final payoff; the music runs to the last frame) */
export const TOTAL = Math.round((WORDS[WORDS.length - 1].t + 0.55) * FPS);
