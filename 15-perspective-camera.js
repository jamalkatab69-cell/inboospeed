/* =====================================================================
   15-perspective-camera.js
   الكاميرا المائلة بمنظور حقيقي: إسقاط العالم، الأرضية، السماء، إطار الرسم
   يُحمَّل بعد الملفات السابقة بالترتيب نفسه في index.html (كلها تشترك في النطاق العام).
   ===================================================================== */
'use strict';

/* ---------- كاميرا مرتفعة تنظر إلى الأرض بزاوية (منظور حقيقي) ----------
   يُرسم العالم مسطحاً على لوحة خارجية ثم يُسقَط على الشاشة صفاً صفاً: القريب كبير والبعيد صغير ويتقارب جانبا الطريق نحو الأفق */
const PITCH = 50*Math.PI/180, PERSP_F = .9, WORLD_Q = .75;   // ميل الكاميرا، البعد البؤري (نسبة إلى الارتفاع)، دقة لوحة العالم
const wcv = document.createElement('canvas'), wctx = wcv.getContext('2d');
Object.defineProperty(wctx, 'shadowBlur', { get: () => 0, set: () => {} });
let pCamBack = 255, pEdge = [], pKey = '', pBands = [], pWW = 0, pWH = 0, pSw = 1, pBack = 200;
function perspBuild(){
  pKey = [W, H, dpr, S0, BY].join('x');
  const F = PERSP_F*H, cy = H/2, sn = Math.sin(PITCH), cs = Math.cos(PITCH);
  const ynb = (cy - BY)/F, tb = F/S0, h = -(-sn + ynb*cs)*tb, z0 = tb*(cs + ynb*sn);   // الكرة تسقط على BY بمقياس S0 تماماً: التحكم لا يتغير
  const proj = y => { const yn = (cy - y)/F, up = -sn + yn*cs; if (up > -.03) return null; const t = h/(-up); return { g: t*(cs + yn*sn) - z0, k: F/t }; };
  pCamBack = z0;
  let yStart = 0, pr = proj(0); while (!pr && yStart < H){ yStart += 4; pr = proj(yStart); }
  persp.front = Math.min(1500, pr ? pr.g : 1500) + 24; pBack = -proj(H).g + 24;
  const Sw = pSw = S0*WORLD_Q; pWW = LW*Sw; pWH = (persp.front + pBack)*Sw;
  wcv.width = Math.max(1, Math.round(pWW*dpr)); wcv.height = Math.max(1, Math.round(pWH*dpr));
  wctx.imageSmoothingEnabled = true; wctx.imageSmoothingQuality = 'medium';
  pBands = []; pEdge = [];
  for (let y = yStart; y <= H; y += 6){ const q = proj(y); if (q) pEdge.push([y, LW*q.k/2]); }
  const step = 3, Hd = Math.round(H*dpr);
  for (let yd = Math.floor(yStart*dpr); yd < Hd; yd += step){
    const y0 = yd/dpr, y1 = Math.min(Hd, yd + step)/dpr, a = proj(Math.max(y0, yStart)), b = proj(y1);
    if (!a || !b) continue;
    const sy0 = (persp.front - a.g)*Sw*dpr, sy1 = (persp.front - b.g)*Sw*dpr, km = (a.k + b.k)/2, dw = LW*km*dpr;
    pBands.push([sy0, Math.max(.5, sy1 - sy0), Math.round(W*dpr/2 - dw/2), yd, Math.round(dw), Math.min(step, Hd - yd)]);
  }
}
function drawRoadBG(){      // أرضية الطريق داخل لوحة العالم: لوح فاتح + شرائط متناوبة + حواف + أسهم
  ctx.fillStyle = 'rgba(255,255,255,.34)'; ctx.fillRect(0, 0, W, H);
  const step = 110, d0 = Math.floor((ball.d - (H - BY)/S)/step)*step - step, d1 = ball.d + BY/S + step;
  for (let d = d0; d < d1; d += step){
    const y = Y(d), idx = Math.round(d/step);
    if (idx & 1){ ctx.fillStyle = 'rgba(120,200,255,.14)'; ctx.fillRect(0, y - step*S, W, step*S); }
    ctx.globalAlpha = .55; ctx.fillStyle = '#8fe3ff';
    ctx.beginPath(); ctx.moveTo(OX, y); ctx.lineTo(OX + FW/2, y - 34*S); ctx.lineTo(OX + FW, y); ctx.lineTo(OX + FW, y + 22*S); ctx.lineTo(OX + FW/2, y - 12*S); ctx.lineTo(OX, y + 22*S); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.fillRect(0, 0, 7*S, H); ctx.fillRect(W - 7*S, 0, 7*S, H);
}
function drawWorld(){
  const sv = [W, H, OX, FW, S, BY, ctx];
  W = pWW; H = pWH; OX = 0; FW = pWW; S = pSw; BY = persp.front*pSw; ctx = wctx;
  wctx.setTransform(dpr, 0, 0, dpr, 0, 0); wctx.clearRect(0, 0, W, H);
  try { drawRoadBG(); drawLayer(); }
  finally { W = sv[0]; H = sv[1]; OX = sv[2]; FW = sv[3]; S = sv[4]; BY = sv[5]; ctx = sv[6]; }
}
function drawSky(){
  if (bgKey !== W + 'x' + H + 'x' + dpr) buildBG();
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(skyC, 0, 0); ctx.restore();
  const L = H*1.4;
  CLOUDS.forEach((c, i) => { const m = cloudC[i], y = ((c.y*L + ball.d*S0*c.v*.6) % L) - H*.2; if (y < -m.h/2 || y > H + m.h/2) return; ctx.drawImage(m.img, c.x*W - m.w/2, y - m.h/2, m.w, m.h); });
}
function drawFrame(){
  if (pKey !== [W, H, dpr, S0, BY].join('x')) perspBuild();
  ctx.save();
  drawSky();
  drawWorld();
  const ox = shake > .3 ? Math.round((Math.random() - .5)*shake*dpr) : 0, oy = shake > .3 ? Math.round((Math.random() - .5)*shake*dpr) : 0;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const ww = wcv.width;
  for (const b of pBands) ctx.drawImage(wcv, 0, b[0], ww, b[1], b[2] + ox, b[3] + oy, b[4], b[5]);
  ctx.restore();
  if (pEdge.length){      // حافتا الطريق خطان ناعمان فوق الإسقاط (بدون تسنن)
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const sd of [-1, 1]){
      ctx.beginPath(); pEdge.forEach(([y, hw], i) => { const x = W/2 + sd*hw; i ? ctx.lineTo(x, y + oy/dpr) : ctx.moveTo(x, y + oy/dpr); });
      ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 11; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 5; ctx.stroke();
    }
    ctx.restore();
  }
  const fg = ctx.createLinearGradient(0, 0, 0, H*.24); fg.addColorStop(0, 'rgba(60,184,255,1)'); fg.addColorStop(1, 'rgba(60,184,255,0)');   // ضباب الأفق
  ctx.fillStyle = fg; ctx.fillRect(0, 0, W, H*.24);
  drawSlow();
  drawPU();
  ctx.restore();
  if (flash > .015){ ctx.fillStyle = `rgba(255,255,255,${Math.min(1,flash).toFixed(3)})`; ctx.fillRect(0, 0, W, H); }
}
