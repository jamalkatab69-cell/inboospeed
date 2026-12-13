/* =====================================================================
   11-skins-textures.js
   سكينات الدودة: رسّامات الأنسجة والزينة الأساسية
   يُحمَّل بعد الملفات السابقة بالترتيب نفسه في index.html (كلها تشترك في النطاق العام).
   ===================================================================== */
'use strict';

/* ================= سكينات الدودة (Worm skins) =================
   كل سكين = نسيج عالي الدقة يُرسم مرة واحدة ثم يُلصق شرائح على نفس مسار الدودة الأصلي
   (نفس التنعيم، نفس العرض، نفس الطول) فيتبع الحركة يميناً ويساراً تماماً كالسكين الأصلي. */
const SK_T = 512, SK_W = 128, SK_PAD = 64;
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0)/4294967296; };
const hh = (i, s = 0) => { const v = Math.sin(i*127.1 + s*311.7)*43758.5453; return v - Math.floor(v); };
function wrapY(g, seed, fn){ for (const dy of [-SK_T, 0, SK_T]){ g.save(); g.translate(0, dy); fn(mulberry(seed)); g.restore(); } }
function cyl(g, stops){ const gr = g.createLinearGradient(0,0,SK_W,0); stops.forEach((s,i) => gr.addColorStop(i/(stops.length-1), s)); g.fillStyle = gr; g.fillRect(0,0,SK_W,SK_T); }
function gloss(g, a = .4){
  const gr = g.createLinearGradient(0,0,SK_W,0);
  gr.addColorStop(0,'rgba(255,255,255,0)'); gr.addColorStop(.14,`rgba(255,255,255,${a*.2})`); gr.addColorStop(.26,`rgba(255,255,255,${a})`);
  gr.addColorStop(.37,`rgba(255,255,255,${a*.15})`); gr.addColorStop(.55,'rgba(255,255,255,0)'); gr.addColorStop(.86,`rgba(255,255,255,${a*.12})`); gr.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0,0,SK_W,SK_T);
}
function shade(g, a = .45){
  const gr = g.createLinearGradient(0,0,SK_W,0);
  gr.addColorStop(0,`rgba(0,0,0,${a})`); gr.addColorStop(.2,'rgba(0,0,0,0)'); gr.addColorStop(.78,'rgba(0,0,0,0)'); gr.addColorStop(1,`rgba(0,0,0,${a})`);
  g.fillStyle = gr; g.fillRect(0,0,SK_W,SK_T);
}
function rimLines(g, cl, cr, core = 'rgba(255,255,255,.8)'){
  cr = cr || cl;
  g.fillStyle = cl; g.fillRect(0,0,9,SK_T); g.fillStyle = cr; g.fillRect(SK_W-9,0,9,SK_T);
  g.fillStyle = core; g.fillRect(9,0,2.5,SK_T); g.fillRect(SK_W-11.5,0,2.5,SK_T);
}
function star4(g, x, y, r, col){
  g.save();
  const gr = g.createRadialGradient(x,y,0,x,y,r*2.2); gr.addColorStop(0, col); gr.addColorStop(1,'rgba(255,255,255,0)');
  g.globalAlpha *= .45; g.fillStyle = gr; g.beginPath(); g.arc(x,y,r*2.2,0,7); g.fill(); g.restore();
  g.fillStyle = col; g.beginPath(); g.moveTo(x,y-r); g.quadraticCurveTo(x,y,x+r,y); g.quadraticCurveTo(x,y,x,y+r); g.quadraticCurveTo(x,y,x-r,y); g.quadraticCurveTo(x,y,x,y-r); g.fill();
}
function spiralBand(g, col, core, P = 128, ph = 20, lw = 11){
  g.lineCap = 'round';
  for (let y = -P + ph; y < SK_T + P; y += P){
    for (const [wd, c] of [[lw, col], [lw*.38, core]]){
      g.strokeStyle = c; g.lineWidth = wd; g.beginPath(); g.moveTo(-8, y + 10); g.bezierCurveTo(SK_W*.3, y + 40, SK_W*.7, y + 34, SK_W + 8, y - 26); g.stroke();
    }
  }
}
function bioSym(g, x, y, R, col){
  g.save(); g.translate(x, y); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = R*.26; g.lineCap = 'round';
  for (let k = 0; k < 3; k++){ g.save(); g.rotate(k*2*Math.PI/3); g.beginPath(); g.arc(0, -R*.62, R*.52, Math.PI*.2, Math.PI*1.8); g.stroke(); g.restore(); }
  g.beginPath(); g.arc(0, 0, R*.2, 0, 7); g.fill(); g.restore();
}

