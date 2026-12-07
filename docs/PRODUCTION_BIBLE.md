# 《妖狐淫刀 · 淫神·四季津穗琴》伪 3D 电影级演出 — 制作圣经与工具调用规范（V2 定型标准）

> 本文档固化 **第一幕 V2（72.5s）** 实战验证通过的全部视觉美学、宏伟三维空间标尺、无状态 WebGL2 渲染管线、相机与角色朝向铁律、**SoX + Spotify Pedalboard** 影院级声音工程管线及全部 CLI 工具调用方式。后续第二幕～第五幕开发必须 100% 沿用本规范，禁止回退到旧版狭小空间或干瘪电子音效。

---

## 一、已定型的核心美学与导演六大铁律

1. **宏伟深渊古神殿空间铁律（绝不挤压 BOSS）**
   - 统一使用 `src/gl3d.js` V2 三维古神社大殿坐标系（右手系：`+X` 右、`+Y` 上、`-Z` 深入神殿）：
     - 地板与大厅总尺度：**宽 `1900`（`x ∈ [-950, +950]`）× 高 `1120`（`y ∈ [0, 1120]`）× 纵深 `2460`（`z ∈ [-2200, +260]`）**。
     - 双排参天朱暗神木巨柱：`x = ±420`（内净宽 **`840`**）、柱体 `38×1020×38`、高空贯穿巨梁 `y = 1055`，纵向 9 对（`z = +80, -160, -400, -640, -880, -1120, -1360, -1600, -1840`）。
     - 深渊古石神坛：`z = -820..-1650`（双阶高 `12 / 22`，宽 `760 / 660`）；参道中轴宽 `±105`，两侧设前景参照石墩（`x = ±135`）。
     - 入口宏伟双扇木门：`z = +165`（宽 `180 × 高 260`）；远端深渊神域幕墙：`z = -2150`（贴 `bg_domain_tall`，用 `pow(tex, 1.35) * vec3(0.86, 0.42, 0.72)` 压深邃防发白）。
   - **体量黄金比**：
     - 美铃基础身高：`54.6`（`hero_up/down` 严格 `40:56` -> `39×54.6`；正面持刀/战斗 `hero_idle/move*` 严格 `120:100` -> `72×60`）。
     - 巨神·四季津穗琴：**高 `566 × 宽 517`**（美铃身高的 **10.3 倍**），但殿堂高 `1120`、柱净宽 `840`，确保头顶与左右始终留有深黑宏伟穹顶空间。

2. **唯一实体连续性铁律（严禁边角闪现又消失/瞬移）**
   - 场上所有角色（四季津穗琴、美铃、金乌、宝镜、天姬）均为三维世界中的**唯一连续物理实体**。
   - 巨神现身必须通过真实 3D 坐标推进（如 `z: -1580 → -740` 配真实步进上下顿挫 `stepBob`）+ 着色器 **3D 噪波暗影幕 `uEmerge(revealHeightY, softness, active, darkness)`** 实现“一点点从漆黑深渊走出来，先露底座、再露巨爪与躯干、最后睁眼仰拍全貌”。
   - 严禁使用带直切硬边的局部裁剪贴片突兀探出再消失；形态切换（如业叶封印缠身、二阶段蜕壳）必须在镜头前完整演完过渡过程。

3. **相机视角与角色朝向铁律（严禁朝向翻转）**
   - 必须根据相机相对角色的方位选择准确精灵：
     - **身后跟拍 / 仰拍背影（相机在美铃 `+Z` 侧朝 `-Z` 看）**：使用 `hero_up_0..2`（`[0]shuji.png` Row 3，满背金色长发 + 小白尾）。
     - **BOSS 冠顶俯视 / 正面反打（相机在 `-Z` 侧朝 `+Z` 看美铃）**：美铃正面对着巨神，必须使用正面立绘 `hero_idle_0..5`（`Picture/move待機.png`）或 `hero_down_0..2`（Row 0），严禁误用背面！
     - **战斗主视角（180° 轴线锁定）**：巨神锚定在画面左侧/深处，美铃与金乌锚定在右侧/近处；`Picture/move*.png` 原图天然面朝左方迎敌，横向对战无需盲目翻转，仅在高速绕背穿梭时依据相对向量计算 `flipX`。
   - **防马赛克间距守则**：相机与美铃像素立牌保持至少 `115–160` 单位距离（除特写 HUD 插入框外），避免 40×56 像素小人过度放大成粗糙方格。

