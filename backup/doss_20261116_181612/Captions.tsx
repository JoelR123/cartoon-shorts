// Word-group captions from words.json: mostly one word at a time; short function words join the following word
// (max 3 words per group, never across a sentence/comma break). A group shows from its first word's start frame to the
// next group's start (the last one to the end). White bold rounded sans, lowercase as spoken, thin black stroke +
// soft drop shadow, centred at 70 % of the frame height. No highlight colours, no animation.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { WORDS, wordFrame, TOTAL } from "./timing";

const FUNC = new Set([
  "a", "an", "the", "to", "of", "in", "on", "at", "by", "for", "from", "into", "off", "with", "as", "is", "was", "has",
  "been", "and", "but", "so", "if", "he", "he's", "his", "her", "him", "it", "it's", "its", "our", "you", "they", "who", "that",
]);
const clean = (w: string) => w.toLowerCase().replace(/[.,:;!"]+/g, "").replace(/…/g, "");
const breaks = (w: string) => /[.,:;!?…]$/.test(w);

export type CapGroup = { text: string; a: number; b: number };
export const CAPTIONS: CapGroup[] = (() => {
  const out: { text: string; i: number }[] = [];
  for (let i = 0; i < WORDS.length; ) {
    const words = [WORDS[i].w];
    let j = i;
    while (words.length < 3 && j + 1 < WORDS.length && FUNC.has(clean(WORDS[j].w)) && !breaks(WORDS[j].w)) { j++; words.push(WORDS[j].w); }
    out.push({ text: words.map(clean).join(" "), i });
    i = j + 1;
  }
  return out.map((g, k) => ({ text: g.text, a: wordFrame(g.i), b: k + 1 < out.length ? wordFrame(out[k + 1].i) : TOTAL }));
})();

const FONT = '"Arial Rounded MT Bold", "Arial Black", "Segoe UI Black", sans-serif';
const base: React.CSSProperties = {
  position: "absolute", left: 60, right: 60, top: 0.7 * 1920, transform: "translateY(-50%)", textAlign: "center",
  fontFamily: FONT, fontSize: 86, lineHeight: 1.05, color: "#ffffff", letterSpacing: 1,
};

export const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const g = CAPTIONS.find((c) => f >= c.a && f < c.b);
  if (!g) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* stroke layer (12 px stroke, half hidden under the fill = ~6 px visible) with the soft drop shadow */}
      <div style={{ ...base, color: "#000", WebkitTextStroke: "12px #000", filter: "drop-shadow(0 6px 8px rgba(0,0,0,0.45))" }}>{g.text}</div>
      <div style={base}>{g.text}</div>
    </AbsoluteFill>
  );
};
