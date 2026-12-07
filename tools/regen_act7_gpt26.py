# tools/regen_act7_gpt26.py
# 使用 OpenAI gpt-image-2.6-sunburst (/v1/images/edits) 将第七幕全部 15 张 ED 插画升级为原生 2560x1440 剧场版水彩动漫原画
# API Key 严格从环境变量 OPENAI_API_KEY 读取，不在脚本中保存任何凭证。
import os
import sys
import json
import time
import base64
import subprocess
from concurrent.futures import ThreadPoolExecutor, as_completed
from PIL import Image

BASE_ASSETS = r"./asset/act7"
OUT_DIR = r"./work/act7_gpt26_preview"
MODEL = "gpt-image-2.6-sunburst"
SIZE = "2560x1440"

STYLE_GUIDE = (
    "Re-illustrate image 1 into a breathtaking, museum-grade Japanese anime theatrical film hand-painted watercolor "
    "storybook illustration (Kyoto Animation / Studio Ghibli / Makoto Shinkai feature-film artbook caliber), matching "
    "the ultra-refined delicate ink linework, transparent layered watercolor washes, luminous atmospheric sunlight, "
    "expressive sparkling anime eyes, silky hair strands, and rich painterly paper texture. "
    "Keep the EXACT camera angle, character positions, scale/height proportions, and key visual anchors of image 1 "
    "so it seamlessly fits the animated motion effects. "
    "For Mirei (the small golden-haired kitsune girl), ALWAYS keep her exact canonical traits: loose wavy golden hair "
    "with ONE glossy red coral bead tying a single side lock (NO braid, NO extra beads), pointed golden fox ears with "
    "white inner fluff, big fluffy golden fox tail with white tip, sage-green haori over white collar, vermilion-red "
    "pleated hakama, amber-gold eyes. No text, no watermarks, no frame borders, no signature."
)


def p_asset(rel: str) -> str:
    return os.path.join(BASE_ASSETS, rel).replace("\\", "/")


