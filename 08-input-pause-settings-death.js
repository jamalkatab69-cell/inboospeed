/* =====================================================================
   08-input-pause-settings-death.js
   التحكم باللمس، الإيقاف المؤقت التلقائي، الإعدادات، والموت
   يُحمَّل بعد الملفات السابقة بالترتيب نفسه في index.html (كلها تشترك في النطاق العام).
   ===================================================================== */
'use strict';

/* ---------- التحكم ---------- */
let dragging = false, lastPX = 0; const keys = {};
let paused = false, cdLeft = 0, cdShown = 0, fromPause = false, hasDummy = false;
const settings = $('settings'), pausebox = $('pausebox'), cdEl = $('cd');
const capApp = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
function armBack(){ if (capApp || hasDummy) return; try { history.pushState({ fb: 1 }, ''); hasDummy = true; } catch(e){} }
function begin(){
  if (state === 'play') return;
  if (state === 'dead' && performance.now() - deadAt < 600) return;
  reset(); state = 'play'; panel.classList.add('hide'); Snd.click(); Snd.startMusic(); armBack();
}
function reset(){
  runCandy = 0; { const e = document.getElementById('candyN'); if (e) e.textContent = '0'; }
  t = 0; lastSwitch = 0; ball.x = ball.tx = LW/2; ball.d = 0;
  obstacles = []; spinners = []; trail = []; parts = []; rings = []; flash = 0; nextD = 280; shake = 0;
  holes = []; gates = []; lasers = []; knives = []; mazeNext = MAZE_FROM; pendRest = false; puD = PU_EVERY_M*UNITS_PER_METER; puBag = []; lastCut = -1e9; mazeBag = []; secNext = {}; secCool = 0; spinCool = 0; groups = 0; dashNext = (25 + Math.random()*20)*UNITS_PER_METER; ballR = BALL_R; sizeMul = 1; sizeT = 0; revT = 0;
  pickups = []; candies = []; bouncers = []; arenas = [];
  shield = false; invT = 0; slowT = 0; timeScale = 1; ghostT = 0; ghostMul = 1; ghostIT = 0; magT = 0; frzT = 0; mulT = 0; rewindOn = false; tO = 0; tM = 0; hist = []; curBiome = 0; zoom = 1; S = S0; camX = LW/2; lastEff = '';
  if (!BIOMES[0].schemes.includes(palIdx)) switchColor();
  bossD = BOSS_EVERY_M*UNITS_PER_METER; spawn();
}
addEventListener('pointerdown', e => { if (paused || cdLeft > 0) return; Snd.unlock(); dragging = true; lastPX = e.clientX; });
addEventListener('pointermove', e => {
  if (!dragging) return;
  ball.tx += (revT > 0 ? -1 : 1) * (e.clientX - lastPX) / S0 * cfg.sens; lastPX = e.clientX;
  ball.tx = Math.max(ballR, Math.min(LW-ballR, ball.tx));
});
addEventListener('pointerup', () => dragging = false);
addEventListener('pointercancel', () => dragging = false);
addEventListener('keydown', e => {
  keys[e.key] = true;
  if (e.key === 'Escape' || e.key === 'p' || e.key === 'P'){
    if (shop.classList.contains('open')){ closeShop(); return; }
    if (state === 'play' && !paused) pauseGame(); else if (pausebox.classList.contains('open')) resumeGame();
    return;
  }
  if (['ArrowLeft','ArrowRight','a','d',' ','Enter'].includes(e.key)) {
    e.preventDefault(); if (paused || cdLeft > 0) return; Snd.unlock();
    if (e.key===' '||e.key==='Enter'||state!=='play') begin();
  }
});
addEventListener('keyup', e => keys[e.key] = false);

