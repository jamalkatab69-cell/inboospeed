/* =====================================================================
   12-skins-extra.js
   عشرة سكينات إضافية وتعريف السكينات العشرين
   يُحمَّل بعد الملفات السابقة بالترتيب نفسه في index.html (كلها تشترك في النطاق العام).
   ===================================================================== */
'use strict';

/* ---- 10 سكينات جديدة: ساحر، فينيكس، قط نيون، جمجمة، نينجا، كاوبوي، شطرنج، إيموجي، دي جي، عميل ---- */
function heartG(g, x, y, s){ g.beginPath(); g.moveTo(x, y+s*.9); g.bezierCurveTo(x-s*1.6, y-s*.1, x-s*.9, y-s*1.2, x, y-s*.45); g.bezierCurveTo(x+s*.9, y-s*1.2, x+s*1.6, y-s*.1, x, y+s*.9); g.closePath(); }
function noteG(g, x, y, s, col){
  g.save(); g.fillStyle = col; g.strokeStyle = col; g.lineCap = 'round'; g.shadowColor = col; g.shadowBlur = s*.8;
  g.beginPath(); g.ellipse(x, y, s*.52, s*.36, -.4, 0, 7); g.fill();
  g.lineWidth = s*.16; g.beginPath(); g.moveTo(x+s*.46, y-s*.1); g.lineTo(x+s*.46, y-s*2); g.stroke();
  g.lineWidth = s*.22; g.beginPath(); g.moveTo(x+s*.46, y-s*2); g.quadraticCurveTo(x+s*1.3, y-s*1.5, x+s, y-s*.8); g.stroke(); g.restore();
}
function pawG(g, x, y, s, col){
  g.save(); g.fillStyle = col; g.shadowColor = col; g.shadowBlur = s*.7;
  g.beginPath(); g.ellipse(x, y + s*.35, s*.62, s*.5, 0, 0, 7); g.fill();
  for (const [dx, dy, rx, ry] of [[-.78,-.2,.24,.32],[-.28,-.62,.24,.34],[.28,-.62,.24,.34],[.78,-.2,.24,.32]]){ g.beginPath(); g.ellipse(x + dx*s, y + dy*s, rx*s, ry*s, 0, 0, 7); g.fill(); }
  g.restore();
}
function sakuraG(g, x, y, s, col, core){
  g.save(); g.translate(x, y); g.fillStyle = col;
  for (let k = 0; k < 5; k++){ g.save(); g.rotate(k*Math.PI*2/5); g.beginPath(); g.ellipse(0, -s*.6, s*.46, s*.64, 0, 0, 7); g.fill(); g.restore(); }
  g.fillStyle = core; g.beginPath(); g.arc(0, 0, s*.2, 0, 7); g.fill(); g.restore();
}
function skullG(g, x, y, s, col){
  g.save(); g.shadowColor = col; g.shadowBlur = s*.5; g.fillStyle = col;
  g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); g.fillRect(x - s*.55, y + s*.35, s*1.1, s*.9); g.shadowBlur = 0;
  g.fillStyle = '#041004'; for (const sx of [-1, 1]){ g.beginPath(); g.ellipse(x + sx*s*.4, y + s*.02, s*.27, s*.33, 0, 0, 7); g.fill(); }
  g.beginPath(); g.moveTo(x, y + s*.3); g.lineTo(x - s*.12, y + s*.58); g.lineTo(x + s*.12, y + s*.58); g.closePath(); g.fill();
  g.strokeStyle = '#041004'; g.lineWidth = s*.09; for (const k of [-.3, 0, .3]){ g.beginPath(); g.moveTo(x + k*s, y + s*.85); g.lineTo(x + k*s, y + s*1.22); g.stroke(); }
  g.beginPath(); g.moveTo(x - s*.5, y + s*.85); g.lineTo(x + s*.5, y + s*.85); g.stroke(); g.restore();
}
function radG(g, x, y, R, col, bg){
  g.save(); g.shadowColor = col; g.shadowBlur = R*.6; g.fillStyle = col; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.shadowBlur = 0; g.fillStyle = bg;
  for (let k = 0; k < 3; k++){ const a = -Math.PI/2 + k*Math.PI*2/3; g.beginPath(); g.moveTo(x, y); g.arc(x, y, R*.88, a - Math.PI/6, a + Math.PI/6); g.closePath(); g.fill(); }
  g.fillStyle = col; g.beginPath(); g.arc(x, y, R*.3, 0, 7); g.fill(); g.fillStyle = bg; g.beginPath(); g.arc(x, y, R*.17, 0, 7); g.fill(); g.restore();
}
function emojiFace(g, x, y, R, k){
  const gr = g.createRadialGradient(x - R*.3, y - R*.35, R*.1, x, y, R); gr.addColorStop(0, '#ffe96a'); gr.addColorStop(1, '#ffb300');
  g.save(); g.fillStyle = gr; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.strokeStyle = '#c27a00'; g.lineWidth = R*.07; g.stroke();
  g.fillStyle = '#4a2200'; g.strokeStyle = '#4a2200'; g.lineCap = 'round'; g.lineWidth = R*.12;
  const arcEye = sx => { g.beginPath(); g.arc(x + sx*R*.36, y - R*.12, R*.2, Math.PI*1.1, Math.PI*1.9); g.stroke(); };
  const dotEye = sx => { g.beginPath(); g.ellipse(x + sx*R*.36, y - R*.2, R*.1, R*.15, 0, 0, 7); g.fill(); };
  const smile = () => { g.beginPath(); g.arc(x, y + R*.05, R*.5, Math.PI*.15, Math.PI*.85); g.stroke(); };
  const grin = () => {
    g.beginPath(); g.moveTo(x - R*.55, y + R*.12); g.quadraticCurveTo(x, y + R*1.05, x + R*.55, y + R*.12); g.closePath(); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - R*.5, y + R*.12); g.lineTo(x + R*.5, y + R*.12); g.lineTo(x + R*.4, y + R*.3); g.lineTo(x - R*.4, y + R*.3); g.closePath(); g.fill(); g.fillStyle = '#4a2200';
  };
  if (k === 0){ arcEye(-1); arcEye(1); grin(); }
  else if (k === 1){ g.fillStyle = '#ff2a4a'; for (const sx of [-1, 1]){ heartG(g, x + sx*R*.38, y - R*.2, R*.24); g.fill(); } g.fillStyle = '#4a2200'; grin(); }
  else if (k === 2){
    g.fillStyle = '#0a0a0a'; g.beginPath(); g.moveTo(x - R*.72, y - R*.34); g.lineTo(x + R*.72, y - R*.34); g.lineTo(x + R*.6, y - R*.02); g.quadraticCurveTo(x + R*.4, y + R*.12, x + R*.18, y - R*.02); g.lineTo(x - R*.18, y - R*.02); g.quadraticCurveTo(x - R*.4, y + R*.12, x - R*.6, y - R*.02); g.closePath(); g.fill(); smile();
  }
  else if (k === 3){ arcEye(-1); dotEye(1); smile(); g.fillStyle = '#ff5a7a'; g.beginPath(); g.moveTo(x + R*.08, y + R*.5); g.lineTo(x + R*.08, y + R*.78); g.arc(x + R*.26, y + R*.78, R*.18, Math.PI, 0, true); g.lineTo(x + R*.44, y + R*.52); g.closePath(); g.fill(); }
  else { arcEye(-1); dotEye(1); smile(); }
  g.restore();
}
function goldStars(g, list){
  for (const [sx, sy, R, rot] of list){
    g.save(); g.shadowColor = '#ffd21a'; g.shadowBlur = 10;
    const gr = g.createLinearGradient(sx, sy - R, sx, sy + R); gr.addColorStop(0, '#fff27a'); gr.addColorStop(1, '#ffb800');
    g.fillStyle = gr; star5G(g, sx, sy, R, rot); g.fill(); g.shadowBlur = 0;
    g.strokeStyle = '#fff6b8'; g.lineWidth = 1.4; g.lineJoin = 'round'; g.stroke(); g.restore();
  }
}
function spiralPts(ph, fn, n = 12){
  const bz = (t, y) => { const u = 1 - t, P = [[-8,y+10],[SK_W*.3,y+40],[SK_W*.7,y+34],[SK_W+8,y-26]];
    return [0,1].map(k => u*u*u*P[0][k] + 3*u*u*t*P[1][k] + 3*u*t*t*P[2][k] + t*t*t*P[3][k]); };
  for (let y = -128 + ph; y < SK_T + 128; y += 128) for (let k = 0; k < n; k++){
    const t = (k + .5)/n, a = bz(t, y), b0 = bz(Math.max(0, t - .01), y), b1 = bz(Math.min(1, t + .01), y);
    fn(a[0], a[1], Math.atan2(b1[1] - b0[1], b1[0] - b0[0]), k);
  }
}
function eqBars(g, base, hs){
  const n = hs.length, bw = 9, gap = 2.4, x0 = (SK_W - (n*bw + (n-1)*gap))/2;
  hs.forEach((h, i) => { for (let yy = 0; yy < h; yy += 7){ g.fillStyle = `hsl(${Math.max(0, 125 - 125*yy/110)},100%,55%)`; g.fillRect(x0 + i*(bw + gap), base - yy - 5, bw, 5); } });
}
function waveG(g, cy, col, seed){
  g.save(); g.strokeStyle = col; g.shadowColor = col; g.shadowBlur = 6; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath(); g.moveTo(14, cy);
  for (let x = 18; x <= 114; x += 4){ const e = 1 - Math.abs(x - 64)/56; g.lineTo(x, cy + (hh(x, seed) - .5)*46*Math.max(.15, e)); }
  g.stroke(); g.restore();
}

