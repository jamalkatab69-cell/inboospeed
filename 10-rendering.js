/* =====================================================================
   10-rendering.js
   الرسم: الخلفية، السحب، العقبات (مع الارتفاع والظل)، الحلوى...
   يُحمَّل بعد الملفات السابقة بالترتيب نفسه في index.html (كلها تشترك في النطاق العام).
   ===================================================================== */
'use strict';

/* ---------- الرسم ---------- */
const X = x => OX + FW/2 + (x - camX)*S;
const Y = d => BY - (d - ball.d)*S;

function mkCloudSpr(seed){
  const c = document.createElement('canvas'); c.width = 420; c.height = 200; const g = c.getContext('2d');
  let s = seed; const rn = () => (s = (s*16807) % 2147483647)/2147483647, puffs = [];
  for (let i = 0; i < 9; i++){ const t = i/8, k = Math.sin(t*Math.PI); puffs.push([60 + t*300 + (rn()-.5)*24, 124 - k*30 + (rn()-.5)*14, (k*.6 + .4)*50*(.8 + rn()*.4)]); }
  for (let i = 0; i < 4; i++){ const t = .25 + i*.17; puffs.push([60 + t*300, 88 - Math.sin(t*Math.PI)*18 + (rn()-.5)*10, 32 + rn()*18]); }
  for (const [x,y,r] of puffs){ const q = g.createRadialGradient(x, y + r*.3, r*.1, x, y + r*.3, r); q.addColorStop(0, 'rgba(160,200,232,.9)'); q.addColorStop(1, 'rgba(160,200,232,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y + r*.3, r, 0, 7); g.fill(); }
  for (const [x,y,r] of puffs){ const q = g.createRadialGradient(x - r*.2, y - r*.35, r*.05, x, y - r*.1, r*.95); q.addColorStop(0, '#fff'); q.addColorStop(.55, 'rgba(255,255,255,.92)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y - r*.1, r, 0, 7); g.fill(); }
  return c;
}
const CLOUD_SPR = [11, 29, 47].map(mkCloudSpr);
const CLOUDS = Array.from({length: 7}, (_, i) => ({ x: Math.random(), y: Math.random(), s: .7 + Math.random()*.7, v: .12 + Math.random()*.22, k: i % 3 }));
let skyC = null, cloudC = [], bgKey = '';
function buildBG(){
  bgKey = W + 'x' + H + 'x' + dpr;
  skyC = document.createElement('canvas'); skyC.width = cv.width; skyC.height = cv.height;
  const s = skyC.getContext('2d'), g = s.createLinearGradient(0, 0, 0, skyC.height);
  g.addColorStop(0, '#2fb1ff'); g.addColorStop(.45, '#7fdcff'); g.addColorStop(1, '#f1fdff');
  s.fillStyle = g; s.fillRect(0, 0, skyC.width, skyC.height);
  cloudC = CLOUDS.map(c => {
    const w = FW*.62*c.s, h = w*200/420, m = document.createElement('canvas');
    m.width = Math.max(1, Math.round(w*dpr)); m.height = Math.max(1, Math.round(h*dpr));
    const q = m.getContext('2d'); q.globalAlpha = .9; q.drawImage(CLOUD_SPR[c.k], 0, 0, m.width, m.height);
    return { img: m, w, h };
  });
}
function drawBG(){
  if (bgKey !== W + 'x' + H + 'x' + dpr) buildBG();
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(skyC, 0, 0); ctx.restore();   // نسخ مباشر بلا تمديد
  ctx.save(); ctx.beginPath(); ctx.rect(OX, 0, FW, H); ctx.clip();
  const L = H*1.4;
  CLOUDS.forEach((c, i) => { const m = cloudC[i], y = ((c.y*L + ball.d*S*c.v) % L) - H*.2; if (y < -m.h/2 || y > H + m.h/2) return; ctx.drawImage(m.img, OX + c.x*FW - m.w/2, y - m.h/2, m.w, m.h); });
  const step = 110, d0 = Math.floor((ball.d - (H - BY)/S)/step)*step - step, d1 = ball.d + BY/S + step;
  ctx.fillStyle = '#8fe3ff';
  for (let d = d0; d < d1; d += step){
    const y = Y(d); ctx.globalAlpha = Math.max(.1, Math.min(.75, .15 + .7*y/H));
    ctx.beginPath(); ctx.moveTo(OX, y); ctx.lineTo(OX + FW/2, y - 34*S); ctx.lineTo(OX + FW, y); ctx.lineTo(OX + FW, y + 22*S); ctx.lineTo(OX + FW/2, y - 12*S); ctx.lineTo(OX, y + 22*S); ctx.closePath(); ctx.fill();
  }
  ctx.globalAlpha = 1; ctx.restore();
  if (!lowFx) drawAmbient();
}

const LIFT_U = 14;   // ارتفاع العقبات عن الأرض (وحدات لعبة): تبدو بارزة لا ملتصقة
function drawCloud(o){
  let ux = 0; for (const q of o.pts) ux += q.x; ux /= o.pts.length;
  const R = (o.max - o.min)/2, cx = X(ux), cy0 = Y((o.min + o.max)/2), r = R*S, n = 9, Lp = LIFT_U*S;
  const puffs = (dy, grow) => { const cy = cy0 - dy; ctx.beginPath(); ctx.arc(cx, cy, r*.72 + grow, 0, 7);
    for (let k = 0; k < n; k++){ const a = o.ph + k*2*Math.PI/n, pr = r*(.42 + .05*Math.sin(k*2.3)); ctx.moveTo(cx + Math.cos(a)*(r - pr) + pr + grow, cy + Math.sin(a)*(r - pr)); ctx.arc(cx + Math.cos(a)*(r - pr), cy + Math.sin(a)*(r - pr), pr + grow, 0, 7); } };
  ctx.save();
  ctx.save(); ctx.translate(Lp*.55, Lp*.4); ctx.fillStyle = 'rgba(0,35,80,.2)'; puffs(0, 0); ctx.fill(); ctx.restore();   // ظل على الأرض
  for (let k = 0; k < 4; k++){ ctx.fillStyle = k ? '#b9c9e0' : '#8ea6c6'; puffs(Lp*k/4, 0); ctx.fill(); }               // جدار جانبي (طبقات)
  ctx.fillStyle = '#9db3cf'; puffs(Lp, 3*S); ctx.fill();      // حافة رمادية فاتحة
  ctx.fillStyle = '#ffffff'; puffs(Lp, 0); ctx.fill();         // السطح العلوي الأبيض
  ctx.restore();
}
function drawObstacles(){
  ctx.save();
  ctx.beginPath(); ctx.rect(OX,0,FW,H); ctx.clip();
  ctx.lineJoin = 'round';
  const Lp = LIFT_U*S, camD = ball.d - pCamBack, camX0 = LW/2;
  const trace = P => { ctx.beginPath(); P.forEach((p,i) => i ? ctx.lineTo(X(p.x),Y(p.d)) : ctx.moveTo(X(p.x),Y(p.d))); ctx.closePath(); };
  for (let oi = obstacles.length - 1; oi >= 0; oi--){      // من الأبعد إلى الأقرب كي يتراكب المجسم صحيحاً
    const o = obstacles[oi];
    const yTop = Y(o.max), yBot = Y(o.min);
    if (yBot < -40 - Lp || yTop > H + 40) continue;
    if (o.nocol) continue;
    if (o.cloud){ drawCloud(o); continue; }
    const col = o.color || OBS_FILL, P = o.pts, n = P.length;
    trace(P); ctx.save(); ctx.translate(Lp*.55, Lp*.4); ctx.fillStyle = 'rgba(0,35,80,.22)'; ctx.fill(); ctx.restore();   // ظل على الأرض
    let A = 0; for (let i = 0; i < n; i++){ const a = P[i], b = P[(i + 1) % n]; A += a.x*b.d - b.x*a.d; }
    const sg = A > 0 ? 1 : -1;
    for (let i = 0; i < n; i++){                                // الجدران الجانبية المواجهة للكاميرا
      const a = P[i], b = P[(i + 1) % n], ex = b.x - a.x, ed = b.d - a.d;
      if (sg*ed*(camX0 - (a.x + b.x)/2) - sg*ex*(camD - (a.d + b.d)/2) <= 0) continue;
      const ax = X(a.x), ay = Y(a.d), bx = X(b.x), by = Y(b.d);
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.lineTo(bx, by - Lp); ctx.lineTo(ax, ay - Lp); ctx.closePath();
      ctx.fillStyle = col; ctx.fill(); ctx.fillStyle = 'rgba(0,0,30,.42)'; ctx.fill();
      ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.stroke();
    }
    ctx.save(); ctx.translate(0, -Lp); trace(P);                 // السطح العلوي مرفوع عن الأرض
    ctx.fillStyle = col; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,.34)'; ctx.stroke();
    ctx.lineWidth = 2.4; ctx.strokeStyle = OBS_EDGE; ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function starPath(x, y, r, rot){
  ctx.beginPath();
  for (let k = 0; k < 10; k++){
    const a = rot - Math.PI/2 + k*Math.PI/5, rr = k % 2 ? r*.45 : r;
    k ? ctx.lineTo(x + rr*Math.cos(a), y + rr*Math.sin(a)) : ctx.moveTo(x + rr*Math.cos(a), y + rr*Math.sin(a));
  }
  ctx.closePath();
}
function drawStarTrail(xs, n){
  const SP = 30, r0 = ballR*S*1.15;
  let nd = Math.ceil(trail[0].d/SP)*SP;
  ctx.fillStyle = rgba(cur.trail); ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < n && nd <= ball.d - 4;){
    if (trail[i].d >= nd){
      const age = Math.min(1, (ball.d - nd)/TRAIL_LEN);
      ctx.globalAlpha = 1 - .7*age;
      starPath(X(xs[i]), Y(nd), r0*(1 - .65*age), nd*.04); ctx.fill(); ctx.stroke();
      nd += SP;
    } else i++;
  }
  ctx.globalAlpha = 1;
}
let XS = new Float32Array(512), XT = new Float64Array(512), EXT = new Float64Array(640), PRE = new Float64Array(641);
/* تنعيم مسار الذيل: ثلاث مراحل من المتوسط المتحرك (≈ نواة ناعمة) فتصير الانعطافات منحنيات دائرية بلا زوايا.
   الذيل يُثبَّت بتكرار قيمته، والرأس بانعكاس النقاط حوله فيبقى ملتصقاً بالكرة تماماً. */
function smoothTrailX(n){
  const WM = 24;
  if (XS.length < n + 8){ XS = new Float32Array(n*2 + 64); XT = new Float64Array(n*2 + 64); }
  if (EXT.length < n + 2*WM + 8){ EXT = new Float64Array((n + 2*WM)*2 + 64); PRE = new Float64Array(EXT.length + 1); }
  const wCap = Math.min(WM, (n - 1) >> 1);
  for (let i = 0; i < n; i++) XT[i] = trail[i].x;
  for (let pass = 0; pass < 3; pass++){
    for (let k = 0; k < WM; k++) EXT[k] = XT[0];
    for (let j = 0; j < n; j++) EXT[j + WM] = XT[j];
    const h = XT[n-1];
    for (let k = 1; k <= WM; k++){ const r = n - 1 - k; EXT[n - 1 + k + WM] = 2*h - XT[r < 0 ? 0 : r]; }
    const L = n + 2*WM; PRE[0] = 0;
    for (let k = 0; k < L; k++) PRE[k+1] = PRE[k] + EXT[k];
    for (let i = 0; i < n; i++){
      const age = Math.min(1, (ball.d - trail[i].d)/TRAIL_LEN), w = Math.min(wCap, Math.round(8 + age*16));
      XT[i] = (PRE[i + w + WM + 1] - PRE[i - w + WM])/(2*w + 1);
    }
  }
  for (let i = 0; i < n; i++) XS[i] = XT[i];
  return XS;
}
function drawTrail(){
  const n = trail.length; if (n < 3) return;
  // تنعيم: الرأس ثابت عند الكرة، وكلما ابتعدنا للذيل زاد التنعيم فاختفت التعرجات
  const xs = smoothTrailX(n);
  ctx.save();
  ctx.beginPath(); ctx.rect(OX,0,FW,H); ctx.clip();
  if (cfg.star){ drawStarTrail(xs, n); ctx.restore(); return; }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const path = new Path2D();
  path.moveTo(X(xs[n-1]), Y(trail[n-1].d));
  for (let i=n-2;i>0;i--){
    const mx = (X(xs[i])+X(xs[i-1]))/2, my = (Y(trail[i].d)+Y(trail[i-1].d))/2;
    path.quadraticCurveTo(X(xs[i]), Y(trail[i].d), mx, my);
  }
  path.lineTo(X(xs[0]), Y(trail[0].d));
  const sk2 = SKIN_MAP[cfg.trail];
  if (sk2){ drawSkinTrail(path, xs, n, sk2); ctx.restore(); return; }
  ctx.strokeStyle = rgba(cur.trail, 1);   // لون واحد كامل بلا شفافية ولا توهج
  ctx.lineWidth = ballR*2*S; ctx.stroke(path);
  ctx.restore();
}
