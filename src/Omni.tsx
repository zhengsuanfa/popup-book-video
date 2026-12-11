import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { C, HAND, L, SERIF, TYPE, ramp, useSpring } from "./timeline";
import { torn } from "./ui";

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Cardboard "OMNI" prompt box, drawn in oblique projection. 440×360 units, centre at (220,180). */
const BoxArt: React.FC<{ crank: number }> = ({ crank }) => (
  <svg width={440} height={360} viewBox="0 0 440 360" style={{ overflow: "visible" }}>
    <defs>
      <linearGradient id="bf" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#d8d1c1" />
        <stop offset="1" stopColor="#bdb5a3" />
      </linearGradient>
      <pattern id="corr" width="6" height="6" patternUnits="userSpaceOnUse">
        <path d="M0 3h6" stroke="#000" strokeOpacity=".05" strokeWidth="1" />
      </pattern>
    </defs>
    <ellipse cx={215} cy={346} rx={210} ry={18} fill="#000" opacity={0.45} />
    <polygon points="30,80 330,80 390,40 90,40" fill="#e3dccd" />
    <polygon points="330,80 390,40 390,300 330,340" fill="#a39b8a" />
    <rect x={30} y={80} width={300} height={260} fill="url(#bf)" />
    <rect x={30} y={80} width={300} height={260} fill="url(#corr)" />
    {/* top slot */}
    <polygon points="110,66 270,66 290,54 130,54" fill="#2b2620" />
    <text x={200} y={50} fontFamily={TYPE} fontSize={13} fill="#5b544a" textAnchor="middle" letterSpacing={3}>
      PROMPT IN
    </text>
    <text x={180} y={196} fontFamily={TYPE} fontSize={92} fill="#2c2924" textAnchor="middle" letterSpacing={8}>
      OMNI
    </text>
    <text x={180} y={232} fontFamily={TYPE} fontSize={19} fill="#4a443b" textAnchor="middle" letterSpacing={4}>
      AI VIDEO MODEL
    </text>
    <rect x={60} y={270} width={240} height={20} rx={4} fill="#1f1b16" />
    {/* side gauge and crank */}
    <circle cx={372} cy={110} r={14} fill="#f4efe4" stroke="#6b6356" strokeWidth={3} />
    <path d="M372 110 l6 -8" stroke={C.red} strokeWidth={3} strokeLinecap="round" />
    <g transform={`rotate(${crank} 362 190)`}>
      <rect x={358} y={150} width={8} height={40} rx={3} fill="#8c8270" />
      <rect x={352} y={140} width={24} height={14} rx={5} fill="#e2b21f" />
    </g>
    <circle cx={362} cy={190} r={9} fill="#c63a2a" />
  </svg>
);

const PromptCard: React.FC = () => (
  <div
    style={{
      width: 330,
      height: 200,
      background: "#f4ecd8",
      boxShadow: "0 14px 24px rgba(0,0,0,.45)",
      padding: "18px 24px",
      fontFamily: HAND,
      color: C.ink,
    }}
  >
    <div style={{ fontSize: 20, color: "#8a7f6b", borderBottom: "1.5px solid #b9ad94", paddingBottom: 6 }}>一句话提示词</div>
    <div style={{ fontSize: 44, marginTop: 26, borderBottom: "1.5px solid #b9ad94", paddingBottom: 6 }}>海边，女孩，电影感</div>
  </div>
);

const Reject: React.FC<{ x: number }> = ({ x }) => (
  <div style={{ width: 230, height: 150, background: "#f6f2ea", boxShadow: "0 10px 18px rgba(0,0,0,.4)", padding: 18, position: "relative" }}>
    {[0, 1, 2, 3, 4].map((i) => (
      <div key={i} style={{ height: 8, width: `${90 - i * 9}%`, background: "#cfc7b8", borderRadius: 4, marginBottom: 12 }} />
    ))}
    <svg width={90} height={90} viewBox="0 0 90 90" style={{ position: "absolute", left: 110, top: 30, opacity: x, transform: `scale(${1.4 - 0.4 * x}) rotate(-12deg)` }}>
      <circle cx={45} cy={45} r={36} fill="none" stroke={C.red} strokeWidth={6} />
      <path d="M28 28L62 62M62 28L28 62" stroke={C.red} strokeWidth={8} strokeLinecap="round" />
    </svg>
  </div>
);

const Stamp: React.FC = () => (
  <svg width={150} height={190} viewBox="0 0 150 190">
    <circle cx={75} cy={32} r={26} fill="#b07a3c" />
    <circle cx={67} cy={24} r={9} fill="#d9a865" opacity={0.7} />
    <rect x={62} y={50} width={26} height={70} rx={8} fill="#9a6630" />
    <rect x={14} y={118} width={122} height={42} rx={6} fill="#a8723a" />
    <rect x={14} y={150} width={122} height={14} rx={3} fill="#5a3a1c" />
  </svg>
);