4. **慢节奏、停顿与真空留白铁律**
   - 恐惧与压迫感来自**蓄力、停顿与反差**，绝不赶进度：
     - 悬疑期必须保留 3.5–4.6 秒“重步 → 死寂停顿”留白；
     - 重大转折与高潮砸落前强制插入 **0.10s–0.40s 绝对真空断音**（如 `tension_riser` 结束后静默 `0.10s` 再爆铜管 Braaam；业叶暗印爆发前静默 `0.40s`；美铃遭暗算阵亡瞬间 BGM 拉闸硬切死寂）。

5. **无状态纯函数与像素锐度铁律**
   - 一切渲染与动画必须是时间 `t` 的纯函数 `Frame = f(t)`，严禁 `Math.random()` 与跨帧状态累积（`Track` 通道自动在 `t=0` 补齐 `defaults` 防止后续关键帧倒灌）。
   - 内部逻辑渲染 `960×540`（`1920×1080` 下严格 2× 锐利放大）、精灵纹理强制 `gl.NEAREST`、3D 体积粉雾采用丝滑 4 层 FBM + 极微防色带抖动（禁用粗网点 Bayer 量化），巨神本体 `emissive = 0` 靠独立 `deity_emi` 层点亮猩红粉眼，防止 Bloom 洗白主体。

6. **影院级专业音频工程铁律（禁用干瘪电子原声）**
   - 彻底弃用干瘪刺耳的老式电子 SE（如 `木床.wav`、`バイブ音.wav`、`うなり.wav`）。
   - 所有音效必须经 **Spotify `pedalboard`（C++ 工作室级 DAW 混响/滤波/压缩/移调/限幅）+ SoX 14.4.2 + SciPy 物理声学建模 + 原版真人录制 Foley（Komori / Isooki）** 统一送入同一套“深渊古神殿大教堂声学空间”处理，且按 3D 距离施加 `LowpassFilter` + `Reverb` 湿干比梯度。
   - 成片最终响度母带门禁：**`mean_volume ∈ [-17 dB, -13 dB]`，`max_volume ≤ -0.4 dB`**（宽动态、零削波）。

7. **路人无障碍叙事铁律（关键伏笔必须画面交代，杜绝机械降神）**
   - 凡涉及原作前期埋下的核心法宝与反转（如赤姬即堕化天姬、大灵树翠所赠「明翠的勾玉」、乐阳村夺取的增幅神器「万写的宝镜」、师父业叶在加雷兹山顶以「阴阳反转」秘术暗埋体内封印、凌华托付的羁绊与式神金乌来源），均须通过**极短闪回（2–3s）或原作 `Map 083 ↔ Map 109` 双线交叉剪辑**自然呈现，确保从未玩过原作的观众也能一眼看懂并产生强烈共情。

---

## 二、本机已安装的专业工具链与调用命令速查（禁止遗忘）

