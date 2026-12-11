import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { C, L, SERIF, TYPE, ramp, useSpring } from "./timeline";
import { Icon } from "./ui";

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const BUBBLES = [
  { x: 250, y: 478, color: C.green, icon: "globe" as const, left: true },
  { x: 830, y: 478, color: C.navy, icon: "pen" as const, left: false },
  { x: 400, y: 470, color: C.red, icon: "calendar" as const, left: true },
  { x: 680, y: 470, color: C.orange, icon: "hourglass" as const, left: false },
  { x: 540, y: 478, color: C.purple, icon: "music" as const, left: true },
];

const Card: React.FC<{ children: React.ReactNode; rot: number }> = ({ children, rot }) => (
  <div
    style={{
      width: 170,
      height: 112,
      background: "#f4ecd8",
      borderBottom: `6px solid ${C.blue}`,
      boxShadow: "0 14px 22px rgba(0,0,0,.45)",
      display: "grid",
      placeItems: "center",
      transform: `rotate(${rot}deg)`,
    }}
  >
    {children}
  </div>
);

/** Line 1–2: "我" and "Gemini" trade idea bubbles, which then fly into the book. */
export const Chat: React.FC = () => {
  const f = useCurrentFrame();
  const sp = useSpring();
  if (f < L(1) || f > L(3) + 10) return null;
  const leave = ramp(f, L(2) + 46, L(2) + 62);
  const me = sp(L(1) + 8);
  const ai = sp(L(1) + 14);
  return (
    <>
      <div style={{ position: "absolute", left: 140, top: 580, transform: `scale(${me})`, opacity: 1 - leave }}>
        <Card rot={-6}>
          <span style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 60, color: C.ink }}>我</span>
        </Card>
      </div>
      <div style={{ position: "absolute", left: 770, top: 580, transform: `scale(${ai})`, opacity: 1 - leave }}>
        <Card rot={5}>
          <span style={{ fontFamily: TYPE, fontSize: 36, color: C.ink }}>
            <span style={{ color: C.blue }}>✦</span>Gemini
          </span>
        </Card>
      </div>
      {BUBBLES.map((b, i) => {
        const p = sp(L(1) + 20 + i * 12, { damping: 11, stiffness: 180 });
        const fly = ramp(f, L(2) + i * 4, L(2) + i * 4 + 16, Easing.in(Easing.cubic));
        const x = lerp(b.x, 540, fly);
        const y = lerp(b.y, 1040, fly);
        const s = p * (1 - 0.8 * fly);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - 62,
              top: y - 56,
              width: 124,
              height: 112,
              transform: `scale(${s}) rotate(${b.left ? -6 : 6}deg)`,
              opacity: fly >= 1 ? 0 : 1,
              filter: "drop-shadow(0 10px 12px rgba(0,0,0,.45))",
            }}
          >
            <svg width={124} height={112} viewBox="0 0 124 112" style={{ position: "absolute", inset: 0 }}>
              <ellipse cx={62} cy={50} rx={58} ry={46} fill={b.color} stroke="#f4ecd8" strokeWidth={4} />
              <path d={b.left ? "M30 84 L18 108 L52 90 Z" : "M94 84 L106 108 L72 90 Z"} fill={b.color} stroke="#f4ecd8" strokeWidth={4} strokeLinejoin="round" />
              <ellipse cx={62} cy={50} rx={55} ry={43} fill={b.color} />
            </svg>
            <div style={{ position: "absolute", left: 32, top: 20 }}>
              <Icon kind={b.icon} color="#f4ecd8" size={60} />
            </div>
          </div>
        );
      })}
    </>
  );
};
