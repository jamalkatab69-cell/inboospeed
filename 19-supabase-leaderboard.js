/* =====================================================================
   19-supabase-leaderboard.js
   تسجيل الدخول ولوحة الصدارة (Supabase)
   يُحمَّل بعد الملفات السابقة بالترتيب نفسه في index.html (كلها تشترك في النطاق العام).
   ===================================================================== */
'use strict';

/* ================= Supabase: تسجيل الدخول + لوحة الصدارة ================= */
const SB_URL = 'https://aadaromdzrhvpgcofzhh.supabase.co';       // مثال: https://abcd1234.supabase.co
const SB_KEY = 'sb_publishable_TilQZi3LLKQAlE05ydGivA_BMmq5Vgm';  // مفتاح anon / publishable فقط (وليس service_role)
{
  const sb = (window.supabase && !SB_URL.startsWith('PUT_'))
    ? window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }) : null;
  const lb = $('lb'), acc = $('lbAcc'), list = $('lbList'), empty = $('lbEmpty'), mine = $('lbMine');
  let user = null, cloudBest = 0, msg = '', busy = false;

  const niceName = u => {
    const m = (u && u.user_metadata) || {};
    let n = m.nickname || 'Player-' + ((u && u.id) || '').slice(0, 6);
    return String(n).trim().slice(0, 16) || 'Player';
  };
  const r1 = v => Math.floor((+v || 0) * 10) / 10;
  const setMsg = s => { msg = s || ''; const e = $('lbMsg'); if (e) e.textContent = msg; };

  function el(tag, props, kids){
    const e = document.createElement(tag);
    for (const k in (props || {})) k === 'text' ? e.textContent = props[k] : k === 'class' ? e.className = props[k] : e[k] = props[k];
    (kids || []).forEach(c => e.appendChild(c));
    return e;
  }

  const CODES = 'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW'.split(' ');
  let RN = null; try { RN = new Intl.DisplayNames([navigator.language || 'en'], { type: 'region' }); } catch(e){}
  const cName = c => { if (!c) return ''; try { return (RN && RN.of(c)) || c; } catch(e){ return c; } };
  const flag = c => /^[A-Z]{2}$/.test(c || '') ? String.fromCodePoint(...[...c].map(ch => 127397 + ch.charCodeAt(0))) : '🌐';
  const cOf = u => { const c = String(((u && u.user_metadata) || {}).country || '').toUpperCase(); return CODES.includes(c) ? c : ''; };
  const medals = ['🥇', '🥈', '🥉'];

  function renderAcc(){
    acc.textContent = '';
    if (!sb){
      acc.appendChild(el('div', { text: 'Online features are not set up yet. Add your Supabase URL and key in the game file.' }));
      return;
    }
    if (user){
      acc.appendChild(el('div', { id: 'lbWho', text: '✓ ' + (user.email || 'Signed in') }));
      const sel = el('select', { id: 'lbCountry' });
      sel.appendChild(el('option', { value: '', text: 'Country…' }));
      CODES.map(c => [c, cName(c)]).sort((a, b) => a[1].localeCompare(b[1])).forEach(([c, n]) => sel.appendChild(el('option', { value: c, text: flag(c) + ' ' + n })));
      const guess = ((navigator.language || '').split('-')[1] || '').toUpperCase();
      sel.value = cOf(user) || (CODES.includes(guess) ? guess : '');
      acc.appendChild(sel);
      const nick = el('input', { id: 'lbNick', maxLength: 16, placeholder: 'Nickname', value: niceName(user), autocomplete: 'off' });
      acc.appendChild(nick);
      const save = el('button', { text: 'Save profile' });
      save.onclick = async () => {
        const n = nick.value.trim().slice(0, 16); if (!n) return setMsg('Enter a nickname.');
        if (!sel.value) return setMsg('Choose your country.');
        const { data, error } = await sb.auth.updateUser({ data: { nickname: n, country: sel.value } });
        if (error) return setMsg(error.message);
        user = data.user; await pushScore(best, true); setMsg('Saved ✓'); loadBoard();
      };
      acc.appendChild(save);
      const out = el('button', { text: 'Sign out' });
      out.onclick = async () => { await sb.auth.signOut(); user = null; cloudBest = 0; setMsg(''); renderAcc(); loadBoard(); };
      acc.appendChild(out);
      const del = el('button', { text: 'Delete my account' }); del.style.color = '#ff8fa0';
      del.onclick = async () => {
        if (del.textContent !== 'Tap again to delete forever'){ del.textContent = 'Tap again to delete forever'; return; }
        const { error } = await sb.rpc('delete_my_account'); if (error) return setMsg(error.message);
        await sb.auth.signOut({ scope: 'local' }); user = null; cloudBest = 0; setMsg('Account deleted.'); renderAcc(); loadBoard();
      };
      acc.appendChild(del);
    } else {
      const ok = el('input', { type: 'checkbox' }); ok.style.width = 'auto';
      const lab = el('label', {}, [ok]); lab.append(' I am 13+ and accept the Terms & Privacy Policy ', el('a', { href: PRIVACY_URL, target: '_blank', text: '(read)' })); acc.appendChild(lab);
      const need = () => ok.checked || (setMsg('Please accept the Terms first.'), false);
      const g = el('button', { class: 'g', text: 'Continue with Google' });
      g.onclick = async () => {
        if (!need()) return; setMsg('');
        const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } });
        if (error) setMsg(error.message);
      };
      acc.appendChild(g);
      acc.appendChild(el('div', { text: 'or use email', style: 'text-align:center;opacity:.6;margin:10px 0 8px;font-size:12px' }));
      const em = el('input', { type: 'email', id: 'lbEmail', placeholder: 'Email', autocomplete: 'email' });
      const pw = el('input', { type: 'password', id: 'lbPass', placeholder: 'Password (6+ characters)', autocomplete: 'current-password' });
      acc.appendChild(em); acc.appendChild(pw);
      const row = el('div', { class: 'two' });
      const bi = el('button', { text: 'Sign in' }), bu = el('button', { text: 'Create account' });
      bi.onclick = async () => {
        if (busy) return; busy = true; setMsg('…');
        const { error } = await sb.auth.signInWithPassword({ email: em.value.trim(), password: pw.value });
        busy = false; setMsg(error ? error.message : '');
      };
      bu.onclick = async () => {
        if (!need() || busy) return; busy = true; setMsg('…');
        const { data, error } = await sb.auth.signUp({ email: em.value.trim(), password: pw.value });
        busy = false;
        if (error) return setMsg(error.message);
        setMsg(data.session ? '' : 'Check your email to confirm, then sign in.');
      };
      row.appendChild(bi); row.appendChild(bu); acc.appendChild(row);
    }
    acc.appendChild(el('div', { id: 'lbMsg', text: msg }));
  }

  async function pushScore(v, force){
    if (!sb || !user) return;
    v = r1(v); if (v <= 0) return;
    if (!force && v <= cloudBest) return;
    let { error } = await sb.rpc('submit_score', { p_name: niceName(user), p_best: v, p_country: cOf(user) || null });
    if (error) ({ error } = await sb.rpc('submit_score', { p_name: niceName(user), p_best: v }));   // قاعدة بيانات بلا عمود الدولة بعد
    if (!error) cloudBest = Math.max(cloudBest, v);
  }

  const blocked = () => { try { return JSON.parse(LS.get('fb-block') || '[]'); } catch(e){ return []; } };

  function row(r, rank, isMe){
    const cc = String(r.country || '').toUpperCase(), me = isMe || (user && r.user_id === user.id);
    const li = el('li', { class: me ? 'me' : '' }, [
      el('span', { class: 'rk', text: medals[rank - 1] || '#' + rank }),
      el('span', { class: 'fl', text: flag(cc) }),
      el('span', { class: 'nm' }, [el('b', { text: r.name || 'Player', dir: 'auto' }), el('small', { text: cName(cc) })]),
      el('span', { class: 'sc', text: Number(r.best).toFixed(1) + ' meter' })
    ]);
    if (user && !me){
      const b = el('button', { text: '⚑' }); b.title = 'Report and hide';
      b.onclick = async () => { if (!confirm('Report and hide this player?')) return;
        const { error } = await sb.from('reports').insert({ reported: r.user_id, name: r.name });
        if (error) return setMsg(error.message);
        LS.set('fb-block', JSON.stringify([...blocked(), r.user_id])); loadBoard(); };
      li.appendChild(b);
    }
    return li;
  }

  async function loadBoard(){
    list.textContent = ''; mine.textContent = ''; mine.hidden = true; empty.hidden = true;
    if (!sb){ return; }
    const q = cols => sb.from('scores').select(cols).gt('best', 0).order('best', { ascending: false }).limit(50);
    let res = await q('user_id,name,best,country');
    if (res.error) res = await q('user_id,name,best');
    const { data, error } = res;
    if (error){ empty.hidden = false; empty.textContent = 'Could not load the leaderboard.'; return; }
    if (!data.length){ empty.hidden = false; empty.textContent = 'No scores yet. Be the first!'; return; }
    data.map((r, i) => [r, i + 1]).filter(([r]) => !blocked().includes(r.user_id)).forEach(([r, rank]) => list.appendChild(row(r, rank)));
    if (user && cloudBest > 0){   // ترتيبي الحقيقي (حتى لو خارج أول 50)
      let rank = data.findIndex(r => r.user_id === user.id) + 1;
      if (!rank){ const { count } = await sb.from('scores').select('user_id', { count: 'exact', head: true }).gt('best', cloudBest); if (count != null) rank = count + 1; }
      if (rank){ mine.hidden = false; mine.appendChild(row({ user_id: user.id, name: niceName(user), best: cloudBest, country: cOf(user) }, rank, true)); }
    }
  }

  async function syncAfterLogin(){
    if (!sb || !user) return;
    const { data } = await sb.from('scores').select('best').eq('user_id', user.id).maybeSingle();
    cloudBest = data ? +data.best || 0 : 0;
    if (cloudBest > best){ best = cloudBest; renderRecord(); await store.save({ m: best }); }
    else if (best > cloudBest) await pushScore(best);
  }

  if (sb){
    sb.auth.getSession().then(({ data }) => { user = data.session ? data.session.user : null; syncAfterLogin(); });
    sb.auth.onAuthStateChange((ev, session) => {
      user = session ? session.user : null;
      if (ev === 'SIGNED_IN' || ev === 'TOKEN_REFRESHED') setTimeout(async () => { await syncAfterLogin(); if (lb.classList.contains('open')){ renderAcc(); loadBoard(); } }, 0);
      if (ev === 'SIGNED_OUT'){ if (lb.classList.contains('open')) renderAcc(); }
    });
  }

  // رفع الرقم القياسي تلقائياً عند كل حفظ محلي
  const _save = store.save.bind(store);
  store.save = async v => { await _save(v); if (v && v.m > 0) pushScore(v.m); };

  const openLb = () => { renderAcc(); lb.classList.add('open'); loadBoard(); };
  $('lbBtn').addEventListener('click', () => { Snd.click(); openLb(); });
  $('lbX').addEventListener('click', () => { Snd.click(); lb.classList.remove('open'); });
  $('lbRefresh').addEventListener('click', () => { Snd.click(); loadBoard(); });
  for (const ev of ['pointerdown', 'touchstart', 'mousedown']) { lb.addEventListener(ev, e => e.stopPropagation()); $('lbBtn').addEventListener(ev, e => e.stopPropagation()); }
  lb.addEventListener('keydown', e => e.stopPropagation());
}

{ const lv = document.getElementById('lvl'); setInterval(() => { const n = 'LEVEL ' + (curBiome + 1); if (lv.textContent !== n) lv.textContent = n; }, 400); }
