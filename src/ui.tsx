import React from "react";
import { AbsoluteFill, continueRender, delayRender, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, LINES, SERIF, lineAt } from "./timeline";

// ---- Fonts: small subsets shipped in public/fonts (see scripts/fetch-fonts.mjs) ----
const FONTS: [string, string, string][] = [
  ["PopSerif", "fonts/serif-900.woff2", "900"],
  ["PopHand", "fonts/hand.woff2", "400"],
  ["PopType", "fonts/type.woff2", "400"],
];
if (typeof window !== "undefined" && typeof FontFace !== "undefined") {
  const handle = delayRender("Loading fonts");
  Promise.all(
    FONTS.map(([family, file, weight]) =>
      new FontFace(family, `url(${staticFile(file)})`, { weight }).load().then((f) => document.fonts.add(f)),
    ),
  )
    .catch((e) => console.warn("Font load failed, using fallbacks", e))
    .finally(() => continueRender(handle));
}

// ---- Torn paper edge, as a clip-path polygon ----
export const torn = (seed: string, jag = 2.2, steps = 26) => {
  const top: string[] = [];
  const bottom: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * 100;
    top.push(`${x}% ${random(`${seed}t${i}`) * jag * 2.2}%`);
    bottom.push(`${100 - x}% ${100 - random(`${seed}b${i}`) * jag * 2.2}%`);
  }
  return `polygon(${[...top, ...bottom].join(",")})`;
};

// ---- Wooden desk with grain and vignette ----
const GRAIN = Array.from({ length: 46 }, (_, i) => {
  const y = (i / 46) * 1920 + random(`g${i}`) * 30;
  const amp = 4 + random(`a${i}`) * 10;
  const ph = random(`p${i}`) * 6;
  let d = `M -20 ${y}`;
  for (let x = 0; x <= 1100; x += 110) d += ` Q ${x + 55} ${y + Math.sin(ph + x / 160) * amp} ${x + 110} ${y + Math.sin(ph + (x + 110) / 160) * amp * 0.6}`;
  return { d, w: 1 + random(`w${i}`) * 3, o: 0.05 + random(`o${i}`) * 0.12, light: random(`l${i}`) > 0.7 };
});

export const Desk: React.FC<{ dim: number }> = ({ dim }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse 80% 52% at 50% 52%, ${C.deskLight} 0%, ${C.desk} 48%, ${C.deskDark} 100%)`,
    }}
  >
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {GRAIN.map((g, i) => (
        <path key={i} d={g.d} fill="none" stroke={g.light ? "#f3c98f" : "#1a0d04"} strokeWidth={g.w} opacity={g.o} />
      ))}
    </svg>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 72% 58% at 50% 52%, transparent 45%, rgba(0,0,0,.62) 100%)" }} />
    <AbsoluteFill style={{ background: "#000", opacity: dim }} />
  </AbsoluteFill>
);

// ---- Title at the top, for the Douyin feed ----
export const Title: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - 4, fps, config: { damping: 16 } });
  const q = spring({ frame: frame - 12, fps, config: { damping: 16 } });
  return (
    <div style={{ position: "absolute", top: 150, left: 0, right: 0, textAlign: "center" }}>
      <div
        style={{
          display: "inline-block",
          fontFamily: SERIF,
          fontWeight: 900,
          fontSize: 32,
          color: C.navy,
          background: C.gold,
          padding: "8px 22px 10px",
          clipPath: torn("chip", 3, 10),
          transform: `rotate(-2deg) translateY(${(1 - p) * -30}px)`,
          opacity: p,
        }}
      >
        立体书
      </div>
      <div
        style={{
          marginTop: 18,
          fontFamily: SERIF,
          fontWeight: 900,
          fontSize: 66,
          lineHeight: 1.15,
          color: C.paper,
          letterSpacing: 2,
          textShadow: "0 6px 22px rgba(0,0,0,.7)",
          transform: `translateY(${(1 - q) * 24}px)`,
          opacity: q,
        }}
      >
        约束越多
        <br />
        作品越能脱颖而出
      </div>
    </div>
  );
};

// ---- Subtitle on a torn paper strip, one chunk at a time ----
export const Subtitle: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  let i = lineAt(frame);
  const last = LINES.length - 1;
  if (frame >= LINES[last].start) i = last;
  if (i < 0) return null;
  const line = LINES[i];
  const total = line.chunks.reduce((a, c) => a + c.length, 0);
  const rel = (frame - line.start) / line.len;
  let k = 0;
  let acc = 0;
  for (; k < line.chunks.length - 1; k++) {
    acc += line.chunks[k].length;
    if (rel < acc / total) break;
  }
  const before = line.chunks.slice(0, k).reduce((a, c) => a + c.length, 0);
  const chunkStart = line.start + Math.round((line.len * before) / total);
  const p = spring({ frame: frame - chunkStart, fps, config: { damping: 15, stiffness: 220 } });
  return (
    <div style={{ position: "absolute", top: 1450, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ filter: "drop-shadow(0 8px 14px rgba(0,0,0,.55))", transform: `rotate(${(i + k) % 2 ? 0.9 : -0.9}deg)` }}>
        <div
          style={{
            fontFamily: SERIF,
            fontWeight: 900,
            fontSize: 54,
            color: C.ink,
            background: "#f8f3e7",
            padding: "18px 40px 22px",
            clipPath: torn(`s${i}-${k}`),
            transform: `scale(${0.9 + 0.1 * p})`,
            opacity: Math.min(1, p * 1.6),
            whiteSpace: "nowrap",
          }}
        >
          {line.chunks[k]}
        </div>
      </div>
    </div>
  );
};

// ---- Simple white line icons used on bubbles and tags ----
export const Icon: React.FC<{ kind: "globe" | "hourglass" | "calendar" | "pen" | "music"; color: string; size: number }> = ({
  kind,
  color,
  size,
}) => {
  const s = { fill: "none", stroke: color, strokeWidth: 2.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width={size} height={size} viewBox="0 0 32 32">
      {kind === "globe" && (
        <g {...s}>
          <circle cx={16} cy={16} r={11} />
          <ellipse cx={16} cy={16} rx={5} ry={11} />
          <path d="M5 16h22M7 10h18M7 22h18" />
        </g>
      )}
      {kind === "hourglass" && (
        <g {...s}>
          <path d="M9 5h14M9 27h14M10 5c0 7 12 8 12 11s-12 4-12 11M22 5c0 7-12 8-12 11s12 4 12 11" />
        </g>
      )}
      {kind === "calendar" && (
        <g {...s}>
          <rect x={5} y={7} width={22} height={20} rx={2} />
          <path d="M5 13h22M11 4v6M21 4v6M10 18h3M15 18h3M20 18h3M10 22h3M15 22h3" />
        </g>
      )}
      {kind === "pen" && (
        <g {...s}>
          <path d="M7 25l3-1 14-14-2-2L8 22z" />
          <path d="M20 8l4 4" />
        </g>
      )}
      {kind === "music" && (
        <g {...s}>
          <path d="M12 23V8l13-3v15" />
          <circle cx={9} cy={23} r={3} />
          <circle cx={22} cy={20} r={3} />
        </g>
      )}
    </svg>
  );
};

export const TAGS = [
  { text: "世界观·故事", color: C.green, icon: "globe" as const },
  { text: "时间跨度", color: C.orange, icon: "hourglass" as const },
  { text: "时代背景", color: C.red, icon: "calendar" as const },
  { text: "画面风格", color: C.blue, icon: "pen" as const },
  { text: "节奏·声音", color: C.purple, icon: "music" as const },
];