/* ---- أنسجة السكينات الجديدة ---- */
function pWizard(g){
  pCosmos(g, { seed:41, bg:['#0a0630','#2a0f8a','#0a0630'], n1:'rgba(150,70,255,.85)', n2:'rgba(60,110,255,.75)', rim:'#b06cff', spiral:['#c07bff','#f6e6ff'] });
  goldStars(g, [[40,88,15,.1],[88,226,17,-.15],[40,356,15,.2],[86,468,16,-.1]]);
}
function pPhoenix(g){
  cyl(g, ['#5a0a00','#e03a00','#ff9a1a','#a82000']);
  wrapY(g, 83, r => {
    for (let j = 0; j < 16; j++) for (let i = -1; i < 5; i++){
      const cx = i*32 + (j & 1 ? 16 : 0), cy = j*32 + 12;
      g.fillStyle = `hsl(${8 + r()*36},100%,${46 + r()*16}%)`; g.beginPath(); g.arc(cx, cy, 20, 0, 7); g.fill();
      g.strokeStyle = 'rgba(255,236,150,.85)'; g.lineWidth = 1.6; g.beginPath(); g.arc(cx, cy, 18, .15, Math.PI - .15); g.stroke();
    }
  });
  shade(g, .28); gloss(g, .22); rimLines(g, '#ffb000', null, '#fff0a0');
}
function pCat(g){
  cyl(g, ['#02082a','#0a1a6a','#02082a']);
  wrapY(g, 57, r => { for (let i = 0; i < 70; i++){ g.fillStyle = `rgba(160,220,255,${.2 + r()*.6})`; g.fillRect(r()*SK_W, r()*SK_T, 1.5 + r()*2, 1.5 + r()*2); } });
  spiralBand(g, '#35d0ff', '#e8ffff', 128, 10, 14); spiralBand(g, '#e040ff', '#ffd8ff', 128, 74, 9);
  pawG(g, 36, 70, 15, '#bfe8ff'); pawG(g, 92, 196, 14, '#ff7ee8'); pawG(g, 36, 330, 15, '#7fd0ff'); pawG(g, 92, 452, 14, '#ff7ee8');
  shade(g, .35); gloss(g, .2); rimLines(g, '#35c8ff', '#e040ff');
}
function pSkull(g){
  pSlime(g, 61, false);
  for (let k = 0; k < 4; k++) skullG(g, 64, 38 + k*128, 19, '#a6ff2a');
  for (const y of [102, 358]) radG(g, 64, y, 13, '#d4ff2a', '#06140a');
  spiralPts(20, (x, y, ang, k) => {
    g.save(); g.translate(x, y); g.rotate(ang); const rx = k & 1 ? 9 : 6.5, ry = k & 1 ? 5.5 : 3;
    g.strokeStyle = '#050505'; g.lineWidth = 6; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.stroke();
    g.strokeStyle = '#a8aeb0'; g.lineWidth = 2.2; g.stroke(); g.restore();
  });
  shade(g, .25); rimLines(g, '#9dff1a', null, '#f0ffb0');
}
function pNinja(g){
  cyl(g, ['#120000','#3a0508','#120000']);
  wrapY(g, 91, r => {
    for (let i = 0; i < 6; i++){ const x = r()*SK_W, y = r()*SK_T, rad = 30 + r()*40, gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, 'rgba(255,50,50,.28)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad*2, rad*2); }
    for (let i = 0; i < 9; i++) sakuraG(g, 14 + r()*(SK_W - 28), r()*SK_T, 6 + r()*5, i % 2 ? '#ffb0c8' : '#ff6a8a', '#ffe0ea');
  });
  g.save(); g.translate(64, 232); g.rotate(.16);
  const bl = g.createLinearGradient(-5, 0, 5, 0); bl.addColorStop(0, '#8e949e'); bl.addColorStop(.5, '#ffffff'); bl.addColorStop(1, '#7a808a');
  g.fillStyle = bl; g.beginPath(); g.moveTo(-4.5, -108); g.lineTo(4.5, -108); g.lineTo(4.5, 84); g.lineTo(-4.5, 98); g.closePath(); g.fill();
  g.fillStyle = '#e8b020'; g.beginPath(); g.ellipse(0, -112, 15, 5, 0, 0, 7); g.fill();
  g.fillStyle = '#0a0000'; g.fillRect(-5.5, -168, 11, 56); g.strokeStyle = '#ff2a2a'; g.lineWidth = 2;
  for (let y = -164; y < -112; y += 11){ g.beginPath(); g.moveTo(-5.5, y); g.lineTo(5.5, y + 8); g.stroke(); }
  g.restore();
  spiralBand(g, '#ff1a1a', '#ff8a7a', 128, 20, 17);
  shade(g, .3); gloss(g, .2); rimLines(g, '#ff2a2a', null, '#ffa08a');
}
function pCowboy(g){
  cyl(g, ['#8a5410','#e8a83a','#fbd070','#b87420']);
  wrapY(g, 71, r => {
    g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = 'rgba(90,50,8,.75)'; g.lineWidth = 2;
    for (let i = 0; i < 10; i++){ let x = r()*SK_W, y = r()*SK_T; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 3; k++){ x += (r() - .5)*34; y += 14 + r()*26; g.lineTo(x, y); } g.stroke(); }
    for (let i = 0; i < 16; i++){
      const x = 14 + r()*(SK_W - 28), y = r()*SK_T, s = 6 + r()*8, rot = r()*6.28;
      const gr = g.createLinearGradient(x - s, y - s, x + s, y + s); gr.addColorStop(0, '#b8b8b8'); gr.addColorStop(1, '#3e3e3e');
      g.fillStyle = gr; g.strokeStyle = '#1e1e1e'; g.lineWidth = 1.5; g.beginPath();
      for (let k = 0; k < 6; k++){ const a = rot + k*Math.PI/3, rr = s*(.75 + .25*((k*7) % 3)/2); k ? g.lineTo(x + rr*Math.cos(a), y + rr*Math.sin(a)) : g.moveTo(x + rr*Math.cos(a), y + rr*Math.sin(a)); }
      g.closePath(); g.fill(); g.stroke();
    }
  });
  spiralBand(g, '#ffbf1a', '#fff3a0', 128, 20, 13);
  spiralPts(20, (x, y, ang) => { g.save(); g.translate(x, y); g.rotate(ang); g.strokeStyle = 'rgba(120,70,0,.75)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-2, -7); g.lineTo(2, 7); g.stroke(); g.restore(); }, 22);
  for (const sy of [64, 320]){
    g.save(); g.shadowColor = '#ffd21a'; g.shadowBlur = 6; const gr = g.createLinearGradient(64, sy - 20, 64, sy + 20); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#a9a9a9');
    g.fillStyle = gr; star5G(g, 64, sy, 21, 0); g.fill(); g.shadowBlur = 0; g.strokeStyle = '#7a5a14'; g.lineWidth = 2; g.lineJoin = 'round'; g.stroke(); g.restore();
  }
  shade(g, .3); gloss(g, .25); rimLines(g, '#ffc040', null, '#fff0b0');
}
function pChecker(g){
  for (let j = 0; j < 16; j++) for (let i = 0; i < 4; i++){ g.fillStyle = (i + j) & 1 ? '#0a0a0a' : '#ffffff'; g.fillRect(i*32, j*32, 32, 32); }
  g.save(); g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 9; g.lineCap = 'round';
  for (let y = -108; y < SK_T + 128; y += 128){ g.beginPath(); g.moveTo(-8, y + 10); g.bezierCurveTo(SK_W*.3, y + 40, SK_W*.7, y + 34, SK_W + 8, y - 26); g.stroke(); } g.restore();
  spiralBand(g, '#aeb4c4', '#ffffff', 128, 20, 11);
  shade(g, .4); gloss(g, .35); rimLines(g, '#ffffff', null, '#cfd8ff');
}
function pEmoji(g){
  cyl(g, ['#3a2200','#8a5a00','#3a2200']);
  wrapY(g, 97, r => {
    for (let i = 0; i < 10; i++){ g.fillStyle = '#ff3b4a'; heartG(g, r()*SK_W, r()*SK_T, 5 + r()*3); g.fill(); }
    for (let i = 0; i < 8; i++){ g.fillStyle = '#ffd21a'; star5G(g, r()*SK_W, r()*SK_T, 6 + r()*3, r()); g.fill(); }
  });
  const kinds = [0, 1, 2, 3, 2, 4, 0, 3];
  for (let k = 0; k < 8; k++) emojiFace(g, 64 + (k & 1 ? -6 : 6), 32 + k*64, 27, kinds[k]);
  spiralBand(g, '#ffc21a', '#fff0a0', 128, 20, 9);
  shade(g, .3); gloss(g, .25); rimLines(g, '#ffcf2a', null, '#fff6b0');
}
function pDJ(g){
  cyl(g, ['#05031e','#120a4a','#05031e']);
  eqBars(g, 236, [30, 58, 90, 48, 100, 70, 40, 80]); eqBars(g, 494, [70, 38, 96, 60, 30, 86, 52, 100]);
  waveG(g, 120, '#ff4fd8', 3); waveG(g, 372, '#35e0ff', 5);
  noteG(g, 30, 62, 9, '#35e0ff'); noteG(g, 98, 300, 9, '#ff7ee8'); noteG(g, 28, 430, 8, '#ffb040'); noteG(g, 100, 176, 8, '#35e0ff');
  spiralBand(g, '#b040ff', '#ffd8ff', 128, 20, 10); spiralBand(g, '#35e0ff', '#e8ffff', 128, 84, 6);
  shade(g, .35); gloss(g, .2); rimLines(g, '#c46bff', '#35e0ff');
}
function pAgent(g){
  cyl(g, ['#000000','#17171e','#000000']);
  g.fillStyle = 'rgba(255,255,255,.07)'; for (let x = 18; x < SK_W; x += 13) g.fillRect(x, 0, 1.4, SK_T);
  spiralBand(g, '#8d93a8', '#ffffff', 128, 40, 22);
  shade(g, .35); gloss(g, .4); rimLines(g, '#cfd6ff', null, '#ffffff');
}

/* ---- زينة جانبية إضافية ---- */
Object.assign(DEC, {
  feathers(x, y, side, h, u, w, now, d, idx){
    ctx.save(); ctx.translate(x + side*w*.52, y); ctx.rotate(side*(.8 + h*.6) - (side < 0 ? Math.PI : 0)); const L = u*(5.5 + h*4), wd = u*2.2;
    ctx.fillStyle = '#ff7a1a'; ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = Math.max(1, u*.35);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(L*.5, -wd, L, 0); ctx.quadraticCurveTo(L*.5, wd, 0, 0); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L*.85, 0); ctx.stroke(); ctx.restore();
  },
  gflames(x, y, side, h, u, w, now, d, idx){
    const ex = x + side*w*.44, fl = .75 + .25*Math.sin(now*11 + idx*1.7), hg = u*(7 + 8*h)*fl, wd = u*(4.4 + 2*h), ln = side*u*2;
    ctx.save(); ctx.globalAlpha = .9; ctx.fillStyle = '#2aa000'; flameP(ex, y, hg, wd, ln); ctx.fill();
    ctx.fillStyle = '#8dff2a'; flameP(ex, y, hg*.62, wd*.6, ln*.5); ctx.fill(); ctx.fillStyle = '#eaffb0'; flameP(ex, y, hg*.32, wd*.3, ln*.25); ctx.fill(); ctx.restore();
  },
  petals(x, y, side, h, u, w, now, d, idx){
    ctx.save(); ctx.globalAlpha *= .95; sakuraG(ctx, x + side*w*(.6 + h*.35), y + Math.sin(now*2 + idx)*u*1.2, u*(1.8 + h*1.6), hh(idx, 7) < .5 ? '#ffb0c8' : '#ff6a8a', '#fff0f4'); ctx.restore();
  },
  rocks(x, y, side, h, u, w, now, d, idx){
    const rx = x + side*w*(.52 + h*.12), s = u*(1.8 + h*2), rot = idx*1.7;
    ctx.save(); ctx.fillStyle = '#8c8c8c'; ctx.strokeStyle = '#222'; ctx.lineWidth = Math.max(1, u*.4); ctx.lineJoin = 'round'; ctx.beginPath();
    for (let k = 0; k < 6; k++){ const a = rot + k*Math.PI/3, rr = s*(.75 + .25*((k*7) % 3)/2); k ? ctx.lineTo(rx + rr*Math.cos(a), y + rr*Math.sin(a)) : ctx.moveTo(rx + rr*Math.cos(a), y + rr*Math.sin(a)); }
    ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  },
  pixels(x, y, side, h, u, w, now, d, idx){
    const tw = .5 + .5*Math.abs(Math.sin(now*3 + idx*1.3)), s = u*(1.1 + h*1.8); ctx.save(); ctx.globalAlpha *= tw; ctx.fillStyle = d.col || '#fff';
    ctx.fillRect(x + side*(w*.6 + h*w*.5) - s/2, y - s/2, s, s); ctx.restore();
  },
  redhearts(x, y, side, h, u, w, now, d, idx){
    const hx = x + side*(w*.6 + h*w*.35), hy = y + Math.sin(now*2 + idx)*u*1.4, s = u*(2 + h*2);
    ctx.save(); ctx.shadowColor = '#ff3b4a'; ctx.shadowBlur = u*3; ctx.fillStyle = '#ff3b4a'; heartP(hx, hy, s); ctx.fill(); ctx.shadowBlur = 0;
    ctx.lineWidth = Math.max(1, u*.3); ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.stroke(); ctx.restore();
  },
  notes(x, y, side, h, u, w, now, d, idx){
    const cols = ['#35e0ff', '#ff7ee8', '#ffb040', '#b080ff'];
    noteG(ctx, x + side*(w*.62 + h*w*.4), y + Math.sin(now*2.2 + idx)*u*1.4 + u*2, u*(1.8 + h*1.4), cols[Math.floor(hh(idx, 9)*cols.length)]);
  }
});

/* ---- زينة الرأس للسكينات الجديدة (تُستدعى من drawHead) ---- */
function phonesG(x, y, r, c1, c2){
  ctx.save(); ctx.lineCap = 'round'; ctx.shadowColor = c1; ctx.shadowBlur = r*.5; ctx.strokeStyle = c1; ctx.lineWidth = r*.2;
  ctx.beginPath(); ctx.arc(x, y, r*1.12, Math.PI*1.02, Math.PI*1.98); ctx.stroke(); ctx.shadowBlur = 0;
  for (const s of [-1, 1]){
    ctx.fillStyle = '#16103a'; ctx.strokeStyle = c1; ctx.lineWidth = Math.max(1, r*.1); ctx.beginPath(); ctx.ellipse(x + s*r*1.1, y + r*.05, r*.3, r*.46, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = c2; ctx.globalAlpha = .75; ctx.beginPath(); ctx.ellipse(x + s*r*1.1, y + r*.05, r*.15, r*.28, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  }
  ctx.restore();
}
function tri(pts){ ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); }
const HEAD2 = {
  wizhat(sk, x, y, r, now, layer){
    if (layer === 'back') return;
    const by = y - r*.9; ctx.save(); ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(1, r*.07);
    const gr = ctx.createLinearGradient(0, y - r*2.7, 0, by); gr.addColorStop(0, '#8a4cff'); gr.addColorStop(1, '#3a1590');
    ctx.fillStyle = gr; ctx.strokeStyle = '#c4a0ff';
    ctx.beginPath(); ctx.moveTo(x - r*.82, by); ctx.quadraticCurveTo(x - r*.3, by - r*1.1, x + r*.5, y - r*2.45); ctx.quadraticCurveTo(x + r*.62, y - r*2.1, x + r*.35, y - r*1.9);
    ctx.quadraticCurveTo(x + r*.55, by - r*.9, x + r*.82, by); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.clip(); ctx.fillStyle = '#1a0a40'; ctx.fillRect(x - r, by - r*.4, r*2, r*.34); ctx.restore();
    ctx.fillStyle = '#ffd21a'; star5G(ctx, x - r*.05, by - r*1.0, r*.15, 0); ctx.fill(); star5G(ctx, x + r*.28, by - r*1.55, r*.1, .3); ctx.fill();
    ctx.fillStyle = '#4a22b8'; ctx.strokeStyle = '#c4a0ff'; ctx.beginPath(); ctx.ellipse(x, by, r*1.5, r*.34, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#ffd21a'; ctx.lineWidth = Math.max(1, r*.09); ctx.strokeRect(x - r*.17, by - r*.4, r*.34, r*.3);
    ctx.restore();
  },
  phoenix(sk, x, y, r, now, layer){
    if (layer === 'back'){
      ctx.save();
      for (const s of [-1, 1]) for (const a of [-1.0, -.62, -.25, .12, .5]){
        ctx.save(); ctx.translate(x + s*r*.78, y - r*.05); ctx.scale(s, 1); ctx.rotate(a - .15 + Math.sin(now*3)*.05);
        const gr = ctx.createLinearGradient(0, 0, r*1.7, 0); gr.addColorStop(0, '#ffd21a'); gr.addColorStop(1, '#ff4a00');
        ctx.fillStyle = gr; ctx.strokeStyle = 'rgba(255,240,150,.9)'; ctx.lineWidth = Math.max(1, r*.06);
        ctx.beginPath(); ctx.ellipse(r*.85, 0, r*.95, r*.22, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
      }
      ctx.restore(); drawHead({ head:'flames' }, x, y, r, now, 'back');
    } else drawHead({ head:'crown' }, x, y, r, now, 'front');
  },
  cat(sk, x, y, r, now, layer){
    if (layer === 'back'){
      ctx.save(); ctx.lineJoin = 'round';
      for (const s of [-1, 1]){
        ctx.fillStyle = '#101a60'; ctx.strokeStyle = '#35c8ff'; ctx.lineWidth = Math.max(1, r*.09); ctx.shadowColor = '#35c8ff'; ctx.shadowBlur = r*.4;
        tri([[x + s*r*.8, y - r*1.8], [x + s*r*.15, y - r*.98], [x + s*r*1.02, y - r*.5]]); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0;
        ctx.fillStyle = '#ff7ee8'; tri([[x + s*r*.76, y - r*1.5], [x + s*r*.34, y - r*.96], [x + s*r*.9, y - r*.68]]); ctx.fill();
      }
      ctx.restore();
    } else phonesG(x, y, r, '#35e0ff', '#e040ff');
  },
  gasmask(sk, x, y, r, now, layer){
    if (layer === 'back'){
      ctx.save();
      for (let k = -2; k <= 2; k++){
        const fl = .75 + .25*Math.sin(now*9 + k*2), hg = r*(1.05 - Math.abs(k)*.14)*fl*1.1, fx = x + k*r*.42, fy = y - r*(.62 - Math.abs(k)*.1);
        ctx.fillStyle = '#2aa000'; flameP(fx, fy, hg, r*.62, k*r*.1); ctx.fill(); ctx.fillStyle = '#9dff2a'; flameP(fx, fy, hg*.6, r*.36, k*r*.05); ctx.fill();
      }
      ctx.restore(); return;
    }
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#161616'; ctx.lineWidth = r*.18;
    for (const s of [-1, 1]){ ctx.beginPath(); ctx.moveTo(x + s*r*.97, y + r*.18); ctx.lineTo(x + s*r*.42, y + r*.36); ctx.stroke(); }
    ctx.strokeStyle = '#7dff22'; ctx.lineWidth = Math.max(1, r*.07);
    for (const s of [-1, 1]){ ctx.beginPath(); ctx.arc(x + s*r*.41, y - r*.2, r*.36, 0, 7); ctx.stroke(); }
    const gr = ctx.createLinearGradient(0, y + r*.1, 0, y + r*1.1); gr.addColorStop(0, '#454b45'); gr.addColorStop(1, '#101410');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(x, y + r*.62, r*.64, r*.5, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1e221e'; ctx.beginPath(); ctx.arc(x, y + r*.72, r*.27, 0, 7); ctx.fill(); ctx.stroke();
    ctx.lineWidth = Math.max(1, r*.05); for (const k of [-.12, 0, .12]){ ctx.beginPath(); ctx.moveTo(x - r*.17, y + r*(.72 + k)); ctx.lineTo(x + r*.17, y + r*(.72 + k)); ctx.stroke(); }
    ctx.restore();
  },
  ninja(sk, x, y, r, now, layer){
    if (layer === 'back'){
      ctx.save(); ctx.lineJoin = 'round'; const gr = ctx.createLinearGradient(0, y - r*1.8, 0, y + r*.5); gr.addColorStop(0, '#ff3a2a'); gr.addColorStop(1, '#8a0a10');
      ctx.fillStyle = gr; ctx.strokeStyle = '#ff6a5a'; ctx.lineWidth = Math.max(1, r*.08);
      ctx.beginPath(); ctx.moveTo(x - r*1.15, y + r*.45); ctx.quadraticCurveTo(x - r*1.25, y - r*1.0, x + r*.4, y - r*1.85); ctx.quadraticCurveTo(x + r*1.4, y - r*.9, x + r*1.15, y + r*.45); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    } else {
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, r*.99, 0, 7); ctx.clip();
      const gr = ctx.createLinearGradient(0, y - r, 0, y + r); gr.addColorStop(0, '#e01c1c'); gr.addColorStop(1, '#8a0a10'); ctx.fillStyle = gr;
      ctx.beginPath(); ctx.rect(x - r*1.2, y - r*1.2, r*2.4, r*2.4); ctx.ellipse(x, y - r*.17, r*.82, r*.4, 0, 0, 7); ctx.fill('evenodd');
      ctx.strokeStyle = '#4a0408'; ctx.lineWidth = Math.max(1, r*.08); ctx.beginPath(); ctx.ellipse(x, y - r*.17, r*.82, r*.4, 0, 0, 7); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.translate(x + r*.85, y - r*1.55); ctx.rotate(.4 + now*.8); ctx.fillStyle = '#d8dde8'; ctx.strokeStyle = '#555c68'; ctx.lineWidth = Math.max(1, r*.05); ctx.lineJoin = 'round'; ctx.beginPath();
      for (let k = 0; k < 8; k++){ const a = k*Math.PI/4, rr = k % 2 ? r*.12 : r*.42; k ? ctx.lineTo(rr*Math.cos(a), rr*Math.sin(a)) : ctx.moveTo(rr*Math.cos(a), rr*Math.sin(a)); }
      ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#1a0a0a'; ctx.beginPath(); ctx.arc(0, 0, r*.07, 0, 7); ctx.fill(); ctx.restore();
    }
  },
  cowboy(sk, x, y, r, now, layer){
    if (layer === 'back') return;
    const by = y - r*.95; ctx.save(); ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(1, r*.07); ctx.strokeStyle = '#6a3a08';
    let gr = ctx.createLinearGradient(0, by - r*.4, 0, by + r*.4); gr.addColorStop(0, '#e6a640'); gr.addColorStop(1, '#a86614');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(x - r*1.75, by - r*.25); ctx.quadraticCurveTo(x, by + r*.75, x + r*1.75, by - r*.25); ctx.quadraticCurveTo(x + r*1.2, by - r*.15, x + r*.7, by - r*.2); ctx.lineTo(x - r*.7, by - r*.2); ctx.quadraticCurveTo(x - r*1.2, by - r*.15, x - r*1.75, by - r*.25); ctx.closePath(); ctx.fill(); ctx.stroke();
    gr = ctx.createLinearGradient(0, by - r*.8, 0, by); gr.addColorStop(0, '#f0b850'); gr.addColorStop(1, '#b8741a'); ctx.fillStyle = gr;
    ctx.beginPath(); ctx.moveTo(x - r*.74, by + r*.08); ctx.lineTo(x - r*.64, by - r*.7); ctx.quadraticCurveTo(x, by - r*.5, x + r*.64, by - r*.7); ctx.lineTo(x + r*.74, by + r*.08); ctx.quadraticCurveTo(x, by + r*.3, x - r*.74, by + r*.08); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5a2e08'; ctx.beginPath(); ctx.moveTo(x - r*.73, by - r*.1); ctx.quadraticCurveTo(x, by + r*.1, x + r*.73, by - r*.1); ctx.lineTo(x + r*.74, by + r*.08); ctx.quadraticCurveTo(x, by + r*.3, x - r*.74, by + r*.08); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f4f4f4'; ctx.strokeStyle = '#7a5a14'; ctx.lineWidth = Math.max(1, r*.05); star5G(ctx, x, by + r*.05, r*.2, 0); ctx.fill(); ctx.stroke(); ctx.restore();
  },
  cap(sk, x, y, r, now, layer){
    if (layer === 'back') return;
    const cy = y - r*.45; ctx.save(); ctx.lineJoin = 'round'; ctx.strokeStyle = '#0a0a0a'; ctx.lineWidth = Math.max(1, r*.08);
    ctx.fillStyle = '#f4f4f4'; ctx.beginPath(); ctx.ellipse(x + r*.95, cy + r*.02, r*.95, r*.2, .08, 0, 7); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.arc(x, cy, r*1.02, Math.PI, 0); ctx.closePath(); ctx.clip();
    const q = r*.3; for (let j = -6; j < 3; j++) for (let i = -5; i < 5; i++){ ctx.fillStyle = (i + j) & 1 ? '#0a0a0a' : '#ffffff'; ctx.fillRect(x + i*q, cy + j*q, q + .5, q + .5); }
    ctx.restore(); ctx.beginPath(); ctx.arc(x, cy, r*1.02, Math.PI, 0); ctx.closePath(); ctx.stroke();
    ctx.fillStyle = '#0a0a0a'; ctx.beginPath(); ctx.arc(x, cy - r*1.02, r*.1, 0, 7); ctx.fill(); ctx.restore();
  },
  emoji(sk, x, y, r, now, layer){
    if (layer === 'back') return;
    ctx.save(); ctx.shadowColor = '#ffd23a'; ctx.shadowBlur = r*.5; ctx.strokeStyle = '#ffcf2a'; ctx.lineWidth = r*.14; ctx.beginPath(); ctx.arc(x, y, r*1.06, 0, 7); ctx.stroke(); ctx.shadowBlur = 0;
    const ey = y - r*1.6 + Math.sin(now*2.6)*r*.05; emojiFace(ctx, x, ey, r*.62, 0);
    ctx.fillStyle = '#5ac8ff'; for (const s of [-1, 1]){ dropP(x + s*r*.66, ey + r*.1, r*.1); ctx.fill(); }
    ctx.fillStyle = '#ff3b4a'; ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = Math.max(1, r*.05);
    heartP(x - r*1.2, y - r*1.25 + Math.sin(now*3)*r*.06, r*.32); ctx.fill(); ctx.stroke(); heartP(x + r*1.15, y - r*1.5 + Math.sin(now*3 + 1)*r*.06, r*.26); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd21a'; ctx.strokeStyle = '#fff3a0'; star5G(ctx, x + r*1.0, y - r*.85, r*.2, .2); ctx.fill(); ctx.stroke(); star5G(ctx, x - r*.95, y - r*.8, r*.15, -.2); ctx.fill(); ctx.stroke(); ctx.restore();
  },
  dj(sk, x, y, r, now, layer){
    if (layer === 'back') return;
    phonesG(x, y, r, '#35e0ff', '#c040ff');
    noteG(ctx, x - r*.95, y - r*1.45 + Math.sin(now*3)*r*.06, r*.34, '#35e0ff'); noteG(ctx, x + r*.85, y - r*1.25 + Math.sin(now*3 + 1.5)*r*.06, r*.3, '#ff7ee8');
  },
  agent(sk, x, y, r, now, layer){
    if (layer === 'back') return;
    ctx.save(); ctx.lineJoin = 'round';
    for (const s of [-1, 1]){ ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.arc(x + s*r*.41, y - r*.2, r*.24, 0, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(6,6,10,.9)'; ctx.strokeStyle = '#cfd6ff'; ctx.lineWidth = Math.max(1, r*.06);
    for (const s of [-1, 1]){ ctx.beginPath(); ctx.ellipse(x + s*r*.43, y - r*.2, r*.4, r*.3, s*.12, 0, 7); ctx.fill(); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(x - r*.05, y - r*.24); ctx.lineTo(x + r*.05, y - r*.24); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = Math.max(1, r*.05); for (const s of [-1, 1]){ ctx.beginPath(); ctx.moveTo(x + s*r*.3, y - r*.36); ctx.lineTo(x + s*r*.5, y - r*.26); ctx.stroke(); }
    const by = y - r*.62; let gr = ctx.createLinearGradient(x - r, 0, x + r, 0); gr.addColorStop(0, '#050505'); gr.addColorStop(.35, '#3a3a46'); gr.addColorStop(1, '#050505');
    ctx.fillStyle = gr; ctx.strokeStyle = '#cfd6ff'; ctx.lineWidth = Math.max(1, r*.05);
    ctx.beginPath(); ctx.moveTo(x - r*.88, by); ctx.bezierCurveTo(x - r*.95, by - r*1.15, x + r*.95, by - r*1.15, x + r*.88, by); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0a0a0e'; ctx.beginPath(); ctx.ellipse(x, by, r*1.22, r*.2, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
  }
};

/* ---- تعريف السكينات العشرين ---- */
const SKIN_DEFS = [
  { id:'cosmos',  base:'#14104a', glow:'#8a4bff', rim:'#b06cff', head:'planet',
    paint:g => pCosmos(g,{ seed:11, bg:['#0a0a3a','#18106e','#0a0a3a'], n1:'rgba(130,60,255,.85)', n2:'rgba(40,130,255,.75)', rim:'#9a5bff' }),
    dec:[{t:'planet',sp:150},{t:'sparkle',sp:30,col:'#ffffff'}] },
  { id:'candy',   base:'#ff3a7a', glow:'#ff2a78', rim:'#ff2a78', head:'crown',
    paint:pCandy, dec:[{t:'sprinkles',sp:13}] },
  { id:'lava',    base:'#180500', glow:'#ff5a00', rim:'#ff6a1a', head:'flames',
    paint:g => pLava(g,{ seed:7, bg:['#120300','#240700','#120300'], crack:['#ff4a00','#ff9a1a','#fff0a0'], n:9, edge:'rgba(255,90,0,.55)', rim:'#ff6a1a', core:'#ffd27a' }),
    dec:[{t:'flames',sp:22,k:.7}] },
  { id:'amethyst',base:'#4a1a9a', glow:'#b04bff', rim:'#c46bff', head:'crystals', hue:285,
    paint:g => { pFacets(g,[262,300],72,32,66,41); rimLines(g,'#b04bff',null,'#f0d0ff'); },
    dec:[{t:'crystals',sp:15,hue:275}] },
  { id:'water',   base:'#1166ff', glow:'#35e0ff', rim:'#35e0ff', head:'water',
    paint:pWater, dec:[{t:'bubbles',sp:11}] },
  { id:'claw',    base:'#140202', glow:'#ff1a1a', rim:'#ff1a1a', head:'spikes',
    paint:pClaw, dec:[{t:'spikes',sp:16}] },
  { id:'slime',   base:'#0e4a0a', glow:'#7dff22', rim:'#9dff1a', head:'drips',
    paint:g => pSlime(g,17,false), dec:[{t:'drips',sp:17}] },
  { id:'hearts',  base:'#ff4fd0', glow:'#ff5fe0', rim:'#ff6ef0', head:'hearts',
    paint:g => pGlossy(g,['#b01090','#ff5fd6','#ff9be8','#d02ca8'],'#ff6ef0',null,.55), dec:[{t:'hearts',sp:26}] },
  { id:'fire',    base:'#c02a00', glow:'#ff8a00', rim:'#ffb000', head:'flames',
    paint:g => pLava(g,{ seed:13, bg:['#4a0800','#d23a00','#ff8a00','#6a0e00'], crack:['#ff2a00','#ffcf1a','#fff6b0'], n:6, edge:'rgba(255,210,0,.5)', rim:'#ffb000', core:'#fff0a0' }),
    dec:[{t:'flames',sp:9,k:1}] },
  { id:'glitch',  base:'#05081a', glow:'#19f0ff', rim:'#19f0ff', head:'glitch',
    paint:pGlitch, dec:[{t:'glitch',sp:8}] },
  { id:'ruby',    base:'#ff1f1f', glow:'#ff2a2a', rim:'#ff3a3a', head:null,
    paint:g => pGlossy(g,['#6a0000','#ff1f1f','#ff5a44','#b80000'],'#ff3a3a',null,.55), dec:[] },
  { id:'sapphire',base:'#1456ff', glow:'#35e0ff', rim:'#35e0ff', head:null,
    paint:g => pGlossy(g,['#001a8a','#1456ff','#2a8cff','#0a2fb0'],'#35e0ff',['#7ff4ff','#ffffff'],.5), dec:[{t:'sparkle',sp:40,col:'#bff8ff'}] },
  { id:'nebula',  base:'#2a0a5a', glow:'#e040ff', rim:'#e040ff', head:null,
    paint:g => pCosmos(g,{ seed:19, bg:['#1a0540','#3a0a6a','#1a0540'], n1:'rgba(255,60,220,.85)', n2:'rgba(120,60,255,.8)', rim:'#e040ff', spiral:['#ff5fe8','#ffd8ff'] }),
    dec:[{t:'sparkle',sp:30,col:'#ffc8ff'}] },
  { id:'gold',    base:'#ffbf00', glow:'#ffb300', rim:'#ffb300', head:'crown',
    paint:g => pGlossy(g,['#9a5200','#ffbf00','#ffe25a','#d98a00'],'#ffb300',['#ffe98a','#fffbe0'],.55), dec:[{t:'sparkle',sp:24,col:'#fff2a0'}] },
  { id:'ice',     base:'#3aa8ff', glow:'#6fe6ff', rim:'#8ff0ff', head:'crystals', hue:195,
    paint:g => { pFacets(g,[188,212],85,48,86,53); rimLines(g,'#6fe6ff',null,'#ffffff'); },
    dec:[{t:'crystals',sp:16,hue:190}] },
  { id:'rainbow', base:'#3a8cff', glow:t => `hsl(${(t*70)%360},100%,60%)`, rim:'#d070ff', head:null,
    paint:pRainbow, dec:[] },
  { id:'angel',   base:'#e8ebff', glow:'#ffd24a', rim:'#ffcf59', head:'angel',
    paint:g => pGlossy(g,['#9aa0b5','#f1f3ff','#ffffff','#c5c9dd'],'#ffcf59',['#ffd24a','#fff6c8'],.5), dec:[{t:'sparkle',sp:26,col:'#fff3b0'}] },
  { id:'azure',   base:'#1a5aff', glow:'#3aa0ff', rim:'#4ab0ff', head:'crystals', hue:220,
    paint:g => { pFacets(g,[212,240],85,34,66,67); rimLines(g,'#3aa0ff',null,'#d8ecff'); },
    dec:[{t:'crystals',sp:14,hue:215}] },
  { id:'toxic',   base:'#081a08', glow:'#7dff22', rim:'#9dff1a', head:'drips',
    paint:g => pSlime(g,23,true), dec:[{t:'drips',sp:20},{t:'bubbles',sp:15,fill:'rgba(140,255,40,.35)',line:'rgba(200,255,120,.9)'}] },
  { id:'circuit', base:'#02161d', glow:'#00d8ff', rim:'#00d8ff', head:null,
    paint:pCircuit, dec:[] },
  { id:'melon',   base:'#d01a28', glow:'#3dff2a', rim:'#3dff2a', head:'melon',
    paint:pMelon, dec:[{t:'leaves',sp:34},{t:'drips',sp:19}] },
  { id:'starry',  base:'#140a60', glow:'#ffd21a', rim:'#ffcf3a', head:'star',
    paint:pStarry, dec:[{t:'gstar',sp:21},{t:'sparkle',sp:28,col:'#fff3b0'}] },
  { id:'ghost',   base:'#d8d6ff', glow:'#9a6bff', rim:'#b79bff', head:'hood',
    paint:pGhost, dec:[{t:'wisp',sp:13}] },
  { id:'storm',   base:'#021024', glow:'#2ab8ff', rim:'#4ad0ff', head:'bolts',
    paint:pStorm, dec:[{t:'bolt',sp:17},{t:'sparkle',sp:26,col:'#bff8ff'}] },
  { id:'gem',     base:'#9a40e0', glow:'#ff6ef0', rim:'#d070ff', head:'diamond',
    paint:pGem, dec:[{t:'gems',sp:20},{t:'orbit',sp:64},{t:'sparkle',sp:30,col:'#ffffff'}] },
  { id:'wizard',  base:'#1a0a5a', glow:'#9a4bff', rim:'#b06cff', head:'wizhat',
    paint:pWizard, dec:[{t:'gstar',sp:26},{t:'planet',sp:170},{t:'sparkle',sp:30,col:'#e6d8ff'}] },
  { id:'phoenix', base:'#c02a00', glow:'#ff8a00', rim:'#ffb000', head:'phoenix',
    paint:pPhoenix, dec:[{t:'flames',sp:12,k:.9},{t:'feathers',sp:19}] },
  { id:'neoncat', base:'#0a1a6a', glow:'#35b0ff', rim:'#35c8ff', head:'cat',
    paint:pCat, dec:[{t:'sparkle',sp:26,col:'#bff8ff'},{t:'pixels',sp:14,col:'#7fe0ff'}] },
  { id:'skull',   base:'#0e4a0a', glow:'#7dff22', rim:'#9dff1a', head:'gasmask',
    paint:pSkull, dec:[{t:'drips',sp:19},{t:'gflames',sp:23}] },
  { id:'ninja',   base:'#3a0508', glow:'#ff1a1a', rim:'#ff2a2a', head:'ninja',
    paint:pNinja, dec:[{t:'petals',sp:17}] },
  { id:'cowboy',  base:'#d89a2a', glow:'#ffb020', rim:'#ffc040', head:'cowboy',
    paint:pCowboy, dec:[{t:'rocks',sp:16},{t:'sparkle',sp:30,col:'#fff2a0'}] },
  { id:'checker', base:'#e8e8e8', glow:'#ffffff', rim:'#ffffff', head:'cap',
    paint:pChecker, dec:[{t:'pixels',sp:9,col:'#ffffff'}] },
  { id:'emoji',   base:'#ffb300', glow:'#ffd23a', rim:'#ffcf2a', head:'emoji',
    paint:pEmoji, dec:[{t:'redhearts',sp:22},{t:'gstar',sp:31}] },
  { id:'dj',      base:'#1a0a4a', glow:'#b04bff', rim:'#c46bff', head:'dj',
    paint:pDJ, dec:[{t:'notes',sp:15}] },
  { id:'agent',   base:'#0a0a0e', glow:'#cfd8ff', rim:'#e8ecff', head:'agent',
    paint:pAgent, dec:[{t:'sparkle',sp:24,col:'#ffffff'}] }
];
const SKIN_MAP = {}; SKIN_DEFS.forEach(s => { SKIN_MAP[s.id] = s; });
if (cfg.trail === 'star'){ cfg.star = true; cfg.trail = 'ruby'; }
cfg.star = !!cfg.star;
if (!SKIN_MAP[cfg.trail]) cfg.trail = 'ruby';

function skinTex(sk){
  if (sk._tex) return sk._tex;
  const c0 = document.createElement('canvas'); c0.width = SK_W; c0.height = SK_T;
  const g = c0.getContext('2d'); sk.paint(g);
  const c = document.createElement('canvas'); c.width = SK_W; c.height = SK_T + SK_PAD;
  const h = c.getContext('2d'); h.drawImage(c0,0,0); h.drawImage(c0,0,SK_T);
  return (sk._tex = c);
}
/* نسخ مصغّرة من النسيج (128/64/32/16 عرضاً) بحشو علوي وسفلي: الرسم بتصغير أقل من الضعف فيكون سريعاً وناعماً بلا ارتعاش */
const MIP_F = [.125, .25, .5, 1];
function skinMip(sk, wDev){
  let f = 1; for (const q of MIP_F){ if (SK_W*q >= wDev){ f = q; break; } }
  sk._mips = sk._mips || {};
  let m = sk._mips[f]; if (m) return m;
  const tile = skinTex(sk), Wf = Math.round(SK_W*f), TH = Math.round(SK_T*f), pad = Math.max(12, Math.ceil(SK_PAD*f) + 2);
  const c = document.createElement('canvas'); c.width = Wf; c.height = TH + pad*2; const g = c.getContext('2d');
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  for (const y of [pad - TH, pad, pad + TH]) g.drawImage(tile, 0, 0, SK_W, SK_T, 0, y, Wf, TH);
  return (sk._mips[f] = { c, f, w: Wf, th: TH, pad });
}
function warmSkin(sk){ if (!sk) return; try { for (const q of MIP_F) skinMip(sk, SK_W*q); } catch(e){} }
const skGlow = (sk, now) => typeof sk.glow === 'function' ? sk.glow(now) : sk.glow;