/* ---- رسّامات الأنسجة ---- */
function pCosmos(g, o){
  cyl(g, o.bg);
  wrapY(g, o.seed, r => {
    for (let i = 0; i < 7; i++){
      const x = r()*SK_W, y = r()*SK_T, rad = 34 + r()*52, gr = g.createRadialGradient(x,y,0,x,y,rad);
      gr.addColorStop(0, i % 2 ? o.n1 : o.n2); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.globalAlpha = .6; g.fillStyle = gr; g.fillRect(x-rad, y-rad, rad*2, rad*2);
    }
    g.globalAlpha = 1;
    for (let i = 0; i < 170; i++){ const x = r()*SK_W, y = r()*SK_T, s = r()*1.5 + .4; g.fillStyle = `rgba(255,255,255,${.35 + r()*.65})`; g.beginPath(); g.arc(x,y,s,0,7); g.fill(); }
    for (let i = 0; i < 8; i++) star4(g, 14 + r()*(SK_W-28), r()*SK_T, 4 + r()*6, '#fff');
  });
  shade(g, .4);
  if (o.spiral) spiralBand(g, o.spiral[0], o.spiral[1], 128, 30, 10);
  gloss(g, .18); rimLines(g, o.rim);
}
function pCandy(g){
  cyl(g, ['#8a0a3a','#ff3a7a','#ff7aa8','#c01450']);
  g.fillStyle = 'rgba(255,255,255,.96)';
  for (let y = -64; y < SK_T + 64; y += 64){ g.beginPath(); g.moveTo(0,y+34); g.lineTo(SK_W,y-6); g.lineTo(SK_W,y+24); g.lineTo(0,y+64); g.closePath(); g.fill(); }
  shade(g, .32); gloss(g, .42); rimLines(g, '#ff2a78');
}
function pLava(g, o){
  cyl(g, o.bg);
  wrapY(g, o.seed, r => {
    for (let i = 0; i < o.n; i++){
      let x = r()*SK_W, y = r()*SK_T; const pts = [[x,y]], len = 3 + Math.floor(r()*4);
      for (let k = 0; k < len; k++){ x = Math.max(10, Math.min(SK_W-10, x + (r()-.5)*70)); y += 24 + r()*40; pts.push([x,y]); }
      g.lineJoin = 'round'; g.lineCap = 'round';
      for (const [lw, c, a] of [[11,o.crack[0],.35],[5,o.crack[0],.9],[2.2,o.crack[1],1],[.9,o.crack[2],1]]){
        g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); pts.forEach((p,k) => k ? g.lineTo(p[0],p[1]) : g.moveTo(p[0],p[1])); g.stroke();
      }
      g.globalAlpha = 1;
    }
  });
  const gr = g.createLinearGradient(0,0,SK_W,0); gr.addColorStop(0,o.edge); gr.addColorStop(.24,'rgba(0,0,0,0)'); gr.addColorStop(.76,'rgba(0,0,0,0)'); gr.addColorStop(1,o.edge);
  g.fillStyle = gr; g.fillRect(0,0,SK_W,SK_T);
  gloss(g, .12); rimLines(g, o.rim, null, o.core);
}
function pFacets(g, hl, sat, l0, l1, seed){
  cyl(g, [`hsl(${hl[0]},${sat}%,${l0}%)`, `hsl(${hl[1]},${sat}%,${l1}%)`, `hsl(${hl[0]},${sat}%,${l0}%)`]);
  wrapY(g, seed, r => {
    const a = 32, b = 64;
    for (let j = -1; j <= SK_T/b; j++) for (let i = -1; i <= 2; i++){
      const cx = i*a*2 + (j & 1 ? a : 0), cy = j*b;
      const P = [[cx,cy-b],[cx+a,cy],[cx,cy+b],[cx-a,cy]];
      for (let k = 0; k < 4; k++){
        const p = P[k], q = P[(k+1)%4];
        g.fillStyle = `hsl(${hl[0] + r()*(hl[1]-hl[0])},${sat}%,${l0 + r()*(l1-l0)}%)`;
        g.beginPath(); g.moveTo(cx,cy); g.lineTo(p[0],p[1]); g.lineTo(q[0],q[1]); g.closePath(); g.fill();
      }
      g.strokeStyle = 'rgba(255,255,255,.32)'; g.lineWidth = 1; g.beginPath(); g.moveTo(P[0][0],P[0][1]); P.slice(1).forEach(p => g.lineTo(p[0],p[1])); g.closePath(); g.stroke();
    }
    for (let i = 0; i < 6; i++) star4(g, 16 + r()*(SK_W-32), r()*SK_T, 3 + r()*4, '#fff');
  });
  shade(g, .3); gloss(g, .22);
}
function pWater(g){
  cyl(g, ['#04207a','#1166ff','#2fb0ff','#0a3ad0']);
  wrapY(g, 5, r => {
    g.globalAlpha = .28; g.lineWidth = 2;
    for (let i = 0; i < 14; i++){ const x = r()*SK_W, y = r()*SK_T, a0 = r()*6; g.strokeStyle = '#bff'; g.lineWidth = 1.5 + r()*2; g.beginPath(); g.arc(x,y,6 + r()*18,a0,a0 + 2); g.stroke(); }
    g.globalAlpha = 1;
  });
  spiralBand(g, '#59e8ff', '#eaffff', 128, 10, 15); gloss(g, .35); shade(g, .35); rimLines(g, '#35e0ff');
}
function pClaw(g){
  cyl(g, ['#060000','#1c0404','#0a0000']);
  for (let y = -64; y < SK_T + 64; y += 64){
    for (const [off, h, c, a] of [[0,13,'#ff1515',1],[26,6,'#ff5a30',.9]]){
      g.globalAlpha = a; g.fillStyle = c; g.beginPath();
      g.moveTo(-6, y+off+34); g.lineTo(SK_W*.5, y+off+10); g.lineTo(SK_W+6, y+off-14); g.lineTo(SK_W+6, y+off-14+h); g.lineTo(SK_W*.5, y+off+10+h*1.4); g.lineTo(-6, y+off+34+h*.6); g.closePath(); g.fill();
    }
  }
  g.globalAlpha = 1; gloss(g, .18); rimLines(g, '#ff1a1a', null, '#ff9a8a');
}
function pSlime(g, seed, bio){
  cyl(g, ['#052a05','#0e4a0a','#041a04']);
  wrapY(g, seed, r => {
    for (let i = 0; i < 8; i++){
      const x = 14 + r()*(SK_W-28), y = r()*SK_T, len = 50 + r()*120, wd = 9 + r()*10;
      g.fillStyle = '#7dff22'; g.beginPath(); g.moveTo(x-wd/2, y-12); g.lineTo(x-wd/2, y+len); g.arc(x, y+len, wd/2, Math.PI, 0, true); g.lineTo(x+wd/2, y-12); g.closePath(); g.fill();
      g.beginPath(); g.arc(x, y-10, wd*.95, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(x-wd*.15, y+len*.45, 1.6, len*.3, 0, 0, 7); g.fill();
    }
    for (let i = 0; i < 18; i++){ const x = r() < .5 ? 5 : SK_W-5, y = r()*SK_T; g.fillStyle = '#9dff2a'; g.beginPath(); g.arc(x, y, 6 + r()*7, 0, 7); g.fill(); }
  });
  if (bio) for (const y of [128, 384]){ g.save(); g.shadowColor = '#b6ff1a'; g.shadowBlur = 14; bioSym(g, SK_W/2, y, 26, '#d4ff2a'); g.restore(); }
  gloss(g, .2); rimLines(g, '#9dff1a', null, '#f0ffb0');
}
function pCircuit(g){
  cyl(g, ['#00080c','#03181f','#00080c']);
  wrapY(g, 21, r => {
    for (let i = 0; i < 7; i++){
      let x = 20 + r()*(SK_W-40), y = r()*SK_T; const pts = [[x,y]];
      for (let k = 0; k < 4; k++){
        y += 26 + r()*40; pts.push([x,y]);
        const nx = Math.max(16, Math.min(SK_W-16, x + (r() < .5 ? -1 : 1)*(14 + r()*20))); y += Math.abs(nx - x); x = nx; pts.push([x,y]);
      }
      g.lineJoin = 'round'; g.lineCap = 'round';
      for (const [lw, c, a] of [[7,'#00e5ff',.3],[2.6,'#3af2ff',1]]){ g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); pts.forEach((p,k) => k ? g.lineTo(p[0],p[1]) : g.moveTo(p[0],p[1])); g.stroke(); }
      g.globalAlpha = 1; g.fillStyle = '#00131a'; g.strokeStyle = '#3af2ff'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); g.stroke();
    }
  });
  gloss(g, .14); rimLines(g, '#00d8ff', null, '#b8fbff');
}
function pGlitch(g){
  cyl(g, ['#01030a','#05081a','#01030a']);
  wrapY(g, 33, r => {
    for (let i = 0; i < 34; i++){
      const x = r()*SK_W, y = r()*SK_T, wd = 8 + r()*56, hg = 3 + r()*9; g.globalAlpha = .5 + r()*.5; g.fillStyle = r() < .5 ? '#19f0ff' : '#ff2ee6'; g.fillRect(x, y, wd, hg);
    }
    g.globalAlpha = 1;
  });
  g.fillStyle = 'rgba(0,0,0,.22)'; for (let y = 0; y < SK_T; y += 4) g.fillRect(0, y, SK_W, 1.5);
  gloss(g, .1); rimLines(g, '#19f0ff', '#ff2ee6');
}
function pGlossy(g, stops, rim, spiral, gl = .5){
  cyl(g, stops); if (spiral) spiralBand(g, spiral[0], spiral[1], 128, 20, 11);
  shade(g, .35); gloss(g, gl); rimLines(g, rim);
}
function pRainbow(g){
  const P = 256, n = 7, hues = [0,28,52,125,190,235,285];
  for (let k = -1; k < 3; k++) for (let c = 0; c < n; c++){
    const y = k*P + c*P/n, h = P/n + 1; g.fillStyle = `hsl(${hues[c]},100%,52%)`;
    g.beginPath(); g.moveTo(0,y+22); g.lineTo(SK_W,y-22); g.lineTo(SK_W,y-22+h); g.lineTo(0,y+22+h); g.closePath(); g.fill();
  }
  shade(g, .3); gloss(g, .45); rimLines(g, '#c04bff');
}

