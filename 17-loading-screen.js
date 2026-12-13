/* =====================================================================
   17-loading-screen.js
   شاشة التحميل التي تنتظر تجهيز كل الموارد
   يُحمَّل بعد الملفات السابقة بالترتيب نفسه في index.html (كلها تشترك في النطاق العام).
   ===================================================================== */
'use strict';

/* ---------- شاشة التحميل: تبقى حتى يجهز كل شيء (صور، أيقونات، خطوط، أنسجة السكينات) لتفادي التقطيع ---------- */
(function(){
  const boot = $('boot'), bar = $('bootBar'), txt = $('bootTxt');
  const skins = SKIN_DEFS.slice(); let total = skins.length + 3, doneN = 0, finished = false;
  const tick = () => { const pc = Math.min(100, Math.round(doneN/total*100)); bar.style.width = pc + '%'; txt.textContent = pc + '%'; };
  const mark = () => { doneN++; tick(); };
  const finish = () => { if (finished) return; finished = true; bar.style.width = '100%'; txt.textContent = '100%'; boot.classList.add('off'); setTimeout(() => boot.remove(), 500); };
  const imgs = Promise.all([...document.images].map(im => im.decode ? im.decode().catch(() => {}) : Promise.resolve())).then(mark);
  const fonts = (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(mark);
  const icons = iconsReady.then(mark);
  const warm = new Promise(res => { let i = 0; const step = () => { if (i >= skins.length) return res(); warmSkin(skins[i++]); mark(); setTimeout(step, 0); }; step(); });
  Promise.all([imgs, fonts, icons, warm]).then(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))).then(finish, finish);
  setTimeout(finish, 25000);   // حماية: لا تبقى الشاشة للأبد إن تعطّل تحميل ما
})();
