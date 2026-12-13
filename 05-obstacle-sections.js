/* =====================================================================
   05-obstacle-sections.js
   العملات، الثقوب السوداء، البوابات، العقبات المتحركة، الليزر، الأنفاق، الزعيم، الأبواب، صفوف الدوائر، الممرات
   يُحمَّل بعد الملفات السابقة بالترتيب نفسه في index.html (كلها تشترك في النطاق العام).
   ===================================================================== */
'use strict';

/* ---------- إضافات: عملات، ممر سري، ثقوب سوداء، بوابات، عقبات متحركة، ليزر، أنفاق، زعيم، ظلام ---------- */
const BOSS_EVERY_M = 500;           // عقبة ضخمة كل 500 متر
const LASER_P = 2.2;                // دورة الليزر بالثواني (خمول 42% ← تحذير 32% ← تشغيل 26%)
let ballR = BALL_R, sizeMul = 1, sizeT = 0, revT = 0, lastEff = '';
let ghostIT = 0, magT = 0, frzT = 0, mulT = 0, rewindOn = false, tO = 0, tM = 0, hist = [];   // قدرات جديدة: شبح، مغناطيس، تجميد، مضاعف حلوى، إعادة الزمن
const MAG_R = 170, GHOST_TIME = 10, MAG_TIME = 10, FREEZE_TIME = 8, MULT_TIME = 10;
const SLOW_TIME = 5, SIZE_TIME = 8, REV_TIME = 5;   // تبطيء 5ث، تكبير/تصغير 8ث، عكس الاتجاه 5ث
let holes = [], gates = [], lasers = [], bossD = 0;
const GATE_TYPES = {
  shrink: { color:'#4DFF3B', icon:'▼' },
  grow:   { color:'#B03BFF', icon:'▲' },
  rev:    { color:'#FF2DAA', icon:'⇄' },
  dash:   { color:'#FF2020', icon:'»»' }
};
function ICON(n){
const P=(d,f,a='')=>`<path d="${d}" fill="${f}" ${a}/>`;
const L=(d,c,w,a='')=>P(d,'none',`stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${a}`);
const C=(r,f,a='',x=50,y=50)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${a}/>`;
const glow=(d,c,e,w=2)=>L(d,c,w+5,'opacity=".3"')+P(d,c,`stroke="${e}" stroke-width="${w}" stroke-linejoin="round"`);
const shine=L('M13 36Q19 19 35 12','#fff',5,'opacity=".85"');
const ring=(a,b,i='#0a0008')=>`<radialGradient id="g"><stop offset=".6" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`+C(48,'url(#g)',`stroke="${b}" stroke-width="2"`)+C(36,i,`stroke="${a}" stroke-width="2"`)+shine;
const rot=(s,list)=>list.map(a=>`<g transform="rotate(${a} 50 50)">${s}</g>`).join('');
const swirl=(a,b)=>L('M8 62C20 98 80 98 94 55',a,5)+L('M92 38C80 4 25 0 8 42',b,4)+L('M15 25C45 0 92 22 90 66','#fff',1.5);
const star=(x,y,r)=>`<path transform="translate(${x} ${y}) scale(${r})" d="M0-10L3-3L10-3L4 2L6 9L0 5L-6 9L-4 2L-10-3L-3-3Z" fill="#ffd51e" stroke="#fff3a0" stroke-width=".6"/>`;
const art={
rev:()=>ring('#ff2bb5','#b8007a')+rot(glow('M76 43C73 29 57 21 44 28L40 22L25 40L48 45L45 38C54 34 64 37 66 45Q72 52 76 43Z','#ff4fc3','#ffb3e4'),[0,180])+L('M50 47v6M43 49l2 5M57 49l-2 5','#ff8ad4',2),
shrink:()=>ring('#4cff1a','#1c9e00')+rot(glow('M45 20h10v13h8L50 46L37 33h8Z','#9dff3c','#e4ffb0'),[0,90,180,270])+L('M46 46l2 2M54 46l-2 2M46 54l2-2M54 54l-2-2','#c8ff80',1.5),
grow:()=>ring('#a526ff','#5b00b3')+rot(glow('M23 23H42L37 29L46 38L38 46L29 37L23 42Z','#c04bff','#eab8ff'),[0,90,180,270])+L('M50 39v6M50 55v6M39 50h6M55 50h6','#e29bff',2),
dash:()=>ring('#ff1a1a','#9c0000')+glow('M50 22L72 50H60V77Q50 82 40 77V50H28Z','#f5141e','#ff8a8a',3),
slow:()=>ring('#ffe600','#f07800','#0d0d0d')+rot('<rect x="47" y="17" width="6" height="13" rx="3" fill="#ffdd00" stroke="#ff9500"/>',[0,90,180,270])+L('M50 34V50H66','#ff9d00',9)+L('M50 34V50H66','#ffe000',6)+C(7,'#ffd800','stroke="#ff9500" stroke-width="2"'),
shield:()=>C(48,'#0bd3fa','stroke="#0647f0" stroke-width="6"')+shine+P('M50 20Q62 29 78 30Q80 67 50 80Q20 67 22 30Q38 29 50 20Z','#eef8ff','stroke="#0530c8" stroke-width="3"')+P('M50 26Q61 33 72 35Q72 62 50 74Q28 62 28 35Q39 33 50 26Z','#16b4ff')+P('M50 26Q61 33 72 35Q72 62 50 74Z','#0550e6'),
freeze:()=>C(48,'#0668e8','stroke="#9ff2ff" stroke-width="3"')+C(39,'#021243')+rot(L('M50 50V15M50 24l-9-8M50 24l9-8M50 36l-9-8M50 36l9-8','#18c8ff',7)+L('M50 50V15M50 24l-9-8M50 24l9-8M50 36l-9-8M50 36l9-8','#e6fdff',3),[0,60,120,180,240,300])+C(7,'#e6fdff'),
ghost:()=>C(48,'#12002b','stroke="#d63cff" stroke-width="4"')+P('M19 76Q35 68 25 46Q27 17 57 17Q82 22 77 52Q74 74 88 68Q73 90 61 78Q50 93 41 80Q31 86 19 76Z','#8a14e8','stroke="#f06bff" stroke-width="2"')+P('M42 38Q56 24 70 38Q82 66 56 69Q34 66 42 38Z','#0b0016')+P('M45 44l11 8q-8 4-11-8M70 44l-10 8q8 4 10-8','#fff','stroke="#ff58f5" stroke-width="2"')+L('M22 55Q10 24 44 18Q66 12 74 28','#ff55f0',6),
rewind:()=>C(48,'#063d00','stroke="#7dff1f" stroke-width="4"')+swirl('#3dff2a','#d8ff30')+C(31,'#02150b')+L('M45 23A28 28 0 1 1 33 72','#35ee77',7)+rot(L('M50 27v4','#a8ffc8',2),[0,30,60,90,120,150,180])+glow('M24 50L43 34V43Q66 40 67 63Q58 53 43 57V66Z','#6dff9a','#e0ffe8'),
magnet:()=>swirl('#00a8ff','#1446ff')+`<g transform="rotate(-35 50 50)">`+L('M31 31V54A19 19 0 0 0 50 73','#10083a',22)+L('M69 31V54A19 19 0 0 1 50 73','#10083a',22)+P('M22 31H40V54Q40 64 50 64V82Q22 82 22 54Z','#f5121f')+P('M78 31H60V54Q60 64 50 64V82Q78 82 78 54Z','#0a62ff')+P('M22 18H40V32H22ZM60 18H78V32H60Z','#eef3ff','stroke="#10083a" stroke-width="2"')+L('M28 37V57','#ff9a9a',3)+'</g>',
mult:()=>C(48,'#b30f00','stroke="#ffc400" stroke-width="4"')+C(40,'#8c0800','stroke="#ffae00" stroke-width="2"')+star(50,50,2.8)+L('M50 50V25M50 50L35 69','#fff29a',2)+L('M15 64C8 78 60 70 82 48S88 32 76 36','#ffdc3a',4)+star(50,17,.7)+star(24,32,.8)+star(77,30,.7)+star(19,55,.7)+star(73,74,.9)
};
return 'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="0 0 100 100">'+art[n]()+'</svg>');}
const GATE_IMG = {};
const rasters = new Map();
const ICON_PNG = {};
function raster(im){ return rasters.get(im) || null; }     // لا تحويل متزامن أثناء اللعب: الأيقونات تُجهَّز مسبقاً في warmIcons
let iconsDone; const iconsReady = new Promise(r => { iconsDone = r; });
function warmIcons(){
  const list = []; for (const k in PU_IMG) list.push([k, PU_IMG[k]]); for (const k in GATE_IMG) list.push([k, GATE_IMG[k]]);
  let i = 0;
  const step = () => {
    if (i >= list.length){ iconsDone(); return; }
    const [name, im] = list[i++];
    const done = () => {
      try {
        if (im.naturalWidth){
          const c = document.createElement('canvas'); c.width = c.height = 96; c.getContext('2d').drawImage(im, 0, 0, 96, 96); rasters.set(im, c);
          if (c.toBlob) c.toBlob(b => { if (b) ICON_PNG[name] = URL.createObjectURL(b); });   // نسخة PNG لشريط الحالة
        }
      } catch(e){}
      setTimeout(step, 30);
    };
    if (im.decode){ try { Promise.resolve(im.decode()).then(done, done); } catch(e){ done(); } } else if (im.complete) done(); else im.onload = done;
  };
  step();
}
GATE_IMG.rev = new Image(); GATE_IMG.rev.src = ICON('rev');
GATE_IMG.shrink = new Image(); GATE_IMG.shrink.src = ICON('shrink');
GATE_IMG.grow = new Image(); GATE_IMG.grow.src = ICON('grow');
GATE_IMG.dash = new Image(); GATE_IMG.dash.src = ICON('dash');
const DASH_TIME = 1, DASH_MUL = 4;   // اندفاع الشبح: مدته وسرعته (4 أضعاف)
let ghostT = 0, ghostMul = 1;
const toastEl = $('toast'), effEl = $('eff');
function toast(msg, color){
  toastEl.textContent = msg; toastEl.style.color = color || '#fff';
  toastEl.classList.remove('show'); void toastEl.offsetWidth; toastEl.classList.add('show');
}
function burst(x, d, c, n){
  for (let i=0;i<n;i++){ const a = Math.random()*6.283, v = rand(40,150);
    parts.push({ x, d, vx: Math.cos(a)*v, vd: Math.sin(a)*v, life: .7, c }); }
}

/* أنفاق ضيقة بأشكال طريق مختلفة، مع قمعين عند المدخل والمخرج */
function addTunnel(d0){
  const kind = pick(['sine','zigzag','chicane','diag','narrow','wave2','fork','pinch','fastzig','stairs','orbit','orbit','swirl','crooked']);
  const len = kind === 'fork' ? 360 : rand(300, 420), shift = pick([0, -1, 1, -1, 1])*rand(75, 120), mid = LW/2 + shift, step = 16, F = 110, FL = 90, ph = rand(0, 6.28), ph2 = rand(0, 6.28);
  const A = rand(24, 56), side = Math.random() < .5 ? 1 : -1;
  const tri = u => 4*Math.abs(u - Math.floor(u + .5)) - 1;            // موجة مثلثية بين -1 و 1
  let c, gw = () => 74;
  if (kind === 'sine')        c = dd => mid + A*Math.sin(2*Math.PI*dd/380 + ph);
  else if (kind === 'zigzag'){ const am = rand(55, 78), per = rand(270, 330); c = dd => mid + am*tri(dd/per + ph/6.28); gw = () => 78; }
  else if (kind === 'chicane'){ c = dd => mid + 52*Math.tanh(1.5*Math.sin(2*Math.PI*dd/360 + ph)); gw = () => 78; }
  else if (kind === 'diag')   c = dd => mid + side*(-90 + 180*dd/len);
  else if (kind === 'narrow'){ c = dd => mid + A*Math.sin(2*Math.PI*dd/380 + ph); gw = dd => 98 - 42*Math.sin(Math.PI*dd/len); }
  else if (kind === 'pinch')  { c = dd => mid + A*Math.sin(2*Math.PI*dd/330 + ph); gw = dd => 84 - 26*Math.sin(2*Math.PI*dd/170); }   // عرض ينبض
  else if (kind === 'fastzig'){ const am = rand(48, 66); c = dd => mid + am*tri(dd/170 + ph/6.28); gw = () => 82; }                  // تعرجات سريعة
  else if (kind === 'stairs') { c = dd => mid + 62*Math.tanh(3.2*Math.sin(2*Math.PI*dd/300 + ph)); gw = () => 80; }                  // درجات جانبية
  else if (kind === 'orbit')  { const R = rand(88, 100), P = rand(235, 270); c = dd => mid + R*Math.sin(2*Math.PI*dd/P + ph); gw = () => 84; }   // مسار دائري التفافي صعب
  else if (kind === 'swirl')  { const R = rand(78, 92); c = dd => mid + R*Math.sin(2*Math.PI*dd/300 + ph) * (.75 + .25*Math.cos(2*Math.PI*dd/150)); gw = dd => 90 - 20*Math.abs(Math.sin(2*Math.PI*dd/300 + ph)); }   // التفاف مع ضيق عند المنعطفات
  else if (kind === 'crooked'){ c = dd => mid + 58*Math.sin(2*Math.PI*dd/330 + ph) + 34*Math.sin(2*Math.PI*dd/140 + ph2) + 20*Math.sin(2*Math.PI*dd/83 + ph); gw = () => 88; }   // طريق أعوج غير منتظم
  else if (kind === 'wave2')  { c = dd => mid + 30*Math.sin(2*Math.PI*dd/250 + ph) + 30*Math.sin(2*Math.PI*dd/410 + ph2); gw = () => 78; }
  else                        { c = dd => mid + 26*Math.sin(2*Math.PI*dd/400 + ph); gw = () => 200; }   // fork: ممر عريض تتوسطه جزيرة
  const n = Math.ceil(len/step), Lp = [], Rp = [], Ip = [];
  for (let i=0;i<=n;i++){
    const dd = Math.min(len, i*step), ex = F*Math.max(0, 1-dd/FL) + F*Math.max(0, 1-(len-dd)/FL), w = gw(dd) + (kind !== 'fork' ? 34 : 0), sc = (kind === 'orbit' || kind === 'swirl' || kind === 'crooked') ? 1 : .85, cc = Math.max(w/2 + 10, Math.min(LW - w/2 - 10, mid + (c(dd) - mid)*sc));
    Lp.push({ x: cc - w/2 - ex, d: d0+dd }); Rp.push({ x: cc + w/2 + ex, d: d0+dd });
    if (kind === 'fork') Ip.push({ cc, hw: 42*Math.pow(Math.sin(Math.PI*dd/len), .7), d: d0+dd });
  }
  obstacles.push({ pts: [{x:-80,d:d0}, ...Lp, {x:-80,d:d0+len}], min: d0, max: d0+len, color: null });
  obstacles.push({ pts: [{x:LW+80,d:d0}, ...Rp, {x:LW+80,d:d0+len}], min: d0, max: d0+len, color: null });
  if (kind === 'fork'){        // جزيرة في الوسط تقسم الطريق إلى مسارين
    const pts = [...Ip.map(p => ({ x: p.cc - p.hw, d: p.d })), ...Ip.slice().reverse().map(p => ({ x: p.cc + p.hw, d: p.d }))];
    obstacles.push({ pts, min: d0, max: d0+len, color: pick(Object.values(SHAPE_COLORS)) });
  }
  return d0 + len + rand(130, 180);
}
/* جدران تتحرك يميناً ويساراً */
function addMovers(d0){
  const V = MOVER_VARIANTS[tierOf(d0) % MOVER_VARIANTS.length], hw = V.hw, h = V.h, amp = LW/2 - hw - 6 - V.sk/2, n = Math.min(MOVER_MAX, MOVER_BASE*diffMul(d0));
  for (let i=0;i<n;i++){
    const dd = d0 + 20 + i*150;
    const o = { pts: [{x:0,d:dd},{x:0,d:dd},{x:0,d:dd+h},{x:0,d:dd+h}], min: dd, max: dd+h, color: pick(SPIN_COLORS),
                mv: { amp, w: rand(1.3, 1.8), ph: i*2.1 + Math.random(), hw, ti: V.ti, bi: V.bi, sk: V.sk } };
    moveWall(o); obstacles.push(o);
  }
  return d0 + 20 + (n-1)*150 + h + rand(130, 180);
}
function moveWall(o){
  const m = o.mv, cx = LW/2 + m.amp*Math.sin(m.w*tM + m.ph);
  const ti = m.ti || 0, bi = m.bi || 0, sk = m.sk || 0;
  o.pts[0].x = cx-m.hw+ti; o.pts[1].x = cx+m.hw-ti; o.pts[2].x = cx+m.hw-bi+sk; o.pts[3].x = cx-m.hw+bi+sk;
}
const MOVER_VARIANTS = [   // شكل الجدار المتحرك يتبدل كل 50م: مستطيل، شبه منحرف، متوازي أضلاع، شبه منحرف مقلوب
  { hw: 70, h: 26, ti: 0,  bi: 0,  sk: 0  },
  { hw: 76, h: 28, ti: 0,  bi: 30, sk: 0  },
  { hw: 66, h: 30, ti: 0,  bi: 0,  sk: 36 },
  { hw: 76, h: 28, ti: 30, bi: 0,  sk: 0  }
];
/* دوائر ومربعات ومثلثات تتحرك يميناً ويساراً (وأحياناً بشكل بيضوي) بسرعة عالية */
function addShapeMovers(d0){
  const kinds = SHAPE_SETS[tierOf(d0) % SHAPE_SETS.length].slice().sort(() => Math.random() - .5), n = 3;
  for (let i=0;i<n;i++){
    const kind = kinds[i], R = rand(30, 40), dd = d0 + 60 + i*165;
    const o = { pts: [], min: dd-R*1.3, max: dd+R*1.3, color: SHAPE_COLORS[kind],
      sh: { kind, R, cd0: dd, amp: rand(95, 135), w: rand(1.9, 2.7), ph: Math.random()*6.28, dy: i === 1 ? 38 : 0,
            spin: (Math.random()<.5?-1:1)*rand(1.2, 2.6), n: SHAPE_N[kind] } };
    moveShape(o); obstacles.push(o);
  }
  return d0 + 60 + (n-1)*165 + 50 + rand(130, 180);
}
const SHAPE_SETS = [['circle','square','tri'],['pentagon','hexagon','diamond'],['star','octagon','tri'],['diamond','circle','star'],['hexagon','square','pentagon'],['octagon','star','circle']];   // مجموعة تتبدل كل 50م
const SHAPE_N = { circle: 28, square: 4, tri: 3, diamond: 4, pentagon: 5, hexagon: 6, octagon: 8, star: 10 };
function moveShape(o){
  const m = o.sh, cx = LW/2 + m.amp*Math.sin(m.w*tM + m.ph), cd = m.cd0 + m.dy*Math.cos(m.w*tM*.8 + m.ph);
  const base = m.kind === 'tri' ? -Math.PI/2 : m.kind === 'square' ? Math.PI/4 : 0, rr = m.kind === 'square' ? m.R*1.25 : m.R;
  const dia = m.kind === 'diamond', sx = dia ? .62 : 1, sy = dia ? 1.3 : 1, ext = rr*sy;
  const rot = m.kind === 'circle' ? 0 : m.spin*tM, cr = Math.cos(rot), sr = Math.sin(rot);
  if (o.pts.length !== m.n) o.pts = Array.from({length: m.n}, () => ({x:0, d:0}));
  for (let k=0;k<m.n;k++){
    const a = base + k*2*Math.PI/m.n, rk = (m.kind === 'star' && k%2) ? rr*.5 : rr, lx = rk*Math.cos(a)*sx, ly = rk*Math.sin(a)*sy;
    o.pts[k].x = cx + lx*cr - ly*sr; o.pts[k].d = cd + lx*sr + ly*cr;
  }
  o.min = cd - ext - 1; o.max = cd + ext + 1;
}
/* أشعة ليزر بخطوط مختلفة: عمودي، مائل، كانس، دوّار، أفقي بفجوة متحركة */
function cplxPts(kind, R, rot){
  let P = [];
  if (kind === 'star') for (let k = 0; k < 10; k++){ const a = k*Math.PI/5, r = k % 2 ? R*.5 : R; P.push([r*Math.cos(a), r*Math.sin(a)]); }
  else if (kind === 'gear') for (let k = 0; k < 24; k++){ const a = k*Math.PI/12, r = k % 4 < 2 ? R : R*.78; P.push([r*Math.cos(a), r*Math.sin(a)]); }
  else if (kind === 'flower') for (let k = 0; k < 32; k++){ const a = k*Math.PI/16, r = R*(.74 + .26*Math.cos(6*a)); P.push([r*Math.cos(a), r*Math.sin(a)]); }
  else { const t = R*.3; P = [[-t,-R],[t,-R],[t,-t],[R,-t],[R,t],[t,t],[t,R],[-t,R],[-t,t],[-R,t],[-R,-t],[-t,-t]]; }
  const c = Math.cos(rot), s = Math.sin(rot); return P.map(([x,y]) => [x*c - y*s, x*s + y*c]);
}
let lsSide = 0;
/* أشكال معقدة يربط بينها شعاع ليزر، والمرور على الجانب الآخر مفتوح دائماً */
function addLaserShapes(d0){
  const n = 3, R = 48, kinds = ['star','gear','cross','flower'], lv = Math.max(0, Math.min(6, Math.floor((d0/UNITS_PER_METER - 300)/100)));
  const warn = .38, on = Math.min(.3, .2 + .02*lv), idle = 1 - on - warn, P = 2.6 - .05*lv;
  for (let i = 0; i < n; i++){
    const dd = d0 + 90 + i*250, m = (lsSide = Math.random() < .6 ? lsSide : 1 - lsSide) ? -1 : 1;
    const xa = m > 0 ? 55 : LW - 55, xb = m > 0 ? 215 : LW - 215;
    [[xa, m > 0 ? 0 : Math.PI], [xb, m > 0 ? Math.PI : 0]].forEach(([cx, rot]) => {
      const pts = cplxPts(pick(kinds), R, rot).map(([x,y]) => ({ x: cx + x, d: dd + y }));
      obstacles.push({ pts, min: dd - R - 1, max: dd + R + 1, color: SHAPE_COLORS[pick(SHAPE_TYPES)] });
    });
    const ea = xa + m*R, eb = xb - m*R;
    lasers.push({ kind: 'diag', x: ea, dx: eb - ea, d0: dd, d1: dd, ph: i*.7 + rand(0, .3), P, ia: idle, ib: idle + warn });
  }
  return d0 + 90 + (n - 1)*250 + R + rand(130, 170);
}
const laserState = l => { if (frzT > 0) return 0; const P = l.P || LASER_P, u = ((tO + l.ph) % P)/P; return u < (l.ia || .42) ? 0 : u < (l.ib || .74) ? 1 : 2; };
const laserSegs = l => [[l.x, l.d0, l.x + l.dx, l.d1]];
function hitsLaser(x, d, r){
  const lim = (r + 4)**2;
  for (const l of lasers){
    if (d < l.d0 - 14 || d > l.d1 + 14 || laserState(l) !== 2) continue;
    for (const [ax,ay,bx,by] of laserSegs(l)) if (segDist2(x, d, ax, ay, bx, by) < lim) return true;
  }
  return false;
}
/* سكاكين صغيرة ملونة: كل سكين مغروزة في جدار، تهتز ثم تنطلق عند اقتراب الكرة وتغرز في الجدار المقابل دون أن تعود */
let knives = [];
const KNIFE_SC = .8, KNIFE_PREP = 0;   // لا اهتزاز: السيف ينطلق مباشرة
const KNIFE_BLADE  = [[66,0],[50,-7],[-14,-7],[-14,7],[50,7]];   // نصل سيف طويل
const KNIFE_GUARD  = [[-14,-17],[-21,-17],[-21,17],[-14,17]];   // حاجز السيف
const KNIFE_HANDLE = [[-21,-4.5],[-42,-4.5],[-46,-7],[-46,7],[-42,4.5],[-21,4.5]];
const dAtT = t => (Math.exp(K_SPD*SPEED_START*t) - 1)/K_SPD;   // عكس arriveT: المسافة التي تصلها الكرة بعد t ثانية
function knifeRow(d0, n, side, vMin, vMax){      // دفعة سكاكين: كل نصف ثانية تظهر سكين من أحد الجدارين وتنطلق نحو مكان الكرة
  const t0 = arriveT(d0 + 40), tf = rand(1.1, 1.4); let last = d0, tc = t0;
  for (let i=0;i<n;i++){
    if (i) tc += rand(.5, 1);                 // فاصل قصير عشوائي بين كل سيفين: من نصف ثانية إلى ثانية
    const d = dAtT(tc); last = d;
    const s = side || (Math.random() < .5 ? 'L' : 'R');
    knives.push({ d, tf, side: s, x: s === 'L' ? 36*KNIFE_SC : LW - 36*KNIFE_SC, a: s === 'L' ? 0 : Math.PI,
      st: 0, tm: 0, vx: 0, vd: 0, v: rand(vMin, vMax), color: pick(SPIN_COLORS) });
  }
  return last + Math.max(420, spAt(d0)*1.5);
}
function addKnivesR(d0){          // 7 سيوف تهاجم الكرة من الجدارين، كل 80 متراً
  return knifeRow(d0, 7, null, 430*1.5, 520*1.5);   // سرعة الانطلاق ×1.5
}
function moveKnives(dt){
  for (const k of knives){
    if (k.gone) continue;
    if (k.st === 0){   // مغروزة في الجدار وظاهرة من بعيد؛ تبدأ التصويب حين تقترب الكرة (دائماً قبل أن تتجاوز صفّها)
      const lead = Math.min(curSpeed()*(KNIFE_PREP + k.tf - .7), BY/S*.92);
      if (ball.d > k.d - lead && ball.d < k.d - 10){ k.st = 2; k.vx = k.side === 'L' ? k.v : -k.v; k.vd = 0; } }   // ينطلق فوراً
    else if (k.st === 1){ k.tm -= dt; if (k.tm <= 0){ k.st = 2; k.vx = k.side === 'L' ? k.v : -k.v; k.vd = 0; } }   // ترتجف وتدور نحوك ثم تنطلق
    else { k.x += k.vx*dt; k.d += k.vd*dt; if (k.x < -80 || k.x > LW + 80 || k.d < ball.d - 280) k.gone = true; }
  }
}
const knifeState = k => ({ x: k.x, a: k.a + (k.st === 1 ? Math.sin(k.tm*70)*.18 : 0), fly: k.st === 2 ? 1 : 0 });
function knifePoly(k, st, loc, offX = 0, offD = 0){
  const c = Math.cos(st.a), s = Math.sin(st.a);
  return loc.map(([x,y]) => { x *= KNIFE_SC; y *= KNIFE_SC; return { x: st.x + offX + x*c - y*s, d: k.d + offD + x*s + y*c }; });
}
function hitsKnife(x, d, r){
  const r2 = r*r;
  for (const k of knives){
    if (k.gone || Math.abs(d - k.d) > 14 + r) continue;
    const st = knifeState(k);
    for (const loc of [KNIFE_BLADE, KNIFE_GUARD, KNIFE_HANDLE]){
      const p = knifePoly(k, st, loc);
      if (inPoly(x, d, p)) return true;
      for (let i=0,j=p.length-1;i<p.length;j=i++) if (segDist2(x, d, p[i].x, p[i].d, p[j].x, p[j].d) < r2) return true;
    }
  }
  return false;
}
function drawKnives(){
  ctx.save(); clipField(); ctx.lineJoin = 'round';
  const path = p => { ctx.beginPath(); p.forEach((q,i) => i ? ctx.lineTo(X(q.x), Y(q.d)) : ctx.moveTo(X(q.x), Y(q.d))); ctx.closePath(); };
  for (const k of knives){
    if (k.gone) continue;
    const y = Y(k.d); if (y < -40 || y > H + 40) continue;
    const st = knifeState(k);
    if (k.st === 1){   // خط تحذير يوضح اتجاه الانطلاق
      const al = 1 - k.tm/KNIFE_PREP; ctx.save(); ctx.setLineDash([8, 7]); ctx.strokeStyle = 'rgba(255,90,90,' + (.2 + .5*al) + ')'; ctx.lineWidth = Math.max(1.4, 2*S);
      ctx.beginPath(); ctx.moveTo(X(k.x), y); ctx.lineTo(X(k.x + Math.cos(k.a)*340), Y(k.d + Math.sin(k.a)*340)); ctx.stroke(); ctx.restore(); }
    if (st.fly){                                   // أثر حركة
      for (let i=3;i>=1;i--){ path(knifePoly(k, st, KNIFE_BLADE, -Math.cos(k.a)*i*11, -Math.sin(k.a)*i*11)); ctx.globalAlpha = .13*(4-i); ctx.fillStyle = k.color; ctx.fill(); }
      ctx.globalAlpha = 1;
    }
    path(knifePoly(k, st, KNIFE_HANDLE)); ctx.fillStyle = '#3a2a1a'; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.stroke();
    path(knifePoly(k, st, KNIFE_GUARD));  ctx.fillStyle = '#e8e8e8'; ctx.fill(); ctx.stroke();
    const b = knifePoly(k, st, KNIFE_BLADE);
    path(b); ctx.fillStyle = k.color; ctx.fill(); ctx.lineWidth = 1.8; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(X(b[0].x), Y(b[0].d)); ctx.lineTo(X((b[2].x+b[3].x)/2), Y((b[2].d+b[3].d)/2)); ctx.stroke();
  }
  ctx.restore();
}
const spAt = d => SPEED_START*(1 + SPEED_STEP*(d/UNITS_PER_METER)/SPEED_STEP_M);

/* 25 شكلاً من الممرات المنعرجة الصعبة: تبدأ بعد 300 متر، وتظهر بالتناوب العشوائي دون تكرار حتى تنتهي كلها */
const MAZE_FROM = 560*UNITS_PER_METER;
function addFork(d0){
  const n = pick([2, 3, 4]);                  // عدد المسارات عشوائي تماماً
  const good = Math.floor(Math.random()*n);   // المسار الصحيح عشوائي تماماً في كل مرة، بلا نمط يمكن حفظه
  const a = d0 + 220, len = Math.max(200, Math.min(320, BY/S*.75)), w = LW/n;
  const xs = [0]; for (let i = 1; i < n; i++) xs.push(i*w + rand(-.16, .16)*w); xs.push(LW);   // حدود المسارات غير منتظمة
  const box = (x0, x1, y0, y1, color) => obstacles.push({ pts: [{x:x0,d:y0},{x:x1,d:y0},{x:x1,d:y1},{x:x0,d:y1}], min: y0, max: y1, color });
  for (let i = 1; i < n; i++) box(xs[i] - 3, xs[i] + 3, a, a + len, null);
  for (let i = 0; i < n; i++) if (i !== good) box(xs[i] + 3, xs[i+1] - 3, a + len - 26, a + len, '#E52020');   // الخط الأحمر دائماً في نهاية الممر
  return a + len + 220;
}

/* ---------- ثلاث بوابات تُفتح وتُغلق عشوائياً (واحدة على الأقل مفتوحة دائماً) ومن المفتوحة تمرّ ---------- */
function addDoors(d0){
  const d = d0 + 80, th = 26, pw = 36, ip = 24, W = (LW - 2*pw - ip)/2;
  const box = (x0, x1, color, door) => { const o = { pts: [{x:x0,d},{x:x1,d},{x:x1,d:d+th},{x:x0,d:d+th}], min: d, max: d + th, color }; if (door) o.door = door; obstacles.push(o); return o; };
  const c = { d, f: [0, 0], set: doorSet(), tm: 0, next: rand(1, 1.9) };
  for (let i = 0; i < 2; i++) c.f[i] = (c.set >> i) & 1;
  box(-80, pw, null); box(pw + W, pw + W + ip, null); box(LW - pw, LW + 80, null);
  for (let i = 0; i < 2; i++){
    const x0 = pw + i*(W + ip), x1 = x0 + W;
    box(x0, x1, '#FFB020', { c, i, W, x0, x1, anchor: i === 0 ? 'L' : 'R' });
  }
  return d + th + 40;
}
/* ---------- 4 صفوف دوائر: في كل صف 4 دوائر، 3 مغلقة (صلبة) وواحدة مفتوحة (حلقة فارغة) يُمرّ منها ---------- */
function circlePts(cx, cd, R){ return Array.from({length: 28}, (_, k) => { const a = k*2*Math.PI/28; return { x: cx + R*Math.cos(a), d: cd + R*Math.sin(a) }; }); }
const CIRCLE_ROW_GAP = 152;   // الفراغ بين صفوف الدوائر (كان 76، وقبله 38)
function addCircleRows(d0){
  const n = 4, rows = 4, R = LW/(2*n) + 3; let d = d0 + 120, prev = -1;
  for (let r = 0; r < rows; r++){
    let open; do { open = Math.floor(Math.random()*n); } while (prev >= 0 && Math.abs(open - prev) > 2);
    prev = open;
    for (let i = 0; i < n; i++){
      const cx = (i + .5)*LW/n;
      obstacles.push({ pts: circlePts(cx, d, R), min: d - R, max: d + R, color: '#FFFFFF', cloud: true, ph: Math.random()*6.28, nocol: i === open });
    }
    d += R*2 + (r < rows - 1 ? CIRCLE_ROW_GAP : 0);
  }
  return d + 60;
}
function doorSet(){          // أي بوابات تُفتح الآن: واحدة (50%) أو اثنتان (35%) أو الثلاث (15%) — دائماً واحدة على الأقل
  const r = Math.random(), k = r < .6 ? 1 : 2, ids = [0, 1].sort(() => Math.random() - .5);
  let m = 0; for (let i = 0; i < k; i++) m |= 1 << ids[i]; return m;
}
function stepDoors(c, dt){
  if (ball.d < c.d - curSpeed()*.9){          // قبل الوصول بـ 0.9ث تثبت الحالة: تبقى البوابة المفتوحة مفتوحة أثناء العبور
    c.tm += dt;
    if (c.tm >= c.next){ c.tm = 0; c.next = rand(1, 1.9); c.set = doorSet(); }
  }
  for (let i = 0; i < 2; i++){ const want = (c.set >> i) & 1, df = want - c.f[i]; c.f[i] += Math.sign(df)*Math.min(Math.abs(df), dt/.35); }
}
function moveDoor(o, dt){
  const dr = o.door, c = dr.c; if (dr.i === 0) stepDoors(c, dt);
  const e = dr.W*(1 - c.f[dr.i]);       // البوابة المفتوحة تنسحب نحو العمود
  if (dr.anchor === 'L'){ o.pts[1].x = o.pts[2].x = dr.x0 + e; } else { o.pts[0].x = o.pts[3].x = dr.x1 - e; }
}
let mazeNext = MAZE_FROM, mazeBag = [];
const P2 = Math.PI*2, mzTri = u => 4*Math.abs(u - Math.floor(u + .5)) - 1;
const MAZES = [      // [الطول، إزاحة مركز الممر عن منتصف الطريق، عرض الممر]
  [420, d => 80*Math.sin(P2*d/300), () => 70],
  [400, d => 55*Math.sin(P2*d/200), () => 68],
  [400, d => 85*mzTri(d/230), () => 66],
  [440, d => 95*mzTri(d/360), () => 72],
  [420, d => 70*Math.tanh(1.3*Math.sin(P2*d/300)), () => 68],
  [380, d => 50*Math.tanh(1.3*Math.sin(P2*d/240)), () => 64],
  [440, d => 45*Math.sin(P2*d/220) + 40*Math.sin(P2*d/340), () => 68],
  [460, d => 25*Math.sin(P2*d/150) + 30*Math.sin(P2*d/260) + 20*Math.sin(P2*d/410), () => 70],
  [420, d => 60*Math.sin(P2*d/300), (d, L) => 100 - 38*Math.sin(Math.PI*d/L)],
  [440, d => 50*Math.sin(P2*d/320), d => 84 - 22*Math.sin(P2*d/240)],
  [420, d => 60*Math.tanh(1.5*Math.sin(P2*d/300)), () => 66],
  [420, (d, L) => -90 + 180*(1 - Math.abs(2*d/L - 1)), () => 72],
  [420, (d, L) => 85*mzTri(2*d/L), () => 68],
  [460, (d, L) => (30 + 60*d/L)*Math.sin(P2*d/240), () => 70],
  [460, (d, L) => (80 - 45*d/L)*Math.sin(P2*d/240), () => 68],
  [420, d => 95*Math.tanh(1.6*Math.sin(P2*d/420)), () => 68],
  [400, d => 40*Math.sin(P2*d/340), () => 62],
  [380, d => 40*Math.tanh(1.3*Math.sin(P2*d/200)), () => 70],
  [440, d => 75*Math.tanh(1.3*Math.sin(P2*d/400)), () => 62],
  [440, d => 80*mzTri(d/280) + 12*Math.sin(P2*d/110), () => 70],
  [440, d => 65*Math.sin(P2*d/280), (d, L) => 98 - 36*Math.sin(Math.PI*d/L)],
  [440, d => { const u = (d/300) % 1; return 80*(u < .7 ? -1 + 2*u/.7 : 1 - 2*(u - .7)/.3); }, () => 70],
  [450, d => 40*Math.sin(P2*d/300), d => 100 - 40*Math.pow(Math.sin(Math.PI*d/150), 2)],
  [500, d => 100*Math.sin(P2*d/500), () => 78],
  [480, d => 35*Math.sin(P2*d/180) + 30*Math.sin(P2*d/300 + 1) + 15*Math.sin(P2*d/130 + 2), () => 72]
];
function addMaze(d0){
  if (!mazeBag.length){
    mazeBag = MAZES.map((_, i) => i);
    for (let i=mazeBag.length-1;i>0;i--){ const j = Math.floor(Math.random()*(i+1)); [mazeBag[i], mazeBag[j]] = [mazeBag[j], mazeBag[i]]; }
  }
  const [len, c, gw] = MAZES[mazeBag.pop()], mid = LW/2, step = 14, F = 110, FL = 90, n = Math.ceil(len/step), Lp = [], Rp = [];
  for (let i=0;i<=n;i++){
    const dd = Math.min(len, i*step), ex = F*Math.max(0, 1-dd/FL) + F*Math.max(0, 1-(len-dd)/FL), cc = mid + c(dd, len)*.6, w = gw(dd, len) + 40;
    Lp.push({ x: cc - w/2 - ex, d: d0+dd }); Rp.push({ x: cc + w/2 + ex, d: d0+dd });
  }
  obstacles.push({ pts: [{x:-80,d:d0}, ...Lp, {x:-80,d:d0+len}], min: d0, max: d0+len, color: null });
  obstacles.push({ pts: [{x:LW+80,d:d0}, ...Rp, {x:LW+80,d:d0+len}], min: d0, max: d0+len, color: null });
  return d0 + len + rand(150, 200);
}
/* عقبة ضخمة */
function addBoss(){
  const R = 150, cd = nextD + 190;
  spinners.push({ si: Math.floor(Math.random()*IMG_SHAPES.length), cx: LW/2, cd, R, ang: Math.random()*6.28,
    spin: (Math.random()<.5?-1:1)*rand(.9,1.3), color: pick(SPIN_COLORS), boss: true, warned: false, passed: false });
  nextD = cd + 190 + rand(160, 220);
}
