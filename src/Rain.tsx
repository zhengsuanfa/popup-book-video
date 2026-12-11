import React from "react";
import { Easing, random, useCurrentFrame } from "remotion";
import { L, ramp, useSpring } from "./timeline";

const N = 70;
const PAPERS = Array.from({ length: N }, (_, i) => ({
  x: 60 + random(`px${i}`) * 960,
  y: 420 + random(`py${i}`) * 1060,
  r: (random(`pr${i}`) - 0.5) * 80,
  delay: Math.floor(i * 1.55),
  lines: 3 + Math.floor(random(`pl${i}`) * 3),
  w: 150 + random(`pw${i}`) * 40,
}));

/** Line 10–12: generic outputs rain down on the desk, then get pushed aside by the book. */
export const Rain: React.FC = () => {
  const f = useCurrentFrame();
  const sp = useSpring();
  if (f < L(10)) return null;
  const push = sp(L(12), { damping: 18, stiffness: 60 });
  return (
    <>
      {PAPERS.map((p, i) => {
        const s = L(10) + p.delay;
        const t = ramp(f, s, s + 18, Easing.in(Easing.quad));
        if (t <= 0) return null;
        const settle = sp(s + 18, { damping: 9, stiffness: 260 });
        const dx = p.x - 540;
        const dy = p.y - 980;
        const dist = Math.max(1, Math.hypot(dx, dy));
        const away = push * Math.max(0, 640 - dist) * 0.9;
        const x = p.x + (dx / dist) * away;
        const y = -260 + (p.y + 260) * t + (dy / dist) * away;
        const scale = 1.8 - 0.8 * t + (t >= 1 ? (1 - Math.min(1, settle)) * 0.06 : 0);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - p.w / 2,
              top: y - 55,
              width: p.w,
              height: 110,
              background: "#ece6da",
              padding: "14px 16px",
              transform: `rotate(${p.r + (1 - t) * 120}deg) scale(${scale})`,
              boxShadow: `0 ${4 + (1 - t) * 30}px ${8 + (1 - t) * 30}px rgba(0,0,0,${0.35 + (1 - t) * 0.1})`,
              opacity: (0.4 + 0.6 * t) * (1 - 0.45 * push),
            }}
          >
            {Array.from({ length: p.lines }, (_, k) => (
              <div key={k} style={{ height: 6, width: `${92 - k * 12}%`, background: "#c9c1b2", borderRadius: 3, marginBottom: 11 }} />
            ))}
          </div>
        );
      })}
    </>
  );
};
