/* =====================================================================
   07-feature-drawing.js
   رسم القدرات والبوابات والثقوب والليزر والسكاكين والكرات المرتدة وغيرها
   يُحمَّل بعد الملفات السابقة بالترتيب نفسه في index.html (كلها تشترك في النطاق العام).
   ===================================================================== */
'use strict';

/* ---------- رسم الميزات الجديدة ---------- */
function drawArenas(){
  ctx.save(); clipField();
  for (const a of arenas){
    const y0 = Y(a.d1), y1 = Y(a.d0); if (y1 < -10 || y0 > H + 10) continue;
    ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fillRect(OX, y0, FW, y1 - y0);
    ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 2; ctx.setLineDash([8*S, 8*S]);
    ctx.beginPath(); ctx.moveTo(OX, y0); ctx.lineTo(OX + FW, y0); ctx.moveTo(OX, y1); ctx.lineTo(OX + FW, y1); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.restore();
}
function drawBouncers(){
  ctx.save(); clipField();
  for (const b of bouncers){
    const y = Y(b.d); if (y < -30 || y > H + 30) continue;
    const x = X(b.x), r = b.R*S;
    if (b.awake) for (let i = 2; i >= 1; i--){
      ctx.globalAlpha = .14*(3 - i); ctx.fillStyle = b.color; ctx.beginPath();
      ctx.arc(x - b.vx*.018*i*S, y + b.vd*.018*i*S, r, 0, 7); ctx.fill();
    }
    const Lp = LIFT_U*S*.8;
    ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(0,35,80,.22)'; ctx.beginPath(); ctx.arc(x + Lp*.55, y + Lp*.4, r, 0, 7); ctx.fill();   // ظل
    for (let k = 0; k < 4; k++){ ctx.fillStyle = b.color; ctx.beginPath(); ctx.arc(x, y - Lp*k/4, r, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(0,0,30,.42)'; ctx.fill(); }
    const yt = y - Lp;
    ctx.fillStyle = b.color; ctx.beginPath(); ctx.arc(x, yt, r, 0, 7); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.arc(x - r*.3, yt - r*.3, r*.28, 0, 7); ctx.fill();
  }
  ctx.restore();
}
const PU_IMG = { shield: new Image(), slow: new Image() };   // صور القدرات: الدرع والوقت
PU_IMG.shield.src = ICON('shield');
PU_IMG.slow.src = ICON('slow');
const PU_COL = { shield:'#4DA3FF', slow:'#FFD41D', ghost:'#B35CFF', magnet:'#3A8CFF', freeze:'#5AD8FF', rewind:'#3DFF5A', mult:'#FFB300' };
PU_IMG.ghost = new Image(); PU_IMG.ghost.src = ICON('ghost');
PU_IMG.magnet = new Image(); PU_IMG.magnet.src = ICON('magnet');
PU_IMG.freeze = new Image(); PU_IMG.freeze.src = ICON('freeze');
PU_IMG.rewind = new Image(); PU_IMG.rewind.src = ICON('rewind');
PU_IMG.mult = new Image(); PU_IMG.mult.src = ICON('mult');
warmIcons();
function drawPickups(){
  ctx.save(); clipField();
  const now = performance.now()/1000;
  for (const p of pickups){
    if (p.got) continue;
    const y = Y(p.d); if (y < -30 || y > H + 30) continue;
    const x = X(p.x), r = 18*S*(1 + .06*Math.sin(now*4 + p.ph)), im = PU_IMG[p.type];
    ctx.fillStyle = (PU_COL[p.type] || '#FFD41D') + '30'; ctx.beginPath(); ctx.arc(x, y, r*1.6, 0, 7); ctx.fill();
    const rc = raster(im); if (rc) ctx.drawImage(rc, x - r, y - r, r*2, r*2);
  }
  ctx.restore();
}
function drawSlow(){
  const k = Math.max(0, Math.min(1, (1 - timeScale)/.45)); if (k < .02) return;
  ctx.fillStyle = 'rgba(80,150,255,' + (.1*k).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(W/2, H*.6, Math.min(W, H)*.25, W/2, H*.6, Math.max(W, H)*.75);
  g.addColorStop(0, 'rgba(40,90,255,0)'); g.addColorStop(1, 'rgba(40,90,255,' + (.35*k).toFixed(3) + ')');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

/* جسيمات الأجواء (تتغير حسب البيئة) */
const amb = [];
function ambSpawn(p, anywhere){
  const b = BIOMES[curBiome].amb; p.k = Array.isArray(b) ? b[Math.floor(Math.random()*b.length)] : b;
  p.z = rand(.35, 1); p.s = rand(1.2, 3.6)*p.z*((p.k === 'bubble' || p.k === 'leaf') ? 1.6 : 1);
  p.x = Math.random()*W; p.y = anywhere ? Math.random()*H : ((p.k === 'ember' || p.k === 'bubble') ? H + 10 : -10);
  p.a = Math.random()*6.28; p.w = rand(.5, 1.6);
}
function initAmb(){ amb.length = 0; }   // بدون جسيمات/فقاعات في الشاشة
function updateAmb(dt){
  const flow = (state === 'play' ? curSpeed() : 90)*S*.1;
  for (const p of amb){
    const rising = p.k === 'ember' || p.k === 'bubble';
    p.y += (rising ? -(p.k === 'ember' ? 110 : 80)*p.z + flow*.35*p.z : flow*p.z + (p.k === 'leaf' ? 24*p.z : 0))*dt;
    p.a += p.w*dt; p.x += Math.sin(p.a)*14*p.z*dt;
    if (p.y > H + 30 || p.y < -30 || p.x < -30 || p.x > W + 30) ambSpawn(p, false);
  }
}
function drawAmbient(){
  ctx.save();
  for (const p of amb){
    if (p.k === 'dust'){ ctx.globalAlpha = .35*p.z; ctx.fillStyle = rgba(cur.wall); ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 7); ctx.fill(); }
    else if (p.k === 'bubble'){ ctx.globalAlpha = .45*p.z; ctx.strokeStyle = rgba(cur.wall); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(p.x, p.y, p.s*1.4, 0, 7); ctx.stroke(); }
    else if (p.k === 'leaf'){ ctx.globalAlpha = .45*p.z; ctx.fillStyle = rgba(cur.edge); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a*1.3); ctx.beginPath(); ctx.ellipse(0, 0, p.s*1.6, p.s*.8, 0, 0, 7); ctx.fill(); ctx.restore(); }
    else if (p.k === 'ember'){ ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (.35 + .35*Math.sin(p.a*3))*p.z; ctx.fillStyle = '#FF9D3B'; ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 7); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; }
    else { ctx.globalAlpha = (.25 + .5*Math.abs(Math.sin(p.a*2)))*p.z; ctx.strokeStyle = rgba(cur.trail); ctx.lineWidth = 1.2; const s = p.s*1.6; ctx.beginPath(); ctx.moveTo(p.x - s, p.y); ctx.lineTo(p.x + s, p.y); ctx.moveTo(p.x, p.y - s); ctx.lineTo(p.x, p.y + s); ctx.stroke(); }
  }
  ctx.restore();
}

/* منطق الإضافات كل خطوة */
function extras(dt){
  moveKnives(frzT > 0 ? 0 : dt); moveBouncers(frzT > 0 ? 0 : dt*obsMul());
  if (sizeT > 0){ sizeT -= dt; if (sizeT <= 0) sizeMul = 1; }
  if (revT > 0) revT -= dt;
  ballR += (BALL_R*sizeMul - ballR) * (1 - Math.exp(-10*dt));
  if (magT > 0){        // مغناطيس: اجذب الحلوى والقدرات القريبة
    for (const arr of [candies, pickups]) for (const c of arr){
      if (c.got) continue; const dx = ball.x - c.x, dd = ball.d - c.d, L = Math.hypot(dx, dd);
      if (L < MAG_R && L > .5){ const v = Math.min(L, (380 + 900*(1 - L/MAG_R))*dt); c.x += dx/L*v; c.d += dd/L*v; }
    }
  }
  // ثقوب سوداء: سحب جانبي + خطر في المركز
  for (const h of holes){
    h.ang += dt*3;
    const dx = h.x-ball.x, dd = h.d-ball.d, dist = Math.hypot(dx, dd);
    if (dist < h.infl){
      const s = 1 - dist/h.infl, shift = Math.sign(dx)*Math.min(Math.abs(dx), 230*s*dt);
      ball.x += shift; ball.tx = Math.max(ballR, Math.min(LW-ballR, ball.tx + shift));
    }
    if (dist < h.core + ballR*.5){ hurt(); if (state !== 'play') return; }
  }
  // بوابات
  for (const g of gates){
    if (!g.used && Math.hypot(g.x - ball.x, g.d - ball.d) < 22 + ballR*.7){
      g.used = true; const T = GATE_TYPES[g.type];
      if (g.type === 'shrink'){ sizeMul = .62; sizeT = SIZE_TIME; }
      else if (g.type === 'grow'){ sizeMul = 1.6; sizeT = SIZE_TIME; }
      else if (g.type === 'dash'){ ghostT = DASH_TIME; }
      else revT = REV_TIME;
      toast(T.icon, T.color); burst(g.x, g.d, T.color, 14); Snd.gate(g.type); vib(18);
    }
  }
  // قدرات مؤقتة
  for (const p of pickups){ if (!p.got && Math.hypot(p.x - ball.x, p.d - ball.d) < 20 + ballR*.7) collect(p); }
  for (const c of candies){ if (!c.got && Math.hypot(c.x - ball.x, c.d - ball.d) < 14 + ballR*.8) collectCandy(c); }
  // أصوات تحذير الليزر
  for (const l of lasers){
    const s = laserState(l);
    if (l._s !== s){
      if (l._s !== undefined && ball.d > l.d0 - 320 && ball.d < l.d1 + 40){ if (s === 1) Snd.laserWarn(); else if (s === 2) Snd.laserOn(); }
      l._s = s;
    }
  }
  // الزعيم
  for (const o of spinners){
    if (!o.boss) continue;
    if (!o.warned && ball.d > o.cd - 36*UNITS_PER_METER){ o.warned = true; toast('!', '#FF3B6B'); }
  }
}

/* رسم الإضافات */
const clipField = () => { ctx.beginPath(); ctx.rect(OX,0,FW,H); ctx.clip(); };
function drawGates(){
  ctx.save(); clipField();
  const now = performance.now()/1000;
  for (const g of gates){
    if (g.used) continue;
    const y = Y(g.d); if (y < -30 || y > H + 30) continue;
    const T = GATE_TYPES[g.type], im = GATE_IMG[g.type], x = X(g.x), r = 18*S*(1 + .06*Math.sin(now*4 + g.d));
    ctx.fillStyle = T.color + '30'; ctx.beginPath(); ctx.arc(x, y, r*1.6, 0, 7); ctx.fill();
    const rc = raster(im); if (rc) ctx.drawImage(rc, x - r, y - r, r*2, r*2);
  }
  ctx.restore();
}
function drawHoles(){
  ctx.save(); clipField();
  for (const h of holes){
    const y = Y(h.d); if (y < -120*S || y > H + 120*S) continue;
    const x = X(h.x), tc = rgba(OBS_HOLE);
    ctx.strokeStyle = rgba(OBS_HOLE, .16); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, h.infl*S, 0, 7); ctx.stroke();
    const dg = ctx.createRadialGradient(x, y, h.core*S, x, y, h.near*S);
    dg.addColorStop(0, rgba(OBS_HOLE, .45)); dg.addColorStop(1, rgba(OBS_HOLE, 0));
    ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(x, y, h.near*S, 0, 7); ctx.fill();
    ctx.lineCap = 'round'; ctx.lineWidth = 2.4*S; ctx.strokeStyle = rgba(OBS_HOLE, .6);
    for (let arm=0; arm<3; arm++){
      ctx.beginPath();
      for (let i=0;i<=30;i++){
        const f = i/30, rad = (h.core*.9 + (h.infl*.8 - h.core*.9)*f)*S, a = h.ang + arm*2.094 + f*3.2;
        i ? ctx.lineTo(x + rad*Math.cos(a), y + rad*Math.sin(a)) : ctx.moveTo(x + rad*Math.cos(a), y + rad*Math.sin(a));
      }
      ctx.stroke();
    }
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(x, y, h.core*S, 0, 7); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = tc; ctx.stroke();
  }
  ctx.restore();
}
function drawLasers(){
  ctx.save(); clipField();
  for (const l of lasers){
    const yT = Y(l.d1 + 80), yB = Y(l.d0 - 80); if (yB < -20 || yT > H + 20) continue;
    const st = laserState(l), segs = laserSegs(l), path = new Path2D();
    for (const [ax,ay,bx,by] of segs){ path.moveTo(X(ax), Y(ay)); path.lineTo(X(bx), Y(by)); }
    ctx.lineCap = 'round';
    if (st === 0){ ctx.strokeStyle = 'rgba(255,45,85,.18)'; ctx.lineWidth = 1.5; ctx.setLineDash([4,8]); ctx.stroke(path); }
    else if (st === 1){ ctx.strokeStyle = Math.floor(performance.now()/90)%2 ? 'rgba(255,45,85,.85)' : 'rgba(255,45,85,.25)'; ctx.lineWidth = 2; ctx.setLineDash([6,5]); ctx.stroke(path); }
    else { ctx.setLineDash([]); ctx.strokeStyle = 'rgba(255,45,85,.35)'; ctx.lineWidth = 16*S; ctx.stroke(path);
           ctx.strokeStyle = '#FF2D55'; ctx.lineWidth = 6*S; ctx.stroke(path); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2*S; ctx.stroke(path); }
    ctx.setLineDash([]);
    const pts = segs.flatMap(([ax,ay,bx,by]) => [[ax,ay],[bx,by]]);
    for (const [px,py] of pts){ ctx.fillStyle = '#1a0a10'; ctx.beginPath(); ctx.arc(X(px), Y(py), 7*S, 0, 7); ctx.fill();
      ctx.lineWidth = 2.4; ctx.strokeStyle = st === 2 ? '#fff' : '#FF2D55'; ctx.stroke(); }
  }
  ctx.restore();
}
const smooth = k => { k = Math.max(0, Math.min(1, k)); return k*k*(3-2*k); };
