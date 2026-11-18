// Screen-space overlays for CLEVER HANS (lead): the hoof-tap counter badge (props.tapCountAt) and the chalk arrows that
// point at the owner's eyebrows while "He was reading faces". Deterministic per frame.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { P, wordFrame as W } from "./timing";
import { tapCountAt, TAP_FRAMES } from "./props";

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const FACE_A = W(P("He was reading faces")), FACE_Z = W(P("Every time his hoof"));

const Badge: React.FC<{ n: number; f: number }> = ({ n, f }) => {
  // pop on every tap: scale 1.18 on the tap frame, settling over 5 frames
  let since = 99;
  for (const t of TAP_FRAMES) if (t <= f) since = f - t;
  const pop = 1 + 0.18 * Math.max(0, 1 - since / 5);
  return (
    <div style={{ position: "absolute", left: "50%", top: 300, transform: `translateX(-50%) scale(${pop})`, transformOrigin: "50% 50%",
      minWidth: 210, padding: "14px 34px", borderRadius: 999, background: "rgba(255,248,232,0.94)", border: "8px solid #3b2417",
      boxShadow: "0 8px 0 rgba(59,36,23,0.55)", textAlign: "center",
      fontFamily: "'Arial Rounded MT Bold', 'Arial Black', Arial, sans-serif", fontWeight: 900, fontSize: 112, color: "#3b2417", lineHeight: 1 }}>
      {n}
    </div>
  );
};

const Chalk: React.FC<{ d: string; k: number }> = ({ d, k }) =>
  k <= 0 ? null : <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} fill="none" stroke="#f6f2e6" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />;

export const Overlays: React.FC = () => {
  const f = useCurrentFrame();
  const n = tapCountAt(f);
  const face = f >= FACE_A && f < FACE_Z;
  const k = (s: number) => clamp01((f - FACE_A - s) / 7);
  return (
    <AbsoluteFill>
      {n > 0 ? <Badge n={n} f={f} /> : null}
      {face ? (
        <AbsoluteFill style={{ opacity: clamp01((FACE_Z - f) / 4), filter: "drop-shadow(0 0 3px rgba(0,0,0,0.45))" }}>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920">
            <Chalk d="M 170 520 C 260 560, 320 610, 360 680 M 330 650 L 362 684 L 318 690" k={k(2)} />
            <Chalk d="M 910 520 C 820 560, 760 610, 720 680 M 750 650 L 718 684 L 762 690" k={k(5)} />
            <text x={540} y={470} textAnchor="middle" fontSize={84} fill="#f6f2e6" opacity={k(9)}
              style={{ fontFamily: "'Comic Sans MS', 'Segoe Print', cursive", fontWeight: 700 }}>tense... relaxed!</text>
          </svg>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
