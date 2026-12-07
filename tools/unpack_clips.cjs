// tools/unpack_clips.cjs — 可选加速工具：将 asset/act7/clips_video/*.mp4 一键解包为 60fps JPEG 帧缓存（用于多进程 4K 极速渲染）
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const PROJ = path.resolve(__dirname, '..');
const VID_DIR = path.join(PROJ, 'asset', 'act7', 'clips_video');
const OUT_DIR = path.join(PROJ, 'asset', 'act7', 'clips_60fps');
const manifestPath = path.join(VID_DIR, 'manifest.json');

if (!fs.existsSync(manifestPath)) {
  console.error('找不到 clips_video/manifest.json:', manifestPath);
  process.exit(1);
}

const vidManifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
fs.mkdirSync(OUT_DIR, { recursive: true });

const frameManifest = {};
for (const [key, info] of Object.entries(vidManifest)) {
  const inMp4 = path.join(VID_DIR, `${key}.mp4`);
  const clipOut = path.join(OUT_DIR, key);
  fs.mkdirSync(clipOut, { recursive: true });
  console.log(`正在解包 ${key}.mp4 (${info.count} 帧 @ ${info.fps}fps)...`);
  execFileSync('ffmpeg', [
    '-y', '-hide_banner', '-loglevel', 'warning',
    '-i', inMp4,
    '-start_number', '0',
    '-q:v', '2',
    path.join(clipOut, 'f_%04d.jpg'),
  ], { stdio: 'inherit' });
  const files = fs.readdirSync(clipOut).filter((f) => f.endsWith('.jpg'));
  frameManifest[key] = { fps: info.fps, count: files.length };
}

fs.writeFileSync(path.join(OUT_DIR, 'manifest.json'), JSON.stringify(frameManifest, null, 2), 'utf8');
console.log('解包完成！离线渲染将自动使用 asset/act7/clips_60fps/ 高速帧缓存。');
