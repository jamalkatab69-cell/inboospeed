/* =====================================================================
   13-worm-render.js
   رسم جسم الدودة ورأسها وزينتها
   يُحمَّل بعد الملفات السابقة بالترتيب نفسه في index.html (كلها تشترك في النطاق العام).
   ===================================================================== */
'use strict';

/* ---- رسم جسم الدودة: توهج + قاعدة + شرائح النسيج على المسار نفسه + زينة ---- */
const TS = { x: new Float32Array(1024), y: new Float32Array(1024), a: new Float32Array(1024), s: new Float64Array(1024) };   // s بدقة مضاعفة: مسافة تراكمية كبيرة
function growTS(){ for (const k in TS){ const nw = new TS[k].constructor(TS[k].length*2); nw.set(TS[k]); TS[k] = nw; } }
/* إعادة تقسيم مسار الذيل المنحني نفسه إلى نقاط كثيفة (كل ~3px) مع زاوية المماس والمسافة المقطوعة في العالم (للنسيج) */
function trailSamples(xs, n){
  let prev = null;
  for (let i = 0; i < n; i++){ const p = trail[i]; if (p.s === undefined) p.s = prev ? prev.s + Math.hypot(p.x - prev.x, p.d - prev.d) : 0; prev = p; }
  const STEP = 3; let m = 0;
  let sx = X(xs[n-1]), sy = Y(trail[n-1].d), ss = trail[n-1].s;
  for (let i = n - 2; i >= 1; i--){
    const cx = X(xs[i]), cy = Y(trail[i].d), ex = (cx + X(xs[i-1]))/2, ey = (cy + Y(trail[i-1].d))/2, es = (trail[i].s + trail[i-1].s)/2;
    const k = Math.max(1, Math.round((Math.hypot(cx - sx, cy - sy) + Math.hypot(ex - cx, ey - cy))/STEP));
    if (m + k + 2 >= TS.x.length) growTS();
    for (let j = 0; j < k; j++){
      const t = j/k, u = 1 - t;
      TS.x[m] = u*u*sx + 2*u*t*cx + t*t*ex; TS.y[m] = u*u*sy + 2*u*t*cy + t*t*ey;
      TS.a[m] = Math.atan2(-(2*u*(cx - sx) + 2*t*(ex - cx)), 2*u*(cy - sy) + 2*t*(ey - cy));
      TS.s[m] = ss + (es - ss)*t; m++;
    }
    sx = ex; sy = ey; ss = es;
    if (sy > H + 60) break;
  }
  if (m + 2 >= TS.x.length) growTS();
  TS.x[m] = sx; TS.y[m] = sy; TS.a[m] = m ? TS.a[m-1] : 0; TS.s[m] = ss; m++;
  return m;
}
function drawSkinTrail(path, xs, n, sk){
  const w = ballR*2*S, now = performance.now()/1000, gl = skGlow(sk, now);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (!lowFx){ ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = gl; ctx.globalAlpha = .2; ctx.lineWidth = w*1.5; ctx.stroke(path); ctx.restore(); }
  ctx.strokeStyle = sk.base; ctx.lineWidth = w; ctx.stroke(path);
  const m = trailSamples(xs, n), mip = skinMip(sk, w*dpr), ppu = SK_W/(BALL_R*2)*mip.f, TH = mip.th;
  const tx = TS.x, ty = TS.y, ta = TS.a, tsv = TS.s;
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'low';
  for (let j = 0; j < m - 1; j++){
    const x = tx[j], y = ty[j], a = ta[j], L = Math.hypot(tx[j+1] - x, ty[j+1] - y);
    const rows = (tsv[j] - tsv[j+1])*ppu; if (L < .05 || rows <= 0) continue;
    if (y < -40 && ty[j+1] < -40) continue;
    let da = Math.abs(ta[j+1] - a); if (da > Math.PI) da = 2*Math.PI - da;
    const ext = Math.min(8, .5 + (w/2)*Math.tan(Math.min(da, 1))), er = ext*rows/L;     // تداخل يسدّ الفجوة الخارجية عند الانعطاف
    const sy = mip.pad + (((-tsv[j]*ppu) % TH) + TH) % TH;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.drawImage(mip.c, 0, sy - er, mip.w, rows + 2*er, -w/2, -ext, w, L + 2*ext); ctx.restore();
  }
  ctx.imageSmoothingQuality = 'medium';
  if (sk.dec.length){
    const u = w/(BALL_R*2);
    for (const d of sk.dec) eachSpot(xs, n, d.sp, (x, y, nd, idx) => { DEC[d.t](x, y, idx & 1 ? 1 : -1, hh(idx, d.sp), u, w, now, d, idx); });
  }
}

