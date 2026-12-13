/* =====================================================================
   02-i18n-audio-haptics.js
   اللغات والنصوص، الإعدادات المحفوظة، الصوت (Snd)، والاهتزاز
   يُحمَّل بعد الملفات السابقة بالترتيب نفسه في index.html (كلها تشترك في النطاق العام).
   ===================================================================== */
'use strict';

/* ---------- اللغات والإعدادات والصوت والاهتزاز ---------- */
const PRIVACY_URL = 'privacy.html';   // ضع رابط سياسة الخصوصية هنا قبل النشر (إن تُرك فارغاً يظهر النص الداخلي فقط)
const I18N = {
  en:{ dir:'ltr', settings:'Settings', sound:'Sound', music:'Music', sfx:'Sound effects', vib:'Vibration',
    controls:'Controls & display', sens:'Drag sensitivity', zoom:'Camera zoom with speed', trail:'Trail style', t_star:'Star trail', shop:'Shop', equipped:'Equipped', use:'Use', buy:'Buy?', nofunds:'Not enough candy', bought:'Unlocked!',
    privacy:'Privacy', privText:'Settings are stored on your device. If you create an account, your email, nickname, country and best score are stored online. Rewarded ads are served by Google AdMob.',
    policy:'Full privacy policy', reset:'Reset best score', sure:'Tap again to confirm', paused:'Game paused', zone:'Zone',
    b0:'Dawn', b1:'Ocean', b2:'Forest', b3:'Inferno', b4:'Neon', b5:'Chaos', shield:'Shield', slow:'Slow time', ghost:'Ghost', magnet:'Magnet', freeze:'Freeze', rewind:'Rewind', mult:'Candy x2' }
};
const LS = {
  get(k){ try { return localStorage.getItem(k); } catch(e){ return null; } },
  set(k, v){ try { localStorage.setItem(k, v); } catch(e){} }
};
const cfg = { sfxV:1, musV:1, music:false, musOptIn:false, sfx:true, vib:true, sens:1.35, zoom:true, trail:'ruby', star:false, lang:'en' };
try { Object.assign(cfg, JSON.parse(LS.get('fb-cfg') || '{}')); } catch(e){}
if (!cfg.musOptIn){ cfg.music = false; cfg.musOptIn = true; try { LS.set('fb-cfg', JSON.stringify(cfg)); } catch(e){} }   // مرة واحدة: إطفاء الموسيقى؛ بعدها يُحترم اختيار اللاعب
cfg.lang = 'en';
cfg.sens = Math.max(.7, Math.min(2.2, +cfg.sens || 1.35));
const tt = k => (I18N[cfg.lang] && I18N[cfg.lang][k]) || I18N.en[k] || k;
const vib = p => { if (cfg.vib && navigator.vibrate) { try { navigator.vibrate(p); } catch(e){} } };

