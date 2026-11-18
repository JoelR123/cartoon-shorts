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

// ---------------- confetti ("The crowds go wild") and sparkles ("Clever Hans effect") ----------------
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const CONF_A = W(P("The crowds go wild")) - 2, CONF_Z = CONF_A + 54;
const COLS = ["#ff5a4f", "#ffd23f", "#3fb6ff", "#66d17a", "#ff8fd1", "#ffffff"];
const Confetti: React.FC<{ f: number }> = ({ f }) => {
  const t = (f - CONF_A) / 30;
  const fade = clamp01((CONF_Z - f) / 10);
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        {Array.from({ length: 90 }, (_, i) => {
          const x0 = hash(i) * 1080, v = 520 + hash(i + 7) * 520, sway = 60 * Math.sin(t * (2 + 3 * hash(i + 3)) + i);
          const y = -80 - hash(i + 11) * 700 + v * t, x = x0 + sway, r = (t * (300 + 400 * hash(i + 5)) + i * 37) % 360;
          const w = 18 + 14 * hash(i + 2), h = 10 + 8 * hash(i + 9), sq = Math.abs(Math.cos((t * 6 + i) % 6.28));
          return <rect key={i} x={-w / 2} y={-h / 2} width={w} height={h * sq + 2} fill={COLS[i % COLS.length]} transform={`translate(${x} ${y}) rotate(${r})`} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};
const SPARK_A = W(P("Clever Hans effect")) - 2, SPARK_Z = SPARK_A + 40;
const Sparkles: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      {Array.from({ length: 9 }, (_, i) => {
        const d = f - SPARK_A - i * 3, k = clamp01(d / 10) * clamp01((22 - d) / 8);
        if (k <= 0) return null;
        const x = 160 + hash(i + 40) * 760, y = 560 + hash(i + 50) * 520, s = (22 + 30 * hash(i + 60)) * k;
        return <path key={i} d={`M ${x} ${y - s} Q ${x} ${y} ${x + s} ${y} Q ${x} ${y} ${x} ${y + s} Q ${x} ${y} ${x - s} ${y} Q ${x} ${y} ${x} ${y - s} Z`} fill="#fff7d6" opacity={0.95} style={{ filter: "drop-shadow(0 0 8px #ffd96a)" }} />;
      })}
    </svg>
  </AbsoluteFill>
);

export const Overlays: React.FC = () => {
  const f = useCurrentFrame();
  const fx = (
    <>
      {f >= CONF_A && f < CONF_Z ? <Confetti f={f} /> : null}
      {f >= SPARK_A && f < SPARK_Z ? <Sparkles f={f} /> : null}
    </>
  );
  const n = tapCountAt(f);
  const face = f >= FACE_A && f < FACE_Z;
  const k = (s: number) => clamp01((f - FACE_A - s) / 7);
  return (
    <AbsoluteFill>
      {fx}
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
