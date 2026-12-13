/* =====================================================================
   06-powerups-crushers-bouncers.js
   القدرات (الدرع، البطء، الإعادة)، جدران السحق، والكرات المرتدة
   يُحمَّل بعد الملفات السابقة بالترتيب نفسه في index.html (كلها تشترك في النطاق العام).
   ===================================================================== */
'use strict';

/* ---------- ميزات جديدة: قدرات، بوابات انتقال، جدران سحق، كرات ترتد ---------- */
let pickups = [], bouncers = [], arenas = [];
let shield = false, invT = 0, slowT = 0, timeScale = 1;
const K_SPD = SPEED_STEP/(SPEED_STEP_M*UNITS_PER_METER);
const arriveT = d => Math.log(1 + K_SPD*d)/(K_SPD*SPEED_START);   // الزمن المتوقع لوصول الكرة إلى المسافة d (سرعة الكرة معروفة مسبقاً)
const biomeOf = d => BIOMES[biomeIdx(d/UNITS_PER_METER)];
const ri = (a, b) => a + Math.floor(Math.random()*(b - a + 1));

const PU_W = [['shield',.4],['slow',.3],['rewind',.3]];   // الدرع، بطء الزمن، فرصة إعادة المحاولة من مكان الحادث
function pickType(){ let r = Math.random(); for (const [k, w] of PU_W){ if ((r -= w) < 0) return k; } return 'shield'; }
function addPickup(d){ pickups.push({ x: rand(60, LW-60), d, type: pickType(), got: false, ph: Math.random()*6.28 }); }
/* قدرة بجانب العقبة: على نفس عمقها وفي موضع جانبي خالٍ (تُفضَّل الحواف)، وليست في الفراغ خلفها */
function addPickupBeside(d0, d1, avoid){
  const d = Math.min(d1, Math.max(d0, (d0 + d1)/2 + rand(-30, 30))), xs = [];
  for (let x = 36; x <= LW - 36; x += 16) xs.push([x, Math.abs(x - LW/2) + rand(0, 40)]);
  xs.sort((a, b) => b[1] - a[1]);                                  // الأبعد عن المنتصف أولاً = بجانب العقبة
  for (const [x] of xs){
    if (avoid && Math.abs(x - avoid.x) < avoid.r) continue;
    if (blockedAt(x, d - 34, 24) || blockedAt(x, d, 24) || blockedAt(x, d + 34, 24)) continue;
    pickups.push({ x, d, type: nextPUType(), got: false, ph: Math.random()*6.28 }); return true;
  }
  return false;
}
/* قدرة واحدة كل 100 متر (الأنواع الثلاثة بالتناوب العشوائي) في موضع خالٍ من العقبات */
const PU_EVERY_M = 100;
let puD = PU_EVERY_M*UNITS_PER_METER, puBag = [];
function nextPUType(){ if (!puBag.length) puBag = ['shield', 'slow', 'rewind'].sort(() => Math.random() - .5); return puBag.pop(); }
function placeScheduledPickups(){
  while (puD <= nextD - 150){
    if (!addPickupBeside(puD - 60, puD + 60)) addPickupBeside(puD - 180, puD + 180);
    puD += PU_EVERY_M*UNITS_PER_METER;
  }
}
function collect(p){
  p.got = true;
  if (p.type === 'shield'){ shield = true; burst(p.x, p.d, '#4DFFBE', 16); }
  else if (p.type === 'slow'){ slowT = SLOW_TIME; burst(p.x, p.d, '#C77DFF', 16); }
  else if (p.type === 'ghost'){ ghostIT = GHOST_TIME; burst(p.x, p.d, '#B35CFF', 18); }
  else if (p.type === 'magnet'){ magT = MAG_TIME; burst(p.x, p.d, '#3A8CFF', 18); }
  else if (p.type === 'freeze'){ frzT = FREEZE_TIME; burst(p.x, p.d, '#5AD8FF', 20); }
  else if (p.type === 'rewind'){ rewindOn = true; burst(p.x, p.d, '#3DFF5A', 18); }
  else { mulT = MULT_TIME; burst(p.x, p.d, '#FFB300', 18); }
  Snd.pick(p.type); vib(20);
}

/* جدران سحق: تُغلق وتُفتح بإيقاع، وتُضبط الأطوار بحيث تكون مفتوحة لحظة وصول الكرة (السرعة معروفة) */
function addCrushers(d0){
  const B = biomeOf(d0), n = 2, sp = 150, h = 30;   // بوابتان فقط تفتحان عند وصول الكرة
  let last = rand(120, 280);
  for (let i = 0; i < n; i++){
    const dd = d0 + 40 + i*sp; let cc, tries = 0;
    do { cc = rand(95, 305); tries++; } while (Math.abs(cc - last) < 70 && tries < 20);
    last = cc;
    const T = arriveT(dd + h/2), ph = rand(-.07, .07), col = pick(SPIN_COLORS);
    for (const side of [-1, 1]){
      const o = { pts: [], min: dd, max: dd + h, color: col, cr: { side, cc, W: B.crW*CR_SCALE, P: B.crP, T, ph, dd, h } };
      moveCrusher(o); obstacles.push(o);
    }
  }
  return d0 + 40 + (n - 1)*sp + h + rand(130, 170);
}
function moveCrusher(o){
  const c = o.cr, rel = ball.d - c.dd;       // موضع الكرة بالنسبة للجدار
  // تنفتح عند اقتراب الكرة، وتبقى مفتوحة أثناء المرور، ثم تُغلق خلفها
  const kin = (rel + 230)/110, kout = 1 - (rel - c.h - 24)/70;
  const k = smooth(Math.min(kin, kout));
  const w = c.W*k, s = c.side, x = s < 0 ? c.cc - w/2 : c.cc + w/2, tx = x - s*7, far = s < 0 ? -80 : LW + 80;
  const P = o.pts.length === 7 ? o.pts : (o.pts = Array.from({ length: 7 }, () => ({ x: 0, d: 0 })));
  const xs = [far, x, tx, x, tx, x, far], ys = [0, 0, .25, .5, .75, 1, 1];
  for (let i = 0; i < 7; i++){ P[i].x = xs[i]; P[i].d = c.dd + c.h*ys[i]; }
}

