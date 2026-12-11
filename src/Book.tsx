import React from "react";
import { random, useCurrentFrame } from "remotion";
import { C, L, SERIF, ramp, useSpring } from "./timeline";
import { Icon, TAGS, torn } from "./ui";

// Book geometry (CSS px in the book's own plane)
const W = 900; // page width
const D = 520; // base page depth
const H = 600; // back page height
const FRONT = 1330; // screen y of the base page's front edge
const TILT = 56; // degrees the desk plane leans away from camera

const clampP = (p: number) => Math.max(0, Math.min(1, p));

/** A paper cut-out standing up from the base page. (x, y) = foot position on the base page. */
const Stand: React.FC<{ x: number; y: number; w: number; h: number; p: number; children: React.ReactNode }> = ({ x, y, w, h, p, children }) => (
  <>
    <div
      style={{
        position: "absolute",
        left: x - w * 0.5,
        top: y - 34,
        width: w,
        height: 40,
        borderRadius: "50%",
        background: "radial-gradient(closest-side, rgba(40,25,10,.45), transparent)",
        opacity: clampP(p),
      }}
    />
    <div
      style={{
        position: "absolute",
        left: x - w / 2,
        top: y - h,
        width: w,
        height: h,
        transformOrigin: "50% 100%",
        transform: `rotateX(${-90 * p}deg)`,
        opacity: clampP(p * 4),
      }}
    >
      {children}
    </div>
  </>
);

// ---------- Pop-up night scene on the back page ----------
const STARS = Array.from({ length: 34 }, (_, i) => ({ x: random(`sx${i}`) * 900, y: random(`sy${i}`) * 250, r: 1 + random(`sr${i}`) * 2.2 }));
const HOUSES = [C.orange, C.purple, C.red, C.teal, C.gold, C.purple, C.orange];

const Scenery: React.FC<{ t: number; sp: (s: number, c?: object) => number; f: number }> = ({ t, sp, f }) => {
  const sky = ramp(f, t, t + 16);
  const pop = (d: number) => clampP(sp(t + d, { damping: 12 }));
  const beamOn = ramp(f, t + 44, t + 60);
  const beam = Math.sin(f / 16) * 18 - 8;
  const up = (d: number, extra = 0): React.CSSProperties => ({
    position: "absolute",
    inset: 0,
    transformOrigin: "50% 92%",
    transform: `translateZ(${extra}px) scaleY(${pop(d)})`,
  });
  return (
    <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d" }}>
      <div style={{ position: "absolute", inset: 0, clipPath: `inset(${(1 - sky) * 100}% 0 0 0)` }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <defs>
            <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0c2530" />
              <stop offset=".5" stopColor="#1d4b55" />
              <stop offset=".66" stopColor="#e0985f" />
            </linearGradient>
          </defs>
          <rect width={W} height={400} fill="url(#sky)" />
          {STARS.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#f5ecd0" opacity={0.4 + 0.5 * Math.abs(Math.sin(f / 20 + i))} />
          ))}
        </svg>
      </div>
      <div style={up(8, 6)}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <circle cx={330} cy={130} r={62} fill="#efe2b8" />
          <circle cx={308} cy={112} r={12} fill="#d9c995" />
          <circle cx={350} cy={150} r={8} fill="#d9c995" />
          <circle cx={340} cy={104} r={5} fill="#d9c995" />
        </svg>
      </div>
      <div style={up(12, 12)}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <path d="M0 340 L80 280 L170 320 L260 250 L360 315 L450 270 L560 330 L660 260 L760 320 L900 280 L900 360 L0 360Z" fill="#2c5a64" />
          <path d="M0 360 L120 310 L230 345 L330 300 L470 350 L600 305 L720 352 L900 318 L900 370 L0 370Z" fill="#234852" />
        </svg>
      </div>
      <div style={up(16, 16)}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <rect y={362} width={W} height={120} fill="#173843" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={312 - i * 3} y={378 + i * 15} width={36 + i * 6} height={4} rx={2} fill="#efe2b8" opacity={0.6 - i * 0.08} />
          ))}
        </svg>
      </div>
      {HOUSES.map((col, i) => (
        <div key={i} style={up(20 + i * 3, 20)}>
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
            <rect x={40 + i * 38} y={330} width={32} height={34} fill="#efe6d2" />
            <path d={`M${36 + i * 38} 332 L${56 + i * 38} 310 L${76 + i * 38} 332Z`} fill={col} />
            <rect x={49 + i * 38} y={342} width={7} height={8} fill="#c9a24e" />
            <rect x={60 + i * 38} y={342} width={7} height={8} fill="#c9a24e" />
          </svg>
        </div>
      ))}
      <div style={up(26, 28)}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <path d="M630 548 L645 380 L700 345 L790 336 L900 328 L900 548Z" fill="#1c2a2c" />
        </svg>
      </div>
      <div style={up(30, 30)}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ overflow: "visible" }}>
          <g opacity={beamOn} transform={`rotate(${beam} 790 168)`}>
            <path d="M790 168 L1060 120 L1060 220 Z" fill="url(#beam)" />
          </g>
          <defs>
            <linearGradient id="beam" x1="0" x2="1">
              <stop offset="0" stopColor="#fff2b8" stopOpacity=".85" />
              <stop offset="1" stopColor="#fff2b8" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M772 336 L778 190 L802 190 L808 336Z" fill="#f2ede2" />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${773 + i * 1.5} ${306 - i * 42} L${775 + i * 1.5} ${284 - i * 42} L${805 - i * 1.5} ${284 - i * 42} L${807 - i * 1.5} ${306 - i * 42}Z`} fill={C.red} />
          ))}
          <rect x={770} y={180} width={40} height={10} fill="#2b2b2b" />
          <rect x={779} y={156} width={22} height={24} fill="#ffe08a" />
          <path d="M774 158 L790 138 L806 158Z" fill={C.red} />
        </svg>
      </div>
      <div style={up(34, 34)}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          {Array.from({ length: 16 }, (_, i) => (
            <path key={i} d={`M${i * 58 - 10} 486 a32 32 0 0 1 64 0`} fill="#2b6f6c" stroke="#3f8f86" strokeWidth={3} />
          ))}
        </svg>
      </div>
      <div style={up(38, 40)}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <rect y={484} width={W} height={60} fill="#c89a50" />
          {Array.from({ length: 22 }, (_, i) => (
            <path key={i} d={`M${20 + i * 42} 512 l6 -22 l4 18 l6 -26 l4 26 l6 -16 l2 20Z`} fill="#4f8f4a" />
          ))}
        </svg>
      </div>
    </div>
  );
};

