// tools/frames.cjs — 零 npm 依赖！使用本地 Chrome CDP + Node 24 原生 WebSocket 抽取第一幕 16 张关键帧静帧
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const actArg = process.argv.find((a) => a.startsWith('--act='));
const ACT = actArg ? parseInt(actArg.split('=')[1], 10) : 0;
const burstArg = process.argv.find((a) => a.startsWith('--burst='));
const outSubArg = process.argv.find((a) => a.startsWith('--out='));
const PROJ = path.resolve(__dirname, '..');
const rawOut = outSubArg ? outSubArg.split('=')[1] : null;
const OUT_DIR = rawOut
  ? (path.isAbsolute(rawOut) ? rawOut : path.join(PROJ, 'work', rawOut))
  : path.join(PROJ, 'work', ACT === 0 ? 'frames_full' : (ACT === 1 ? 'frames' : `frames_act${ACT}`));
fs.mkdirSync(OUT_DIR, { recursive: true });

const CHROME_PATHS = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
];
const CHROME = CHROME_PATHS.find((p) => fs.existsSync(p));
if (!CHROME) {
  console.error('未找到 Chrome/Edge 可执行文件');
  process.exit(1);
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.mp3': 'audio/mpeg',
  '.json': 'application/json',
};

function startStaticServer() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
      const fp = path.join(PROJ, rel);
      if (!fp.startsWith(PROJ) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(fp).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Cache-Control': 'no-store',
      });
      fs.createReadStream(fp).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => {
      resolve({ server: srv, port: srv.address().port });
    });
  });
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

class CDPClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.id = 0;
    this.pending = new Map();
    this.logs = [];
  }
  connect() {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(this.wsUrl);
      this.ws.addEventListener('open', () => resolve());
      this.ws.addEventListener('error', (e) => reject(e));
      this.ws.addEventListener('message', (ev) => {
        const msg = JSON.parse(ev.data.toString());
        if (msg.id && this.pending.has(msg.id)) {
          const { resolve, reject } = this.pending.get(msg.id);
          this.pending.delete(msg.id);
          if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
          else resolve(msg.result);
        } else if (msg.method === 'Runtime.consoleAPICalled') {
          const txt = (msg.params.args || []).map((a) => a.value || a.description || '').join(' ');
          this.logs.push(`[console.${msg.params.type}] ${txt}`);
          if (msg.params.type === 'error') console.error('[PAGE ERROR]', txt);
        } else if (msg.method === 'Runtime.exceptionThrown') {
          const d = msg.params.exceptionDetails || {};
          const txt = (d.exception && d.exception.description) || d.text || 'Exception';
          this.logs.push(`[exception] ${txt}`);
          console.error('[PAGE EXCEPTION]', txt);
        }
      });
    });
  }
  send(method, params) {
    return new Promise((resolve, reject) => {
      const id = ++this.id;
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params: params || {} }));
    });
  }
  async evalJS(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (res.exceptionDetails) {
      throw new Error(
        (res.exceptionDetails.exception && res.exceptionDetails.exception.description) ||
          res.exceptionDetails.text
      );
    }
    return res.result ? res.result.value : undefined;
  }
  close() {
    try { this.ws.close(); } catch (_) {}
  }
}