/* ---------- الإيقاف المؤقت التلقائي ---------- */
function pauseGame(){
  if (state !== 'play' || paused) return;
  flushCandy();
  cdLeft = 0; cdEl.classList.remove('on'); dragging = false; paused = true; pausebox.classList.add('open'); armBack();
}
function startCountdown(){ cdLeft = 3; cdShown = 0; dragging = false; cdEl.classList.add('on'); last = performance.now(); Snd.resume(); }
function resumeGame(){ pausebox.classList.remove('open'); paused = false; startCountdown(); }
function autoPause(){ if (state === 'play' && !paused) pauseGame(); }
document.addEventListener('visibilitychange', () => {
  last = performance.now();
  if (document.hidden){ flushCandy(); autoPause(); Snd.suspend(); } else Snd.resume();
});
addEventListener('blur', autoPause);
addEventListener('pagehide', autoPause);
addEventListener('popstate', () => {          // زر الرجوع في أندرويد (TWA/متصفح)
  hasDummy = false;
  if (shop.classList.contains('open')) closeShop();
  else if (settings.classList.contains('open')) closeSettings();
  else if (pausebox.classList.contains('open')) resumeGame();
  else if (state === 'play') pauseGame();
  if (state === 'play' || paused) armBack();
});
if (capApp && capApp.addListener){            // عند التغليف بـ Capacitor
  capApp.addListener('backButton', () => {
    if (shop.classList.contains('open')) closeShop();
    else if (settings.classList.contains('open')) closeSettings();
    else if (pausebox.classList.contains('open')) resumeGame();
    else if (state === 'play') pauseGame();
    else if (capApp.exitApp) capApp.exitApp();
  });
  capApp.addListener('appStateChange', s => { if (!s.isActive) autoPause(); });
}