const place = (x: number, y: number, s: number, r = 0, o = 1, w = 0, h = 0): React.CSSProperties => ({
  position: "absolute",
  left: x - w / 2,
  top: y - h / 2,
  width: w,
  height: h,
  transform: `scale(${s}) rotate(${r}deg)`,
  opacity: o,
});

/** Phase A (intro + line 0): the box rejects a one-line prompt. Phase B (line 9+): it returns as the "average". */
export const Omni: React.FC = () => {
  const f = useCurrentFrame();
  const sp = useSpring();
  const L0 = L(0);

  // Box placement
  const out = ramp(f, L(1) - 4, L(1) + 12);
  const back = sp(L(9), { damping: 16 });
  const phaseB = f >= L(9);
  const shake = f > L0 + 30 && f < L0 + 62 ? Math.sin(f * 2.2) * 3 : 0;
  const bx = phaseB ? 540 : lerp(540, 250, out);
  const by = phaseB ? 560 : lerp(790, 470, out);
  const bs = phaseB ? 0.62 * (0.7 + 0.3 * back) : 1.25 * (1 - 0.5 * out) * (0.9 + 0.1 * sp(0, { damping: 15 }));
  const bo = phaseB ? Math.min(1, back * 1.5) : Math.min(1, sp(0) * 1.5) * (1 - out);
  const crank = interpolate(f, [L0 + 30, L0 + 62], [0, 720], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Prompt card: slides in, flies to the top slot, drops in
  const cin = sp(8, { damping: 15 });
  const fly = ramp(f, L0, L0 + 22);
  const drop = ramp(f, L0 + 22, L0 + 32, Easing.in(Easing.quad));
  const cx = lerp(lerp(1080 + 200, 730, cin), 520, fly);
  const cy = lerp(1075, 560, fly) + drop * 60;
  const cs = lerp(1, 0.5, fly);
  const cr = lerp(-7, 0, fly);
  const co = 1 - drop;

  // Rejected print-out and stamp
  const print = ramp(f, L0 + 48, L0 + 68);
  const down = ramp(f, L0 + 76, L0 + 86, Easing.in(Easing.cubic));
  const up = ramp(f, L0 + 96, L0 + 112);
  const hit = f >= L0 + 86 ? 1 : 0;
  const px = phaseB ? 300 : lerp(540, 250, out);
  const py = phaseB ? 700 : lerp(lerp(930, 1120, print), 560, out);
  const ps = phaseB ? 0.55 * back : lerp(1.15, 0.5, out);
  const po = phaseB ? back : (f >= L0 + 48 ? 1 : 0) * (1 - out);

  const gone = 1 - ramp(f, L(12), L(12) + 14);
  const labelP = sp(L(9) + 14);
  const neqP = sp(L(9) + 26, { damping: 10 });

  if (gone <= 0) return null;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: gone }}>
      <div style={{ ...place(px, py, ps, phaseB ? -8 : -4, po, 230, 150), zIndex: 1 }}>
        <Reject x={phaseB ? 1 : hit} />
      </div>
      <div style={{ ...place(bx + shake, by, bs, 0, bo, 440, 360) }}>
        <BoxArt crank={crank} />
        {phaseB && (
          <div
            style={{
              position: "absolute",
              left: 90,
              top: 250,
              fontFamily: SERIF,
              fontWeight: 900,
              fontSize: 46,
              color: C.ink,
              background: "#f8f3e7",
              padding: "8px 22px",
              clipPath: torn("avg", 3, 12),
              transform: `rotate(-3deg) scale(${labelP})`,
            }}
          >
            · 平均水平
          </div>
        )}
      </div>
      {f < L(1) + 20 && <div style={{ ...place(cx, cy, cs, cr, co, 330, 200) }}><PromptCard /></div>}
      {f >= L0 + 60 && f < L0 + 118 && (
        <div style={{ ...place(lerp(lerp(540, 540, 0), 250, out), lerp(-120, 1010, down) - up * 1300, 1, 0, 1 - out, 150, 190) }}>
          <Stamp />
        </div>
      )}
      {phaseB && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 700,
            textAlign: "center",
            fontFamily: SERIF,
            fontWeight: 900,
            fontSize: 150,
            color: C.red,
            textShadow: "0 8px 18px rgba(0,0,0,.5)",
            transform: `scale(${neqP}) rotate(${(1 - neqP) * -30}deg)`,
            opacity: Math.min(1, neqP * 2),
          }}
        >
          ≠
        </div>
      )}
    </div>
  );
};
