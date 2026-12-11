import { Easing, interpolate, spring, SpringConfig, useCurrentFrame, useVideoConfig } from "remotion";
import narration from "./narration.json";

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

// Frames of silence before the first line, between lines, and after the last.
const INTRO = 40;
const GAP = 6;
const OUTRO = 90;

export type Line = { chunks: string[]; file: string; dur: number; start: number; len: number };

let cursor = INTRO;
export const LINES: Line[] = (narration as { chunks: string[]; file: string; dur: number }[]).map((l) => {
  const start = cursor;
  const len = Math.ceil(l.dur * FPS);
  cursor += len + GAP;
  return { ...l, start, len };
});

export const TOTAL = cursor - GAP + OUTRO;

/** Start frame of narration line i (0-based). */
export const L = (i: number) => LINES[i].start;
/** End frame of narration line i. */
export const E = (i: number) => LINES[i].start + LINES[i].len;

/** Index of the line being spoken at frame f, or -1. */
export const lineAt = (f: number) => LINES.findIndex((l) => f >= l.start && f < l.start + l.len + GAP);

export const C = {
  deskDark: "#1d1209",
  desk: "#4a2e18",
  deskLight: "#7a5230",
  paper: "#f1e7d1",
  paperShade: "#ddd0b4",
  ink: "#26211b",
  navy: "#1d3651",
  gold: "#d9b45f",
  red: "#c8412c",
  green: "#2e7d5b",
  orange: "#d98a1c",
  blue: "#2f5d9e",
  purple: "#7a3a8c",
  teal: "#1f8a76",
};

export const SERIF = '"PopSerif", "Noto Serif SC", "Songti SC", serif';
export const HAND = '"PopHand", "Ma Shan Zheng", "Kaiti SC", cursive';
export const TYPE = '"PopType", "Special Elite", "American Typewriter", "Courier New", monospace';

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** Eased 0→1 progress between frames a and b. */
export const ramp = (f: number, a: number, b: number, easing = Easing.inOut(Easing.cubic)) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });

/** Spring helper bound to the current frame. */
export const useSpring = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (start: number, config: Partial<SpringConfig> = {}) =>
    spring({ frame: frame - start, fps, config: { damping: 13, stiffness: 140, mass: 0.8, ...config } });
};
