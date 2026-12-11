# 立体书：约束越多，作品越能脱颖而出

用 [Remotion](https://www.remotion.dev/) 做的竖屏（1080×1920，30fps，约 58 秒）纸艺立体书动画，适合发抖音。

动效参考：[motionface 动效片段](https://motionface.cc/?recording=ad1b3f0a-1770-4743-a28f-9a7ad9c378af)。画面、配色、节奏按参考片段还原，并改成了竖屏构图。

## 运行

需要 Node.js 20.19+ 或 22.13+。

```bash
npm install
npm run dev        # 打开 Remotion Studio 预览
npm run render     # 渲染到 out/popup-book-douyin.mp4
```

## 结构

| 文件 | 内容 |
| --- | --- |
| `src/timeline.ts` | 时间轴：按每句旁白的时长自动排出每段的起始帧；配色与字体 |
| `src/narration.json` | 13 句旁白的字幕分段、音频文件和时长 |
| `src/PopupBook.tsx` | 主合成：图层顺序、旁白与音效排布 |
| `src/Omni.tsx` | OMNI 提示词盒子、一句话提示词卡、印章、“平均水平”对比 |
| `src/Chat.tsx` | “我”与 Gemini 的对话气泡 |
| `src/Book.tsx` | CSS 3D 立体书：封面、弹出的夜景、胶片分镜、道具、约束标签 |
| `src/Rain.tsx` | 结尾落满桌面的“平均水平”稿纸 |
| `src/ui.tsx` | 木桌背景、顶部标题、撕纸字幕、图标、字体加载 |
| `scripts/fetch-fonts.mjs` | 从 Google Fonts 下载只含本片用字的字体子集到 `public/fonts` |
| `scripts/stills.mjs` | 渲染若干静帧用于检查画面 |

改了字幕或画面里的文字后，运行 `npm run fonts` 重新生成字体子集。

## 素材与授权

- 旁白：微软 Edge TTS 合成（zh-CN-YunxiNeural），文件在 `public/voice/`。
- 音效：Freesound，CC0 授权：[447910](https://freesound.org/s/447910/)、[71852](https://freesound.org/s/71852/)、[346835](https://freesound.org/s/346835/)、[528561](https://freesound.org/s/528561/)。
- 字体：Noto Serif SC、Ma Shan Zheng（SIL OFL）、Special Elite（Apache 2.0），只包含用到的字符。
- Remotion 对个人和 3 人以内团队免费，商用请看 [Remotion 授权说明](https://www.remotion.dev/docs/license)。
