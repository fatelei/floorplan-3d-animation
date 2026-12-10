# floorplan-3d-animation

> 将任意 2D 户型图一键转换为 3D 建筑可视化动画与家具摆放视频（《这张户型图里，过一天会是什么样？》同款风格）。

## 效果亮点

1. **桌面蓝图开场**：2D 户型图平铺在桌面上，搭配咖啡杯、尺子、笔与开场标题。
2. **2D → 3D 墙体拔起 + 白模家具弹出**：带真实门窗洞口的 3D 墙体生长，各房间家具按顺序弹性弹出。
3. **径向扫描材质显色**：发光圆环从中心扩散，白模切换为木地板、瓷砖与暖色家具材质。
4. **白天阳光模拟（07:50–16:50）**：实时太阳光自东向西扫过客厅与卧室，投射动态窗影与时钟。
5. **傍晚亮灯与家庭动线（动线可视化）**：室内暖光亮起，人物沿路径移动并绘制彩色发光动线。
6. **22:00 依次熄灯**：各房间灯光逐一关闭，保留主卧床头暖光。
7. **高层住宅与城市夜景拉远**：镜头拉远展示整栋高层住宅楼、庭院泳池与城市夜景。

## 目录结构

```text
floorplan-3d-animation/
├── SKILL.md                      # Agent Skill 定义与完整工作流说明
├── README.md                     # 项目说明文档
├── package.json                  # Node 依赖 (playwright-core)
├── templates/
│   └── viewer.html               # Three.js 3D 渲染与 7 段动画引擎
├── scripts/
│   ├── build_html.py             # 将 floorplan.json 与原户型图打包为独立 HTML
│   └── render_video.mjs          # 无头渲染脚本（Chrome + ffmpeg 直接输出 MP4）
└── examples/
    ├── sample_floorplan.json     # 175㎡ 三室两厅示例户型数据
    └── demo_floorplan_3d.html    # 可直接打开预览的示例 HTML
```

## 环境要求

- **Python 3**（用于打包 HTML）
- **Node.js 18+**（用于无头渲染视频）
- **Google Chrome**（或 Chromium）
- **ffmpeg**（用于合成 H.264 MP4）

安装依赖：

```bash
npm install
```

## 快速开始

### 1. 作为 Agent Skill 使用

将 `floorplan-3d-animation` 目录放入你的 Agent Skills 目录（如 `~/.agents/skills/` 或工作区 `.agents/skills/`），然后直接把户型图发给 Agent 即可自动完成：

> 视觉解析户型图 → 生成 `floorplan.json` → 打包 3D 场景 → 渲染输出 `.mp4` 视频

### 2. 手动运行示例

```bash
# 1) 根据示例 JSON 生成独立 3D 动画 HTML
python3 scripts/build_html.py \
  --data examples/sample_floorplan.json \
  --template templates/viewer.html \
  --output output.html

# 2) 直接渲染为 9:16 竖屏 MP4 视频
node scripts/render_video.mjs \
  --html output.html \
  --output output.mp4 \
  --fps 24 --width 720 --height 1280
```

如需 1080p 30fps：

```bash
node scripts/render_video.mjs \
  --html output.html \
  --output output_1080p.mp4 \
  --fps 30 --width 1080 --height 1920
```

## License

MIT