/* ---------- الإعدادات ---------- */
const store = {
  async load(){
    try { const v = LS.get('fb-record'); if (v) return JSON.parse(v); } catch(e){}
    return null;
  },
  async save(v){
    LS.set('fb-record', JSON.stringify(v));
  }
};
function renderRecord(){ $('recm').textContent = best.toFixed(1); }
store.load().then(r => { if (r){ best = Math.max(best, +r.m || 0); renderRecord(); } });
function saveCfg(){ LS.set('fb-cfg', JSON.stringify(cfg)); }
function applyLang(){
  document.documentElement.lang = cfg.lang; document.documentElement.dir = I18N[cfg.lang].dir || 'ltr';
  document.querySelectorAll('[data-i]').forEach(el => { el.textContent = tt(el.dataset.i); });
}
function syncUI(){
  for (const [id, k] of [['swMusic','music'],['swSfx','sfx'],['swVib','vib'],['swZoom','zoom'],['swStar','star']]) $(id).setAttribute('aria-checked', cfg[k] ? 'true' : 'false');
  $('rgSens').value = cfg.sens;
}
for (const [id, key] of [['swMusic','music'],['swSfx','sfx'],['swVib','vib'],['swZoom','zoom'],['swStar','star']]){
  $(id).addEventListener('click', () => {
    cfg[key] = !cfg[key]; syncUI(); saveCfg(); Snd.applyCfg(); Snd.click(); if (key === 'vib') vib(30);
  });
}
$('rgSens').addEventListener('input', e => { cfg.sens = +e.target.value; });
$('rgSens').addEventListener('change', saveCfg);
$('btnPolicy').hidden = !PRIVACY_URL;
$('btnPolicy').addEventListener('click', () => { try { window.open(PRIVACY_URL, '_blank'); } catch(e){} });
let rstArm = 0;
$('btnReset').addEventListener('click', () => {
  if (!rstArm){ rstArm = 1; $('btnReset').textContent = tt('sure'); setTimeout(() => { rstArm = 0; $('btnReset').textContent = tt('reset'); }, 3000); return; }
  rstArm = 0; best = 0; store.save({ m: 0 }); renderRecord(); $('btnReset').textContent = tt('reset'); Snd.click();
});
function openSettings(fp){
  fromPause = !!fp; paused = true; dragging = false; cdLeft = 0; cdEl.classList.remove('on');
  pausebox.classList.remove('open'); renderRecord(); syncUI(); settings.classList.add('open');
}
function closeSettings(){
  settings.classList.remove('open');
  if (fromPause){ fromPause = false; pausebox.classList.add('open'); return; }
  paused = false; last = performance.now();
  if (state === 'play') startCountdown();
}
const shop = $('shop');
function openShop(){
  paused = true; dragging = false; cdLeft = 0; cdEl.classList.remove('on'); pausebox.classList.remove('open'); buyArm = ''; refreshShop(); shop.classList.add('open');
}
function closeShop(){
  shop.classList.remove('open'); paused = false; last = performance.now(); if (state === 'play') startCountdown();
}
$('shopClose').addEventListener('click', () => { Snd.click(); closeShop(); });
$('close').addEventListener('click', () => { Snd.click(); closeSettings(); });
$('pResume').addEventListener('click', () => { Snd.click(); resumeGame(); });
$('pSet').addEventListener('click', () => { Snd.click(); openSettings(true); });
for (const el of [settings, pausebox, shop]) el.addEventListener('pointerdown', e => { e.stopPropagation(); Snd.unlock(); });
/* ---------- الموت ---------- */
const BURST_COLORS = ['#FF3B6B','#FFD41D','#4DFFBE','#5AB2FF','#C77DFF','#FF9D00','#7BF265','#FF2DD1','#00F7FF','#FFFFFF'];
let rings = [], flash = 0;
function die(){
  flushCandy(); state = 'dead'; deadAt = performance.now(); shake = 26; flash = .75; shield = false; slowT = 0; ghostT = 0; ghostIT = 0; magT = 0; frzT = 0; mulT = 0; rewindOn = false; Snd.stopMusic(); Snd.die(); vib([40, 30, 90]);
  const x = ball.x, d = ball.d, tc = trailColor(), cols = [...BURST_COLORS, tc, tc];
  for (let i=0;i<170;i++){                       // شرارات ملونة متوهجة
    const a = Math.random()*6.283, v = rand(90, 560);
    parts.push({ x, d, vx: Math.cos(a)*v, vd: Math.sin(a)*v, life: rand(.9, 1.8), dec: 1, sz: rand(.8, 2.4), dr: 2.1, c: pick(cols) });
  }
  for (let i=0;i<80;i++){                        // قصاصات ملونة تدور
    const a = Math.random()*6.283, v = rand(60, 360);
    parts.push({ x, d, vx: Math.cos(a)*v, vd: Math.sin(a)*v, life: rand(1.2, 2.2), dec: 1, sz: rand(1.5, 3.3), dr: 1.5,
      shape: 'r', rot: Math.random()*6.28, vr: rand(-10, 10), c: pick(cols) });
  }
  for (let i=0;i<14;i++){                        // شظايا سوداء من الكرة
    const a = Math.random()*6.283, v = rand(40, 220);
    parts.push({ x, d, vx: Math.cos(a)*v, vd: Math.sin(a)*v, life: 1.2, dec: 1, sz: rand(1.6, 3), dr: 2, shape: 'r', rot: Math.random()*6.28, vr: rand(-8,8), c: '#0a0a0a' });
  }
  rings = [ { x, d, r: 4, vr: 640, life: 1, w: 4, c: '#fff' }, { x, d, r: 4, vr: 440, life: 1, w: 5, c: pick(cols) },
            { x, d, r: 4, vr: 290, life: 1, w: 4, c: pick(cols) }, { x, d, r: 4, vr: 170, life: 1, w: 3, c: pick(cols) } ];
  const dist = meters(), record = dist > best && dist > 0;
  best = Math.max(best, dist); if (dist > 0) store.save({ m: best });
  $('ttl').innerHTML = '<span class="n">' + dist.toFixed(1) + '</span><span class="M">meter</span>';
  $('sub').textContent = record ? '♛' : ''; if (record) setTimeout(() => Snd.record(), 900);
  setTimeout(() => { if (state==='dead'){ panel.classList.remove('hide'); fxBurst(); } }, 850);
}