/* ---- سكينات إضافية: بطيخ، نجوم، شبح، برق، ألماس ---- */
function star5G(g, x, y, R, rot){
  g.beginPath();
  for (let k = 0; k < 10; k++){ const a = rot - Math.PI/2 + k*Math.PI/5, rr = k % 2 ? R*.45 : R; k ? g.lineTo(x + rr*Math.cos(a), y + rr*Math.sin(a)) : g.moveTo(x + rr*Math.cos(a), y + rr*Math.sin(a)); }
  g.closePath();
}
function pMelon(g){
  cyl(g, ['#7a0610','#ff2535','#ff5a55','#c0101e']);
  g.fillStyle = '#12060a';
  for (let k = 0; k < 8; k++) for (const [sx, y, rot] of [[34, 16 + k*64, .15], [94, 48 + k*64, -.15]]){
    g.save(); g.translate(sx, y); g.rotate(rot); g.beginPath(); g.moveTo(0,-13); g.quadraticCurveTo(9,2,0,12); g.quadraticCurveTo(-9,2,0,-13); g.fill();
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-2.5, -2, 1.3, 4.5, 0, 0, 7); g.fill(); g.fillStyle = '#12060a'; g.restore();
  }
  spiralBand(g, '#45f21a', '#d4ff6a', 128, 20, 13);
  shade(g, .3); gloss(g, .4); rimLines(g, '#27c21f', null, '#ffe94a');
}
function pStarry(g){
  pCosmos(g, { seed:31, bg:['#06052e','#160a78','#06052e'], n1:'rgba(120,70,255,.85)', n2:'rgba(40,120,255,.75)', rim:'#a98bff', spiral:['#ffc21a','#fff3a0'] });
  for (const [sx, sy, R, rot] of [[48,70,16,.1],[84,205,19,-.15],[44,330,16,.2],[82,448,18,-.1]]){
    g.save(); g.shadowColor = '#ffd21a'; g.shadowBlur = 10;
    const gr = g.createLinearGradient(sx, sy - R, sx, sy + R); gr.addColorStop(0, '#fff27a'); gr.addColorStop(1, '#ffb800');
    g.fillStyle = gr; star5G(g, sx, sy, R, rot); g.fill(); g.shadowBlur = 0;
    g.strokeStyle = '#fff6b8'; g.lineWidth = 1.4; g.lineJoin = 'round'; g.stroke(); g.restore();
  }
}
function ghostFace(g, fx, fy, s){
  g.save(); g.translate(fx, fy); g.scale(s, s);
  g.fillStyle = '#ffffff'; g.strokeStyle = '#b8b0ee'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-14,18); g.lineTo(-14,-4); g.arc(0,-4,14,Math.PI,0); g.lineTo(14,18); g.lineTo(7,12); g.lineTo(0,18); g.lineTo(-7,12); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#1c1238'; for (const sx of [-5, 5]){ g.beginPath(); g.ellipse(sx, -5, 3, 4.6, 0, 0, 7); g.fill(); }
  g.beginPath(); g.ellipse(0, 7, 3, 4.2, 0, 0, 7); g.fill(); g.restore();
}
function pGhost(g){
  cyl(g, ['#8a84c0','#eeecff','#ffffff','#bdb8e6']);
  wrapY(g, 77, r => {
    for (let i = 0; i < 9; i++){
      const x = 10 + r()*(SK_W-20), y = r()*SK_T, len = 40 + r()*90, wd = 7 + r()*8;
      g.fillStyle = 'rgba(140,125,220,.45)'; g.beginPath(); g.moveTo(x-wd/2, y); g.lineTo(x-wd/2, y+len); g.arc(x, y+len, wd/2, Math.PI, 0, true); g.lineTo(x+wd/2, y); g.closePath(); g.fill();
    }
  });
  for (const [fx, fy, sc] of [[36,92,1],[92,258,1.15],[44,420,1]]) ghostFace(g, fx, fy, sc);
  const bz = (t, y) => { const u = 1 - t, P = [[-8,y+10],[SK_W*.3,y+40],[SK_W*.7,y+34],[SK_W+8,y-26]];
    return [0,1].map(k => u*u*u*P[0][k] + 3*u*u*t*P[1][k] + 3*u*t*t*P[2][k] + t*t*t*P[3][k]); };
  for (let y = -108; y < SK_T + 128; y += 128) for (let k = 0; k < 12; k++){
    const t = (k + .5)/12, a = bz(t, y), b0 = bz(Math.max(0, t - .01), y), b1 = bz(Math.min(1, t + .01), y), ang = Math.atan2(b1[1] - b0[1], b1[0] - b0[0]);
    g.save(); g.translate(a[0], a[1]); g.rotate(ang); const rx = k & 1 ? 9 : 6, ry = k & 1 ? 5.5 : 3;
    g.strokeStyle = '#1c1030'; g.lineWidth = 5.5; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.stroke();
    g.strokeStyle = '#9a7ad0'; g.lineWidth = 2; g.stroke(); g.restore();
  }
  shade(g, .3); gloss(g, .3); rimLines(g, '#9a6bff', null, '#efe6ff');
}
function pStorm(g){
  pLava(g, { seed:29, bg:['#00050c','#031a36','#00050c'], crack:['#1a9cff','#6fe0ff','#ffffff'], n:11, edge:'rgba(40,170,255,.5)', rim:'#35c8ff', core:'#e8ffff' });
}
function pGem(g){
  pFacets(g, [196, 322], 85, 48, 78, 71);
  rimLines(g, '#ff6ef0', '#6fe6ff', '#ffffff');
}

