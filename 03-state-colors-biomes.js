/* =====================================================================
   03-state-colors-biomes.js
   حالة اللعبة، ألوان الخلفية، والبيئات الست (الفجر ... الفوضى)
   يُحمَّل بعد الملفات السابقة بالترتيب نفسه في index.html (كلها تشترك في النطاق العام).
   ===================================================================== */
'use strict';

/* ---------- حالة اللعبة ---------- */
let runCandy = 0;   // حلوى الجولة الحالية (تظهر في الأعلى وتبدأ من 0)
let state = 'ready', t = 0, best = 0, deadAt = 0, shake = 0;
const ball = { x: LW/2, tx: LW/2, d: 0 };
let obstacles = [], trail = [], parts = [], nextD = 0;
let blinkP = -1, blinkIn = 1.5;

/* ---------- ألوان الخلفية (من ColorHunt فقط) ---------- */
// كل مجموعة: أعلى الخلفية، أسفلها، حواف الجدران، لون الخط
const SCHEMES = (A => A.concat(A))([
  ['#3ec1ff','#e9fbff','#2b9fd9','#14689c','#ff9a1f'],
  ['#4fb8ff','#f2feff','#26c6da','#0e7c8a','#ff7a1a'],
  ['#5aa9ff','#eefcff','#5b7cfa','#2a3fb5','#ffb300'],
  ['#42cfff','#f4ffff','#ff5d7a','#b3123a','#ffae00'],
  ['#6ad0ff','#ecfeff','#a46bff','#5a2db3','#ffa51f'],
  ['#38b6ff','#ffffff','#1fb5a4','#0b6f64','#ff8a00'],
  ['#52c3ff','#f0fbff','#ff6bd6','#a0149b','#ffa000'],
  ['#45b0ff','#f7ffff','#3aa0e0','#0f5a8a','#ff9500']
]);
const hex = h => [parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16)];
const KEYS = ['top','bot','wall','edge','trail'];
const toScheme = a => { const o = {}; KEYS.forEach((k,i) => o[k] = hex(a[i])); return o; };
const cur = toScheme(SCHEMES[0]);
let palFrom = null, palTo = null, palT = 99, palIdx = 0, lastSwitch = 0;
const ease = k => k<.5 ? 2*k*k : 1-Math.pow(-2*k+2,2)/2;
const clone = o => { const c = {}; KEYS.forEach(k => c[k] = [...o[k]]); return c; };
function switchColor(){
  const pool = BIOMES[curBiome].schemes; let n; do { n = pool[Math.floor(Math.random()*pool.length)]; } while (n === palIdx && pool.length > 1);
  palIdx = n; palFrom = clone(cur); palTo = toScheme(SCHEMES[n]); palT = 0;
}
function updatePalette(dt){
  if (palT < COLOR_FADE){
    palT += dt; const k = ease(Math.min(1, palT/COLOR_FADE));
    for (const key of KEYS)
      for (let i=0;i<3;i++) cur[key][i] = palFrom[key][i] + (palTo[key][i]-palFrom[key][i])*k;
  }
  if (state === 'play' && t - lastSwitch >= COLOR_EVERY){ lastSwitch = t; switchColor(); }
}
const rgba = (c,a=1) => `rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
const trailColor = () => rgba(cur.trail);
const OBS_FILL = rgba(hex(SCHEMES[0][2])), OBS_EDGE = rgba(hex(SCHEMES[0][3]), .85), OBS_HOLE = hex(SCHEMES[0][4]);   // ألوان العقبات ثابتة لا تتغير مع الزمن أو البيئة

/* ---------- بيئات: كل 500 متر تتغير الأجواء والعقبات المسيطرة (من الأسهل إلى الأصعب) ---------- */
const BIOME_LEN_M = 500;
const BIOMES = [
  { schemes:[0,5,7,8,4,3], amb:'dust', space:1.15, spin:.14, hole:0, gate:.10, pu:.13, maze:null,            // 0 الفجر
    sec:[['tunnel',.07],['movers',.05],['bouncers',.10]],
    cr:[2,2], crP:2.6, crW:190, bn:[7,7], bs:[110,150] },
  { schemes:[2,6,9,14,1], amb:'dust', space:1.05, spin:.20, hole:.04, gate:.11, pu:.11, maze:[170,240],      // 1 المحيط
    sec:[['tunnel',.10],['movers',.06],['shapeMovers',.06],['bouncers',.12],['crushers',.05]],
    cr:[2,3], crP:2.4, crW:170, bn:[7,7], bs:[130,180] },
  { schemes:[3,10,13,2,14], amb:'leaf', space:1.00, spin:.24, hole:.06, gate:.11, pu:.10, maze:[140,210],      // 2 الغابة
    sec:[['tunnel',.09],['shapeMovers',.07],['bouncers',.12],['crushers',.07]],
    cr:[3,3], crP:2.2, crW:150, bn:[7,7], bs:[150,210] },
  { schemes:[11,12,0,9,1], amb:'ember', space:.97, spin:.28, hole:.08, gate:.10, pu:.09, maze:[115,180],         // 3 الجحيم
    sec:[['tunnel',.08],['shapeMovers',.08],['crushers',.08],['bouncers',.12]],
    cr:[3,4], crP:2.0, crW:130, bn:[7,7], bs:[170,240] },
  { schemes:[15,12,6,4,1], amb:'spark', space:.94, spin:.28, hole:.09, gate:.10, pu:.09, maze:[100,160],          // 4 النيون
    sec:[['tunnel',.06],['shapeMovers',.07],['crushers',.09],['bouncers',.14]],
    cr:[3,4], crP:1.9, crW:120, bn:[7,7], bs:[190,260] },
  { schemes:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15], amb:['dust','leaf','ember','spark'],                         // 5 الفوضى (∞)
    space:.90, spin:.30, hole:.10, gate:.10, pu:.09, maze:[85,140],
    sec:[['tunnel',.06],['movers',.03],['shapeMovers',.08],['crushers',.10],['bouncers',.16]],
    cr:[4,4], crP:1.7, crW:105, bn:[7,7], bs:[200,280] }
];
BIOMES.forEach(b => { b.pu = Math.min(.9, b.pu*2); });
BIOMES.forEach((b, i) => b.sec.push(['laserShapes', i ? .07 : .04]));   // مضاعفة عدد القدرات في الطريق
const biomeIdx = m => Math.min(BIOMES.length - 1, Math.floor(m/BIOME_LEN_M));
let curBiome = 0;
