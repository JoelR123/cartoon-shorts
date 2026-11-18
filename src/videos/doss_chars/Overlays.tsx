// Screen-space overlays for THE MEDIC WHO REFUSED A GUN (lead): the rescue counter ("MEN SAVED: n") that climbs during
// the climax and lands on 75. Deterministic per frame.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { rescuedAt } from "./props";

export const Overlays: React.FC = () => {
  const f = useCurrentFrame();
  const n = rescuedAt(f);
  if (!n) return null;
  const prev = rescuedAt(f - 1);
  const pop = n !== prev ? 1.14 : 1; // tick pop on every change
  const final = n === 75;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: "50%", top: 250, transform: `translateX(-50%) scale(${final ? 1.12 : pop})`,
        padding: "12px 30px 14px", borderRadius: 22, background: final ? "rgba(255,236,190,0.96)" : "rgba(250,246,236,0.93)",
        border: "7px solid #2f2a24", boxShadow: "0 7px 0 rgba(30,25,20,0.55)", textAlign: "center",
        fontFamily: "'Arial Rounded MT Bold', 'Arial Black', Arial, sans-serif", fontWeight: 900, color: "#2f2a24", lineHeight: 1 }}>
        <div style={{ fontSize: 34, letterSpacing: 3 }}>MEN SAVED</div>
        <div style={{ fontSize: 104 }}>{n}</div>
      </div>
    </AbsoluteFill>
  );
};
