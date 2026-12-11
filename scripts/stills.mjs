import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const root = process.cwd();
const out = process.argv[2];
const frames = process.argv.slice(3).map(Number);
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts"), publicDir: path.join(root, "public") });
const composition = await selectComposition({ serveUrl, id: "PopupBook" });
console.log("total frames", composition.durationInFrames);
for (const frame of frames) {
  await renderStill({ serveUrl, composition, frame, output: path.join(out, `f${String(frame).padStart(4, "0")}.jpg`), imageFormat: "jpeg", scale: 0.4 });
  console.log("ok", frame);
}