def call_gpt_edit(name: str, ref_paths: list, prompt: str, out_ext: str = "jpg", max_retries: int = 3):
    out_path = os.path.join(OUT_DIR, f"{name}.{out_ext}")
    if os.path.exists(out_path) and os.path.getsize(out_path) > 50_000:
        print(f"[SKIP] {name}.{out_ext} already exists", flush=True)
        return out_path

    api_key = os.environ.get("OPENAI_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError("Missing OPENAI_API_KEY environment variable")

    out_fmt = "png" if out_ext == "png" else "jpeg"
    tmp_json = os.path.join(OUT_DIR, f"_{name}_resp.json")

    for attempt in range(1, max_retries + 1):
        t0 = time.time()
        cmd = [
            "curl.exe", "-sS", "--max-time", "240", "-w", "\nHTTP:%{http_code}",
            "https://api.openai.com/v1/images/edits",
            "-H", f"Authorization: Bearer {api_key}",
            "-F", f"model={MODEL}",
            "-F", f"size={SIZE}",
            "-F", "quality=high",
            "-F", f"output_format={out_fmt}",
            "-F", f"prompt={prompt}",
            "-o", tmp_json,
        ]
        for rp in ref_paths:
            cmd.extend(["-F", f"image[]=@{rp}"])

        res = subprocess.run(cmd, capture_output=True, text=True)
        http_line = res.stdout.strip().splitlines()[-1] if res.stdout.strip() else ""
        elapsed = time.time() - t0
        try:
            with open(tmp_json, "r", encoding="utf-8") as f:
                data = json.load(f)
        except Exception as e:
            data = {"parse_error": str(e), "stderr": res.stderr.strip()}
        finally:
            try:
                if os.path.exists(tmp_json):
                    os.remove(tmp_json)
            except Exception:
                pass

        if "data" in data and data["data"] and data["data"][0].get("b64_json"):
            raw = base64.b64decode(data["data"][0]["b64_json"])
            tmp_out = out_path + ".tmp"
            with open(tmp_out, "wb") as fw:
                fw.write(raw)
            im = Image.open(tmp_out)
            sz = im.size
            im.close()
            os.replace(tmp_out, out_path)
            print(f"[OK] {name}.{out_ext} {sz} ({elapsed:.1f}s, try {attempt})", flush=True)
            return out_path

        err_msg = json.dumps(data, ensure_ascii=False)[:350]
        print(f"[WARN] {name} try {attempt} failed ({http_line}, {elapsed:.1f}s): {err_msg}", flush=True)
        if attempt < max_retries:
            time.sleep(5 * attempt)

    raise RuntimeError(f"Failed to generate {name} after {max_retries} attempts")


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    t_all = time.time()

    # Phase 1: 独立图片并发生成（包含 cg_face_01_lookup 作为四连拍锚定基准）
    phase1_jobs = [
        (
            "sh_01_wake", "jpg",
            [p_asset("shoushu/sh_01_wake.jpg"), p_asset("orig/face_hero.png"), p_asset("orig/face_nariha.png"), p_asset("orig/full_nariha.png")],
            STYLE_GUIDE + " Scene specifics: Under the sunlit emerald Great Spirit Tree with drifting golden feathers and warm god rays, on the left the graceful silver-white nine-tailed fox master Nariha (with white blossom and golden bell hair ornament, ethereal flowing white hair and luminous fluffy white tails) looks back with a gentle tender smile; on the right, Mirei cups a warm glowing golden foxfire wisp in both hands with a tearful, relieved gentle smile."
        ),
        (
            "sh_02_snow", "jpg",
            [p_asset("shoushu/sh_02_snow.jpg"), p_asset("orig/face_hero.png"), p_asset("orig/prop_akahime.png")],
            STYLE_GUIDE + " Scene specifics: STRICT GEOGRAPHY from image 1 — on the lower right sits the warm sunlit emerald-green forested Fox Shrine valley with vermilion torii and wooden shrine (ZERO snow on the shrine or green trees); on the left ridge trail, Mirei walks forward looking toward the distant snow-capped Western Mountains under blue sky with light drifting snow in the upper left air, holding the sheathed cursed crimson-black katana Akahime (with faint dark-crimson spirit wisps around the sheath)."
        ),
        (
            "sh_03_scroll", "jpg",
            [p_asset("shoushu/sh_03_scroll.jpg"), p_asset("orig/face_hero.png"), p_asset("orig/face_nariha.png"), p_asset("orig/full_nariha.png")],
            STYLE_GUIDE + " Scene specifics: Warm sunlit wooden veranda of the Fox Shrine framed by blooming pink cherry blossoms and drifting petals. Little child Mirei stands facing tall elegant silver-white nine-tailed fox master Nariha (wearing pink-vermilion floral kimono, white blossom & golden bell hairpin), gently holding hands with warm affection. On the lower-right low wooden desk lies an unrolled aged cream paper scroll with delicate abstract ink brush calligraphy strokes (no readable gibberish letters)."
        ),
        (
            "sh_05_zuietsu", "jpg",
            [p_asset("shoushu/sh_05_zuietsu.jpg"), p_asset("orig/face_hero.png"), p_asset("orig/face_zuietsu.png"), p_asset("orig/full_zuietsu.png")],
            STYLE_GUIDE + " Scene specifics: CRITICAL COMPOSITIONAL LOCK from image 1 — In a sunlit ancient mossy forest, the massive muscular wild ape-demon warrior Zuietsu (brown fur mane, tusks, red sash and dark brown hakama) swings his bone-hilted great cleaver blade powerfully across to the right, slicing through monstrous thorny dark-purple vines. Keep the blazing orange-white blade-vs-vine clash spark center at the EXACT same coordinates (right side, ~83% horizontal, ~53% vertical) as image 1! Behind him on the left, little Mirei stands safely protected, clutching her sheathed katana and looking up in awe."
        ),
        (
            "sh_06_renka", "jpg",
            [p_asset("shoushu/sh_06_renka.jpg"), p_asset("orig/face_hero.png"), p_asset("orig/face_renka_smile.png")],
            STYLE_GUIDE + " Scene specifics: Moonlit starry night on an exterior vermilion-railed wooden balcony overlooking a tranquil Kyoto lotus pond and distant silhouettes of traditional Japanese pagodas and pines under a bright full moon. Mirei (left) and tall graceful Renka (right, deep indigo-blue high ponytail tied with orange-gold ribbon, soft lavender-indigo bamboo-patterned kimono and plum hakama) face each other tenderly holding hands together with a soft warm glow between their palms and drifting petals."
        ),
        (
            "sh_07_forest", "jpg",
            [p_asset("shoushu/sh_07_forest.jpg"), p_asset("orig/face_hero.png"), p_asset("orig/face_sui_smile.png"), p_asset("orig/face_giten_smile.png"), p_asset("orig/full_giten.png"), p_asset("orig/prop_magatama.png")],
            STYLE_GUIDE + " Scene specifics: Inside the luminous emerald-green mystic deep forest bathed in emerald mist and fireflies. On the left stands the large warm-hearted tanuki forest guardian Giten (purple haori with red fur collar, gentle joyful smile) beside the tiny petite green-haired elf-eared tree spirit Sui (wearing a leafy emerald dress), who gently presents a glowing emerald jade magatama bead with both hands into Mirei's cupped hands on the right."
        ),
        (
            "cg_face_01_lookup", "png",
            [p_asset("cgs/cg_face_01_lookup.png"), p_asset("orig/face_hero.png")],
            STYLE_GUIDE + " Scene specifics: Cinematic emotional close-medium portrait of Mirei standing beneath the sunlit emerald Great Spirit Tree with golden morning sunbeams filtering through lush green leaves and drifting petals. Mirei gently tilts her head upward gazing forward with soft, wistful, slightly astonished amber-gold eyes and a quiet tender expression. Exact framing, pose, lighting, and hair/collar placement from image 1."
        ),
        (
            "cg_run_01", "png",
            [p_asset("cgs/cg_run_01.png"), p_asset("orig/face_hero_happy.png")],
            STYLE_GUIDE + " Scene specifics: Exhilarating dynamic side-tracking shot of Mirei sprinting joyfully through sunlit emerald forest shafts beneath ancient trees, kicking up sunlit dust and swirling green leaves, her golden hair, fluffy fox tail, sage-green haori, and crimson hakama streaming dramatically behind her as she runs forward with glistening tears of pure joy and a radiant wide smile."
        ),
        (
            "cg_run_02", "png",
            [p_asset("cgs/cg_run_02.png"), p_asset("orig/face_hero_happy.png")],
            STYLE_GUIDE + " Scene specifics: Moving cinematic over-the-shoulder rear-view POV shot: in the left foreground, Mirei runs forward with arms flung wide open, golden hair and fluffy white-tipped fox tail billowing toward the warm sunlit clearing beneath the massive ancient emerald Great Spirit Tree ahead, where her five companions (Giten, Sui, Nariha, Renka, and Zuietsu) stand waiting warmly to welcome her home."
        ),
        (
            "cg_run_03", "png",
            [p_asset("cgs/cg_run_03.png"), p_asset("orig/face_hero_happy.png"), p_asset("orig/full_nariha.png"), p_asset("orig/full_zuietsu.png"), p_asset("orig/full_giten.png"), p_asset("orig/face_renka_smile.png"), p_asset("orig/face_sui_smile.png")],
            STYLE_GUIDE + " Scene specifics: STRICT HEIGHT ORDER & POSES from image 1 (tallest to shortest: Zuietsu > Giten > Nariha > Renka > Mirei > Sui) standing in warm morning sunbeams beneath the Great Spirit Tree. Left to right: tall burly tanuki guardian Giten waving cheerfully; tiny green-haired leaf-dressed tree spirit Sui smiling beside Nariha; graceful silver-white nine-tailed fox master Nariha in pink-coral floral kimono smiling warmly; poised indigo-ponytail Renka in lavender kimono & purple hakama smiling gently; towering muscular ape-demon Zuietsu standing proudly with arms crossed and a fond smirk; and on the far right Mirei dashing happily toward them with arms spread wide."
        ),
        (
            "cg_family_hug", "png",
            [p_asset("cgs/cg_family_hug.png"), p_asset("orig/face_hero_happy.png"), p_asset("orig/full_nariha.png"), p_asset("orig/full_zuietsu.png"), p_asset("orig/full_giten.png"), p_asset("orig/face_renka_smile.png"), p_asset("orig/face_sui_smile.png")],
            STYLE_GUIDE + " Scene specifics: Heartwarming theatrical finale group hug beneath golden morning sunbeams and swirling green leaves under the Great Spirit Tree. Center: silver-white nine-tailed fox master Nariha warmly embraces Mirei (eyes closed in tearful bliss) tightly in her arms, while tiny green-haired tree spirit Sui hugs happily against them on the lower left, graceful indigo-ponytail Renka leans in lovingly on the right placing her gentle hand on Mirei, and behind them tall joyful Giten (left) and towering beaming Zuietsu (right) laugh warmly over everyone. Exact composition and height hierarchy from image 1."
        ),
    ]

    print(f"=== Phase 1: 并发重绘 {len(phase1_jobs)} 张插画 (model={MODEL}, size={SIZE}) ===", flush=True)
    with ThreadPoolExecutor(max_workers=4) as ex:
        futs = {ex.submit(call_gpt_edit, name, refs, prompt, ext): name for (name, ext, refs, prompt) in phase1_jobs}
        for fut in as_completed(futs):
            nm = futs[fut]
            fut.result()

    # Phase 2: 以刚刚全新生成的 GPT-2.6 cg_face_01_lookup.png 为绝对背景/机位锚点，零抖动并发生成表情连拍 02 / 03 / 04！
    anchor_face01 = os.path.join(OUT_DIR, "cg_face_01_lookup.png").replace("\\", "/")
    phase2_jobs = [
        (
            "cg_face_02_surprise", "png",
            [anchor_face01, p_asset("cgs/cg_face_02_surprise.png")],
            "Using image 1 as the EXACT pixel-locked base frame (keep the background Great Spirit Tree, golden sunbeams, drifting leaves, camera framing, Mirei's head angle, hair locks, single red coral bead, fox ears, tail, and sage-green haori 100% IDENTICAL to image 1), change ONLY Mirei's facial expression to match image 2: her amber-gold eyes widen gently with sparkling tears of joyful disbelief and her lips part softly in breathless amazement."
        ),
        (
            "cg_face_03_closeeyes", "png",
            [anchor_face01, p_asset("cgs/cg_face_03_closeeyes.png")],
            "Using image 1 as the EXACT pixel-locked base frame (keep the background Great Spirit Tree, golden sunbeams, drifting leaves, camera framing, Mirei's head position, hair locks, single red coral bead, fox ears, tail, and sage-green haori 100% IDENTICAL to image 1), change ONLY Mirei's facial expression to match image 3: her eyes close softly in deep relief and warmth with glistening tears on her lashes and a serene, tender gentle smile."
        ),
        (
            "cg_face_04_smile", "png",
            [anchor_face01, p_asset("cgs/cg_face_04_smile.png")],
            "Using image 1 as the EXACT pixel-locked base frame (keep the background Great Spirit Tree, golden sunbeams, drifting leaves, camera framing, Mirei's head position, hair locks, single red coral bead, fox ears, tail, and sage-green haori 100% IDENTICAL to image 1), change ONLY Mirei's facial expression to match image 4: her sparkling amber-gold eyes open wide filled with bright joyful warmth and her mouth opens into a radiant, heartfelt relieved smile with soft happy tears."
        ),
    ]

    print(f"=== Phase 2: 锁帧零抖动并发生成 M12 晨光表情连拍 (3 张) ===", flush=True)
    with ThreadPoolExecutor(max_workers=3) as ex:
        futs = {ex.submit(call_gpt_edit, name, refs, prompt, ext): name for (name, ext, refs, prompt) in phase2_jobs}
        for fut in as_completed(futs):
            fut.result()

    print(f"\n全部 15 张 GPT-Image-2.6-Sunburst (2560x1440) 插画生成完成！总耗时 {time.time()-t_all:.1f}s", flush=True)


if __name__ == "__main__":
    main()
