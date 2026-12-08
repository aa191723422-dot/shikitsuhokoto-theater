# 《妖狐淫刀 · 淫神·四季津穗琴》全七幕 4K60 伪 3D 同人剧场版

> **17 分 35 秒原生 60fps 浏览器实时剧场引擎 · 下载即播 · 全量源码 + 声学建模工具 + 4K60 离线渲染管线开源**
>
> 谨以此片献给所有热爱《妖狐淫刀》的玩家，致敬原作者 **ColorJelly（みつかど）**。

> [!TIP]
> **🎬 想直接看 4K60 压制完整成品视频，请直接去 B 站观看正片：**
> 👉 **[哔哩哔哩 4K60 完整版正片（BV13nCVzEErx）](https://www.bilibili.com/video/BV13nCVzEErx/)**
>
> **🌐 免下载浏览器实时在线剧场（GitHub Pages）：**
> 👉 **[https://aa191723422-dot.github.io/shikitsuhokoto-theater/](https://aa191723422-dot.github.io/shikitsuhokoto-theater/)**

[![封面展示（点击前往 B 站观看 4K60 完整视频）](docs/images/bilibili_real_cover_2_split.jpg)](https://www.bilibili.com/video/BV13nCVzEErx/)

---

## 一、下载后如何直接播放（零构建 · 零依赖）

本项目是纯前端 **WebGL2 + Canvas2D + Web Audio** 实时电影引擎，**无需 `npm install`、无需打包编译**，克隆或下载 ZIP 解压后即可在浏览器里带完整音效与 BGM 实时 60fps 观看全部七幕（`17:35` 一镜到底无缝连播）：

```bash
git clone https://github.com/aa191723422-dot/shikitsuhokoto-theater.git
cd shikitsuhokoto-theater
```

### 方式 1：Windows 一键双击（最简单）
1. 通过上面的 `git clone` 或点击本页右上角 `Code → Download ZIP` 解压到本地。
2. 直接双击根目录下的 **`play.bat`**。
3. 自动启动本地服务器并弹出默认浏览器，点击 **「▶ 点击开始带声播放」** 即可全片直通播放！（自动优先使用 Node.js，未安装时自动回退 Python 3）

### 方式 2：macOS / Linux 一键启动
```bash
bash play.sh
```

### 方式 3：Node.js / Python 命令行启动
```bash
# Node.js（推荐，支持 HTTP 206 Range 流式视频拖动）
node serve.cjs
# 或
npm start

# Python 3（任意环境可用）
python3 -m http.server 4173 --bind 127.0.0.1
# 然后在浏览器打开 http://127.0.0.1:4173/
```

### 播放器快捷键
| 按键 | 功能 |
| :---: | :--- |
| `Space` | 播放 / 暂停 |
| `F` | 进出全屏影院模式 |
| `←` / `→` | 快退 / 快进 3 秒（按住 `Shift` 微步进 0.5 秒） |
| `M` | 静音 / 取消静音 |
| `H` | 隐藏 / 显示底部控制栏（播放时鼠标静止 4 秒亦会自动隐藏） |
| `D` | 开启 / 关闭导演分镜调试 HUD |

> **URL 选幕直达**：打开 `http://127.0.0.1:4173/?act=9` 默认播放全七幕（17:35）；也可指定 `?act=6`（前五幕）、`?act=7`（第六幕）、`?act=8`（第七幕手书 ED）或单幕 `?act=0..5`。

---

## 二、全七幕剧场结构（总长 `17:34.80`）

| 章节 | 时间点 | 内容概览 | 渲染引擎 |
| :--- | :---: | :--- | :--- |
| **第一·二幕** | `00:00` | 误入暗殿、精神幻视、异界坠落、四大伏笔回忆与天姬重铸 | WebGL2 3D + Canvas2D |
| **第三幕** | `03:32` | 鏖战恶神、焰剑仙舞、高空零穿墙俯冲与惨烈暗算 | WebGL2 3D + Canvas2D |
| **第四幕** | `07:00` | 金乌焚羽、大教堂圣光日轮与尾羽融刀青金觉醒 | WebGL2 3D + Canvas2D |
| **第五幕** | `08:34` | 青金爆种、六连魔矛极限弹反、双影躲雷乱舞、对波破炮与一闪斩神 | WebGL2 3D + Canvas2D |
| **第六幕** | `11:46` | 像素级承接第五幕末帧，神殿崩塌、断桥沉坠、业叶破界相救与纯白静谧收尾 | WebGL2 3D + Canvas2D |
| **第七幕 ED** | `13:35` | 原创片尾曲《归途 · 大灵树下》× 60fps 真原版对话实录 × 2.5K 水彩手书原画 | Canvas2D 电影引擎 |
| **终章彩蛋** | `16:56` | 一镜到底无缝拉远入相框——回到最初的仙狐神社木台（长刀天姬/神镜/勾玉/归家绘本） | Canvas2D 相机逆映射 |

<details>
<summary>点击展开更多正片实机画幅预览</summary>

![纯像素伪 3D 决战实机](docs/images/bilibili_real_cover_1_beam.jpg)
![一闪斩神与最初的家双拼](docs/images/bilibili_real_cover_3_contrast.jpg)

</details>

---

## 三、核心技术与制作方法

详细的工程原理、算法公式、音效物理建模、AI 辅助工作流与踩坑总结已整理在专门的技术文档中：
- **完整制作方法全解**：[docs/MAKING_OF.md](docs/MAKING_OF.md)
- **导演视听制作圣经**：[docs/PRODUCTION_BIBLE.md](docs/PRODUCTION_BIBLE.md)

核心技术亮点速览：
1. **双层实时电影管线（`WebGL2` + `Canvas2D`）**：
   - 底层 [src/gl3d.js](src/gl3d.js) 构建朱红神殿、大灵树、雪峰与崩塌断桥的真 3D 透视空间，将原版 RPG 像素角色作为抗锯齿近邻采样 Billboard 纸片人置入动态点光源、体积雾与地面反射空间中；
   - [src/post.js](src/post.js) 实现双通道 HDR Bloom 泛光、径向动态模糊、色散冲击、暗角与硬黑白反相打击帧；
   - 上层 [src/overlay.js](src/overlay.js) 负责和风对话框、招式古卷、动态血条与演职员表；
   - [src/act7_renderer.js](src/act7_renderer.js) 实现第七幕手书宣纸微颤、三景深散景飘叶飞雪、宽银幕光晕、Faster-Whisper 卡拉 OK 扫光字幕，以及终章 **1 像素级对齐的一镜到底指数匀速拉远入相框**。
2. **确定性纯函数时间轴（Deterministic Timeline）**：
   - 全片每一帧状态均由 `evalState(t)` 纯函数确定性计算（确定性哈希粒子池、无累积物理误差），既可在浏览器实时拖动至任意毫秒，也能被多进程无头 Chrome 任意切片并发渲染出 100% 零闪烁的 4K60 电影成片。
3. **物理声学 Foley 建模 + 云端母带**：
   - `tools/build_*_audio.py` 使用 **SciPy + Spotify Pedalboard + NumPy** 物理合成金属弹反、剑气嘶鸣、落雷裂空、木板震颤等 120+ 条独立高精度音效；
   - 浏览器端 [src/audio.js](src/audio.js) 与离线 `FFmpeg` 分批浮点混音共享同一套 `MV.TL.sfx` / `MV.TL.music` 清单，实现所见即所听。
4. **原子分片断点续传 4K60 硬件压制管线**：
   - [tools/render.cjs](tools/render.cjs) 通过 Chrome DevTools Protocol (CDP) 驱动多路无头浏览器逐帧直喂 FFmpeg 硬件编码器（支持 `hevc_qsv` / `h264_qsv` / `hevc_nvenc` / `h264_nvenc` / `libx264`），每 3600 帧原子封箱落盘并支持 `--resume=1` 秒续。

---

## 四、目录结构与工具链总览

```text
shikitsuhokoto-theater/
├── index.html                  # 全七幕影院级浏览器播放器入口
├── serve.cjs                   # 零依赖 Node.js 静态服务器（支持 HTTP 206 Range）
├── play.bat / play.sh          # Windows / macOS / Linux 一键直接播放脚本
├── package.json                # 快捷播放、审计与离线渲染命令
├── README.md                   # 项目说明与快速上手
├── docs/
│   ├── MAKING_OF.md            # 全流程制作方法与核心技术详解
│   ├── PRODUCTION_BIBLE.md     # 视听导演分镜规范圣经
│   └── images/                 # B 站零照骗实机封面展示图
├── src/
│   ├── main.js                 # 多幕调度、全屏控制、无头导出接口 MV.exportFrame()
│   ├── engine.js / m3.js / util.js   # 数学库、矩阵、贴图加载与缓动工具
│   ├── gl3d.js / post.js       # WebGL2 伪 3D 场景渲染器与 HDR Bloom 后处理管线
│   ├── overlay.js              # 2D 剧场 HUD、对话框、神光招式与开场演职员表
│   ├── audio.js                # 浏览器实时 Web Audio 全量音效与 BGM 同步器
│   ├── assets.js               # 基础原版像素精灵与内嵌核心音效包
│   ├── assets_act7.js          # 第七幕原画加载器与 60fps MP4 / 帧序列双模引擎
│   ├── act7_renderer.js        # 第七幕手书电影渲染引擎（含终章无缝拉远入相框）
│   ├── tl_act1.js .. tl_act7.js # 第 1~7 幕分幕精确时间轴脚本
│   ├── tl_full.js              # 一二幕连贯时间轴
│   ├── tl_master.js            # 第一至五幕整合时间轴 (706.10s)
│   └── tl_complete.js          # 全七幕完整一镜到底时间轴 (1054.80s)
├── asset/
│   ├── sprites/ & gen_art/     # 原版像素角色、Boss 真姿与剧场特写素材
│   ├── music/ & sfx/           # 12 首精选 BGM（含 Suno 48kHz ED 母带）与 127 条物理音效
│   └── act7/                   # 第七幕手书原画、2.5K 结局 CG、7 段 60fps 实录 MP4 与像素图
└── tools/
    ├── render.cjs              # 跨平台无头 Chrome + FFmpeg 并发断点续传压制工具
    ├── unpack_clips.cjs        # 可选：将 7 段 60fps MP4 拆为高速帧缓存提速 4K 渲染
    ├── audit_master.cjs        # 全片自动化逐帧防穿模/重叠/黑屏质量审计脚本
    ├── frames.cjs / review_*.cjs / sheet.py  # 抽帧与拼图质检工具
    ├── build_*_audio.py        # SciPy + Pedalboard 物理声学音效合成脚本全套
    ├── regen_act7_gpt26.py     # OpenAI gpt-image-2.6-sunburst 多参考图批量重绘工具
    └── separate_uvr_mdx.py / refine_ed_vocal.py  # 本地 UVR MDX-Net 分离与人声精修工具
```

---

## 五、进阶：自行导出 1080p60 / 4K60 电影 MP4

如果你修改了分镜、字幕或插画，想在本地导出独立的 60fps MP4 成片，需确保本机已安装 **Node.js (≥18)**、**Google Chrome / Edge** 与 **FFmpeg**：

```bash
# 1.（可选，强烈推荐用于 4K 渲染提速）将 7 段实录 MP4 展开为本地帧缓存
npm run unpack-clips

# 2. 导出全七幕 1080p 60fps 完整版（通用 CPU x264，支持断点续传）
npm run render:1080p

# 3. 导出全七幕原生 4K 60fps HEVC 完整版
#    编码器 --codec 可按本机显卡任选：hevc_qsv (Intel) / hevc_nvenc (NVIDIA) / libx264 (CPU)
node tools/render.cjs --act=9 --w=3840 --h=2160 --fps=60 --codec=hevc_qsv --crf=23 --jq=0.90 --workers=3 --seg-frames=3600 --resume=1 --out=dist/shikitsuhokoto_4K60.mp4

# 4. 运行自动化全片质量体检（检查字幕重叠、画面黑屏、物理越界等）
npm run audit
```

---

## 六、工作人员表（STAFF）与版权致敬

| 职位 / 模块 | 署名 / 使用工具 |
| :--- | :--- |
| **游戏原作** | 《妖狐淫刀》（原作社团 / 作者：**ColorJelly · みつかど**） |
| **改编 / 总导演 / 监制** | **yaohu** |
| **剧本与分镜协作** | **Gemini · yaohu** |
| **3D 环境与渲染引擎** | **Gemini**（自研 WebGL2 / Canvas2D 伪 3D 动态引擎） |
| **手书与结局原画绘制** | **OpenAI GPT-Image-2.6-Sunburst · Gemini** |
| **音效生成与混音工程** | **Spotify Pedalboard · SciPy · FFmpeg**（物理声学建模 + 原版 Foley 母带） |
| **原创片尾曲《归途 · 大灵树下》** | **Suno AI**（作曲演唱 + 48kHz 母带重制） |
| **字幕逐字时间轴对齐** | **Faster-Whisper** |
| **4K60 硬件压制导出** | **Headless Chrome CDP · FFmpeg (Intel QSV HEVC)** |

### 版权与免责声明
- 本仓库代码（`src/` 与 `tools/` 引擎及工具脚本）采用 MIT 协议开源，欢迎学习交流伪 3D 网页动画、程序化分镜与音频同步渲染技术。
- 项目中包含的游戏原作角色形象、像素精灵与原版 BGM 版权均归原作者 **ColorJelly（みつかど）** 及相关音乐创作者所有，本项目为纯粹的**非营利同人致敬二次创作**，严禁用于任何商业用途。
