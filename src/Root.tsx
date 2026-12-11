import React from "react";
import { Composition } from "remotion";
import { PopupBook } from "./PopupBook";
import { FPS, HEIGHT, TOTAL, WIDTH } from "./timeline";

export const RemotionRoot: React.FC = () => (
  <Composition id="PopupBook" component={PopupBook} durationInFrames={TOTAL} fps={FPS} width={WIDTH} height={HEIGHT} />
);
