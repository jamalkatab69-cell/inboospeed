/* =====================================================================
   01-config-canvas.js
   الإعدادات القابلة للتعديل (أبعاد الملعب، السرعة...) ولوحة الرسم الرئيسية وتغيير الحجم
   يُحمَّل بعد الملفات السابقة بالترتيب نفسه في index.html (كلها تشترك في النطاق العام).
   ===================================================================== */
'use strict';

/* ---------- إعدادات يمكن تعديلها ---------- */
const LW = 400;               // عرض الملعب المنطقي
const BALL_R = 11;            // نصف قطر الكرة
const SPEED_START = 235;      // سرعة البداية
const SPEED_STEP = 0.1, SPEED_STEP_M = 50;   // تزداد سرعة الكرة 0.1× كل 50 متر
const COLOR_EVERY = 5;        // تغيير لون البحر كل 5 ثوانٍ
const COLOR_FADE = 1.3;       // مدة الانتقال بين الألوان
const TRAIL_LEN = 400;        // طول الخط خلف الكرة

/* ---------- لوحة الرسم ---------- */
const cv = document.getElementById('c'), mctx = cv.getContext('2d', { alpha: false });
let ctx = mctx;                                   // يُبدَّل مؤقتاً أثناء رسم الطبقة المنحنية
const fxc = document.getElementById('fx'), fx = fxc.getContext('2d');
let W, H, dpr, FW, OX, S, S0, BY, zoom = 1, camX = LW/2, dprCap = 1.5;
let lowFx = false;
const persp = { front: 1000 };   // أبعد مسافة أمامية ظاهرة (وحدات لعبة) في الكاميرا المائلة
const MAX_DPR = 1.5;  // دقة رسم ثابتة: 1.5 أسلس (ارفعها إلى 2 لصورة أحدّ على حساب السلاسة)
// ظلال التوهج الحية (shadowBlur) مكلفة جداً على أندرويد: معطلة على لوحة اللعب فقط
Object.defineProperty(mctx, 'shadowBlur', { get: () => 0, set: () => {} });
function resize(){
  W = innerWidth; H = innerHeight;
  dpr = Math.min(window.devicePixelRatio || 1, dprCap);
  cv.width = W*dpr; cv.height = H*dpr; fxc.width = cv.width; fxc.height = cv.height;
  mctx.setTransform(dpr,0,0,dpr,0,0); mctx.imageSmoothingEnabled = true; mctx.imageSmoothingQuality = 'medium';
  const ar = W/H, wide = ar > 0.62;                       // شاشات عريضة (تابلت / أفقي)
  const cap = wide ? 0.62 + Math.min(0.12, (ar - 0.62)*0.2) : 0.62;
  FW = Math.min(W, H*cap); OX = (W-FW)/2; S0 = FW/LW; S = S0*zoom; BY = H*(wide ? 0.78 : 0.74);
  document.documentElement.style.setProperty('--hudx', Math.max(20, OX + 14) + 'px');
}
addEventListener('resize', resize); resize();

const $ = id => document.getElementById(id);
const panel = $('panel');
