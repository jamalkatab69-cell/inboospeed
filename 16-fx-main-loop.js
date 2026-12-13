/* =====================================================================
   16-fx-main-loop.js
   تناثر الألوان، الحلقة الرئيسية، وتشغيل اللعبة
   يُحمَّل بعد الملفات السابقة بالترتيب نفسه في index.html (كلها تشترك في النطاق العام).
   ===================================================================== */
'use strict';

/* ---------- تناثر ألوان فوق نتيجة الاصطدام ---------- */
let fxp = [], fxAcc = 0;
const ttlEl = document.getElementById('ttl');
const fxOn = () => state === 'dead' && !panel.classList.contains('hide') && !!ttlEl.firstChild;
function fxSpawn(r, fast){
  const a = Math.random()*6.283, v = rand(30, fast ? 420 : 200), dot = Math.random() < .45;
  fxp.push({ x: r.left + Math.random()*r.width, y: r.top + Math.random()*r.height, vx: Math.cos(a)*v, vy: Math.sin(a)*v - 60,
    life: rand(.9, 1.9), c: pick(BURST_COLORS), dot, sz: dot ? rand(1.6, 3.6) : rand(3, 7), rot: Math.random()*6.28, vr: rand(-9, 9) });
}
function fxBurst(){ const r = ttlEl.getBoundingClientRect(); for (let i=0;i<130;i++) fxSpawn(r, true); }
function drawFx(dt){
  fx.setTransform(dpr,0,0,dpr,0,0);
  if (!fxOn()){ if (fxp.length){ fxp = []; fx.clearRect(0,0,W,H); } if (fxc.style.display !== 'none') fxc.style.display = 'none'; return; }
  if (fxc.style.display) fxc.style.display = '';
  fx.clearRect(0,0,W,H);
  const r = ttlEl.getBoundingClientRect();
  fxAcc += dt*120; while (fxAcc >= 1){ fxAcc -= 1; fxSpawn(r, false); }
  const g = Math.exp(-1.1*dt);
  for (const p of fxp){ p.x += p.vx*dt; p.y += p.vy*dt; p.vy += 300*dt; p.vx *= g; p.rot += p.vr*dt; p.life -= dt; }
  fxp = fxp.filter(p => p.life > 0);
  for (const p of fxp){
    fx.globalAlpha = Math.min(1, p.life*1.6); fx.fillStyle = p.c;
    if (p.dot){ fx.beginPath(); fx.arc(p.x, p.y, p.sz, 0, 7); fx.fill(); }
    else { fx.save(); fx.translate(p.x, p.y); fx.rotate(p.rot); fx.fillRect(-p.sz, -p.sz*.35, p.sz*2, p.sz*.7); fx.restore(); }
  }
  fx.globalAlpha = 1;
}

/* ---------- الحلقة الرئيسية ---------- */
let last = performance.now();
function updateCam(dt){
  // كاميرا ثابتة تماماً: لا تكبير مع السرعة ولا تحريك جانبي، فتبقى الشاشة مستقرة عند الانعطاف يميناً ويساراً
  zoom = 1; S = S0; camX = LW/2;
}
let dtS = 0;
let perfAcc = 0, perfN = 0;
function perfCheck(avg){
  if (avg < 22) return;                                              // أبطأ من ~45 إطاراً/ث
  if (dprCap > 1.01){ dprCap = Math.max(1, dprCap - .25); resize(); initAmb(); }
  else if (!lowFx) lowFx = true;
}
function loop(now){
  const gap = now - last;
  if (state === 'play' && !paused && cdLeft <= 0 && gap < 250){ perfAcc += gap; if (++perfN >= 150){ perfCheck(perfAcc/perfN); perfAcc = 0; perfN = 0; } } else { perfAcc = 0; perfN = 0; }
  let dt = Math.min(gap/1000, 1/20); last = now;
  dtS = dtS ? dtS + (dt - dtS)*.4 : dt; dt = Math.min(dtS, 1/30);   // تنعيم اهتزاز زمن الإطارات
  if (cdLeft > 0 && !paused){                                        // عدّ تنازلي بعد الاستئناف
    cdLeft -= dt; const n = Math.ceil(cdLeft);
    if (n !== cdShown){
      cdShown = n;
      if (n > 0){ cdEl.textContent = n; cdEl.classList.remove('pop'); void cdEl.offsetWidth; cdEl.classList.add('pop'); Snd.click(); }
    }
    if (cdLeft <= 0){ cdLeft = 0; cdEl.classList.remove('on'); }
  }
  const frozen = paused || cdLeft > 0;
  // خطوات فرعية ثابتة لحركة سلسة ودقيقة
  const steps = Math.max(1, Math.ceil(dt*120 - .02)); const sdt = dt/steps;
  if (!frozen) for (let i=0;i<steps;i++) update(sdt);
  updateCam(dt);
  Snd.setLevel(state === 'play' && !frozen ? Math.max(0, Math.min(1, (curSpeed()/SPEED_START - 1)/1.3)) : 0);
  Snd.setSlow(timeScale);
  drawFrame(); drawFx(dt);
  requestAnimationFrame(loop);
}
buildShop(); applyLang(); syncUI(); setCandyHud(); initAmb();
setTimeout(() => warmSkin(SKIN_MAP[cfg.trail]), 400);
addEventListener('resize', () => initAmb());
reset(); switchColor(); lastSwitch = 0;
requestAnimationFrame(loop);