/* ---- زينة الرأس (تاج، هالة وأجنحة، لهب ...) ---- */
function drawHead(sk, x, y, r, now, layer){
  const t = sk.head; if (!t) return;
  if (HEAD2[t]) return HEAD2[t](sk, x, y, r, now, layer);
  ctx.save();
  if (layer === 'back'){
    if (t === 'angel'){
      for (const s of [-1, 1]) for (const a of [-1.0, -.62, -.25, .12, .5]){
        ctx.save(); ctx.translate(x + s*r*.78, y - r*.05); ctx.scale(s, 1); ctx.rotate(a - .15 + Math.sin(now*3)*.04);
        const gr = ctx.createLinearGradient(0,0,r*1.6,0); gr.addColorStop(0,'#ffffff'); gr.addColorStop(1,'#e9ecff');
        ctx.fillStyle = gr; ctx.strokeStyle = 'rgba(255,205,90,.9)'; ctx.lineWidth = Math.max(1, r*.07);
        ctx.beginPath(); ctx.ellipse(r*.8, 0, r*.9, r*.22, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
      }
    } else if (t === 'flames'){
      for (let k = -2; k <= 2; k++){
        const fl = .75 + .25*Math.sin(now*9 + k*2), hg = r*(1.05 - Math.abs(k)*.14)*fl*1.1, fx = x + k*r*.42, fy = y - r*(.62 - Math.abs(k)*.1);
        ctx.fillStyle = '#ff4a00'; flameP(fx, fy, hg, r*.62, k*r*.1); ctx.fill(); ctx.fillStyle = '#ffc21a'; flameP(fx, fy, hg*.6, r*.36, k*r*.05); ctx.fill();
      }
    } else if (t === 'spikes'){
      for (let k = 0; k < 5; k++){
        const a = -2.9 + k*.5; ctx.fillStyle = '#120000'; ctx.strokeStyle = '#ff2a1a'; ctx.lineWidth = Math.max(1, r*.08);
        ctx.beginPath(); ctx.moveTo(x + Math.cos(a-.17)*r*.9, y + Math.sin(a-.17)*r*.9); ctx.lineTo(x + Math.cos(a)*r*(1.7 + (k%2)*.35), y + Math.sin(a)*r*(1.7 + (k%2)*.35)); ctx.lineTo(x + Math.cos(a+.17)*r*.9, y + Math.sin(a+.17)*r*.9); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    } else if (t === 'crystals'){
      for (const [dx, a, hg] of [[0,0,1.25],[-.5,-.5,.9],[.5,.5,.9],[-.85,-1.0,.6],[.85,1.0,.6]]){
        ctx.save(); ctx.translate(x + dx*r, y - r*.7 + Math.abs(dx)*r*.3); ctx.rotate(a);
        const gr = ctx.createLinearGradient(0,0,0,-r*hg); gr.addColorStop(0, `hsl(${sk.hue},85%,45%)`); gr.addColorStop(1, `hsl(${sk.hue},90%,80%)`);
        ctx.fillStyle = gr; ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = Math.max(1, r*.06);
        ctx.beginPath(); ctx.moveTo(-r*.2, 0); ctx.lineTo(0, -r*hg); ctx.lineTo(r*.2, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
      }
    } else if (t === 'hood'){
      const gr = ctx.createLinearGradient(0, y - r*1.8, 0, y + r*.6); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#8f86d8');
      ctx.fillStyle = gr; ctx.strokeStyle = '#a58cff'; ctx.lineWidth = Math.max(1, r*.08); ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(x - r*1.25, y + r*.55); ctx.quadraticCurveTo(x - r*1.4, y - r*1.1, x + r*.15, y - r*1.7); ctx.quadraticCurveTo(x + r*1.45, y - r*1.1, x + r*1.25, y + r*.55); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (t === 'bolts'){
      const fl = Math.floor(now*10); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      for (const [a, len, sd] of [[-2.5,.9,1],[-2.0,1.3,2],[-1.57,1.6,3],[-1.15,1.2,4],[-.65,.9,5]]){
        const pts = [[x + Math.cos(a)*r*.95, y + Math.sin(a)*r*.95]];
        for (let i = 1; i <= 4; i++){ const rr = r*(.95 + len*i/4), jt = (hh(sd*7 + i + (fl % 3)*3) - .5)*r*.55; pts.push([x + Math.cos(a)*rr - Math.sin(a)*jt, y + Math.sin(a)*rr + Math.cos(a)*jt]); }
        for (const [lw, c] of [[r*.3,'rgba(40,170,255,.45)'], [r*.1,'#d8fbff']]){ ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke(); }
      }
    }
  } else {
    if (t === 'melon'){
      ctx.fillStyle = '#44e03a'; ctx.strokeStyle = '#c8ff7a'; ctx.lineWidth = Math.max(1, r*.05);
      for (const [lx, ly, la] of [[-.8,-1.15,-2.5],[-.95,-.85,-3.3],[.95,-1.0,-.5]]){ ctx.save(); ctx.translate(x + lx*r, y + ly*r); ctx.rotate(la); ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(r*.3, -r*.2, r*.6, 0); ctx.quadraticCurveTo(r*.3, r*.2, 0, 0); ctx.fill(); ctx.stroke(); ctx.restore(); }
      ctx.save(); ctx.translate(x + r*.15, y - r*1.85); ctx.rotate(.22); const R = r*.9;
      for (const [rad, c] of [[1,'#2fd02a'],[.9,'#f4ffd0'],[.8,'#ff2a3a']]){ ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, 0, R*rad, 0, Math.PI); ctx.closePath(); ctx.fill(); }
      ctx.strokeStyle = '#145a10'; ctx.lineWidth = Math.max(1, r*.07); ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI); ctx.closePath(); ctx.stroke();
      ctx.fillStyle = '#1a0508'; for (const [sx, sy] of [[-.45,.35],[0,.55],[.45,.35],[-.2,.2],[.22,.2]]){ ctx.beginPath(); ctx.ellipse(sx*R, sy*R, R*.07, R*.12, 0, 0, 7); ctx.fill(); }
      ctx.restore();
    } else if (t === 'star'){
      const sy = y - r*1.7 + Math.sin(now*2.4)*r*.06; ctx.save(); ctx.shadowColor = '#ffd21a'; ctx.shadowBlur = r*.7;
      const gr = ctx.createLinearGradient(0, sy - r*.85, 0, sy + r*.85); gr.addColorStop(0, '#fff27a'); gr.addColorStop(1, '#ffb800');
      ctx.fillStyle = gr; star5G(ctx, x, sy, r*.85, .08); ctx.fill(); ctx.shadowBlur = 0; ctx.strokeStyle = '#c88a00'; ctx.lineWidth = Math.max(1, r*.07); ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
      spark(x - r*1.15, y - r*1.45, r*.18, '#fff'); spark(x + r*1.1, y - r*1.9, r*.14, '#fff');
    } else if (t === 'hood'){
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, r*.99, 0, 7); ctx.clip();
      const gr = ctx.createLinearGradient(0, y, 0, y + r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#a9a2e6');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(x - r*1.1, y + r*.22);
      for (let k = 0; k <= 8; k++) ctx.lineTo(x - r*1.1 + k*r*.275, y + r*(.22 + (k % 2 ? .08 : -.02)));
      ctx.lineTo(x + r*1.1, y + r*1.2); ctx.lineTo(x - r*1.1, y + r*1.2); ctx.closePath(); ctx.fill(); ctx.restore();
      ctx.strokeStyle = '#1a0f33'; ctx.lineWidth = r*.14; ctx.lineCap = 'round';
      for (const sg of [-1, 1]){ ctx.beginPath(); ctx.moveTo(x + sg*r*.72, y - r*.62); ctx.lineTo(x + sg*r*.12, y - r*.36); ctx.stroke(); }
    } else if (t === 'diamond'){
      const cy = y - r*1.45, w = r*1.3, h = r*1.1, P = [[-w/2,-h*.1],[-w*.3,-h*.5],[w*.3,-h*.5],[w/2,-h*.1],[0,h*.5]];
      ctx.save(); ctx.translate(x, cy); ctx.shadowColor = '#6fe6ff'; ctx.shadowBlur = r*.5;
      const gr = ctx.createLinearGradient(0, -h*.5, 0, h*.5); gr.addColorStop(0, '#b8f4ff'); gr.addColorStop(1, '#3a7bff');
      ctx.fillStyle = gr; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1, r*.06); ctx.lineJoin = 'round';
      ctx.beginPath(); P.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); ctx.lineTo(P[3][0], P[3][1]); ctx.moveTo(P[1][0], P[1][1]); ctx.lineTo(0, h*.5); ctx.moveTo(P[2][0], P[2][1]); ctx.lineTo(0, h*.5); ctx.moveTo(0, -h*.5); ctx.lineTo(0, -h*.1); ctx.stroke(); ctx.restore();
      spark(x - r*1.05, y - r*1.7, r*.16, '#fff'); spark(x + r*1.0, y - r*1.25, r*.13, '#ffd8ff');
    } else if (t === 'crown'){
      const cw = r*1.5, ch = r*.85, y0 = y - r*.8; ctx.translate(x, y0); ctx.rotate(-.08);
      const gr = ctx.createLinearGradient(0,0,0,-ch); gr.addColorStop(0,'#d98a00'); gr.addColorStop(1,'#ffe66a');
      ctx.fillStyle = gr; ctx.strokeStyle = '#a86000'; ctx.lineWidth = Math.max(1, r*.07); ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(-cw/2,0); ctx.lineTo(-cw/2,-ch*.55); ctx.lineTo(-cw*.25,-ch*.25); ctx.lineTo(0,-ch*.85); ctx.lineTo(cw*.25,-ch*.25); ctx.lineTo(cw/2,-ch*.55); ctx.lineTo(cw/2,0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffe66a'; for (const [px, py] of [[-cw/2,-ch*.55],[0,-ch*.85],[cw/2,-ch*.55]]){ ctx.beginPath(); ctx.arc(px, py, r*.12, 0, 7); ctx.fill(); ctx.stroke(); }
      ctx.fillStyle = '#ff3b6b'; ctx.beginPath(); ctx.arc(0, -ch*.28, r*.1, 0, 7); ctx.fill();
    } else if (t === 'angel'){
      ctx.shadowColor = '#ffd24a'; ctx.shadowBlur = r*.6; ctx.strokeStyle = '#ffd54a'; ctx.lineWidth = r*.15;
      ctx.beginPath(); ctx.ellipse(x, y - r*1.25, r*.82, r*.24, 0, 0, 7); ctx.stroke(); ctx.shadowBlur = 0; ctx.strokeStyle = '#fff6c8'; ctx.lineWidth = r*.05; ctx.stroke();
    } else if (t === 'hearts'){
      ctx.fillStyle = '#ff72dc'; ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = Math.max(1, r*.06);
      for (const s of [-1, 1]){ heartP(x + s*r*.62, y - r*1.12 + Math.sin(now*3 + s)*r*.08, r*.4); ctx.fill(); ctx.stroke(); }
    } else if (t === 'drips'){
      ctx.fillStyle = '#8dff2a'; ctx.strokeStyle = '#8dff2a'; ctx.lineWidth = r*.26; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(x, y, r*.98, Math.PI*1.08, Math.PI*1.92); ctx.stroke();
      for (const [a, ln] of [[-2.5,.65],[-1.9,.4],[-1.25,.75],[-.7,.45]]){ const dx = x + Math.cos(a)*r*.98, dy = y + Math.sin(a)*r*.98; ctx.beginPath(); ctx.moveTo(dx - r*.12, dy); ctx.lineTo(dx - r*.12, dy + r*ln); ctx.arc(dx, dy + r*ln, r*.12, Math.PI, 0, true); ctx.lineTo(dx + r*.12, dy); ctx.fill(); }
      ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(x - r*.4, y - r*.95, r*.08, 0, 7); ctx.fill();
    } else if (t === 'planet'){
      ctx.strokeStyle = 'rgba(230,200,255,.95)'; ctx.lineWidth = r*.12; ctx.shadowColor = '#b06cff'; ctx.shadowBlur = r*.5;
      ctx.beginPath(); ctx.ellipse(x, y, r*1.45, r*.42, -.35, 0, 7); ctx.stroke(); ctx.shadowBlur = 0;
      spark(x - r*1.35, y - r*1.0, r*.2, '#fff');
    } else if (t === 'glitch'){
      const j = Math.floor(now*12) % 3 - 1;
      ctx.fillStyle = '#19f0ff'; ctx.fillRect(x - r*1.25 + j*r*.1, y - r*.6, r*.35, r*.22); ctx.fillRect(x - r*.9, y - r*.2, r*.6, r*.12);
      ctx.fillStyle = '#ff2ee6'; ctx.fillRect(x + r*.95 - j*r*.1, y - r*.3, r*.3, r*.3); ctx.fillRect(x + r*.45, y + r*.35, r*.7, r*.12);
    } else if (t === 'water'){
      ctx.strokeStyle = '#7ff0ff'; ctx.lineWidth = r*.18; ctx.lineCap = 'round'; ctx.shadowColor = '#35e0ff'; ctx.shadowBlur = r*.4;
      ctx.beginPath(); ctx.moveTo(x - r*.95, y - r*.35); ctx.quadraticCurveTo(x - r*.75, y - r*1.15, x - r*.1, y - r*1.05); ctx.quadraticCurveTo(x + r*.45, y - r*1.3, x + r*.9, y - r*.45); ctx.stroke(); ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(170,245,255,.6)'; for (const [bx, by, br] of [[-1.05,-1.0,.14],[.95,-1.0,.18],[1.15,-.65,.1]]){ ctx.beginPath(); ctx.arc(x + bx*r, y + by*r, br*r, 0, 7); ctx.fill(); }
    }
  }
  ctx.restore();
}
