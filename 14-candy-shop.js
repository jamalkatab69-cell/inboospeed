/* =====================================================================
   14-candy-shop.js
   الحلوى والمتجر وإحداثيات الرسم النهائية للكرة والمسار
   يُحمَّل بعد الملفات السابقة بالترتيب نفسه في index.html (كلها تشترك في النطاق العام).
   ===================================================================== */
'use strict';

/* ================= الحلوى والمتجر ================= */
const CANDY_P = .6;                    // احتمال ظهور صف حلوى في كل فراغ بين العقبات
function mkCandySprite(){
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const P = (pts, f) => { g.beginPath(); pts.forEach((p,i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.closePath(); g.fillStyle = f; g.fill(); };
  const l = [6,52], tl = [30,26], tr = [98,26], r = [122,52], b = [64,120], a = [46,52], k = [84,52];
  P([l,tl,a], '#ff8cff'); P([tl,tr,k,a], '#f35cff'); P([tr,r,k], '#c21be6'); P([l,a,b], '#b414d8'); P([a,k,b], '#e04cff'); P([k,r,b], '#8d0bb0');
  g.lineJoin = 'round'; g.strokeStyle = '#5d0a78'; g.lineWidth = 5; g.beginPath(); [l,tl,tr,r,b].forEach((p,i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.closePath(); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(38,36); g.lineTo(52,36); g.stroke();
  return c;
}
const CANDY_SPR = mkCandySprite(), CANDY_URL = CANDY_SPR.toDataURL();
document.querySelectorAll('img[data-candy]').forEach(im => { im.src = CANDY_URL; });
let candy = Math.max(0, parseInt(LS.get('fb-candy'), 10) || 0), candies = [];
const fmtN = n => n >= 10000 ? Math.round(n/1000) + 'K' : n >= 1000 ? (Math.floor(n/100)/10).toString().replace(/\.0$/, '') + 'K' : String(n);
function setCandyHud(){ $('candyN').textContent = fmtN(runCandy); $('shopBalN').textContent = fmtN(candy); }
let candyDirty = false;   // يُحفظ الرصيد عند التوقف أو الاصطدام أو الخروج، لا أثناء اللعب
const saveCandy = () => { candyDirty = false; LS.set('fb-candy', String(candy)); };
const flushCandy = () => { if (candyDirty) saveCandy(); };
addEventListener('pagehide', flushCandy);
const OWN = new Set(); try { for (const id of JSON.parse(LS.get('fb-own') || '[]')) if (SKIN_MAP[id]) OWN.add(id); } catch(e){}
OWN.add('ruby');
const saveOwn = () => LS.set('fb-own', JSON.stringify([...OWN]));
if (!OWN.has(cfg.trail)) cfg.trail = 'ruby';

// ترتيب المتجر والأسعار (بالحلوى)
/* الترتيب: الشخصيات بلا شيء فوق الرأس أولاً وأرخص، ثم ذات الزينة بالأغلى */
const SHOP = [['ruby',0],['sapphire',3500],['circuit',4000],['nebula',5000],['rainbow',5500],
  ['azure',6000],['melon',6500],['slime',7200],['toxic',8000],['lava',9000],
  ['fire',15000],['claw',17000],['water',22000],['cosmos',24000],['starry',27000],
  ['ice',28000],['amethyst',31000],['glitch',33000],['checker',35000],['cowboy',37000],
  ['candy',40000],['ghost',45000],['ninja',50000],['emoji',56000],['agent',70000],
  ['gem',78000],['wizard',83000],['gold',88000],['phoenix',95000],['hearts',99000],
  ['angel',110000],['neoncat',150000],['storm',200000],['skull',290000],['dj',500000]];
const PRICE = Object.fromEntries(SHOP);

function addCandies(d0, d1){
  if (d1 - d0 < 170 || Math.random() > CANDY_P) return;
  const n = ri(4, 6), step = Math.min(38, (d1 - d0 - 80)/(n - 1)), x0 = rand(70, LW - 70), amp = Math.random() < .5 ? 0 : rand(30, 55), ph = rand(0, 6.28), slope = Math.random() < .4 ? rand(-14, 14) : 0;
  for (let i = 0; i < n; i++){
    const x = Math.max(40, Math.min(LW - 40, x0 + (amp ? Math.sin(ph + i*.9)*amp : 0) + slope*i));
    candies.push({ x, d: d0 + 40 + i*step, got: false, ph: i*.6 });
  }
}
function collectCandy(c){
  c.got = true; { const g = mulT > 0 ? 2 : 1; candy += g; runCandy += g; } candyDirty = true; setCandyHud(); Snd.candy(); burst(c.x, c.d, '#e02bff', 5);
}
function drawCandies(){
  ctx.save(); clipField(); const now = performance.now()/1000;
  for (const c of candies){
    if (c.got) continue; const y = Y(c.d); if (y < -30 || y > H + 30) continue;
    const x = X(c.x), r = 12*S*(1 + .05*Math.sin(now*5 + c.ph));
    ctx.fillStyle = 'rgba(224,43,255,.2)'; ctx.beginPath(); ctx.arc(x, y, r*1.55, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(x, y); ctx.rotate(now*1.4 + c.ph); ctx.drawImage(CANDY_SPR, -r, -r, r*2, r*2); ctx.restore();
  }
  ctx.restore();
}

/* معاينة السكين داخل بطاقة المتجر (تستعمل نفس رسم اللعبة) */
function renderPreview(sk, cv){
  const pg = cv.getContext('2d'), old = ctx; ctx = pg;
  try {
    const CW = cv.width, CH = cv.height, r = 21, cx = CW/2, cy = 84, w = r*2, k = w/SK_W, bb = CH - 10;
    pg.clearRect(0, 0, CW, CH);
    pg.save(); pg.globalCompositeOperation = 'lighter'; pg.lineCap = 'round'; pg.strokeStyle = skGlow(sk, .5);
    for (const [m, a] of [[2.1,.07],[1.6,.1],[1.25,.16]]){ pg.globalAlpha = a; pg.lineWidth = w*m; pg.beginPath(); pg.moveTo(cx, cy); pg.lineTo(cx, bb - r); pg.stroke(); }
    pg.restore();
    pg.save(); pg.beginPath(); pg.moveTo(cx - r, cy); pg.lineTo(cx - r, bb - r); pg.arc(cx, bb - r, r, Math.PI, 0, true); pg.lineTo(cx + r, cy); pg.closePath(); pg.clip();
    for (let y0 = cy; y0 < bb; y0 += SK_T*k) pg.drawImage(skinTex(sk), 0, 0, SK_W, SK_T, cx - r, y0, w, SK_T*k + 1);   // يتكرر النسيج حتى آخر الذيل بلا تعتيم
    pg.restore();
    const u = w/(BALL_R*2);
    for (const d of sk.dec){ const fn = DEC[d.t]; if (!fn) continue; for (let n = 1, y = cy + r*1.2; y < bb - 6; n++, y += d.sp*u) fn(cx, y, n & 1 ? 1 : -1, hh(n, d.sp), u, w, .4 + n*.37, d, n); }
    drawHead(sk, cx, cy, r, .4, 'back');
    const g = pg.createRadialGradient(cx - r*.3, cy - r*.35, r*.1, cx, cy, r); g.addColorStop(0, '#2b2b2b'); g.addColorStop(1, '#050505');
    pg.fillStyle = g; pg.beginPath(); pg.arc(cx, cy, r, 0, 7); pg.fill(); pg.lineWidth = r*.17; pg.strokeStyle = sk.rim; pg.stroke();
    for (const sx of [-1, 1]){
      const ex = cx + sx*.41*r, ey = cy - .2*r, er = .25*r, gg = pg.createRadialGradient(ex, ey, er*.6, ex, ey, er*2.6);
      gg.addColorStop(0, 'rgba(255,255,255,.65)'); gg.addColorStop(1, 'rgba(255,255,255,0)');
      pg.fillStyle = gg; pg.beginPath(); pg.arc(ex, ey, er*2.6, 0, 7); pg.fill(); pg.fillStyle = '#fff'; pg.beginPath(); pg.arc(ex, ey, er, 0, 7); pg.fill();
    }
    drawHead(sk, cx, cy, r, .4, 'front');
  } finally { ctx = old; }
}

let buyArm = '', buyTimer = 0;
function shopMsg(t, bad){ const m = $('shopMsg'); m.textContent = t; m.classList.toggle('bad', !!bad); m.classList.remove('show'); void m.offsetWidth; m.classList.add('show'); }
function refreshShop(){
  setCandyHud();
  for (const b of document.querySelectorAll('#shopGrid .card')){
    const id = b.dataset.id, price = PRICE[id], own = OWN.has(id), pr = b.querySelector('.pr');
    b.classList.toggle('lock', !own); b.classList.toggle('eq', cfg.trail === id); b.classList.toggle('can', !own && candy >= price);
    if (cfg.trail === id) pr.textContent = tt('equipped');
    else if (own) pr.textContent = tt('use');
    else if (buyArm === id) pr.textContent = tt('buy');
    else pr.innerHTML = '<img class="candy-ico" src="' + CANDY_URL + '" alt=""><b>' + fmtN(price) + '</b>';
  }
}
function buildShop(){
  const grid = $('shopGrid'); grid.innerHTML = '';
  SHOP.forEach(([id], i) => {
    const b = document.createElement('button'); b.className = 'card'; b.dataset.id = id; b.setAttribute('aria-label', id);
    b.innerHTML = '<span class="num">' + (i + 1) + '</span><canvas width="112" height="300"></canvas><span class="lk"><svg viewBox="0 0 24 24"><path d="M7 10V7.5a5 5 0 0 1 10 0V10" fill="none" stroke="#d9d9d9" stroke-width="2.2" stroke-linecap="round"/><rect x="4.5" y="10" width="15" height="11" rx="2.6" fill="#f2f2f2"/><circle cx="12" cy="15" r="1.7" fill="#050505"/><rect x="11.2" y="15.5" width="1.6" height="3.4" rx=".8" fill="#050505"/></svg></span><span class="ok">✓</span><span class="pr"></span>';
    grid.appendChild(b); SKIN_MAP[id]._cv = b.querySelector('canvas');
  });
  SHOP.forEach(([id], i) => setTimeout(() => renderPreview(SKIN_MAP[id], SKIN_MAP[id]._cv), 80 + i*45));
  refreshShop();
}
$('shopGrid').addEventListener('click', e => {
  const b = e.target.closest('.card'); if (!b) return; const id = b.dataset.id, price = PRICE[id];
  if (OWN.has(id)){ cfg.trail = id; setTimeout(() => warmSkin(SKIN_MAP[id]), 0); saveCfg(); Snd.click(); buyArm = ''; refreshShop(); return; }
  if (candy < price){ buyArm = ''; refreshShop(); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); shopMsg(tt('nofunds'), true); vib(30); return; }
  if (buyArm !== id){ buyArm = id; clearTimeout(buyTimer); buyTimer = setTimeout(() => { buyArm = ''; refreshShop(); }, 2500); Snd.click(); refreshShop(); return; }
  candy -= price; OWN.add(id); cfg.trail = id; setTimeout(() => warmSkin(SKIN_MAP[id]), 0); buyArm = ''; saveCandy(); saveOwn(); saveCfg(); refreshShop(); Snd.pick('shield'); vib(25); shopMsg(tt('bought'));
});

const SKINS = [
  { name:'classic', c1:'#2b2b2b', c2:'#050505', classic:true }
];
let skinIdx = 0;
function drawEyes(x, y, r, spread, ey, er, rim){
  const open = blinkP < 0 ? 1 : Math.max(0.04, 1 - Math.sin(Math.PI*blinkP));
  const look = Math.max(-1, Math.min(1, (ball.tx - ball.x)/18))*.1;
  for (const sx of [-1,1]){
    const cx = x + (sx*spread + look)*r, cy = y + ey*r;
    const g = ctx.createRadialGradient(cx,cy,er*r*.6,cx,cy,er*r*2.6);   // توهج العينين
    g.addColorStop(0,'rgba(255,255,255,.65)'); g.addColorStop(1,'rgba(255,255,255,0)');
    ctx.globalAlpha = open; ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx,cy,er*r*2.6,0,7); ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(cx,cy,er*r,er*r*open,0,0,7); ctx.fill();
    if (rim){ ctx.lineWidth = Math.max(1,r*.07); ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.stroke(); }
  }
}
function drawBall(){
  const x = X(ball.x), y = BY, r = ballR*S, sk = SKINS[skinIdx];
  ctx.fillStyle = 'rgba(20,90,150,.22)'; ctx.beginPath(); ctx.ellipse(x - r*.5, y + r*.95, r*1.1, r*.42, 0, 0, 7); ctx.fill();
  const blink = invT > 0 && Math.floor(performance.now()/80) % 2;
  const ts = SKIN_MAP[cfg.trail], nowS = performance.now()/1000, ga = (ghostT > 0 || ghostIT > 0) ? .4 : 1;
  if (ghostT > 0){                                      // هالة الشبح
    const gp = ghostT < 1 && Math.floor(performance.now()/80) % 2 ? .12 : .35;
    ctx.fillStyle = 'rgba(255,32,32,' + gp + ')'; ctx.beginPath(); ctx.arc(x, y, r*1.9, 0, 7); ctx.fill();
  }
  if (ts && !blink){                                    // توهج السكين + زينة الرأس الخلفية
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gg = ctx.createRadialGradient(x,y,r*.6,x,y,r*2); gg.addColorStop(0,skGlow(ts,nowS)); gg.addColorStop(1,'rgba(0,0,0,0)');
    ctx.globalAlpha = .35; ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x,y,r*2,0,7); ctx.fill(); ctx.restore();
    ctx.globalAlpha = ga; drawHead(ts, x, y, r, nowS, 'back'); ctx.globalAlpha = 1;
  }
  if (!blink){
    ctx.globalAlpha = ga;
    const g = ctx.createRadialGradient(x - r*.3, y - r*.35, r*.1, x, y, r);
    g.addColorStop(0, sk.c1); g.addColorStop(1, sk.c2);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.fill();
    ctx.lineWidth = Math.max(1, r*(ts ? .17 : .1));
    ctx.strokeStyle = ts ? ts.rim : sk.classic ? rgba(cur.trail) : 'rgba(0,0,0,.35)'; ctx.stroke();
    ctx.globalAlpha = 1;
    drawEyes(x, y, r, .41, -.2, .25, !sk.classic);
    if (ts){ ctx.globalAlpha = ga; drawHead(ts, x, y, r, nowS, 'front'); ctx.globalAlpha = 1; }
  }
  if (shield){                                          // فقاعة الدرع
    const pr = r*(1.75 + .05*Math.sin(performance.now()/180));
    ctx.fillStyle = 'rgba(77,255,190,.14)'; ctx.beginPath(); ctx.arc(x, y, pr, 0, 7); ctx.fill();
    ctx.lineWidth = 4.6; ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.stroke();
    ctx.lineWidth = 2.2; ctx.strokeStyle = 'rgba(77,255,190,.95)'; ctx.stroke();
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(x, y, pr*.82, -2.5, -1.6); ctx.stroke();
  }
}

function drawParts(){
  ctx.save();
  for (const r of rings){
    ctx.globalAlpha = Math.max(0, r.life); ctx.strokeStyle = r.c; ctx.lineWidth = r.w*S*Math.max(.15, r.life);
    ctx.beginPath(); ctx.arc(X(r.x), Y(r.d), r.r*S, 0, 7); ctx.stroke();
  }
  for (const p of parts){
    const a = Math.max(0, Math.min(1, p.life*1.3)); if (a <= 0) continue;
    const x = X(p.x), y = Y(p.d);
    if (p.shape === 'r'){
      ctx.globalAlpha = a; ctx.save(); ctx.translate(x,y); ctx.rotate(p.rot); ctx.fillStyle = p.c;
      ctx.fillRect(-p.sz*S, -p.sz*.5*S, p.sz*2*S, p.sz*S); ctx.restore();
    } else {
      const r = (p.sz || 3.2)*S*(.4 + .6*Math.min(1, p.life));
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a*.35; ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.arc(x, y, r*2.2, 0, 7); ctx.fill();
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a;
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    }
  }
  ctx.restore();
}

function drawLayer(){
  drawObstacles(); drawArenas(); drawGates(); drawPickups(); drawCandies(); drawHoles(); drawLasers(); drawKnives(); drawBouncers(); drawSpinners(); drawTrail();
  if (state !== 'dead') drawBall();
  drawParts();
}

function effIcon(n){ return ICON_PNG[n] || (PU_IMG[n] || GATE_IMG[n]).src; }
function updEff(){
  const a = [], up = n => Math.ceil(n);
  if (shield) a.push(['shield', '∞']);
  if (slowT > 0) a.push(['slow', up(slowT)]);
  if (ghostT > 0) a.push(['dash', up(ghostT)]);
  if (ghostIT > 0) a.push(['ghost', up(ghostIT)]);
  if (magT > 0) a.push(['magnet', up(magT)]);
  if (frzT > 0) a.push(['freeze', up(frzT)]);
  if (mulT > 0) a.push(['mult', up(mulT)]);
  if (sizeT > 0) a.push([sizeMul < 1 ? 'shrink' : 'grow', up(sizeT)]);
  if (revT > 0) a.push(['rev', up(revT)]);
  if (rewindOn) a.push(['rewind', '↺']);
  const k = a.map(x => x.join(':')).join('|'); if (k === lastEff) return; lastEff = k;
  effEl.innerHTML = a.map(([n, v]) => '<span style="display:inline-flex;align-items:center;gap:4px;margin:0 7px"><img src="' + effIcon(n) + '" width="24" height="24" alt="">' + v + '</span>').join('');
}
function drawPU(){
  const now = performance.now()/1000, x = X(ball.x), y = BY;
  if (frzT > 0){
    const k = Math.min(1, frzT/.5); ctx.fillStyle = 'rgba(120,215,255,' + (.1*k).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H);
    const g = ctx.createRadialGradient(W/2, H*.55, Math.min(W, H)*.25, W/2, H*.55, Math.max(W, H)*.75);
    g.addColorStop(0, 'rgba(90,216,255,0)'); g.addColorStop(1, 'rgba(90,216,255,' + (.3*k).toFixed(3) + ')'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  if (ghostIT > 0){
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const r = ballR*S*2.1, g = ctx.createRadialGradient(x, y, r*.2, x, y, r);
    g.addColorStop(0, 'rgba(190,110,255,.45)'); g.addColorStop(1, 'rgba(190,110,255,0)'); ctx.fillStyle = (ghostIT < .6 && Math.floor(now*10) % 2) ? 'rgba(0,0,0,0)' : g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore();
  }
  if (magT > 0){
    ctx.save(); ctx.lineWidth = 2.4; ctx.strokeStyle = '#4aa8ff';
    for (let i = 0; i < 3; i++){ const ph = (now*1.1 + i/3) % 1; ctx.globalAlpha = .5*ph*Math.min(1, magT/.4); ctx.beginPath(); ctx.arc(x, y, MAG_R*S*(1 - ph) + 8, 0, 7); ctx.stroke(); }
    ctx.restore();
  }
}
function drawEdges(){
  ctx.strokeStyle = rgba(cur.edge,.35); ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(OX,0); ctx.lineTo(OX,H); ctx.moveTo(OX+FW,0); ctx.lineTo(OX+FW,H); ctx.stroke();
}