/* ---- أشكال مساعدة للزينة ---- */
function heartP(x, y, s){ ctx.beginPath(); ctx.moveTo(x, y+s*.9); ctx.bezierCurveTo(x-s*1.6, y-s*.1, x-s*.9, y-s*1.2, x, y-s*.45); ctx.bezierCurveTo(x+s*.9, y-s*1.2, x+s*1.6, y-s*.1, x, y+s*.9); ctx.closePath(); }
function flameP(x, y, hg, wd, lean){ ctx.beginPath(); ctx.moveTo(x-wd/2, y); ctx.quadraticCurveTo(x-wd*.6, y-hg*.55, x+lean, y-hg); ctx.quadraticCurveTo(x+wd*.6, y-hg*.45, x+wd/2, y); ctx.closePath(); }
function spark(x, y, r, col){
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= .5;
  const gr = ctx.createRadialGradient(x,y,0,x,y,r*2.2); gr.addColorStop(0,col); gr.addColorStop(1,'rgba(255,255,255,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x,y,r*2.2,0,7); ctx.fill(); ctx.restore();
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x,y-r); ctx.quadraticCurveTo(x,y,x+r,y); ctx.quadraticCurveTo(x,y,x,y+r); ctx.quadraticCurveTo(x,y,x-r,y); ctx.quadraticCurveTo(x,y,x,y-r); ctx.fill();
}
function dropP(x, y, s){ ctx.beginPath(); ctx.moveTo(x, y-s*1.6); ctx.quadraticCurveTo(x+s*1.1, y-s*.2, x+s*.8, y+s*.4); ctx.arc(x, y+s*.4, s*.8, 0, Math.PI); ctx.quadraticCurveTo(x-s*1.1, y-s*.2, x, y-s*1.6); ctx.closePath(); }