### 1. 已部署软件与运行环境
| 工具 / 引擎 | 本机版本 / 路径 | 核心用途 |
| :--- | :--- | :--- |
| **Node.js** | `v24.19.0`（原生内置 `WebSocket` & `fetch`） | 零 npm 依赖直连 Chrome CDP 抽帧与管道渲染 |
| **Google Chrome** | `C:\Program Files\Google\Chrome\Application\chrome.exe` | 无头 WebGL2 GPU 渲染（`--headless=new --use-gl=angle --use-angle=d3d11`） |
| **FFmpeg / FFprobe** | `9.0.1`（WinGet，已在 PATH） | MJPEG 管道编码 H.264 60fps、`-filter_complex` 多轨混音封装、响度质检 |
| **SoX** | `14.4.2`（`ChrisBagwell.SoX`，WinGet 已装并注册 `sox`） | 高精度重采样、无伪影变速变调、音频预处理 |
| **Python 音频栈** | Python `3.14.6`：`pedalboard 0.9.26`、`soundfile 0.14.0`、`scipy`、`numpy`、`PIL` | 影院级大殿混响/压缩/限幅母带、物理次声波/弦乐/铜管合成、联系表拼图 |
| **原版游戏无损解包数据** | `.\.gemini\antigravity\brain\febf7e8a-6a34-43b9-9b87-55638f343040\scratch\yaohu_unpack\Data\` | 全量只读精灵（`Picture/`、`CharaChip/`、`SystemFile/`）、真人 Foley（`SE/`）与原版配乐（`BGM/`） |

> **关键兼容坑备忘（务必牢记）**：
> - **FFmpeg 9.0.1** 已移除旧参数 `-filter_complex_script`，必须使用 `-filter_complex` 单行传参（已在 `tools/render.cjs` 固化）。
> - **Windows PowerShell 5.1** 不支持 `&&`，串联命令一律使用 `;` 并配合 `if ($LASTEXITCODE -eq 0)`；多行脚本统一用文件写入再执行。
> - 原版 `SE/風.mp3` 存在损坏 MP3 帧头，风声统一改用完整版 **`SE/風_長.mp3`**。

### 2. 标准流水线调用命令（工作目录 `.`）

1. **导入/增量打包原版游戏精灵资产**：
   ```powershell
   python tools/import_assets.py
   ```
2. **使用 Spotify Pedalboard + 物理声学建模重建影院级音效并写回 `src/assets.js`**：
   ```powershell
   python tools/build_cinematic_audio.py
   ```
3. **无头 Chrome 抽取 16 张关键时刻静帧并拼成 4×4 验收联系表**（每次改画面/运镜后强制运行并用 `read_file` 目视审图！）：
   ```powershell
   node tools/frames.cjs; if ($LASTEXITCODE -eq 0) { python tools/sheet.py }
   ```
   产出：`work/frames/*.png` 与 `work/act1_contact_sheet.png`（后续分幕可扩展 `--act 2` 参数）。
4. **导出 1080p 60fps 带完整影院级多轨混音成片**：
   ```powershell
   node tools/render.cjs
   ```
   产出：`work/act1_video.mp4`、`work/act1_audio.m4a`、`dist/act1_preview.mp4`。
5. **仅微调音效/BGM 音量时 2 秒快速母带复混（免重渲视频轨）**：
   ```powershell
   node tools/render.cjs --audio-only
   ```
6. **成片音视频规格与母带响度双检门禁**：
   ```powershell
   ffprobe -v error -show_entries stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels -show_entries format=duration,size -of default=noprint_wrappers=1 dist/act1_preview.mp4
   ffmpeg -hide_banner -i dist/act1_preview.mp4 -vn -af volumedetect -f null NUL 2>&1 | Select-String "mean_volume|max_volume"
   ```

---

## 三、已验证的影院级音频配方资产库（Act 1 基准）

| 资产键名 | 声源配方 | 核心 Pedalboard 处理参数 |
| :--- | :--- | :--- |
| `shrine_drone` | `風_長.mp3` 循环 + 36.7Hz/55Hz/73.4Hz 深渊建筑暗涌 | `LPF 520Hz`, `Reverb(room=0.96, wet=0.72)`，总混音音量克制在 `0.36` |
| `door_close` | `[Action]DoorClose_Komori.ogg` + Sub-Drop(82→36Hz) + 微量落石 | `LPF 3600Hz`, `Delay 0.29s`, `Reverb(room=0.90, wet=0.52)` |
| `step_wood` / `step_wood_alt` | `[Action]Steps1_Isooki.ogg` 干净单步截取 + 双脚微小音高差(-1.2/-2.1st) | `LPF 2600/2250Hz`, `Reverb(room=0.86, wet=0.45)` |
| `miasma` | `風_長.mp3` + `[Environment]Boiling1_Komori.ogg` + 62Hz 暗流 | `LPF 1250Hz`, `Chorus`, `Reverb(room=0.94, wet=0.68)` |
| `sword_rattle` / `sword_vibe` | `[Action]God_sword1_Komori.ogg` + `[Action]Chinese_blade1_Komori.ogg` + 精钢非整数模态谐波 | `LPF 4600Hz`, `Chorus`, `Reverb(room=0.86, wet=0.56)` |
| `step_colossus_far/mid/near` | Sub-Drop(68–98→31–35Hz) + `Earthquake1` + `bom21(地裂)` + 延迟 0.22s `がけ崩れ１` | 三阶距离 `LPF 260 / 540 / 1180Hz` + `Reverb wet 0.76 / 0.62 / 0.48` |
| `heartbeat` | 物理双搏胸腔心肌脉冲（Lub 74→38Hz + 0.19s Dub 62→34Hz） | `LPF 155Hz`, `Peak 52Hz +4.5dB`, 极轻混响 |
| `abyss_breath` | `風_長.mp3` + `呪い.wav` + 46Hz 喉腔深渊共振 | `PitchShift(-7st)`, `LPF 680Hz`, `Reverb(room=0.96, wet=0.72)` |
| `tension_riser` | 8 声部失谐暗沉低音弓弦 11.5s 指数滑升 + 结束前 `0.12s` 骤断真空 | `LPF 3200Hz`, `Chorus`, `Reverb(room=0.92)` |
| `boss_impact` | 6 声部暗黑低音铜管和弦(D1/A1/D2/Eb2) + Sub-Drop + 古寺铜钟 + 降调 `bosu11_c` | `Distortion 5.5dB`, `LPF 1150Hz`, `Reverb(room=0.95, wet=0.58)` |