/* كرات صغيرة ترتد داخل ساحة مرسومة */
function addBouncers(d0){
  const B = biomeOf(d0), n = Math.min(BOUNCER_MAX, ri(B.bn[0], B.bn[1])*diffMul(d0)), a = d0 + 30, len = 380;
  arenas.push({ d0: a, d1: a + len });
  for (let i = 0; i < n; i++){
    const R = rand(13, 17), sp = rand(B.bs[0], B.bs[1]);
    const an = rand(.5, 1.1)*(Math.random() < .5 ? 1 : -1) + (Math.random() < .5 ? 0 : Math.PI);
    bouncers.push({ x: (i + .5)*LW/n + rand(-18, 18), d: a + R + 20 + Math.random()*(len - 2*R - 40),
      vx: Math.cos(an)*sp, vd: Math.sin(an)*sp, R, z0: a, z1: a + len, awake: false, color: pick(SPIN_COLORS) });
  }
  return a + len + rand(130, 170);
}
function moveBouncers(dt){
  for (const b of bouncers){
    if (!b.awake){ if (ball.d > b.z0 - 330) b.awake = true; else continue; }
    b.x += b.vx*dt; b.d += b.vd*dt;
    if (b.x < b.R){ b.x = b.R; b.vx = Math.abs(b.vx); } else if (b.x > LW - b.R){ b.x = LW - b.R; b.vx = -Math.abs(b.vx); }
    if (b.d < b.z0 + b.R){ b.d = b.z0 + b.R; b.vd = Math.abs(b.vd); } else if (b.d > b.z1 - b.R){ b.d = b.z1 - b.R; b.vd = -Math.abs(b.vd); }
  }
}
function hitsBouncer(x, d, r){
  for (const b of bouncers){ const dx = x - b.x, dd = d - b.d, l = r + b.R*.92; if (dx*dx + dd*dd < l*l) return true; }
  return false;
}

/* الدرع: يمتص ضربة واحدة ثم يدفع الكرة لأقرب مكان خالٍ */
function blockedAt(x, d, r){
  if (hitsCircle(x, d, r) || hitsSpinner(x, d, r) || hitsLaser(x, d, r) || hitsKnife(x, d, r) || hitsBouncer(x, d, r)) return true;
  for (const h of holes) if (Math.hypot(h.x - x, h.d - d) < h.core + r) return true;
  return false;
}
function safeX(){
  const r = ballR*.82*1.2;
  for (let k = 0; k <= 100; k++) for (const s of (k ? [1, -1] : [1])){
    const x = ball.x + s*k*4; if (x < ballR || x > LW - ballR) continue;
    if (!blockedAt(x, ball.d, r) && !blockedAt(x, ball.d + 16, r)) return x;
  }
  return null;
}
function hurt(){
  if (state !== 'play' || invT > 0 || ghostT > 0 || ghostIT > 0) return;
  if (shield){
    const sx = safeX();
    if (sx !== null){
      shield = false; invT = .9; ball.tx = sx;
      burst(ball.x, ball.d, '#4DFFBE', 26); rings.push({ x: ball.x, d: ball.d, r: 6, vr: 300, life: 1, w: 5, c: '#4DFFBE' });
      shake = 12; flash = .3; Snd.shieldBreak(); vib(35); return;
    }
  }
  if (rewindOn && doRewind()) return;
  die();
}
function doRewind(){
  const r = ballR*.82*1.2;
  for (const minAge of [1.2, .5]) for (let i = hist.length - 1; i >= 0; i--){
    const h = hist[i]; if (t - h.t < minAge) continue;
    if (blockedAt(h.x, h.d, r) || blockedAt(h.x, h.d + 16, r)) continue;
    ball.x = ball.tx = h.x; ball.d = h.d; trail = trail.filter(q => q.d <= h.d); trail.push({ x: h.x, d: h.d }); hist = hist.filter(q => q.t <= h.t);
    invT = 1.6; rewindOn = false; shake = 10; flash = .35; burst(h.x, h.d, '#3DFF5A', 28);
    rings.push({ x: h.x, d: h.d, r: 6, vr: 320, life: 1, w: 5, c: '#3DFF5A' }, { x: h.x, d: h.d, r: 6, vr: 180, life: 1, w: 3, c: '#C8FFD0' });
    Snd.pick('rewind'); vib([30, 20, 30]); return true;
  }
  return false;
}
function biomeCheck(){
  const bi = biomeIdx(meters());
  if (bi !== curBiome){
    curBiome = bi; switchColor(); lastSwitch = t;
    toast(tt('zone') + ' ' + (bi + 1) + ' · ' + tt('b' + bi), '#fff'); vib(25);
  }
}
