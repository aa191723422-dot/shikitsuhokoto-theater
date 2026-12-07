#!/usr/bin/env python3
"""
Pack Act 1 + Act 2 assets (sprites, multi-depth deity & sealed slices, artifacts,
flashback CGs, Nariha/companion portraits, UI frames, BGMs) into asset/ + src/assets.js.
Preserves all existing Act 1 SFX entries in assets.js (rebuilt by build_cinematic_audio.py).
"""
import base64
import io
import json
import shutil
from pathlib import Path
from PIL import Image

SRC_DATA = Path(r'.\.gemini\antigravity\brain\febf7e8a-6a34-43b9-9b87-55638f343040\scratch\yaohu_unpack\Data')
PROJ = Path(r'.')
ASSET_DIR = PROJ / 'asset'
(ASSET_DIR / 'sprites').mkdir(parents=True, exist_ok=True)
(ASSET_DIR / 'sfx').mkdir(parents=True, exist_ok=True)
(ASSET_DIR / 'music').mkdir(parents=True, exist_ok=True)
(PROJ / 'src').mkdir(parents=True, exist_ok=True)


def img_to_data_uri(im: Image.Image) -> str:
    buf = io.BytesIO()
    im.save(buf, format='PNG', optimize=True)
    return 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode('ascii')


def copy_asset(rel: str, dst_sub: str, out_name: str) -> Path:
    src = SRC_DATA / rel
    if not src.exists():
        raise FileNotFoundError(f'Missing source asset: {src}')
    dst = ASSET_DIR / dst_sub / out_name
    shutil.copy2(src, dst)
    return dst


images = {}

# ========== ACT 1 CORE ASSETS ==========
# 1. Hero walk spritesheet: CharaChip/[0]shuji.png (120x224 = 3x4 of 40x56)
p_shuji = copy_asset('CharaChip/[0]shuji.png', 'sprites', 'hero_walk.png')
im_shuji = Image.open(p_shuji).convert('RGBA')
fw, fh = 40, 56
for row_idx, rname in [(3, 'up'), (0, 'down'), (1, 'left'), (2, 'right')]:
    for col in range(3):
        crop = im_shuji.crop((col * fw, row_idx * fh, (col + 1) * fw, (row_idx + 1) * fh))
        images[f'hero_{rname}_{col}'] = img_to_data_uri(crop)

# 2. Hero combat idle frames: Picture/move待機.png (720x100 = 6 frames of 120x100)
p_idle = copy_asset('Picture/move待機.png', 'sprites', 'hero_idle.png')
im_idle = Image.open(p_idle).convert('RGBA')
for i in range(6):
    images[f'hero_idle_{i}'] = img_to_data_uri(im_idle.crop((i * 120, 0, (i + 1) * 120, 100)))

# 3. Act 2 + Full Acting Hero action frames (damage, guard, item, cast, purify, tenchi, blue slash, win!)
p_dmg = copy_asset('Picture/moveダメージ.png', 'sprites', 'hero_dmg.png')
images['hero_dmg'] = img_to_data_uri(Image.open(p_dmg).convert('RGBA'))

p_dmg2 = copy_asset('Picture/moveダメージ2.png', 'sprites', 'hero_dmg2.png')
images['hero_dmg2'] = img_to_data_uri(Image.open(p_dmg2).convert('RGBA'))

p_win = copy_asset('Picture/move勝利.png', 'sprites', 'hero_win.png')
images['hero_win'] = img_to_data_uri(Image.open(p_win).convert('RGBA'))

p_item = copy_asset('Picture/move道具使用.png', 'sprites', 'hero_useitem.png')
images['hero_useitem'] = img_to_data_uri(Image.open(p_item).convert('RGBA'))

