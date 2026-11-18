// Screen-space overlays for THE KANDAHAR GIANT (lead): the truth beat. "NO PHOTOS / NO RECORDS / NO BODY" stamp in
// one by one (red rubber-stamp style, pop + settle). Deterministic per frame.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { stampAt } from "./props";

const LINES = ["NO PHOTOS", "NO RECORDS", "NO BODY"];

export const Overlays: React.FC = () => {
  const f = useCurrentFrame();
  const ages = stampAt(f);
  if (!ages.length) return null;
  return (
    <AbsoluteFill>
      {ages.map((age, i) => {
        const k = Math.min(1, age / 5), s = 1.6 - 0.6 * k + (age >= 5 && age < 8 ? 0.04 : 0);
        return (
          <div key={i} style={{ position: "absolute", left: "50%", top: 300 + i * 150, transform: `translateX(-50%) rotate(${[-6, 4, -3][i]}deg) scale(${s})`,
            opacity: k, padding: "8px 28px 10px", border: "8px solid #c8221c", borderRadius: 14, background: "rgba(250,244,232,0.9)",
            fontFamily: "'Arial Black', Arial, sans-serif", fontWeight: 900, fontSize: 92, letterSpacing: 4, color: "#c8221c", whiteSpace: "nowrap",
            boxShadow: "0 6px 0 rgba(30,20,15,0.5)" }}>{LINES[i]}</div>
        );
      })}
    </AbsoluteFill>
  );
};
