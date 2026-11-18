// Screen-space overlays for BLACK BART (lead): the poem signature card, the F.O.X.7 laundry-mark callout (a
// magnified "zoom bubble" with a hand-drawn arrow), and the LAUNDRIES CHECKED counter. Deterministic per frame.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { signCard, markCard, laundryCount, BEATS } from "./props";

const pop = (age: number) => { const k = Math.min(1, age / 6); return { k, s: 0.6 + 0.4 * (1 - (1 - k) ** 3) + (age >= 6 && age < 10 ? 0.03 : 0) }; };
const INK = "#2a1a10";
const HAND = "'Segoe Print', 'Comic Sans MS', cursive";

export const Overlays: React.FC = () => {
  const f = useCurrentFrame();
  const [sa, sb] = signCard(), [ma, mb] = markCard(), n = laundryCount(f);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {f >= sa && f < sb ? (() => { const { k, s } = pop(f - sa); return (
        <div style={{ position: "absolute", left: "50%", top: 330, width: 760, transform: `translateX(-50%) rotate(-3deg) scale(${s})`, opacity: k,
          background: "linear-gradient(#f6ecd2, #e9d9b0)", border: `5px solid ${INK}`, borderRadius: 10, padding: "34px 40px",
          boxShadow: "0 14px 30px rgba(0,0,0,0.45)", fontFamily: HAND, color: INK, textAlign: "center" }}>
          <div style={{ fontSize: 46, lineHeight: 1.3, opacity: 0.8 }}>~ a poem for the Wells Fargo men ~</div>
          <div style={{ fontSize: 92, fontWeight: 700, marginTop: 18 }}>Black Bart,</div>
          <div style={{ fontSize: 64, fontWeight: 700 }}>the PO8</div>
        </div>); })() : null}
      {f >= ma && f < mb ? (() => { const { k, s } = pop(f - ma); return (
        <div style={{ position: "absolute", left: "50%", top: 300, transform: `translateX(-50%) scale(${s})`, opacity: k, textAlign: "center" }}>
          <div style={{ width: 560, height: 560, borderRadius: "50%", border: "18px solid #b8862e", background: "radial-gradient(#fbf8f0, #ece4d2)",
            boxShadow: "0 0 0 6px #5a3a14, 0 18px 40px rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ fontFamily: HAND, fontSize: 150, fontWeight: 700, color: "#1c2a6a", letterSpacing: 6, transform: "rotate(-6deg)" }}>F.O.X.7</div>
          </div>
          <div style={{ fontFamily: HAND, fontSize: 64, color: "#fff", marginTop: 18, WebkitTextStroke: "3px #000", fontWeight: 700 }}>laundry mark</div>
        </div>); })() : null}
      {f >= BEATS.cuffs - 8 && f < BEATS.gunOpen - 37 ? (() => {
        // handcuffs drop in and SNAP shut on the cuffs beat (-8..0 f: falling open; 0: click; then a little settle)
        const a = f - BEATS.cuffs, fall = Math.min(1, (a + 8) / 8), shut = a >= 0 ? 1 : 0;
        const y = -260 * (1 - fall) ** 2 + (a >= 0 && a < 8 ? 14 * Math.sin((a / 8) * Math.PI) : 0);
        const open = shut ? 0 : 38, s = a >= 0 && a < 5 ? 1.12 - 0.024 * a : 1, op = Math.min(1, (a + 8) / 3);
        const cuff = (cx: number, rot: number) => (
          <g transform={`translate(${cx} 120) rotate(${rot})`}>
            <circle r="62" fill="none" stroke="#2a2e36" strokeWidth="30" />
            <circle r="62" fill="none" stroke="#b8c0cc" strokeWidth="18" />
            <circle r="62" fill="none" stroke="#eef2f8" strokeWidth="5" strokeDasharray="40 300" strokeDashoffset="-30" />
            <rect x="-24" y="-96" width="48" height="40" rx="10" fill="#8a929e" stroke="#2a2e36" strokeWidth="7" />
          </g>);
        return (
          <div style={{ position: "absolute", left: "42%", top: 1180, transform: `translate(-50%, ${y}px) scale(${s})`, opacity: op }}>
            <svg width="520" height="260" viewBox="0 0 520 260">
              {[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={200 + i * 30} cy={120 + (i % 2 ? 6 : -6)} rx="18" ry="11" fill="none" stroke="#2a2e36" strokeWidth="11" />)}
              {[0, 1, 2, 3, 4].map((i) => <ellipse key={"h" + i} cx={200 + i * 30} cy={120 + (i % 2 ? 6 : -6)} rx="18" ry="11" fill="none" stroke="#c8d0da" strokeWidth="5" />)}
              {cuff(110, -open)}{cuff(410, open)}
            </svg>
            {a >= 0 && a < 26 ? <div style={{ position: "absolute", left: "50%", top: -70, transform: `translateX(-50%) rotate(-6deg) scale(${pop(a).s})`, opacity: pop(a).k * Math.min(1, (26 - a) / 6),
              fontFamily: "'Arial Black', Arial, sans-serif", fontSize: 96, color: "#ffe14a", WebkitTextStroke: "5px #1a1208", letterSpacing: 4 }}>CLICK!</div> : null}
          </div>);
      })() : null}
      {n > 0 ? (
        <div style={{ position: "absolute", left: "50%", top: 250, transform: "translateX(-50%)", padding: "16px 34px", borderRadius: 18,
          background: "rgba(30,20,12,0.82)", border: "5px solid #e8c070", textAlign: "center", fontFamily: "'Arial Black', Arial, sans-serif", color: "#fff" }}>
          <div style={{ fontSize: 38, letterSpacing: 3, color: "#e8c070" }}>LAUNDRIES CHECKED</div>
          <div style={{ fontSize: 120, lineHeight: 1 }}>{n}</div>
        </div>) : null}
    </AbsoluteFill>
  );
};
