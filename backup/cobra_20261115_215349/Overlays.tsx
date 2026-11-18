// Screen-space 2D overlays (lead): the hand-drawn chalk "math" that appears around the hustler's head on
// "does the math" (the reference uses a chalk annotation like this once per video). Deterministic per frame.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { P, wordFrame as W } from "./timing";

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const A = W(P("does the math")), Z = W(P("Why hunt")) + 4; // on screen from "does the math" to just after "Why hunt"

/** one chalk line: strokes on over `dur` frames from `start` (frames after A) */
const Chalk: React.FC<{ d: string; start: number; dur?: number; f: number; w?: number }> = ({ d, start, dur = 8, f, w = 9 }) => {
  const k = clamp01((f - A - start) / dur);
  if (k <= 0) return null;
  return <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} fill="none" stroke="#f6f2e6" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={0.92} />;
};
const Txt: React.FC<{ x: number; y: number; s: string; start: number; f: number; size?: number; rot?: number }> = ({ x, y, s, start, f, size = 64, rot = 0 }) => {
  const k = clamp01((f - A - start) / 5);
  if (k <= 0) return null;
  return <text x={x} y={y} fontSize={size} fill="#f6f2e6" opacity={0.92 * k} transform={`rotate(${rot} ${x} ${y}) translate(0 ${(1 - k) * 10})`}
    style={{ fontFamily: "'Comic Sans MS', 'Chalkboard SE', 'Segoe Print', cursive", fontWeight: 700, letterSpacing: 1 }}>{s}</text>;
};

export const Overlays: React.FC = () => {
  const f = useCurrentFrame();
  if (f < A || f >= Z) return null;
  const out = clamp01((Z - f) / 4);
  return (
    <AbsoluteFill style={{ opacity: out, filter: "drop-shadow(0 0 2px rgba(0,0,0,0.35))" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <Txt x={90} y={430} s="1 cobra" start={0} f={f} rot={-6} />
        <Chalk d="M 330 410 L 420 410 M 395 390 L 420 410 L 395 430" start={3} f={f} />
        <Txt x={440} y={430} s="1 coin" start={5} f={f} rot={-4} />
        <Txt x={660} y={560} s="2 cobras" start={10} f={f} rot={5} size={56} />
        <Chalk d="M 760 580 L 760 660 M 740 640 L 760 660 L 780 640" start={13} f={f} />
        <Txt x={660} y={730} s="200 cobras" start={15} f={f} rot={4} size={56} />
        <Chalk d="M 760 750 L 760 830 M 740 810 L 760 830 L 780 810" start={18} f={f} />
        <Txt x={690} y={905} s="$$$$" start={20} f={f} rot={-3} size={78} />
        <Chalk d="M 640 875 C 600 840, 660 800, 720 830 C 800 870, 880 860, 900 900 C 920 950, 820 970, 760 950" start={22} dur={10} f={f} w={7} />
        <Chalk d="M 150 470 C 200 520, 160 560, 220 600" start={24} f={f} w={7} />
        <Txt x={120} y={660} s="?!" start={27} f={f} size={90} rot={-10} />
      </svg>
    </AbsoluteFill>
  );
};