/* ---- زينة جانبية تُثبَّت على مسافات ثابتة من الدودة ---- */
const DEC = {
  planet(x, y, side, h, u, w, now){
    ctx.save(); ctx.translate(x + side*w*.15, y); ctx.rotate(-.45*side);
    const pr = u*5.2, gr = ctx.createRadialGradient(-pr*.3, -pr*.3, pr*.1, 0, 0, pr);
    gr.addColorStop(0,'#e7d4ff'); gr.addColorStop(1,'#7a45d8'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(side*w*.52, 0, pr, 0, 7); ctx.fill();
    ctx.lineWidth = u*1.5; ctx.strokeStyle = 'rgba(230,200,255,.95)'; ctx.beginPath(); ctx.ellipse(side*w*.52, 0, pr*2.1, pr*.6, 0, 0, 7); ctx.stroke();
    ctx.lineWidth = u*.5; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.restore();
  },
  sparkle(x, y, side, h, u, w, now, d, idx){
    const tw = .55 + .45*Math.sin(now*4 + idx*2.3); spark(x + side*(w*.62 + h*w*.55), y + (h-.5)*u*6, u*(1.8 + h*2.6)*tw, d.col);
  },
  sprinkles(x, y, side, h, u, w, now, d, idx){
    const cols = ['#ff4d6d','#ffd23f','#4dffbe','#5ab2ff','#c77dff','#ff9d00','#7bf265']; ctx.save(); ctx.translate(x + side*w*(.58 + h*.14), y); ctx.rotate(h*6.28);
    ctx.fillStyle = cols[Math.floor(hh(idx, 3)*cols.length)]; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-u*1.8, -u*.7, u*3.6, u*1.4, u*.7) : ctx.rect(-u*1.8, -u*.7, u*3.6, u*1.4); ctx.fill(); ctx.restore();
  },
  hearts(x, y, side, h, u, w, now, d, idx){
    const hx = x + side*(w*.62 + h*w*.4), hy = y + Math.sin(now*2 + idx)*u*1.5, s = u*(2.2 + h*2.4);
    ctx.save(); ctx.shadowColor = '#ff5fe0'; ctx.shadowBlur = u*3; ctx.fillStyle = '#ff72dc'; heartP(hx, hy, s); ctx.fill(); ctx.shadowBlur = 0;
    ctx.lineWidth = Math.max(1, u*.35); ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.stroke(); ctx.restore();
  },
  flames(x, y, side, h, u, w, now, d, idx){
    const ex = x + side*w*.44, fl = .75 + .25*Math.sin(now*11 + idx*1.7), hg = u*(8 + 9*h)*fl*(d.k || 1), wd = u*(4.6 + 2*h), ln = side*u*2.2;
    ctx.save(); ctx.globalAlpha = .92; ctx.fillStyle = '#ff4a00'; flameP(ex, y, hg, wd, ln); ctx.fill();
    ctx.fillStyle = '#ffb81a'; flameP(ex, y, hg*.64, wd*.62, ln*.5); ctx.fill(); ctx.fillStyle = '#fff1a0'; flameP(ex, y, hg*.34, wd*.32, ln*.25); ctx.fill(); ctx.restore();
  },
  crystals(x, y, side, h, u, w, now, d){
    const ex = x + side*w*.46, tl = u*(4.5 + h*5.5);
    ctx.fillStyle = `hsl(${d.hue + h*30},90%,${62 + h*22}%)`; ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = Math.max(1, u*.4);
    ctx.beginPath(); ctx.moveTo(ex, y + u*3); ctx.lineTo(ex, y - u*3); ctx.lineTo(ex + side*tl, y - u*(2 + h*4)); ctx.closePath(); ctx.fill(); ctx.stroke();
  },
  bubbles(x, y, side, h, u, w, now, d, idx){
    const bx = x + side*(w*.58 + h*w*.32), by = y + Math.sin(now*2.4 + idx)*u*1.2, br = u*(1 + h*2.3);
    ctx.fillStyle = d.fill || 'rgba(150,230,255,.3)'; ctx.strokeStyle = d.line || 'rgba(190,250,255,.9)'; ctx.lineWidth = Math.max(1, u*.35);
    ctx.beginPath(); ctx.arc(bx, by, br, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(bx - br*.35, by - br*.35, br*.25, 0, 7); ctx.fill();
  },
  drips(x, y, side, h, u, w, now, d, idx){
    const dx = x + side*(w*.55 + h*w*.12), s = u*(1.5 + h*1.4); ctx.save(); ctx.shadowColor = '#9dff1a'; ctx.shadowBlur = u*2.5; ctx.fillStyle = '#8dff2a'; dropP(dx, y + Math.sin(now*3 + idx)*u, s); ctx.fill(); ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(dx - s*.3, y, s*.22, 0, 7); ctx.fill();
  },
  glitch(x, y, side, h, u, w, now, d, idx){
    const j = Math.floor(now*14 + idx) % 3 - 1, gx = x + side*(w*.48 + h*w*.6) + j*u, s = u*(1.5 + h*3); ctx.globalAlpha = .9; ctx.fillStyle = h < .5 ? '#19f0ff' : '#ff2ee6';
    ctx.fillRect(gx, y, s, s*(.6 + h)); if (h > .6) ctx.fillRect(gx - side*s*1.6, y + s*.5, s*2.2, s*.4); ctx.globalAlpha = 1;
  },
  spikes(x, y, side, h, u, w){
    const ex = x + side*w*.46; ctx.fillStyle = '#120000'; ctx.strokeStyle = '#ff2a1a'; ctx.lineWidth = Math.max(1, u*.8);
    ctx.beginPath(); ctx.moveTo(ex, y - u*2); ctx.lineTo(ex, y + u*3); ctx.lineTo(ex + side*u*(5 + 4*h), y + u*7); ctx.closePath(); ctx.fill(); ctx.stroke();
  },
  leaves(x, y, side, h, u, w, now, d, idx){
    ctx.save(); ctx.translate(x + side*w*.52, y); ctx.rotate(side*(.8 + h*.6) - (side < 0 ? Math.PI : 0)); const L = u*(5 + h*4), wd = u*2.2;
    ctx.fillStyle = '#44e03a'; ctx.strokeStyle = '#c8ff7a'; ctx.lineWidth = Math.max(1, u*.35);
    ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(L*.5, -wd, L, 0); ctx.quadraticCurveTo(L*.5, wd, 0, 0); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(L*.85, 0); ctx.stroke(); ctx.restore();
  },
  gstar(x, y, side, h, u, w, now, d, idx){
    const sx = x + side*(w*.6 + h*w*.4), s = u*(2.2 + h*2.2), tw = .8 + .2*Math.sin(now*3 + idx*1.9);
    ctx.save(); ctx.shadowColor = '#ffd21a'; ctx.shadowBlur = u*3; ctx.fillStyle = '#ffd21a'; ctx.strokeStyle = '#fff3a0'; ctx.lineWidth = Math.max(1, u*.3);
    star5G(ctx, sx, y, s*tw, now*.5*side + idx); ctx.fill(); ctx.stroke(); ctx.restore();
  },
  wisp(x, y, side, h, u, w, now, d, idx){
    const ex = x + side*w*.5, fl = .7 + .3*Math.sin(now*6 + idx*1.7), hg = u*(6 + 7*h)*fl, wd = u*4.2, ln = side*u*1.8;
    ctx.save(); ctx.globalAlpha = .6; ctx.fillStyle = '#9a6bff'; flameP(ex, y, hg, wd, ln); ctx.fill();
    ctx.fillStyle = '#e6d8ff'; flameP(ex, y, hg*.55, wd*.5, ln*.5); ctx.fill(); ctx.restore();
  },
  bolt(x, y, side, h, u, w, now, d, idx){
    if ((Math.floor(now*9) + idx) % 3 === 0) return;
    const x0 = x + side*w*.5, k = side*u, pts = [[x0, y - u*4*(1+h)], [x0 + k*2.6, y - u*1.2], [x0 + k*.9, y + u*.2], [x0 + k*(3.6 + h*2), y + u*3.2], [x0 + k*2, y + u*(5.5 + h*2)]];
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (const [lw, c] of [[u*2.4,'rgba(40,170,255,.45)'], [u*.9,'#d8fbff']]){ ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke(); }
    ctx.restore();
  },
  gems(x, y, side, h, u, w, now, d, idx){
    const gx = x + side*(w*.62 + h*w*.35), s = u*(2 + h*2.2), hue = hh(idx, 5) < .5 ? 318 : 196, P = [[-s*.7,-s*.4],[-s*.35,-s*.8],[s*.35,-s*.8],[s*.7,-s*.4],[0,s*.9]];
    ctx.save(); ctx.translate(gx, y + Math.sin(now*2 + idx)*u*.8); ctx.fillStyle = `hsl(${hue},90%,66%)`; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = Math.max(1, u*.35); ctx.lineJoin = 'round';
    ctx.beginPath(); P.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); ctx.lineTo(P[3][0], P[3][1]); ctx.moveTo(P[1][0], P[1][1]); ctx.lineTo(0, s*.9); ctx.moveTo(P[2][0], P[2][1]); ctx.lineTo(0, s*.9); ctx.stroke(); ctx.restore();
  },
  orbit(x, y, side, h, u, w, now, d, idx){
    ctx.save(); ctx.translate(x, y); ctx.rotate(side*.16);
    ctx.strokeStyle = 'rgba(255,110,240,.55)'; ctx.lineWidth = u*2.2; ctx.beginPath(); ctx.ellipse(0, 0, w*.8, u*2.6, 0, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = u*.8; ctx.stroke(); ctx.restore();
  }
};
function eachSpot(xs, n, SP, fn){
  let nd = Math.ceil(trail[0].d/SP)*SP;
  for (let i = 0; i < n && nd <= ball.d - 6;){
    if (trail[i].d >= nd){ const y = Y(nd); if (y < H + 60) fn(X(xs[i]), y, nd, Math.round(nd/SP)); nd += SP; } else i++;
  }
}
