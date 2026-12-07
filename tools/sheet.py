#!/usr/bin/env python3
"""将 work/frames(_actN)/ 中的 16 张关键帧拼成 4x4 高清联系表 work/actN_contact_sheet.png 供视觉验收。"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw

act = 0
custom_dir = None
custom_out = None
for arg in sys.argv[1:]:
    if arg.startswith('--act='):
        act = int(arg.split('=')[1])
    elif arg.startswith('--dir='):
        custom_dir = arg.split('=')[1]
    elif arg.startswith('--out='):
        custom_out = arg.split('=')[1]

PROJ = Path(r'.')
FRAMES_DIR = PROJ / 'work' / (custom_dir if custom_dir else ('frames_full' if act == 0 else ('frames' if act == 1 else f'frames_act{act}')))
OUT_PATH = PROJ / 'work' / (custom_out if custom_out else ('full_contact_sheet.png' if act == 0 else f'act{act}_contact_sheet.png'))

files = sorted(FRAMES_DIR.glob('*.png'))
if not files:
    raise SystemExit(f'未在 {FRAMES_DIR} 找到任何静帧文件！')

cols = 4
rows = (len(files) + cols - 1) // cols
tw, th = 480, 270
pad = 10
header = 26

sheet = Image.new('RGB', (cols * (tw + pad) + pad, rows * (th + header + pad) + pad), (14, 10, 18))
draw = ImageDraw.Draw(sheet)

for idx, fp in enumerate(files):
    r = idx // cols
    c = idx % cols
    x = pad + c * (tw + pad)
    y = pad + r * (th + header + pad)
    im = Image.open(fp).convert('RGB').resize((tw, th), Image.Resampling.LANCZOS)
    sheet.paste(im, (x, y + header))
    draw.rectangle([x, y, x + tw, y + header - 2], fill=(30, 16, 28))
    draw.text((x + 8, y + 6), fp.stem, fill=(245, 210, 228))

sheet.save(OUT_PATH, optimize=True)
print(f'联系表已生成: {OUT_PATH} ({sheet.size[0]}x{sheet.size[1]}, 共 {len(files)} 帧)')