// ---------- Film strip of four shots ----------
const SHOTS = [
  { year: "1925", style: "剪影" },
  { year: "1965", style: "网点" },
  { year: "1995", style: "像素" },
  { year: "2035", style: "霓虹" },
];

const Sketch: React.FC<{ i: number }> = ({ i }) => {
  const s = { fill: "none", stroke: "#8a8070", strokeWidth: 2 };
  return (
    <svg width={160} height={100} viewBox="0 0 160 100">
      <path d="M0 72 H160" {...s} />
      {i === 0 && <><circle cx={112} cy={40} r={13} {...s} /><path d="M30 72 l10 -14 h50 l8 14 M52 58 v-16 h10 v16" {...s} /></>}
      {i === 1 && <><path d="M100 22 l14 14 l-14 14 l-14 -14z M100 50 q-20 20 -50 22" {...s} /><path d="M20 72 v-18 h22 v18 M18 56 l13 -10 l13 10" {...s} /></>}
      {i === 2 && <path d="M15 72 v-30 h18 v30 M38 72 v-46 h20 v46 M64 72 v-22 h16 v22 M86 72 v-38 h22 v38 M114 72 v-26 h18 v26" {...s} />}
      {i === 3 && [30, 80, 128].map((x) => <path key={x} d={`M${x} 72 V34 M${x} 34 l-14 -8 M${x} 34 l14 -8 M${x} 34 v16`} {...s} />)}
    </svg>
  );
};

