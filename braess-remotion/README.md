# 多修一条路，为什么反而更堵？

Remotion 竖屏科普试片。画面为 1080 × 1920，30 fps，共 450 帧，时长 15 秒。字幕直接渲染进画面，视频无音轨。

## 预览与渲染

安装 Node.js 20 或更高版本，然后在工程目录启动 Studio。

```sh
npm ci
npm run studio
```

在 Studio 中选择 **BraessParadoxPilot**。以下命令导出 H.264 MP4。

```sh
npm run render -- out/braess-paradox-pilot.mp4
```

使用本机 Chromium 时，可以追加 `--browser-executable=/usr/bin/chromium` 或对应的浏览器路径。可用 `npm run typecheck` 检查 TypeScript。

## 画面与复用

- [src/theme.ts](src/theme.ts) 集中配置画幅、配色和字幕字号、字重、行距及位置。
- [src/Subtitle.tsx](src/Subtitle.tsx) 根据字幕分行与重点词上色，可在其他 Remotion 合成中复用。
- [src/timeline.ts](src/timeline.ts) 管理字幕、段落帧及模拟参数，使用从 0 开始计数的帧号。
- [src/roadNetwork.ts](src/roadNetwork.ts) 定义路段与走法，[src/NetworkMap.tsx](src/NetworkMap.tsx) 按当前帧绘制车流和捷径。移动圆点代表车流，标签给出实际车数。

| 时间 | 画面 |
| --- | --- |
| 0–3 秒 | 双路线直接入画，捷径点亮，通勤用时从 65 跳到 80 分钟 |
| 3–12 秒 | 回到修路前，两路各 50 辆，依次显示固定路段和随车流变化的路段，完成 45 + 20 = 65 分钟 |
| 12–15 秒 | 高亮一辆车，沿上方快路、捷径、下方快路到家 |

模拟中，随车流变化的路段耗时为该路段车辆数 × 0.4 分钟，固定路段为 45 分钟。开头的 80 分钟采用 100 辆车都走捷径、捷径自身耗时为 0 的情形，两段快路各需 40 分钟。
