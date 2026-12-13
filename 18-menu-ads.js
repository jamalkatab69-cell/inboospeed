/* =====================================================================
   18-menu-ads.js
   القائمة الرئيسية والنوافذ وإعلان المكافأة
   يُحمَّل بعد الملفات السابقة بالترتيب نفسه في index.html (كلها تشترك في النطاق العام).
   ===================================================================== */
'use strict';

/* ---------- القائمة الرئيسية والنوافذ التفاعلية (صور) ---------- */
const ov = $('ov');
const el = (t, c, p) => { const e = document.createElement(t); if (c) e.className = c; if (p) p.appendChild(e); return e; };
const oMsg = t => { const m = $('oMsg'); m.textContent = t; m.classList.remove('show'); void m.offsetWidth; m.classList.add('show'); };
const pages = {};
const openPg = n => { ov.classList.add('open'); for (const k in pages) pages[k].classList.toggle('on', k === n); };
const closePg = () => ov.classList.remove('open');
const giveCandy = n => { candy += n; saveCandy(); setCandyHud(); Snd.candy(); };
ov.addEventListener('click', e => { if (e.target === ov) closePg(); });
for (const id of ['menu', 'ov']) $(id).addEventListener('pointerdown', e => { e.stopPropagation(); Snd.unlock(); });
const btn = (t, p, fn) => { const b = el('button', 'btn', p); b.textContent = t; b.onclick = () => { Snd.click(); fn(); }; return b; };

{ const p = pages.set = el('div', 'pg card2', ov); p.innerHTML = '<h2>SETTINGS</h2>';
  const input = (text, type, val, fn) => { const l = el('label', '', p); l.textContent = text; const i = el('input', '', l); i.type = type;
    if (type === 'checkbox') i.checked = val; else { i.min = 0; i.max = 1; i.step = .05; i.value = val; }
    i.oninput = () => { fn(type === 'checkbox' ? i.checked : +i.value); Snd.applyCfg(); saveCfg(); }; };
  input('🔊 Sound effects', 'range', cfg.sfxV ?? 1, v => { cfg.sfxV = v; cfg.sfx = v > 0; });
  input('🎵 Music', 'range', cfg.musV ?? 1, v => { cfg.musV = v; cfg.music = v > 0; });
  input('📳 Haptics', 'checkbox', !!cfg.vib, v => { cfg.vib = v; });
  btn('Account / Delete account', p, () => { closePg(); $('lbBtn').click(); });
  btn('Privacy & Terms', p, () => window.open(PRIVACY_URL, '_blank'));
  btn('Close', p, closePg);
}
/* ---------- إعلان مكافأة (AdMob Rewarded) ---------- */
const AD_REWARD = 1000;
const AD_UNIT_ID = 'ca-app-pub-3940256099942544/5224354917';   // ⚠ معرّف اختباري من Google — استبدله بمعرّف وحدتك الحقيقية قبل النشر
const AdMob = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.AdMob;   // @capacitor-community/admob
const isNative = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
let adBusy = false, adInit = false, adRewarded = false;
const setAdBtn = () => { const b = $('mAd'); if (b) b.style.opacity = adBusy ? .5 : 1; };
const adFail = () => { adBusy = false; setAdBtn(); oMsg('Ad not available'); };
const adReward = () => { if (adRewarded) return; adRewarded = true; giveCandy(AD_REWARD); oMsg('+' + fmtN(AD_REWARD)); };
if (AdMob && AdMob.addListener){
  AdMob.addListener('onRewardedVideoAdReward', adReward);
  AdMob.addListener('onRewardedVideoAdDismissed', () => { adBusy = false; setAdBtn(); });
  AdMob.addListener('onRewardedVideoAdFailedToLoad', adFail);
  AdMob.addListener('onRewardedVideoAdFailedToShow', adFail);
}
const fakeAd = () => new Promise(res => {   // اختبار في المتصفح فقط (لا يعمل داخل التطبيق)
  const d = document.createElement('div'); let n = 3;
  d.style.cssText = 'position:fixed;inset:0;z-index:99;background:#000;color:#fff;display:grid;place-items:center;font:800 22px system-ui';
  d.addEventListener('pointerdown', e => e.stopPropagation()); document.body.appendChild(d);
  const tick = () => { if (!n){ d.remove(); adReward(); return res(); } d.textContent = 'TEST AD · ' + n--; setTimeout(tick, 1000); }; tick();
});
async function watchAd(){
  if (adBusy) return; adBusy = true; adRewarded = false; setAdBtn();
  try {
    if (AdMob){
      if (!adInit){ await AdMob.initialize({}); adInit = true; }
      await AdMob.prepareRewardVideoAd({ adId: AD_UNIT_ID });
      await AdMob.showRewardVideoAd();
      adBusy = false; setAdBtn();
    } else if (!isNative){ await fakeAd(); adBusy = false; setAdBtn(); }
    else adFail();
  } catch(e){ adFail(); }
}
for (const [id, fn] of [['mLb', () => $('lbBtn').click()], ['mPlay', () => begin()], ['mSet', () => openPg('set')], ['mShop', () => openShop()], ['mAd', () => watchAd()]]) $(id).onclick = () => { Snd.click(); fn(); };
setCandyHud();
