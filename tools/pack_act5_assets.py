#!/usr/bin/env python3
"""
第五幕《青金爆种 · 神技对轰与终局天地一闪》原版大招精灵 & 终战配乐增量打包脚本：
- 100% 保留原有第一~四幕全部精灵与音效
- 精准切分原版未登场的压箱底技能：青天蓝天地一闪7帧 / 紫电返双斜雷 / 红莲焦净三段 / 斩魂 / 白魔冰柱 / 龙脉核 / 遁地经界 / 晨光温泉
- 顺带导入原版高燃配乐 takanoniharukaB.mp3 到 asset/music/
"""
import base64
import io
import json
import shutil
from pathlib import Path
from PIL import Image

UNPACK = Path(r'.\.gemini\antigravity\brain\febf7e8a-6a34-43b9-9b87-55638f343040\scratch\yaohu_unpack\Data')
PIC = UNPACK / 'Picture'
BGM = UNPACK / 'BGM'
PROJ = Path(r'.')
JS_PATH = PROJ / 'src' / 'assets.js'


def to_data_uri(im: Image.Image, fmt='PNG', quality=88) -> str:
    buf = io.BytesIO()
    if fmt == 'JPEG':
        im.convert('RGB').save(buf, format='JPEG', quality=quality, optimize=True)
        mime = 'image/jpeg'
    else:
        im.convert('RGBA').save(buf, format='PNG', optimize=True)
        mime = 'image/png'
    return f'data:{mime};base64,' + base64.b64encode(buf.getvalue()).decode('ascii')


def slice_h(path: Path, count: int) -> list:
    im = Image.open(path).convert('RGBA')
    w, h = im.size
    fw = w // count
    return [im.crop((i * fw, 0, (i + 1) * fw, h)) for i in range(count)]


def main():
    # 1. 拷贝高燃原版配乐 takanoniharukaB.mp3
    dst_bgm = PROJ / 'asset' / 'music' / 'takanoniharukaB.mp3'
    if not dst_bgm.exists():
        shutil.copy2(BGM / 'takanoniharukaB.mp3', dst_bgm)
        print('Copied takanoniharukaB.mp3')

    raw = JS_PATH.read_text(encoding='utf-8')
    prefix = 'window.MV_ASSETS = '
    payload = json.loads(raw[raw.index(prefix) + len(prefix) : raw.rindex(';')])
    img_map = payload['img']
    added = []

    # 2. 青天蓝完全体天地一闪 7 帧 (move天地一閃b.png, 840x100)
    for i, fr in enumerate(slice_h(PIC / 'move天地一閃b.png', 7)):
        k = f'hero_tenchi_blue_{i}'
        img_map[k] = to_data_uri(fr)
        added.append(k)

    # 3. 紫电返双斜角锯齿紫电 (追_紫電返し.png / 2.png, 640x480)
    for idx, fn in enumerate(['追_紫電返し.png', '追_紫電返し２.png']):
        im = Image.open(PIC / fn).convert('RGBA')
        k = f'fx_shiden_ret_{idx}'
        img_map[k] = to_data_uri(im)
        added.append(k)

    # 4. 红莲焦净三段原图 (八方聚束 / 7帧超新星核 / 7帧内爆烟环)
    g1 = Image.open(PIC / '技・紅蓮焦浄.png').convert('RGBA').resize((512, 512), Image.LANCZOS)
    img_map['fx_guren_beams'] = to_data_uri(g1)
    added.append('fx_guren_beams')

    for i, fr in enumerate(slice_h(PIC / '技・紅蓮焦浄２.png', 7)):
        k = f'fx_guren_core_{i}'
        img_map[k] = to_data_uri(fr.resize((220, 220), Image.LANCZOS))
        added.append(k)

    for i, fr in enumerate(slice_h(PIC / '技・紅蓮焦浄３.png', 7)):
        k = f'fx_guren_boom_{i}'
        img_map[k] = to_data_uri(fr)
        added.append(k)

    # 5. 斩魂 5 帧极速贯星光锥 (move斬魂.png, 900x150)
    for i, fr in enumerate(slice_h(PIC / 'move斬魂.png', 5)):
        k = f'fx_zankon_{i}'
        img_map[k] = to_data_uri(fr)
        added.append(k)

    # 6. 敌技·白魔2 4帧巨型妖魔冰柱 (敵技・白魔２.png, 720x160)
    for i, fr in enumerate(slice_h(PIC / '敵技・白魔２.png', 4)):
        k = f'fx_ice_spike_{i}'
        img_map[k] = to_data_uri(fr)
        added.append(k)

    # 7. 敌技·地裂浪 巨岩排墙 (敵技・地裂浪.png, 379x936 -> 取下方宽幅巨岩墙行 2 帧)
    qk = Image.open(PIC / '敵技・地裂浪.png').convert('RGBA')
    qw, qh = qk.size
    rh = qh // 9
    for idx, row in enumerate([5, 6, 7]):
        k = f'fx_quake_rock_{idx}'
        img_map[k] = to_data_uri(qk.crop((0, row * rh, qw, (row + 1) * rh)))
        added.append(k)

    # 8. 追_敌技·龙脉开放2 黑红龙核 (1100x1100 -> 裁切中心 480x480 清晰锐利！)
    rm = Image.open(PIC / '追_敵技・龍脈開放2.png').convert('RGBA')
    rw, rh2 = rm.size
    box = (rw // 2 - 210, rh2 // 2 - 210, rw // 2 + 210, rh2 // 2 + 210)
    img_map['fx_ryumyaku_core'] = to_data_uri(rm.crop(box))
    added.append('fx_ryumyaku_core')

    # 9. 遁地经界白光 & 结局破晓雪峰晴空风景背景 (原版 景色.png，640x480 万里晴空雪峰青山！)
    shuku = Image.open(PIC / '縮地エフェクト白.png').convert('RGBA')
    img_map['fx_shukuchi_white'] = to_data_uri(shuku)
    added.append('fx_shukuchi_white')

    onsen = Image.open(PIC / '景色.png').convert('RGB')
    img_map['bg_onsen'] = to_data_uri(onsen, fmt='JPEG', quality=92)
    added.append('bg_onsen')

    payload['img'] = img_map
    JS_PATH.write_text(prefix + json.dumps(payload, ensure_ascii=False) + ';\n', encoding='utf-8')
    print(f'已打包 {len(added)} 张第五幕全新原版贴图 (总 img={len(img_map)}, assets.js={JS_PATH.stat().st_size // 1024} KB)')


if __name__ == '__main__':
    main()