async function waitForCDP(debugPort) {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${debugPort}/json/list`);
      if (r.ok) {
        const list = await r.json();
        const page = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
        if (page) return page.webSocketDebuggerUrl;
      }
    } catch (_) {}
    await sleep(150);
  }
  throw new Error('等待 Chrome CDP 超时');
}

async function main() {
  const { server, port } = await startStaticServer();
  const debugPort = 9222 + Math.floor(Math.random() * 500);
  const tmpBase = path.isAbsolute(rawOut || '') ? path.dirname(OUT_DIR) : os.tmpdir();
  fs.mkdirSync(tmpBase, { recursive: true });
  const userDataDir = fs.mkdtempSync(path.join(tmpBase, 'mv-chrome-'));

  const targetUrl = `http://127.0.0.1:${port}/index.html?render=1&act=${ACT}&w=1280&h=720`;
  console.log('启动无头 Chrome:', CHROME);
  console.log('渲染地址:', targetUrl);

  const chromeProc = spawn(
    CHROME,
    [
      '--headless=new',
      `--remote-debugging-port=${debugPort}`,
      `--user-data-dir=${userDataDir}`,
      '--window-size=1280,720',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--use-gl=angle',
      '--use-angle=d3d11',
      '--disable-gpu-sandbox',
      '--no-first-run',
      '--no-default-browser-check',
      targetUrl,
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] }
  );

  let stderrBuf = '';
  chromeProc.stderr.on('data', (d) => {
    stderrBuf += d.toString();
  });

  let cdp = null;
  try {
    const wsUrl = await waitForCDP(debugPort);
    cdp = new CDPClient(wsUrl);
    await cdp.connect();
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 720,
      deviceScaleFactor: 1,
      mobile: false,
    });

    // 等待 MV.ready === true
    let ready = false;
    for (let i = 0; i < 80; i++) {
      const st = await cdp.evalJS('({ ready: !!(window.MV && window.MV.ready), error: window.MV && window.MV.error })');
      if (st && st.error) throw new Error('页面初始化错误: ' + st.error);
      if (st && st.ready) {
        ready = true;
        break;
      }
      await sleep(120);
    }
    if (!ready) throw new Error('等待 MV.ready 超时');

    // 清空旧静帧避免混淆
    for (const old of fs.readdirSync(OUT_DIR)) {
      if (old.endsWith('.png')) fs.unlinkSync(path.join(OUT_DIR, old));
    }

    const timesByAct = {
      0: [
        { t: 4.75,   tag: '01_s01_door_turn' },
        { t: 18.8,   tag: '02_s02_sword_vibe' },
        { t: 35.1,   tag: '03_s03_stagger_back' },
        { t: 46.5,   tag: '04_s04_emerge_claws' },
        { t: 64.6,   tag: '05_s05_full_reveal' },
        { t: 68.8,   tag: '06_s06_boss_pov' },
        { t: 78.2,   tag: '07_s07_forest_gift' },
        { t: 82.8,   tag: '08_s07_forest_giten' },
        { t: 90.8,   tag: '09_s08_magatama_up' },
        { t: 95.35,  tag: '10_s08_guard_brace' },
        { t: 96.35,  tag: '11_s08_knockback_air' },
        { t: 102.5,  tag: '12_s09_kneel_suction' },
        { t: 112.2,  tag: '12b_s09_peak_mist' },
        { t: 118.4,  tag: '13_s10_forest_pace' },
        { t: 123.6,  tag: '14_s10_nariha_enter' },
        { t: 128.8,  tag: '15_s10_nariha_quote' },
        { t: 135.8,  tag: '16_s11_seal_explode' },
        { t: 140.4,  tag: '17_s11_hero_standup' },
        { t: 145.5,  tag: '18_s12_nariha_ring' },
        { t: 151.4,  tag: '19_s12_snow_walk' },
        { t: 155.8,  tag: '20_s12_snow_implant' },
        { t: 168.0,  tag: '21_s13_jump_afterimg' },
        { t: 171.4,  tag: '22_s13_jade_hover' },
        { t: 178.4,  tag: '23_s13_mirror_beam' },
        { t: 188.55, tag: '24_s14_tenhime_clear' },
        { t: 194.45, tag: '25_s14_tenchi_dash' },
        { t: 195.45, tag: '26_s14_tenchi_cleave' },
        { t: 197.4,  tag: '26b_s14_mist_gone' },
        { t: 199.4,  tag: '27_s14_chain_break' },
        { t: 209.6,  tag: '28_s14_battle_ready' },
      ],
      1: [
        { t: 1.6,   tag: '01_door_open' },
        { t: 4.6,   tag: '02_door_shut' },
        { t: 9.5,   tag: '03_walk_hall' },
        { t: 14.5,  tag: '04_fog_creep' },
        { t: 18.8,  tag: '05_sword_vibe' },
        { t: 25.8,  tag: '06_step1_far' },
        { t: 30.8,  tag: '07_step2_mid' },
        { t: 35.8,  tag: '08_step3_close' },
        { t: 41.5,  tag: '09_emerge_base' },
        { t: 46.5,  tag: '10_emerge_claws' },
        { t: 51.2,  tag: '11_emerge_eyes' },
        { t: 53.2,  tag: '12_tilt_low' },
        { t: 56.8,  tag: '13_tilt_mid' },
        { t: 60.2,  tag: '14_tilt_crown' },
        { t: 64.6,  tag: '15_full_reveal' },
        { t: 68.5,  tag: '16_boss_pov' },
      ],
      2: [
        { t: 3.6,   tag: '01_tree_flashback' },
        { t: 7.2,   tag: '02_magatama_try' },
        { t: 9.4,   tag: '03_miasma_surge' },
        { t: 15.2,  tag: '04_kneel_drain' },
        { t: 22.8,  tag: '05_memory_friends' },
        { t: 26.8,  tag: '06_memory_renka' },
        { t: 38.2,  tag: '07_nariha_forest' },
        { t: 47.6,  tag: '08_snow_implant' },
        { t: 50.6,  tag: '09_seal_shatter' },
        { t: 53.6,  tag: '10_hero_resolve' },
        { t: 57.5,  tag: '11_jade_rise' },
        { t: 61.8,  tag: '12_mirror_beam' },
        { t: 69.8,  tag: '13_tenhime_pillar' },
        { t: 73.4,  tag: '14_blue_slash' },
        { t: 77.8,  tag: '15_chain_break' },
        { t: 84.2,  tag: '16_battle_ui_ready' },
      ],
      3: [
        { t: 1.25,   tag: '01_s15_run_clean' },
        { t: 3.15,   tag: '02_s15_air_charge' },
        { t: 3.45,   tag: '03_s15_cleave_invert' },
        { t: 3.72,   tag: '04_s15_cleave_land' },
        { t: 5.90,   tag: '05_s15_counter_1' },
        { t: 6.20,   tag: '06_s15_counter_2' },
        { t: 8.64,   tag: '07_s15_armor_shatter' },
        { t: 11.40,  tag: '08_s15_foxfire_hero' },
        { t: 14.85,  tag: '09_s16_bolt_dodge' },
        { t: 17.65,  tag: '10_s16_wind_guard' },
        { t: 18.60,  tag: '11_s16_pov1_parry' },
        { t: 19.32,  tag: '12_s16_wind_cleave' },
        { t: 21.58,  tag: '13_s16_stake_sonic' },
        { t: 23.52,  tag: '14_s16_snake_hero' },
        { t: 26.55,  tag: '15_s16_meteor_hold' },
        { t: 27.60,  tag: '16_s16_meteor_boom' },
        { t: 33.40,  tag: '17_s16_koma_7pillars' },
        { t: 38.80,  tag: '18_s17_88pct_kneel' },
        { t: 45.50,  tag: '19_s17_kyoto_clean' },
        { t: 52.80,  tag: '20_s17_kinu_with_hero' },
        { t: 55.45,  tag: '21_s18_solar_sun' },
        { t: 58.24,  tag: '22_s18_purify_cleave' },
        { t: 61.55,  tag: '23_s18_shadow_rise' },
        { t: 63.42,  tag: '24_s18_dual_slash' },
        { t: 66.00,  tag: '25_s18_iaido_prep' },
        { t: 66.54,  tag: '26_s18_iaido_bolt_cut' },
        { t: 67.12,  tag: '27_s18_iaido_front_both' },
        { t: 70.65,  tag: '28_s18_enbu_start' },
        { t: 71.16,  tag: '29_s18_enbu_cut1_L' },
        { t: 71.56,  tag: '30_s18_enbu_cut2_B' },
        { t: 71.96,  tag: '31_s18_enbu_cut3_U' },
        { t: 73.38,  tag: '32_s18_enbu_accel' },
        { t: 74.18,  tag: '33_s18_enbu_star_still' },
        { t: 74.74,  tag: '34_s18_enbu_finish_cut' },
        { t: 88.20,  tag: '35_s19_tsunami_hero' },
        { t: 97.10,  tag: '36_s20_peach_fixed' },
        { t: 99.60,  tag: '37_s20_reimei_heal' },
        { t: 105.34, tag: '38_s20_counter_hero' },
        { t: 111.08, tag: '39_s20_kinu_claw_hero' },
        { t: 116.50, tag: '40_s20_2nd_run_clean' },
        { t: 122.40, tag: '41_s21_void_kinu_guard' },
        { t: 130.33, tag: '42_s21_fatal_invert' },
        { t: 137.20, tag: '43_s21_gray_kinu_rise' },
      ],
      4: [
        { t: 2.20,   tag: '01_m401_sword_crimson' },
        { t: 7.40,   tag: '02_m401_boss_verdict' },
        { t: 12.60,  tag: '03_m401_wave_99pct' },
        { t: 15.30,  tag: '04_m402_gold_select' },
        { t: 17.50,  tag: '05_m402_kinu_dive' },
        { t: 18.50,  tag: '06_m402_shield_land' },
        { t: 21.65,  tag: '07_m402_ots_spear_hit' },
        { t: 25.80,  tag: '08_m402_side_crack' },
        { t: 30.80,  tag: '09_m403_renka_stone' },
        { t: 35.60,  tag: '10_m403_crane_ascend' },
        { t: 37.65,  tag: '11_m403_apex_charge' },
        { t: 39.80,  tag: '12_m404_dawn_sun_rays' },
        { t: 44.50,  tag: '13_m404_hall_purged' },
        { t: 49.60,  tag: '14_m404_heal_pink_fade' },
        { t: 54.40,  tag: '15_m404_pure_restored' },
        { t: 59.80,  tag: '16_m405_kinu_lookback' },
        { t: 62.60,  tag: '17_m405_kinu_exhausted' },
        { t: 64.90,  tag: '18_m405_last_feather' },
        { t: 67.20,  tag: '19_m405_blade_reborn' },
        { t: 71.25,  tag: '20_m406_ui_rewind' },
        { t: 72.75,  tag: '21_m406_hero_standup' },
        { t: 75.80,  tag: '22_m406_pov_wake_open' },
        { t: 79.40,  tag: '23_m406_draw_blade' },
        { t: 83.40,  tag: '24_m407_bluegold_vortex' },
        { t: 87.60,  tag: '25_m407_boss_pov_shock' },
        { t: 91.20,  tag: '26_m407_standoff_point' },
        { t: 93.45,  tag: '27_m407_final_charge' },
      ],
      5: [
        { t: 1.18,   tag: '01_m501_sever_tentacle' },
        { t: 2.45,   tag: '02_m501_run_tentacle' },
        { t: 3.18,   tag: '03_m501_zankon_hitstop' },
        { t: 5.35,   tag: '04_m501_slap_skid' },
        { t: 12.60,  tag: '05_m502_rage_ambush_hero' },
        { t: 15.65,  tag: '06_m502_burst_shatter' },
        { t: 20.50,  tag: '07_m502_golden_shadow' },
        { t: 24.40,  tag: '08_m503_rock_tent_press' },
        { t: 26.08,  tag: '09_m503_parry_clang' },
        { t: 26.85,  tag: '10_m503_shadow_cut_rock' },
        { t: 28.24,  tag: '11_m503_cross_slash_1' },
        { t: 31.14,  tag: '12_m503_dual_x_finish' },
        { t: 36.85,  tag: '13_m504_grab_shadow_bolt' },
        { t: 38.55,  tag: '14_m504_pov_parry_bolt' },
        { t: 39.42,  tag: '15_m504_free_shadow_cut' },
        { t: 40.09,  tag: '16_m504_shiden_invert' },
        { t: 40.55,  tag: '17_m504_shiden_return' },
        { t: 47.48,  tag: '18_m505_cut_ice_spear1' },
        { t: 49.28,  tag: '19_m505_dual_cut_spears' },
        { t: 53.70,  tag: '20_m505_koma_snake_save' },
        { t: 56.10,  tag: '21_m505_guren_kinu_both' },
        { t: 57.80,  tag: '22_m505_guren_supernova' },
        { t: 59.80,  tag: '23_m505_clash_side_wide' },
        { t: 62.20,  tag: '24_m505_clash_push_45' },
        { t: 63.45,  tag: '25_m505_guren_boom_wing' },
        { t: 65.70,  tag: '26_m505_shiki_despawn' },
        { t: 67.80,  tag: '27_m506_boss_pov_6tent' },
        { t: 73.45,  tag: '28_m506_armor_shatter' },
        { t: 80.20,  tag: '29_m507_ryumyaku_charge' },
        { t: 83.80,  tag: '30_m507_abyss_cannon' },
        { t: 86.90,  tag: '31_m508_shadow_merge' },
        { t: 90.06,  tag: '32_m508_vacuum_0db' },
        { t: 91.35,  tag: '33_m508_vwedge_split' },
        { t: 92.80,  tag: '34_m508_pierce_deity' },
        { t: 95.56,  tag: '35_m508_sheathe_cut1_sil' },
        { t: 95.75,  tag: '35b_m508_sheathe_cut2_low' },
        { t: 95.92,  tag: '35c_m508_sheathe_cut3_core' },
        { t: 96.18,  tag: '36_m508_split_and_stamp' },
        { t: 112.00, tag: '37_m509_win_smile' },
        { t: 116.30, tag: '38_m509_quake_omen' },
      ],
      6: [
        // 1) 第一幕：正常入社→精神污染→暗影Boss三段次元闪现与神谕字幕
        { t: 3.00,    tag: '01_a1_normal_entry' },
        { t: 21.44,   tag: '02_a1_psych_glitch_eye' },
        { t: 41.15,   tag: '03_a1_boss_dark_blink1' },
        { t: 48.60,   tag: '04_a1_boss_oracle_tag' },
        { t: 68.50,   tag: '05_a1_boss_mother_dlg' },
        // 2) 第三幕：3处高空穿大门修复验证 + Boss POV双旋风金乌轰开右道×美铃跃至身后穿过3连帧！
        { t: 246.70,  tag: '06_a3_meteor_fix_nodoor' },
        { t: 349.10,  tag: '07_a3_kinu1_fix_nodoor' },
        { t: 361.90,  tag: '08_a3_bpov_jump_right' },
        { t: 362.50,  tag: '09_a3_bpov_behind_kinu' },
        { t: 363.20,  tag: '10_a3_bpov_pass_right_gap' },
        { t: 381.40,  tag: '11_a3_kinu2_fix_nodoor' },
        // 3) 第四幕：用户截图 7:44 (464s) 晓光穿木门根治铁证 + 交界③无缝对齐
        { t: 464.00,  tag: '12_a4_7m44_dawn_fix' },
        { t: 466.20,  tag: '13_a4_7m46_dawn_clear' },
        { t: 514.00,  tag: '14_seam3_before_act4' },
        { t: 514.20,  tag: '15_seam3_after_act5' },
        // 4) 第五幕 V6.0（偏移 +514.10s，192s 史诗加长版 · 11.60s起全程《雪華繚乱》一燃到底！）
        { t: 523.50,  tag: '16_a5_tentacles_lunge' },
        { t: 526.20,  tag: '17_a5_burst_snowblooms' },
        { t: 532.00,  tag: '18_a5_boss_pov_shock' },
        { t: 537.40,  tag: '19_a5_belief_shadow_call' },
        { t: 547.30,  tag: '20_a5_dual_slash_combo' },
        { t: 551.90,  tag: '21_a5_helm_breaker' },
        { t: 561.35,  tag: '22_a5_parry_rush_wide' },
        { t: 562.65,  tag: '23_a5_parry_hero_pov' },
        { t: 566.20,  tag: '24_a5_dual_x_cross' },
        { t: 583.40,  tag: '25_a5_shiden_return' },
        { t: 593.50,  tag: '26_a5_miasma_chains' },
        { t: 597.00,  tag: '27_a5_bond_nariha_cutin' },
        { t: 598.90,  tag: '28_a5_bond_renka_cutin' },
        { t: 601.35,  tag: '29_a5_chain_shatter_boom' },
        { t: 603.88,  tag: '30_a5_12hit_dance_blur' },
        { t: 606.75,  tag: '31_a5_12hit_dance_finish' },
        { t: 618.50,  tag: '32_a5_koma_snake_bond' },
        { t: 629.50,  tag: '33_a5_dual_charge_45deg' },
        { t: 635.20,  tag: '34_a5_beam_clash_tug' },
        { t: 642.60,  tag: '35_a5_supernova_blast_sep' },
        { t: 659.60,  tag: '36_a5_shadow_merge_nobeam' },
        { t: 667.10,  tag: '37_a5_slowmo_cannon_mid' },
        { t: 676.26,  tag: '38_a5_vacuum_0db_eye' },
        { t: 677.90,  tag: '39_a5_snowblooms_split' },
        { t: 683.60,  tag: '40_a5_boss_split_nopillar' },
      ],
    };
    let times = timesByAct[ACT] || timesByAct[0];
    if (burstArg) {
      // 支持 --burst=t0:t1:step:tag;t0:t1:step:tag 高频动作连拍！
      times = [];
      const specs = burstArg.slice('--burst='.length).split(';').filter(Boolean);
      let seq = 1;
      for (const sp of specs) {
        const [s0, s1, sStep, tag] = sp.split(':');
        const t0 = parseFloat(s0), t1 = parseFloat(s1), step = Math.max(0.02, parseFloat(sStep || '0.08'));
        const lbl = tag || 'burst';
        for (let tt = t0; tt <= t1 + 1e-5; tt += step) {
          times.push({ t: Number(tt.toFixed(3)), tag: `${String(seq).padStart(2, '0')}_${lbl}` });
          seq++;
        }
      }
    }

    for (const item of times) {
      const dataUrl = await cdp.evalJS(`window.MV.exportFrame(${item.t}, 'png')`);
      const b64 = dataUrl.split(',')[1];
      const outPath = path.join(OUT_DIR, `${item.tag}_t${item.t.toFixed(3)}.png`);
      fs.writeFileSync(outPath, Buffer.from(b64, 'base64'));
      console.log(`已渲染静帧: ${path.basename(outPath)}`);
    }

    if (cdp.logs.length > 0) {
      console.log('页面日志:\n' + cdp.logs.join('\n'));
    }
    console.log(`全部 ${times.length} 张关键帧渲染完成！`);
  } finally {
    if (cdp) cdp.close();
    try { chromeProc.kill(); } catch (_) {}
    server.close();
    await sleep(300);
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }
}

main().catch((err) => {
  console.error('渲染静帧失败:', err);
  process.exit(1);
});