def pack_strip(rel: str, dst_name: str, key_prefix: str, frame_w: int = 120):
    p = copy_asset(rel, 'sprites', dst_name)
    im = Image.open(p).convert('RGBA')
    n = max(1, im.width // frame_w)
    for i in range(n):
        images[f'{key_prefix}_{i}'] = img_to_data_uri(im.crop((i * frame_w, 0, (i + 1) * frame_w, im.height)))

pack_strip('Picture/move敗北.png', 'hero_defeat.png', 'hero_kneel', 120)          # 10 frames!
pack_strip('Picture/move詠唱.png', 'hero_cast.png', 'hero_cast', 120)             # 2 frames
pack_strip('Picture/move防御.png', 'hero_guard.png', 'hero_guard', 120)           # 3 frames (Akahime)
pack_strip('Picture/move防御b.png', 'hero_guard_blue.png', 'hero_guard_blue', 120) # 3 frames (Tenhime)
pack_strip('Picture/move術発動.png', 'hero_cast_red.png', 'hero_cast_red', 120)     # 2 frames (Crimson Flame / Power Seal!)
pack_strip('Picture/move術発動3.png', 'hero_cast_green.png', 'hero_cast_green', 120) # 2 frames (Emerald Magatama)
pack_strip('Picture/move術発動2.png', 'hero_cast_blue.png', 'hero_cast_blue', 120)   # 2 frames (Azure Tenhime)
pack_strip('Picture/move淫気祓清.png', 'hero_purify.png', 'hero_purify', 120)       # 7 frames (Purify Tenhime!)
pack_strip('Picture/move天地一閃b.png', 'hero_tenchi.png', 'hero_tenchi', 120)      # 7 frames (Heaven-Earth Flash!)
pack_strip('Picture/move攻撃b.png', 'hero_atk_blue.png', 'hero_atk_blue', 120)      # 7 frames (Blue Slash)
pack_strip('Picture/move攻撃.png', 'hero_atk_red.png', 'hero_atk_red', 120)         # 7 frames (Red Slash)

# 3B. Companion & Master 4-direction animated CharaChips (Row 0=down, 1=left, 2=right, 3=up)
def pack_charachip(rel: str, dst_name: str, key_prefix: str):
    p = copy_asset(rel, 'sprites', dst_name)
    im = Image.open(p).convert('RGBA')
    cw, ch = im.width // 3, im.height // 4
    for row_idx, rname in [(0, 'down'), (1, 'left'), (2, 'right'), (3, 'up')]:
        for col in range(3):
            crop = im.crop((col * cw, row_idx * ch, (col + 1) * cw, (row_idx + 1) * ch))
            images[f'{key_prefix}_{rname}_{col}'] = img_to_data_uri(crop)

pack_charachip('CharaChip/[1]senko.png', 'actor_nariha.png', 'nariha')
pack_charachip('CharaChip/[4]ズイエツ.png', 'actor_zuietsu.png', 'zuietsu')
pack_charachip('CharaChip/[9]ギテン.png', 'actor_giten.png', 'giten')
pack_charachip('CharaChip/[9]スイ.png', 'actor_sui.png', 'sui')
pack_charachip('CharaChip/[B]青年.png', 'actor_youth.png', 'youth')
pack_charachip('CharaChip/[6]レンカ.png', 'actor_renka.png', 'renka')
pack_charachip('CharaChip/[C]侍女.png', 'actor_maid.png', 'maid')

# 3C. Great Spirit Tree 3D Prop (purified 霊樹B.png without purple corruption veins or disconnected side root blobs!)
p_tree = copy_asset('CharaChip/霊樹B.png', 'sprites', 'great_tree_sheet.png')
im_tree = Image.open(p_tree).convert('RGBA')
tbbox = im_tree.getbbox()
if tbbox:
    x0, y0, x1, y1 = tbbox
    im_tree = im_tree.crop((x0 + 58, y0, x1 - 58, y1))
images['great_tree'] = img_to_data_uri(im_tree)

for si in range(1, 7):
    p_sm = copy_asset(f'Picture/煙{chr(0xFF10 + si)}.png', 'sprites', f'smoke_{si-1}.png')
    images[f'smoke_{si-1}'] = img_to_data_uri(Image.open(p_sm).convert('RGBA'))

p_suc = copy_asset('Picture/敵技・吸引.png', 'sprites', 'fx_suction.png')
images['fx_suction'] = img_to_data_uri(Image.open(p_suc).convert('RGBA'))

# 4. Artifacts, Swords & Character Face Portraits (Act 1 + Act 2)
single_pics = [
    # Swords & Sacred Artifacts
    ('Picture/face：刀.png', 'sword_calm'),
    ('Picture/face：刀２.png', 'sword_miasma'),
    ('Picture/face：刀_天比売.png', 'sword_tenhime_glow'),
    ('Picture/face：刀_天比売2.png', 'sword_tenhime'),
    ('Picture/face：勾玉.png', 'magatama_calm'),
    ('Picture/face：勾玉B.png', 'magatama_glow'),
    ('Picture/face：宝鏡.png', 'mirror_calm'),
    ('Picture/face：宝鏡C.png', 'mirror_glow'),
    # Hero Portraits
    ('Picture/face：主人公.png', 'face_normal'),
    ('Picture/face：主人公_気付き.png', 'face_alert'),
    ('Picture/face：主人公_驚き.png', 'face_shock'),
    ('Picture/face：主人公_怒り.png', 'face_fierce'),
    ('Picture/face：主人公_困り.png', 'face_uneasy'),
    ('Picture/face：主人公_悲しみ.png', 'face_sad'),
    ('Picture/face：主人公_憤怒.png', 'face_angry'),
    ('Picture/face：主人公_照れ.png', 'face_smile'),
    ('Picture/face：主人公B_怒り.png', 'face_hero_tenhime'),
    ('Picture/face：主人公B_気付き.png', 'face_hero_tenhime_alert'),
    ('Picture/face：主人公B_喜び.png', 'face_hero_tenhime_smile'),
    # Act 2 Foreshadowing Companion & Master Portraits
    ('Picture/face：仙狐.png', 'face_nariha'),
    ('Picture/face：仙狐２.png', 'face_nariha_serious'),
    ('Picture/face：仙狐3.png', 'face_nariha_smug'),
    ('Picture/face：青年.png', 'face_youth_smile'),
    ('Picture/face：青年2.png', 'face_youth'),
    ('Picture/face：スイ_真顔.png', 'face_sui'),
    ('Picture/face：スイ_困り.png', 'face_sui_worried'),
    ('Picture/face：スイ_笑み.png', 'face_sui_smile'),
    ('Picture/face：ズイエツ.png', 'face_zuietsu'),
    ('Picture/face：ギテン_正気.png', 'face_giten'),
    ('Picture/face：レンカ_笑み.png', 'face_renka'),
    ('Picture/face：侍女.png', 'face_maid'),
    ('Picture/追_敵・ナリハ.png', 'nariha_full'),
    # Original 5 Finale Flashback Scenes
    ('Picture/決戦回想1.png', 'flashback_1'),
    ('Picture/決戦回想2.png', 'flashback_2'),
    ('Picture/決戦回想3.png', 'flashback_3'),
    ('Picture/決戦回想4.png', 'flashback_4'),
    ('Picture/決戦回想5.png', 'flashback_5'),
    # Backgrounds & UI
    ('Picture/神域・背景.png', 'bg_domain_tall'),
    ('Picture/戦闘背景・最終戦.png', 'bg_final'),
    ('SystemFile/Window_btl.png', 'win_btl'),
    ('SystemFile/Window_menu.png', 'win_menu'),
]
for rel, key in single_pics:
    p = copy_asset(rel, 'sprites', f'{key}.png')
    images[key] = img_to_data_uri(Image.open(p).convert('RGBA'))

# 5. Colossal Front-Facing Deity (Row 0 = Normal, Row 3 = Nariha Gold-White Sealed Form!)
p_deity_front = copy_asset('CharaChip/シキツホコト.png', 'sprites', 'deity_front_sheet.png')
im_df = Image.open(p_deity_front).convert('RGBA')
dw, dh = 338, 370

for col in range(3):
    # --- Normal Row 0 ---
    frame = im_df.crop((col * dw, 0, (col + 1) * dw, dh))
    images[f'deity_front_{col}'] = img_to_data_uri(frame)
    px = frame.load()
    back_serpents = Image.new('RGBA', (dw, dh), (0, 0, 0, 0))
    core_body = Image.new('RGBA', (dw, dh), (0, 0, 0, 0))
    emissive = Image.new('RGBA', (dw, dh), (0, 0, 0, 0))
    bpx, cpx, epx = back_serpents.load(), core_body.load(), emissive.load()

    for y in range(dh):
        for x in range(dw):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            sat = max(r, g, b) - min(r, g, b)
            is_flank_wing = (y < 205 and (x < 118 or x > 220)) and (sat < 45 or (r < 140 and g < 140 and b < 145))
            if is_flank_wing:
                bpx[x, y] = (r, g, b, a)
            else:
                cpx[x, y] = (r, g, b, a)
            if 115 <= y <= 265 and r > 185 and b > 105 and (r - g) > 75:
                epx[x, y] = (255, 85, 175, 255)
            elif 12 <= y <= 125 and r > 205 and g > 205 and b > 205:
                epx[x, y] = (230, 215, 235, 160)

    images[f'deity_back_{col}'] = img_to_data_uri(back_serpents)
    images[f'deity_core_{col}'] = img_to_data_uri(core_body)
    images[f'deity_emi_{col}'] = img_to_data_uri(emissive)

    # --- Sealed Row 3 (y = 3*dh .. 4*dh): Nariha's glowing gold-white seal talisman bands! ---
    sframe = im_df.crop((col * dw, 3 * dh, (col + 1) * dw, 4 * dh))
    images[f'deity_sealed_{col}'] = img_to_data_uri(sframe)
    spx = sframe.load()
    seal_emi = Image.new('RGBA', (dw, dh), (0, 0, 0, 0))
    sepx = seal_emi.load()
    for y in range(dh):
        for x in range(dw):
            r, g, b, a = spx[x, y]
            if a == 0:
                continue
            # Row 3 封印符文带颜色：高亮度暖金/白橙色 (r > 220, g > 145, r - b > 45 或极亮白金)
            if (r > 225 and g > 150 and (r - b) > 35) or (r > 240 and g > 230 and b > 190):
                sepx[x, y] = (255, 232, 165, 255)
    images[f'deity_seal_emi_{col}'] = img_to_data_uri(seal_emi)

# Side profile battle sprite (474x480) + serpent_head (for boss POV top shadow frame)
p_deity_side = copy_asset('Picture/敵・シキツホコト.png', 'sprites', 'deity_side.png')
im_ds = Image.open(p_deity_side).convert('RGBA')
images['deity_side'] = img_to_data_uri(im_ds)
images['serpent_head'] = img_to_data_uri(im_ds.crop((0, 0, 320, 170)))

# 6. ========== ACT 3 FULL COMBAT & SHIKIGAMI ASSETS ==========
def pack_nonempty_strip(rel: str, dst_name: str, key_prefix: str, cols: int, rows: int = 1, max_h: int = 0, tight: bool = False):
    p = copy_asset(rel, 'sprites', dst_name)
    im = Image.open(p).convert('RGBA')
    cw, ch = im.width // cols, im.height // rows
    idx = 0
    for r in range(rows):
        for c in range(cols):
            crop = im.crop((c * cw, r * ch, (c + 1) * cw, (r + 1) * ch))
            if crop.getbbox() is None:
                continue
            if tight:
                crop = crop.crop(crop.getbbox())
            if max_h > 0 and crop.height > max_h:
                nw = max(1, round(crop.width * max_h / crop.height))
                crop = crop.resize((nw, max_h), Image.Resampling.NEAREST)
            images[f'{key_prefix}_{idx}'] = img_to_data_uri(crop)
            idx += 1
    return idx

# 三大式神动态精灵（严格只打包非空有效帧！）
pack_nonempty_strip('Picture/式神・白蛇.png', 'shiki_snake.png', 'shiki_snake', 6, 1)    # 4 frames
pack_nonempty_strip('Picture/式神・狛犬.png', 'shiki_koma.png', 'shiki_koma', 6, 1)      # 5 frames
# 金乌专用净化打包：原图前 3 帧鸟体在 y=1..73，底部 y=90..94 带有 2D 站桩扁椭圆红棕地面影，飞行时极出戏，精准清除 y>=80 透明化！
p_kinu = copy_asset('Picture/式神・金烏.png', 'sprites', 'shiki_kinu.png')
im_kinu = Image.open(p_kinu).convert('RGBA')
kw, kh = im_kinu.width // 6, im_kinu.height
k_idx = 0
for kc in range(6):
    kcrop = im_kinu.crop((kc * kw, 0, (kc + 1) * kw, kh))
    if kcrop.getbbox() is None:
        continue
    if k_idx < 3:
        kpx = kcrop.load()
        for ky in range(80, kh):
            for kx in range(kw):
                kpx[kx, ky] = (0, 0, 0, 0)
    images[f'shiki_kinu_{k_idx}'] = img_to_data_uri(kcrop)
    k_idx += 1

# 美铃现影分身 + 19帧焰剑仙舞 + 居合姿势
pack_nonempty_strip('Picture/move現影2.png', 'hero_shadow_sheet.png', 'hero_shadow', 11, 1) # 11 frames
pack_nonempty_strip('Picture/move焔剣仙舞.png', 'hero_enbu_sheet.png', 'hero_enbu', 7, 3)   # 19 frames!

# 刀技、妖术、护法、式神技能特效帧（全部经亲眼核对真实行列数，绝不切歪！）
pack_nonempty_strip('Picture/move鎧断ち.png', 'fx_armor.png', 'fx_armor', 7, 1)
pack_nonempty_strip('Picture/move小手打ち.png', 'fx_wrist.png', 'fx_wrist', 7, 1)
pack_nonempty_strip('Picture/move切り返し.png', 'fx_counter.png', 'fx_counter', 4, 1)
pack_nonempty_strip('Picture/move切り返しb.png', 'hero_counter_blue.png', 'hero_counter_blue', 7, 2)  # 10帧青天刀反砍！
pack_nonempty_strip('Picture/move吸血エフェクト.png', 'fx_drain.png', 'fx_drain', 6, 1)
pack_nonempty_strip('Picture/move絡みつく.png', 'fx_bind.png', 'fx_bind', 6, 1)
pack_nonempty_strip('Picture/move斬撃エフェクト炎.png', 'fx_flame.png', 'fx_flame', 6, 1)
pack_nonempty_strip('Picture/move斬撃エフェクト炎２.png', 'fx_flame_vert.png', 'fx_flame_vert', 6, 1)
pack_nonempty_strip('Picture/move斬撃エフェクト炎大.png', 'fx_flame_big.png', 'fx_flame_big', 5, 1, max_h=220)
pack_nonempty_strip('Picture/技・狐火.png', 'fx_foxfire.png', 'fx_foxfire', 4, 1)
pack_nonempty_strip('Picture/技・散提灯.png', 'fx_lantern.png', 'fx_lantern', 7, 1)
pack_nonempty_strip('Picture/move天炎球.png', 'fx_meteor.png', 'fx_meteor', 3, 1, max_h=200)
pack_nonempty_strip('Picture/move天炎球b.png', 'fx_fireball.png', 'fx_fireball', 7, 1, max_h=200)
pack_nonempty_strip('Picture/技・治癒光.png', 'fx_heal.png', 'fx_heal', 3, 1)
pack_nonempty_strip('Picture/式神発動.png', 'shiki_seal_strip.png', 'shiki_seal', 2, 1)

# 敌方四季津穗琴全招式特效帧（精确行列切割：落雷3列/恶风6列/大杭突4列/白浊炮5列/潮津波6行！）
pack_nonempty_strip('Picture/敵技・稲妻.png', 'efx_thunder.png', 'efx_thunder', 3, 1)
pack_nonempty_strip('Picture/敵技・旋風鎌.png', 'efx_wind.png', 'efx_wind', 6, 1)
pack_nonempty_strip('Picture/敵技・大杭突２.png', 'efx_stake.png', 'efx_stake', 4, 1)
pack_nonempty_strip('Picture/敵技・白濁砲.png', 'efx_cannon.png', 'efx_cannon', 5, 1, max_h=200)
pack_nonempty_strip('Picture/敵技・潮津波.png', 'efx_tsunami.png', 'efx_tsunami', 1, 6, max_h=240)

# 单张精选第三幕原版神级技能/立绘/护符资产
act3_singles = [
    ('Picture/式神発動.png', 'shiki_seal', True, 0),
    ('Picture/move回復.png', 'fx_heal_spark', True, 0),
    ('Picture/move抜刀紫電p.png', 'hero_iaido_pose', False, 0),
    ('Picture/move抜刀紫電.png', 'fx_iaido_split', False, 0),
    ('Picture/move抜刀紫電2.png', 'fx_iaido_bolt', True, 260),
    ('Picture/move焔剣仙舞B.png', 'fx_enbu_star', True, 0),
    ('Picture/move衛獣の護咆.png', 'fx_roar', True, 0),
    ('Picture/技・硬化の紋.png', 'fx_buff_armor', True, 0),
    ('Picture/技・豪気の印.png', 'fx_buff_power', True, 0),
    ('Picture/技・霊命光.png', 'fx_reimei', True, 0),
    ('Picture/技・霊命光２.png', 'fx_reimei_ray', True, 0),
    ('Picture/破邪救君の日輪.png', 'fx_sun_ring', True, 300),
    ('Picture/破邪救君の日輪2.png', 'fx_sun_burst', False, 300),
    ('Picture/活命の暁光.png', 'fx_dawn_sun', False, 360),
    ('Picture/活命の暁光２.png', 'fx_dawn_ray', False, 360),
    ('Picture/敵技・歪みし平等.png', 'efx_equality', True, 260),
    ('Picture/敵技・白魔２.png', 'efx_blizzard', True, 160),
    ('Picture/face：レンカ_照笑み.png', 'face_renka_warm', False, 0),
]
for rel, key, do_tight, mh in act3_singles:
    p = copy_asset(rel, 'sprites', f'{key}.png')
    im = Image.open(p).convert('RGBA')
    if do_tight and im.getbbox():
        im = im.crop(im.getbbox())
    if mh > 0 and im.height > mh:
        nw = max(1, round(im.width * mh / im.height))
        im = im.resize((nw, mh), Image.Resampling.NEAREST)
    images[key] = img_to_data_uri(im)

# 单独精准切出仙界桃真正第 1 格 (0,0,90,70) 及其后 5 格橙金疗愈绽放星辉！
p_peach = copy_asset('Picture/moveアイテム＿仙界桃.png', 'sprites', 'fx_peach_sheet.png')
im_peach_full = Image.open(p_peach).convert('RGBA')
im_peach_cell = im_peach_full.crop((0, 0, 90, 70))
if im_peach_cell.getbbox():
    im_peach_cell = im_peach_cell.crop(im_peach_cell.getbbox())
im_peach_cell.save(ASSET_DIR / 'sprites' / 'fx_peach.png')
images['fx_peach'] = img_to_data_uri(im_peach_cell)
pw, ph = im_peach_full.width // 6, im_peach_full.height // 3
for si in range(1, 6):
    sc = im_peach_full.crop((si * pw, 0, (si + 1) * pw, ph))
    if sc.getbbox():
        sc = sc.crop(sc.getbbox())
    images[f'fx_peach_star_{si-1}'] = img_to_data_uri(sc)
# 修复 hero_shadow_idle：改用 move現影2.png 最后一帧完整灰白现影立绘（绝不再用原版仅含脚底空影的 move現影.png！）
images['hero_shadow_idle'] = images['hero_shadow_10']

# 四季津穗琴二阶段真身双翼（提取 敵・シキツホコト2.png 右侧狰狞骸骨蛇翼并左右对称镜像，彻底告别左侧平切边穿帮！）
p_p2 = copy_asset('Picture/敵・シキツホコト2.png', 'sprites', 'deity_p2_raw.png')
im_p2 = Image.open(p_p2).convert('RGBA')
wing_r = im_p2.crop((155, 0, im_p2.width, im_p2.height))
# 柔化左拼接缘 22px 防止生硬垂直线
wpx = wing_r.load()
for y in range(wing_r.height):
    for x in range(24):
        r, g, b, a = wpx[x, y]
        if a > 0:
            wpx[x, y] = (r, g, b, int(a * (x / 24.0)))
images['deity_p2_wing_r'] = img_to_data_uri(wing_r)
images['deity_p2_wing_l'] = img_to_data_uri(wing_r.transpose(Image.Transpose.FLIP_LEFT_RIGHT))

# 同时升级提取二阶段暴虐猩红自发光层（强化三首血瞳 + 躯体龟裂红脉！）
for col in range(3):
    frame = im_df.crop((col * dw, 0, (col + 1) * dw, dh))
    px = frame.load()
    p2_emi = Image.new('RGBA', (dw, dh), (0, 0, 0, 0))
    epx = p2_emi.load()
    for y in range(dh):
        for x in range(dw):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            if (r > 175 and (r - g) > 65) or (115 <= y <= 270 and r > 180 and b > 100 and (r - g) > 55):
                epx[x, y] = (255, 38, 92, 255)
            elif 12 <= y <= 130 and r > 200 and g > 190:
                epx[x, y] = (255, 110, 145, 195)
    images[f'deity_p2_emi_{col}'] = img_to_data_uri(p2_emi)

# 7. Copy High-Quality Real-Instrument BGM MP3s for Act 1, Act 2 & Act 3
bgm_copies = {
    'yomi2.mp3': 'BGM/エyomi2_offshaku_mixv2.mp3',
    'kohannomura.mp3': 'BGM/エkohannomura(狐・ラストev).mp3',
    'mother_wood.mp3': 'BGM/エm-art_MotherInWood(狐・森).mp3',
    'akatsuki.mp3': 'BGM/エakatsuki-japan.mp3',
    'wen_kamuy.mp3': 'BGM/エwen-kamuy2.mp3',
    'shinobi.mp3': 'BGM/マm-art_SHINOBI.mp3',
    'lonely_song.mp3': 'BGM/エm-art_LonelySong.mp3',
}
for dst_name, rel in bgm_copies.items():
    copy_asset(rel, 'music', dst_name)

# Preserve existing SFX dictionary in assets.js (managed by build_cinematic_audio.py)
js_out = PROJ / 'src' / 'assets.js'
existing_sfx = {}
if js_out.exists():
    raw = js_out.read_text(encoding='utf-8')
    pref = 'window.MV_ASSETS = '
    if pref in raw:
        old = json.loads(raw[raw.index(pref) + len(pref) : raw.rindex(';')])
        existing_sfx = old.get('sfx', {})

meta = {
    'hero_walk': {'w': 40, 'h': 56},
    'hero_idle': {'w': 120, 'h': 100},
    'deity_front': {'w': 338, 'h': 370},
    'deity_side': {'w': 474, 'h': 480},
}

payload = {
    'img': images,
    'sfx': existing_sfx,
    'meta': meta,
}
js_out.write_text('window.MV_ASSETS = ' + json.dumps(payload, ensure_ascii=False) + ';\n', encoding='utf-8')
print(f'Packed {len(images)} images, {len(existing_sfx)} SFX, {len(bgm_copies)} BGMs -> {js_out} ({js_out.stat().st_size // 1024} KB)')