const Styled: React.FC<{ i: number }> = ({ i }) => (
  <svg width={160} height={100} viewBox="0 0 160 100">
    <defs>
      <linearGradient id="sun" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f6b24a" />
        <stop offset=".7" stopColor="#d9532c" />
      </linearGradient>
      <pattern id="dots" width="7" height="7" patternUnits="userSpaceOnUse">
        <circle cx={3.5} cy={3.5} r={1.7} fill="#2c7f87" />
      </pattern>
    </defs>
    {i === 0 && (
      <>
        <rect width={160} height={100} fill="url(#sun)" />
        <circle cx={112} cy={46} r={15} fill="#ffe09a" />
        <rect y={70} width={160} height={30} fill="#1c120d" />
        <path d="M28 72 l10 -14 h52 l8 14z M52 58 v-18 h11 v18z" fill="#1c120d" />
      </>
    )}
    {i === 1 && (
      <>
        <rect width={160} height={100} fill="#9fd7cf" />
        <rect width={160} height={70} fill="url(#dots)" />
        <rect y={70} width={160} height={30} fill="#efd59a" />
        <path d="M100 20 l14 14 l-14 14 l-14 -14z" fill={C.red} />
        <path d="M100 48 q-20 20 -50 22" stroke="#333" fill="none" strokeWidth={1.5} />
        <rect x={20} y={54} width={22} height={18} fill="#f7f1e3" />
        <path d="M18 56 l13 -10 l13 10z" fill={C.orange} />
      </>
    )}
    {i === 2 && (
      <>
        <rect width={160} height={100} fill="#4e93dc" />
        <rect y={72} width={160} height={28} fill="#2a5fae" />
        <rect x={120} y={12} width={16} height={16} fill="#ffe27a" />
        {[[15, 42, 18], [38, 26, 20], [64, 50, 16], [86, 34, 22], [114, 46, 18]].map(([x, y, w], k) => (
          <g key={k}>
            <rect x={x} y={y} width={w} height={72 - y} fill={k % 2 ? "#f6b5d0" : "#f4f1ea"} />
            {Array.from({ length: Math.floor((72 - y) / 10) }, (_, r) => (
              <rect key={r} x={x + 4} y={y + 4 + r * 10} width={4} height={4} fill="#3b6fb5" />
            ))}
          </g>
        ))}
      </>
    )}
    {i === 3 && (
      <>
        <rect width={160} height={100} fill="#1a0f3a" />
        <rect y={70} width={160} height={30} fill="#2a1250" />
        <path d="M0 71 H160" stroke="#ff4fd8" strokeWidth={3} />
        {[30, 80, 128].map((x) => (
          <g key={x} stroke="#38f2ff" strokeLinecap="round" fill="none">
            <path d={`M${x} 72 V34 M${x} 34 l-14 -8 M${x} 34 l14 -8 M${x} 34 v16`} strokeWidth={6} opacity={0.25} />
            <path d={`M${x} 72 V34 M${x} 34 l-14 -8 M${x} 34 l14 -8 M${x} 34 v16`} strokeWidth={2.2} />
          </g>
        ))}
      </>
    )}
  </svg>
);