/* صوت مُولَّد برمجياً (لا ملفات خارجية): مؤثرات + موسيقى هادئة يزداد إيقاعها مع السرعة */
const Snd = (() => {
  let ac = null, master, sfxBus, musBus, lp, comp, nbuf;
  let sess = null, musicOn = false, nextT = 0, step = 0, level = 0, tLevel = 0, tempoMul = 1, tLaser = 0, tLaser2 = 0, started = false, slowF = false;
  const mf = m => 440*Math.pow(2, (m - 69)/12);
  const CH = [[57,60,64],[53,57,60],[48,52,55],[55,59,62]], BS = [45,41,36,43];   // Am F C G
  function ensure(){
    if (ac) return ac;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    try { ac = new AC(); } catch(e){ ac = null; return null; }
    comp = ac.createDynamicsCompressor(); master = ac.createGain(); sfxBus = ac.createGain(); musBus = ac.createGain(); lp = ac.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 18000; master.gain.value = .9;
    sfxBus.connect(master); musBus.connect(lp); lp.connect(master); master.connect(comp); comp.connect(ac.destination);
    nbuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = nbuf.getChannelData(0); for (let i=0;i<d.length;i++) d[i] = Math.random()*2 - 1;
    applyCfg(); return ac;
  }
  function applyCfg(){ if (!ac) return; sfxBus.gain.value = cfg.sfx ? .9*(cfg.sfxV ?? 1) : 0; musBus.gain.value = cfg.music ? .3*(cfg.musV ?? 1) : 0; }
  const live = () => ac && ac.state === 'running';
  function unlock(){
    if (!ensure()) return;
    if (ac.state !== 'running') ac.resume().then(() => { nextT = ac.currentTime + .08; }).catch(() => {});
    if (!started){ started = true; nextT = ac.currentTime + .1; setInterval(sched, 40); }
  }
  function suspend(){ if (ac && ac.state === 'running') ac.suspend().catch(() => {}); }
  function resume(){ if (ac && ac.state !== 'running') ac.resume().then(() => { nextT = ac.currentTime + .08; }).catch(() => {}); }
  function env(g, t0, a, v, d){ g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + a); g.gain.exponentialRampToValueAtTime(.0001, t0 + d); }
  function osc(type, f, t0, d, v, bus, f2){
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t0 + d);
    env(g, t0, Math.min(.01, d/3), v, d); o.connect(g); g.connect(bus); o.start(t0); o.stop(t0 + d + .03);
  }
  function nz(t0, d, v, f0, f1, ftype, bus){
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nbuf; s.loop = true;
    f.type = ftype; f.frequency.setValueAtTime(f0, t0); if (f1) f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t0 + d); f.Q.value = 1.2;
    env(g, t0, Math.min(.01, d/3), v, d); s.connect(f); f.connect(g); g.connect(bus); s.start(t0); s.stop(t0 + d + .03);
  }
  const sx = (type, f, d, v, f2, w) => { if (live() && cfg.sfx) osc(type, f, ac.currentTime + (w || 0), d, v, sfxBus, f2); };
  const sn = (d, v, f0, f1, ft, w) => { if (live() && cfg.sfx) nz(ac.currentTime + (w || 0), d, v, f0, f1, ft || 'bandpass', sfxBus); };
  /* موسيقى */
  function note(f, t0, d, type, v){ if (sess) osc(type, f, t0, d, v*.12, sess); }
  function pad(ch, t0, d){
    for (const m of ch) for (const det of [-5, 5]){
      const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter();
      o.type = 'sawtooth'; o.frequency.value = mf(m); o.detune.value = det; f.type = 'lowpass'; f.frequency.value = 650;
      g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(.026, t0 + Math.min(.5, d*.3));
      g.gain.setValueAtTime(.026, t0 + d*.7); g.gain.linearRampToValueAtTime(.0001, t0 + d + .25);
      o.connect(f); f.connect(g); g.connect(sess); o.start(t0); o.stop(t0 + d + .3);
    }
  }
  function kick(t0, v){
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(130, t0); o.frequency.exponentialRampToValueAtTime(42, t0 + .13);
    g.gain.setValueAtTime(v, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + .18);
    o.connect(g); g.connect(sess); o.start(t0); o.stop(t0 + .2);
  }
  const hat = (t0, v) => { if (sess) nz(t0, .05, v, 7000, 7000, 'highpass', sess); };
  const SONGS = [   // [chords, bass, arpeggio, wave, speed]
    [CH, BS, [0,1,2,1,2,1,0,2], 'triangle', 1],
    [[[60,64,67],[55,59,62],[57,60,64],[53,57,60]], [48,43,45,41], [0,2,1,2,0,2,1,2], 'square', 1.12],
    [[[62,65,69],[58,62,65],[53,57,60],[60,64,67]], [38,46,41,48], [2,1,0,1,2,2,0,1], 'sine', .92],
    [[[64,67,71],[60,64,67],[55,59,62],[62,66,69]], [40,48,43,38], [0,0,1,2,1,1,2,0], 'sawtooth', 1.05],
    [[[55,58,62],[51,55,58],[58,62,65],[53,57,60]], [43,39,46,41], [0,1,0,2,0,1,2,1], 'triangle', 1.2]];
  let song = (+LS.get('fb-song') || 0) % 5;
  function startMusic(){
    song = (song + 1) % 5; LS.set('fb-song', String(song));            // تبدأ الموسيقى مع كل جولة جديدة
    if (!ensure()) return;
    stopMusic(true);
    sess = ac.createGain(); sess.gain.value = 1; sess.connect(musBus);
    musicOn = true; step = 0; level = 0; nextT = ac.currentTime + .08;
  }
  function stopMusic(now){          // تتوقف فوراً عند الاصطدام (وتُقطع كل النغمات المجدولة)
    musicOn = false;
    if (!sess) return;
    const s = sess; sess = null;
    if (now){ try { s.disconnect(); } catch(e){} return; }
    try { s.gain.setTargetAtTime(0, ac.currentTime, .03); } catch(e){}
    setTimeout(() => { try { s.disconnect(); } catch(e){} }, 300);
  }
  function sched(){
    if (!ac) return;
    if (!musicOn || !sess || ac.state !== 'running' || !cfg.music){ nextT = Math.max(nextT, ac.currentTime + .05); return; }
    level += (tLevel - level)*.04;
    const [chs, bass, pat, wave, sp] = SONGS[song], bpm = (76 + 54*level)*sp, e = 60/bpm/2/tempoMul;
    if (nextT < ac.currentTime - .3) nextT = ac.currentTime + .05;
    while (nextT < ac.currentTime + .2){
      const s = step % 32, ci = (s >> 3) & 3, pos = s & 7, ch = chs[ci];
      if (pos === 0){ pad(ch, nextT, e*8); note(mf(bass[ci]), nextT, e*3.6, 'sine', 1.6); }
      const arp = pat[pos];
      note(mf(ch[arp] + 12), nextT, e*1.6, wave, (wave === 'triangle' || wave === 'sine' ? .9 : .45) + .4*level);
      if (level > .4 && (pos & 1)) note(mf(ch[(arp + 1) % 3] + 24), nextT + e*.5, e*.8, 'sine', .5);
      if (level > .22 && !(pos & 1)) kick(nextT, .5*Math.min(1, level + .2));
      if (level > .55 && (pos & 1)) hat(nextT, .14);
      nextT += e; step++;
    }
  }
  return {
    unlock, suspend, resume, applyCfg, startMusic, stopMusic,
    setLevel(v){ tLevel = v; },
    setSlow(ts){
      tempoMul = Math.max(.5, ts);
      if (ac){ const sl = ts < .9; if (sl !== slowF){ slowF = sl; lp.frequency.setTargetAtTime(sl ? 700 : 18000, ac.currentTime, .15); } }
    },
    click(){ sx('sine', 420, .09, .2, 1150); sx('sine', 980, .05, .07, 1700, .018); sn(.03, .03, 5000, 3000, 'highpass'); },   // فقاعة
    pick(type){
      if (type === 'shield'){ sx('triangle', 523, .12, .18); sx('triangle', 659, .12, .18, 0, .07); sx('triangle', 784, .22, .18, 0, .14); }
      else if (type === 'ghost'){ sx('sine', 300, .5, .2, 1100); sx('triangle', 600, .4, .1, 1500, .05); }
      else if (type === 'magnet'){ sx('triangle', 500, .3, .2, 1300); sx('triangle', 1300, .2, .15, 700, .18); }
      else if (type === 'freeze'){ sn(.4, .15, 6000, 1500, 'highpass'); sx('sine', 1800, .35, .14, 900); sx('sine', 2400, .25, .1, 1200, .08); }
      else if (type === 'rewind'){ sx('sawtooth', 900, .45, .16, 160); sx('sine', 400, .3, .14, 1000, .3); }
      else if (type === 'mult'){ sx('triangle', 784, .1, .18); sx('triangle', 988, .1, .18, 0, .08); sx('triangle', 1319, .22, .18, 0, .16); }
      else { sx('sine', 900, .5, .22, 180); sn(.5, .12, 2500, 300, 'lowpass'); }
    },
    candy(){ sx('triangle', 1175, .07, .12, 1568); sx('sine', 1760, .09, .08, 0, .05); },
    gate(type){
      if (type === 'shrink') sx('sine', 700, .2, .25, 340);
      else if (type === 'grow') sx('sine', 340, .2, .25, 700);
      else if (type === 'dash'){ sx('sawtooth', 180, .4, .2, 1400); sn(.3, .2, 400, 3000, 'bandpass'); }
      else { sx('square', 520, .1, .1, 300); sx('square', 300, .1, .1, 520, .1); }
    },
    shieldBreak(){ sn(.28, .45, 4000, 600, 'bandpass'); sx('sawtooth', 320, .22, .18, 80); },
    laserWarn(){
      if (!live()) return; const n = ac.currentTime; if (n - tLaser < .14) return; tLaser = n;
      sx('square', 1300, .07, .06); sx('square', 1300, .07, .06, 0, .12);
    },
    laserOn(){
      if (!live()) return; const n = ac.currentTime; if (n - tLaser2 < .14) return; tLaser2 = n;
      sx('sawtooth', 900, .2, .1, 160); sn(.2, .1, 4000, 800, 'bandpass');
    },
    die(){ sx('sine', 360, .1, .45, 1500); sn(.06, .4, 6000, 2500, 'highpass'); sx('sine', 1000, .06, .2, 2400, .08); sx('triangle', 260, .16, .1, 110, .06); },   // فقاعة تنفجر
    record(){ [523, 659, 784, 1047].forEach((f, i) => sx('triangle', f, .25, .2, 0, i*.1)); }
  };
})();
