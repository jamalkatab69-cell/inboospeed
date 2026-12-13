/* =====================================================================
   09-update.js
   تحديث منطق اللعبة في كل خطوة
   يُحمَّل بعد الملفات السابقة بالترتيب نفسه في index.html (كلها تشترك في النطاق العام).
   ===================================================================== */
'use strict';

/* ---------- التحديث ---------- */
function update(rdt){
  if (slowT > 0) slowT = Math.max(0, slowT - rdt);
  timeScale += ((slowT > 0 ? .55 : 1) - timeScale)*(1 - Math.exp(-6*rdt));   // إبطاء الزمن (الكرة والعالم معاً)
  if (invT > 0) invT -= rdt;
  if (ghostT > 0 && state === 'play'){
    ghostT -= rdt;
    if (ghostT <= 0){            // انتهى الاندفاع: أخرج الكرة من أي عقبة وامنحها حماية قصيرة
      ghostT = 0; invT = 1;
      if (blockedAt(ball.x, ball.d, ballR*.82)){ const sx = safeX(); if (sx !== null){ ball.tx = sx; ball.x = sx; } }
    }
  }
  ghostMul += ((ghostT > 0 ? DASH_MUL : 1) - ghostMul)*(1 - Math.exp(-8*rdt));
  const dt = rdt*timeScale;
  if (ghostIT > 0 && state === 'play'){
    ghostIT -= dt;
    if (ghostIT <= 0){ ghostIT = 0; invT = Math.max(invT, 1); if (blockedAt(ball.x, ball.d, ballR*.82)){ const sx = safeX(); if (sx !== null){ ball.tx = sx; ball.x = sx; } } }
  }
  if (magT > 0) magT -= dt; if (mulT > 0) mulT -= dt; if (frzT > 0) frzT -= dt;
  const odt = frzT > 0 ? 0 : dt, mdt = odt*obsMul();
  updateAmb(dt);
  updatePalette(dt);
  for (const o of spinners) o.ang += o.spin*mdt;
  for (const o of obstacles){ if (o.mv) moveWall(o); else if (o.sh) moveShape(o); else if (o.cr) moveCrusher(o); else if (o.door) moveDoor(o, mdt); }
  if (blinkP >= 0){ blinkP += dt/0.22; if (blinkP >= 1){ blinkP = -1; blinkIn = Math.random() < .25 ? .12 : rand(1.6, 4.2); } }
  else { blinkIn -= dt; if (blinkIn <= 0) blinkP = 0; }
  if (state === 'play'){
    t += dt; tO += odt; tM += mdt;
    const kd = revT > 0 ? -1 : 1;
    if (keys.ArrowLeft || keys.a) ball.tx -= 360*dt*kd;
    if (keys.ArrowRight || keys.d) ball.tx += 360*dt*kd;
    ball.tx = Math.max(ballR, Math.min(LW-ballR, ball.tx));
    ball.x += (ball.tx - ball.x) * (1 - Math.exp(-26*dt));
    ball.d += curSpeed() * dt;
    trail.push({ x: ball.x, d: ball.d }); hist.push({ x: ball.x, d: ball.d, t }); while (hist.length && t - hist[0].t > 3) hist.shift();
    while (trail.length && ball.d - trail[0].d > TRAIL_LEN) trail.shift();
    spawn();
    biomeCheck();
    extras(dt);
    if (state === 'play' && hits()){ hurt(); }
    const sc = meters().toFixed(1); if (sc !== lastScore){ lastScore = sc; (scoreEl || (scoreEl = $('score'))).textContent = sc; }
  }
  updEff();
  for (const p of parts){
    const f = Math.exp(-(p.dr || 2.4)*dt);
    p.x += p.vx*dt; p.d += p.vd*dt; p.vx *= f; p.vd *= f; p.life -= dt*(p.dec || 1.1); if (p.shape) p.rot += p.vr*dt;
  }
  for (const r of rings){ r.r += r.vr*dt; r.vr *= Math.exp(-2.2*dt); r.life -= dt*1.25; }
  rings = rings.filter(r => r.life > 0); flash *= Math.exp(-5.5*dt);
  parts = parts.filter(p => p.life > 0);
  shake *= Math.exp(-6*dt);
  const root = document.documentElement.style;
  const cs = rgba(cur.trail); if (state !== 'play' && cs !== lastCss){ lastCss = cs; root.setProperty('--c', cs); }
}
let lastScore = '', lastCss = '', scoreEl = null;
