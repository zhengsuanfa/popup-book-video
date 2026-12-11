import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Book } from "./Book";
import { Chat } from "./Chat";
import { Omni } from "./Omni";
import { Rain } from "./Rain";
import { L, LINES, ramp, useSpring } from "./timeline";
import { Desk, Subtitle, Title } from "./ui";

type Sfx = [frame: number, name: "pop" | "whoosh" | "page" | "click", volume: number];

const SFX: Sfx[] = [
  [8, "whoosh", 0.25],
  [L(0) + 2, "whoosh", 0.3],
  [L(0) + 50, "pop", 0.35],
  [L(0) + 86, "click", 0.8],
  [L(1), "whoosh", 0.3],
  ...[0, 1, 2, 3, 4].map((i): Sfx => [L(1) + 20 + i * 12, "pop", 0.3]),
  [L(2), "whoosh", 0.25],
  [L(2) + 42, "page", 0.55],
  [L(3), "page", 0.55],
  ...[0, 1, 2, 3, 4].map((i): Sfx => [L(3) + 18 + i * 5, "pop", 0.18]),
  [L(4) + 8, "pop", 0.25],
  [L(4) + 26, "pop", 0.25],
  [L(4) + 40, "pop", 0.3],
  ...[0, 1, 2, 3].map((i): Sfx => [L(5) + i * 6, "page", 0.2]),
  ...[0, 1, 2, 3].map((i): Sfx => [L(6) + i * 8, "pop", 0.3]),
  ...[0, 1, 2, 3].map((i): Sfx => [L(7) + i * 14, "whoosh", 0.16]),
  [L(8), "pop", 0.3],
  ...[0, 1, 2, 3, 4].map((i): Sfx => [L(8) + 60 + i * 8, "click", 0.45]),
  [L(9), "whoosh", 0.3],
  [L(9) + 26, "click", 0.55],
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((i): Sfx => [L(10) + i * 12, "page", 0.22]),
  [L(12), "whoosh", 0.4],
];

export const PopupBook: React.FC = () => {
  const f = useCurrentFrame();
  const sp = useSpring();
  const dim = 0.32 * ramp(f, L(10), L(11)) * (1 - sp(L(12), { damping: 20 }) * 0.6);
  const spot = sp(L(12), { damping: 20, stiffness: 60 });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Desk dim={dim} />
      <Omni />
      <Book />
      <Chat />
      <Rain />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 34% at 50% 52%, transparent 40%, rgba(0,0,0,.55) 100%)", opacity: spot }} />
      <Title />
      <Subtitle />

      {LINES.map((l) => (
        <Sequence key={l.file} from={l.start} durationInFrames={l.len + 10} layout="none">
          <Audio src={staticFile(l.file)} />
        </Sequence>
      ))}
      {SFX.map(([frame, name, volume], i) => (
        <Sequence key={i} from={frame} durationInFrames={45} layout="none">
          <Audio src={staticFile(`sfx/${name}.mp3`)} volume={volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