const FilmStrip: React.FC<{ f: number; sp: (s: number, c?: object) => number }> = ({ f, sp }) => (
  <div style={{ position: "absolute", inset: 0, display: "flex", transformStyle: "preserve-3d" }}>
    {SHOTS.map((s, i) => {
      const open = sp(L(5) + i * 6, { damping: 14 });
      const color = ramp(f, L(7) + i * 14, L(7) + i * 14 + 14);
      const tag = sp(L(7) + i * 14 + 6, { damping: 12 });
      return (
        <div
          key={i}
          style={{
            width: 190,
            height: 170,
            flex: "none",
            background: "#f3eddf",
            border: "1px solid #c9bfa9",
            transformOrigin: i % 2 ? "0% 50%" : "100% 50%",
            transform: `rotateY(${(i % 2 ? 1 : -1) * (90 - 78 * Math.min(1, open))}deg)`,
            opacity: Math.min(1, open * 3),
            position: "relative",
            padding: "26px 15px 0",
            backgroundImage: "repeating-linear-gradient(90deg, #3b352c 0 8px, transparent 8px 16px)",
            backgroundSize: "100% 8px",
            backgroundRepeat: "repeat-x",
            backgroundPosition: "0 6px",
          }}
        >
          <div style={{ position: "absolute", top: 18, left: 12, right: 12, display: "flex", justifyContent: "space-between", fontFamily: SERIF, fontWeight: 900, fontSize: 16, color: "#5b5346" }}>
            <span>镜头{i + 1}</span>
            <span style={{ color: C.red, fontSize: 22 }}>{s.year}</span>
          </div>
          <div style={{ position: "relative", marginTop: 18, width: 160, height: 100, border: "1.5px solid #8a8070", background: "#fbf7ee" }}>
            <Sketch i={i} />
            <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${(1 - color) * 100}% 0 0)` }}>
              <Styled i={i} />
            </div>
          </div>
          <div
            style={{
              position: "absolute",
              top: -34,
              left: 52,
              width: 86,
              textAlign: "center",
              fontFamily: SERIF,
              fontWeight: 900,
              fontSize: 22,
              color: "#f4ecd8",
              background: C.navy,
              padding: "3px 0 5px",
              transform: `scale(${clampP(tag)})`,
            }}
          >
            {s.style}
          </div>
        </div>
      );
    })}
  </div>
);

// ---------- Props ----------
const Train = () => (
  <svg width={150} height={100} viewBox="0 0 150 100">
    <rect x={10} y={32} width={96} height={42} rx={6} fill="#25221f" />
    <rect x={92} y={14} width={44} height={60} rx={4} fill="#2f2b27" />
    <rect x={102} y={22} width={24} height={18} fill="#ffd36b" />
    <rect x={26} y={8} width={16} height={26} fill="#25221f" />
    <path d="M4 74 L18 56 L18 74Z" fill="#555" />
    {[34, 68, 110].map((x) => (
      <g key={x}>
        <circle cx={x} cy={80} r={15} fill={C.red} stroke="#1e1b18" strokeWidth={4} />
        <circle cx={x} cy={80} r={4} fill="#1e1b18" />
      </g>
    ))}
    <rect x={10} y={46} width={96} height={6} fill={C.red} />
  </svg>
);
const Rocket = () => (
  <svg width={70} height={140} viewBox="0 0 70 140">
    <path d="M35 4 C55 24 56 70 50 104 H20 C14 70 15 24 35 4Z" fill="#f3efe6" stroke="#c9c1b1" strokeWidth={2} />
    <path d="M35 4 C44 13 49 24 51 34 H19 C21 24 26 13 35 4Z" fill={C.red} />
    <circle cx={35} cy={56} r={10} fill="#3f7bc4" stroke="#c9c1b1" strokeWidth={3} />
    <path d="M20 84 L4 116 L22 104Z M50 84 L66 116 L48 104Z" fill={C.red} />
    <path d="M24 104 Q35 140 46 104Z" fill="#f6a524" />
  </svg>
);
const Computer = () => (
  <svg width={120} height={110} viewBox="0 0 120 110">
    <rect x={10} y={4} width={100} height={74} rx={8} fill="#e6dac0" stroke="#b9ab8c" strokeWidth={2} />
    <rect x={22} y={14} width={76} height={50} rx={4} fill="#12352a" />
    {[22, 32, 42, 52].map((y, i) => (
      <rect key={y} x={30} y={y} width={[44, 58, 30, 50][i]} height={4} fill="#5fe08a" />
    ))}
    <rect x={40} y={78} width={40} height={10} fill="#cdbf9f" />
    <rect x={14} y={88} width={92} height={18} rx={3} fill="#e6dac0" stroke="#b9ab8c" strokeWidth={2} />
  </svg>
);
const Turbine: React.FC<{ f: number }> = ({ f }) => (
  <svg width={80} height={140} viewBox="0 0 80 140">
    <rect x={38} y={36} width={4} height={100} fill="#d6d0c4" />
    <g transform={`rotate(${f * 6} 40 36)`}>
      {[0, 120, 240].map((a) => (
        <path key={a} d="M40 36 L37 6 Q40 2 43 6Z" fill="#f2eee6" stroke="#bdb5a5" transform={`rotate(${a} 40 36)`} />
      ))}
    </g>
    <circle cx={40} cy={36} r={5} fill={C.blue} />
    <rect x={26} y={128} width={28} height={8} rx={3} fill="#bdb5a5" />
  </svg>
);
const Girl = () => (
  <svg width={90} height={200} viewBox="0 0 90 200">
    <rect x={30} y={170} width={11} height={26} fill={C.red} />
    <rect x={49} y={170} width={11} height={26} fill={C.red} />
    <path d="M22 92 L68 92 L80 176 L10 176Z" fill="#e9b62f" />
    <path d="M45 92 L68 92 L80 176 L45 176Z" fill="#d49f1f" />
    <rect x={22} y={84} width={46} height={14} rx={6} fill={C.red} />
    <circle cx={45} cy={58} r={28} fill="#f6e7d6" />
    <path d="M17 62 C14 24 76 24 73 62 L73 80 L62 80 L62 54 C50 50 36 50 28 54 L28 80 L17 80Z" fill="#1b1816" />
    <circle cx={36} cy={64} r={2.5} fill="#1b1816" />
    <circle cx={54} cy={64} r={2.5} fill="#1b1816" />
    <circle cx={31} cy={72} r={4} fill="#f2a7a0" opacity={0.7} />
    <circle cx={59} cy={72} r={4} fill="#f2a7a0" opacity={0.7} />
  </svg>
);
const Gramophone: React.FC<{ f: number; on: number }> = ({ f, on }) => (
  <svg width={210} height={160} viewBox="0 0 210 160" style={{ overflow: "visible" }}>
    <rect x={10} y={110} width={100} height={46} rx={6} fill="#6b3f22" />
    <rect x={10} y={110} width={100} height={10} fill="#83512d" />
    <path d="M62 112 L70 70" stroke="#c9a24e" strokeWidth={6} />
    <path d="M66 78 C78 40 96 20 132 4 C140 30 136 54 126 74 C104 70 84 72 66 78Z" fill="#7a3a8c" />
    <path d="M66 78 C84 72 104 70 126 74" stroke="#5a2669" strokeWidth={4} fill="none" />
    {Array.from({ length: 14 }, (_, i) => {
      const h = (6 + Math.abs(Math.sin(f / 4 + i * 0.9)) * 30) * on;
      return <rect key={i} x={140 + i * 6} y={40 - h / 2} width={3.5} height={h} rx={2} fill="#7a3a8c" opacity={0.85} />;
    })}
  </svg>
);

// ---------- Cover ----------
const Cover: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, background: C.navy, borderRadius: 6 }}>
    <div style={{ position: "absolute", inset: 30, border: `3px solid ${C.gold}` }} />
    <div style={{ position: "absolute", inset: 42, border: `1.5px solid ${C.gold}`, opacity: 0.7 }} />
    <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", fontFamily: SERIF, fontWeight: 900, fontSize: 84, color: C.gold, letterSpacing: 10 }}>
      <div style={{ textAlign: "center" }}>
        视频生成提示词
        <div style={{ fontSize: 26, letterSpacing: 12, marginTop: 10, opacity: 0.8 }}>· · · · ·</div>
      </div>
    </div>
  </div>
);

/** The pop-up book, its camera moves, and the five constraint tags. */
export const Book: React.FC = () => {
  const f = useCurrentFrame();
  const sp = useSpring();
  if (f < L(1) - 2) return null;

  const enter = sp(L(1) + 8, { damping: 18, stiffness: 90 });
  const close = sp(L(2) + 40, { damping: 22, stiffness: 70 });
  const open = sp(L(3), { damping: 20, stiffness: 70 });
  const theta = -180 * close + 90 * open;
  const green = ramp(f, L(2) + 14, L(2) + 30) * (1 - ramp(f, L(2) + 40, L(2) + 50));

  // camera: pull back for the comparison, then return as the winner
  const pull = ramp(f, L(9), L(9) + 30);
  const win = sp(L(12), { damping: 16, stiffness: 70 });
  const scale = (1 - 0.36 * pull) * (1 - win) + 1.04 * win;
  const ty = 170 * pull * (1 - win) - 70 * win;
  const tabs = clampP(sp(L(2) + 60));

  const activeTag = [4, 5, 6, 7, 8].findIndex((li) => f >= L(li) && f < (li === 8 ? L(8) + 55 : L(li + 1)));

  return (
    <div style={{ position: "absolute", inset: 0, transformOrigin: "540px 1000px", transform: `translateY(${ty}px) scale(${scale})` }}>
      <div style={{ position: "absolute", inset: 0, perspective: 2300, perspectiveOrigin: "540px 650px" }}>
        <div
          style={{
            position: "absolute",
            left: (1080 - W) / 2,
            top: FRONT - D,
            width: W,
            height: D,
            transformStyle: "preserve-3d",
            transformOrigin: "50% 100%",
            transform: `translateY(${(1 - enter) * 700}px) rotateX(${TILT}deg)`,
            opacity: Math.min(1, enter * 2),
          }}
        >
          <div style={{ position: "absolute", inset: -14, background: C.navy, borderRadius: 6, transform: "translateZ(-4px)", boxShadow: "0 40px 70px rgba(0,0,0,.6)" }} />
          {[C.green, C.orange, C.red, C.blue, C.purple].map((c, i) => (
            <div key={c} style={{ position: "absolute", left: 120 + i * 150, top: D + 4, width: 40, height: 26, background: c, transform: "translateZ(-3px)", opacity: tabs }} />
          ))}
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${C.paperShade}, ${C.paper} 30%)` }} />
          <div style={{ position: "absolute", inset: 0, background: C.green, opacity: green, transformOrigin: "50% 0%", transform: `scaleY(${green})` }} />

          {/* stand-up cut-outs on the base page */}
          <div style={{ position: "absolute", left: 70, top: 230 - 170, width: 760, height: 170, transformOrigin: "50% 100%", transform: "rotateX(-90deg)", transformStyle: "preserve-3d" }}>
            {f >= L(5) && <FilmStrip f={f} sp={sp} />}
          </div>
          <Stand x={190} y={350} w={150} h={100} p={sp(L(6))}><Train /></Stand>
          <Stand x={370} y={350} w={70} h={140} p={sp(L(6) + 8)}><Rocket /></Stand>
          <Stand x={560} y={350} w={120} h={110} p={sp(L(6) + 16)}><Computer /></Stand>
          <Stand x={715} y={330} w={80} h={140} p={sp(L(6) + 24)}><Turbine f={f} /></Stand>
          <Stand x={830} y={400} w={90} h={200} p={sp(L(4) + 40)}><Girl /></Stand>
          <Stand x={120} y={470} w={210} h={160} p={sp(L(8))}><Gramophone f={f} on={ramp(f, L(8) + 10, L(8) + 20)} /></Stand>

          {/* back page: inside = pop-up scene, outside = cover */}
          <div style={{ position: "absolute", left: 0, top: -H, width: W, height: H, transformOrigin: "50% 100%", transform: `rotateX(${theta}deg)`, transformStyle: "preserve-3d" }}>
            <div style={{ position: "absolute", inset: -14, background: C.navy, borderRadius: 6, transform: "translateZ(-3px)" }} />
            <div style={{ position: "absolute", inset: 0, background: C.paper, backfaceVisibility: "hidden", transformStyle: "preserve-3d" }}>
              {f >= L(4) && <Scenery t={L(4)} sp={sp} f={f} />}
            </div>
            <div style={{ position: "absolute", inset: -14, backfaceVisibility: "hidden", transform: "rotateX(180deg) translateZ(5px)" }}>
              <Cover />
            </div>
          </div>
        </div>
      </div>

      {/* constraint tags along the front edge */}
      <div style={{ position: "absolute", top: FRONT + 6, left: 40, right: 40, display: "flex", justifyContent: "space-between" }}>
        {TAGS.map((t, i) => {
          const p = sp(L(3) + 18 + i * 5, { damping: 12 });
          const on = activeTag === i ? 1 : 0;
          const lift = sp(on ? (L(4 + i) || 0) : 0) * on;
          const check = clampP(sp(L(8) + 60 + i * 8, { damping: 10 }));
          return (
            <div
              key={t.text}
              style={{
                position: "relative",
                width: 190,
                transform: `translateY(${(1 - Math.min(1, p)) * 80 - lift * 22}px) scale(${Math.min(1, p) * (1 + 0.1 * lift)}) rotate(${(i % 2 ? 1 : -1) * 3}deg)`,
                opacity: clampP(p * 3),
                filter: `drop-shadow(0 ${8 + lift * 10}px ${10 + lift * 8}px rgba(0,0,0,.5))`,
              }}
            >
              <div
                style={{
                  background: "#f6efdd",
                  borderTop: `7px solid ${t.color}`,
                  padding: "10px 8px 12px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  fontFamily: SERIF,
                  fontWeight: 900,
                  fontSize: 27,
                  color: t.color,
                  whiteSpace: "nowrap",
                  clipPath: torn(`tag${i}`, 1.5, 10),
                }}
              >
                <Icon kind={t.icon} color={t.color} size={28} />
                {t.text}
              </div>
              <svg width={64} height={64} viewBox="0 0 64 64" style={{ position: "absolute", right: -16, top: -34 }}>
                <path d="M10 34 L26 50 L56 12" fill="none" stroke={C.red} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={80} strokeDashoffset={80 * (1 - Math.min(1, check))} />
              </svg>
            </div>
          );
        })}
      </div>
    </div>
  );
};
