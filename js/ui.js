/* ==========================================================================
   Teale – Oberfläche / User interface
   ========================================================================== */
'use strict';

const UI = (() => {
  const G = Game;
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const L = () => I18N.lang;
  const fmt = n => Math.floor(n).toLocaleString(L() === 'de' ? 'de-DE' : 'en-GB');
  const secs = s => { s = Math.max(0, Math.ceil(s)); return s >= 60 ? Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') : s + 's'; };

  let tab = 'shop';
  const st = {
    selGuest: null, selTin: null, honey: false, lemon: false,
    selInv: null, invFilter: 'all', batch: 'max',
    blend: [], blendFx: null,
    drawerQ: '', drawerFilter: 'all', drawerFx: '',
    bookTab: 'recipes', serving: false, lastServe: null,
  };
  let px = window.innerWidth / 2, py = window.innerHeight / 2;

  /* ---------------- Names ---------------- */
  function pname(k) {
    const [pid, form] = G.split(k);
    return G.productShort(k, L()) + (G.isCamellia(pid) || form !== 'fresh' && form !== 'dried' ? '' : '');
  }
  function flabel(form) {
    if (FORMS[form]) return FORMS[form][L()];
    if (STYLES[form]) return STYLES[form][L()];
    return form;
  }
  function formChip(k) {
    const [pid, form] = G.split(k);
    if (G.isCamellia(pid) && STYLES[form]) return '';
    return `<span class="form f-${form}">${flabel(form)}</span>`;
  }
  const icon = (k, size) => { const [pid, form] = G.split(k); return Icons.plant(pid, form, size); };
  function fxChips(fx, max, withVal) {
    return Object.keys(fx).sort((a, b) => fx[b] - fx[a]).slice(0, max || 6).map(e =>
      `<span class="fx" style="--c:${EFFECTS[e].c}" title="${EFFECTS[e][L()]}">${EFFECTS[e].i}${withVal ? ' ' + EFFECTS[e][L()] : ''}</span>`).join('');
  }
  function tasteChips(ts) { return ts.map(t => `<span class="taste">${TASTES[t].i} ${TASTES[t][L()]}</span>`).join(''); }
  function stars(q) { const n = Math.round(q * 5); return '<span class="stars" title="' + Math.round(q * 100) + ' %">' + '★'.repeat(n) + '☆'.repeat(5 - n) + '</span>'; }
  function hearts(n) { return '<span class="hearts">' + '❤️'.repeat(n) + '🤍'.repeat(3 - n) + '</span>'; }

  /* ---------------- Toasts & floaters ---------------- */
  function toast(html, cls) {
    const el = document.createElement('div');
    el.className = 'toast ' + (cls || '');
    el.innerHTML = html;
    const box = $('#toasts');
    box.appendChild(el);
    while (box.children.length > 4) box.firstChild.remove();
    setTimeout(() => el.classList.add('out'), 3200);
    setTimeout(() => el.remove(), 3800);
  }
  function floater(text, x, y) {
    const el = document.createElement('div');
    el.className = 'floater'; el.textContent = text;
    el.style.left = (x || px) + 'px'; el.style.top = (y || py) + 'px';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1300);
  }

  /* ---------------- Modal ---------------- */
  function modal(html, cls) {
    const m = $('#modal');
    m.innerHTML = `<div class="backdrop" data-act="modal-close"></div><div class="dialog ${cls || ''}"><button class="x" data-act="modal-close" aria-label="close">✕</button>${html}</div>`;
    m.classList.add('open');
  }
  function closeModal() { const m = $('#modal'); m.classList.remove('open'); m.innerHTML = ''; }

  /* ================= Top bar ================= */
  function renderTop() {
    const S = G.S, need = G.xpNeed(S.level), p = Sound.prefs;
    $('#topbar').innerHTML = `
      <div class="brand" data-act="help"><span class="logo">🫖</span><b>Teale</b></div>
      <div class="stats">
        <span class="chip coin" title="${T('coins')}">🪙 <b id="coins">${fmt(S.coins)}</b></span>
        <span class="chip lvl" title="${T('reputation')}"><b>${T('lvl')} ${S.level}</b>
          <span class="xp"><i id="xpbar" style="width:${Math.min(100, S.xp / need * 100)}%"></i></span>
          <em>${esc(G.title(L()))}</em></span>
        <span class="chip" title="${T('logs')}">🪵 <b>${S.logs}</b></span>
      </div>
      <div class="tools">
        <button class="tool" data-act="lang" title="Sprache / Language">${L() === 'de' ? '🇩🇪 DE' : '🇬🇧 EN'}</button>
        <button class="tool ${p.music ? 'on' : ''}" data-act="music" title="${T('music')}">🎵</button>
        <button class="tool ${p.amb ? 'on' : ''}" data-act="amb" title="${T('ambience')}">🌧️</button>
        <button class="tool ${p.sfx ? 'on' : ''}" data-act="sfx" title="${T('sounds')}">🔔</button>
        <button class="tool" data-act="help" title="${T('help')}">❔</button>
      </div>`;
  }

  /* ================= Scene ================= */
  let sceneSig = '';
  function renderScene() {
    const S = G.S;
    // Nur neu zeichnen, wenn sich etwas Sichtbares ändert – sonst starten Animationen neu
    const sig = [L(), st.selGuest, S.guests.map(g => g.id).join(','), S.board.join(','), S.tins.length, Object.keys(S.decor).join(','), S.fire > 0].join('|');
    if (sig === sceneSig) return;
    sceneSig = sig;
    const fire = S.fire / 100;
    const jars = S.board.slice(0, 12).map(pid => `<span class="jar" title="${esc(PLANTS[pid].name[L()])}">${Icons.plant(pid, 'dried', 22)}</span>`).join('');
    const guests = S.guests.map(g => {
      const a = AILMENTS.find(x => x.id === g.ail);
      return `<button class="sguest ${st.selGuest === g.id ? 'sel' : ''}" data-act="guest-go" data-a="${g.id}" title="${esc(g.name)}: ${esc(a[L()][g.qi])}">
        <span class="av">${g.av}</span><span class="pat" data-gpat="${g.id}" style="--p:${g.pat / g.patMax}"></span></button>`;
    }).join('');
    const d = id => G.hasDecor(id);
    $('#scene').innerHTML = `
      <div class="wall">
        <div class="lampglow"></div>
        <div class="window"><div class="rain"></div><div class="glass"></div>${d('lantern') ? '<span class="lantern">🏮</span>' : ''}</div>
        <div class="garland">${S.board.slice(-7).map(pid => `<span class="bundle">${Icons.plant(pid, 'dried', 24)}</span>`).join('')}</div>
        <div class="shelfwrap"><div class="shelf">${jars}</div><div class="shelf low">${S.tins.slice(0, 8).map(t => `<span class="mini-tin">${Icons.tin(tinColors(t), 18)}</span>`).join('')}</div></div>
        <div class="stove" style="--fire:${fire}" data-act="tab" data-a="workshop" title="${T('stove')}">
          <div class="pipe"></div>
          <div class="body"><div class="door"><div class="flames"><i></i><i></i><i></i><i></i></div><div class="embers"></div></div></div>
          <div class="kettle">${S.fire > 0 ? '<span class="steam"></span>' : ''}🫖</div>
        </div>
        ${d('plants') ? '<span class="deco plant1">🪴</span>' : ''}
        ${d('gramophone') ? '<span class="deco gramo">📻</span>' : ''}
        ${d('books') ? '<span class="deco books">📚</span>' : ''}
      </div>
      <div class="counter">
        <div class="queue">${guests || `<span class="quiet">${T('quietShop')}</span>`}</div>
        ${d('cat') ? '<span class="deco cat" title="Minze">🐈</span>' : ''}
        ${d('armchair') ? '<span class="deco chair">🛋️</span>' : ''}
        ${d('quilt') ? '<span class="deco quilt">🧶</span>' : ''}
      </div>`;
  }
  function tinColors(t) {
    return t.comps.map(c => { const [pid, form] = G.split(c.k); return (STYLES[form] && STYLES[form].col) || PLANTS[pid].color; });
  }

  /* ================= Goal note ================= */
  const GOAL_TAB = { harvest: 'garden', rack: 'workshop', blend: 'blend', serve: 'shop', oven: 'workshop', mortar: 'workshop', seed: 'board', recipe: 'blend' };
  function renderGoal() {
    const S = G.S, g = G.GOALS[S.goal];
    const el = $('#goal');
    if (!g) { el.innerHTML = ''; el.hidden = true; return; }
    el.hidden = false;
    el.innerHTML = `<span class="pin">📌</span><span><b>${T('goal')} ${S.goal + 1}/${G.GOALS.length}:</b> ${T('goal.' + g)}</span>
      <button class="btn tiny" data-act="tab" data-a="${GOAL_TAB[g]}">${T('goTo')} →</button>`;
  }

  /* ================= Tabs ================= */
  const TABS = [
    ['shop', '🫖'], ['garden', '🌱'], ['workshop', '🔥'], ['blend', '🥣'], ['board', '🗄️'], ['book', '📖'], ['upgrades', '🛠️'],
  ];
  function renderTabs() {
    const S = G.S;
    const ready = S.plots.filter(p => p && p.left <= 0).length;
    const badge = { shop: S.guests.length, garden: ready };
    $('#tabs').innerHTML = TABS.map(([id, i]) =>
      `<button class="tab ${tab === id ? 'on' : ''}" data-act="tab" data-a="${id}"><span>${i}</span><em>${T('tab.' + id)}</em>${badge[id] ? `<b class="badge">${badge[id]}</b>` : ''}</button>`).join('');
  }

  /* ================= SHOP ================= */
  function guestCard(g) {
    const a = AILMENTS.find(x => x.id === g.ail);
    const w = g.wish ? WISHES.find(x => x.id === g.wish) : null;
    const needs = Object.keys(a.need);
    return `<div class="card guest ${st.selGuest === g.id ? 'sel' : ''}" data-act="guest-sel" data-a="${g.id}">
      <div class="gav">${g.av}</div>
      <div class="gbody">
        <div class="gname">${esc(g.name)} <span class="ail">· ${T('ail.' + a.id)}</span></div>
        <div class="quote">„${esc(a[L()][g.qi])}“${w ? ` <em>${esc(w[L()])}</em>` : ''}</div>
        <div class="needs">${needs.length ? needs.map(e => `<span class="fx" style="--c:${EFFECTS[e].c}">${EFFECTS[e].i} ${EFFECTS[e][L()]}</span>`).join('') : `<span class="fx free">✨ ${T('anyTasty')}</span>`}
          ${a.noCaff ? `<span class="fx nocaff">🚫☕ ${T('noCaffeine')}</span>` : ''}</div>
        <div class="patbar"><i data-gbar="${g.id}" style="width:${g.pat / g.patMax * 100}%"></i></div>
      </div></div>`;
  }
  function tinCard(t, g) {
    let match = '';
    if (g) {
      const r = G.evalServe(t, g, { honey: st.honey && G.S.honey > 0, lemon: st.lemon && G.S.lemon > 0 });
      match = `<div class="match" title="${Math.round(r.score * 100)} %"><i style="width:${r.score * 100}%;--h:${r.score * 110}"></i></div>
        <div class="mhint">${hearts(r.hearts)}${r.wishOk ? ' <span title="' + T('wishOk') + '">💝</span>' : ''}${r.caffClash ? ' <span title="' + T('caffClash') + '">☕⚠️</span>' : ''}</div>`;
    }
    return `<div class="card tin ${st.selTin === t.id ? 'sel' : ''}" data-act="tin-sel" data-a="${t.id}">
      <div class="tinimg">${Icons.tin(tinColors(t), 44)}<b class="por">×${t.portions}</b></div>
      <div class="tbody">
        <div class="tname">${t.recipe ? '📜 ' : ''}${esc(G.tinName(t, L()))}</div>
        <div class="fxrow">${fxChips(t.fx, 5)}</div>
        <div class="trow">${tasteChips(t.tastes.slice(0, 3))}${t.caff ? '<span class="taste caff">☕</span>' : ''}<span class="taste">🌡️ ${t.temp} °C</span></div>
        ${match}
      </div>
      <button class="x small" data-act="tin-discard" data-a="${t.id}" title="${T('discard')}">🗑️</button>
    </div>`;
  }
  function renderShop() {
    const S = G.S;
    if (st.selGuest && !S.guests.find(g => g.id === st.selGuest)) st.selGuest = null;
    if (st.selTin && !S.tins.find(t => t.id === st.selTin)) st.selTin = null;
    if (!st.selGuest && S.guests.length) st.selGuest = S.guests[0].id;
    const g = S.guests.find(x => x.id === st.selGuest);
    const tin = S.tins.find(t => t.id === st.selTin);
    let serveBox = '';
    if (st.lastServe) {
      const { g: lg, r } = st.lastServe;
      serveBox = `<div class="result">
        <div class="rav">${lg.av}</div>
        <div><div class="rq">„${esc(reaction(r))}“</div>
        <div>${hearts(r.hearts)} <b class="gold">+${r.pay + r.tip} 🪙</b>${r.tip ? ` <small>(${T('tip')} ${r.tip})</small>` : ''}</div></div></div>`;
    }
    const canServe = g && tin && !st.serving;
    return `<div class="cols shop">
      <section class="panel">
        <h2>🛎️ ${T('guests')} <small>${S.guests.length}/${G.upg('queue')}</small></h2>
        ${S.guests.length ? S.guests.map(guestCard).join('') : `<div class="empty">🌧️ ${T('noGuests')}</div>`}
        ${G.upg('apprentice') ? `<div class="note">🧑‍🎓 ${T('apprenticeWorks')}</div>` : ''}
      </section>
      <section class="panel">
        <h2>🥫 ${T('tins')} <small>${S.tins.length}/${G.upg('tins')}</small></h2>
        <div class="tins">${S.tins.length ? S.tins.map(t => tinCard(t, g)).join('') : `<div class="empty">${T('noTins')} <button class="btn" data-act="tab" data-a="blend">🥣 ${T('tab.blend')}</button></div>`}</div>
        <div class="serve">
          <div class="extras">
            <label class="tog ${st.honey ? 'on' : ''}" data-act="honey">🍯 ${T('honey')} <small>×${S.honey}</small></label>
            <label class="tog ${st.lemon ? 'on' : ''}" data-act="lemon">🍋 ${T('lemon')} <small>×${S.lemon}</small></label>
          </div>
          <button class="btn big ${canServe ? '' : 'dis'}" data-act="serve" ${canServe ? '' : 'disabled'}>
            ${st.serving ? '<span class="pouring">🫖</span> ' + T('brewing') : '🫖 ' + T('serve')}</button>
          ${tin ? `<div class="brewinfo">${T('brewInfo', tin.temp)}</div>` : ''}
        </div>
        ${serveBox}
      </section>
    </div>`;
  }
  function reaction(r) {
    if (r.caffClash) return T('react.caff');
    const base = T('react.' + r.hearts);
    return r.wishOk ? base + ' ' + T('react.wish') : base;
  }

  /* ================= GARDEN ================= */
  function renderGarden() {
    const S = G.S;
    const plots = S.plots.map((pl, i) => {
      if (!pl) return `<div class="card plot empty" data-act="plot-pick" data-a="${i}"><div class="soil"></div><span>＋ ${T('plantSomething')}</span></div>`;
      const p = PLANTS[pl.pid], ready = pl.left <= 0;
      const stage = ready ? 1 : 1 - pl.left / pl.dur;
      return `<div class="card plot ${ready ? 'ready' : ''}" ${ready ? `data-act="plot-harvest" data-a="${i}"` : ''}>
        <div class="soil"><div class="sprout" style="--g:${stage}">${Icons.plant(pl.pid, 'fresh', 46)}</div></div>
        <div class="pname">${esc(p.name[L()])}</div>
        <div class="latin">${esc(p.lat)}</div>
        ${ready ? `<div class="ripe">✨ ${T('harvest')} (+${G.upg('compost')})</div>`
          : `<div class="bar"><i data-plot="${i}" style="width:${stage * 100}%"></i></div><div class="time" data-plott="${i}">${secs(pl.left)}</div>`}
        <div class="plotbtns"><button class="btn tiny ghost" data-act="plot-pick" data-a="${i}">🔄</button><button class="btn tiny ghost" data-act="plot-clear" data-a="${i}">✕</button></div>
      </div>`;
    }).join('');
    const market = S.board.map(pid => {
      const p = PLANTS[pid], price = G.freshPrice(pid);
      return `<div class="mrow">${Icons.plant(pid, 'fresh', 30)}<div class="mname">${esc(p.name[L()])}${p.exotic ? ` <span class="tag">✈️ ${T('import')}</span>` : ''}<small>${T('have')}: ${(S.inv[G.key(pid, 'fresh')] || { n: 0 }).n}</small></div>
        <button class="btn tiny" data-act="buy-fresh" data-a="${pid}" data-b="1" ${S.coins < price ? 'disabled' : ''}>1 · ${price}🪙</button>
        <button class="btn tiny" data-act="buy-fresh" data-a="${pid}" data-b="5" ${S.coins < price * 5 ? 'disabled' : ''}>5 · ${price * 5}🪙</button></div>`;
    }).join('');
    return `<div class="cols garden">
      <section class="panel wide">
        <h2>🌱 ${T('garden')} <small>${S.plots.length} ${T('beds')}${G.upg('greenhouse') ? ' · 🏡 ' + T('greenhouse') : ''}${G.upg('gardener') ? ' · 👩‍🌾' : ''}</small></h2>
        <p class="hint">${T('gardenHint')}</p>
        <div class="plots">${plots}</div>
      </section>
      <section class="panel">
        <h2>🧺 ${T('market')}</h2>
        <p class="hint">${T('marketHint')}</p>
        <div class="market">${market}</div>
      </section>
    </div>`;
  }
  function plotPicker(i) {
    const S = G.S;
    const list = S.board.map(pid => {
      const p = PLANTS[pid], ok = G.canGrow(pid);
      return `<button class="pick ${ok ? '' : 'dis'}" ${ok ? `data-act="plot-plant" data-a="${i}" data-b="${pid}"` : 'disabled'}>
        ${Icons.plant(pid, 'fresh', 36)}<span><b>${esc(p.name[L()])}</b><small>${ok ? '⏱️ ' + secs(G.growTime(pid)) : '🏡 ' + T('needsGreenhouse')}</small></span></button>`;
    }).join('');
    modal(`<h2>🌱 ${T('choosePlant')}</h2><p class="hint">${T('pickHint')}</p><div class="picks">${list}</div>`);
  }

  /* ================= WORKSHOP ================= */
  const ST_INFO = {
    rack: { i: '🧺' }, oven: { i: '🔥' }, mortar: { i: '🪨' }, jars: { i: '⚗️' }, workshop: { i: '🍃' },
  };
  function invList() {
    const S = G.S;
    const keys = Object.keys(S.inv).filter(k => {
      const form = G.split(k)[1];
      if (st.invFilter === 'fresh') return form === 'fresh';
      if (st.invFilter === 'dried') return form === 'dried';
      if (st.invFilter === 'done') return form !== 'fresh' && form !== 'dried';
      return true;
    }).sort((a, b) => pname(a).localeCompare(pname(b)));
    return keys;
  }
  function actionLabel(a) {
    if (a.st === 'oven') return OVEN_MODES[a.mode][L()];
    if (a.st === 'workshop') return STYLES[a.to][L()];
    return T('st.' + a.st);
  }
  function renderActions() {
    const S = G.S, k = st.selInv;
    if (!k || !S.inv[k]) return `<div class="empty small">👈 ${T('pickInv')}</div>`;
    const [pid, form] = G.split(k);
    const it = S.inv[k];
    const acts = G.actionsFor(k);
    const maxN = Math.min(it.n, G.upg('batch'));
    const n = st.batch === 'max' ? maxN : Math.min(1, maxN);
    const rows = acts.map((a, idx) => {
      const slots = G.stationSlots(a.st);
      const locked = slots <= 0;
      const busy = !locked && G.freeSlot(a.st) < 0;
      const needAlc = a.st === 'jars' && S.alcohol < 1;
      const needFire = a.st === 'oven' && S.fire <= 0;
      const dur = G.jobDuration(a.st, k, n, a.mode, a.to);
      const res = G.key(pid, a.to);
      let why = '';
      if (locked) why = T('locked');
      else if (busy) why = T('busy');
      else if (needAlc) why = T('needAlcohol');
      else if (needFire) why = T('needFire');
      const qcls = a.q >= 0.95 ? 'good' : a.q >= 0.75 ? 'ok' : 'bad';
      return `<div class="act">
        <span class="sti">${ST_INFO[a.st].i}</span>
        <div class="ainfo"><b>${actionLabel(a)}</b>
          <small>→ ${icon(res, 18)} ${esc(G.productShort(res, L()))} ${formChip(res)} · <span class="q ${qcls}">${Math.round(a.q * 100)} %</span> · ⏱️ ${secs(dur)}</small></div>
        ${why ? `<span class="why">${why}</span>` : `<button class="btn tiny" data-act="act-start" data-a="${idx}">${T('start')} ×${n}</button>`}
      </div>`;
    }).join('');
    const p = PLANTS[pid];
    return `<div class="selhead">${icon(k, 48)}<div><b>${esc(pname(k))}</b> ${formChip(k)}<div class="latin">${esc(p.lat)}</div>
        <div>×${it.n} ${stars(it.q)} ${form === 'fresh' ? `<small class="wilt">🥀 ${T('wilts')}</small>` : ''}</div></div>
        <div class="batch"><button class="btn tiny ${st.batch === 'one' ? 'on' : 'ghost'}" data-act="batch" data-a="one">×1</button><button class="btn tiny ${st.batch === 'max' ? 'on' : 'ghost'}" data-act="batch" data-a="max">×${maxN}</button></div></div>
      ${rows || `<div class="empty small">✅ ${T('readyToBlend')}</div>`}
      <div class="tip">💡 ${procTip(pid, form)}</div>`;
  }
  function procTip(pid, form) {
    const p = PLANTS[pid], g = PARTS[p.part].g;
    if (form === 'fresh') {
      if (G.isCamellia(pid)) return T('tip.camellia');
      if (p.ferm) return T('tip.ferm');
      return T('tip.fresh.' + g);
    }
    if (form === 'dried') return p.roast ? T('tip.roast') : T('tip.dried.' + g);
    if (form === 'cut') return T('tip.cut');
    if (form === 'green' && G.isCamellia(pid)) return T('tip.matcha');
    if (form === 'black' && G.isCamellia(pid)) return T('tip.smoke');
    return T('tip.done');
  }
  function jobRow(stn, i) {
    const j = G.S.jobs[stn][i];
    if (!j) return `<div class="slot free">${T('free')}</div>`;
    const pct = (1 - j.left / j.dur) * 100;
    let stage = '';
    if (stn === 'workshop') {
      const sty = STYLES[G.split(j.to)[1]];
      const si = Math.min(sty.stages.length - 1, Math.floor(pct / 100 * sty.stages.length));
      stage = `<small class="stage" data-stage="workshop:${i}">${STAGES[sty.stages[si]][L()]}</small>`;
    }
    const paused = stn === 'oven' && G.S.fire <= 0;
    return `<div class="slot job ${stn} ${paused ? 'paused' : ''}" data-act="nudge" data-a="${stn}" data-b="${i}" title="${T('nudge')}">
      <div class="jicons">${icon(j.from, 28)}<span>→</span>${icon(j.to, 28)}</div>
      <div class="jinfo"><b>${esc(G.productShort(j.to, L()))}</b> ×${j.n} ${stage}
        <div class="bar"><i data-job="${stn}:${i}" style="width:${pct}%"></i></div></div>
      <span class="time" data-jobt="${stn}:${i}">${paused ? '❄️' : secs(j.left)}</span></div>`;
  }
  function station(stn, extra) {
    const n = G.stationSlots(stn);
    let slots = '';
    for (let i = 0; i < n; i++) slots += jobRow(stn, i);
    const u = UPGRADES.find(x => x.id === stn);
    if (n <= 0) slots = `<div class="slot locked">🔒 ${T('unlockAt', u.lvl)} – ${T('tab.upgrades')}</div>`;
    return `<div class="card station st-${stn}"><h3>${ST_INFO[stn].i} ${T('st.' + stn)} <small>${n > 0 ? n + ' ' + T('slots') : ''}</small></h3>
      <p class="hint">${T('stHint.' + stn)}</p>${extra || ''}${slots}</div>`;
  }
  function renderWorkshop() {
    const S = G.S;
    const keys = invList();
    const filters = ['all', 'fresh', 'dried', 'done'].map(f => `<button class="chipbtn ${st.invFilter === f ? 'on' : ''}" data-act="inv-filter" data-a="${f}">${T('inv.' + f)}</button>`).join('');
    const inv = keys.map(k => {
      const it = S.inv[k];
      return `<div class="irow ${st.selInv === k ? 'sel' : ''} ${G.actionsFor(k).length ? '' : 'final'}" data-act="inv-sel" data-a="${k}">
        ${icon(k, 30)}<div class="iname"><b>${esc(pname(k))}</b> ${formChip(k)}</div><span class="cnt">×${it.n}</span>${stars(it.q)}</div>`;
    }).join('');
    const fire = Math.round(S.fire);
    const ovenExtra = `<div class="fire">
        <div class="firebar"><i id="firebar" style="width:${fire}%"></i><span id="firetxt">${fire > 0 ? '🔥 ' + fire + ' %' : T('fireOut')}</span></div>
        <div class="firebtns">
          <button class="btn tiny" data-act="fire-log" ${S.logs < 1 || S.fire >= 95 ? 'disabled' : ''}>🪵 ${T('addLog')} (${S.logs})</button>
          <button class="btn tiny ghost" data-act="chop">🪓 ${T('chop')} <span class="chopdots">${'●'.repeat(S.chop)}${'○'.repeat(5 - S.chop)}</span></button>
          <button class="btn tiny ghost" data-act="supply" data-a="log" data-b="5" ${S.coins < LOG_PRICE * 5 ? 'disabled' : ''}>+5🪵 ${LOG_PRICE * 5}🪙</button>
        </div></div>`;
    const jarExtra = G.stationSlots('jars') > 0 ? `<div class="supplyline">🍶 ${T('alcohol')}: <b>${S.alcohol}</b>
        <button class="btn tiny ghost" data-act="supply" data-a="alcohol" data-b="1" ${S.coins < ALCOHOL_PRICE ? 'disabled' : ''}>+1 · ${ALCOHOL_PRICE}🪙</button></div>` : '';
    return `<div class="cols workshop">
      <section class="panel inv">
        <h2>🫙 ${T('stock')}</h2>
        <div class="filters">${filters}</div>
        <div class="invlist">${inv || `<div class="empty small">${T('emptyStock')}</div>`}</div>
      </section>
      <section class="panel acts">
        <h2>🧤 ${T('process')}</h2>
        ${renderActions()}
      </section>
      <section class="panel stations">
        ${station('rack')}
        ${station('oven', ovenExtra)}
        ${station('mortar')}
        ${station('jars', jarExtra)}
        ${station('workshop')}
      </section>
    </div>`;
  }

  /* ================= BLEND ================= */
  function renderBlend() {
    const S = G.S;
    const max = G.upg('blend');
    st.blend = st.blend.filter(c => S.inv[c.k]);
    const keys = Object.keys(S.inv).filter(k => {
      const [pid] = G.split(k);
      if (!S.board.includes(pid)) return false;
      if (st.blendFx) return (G.productFx(...G.split(k))[st.blendFx] || 0) > 0;
      return true;
    }).sort((a, b) => pname(a).localeCompare(pname(b)));
    const fxFilter = `<select class="selbox" data-chg="blendfx"><option value="">${T('allEffects')}</option>${Object.keys(EFFECTS).map(e => `<option value="${e}" ${st.blendFx === e ? 'selected' : ''}>${EFFECTS[e].i} ${EFFECTS[e][L()]}</option>`).join('')}</select>`;
    const ing = keys.map(k => {
      const it = S.inv[k], [pid, form] = G.split(k);
      const inB = st.blend.find(c => c.k === k);
      return `<div class="ing ${inB ? 'in' : ''}" data-act="blend-add" data-a="${k}" title="${esc(pname(k))}">
        ${icon(k, 38)}<b>${esc(pname(k))}</b>${formChip(k)}<div class="fxrow">${fxChips(G.productFx(pid, form), 3)}</div><span class="cnt">×${it.n}</span></div>`;
    }).join('');
    const slots = [];
    for (let i = 0; i < max; i++) {
      const c = st.blend[i];
      if (!c) { slots.push(`<div class="bslot empty">${T('ingredient')} ${i + 1}</div>`); continue; }
      const have = S.inv[c.k] ? S.inv[c.k].n : 0;
      slots.push(`<div class="bslot">${icon(c.k, 40)}<div><b>${esc(pname(c.k))}</b> ${formChip(c.k)}<small>${T('have')} ${have}</small></div>
        <div class="parts"><button class="btn tiny ghost" data-act="blend-dec" data-a="${i}">−</button><b>${c.parts}</b><button class="btn tiny ghost" data-act="blend-inc" data-a="${i}" ${c.parts >= 3 || c.parts >= have ? 'disabled' : ''}>＋</button></div>
        <button class="x small" data-act="blend-rm" data-a="${i}">✕</button></div>`);
    }
    const a = st.blend.length ? G.analyzeBlend(st.blend) : null;
    let preview = `<div class="empty small">🥄 ${T('blendEmpty')}</div>`;
    if (a) {
      const fxs = Object.keys(a.fx).sort((x, y) => a.fx[y] - a.fx[x]);
      const known = a.recipe && S.recipes[a.recipe.id];
      preview = `
        ${a.recipe ? `<div class="recipehit ${known ? 'known' : 'new'}">${known ? '📜 ' + esc(a.recipe[L()]) : '✨ ' + T('unknownBlend')}</div>` : ''}
        <div class="fxbars">${fxs.map(e => `<div class="fxbar"><span>${EFFECTS[e].i} ${EFFECTS[e][L()]}</span><div class="bar"><i style="width:${Math.min(100, a.fx[e] / 3 * 100)}%;background:${EFFECTS[e].c}"></i></div><b>${a.fx[e].toFixed(1)}</b></div>`).join('')}</div>
        <div class="trow">${tasteChips(a.tastes)}${a.caff ? '<span class="taste caff">☕ ' + T('caffeine') + '</span>' : '<span class="taste">🌙 ' + T('caffeineFree') + '</span>'}<span class="taste">🌡️ ${a.temp} °C</span></div>
        <div class="meta">${stars(a.q)} · ${T('portions', a.portions)}</div>`;
    }
    const full = S.tins.length >= G.upg('tins');
    return `<div class="cols blend">
      <section class="panel">
        <h2>🫙 ${T('ingredients')} ${fxFilter}</h2>
        <p class="hint">${T('blendHint')}</p>
        <div class="ings">${ing || `<div class="empty small">${T('noIngredients')}</div>`}</div>
      </section>
      <section class="panel bowl">
        <h2>🥣 ${T('mixTable')} <small>${st.blend.length}/${max}</small></h2>
        <div class="bslots">${slots.join('')}</div>
        <div class="preview">${preview}</div>
        <div class="bbtns">
          <button class="btn big ${a && !full ? '' : 'dis'}" data-act="blend-make" ${a && !full ? '' : 'disabled'}>🥫 ${T('fillTin')}</button>
          <button class="btn ghost" data-act="blend-clear">${T('clear')}</button>
        </div>
        ${full ? `<div class="note warn">${T('shelfFull')}</div>` : ''}
        <div class="note">📖 ${T('recipesFound', Object.keys(S.recipes).length, RECIPES.length)}</div>
      </section>
    </div>`;
  }

  /* ================= BOARD & DRAWER ================= */
  function renderBoard() {
    const S = G.S, cap = G.upg('board');
    const cells = [];
    for (let i = 0; i < 25; i++) {
      const pid = S.board[i];
      if (i >= cap) { cells.push(`<div class="bcell locked">🔒</div>`); continue; }
      if (!pid) { cells.push(`<div class="bcell free">${T('freeSlot')}</div>`); continue; }
      const p = PLANTS[pid];
      cells.push(`<div class="bcell" data-act="plant-info" data-a="${pid}">${jarSvg(pid)}<b>${esc(p.name[L()])}</b><button class="x small" data-act="board-rm" data-a="${pid}" title="${T('toDrawer')}">↩</button></div>`);
    }
    return `<div class="boardwrap">
      <section class="panel">
        <h2>🫙 ${T('board')} <small>${S.board.length}/${cap} · max 25</small></h2>
        <p class="hint">${T('boardHint')}</p>
        <div class="board">${cells.join('')}</div>
      </section>
      <section class="panel drawer">
        <h2>🗄️ ${T('drawer')} <small>${Object.keys(S.unlocked).length}/${PLANT_LIST.length} ${T('discovered')}</small></h2>
        <div class="dfilters">
          <input class="search" type="search" id="dq" placeholder="🔍 ${T('searchPh')}" value="${esc(st.drawerQ)}">
          ${['all', 'owned', 'new', 'board'].map(f => `<button class="chipbtn ${st.drawerFilter === f ? 'on' : ''}" data-act="drawer-filter" data-a="${f}">${T('df.' + f)}</button>`).join('')}
          <select class="selbox" data-chg="drawerfx"><option value="">${T('allEffects')}</option>${Object.keys(EFFECTS).map(e => `<option value="${e}" ${st.drawerFx === e ? 'selected' : ''}>${EFFECTS[e].i} ${EFFECTS[e][L()]}</option>`).join('')}</select>
        </div>
        <div class="dlist" id="dlist">${drawerList()}</div>
      </section></div>`;
  }
  function jarSvg(pid) {
    return `<span class="ajar"><svg viewBox="0 0 64 72" width="54" height="60" aria-hidden="true">
      <rect x="14" y="4" width="36" height="9" rx="3" fill="#8a5a3a"/><path d="M12 14 L52 14 C56 14 58 18 58 22 L58 62 C58 67 54 70 50 70 L14 70 C10 70 6 67 6 62 L6 22 C6 18 8 14 12 14Z" fill="#eef4f0" opacity=".55" stroke="#7a6a5a" stroke-width="2"/>
      <rect x="14" y="34" width="36" height="16" rx="2" fill="#f6ecd6" stroke="#b09070" stroke-width="1"/></svg><span class="jin">${Icons.plant(pid, 'dried', 30)}</span></span>`;
  }
  function drawerList() {
    const S = G.S, q = st.drawerQ.trim().toLowerCase();
    const list = PLANT_LIST.filter(p => {
      if (st.drawerFilter === 'owned' && !S.unlocked[p.id]) return false;
      if (st.drawerFilter === 'new' && S.unlocked[p.id]) return false;
      if (st.drawerFilter === 'board' && !S.board.includes(p.id)) return false;
      if (st.drawerFx && !p.fx[st.drawerFx] && !(p.ferm && p.ferm.some(s => STYLES[s].fx && STYLES[s].fx[st.drawerFx]))) return false;
      if (q && !(p.name.de + ' ' + p.name.en + ' ' + p.lat + ' ' + p.fam).toLowerCase().includes(q)) return false;
      return true;
    });
    if (!list.length) return `<div class="empty small">${T('nothingFound')}</div>`;
    return list.map(p => {
      const own = S.unlocked[p.id], onB = S.board.includes(p.id);
      let status;
      if (onB) status = `<span class="tag on">🫙 ${T('onBoard')}</span>`;
      else if (own) status = `<button class="btn tiny" data-act="board-add" data-a="${p.id}">＋ ${T('toBoard')}</button>`;
      else if (!G.canSeed(p.id)) status = `<span class="tag lock">🔒 ${T('lvl')} ${TIER_LEVEL[p.tier]}</span>`;
      else status = `<button class="btn tiny" data-act="seed-buy" data-a="${p.id}" ${S.coins < G.seedPrice(p.id) ? 'disabled' : ''}>🌰 ${G.seedPrice(p.id)}🪙</button>`;
      return `<div class="drow ${own ? '' : 'unowned'}" data-act="plant-info" data-a="${p.id}">
        ${Icons.plant(p.id, 'fresh', 36)}
        <div class="dname"><b>${esc(p.name[L()])}</b> <span class="other">${esc(p.name[L() === 'de' ? 'en' : 'de'])}</span><div class="latin">${esc(p.lat)} · ${esc(p.fam)}</div></div>
        <div class="dfx">${fxChips(p.fx, 4)}</div>
        <span class="tier">${'✦'.repeat(p.tier)}</span>
        <div class="dstat">${status}</div></div>`;
    }).join('');
  }
  function plantInfo(pid) {
    const S = G.S, p = PLANTS[pid], l = L();
    const own = S.unlocked[pid], onB = S.board.includes(pid);
    const fxs = Object.keys(p.fx).sort((a, b) => p.fx[b] - p.fx[a]);
    const recs = RECIPES.filter(r => r.c.some(c => c.split(':')[0] === pid || (c.startsWith('tea:') && G.isCamellia(pid))));
    const proc = [];
    const g = PARTS[p.part].g;
    if (G.isCamellia(pid)) proc.push(T('pi.camellia'));
    else proc.push(T('pi.' + g));
    if (p.roast) proc.push(T('pi.roast'));
    if (p.ferm && !G.isCamellia(pid)) proc.push(T('pi.ferm'));
    if (p.temp < 30) proc.push(T('pi.cold'));
    else proc.push(T('pi.temp', p.temp));
    let action = '';
    if (onB) action = `<button class="btn" data-act="board-rm" data-a="${pid}">↩ ${T('toDrawer')}</button>`;
    else if (own) action = `<button class="btn" data-act="board-add" data-a="${pid}">🫙 ${T('toBoard')}</button>`;
    else if (G.canSeed(pid)) action = `<button class="btn" data-act="seed-buy" data-a="${pid}" ${S.coins < G.seedPrice(pid) ? 'disabled' : ''}>🌰 ${T('buySeed')} · ${G.seedPrice(pid)} 🪙</button>`;
    else action = `<span class="tag lock">🔒 ${T('unlockAt', TIER_LEVEL[p.tier])}</span>`;
    const forms = ['fresh', 'dried'].concat(p.roast ? ['roasted'] : []).concat(p.ferm || []);
    modal(`<div class="pinfo">
      <div class="pihead">
        <div class="pibig">${Icons.plant(pid, 'fresh', 96)}</div>
        <div><h2>${esc(p.name[l])}</h2><div class="latin big">${esc(p.lat)}</div>
          <div class="meta">${esc(p.name[l === 'de' ? 'en' : 'de'])} · ${T('family')}: <i>${esc(p.fam)}</i> · ${T('part')}: ${PARTS[p.part][l]} · ${'✦'.repeat(p.tier)}${p.exotic ? ' · ✈️ ' + T('exotic') : ''}${p.caff ? ' · ☕ ' + T('caffeine') : ''}</div>
          <div class="forms">${forms.map(f => Icons.plant(pid, f, 34)).join('')}</div></div>
      </div>
      <p class="desc">${esc(p.desc[l])}</p>
      ${p.warn ? `<div class="note warn">⚠️ ${esc(p.warn[l])}</div>` : ''}
      <div class="pigrid">
        <div><h3>${T('effects')}</h3>${fxs.map(e => `<div class="fxbar"><span>${EFFECTS[e].i} ${EFFECTS[e][l]}</span><div class="bar"><i style="width:${p.fx[e] / 3 * 100}%;background:${EFFECTS[e].c}"></i></div></div>`).join('')}
          ${p.ferm && G.isCamellia(pid) ? `<small class="hint">${T('pi.styles')}</small>` : ''}</div>
        <div><h3>${T('taste')}</h3><div class="trow">${tasteChips(p.taste)}</div>
          <h3>${T('processing')}</h3><ul class="proc">${proc.map(x => `<li>${x}</li>`).join('')}</ul></div>
      </div>
      ${recs.length ? `<h3>${T('inRecipes')}</h3><div class="trow">${recs.map(r => `<span class="taste">${S.recipes[r.id] ? '📜 ' + esc(r[l]) : '❔ ???'}</span>`).join('')}</div>` : ''}
      <div class="piact">${action}</div>
      <p class="disclaimer">${T('disclaimer')}</p></div>`, 'wide');
  }

  /* ================= BOOK ================= */
  function renderBook() {
    const S = G.S;
    const tabs = ['recipes', 'ailments', 'stats'].map(b => `<button class="chipbtn ${st.bookTab === b ? 'on' : ''}" data-act="book-tab" data-a="${b}">${T('book.' + b)}</button>`).join('');
    let body = '';
    if (st.bookTab === 'recipes') {
      body = `<div class="recipes">${RECIPES.map(r => {
        const known = S.recipes[r.id];
        const comps = r.c.map((c, i) => {
          const [pid, form] = c.split(':');
          const realPid = pid === 'tea' ? 'camellia_s' : pid;
          const f = form || 'dried';
          if (!known && i > 0) return `<span class="rc unknown">❔</span>`;
          const nm = pid === 'tea' ? STYLES[f][L()] : (STYLES[f] && G.isCamellia(pid) ? G.productShort(G.key(pid, f), L()) : PLANTS[pid].name[L()] + (form ? ' (' + flabel(form) + ')' : ''));
          return `<span class="rc">${Icons.plant(realPid, f, 24)} ${esc(nm)}</span>`;
        }).join('');
        return `<div class="card recipe ${known ? 'known' : ''}">
          <h3>${known ? '📜 ' + esc(r[L()]) : '❔ ' + T('unknownRecipe')}</h3>
          <div class="rcs">${comps}</div>
          ${known ? `<p>${esc(L() === 'de' ? r.dd : r.ed)}</p>` : `<p class="hint">${T('recipeHint', r.c.length)}</p>`}</div>`;
      }).join('')}</div>`;
    } else if (st.bookTab === 'ailments') {
      body = `<div class="ails">${AILMENTS.map(a => {
        const open = a.lvl <= S.level;
        return `<div class="card ail ${open ? '' : 'locked'}"><h3>${open ? T('ail.' + a.id) : '🔒 ' + T('unlockAt', a.lvl)}</h3>
          ${open ? `<p class="quote">„${esc(a[L()][0])}“</p><div class="needs">${Object.keys(a.need).map(e => `<span class="fx" style="--c:${EFFECTS[e].c}">${EFFECTS[e].i} ${EFFECTS[e][L()]}</span>`).join('') || '✨ ' + T('anyTasty')}${a.noCaff ? ` <span class="fx nocaff">🚫☕</span>` : ''}</div>
          <small>${T('servedN', S.served[a.id] || 0)}</small>` : ''}</div>`;
      }).join('')}</div>`;
    } else {
      const s = S.stats;
      const rows = [
        ['🛎️', T('s.served'), fmt(s.served)], ['🪙', T('s.earned'), fmt(s.earned)],
        ['❤️', T('s.hearts'), s.served ? (s.hearts / s.served).toFixed(2) + ' / 3' : '–'],
        ['🌱', T('s.harvested'), fmt(s.harvested)], ['🧤', T('s.processed'), fmt(s.processed)],
        ['🗄️', T('s.plants'), Object.keys(S.unlocked).length + ' / ' + PLANT_LIST.length],
        ['🍵', T('s.products'), Object.keys(S.products).length], ['📜', T('s.recipes'), Object.keys(S.recipes).length + ' / ' + RECIPES.length],
        ['🚪', T('s.left'), fmt(s.left)],
      ];
      body = `<div class="stats">${rows.map(r => `<div class="stat"><span>${r[0]}</span><b>${r[2]}</b><small>${r[1]}</small></div>`).join('')}</div>`;
    }
    return `<section class="panel"><h2>📖 ${T('book')}</h2><div class="filters">${tabs}</div>${body}</section>`;
  }

  /* ================= UPGRADES ================= */
  function renderUpgrades() {
    const S = G.S;
    const helpers = ['stoker', 'gardener', 'dryer', 'apprentice'];
    const upCard = u => {
      const cur = G.upg(u.id), maxed = cur >= u.max, locked = S.level < u.lvl, cost = G.upgCost(u.id);
      const lvlTxt = u.max === 1 ? (cur ? '✅' : '') : `${cur}${u.id === 'board' ? '/25' : '/' + u.max}`;
      return `<div class="card upg ${maxed ? 'maxed' : ''} ${locked ? 'locked' : ''}">
        <span class="ui">${u.i}</span><div><b>${L() === 'de' ? u.de : u.en}</b> <small>${lvlTxt}</small><p>${L() === 'de' ? u.dd : u.ed}</p></div>
        ${maxed ? '<span class="tag on">✓</span>' : locked ? `<span class="tag lock">🔒 ${T('lvl')} ${u.lvl}</span>`
          : `<button class="btn tiny" data-act="upg-buy" data-a="${u.id}" ${S.coins < cost ? 'disabled' : ''}>${fmt(cost)} 🪙</button>`}</div>`;
    };
    const decor = DECOR.map(d => {
      const own = S.decor[d.id], locked = S.level < d.lvl;
      return `<div class="card upg ${own ? 'maxed' : ''} ${locked ? 'locked' : ''}"><span class="ui">${d.i}</span>
        <div><b>${L() === 'de' ? d.de : d.en}</b><p>${L() === 'de' ? d.dd : d.ed}</p></div>
        ${own ? '<span class="tag on">✓</span>' : locked ? `<span class="tag lock">🔒 ${T('lvl')} ${d.lvl}</span>`
          : `<button class="btn tiny" data-act="decor-buy" data-a="${d.id}" ${S.coins < d.cost ? 'disabled' : ''}>${fmt(d.cost)} 🪙</button>`}</div>`;
    }).join('');
    const sup = [['log', 5, '🪵', LOG_PRICE, S.logs], ['alcohol', 1, '🍶', ALCOHOL_PRICE, S.alcohol], ['honey', 3, '🍯', HONEY_PRICE, S.honey], ['lemon', 3, '🍋', LEMON_PRICE, S.lemon]]
      .map(([w, n, i, pr, have]) => `<div class="card upg"><span class="ui">${i}</span><div><b>${T('sup.' + w)}</b> <small>${T('have')}: ${have}</small><p>${T('supd.' + w)}</p></div>
        <button class="btn tiny" data-act="supply" data-a="${w}" data-b="${n}" ${S.coins < pr * n ? 'disabled' : ''}>+${n} · ${pr * n} 🪙</button></div>`).join('');
    const p = Sound.prefs;
    return `<div class="cols upgrades">
      <section class="panel"><h2>🛠️ ${T('expand')}</h2>${UPGRADES.filter(u => !helpers.includes(u.id)).map(upCard).join('')}</section>
      <section class="panel"><h2>🧑‍🤝‍🧑 ${T('helpers')}</h2>${UPGRADES.filter(u => helpers.includes(u.id)).map(upCard).join('')}
        <h2>🛋️ ${T('decor')}</h2>${decor}</section>
      <section class="panel"><h2>🧺 ${T('supplies')}</h2>${sup}
        <h2>⚙️ ${T('settings')}</h2>
        <div class="card setting"><label>🔊 ${T('volume')} <input type="range" min="0" max="1" step="0.05" value="${p.vol}" data-chg="vol"></label></div>
        <div class="card setting"><button class="btn ghost" data-act="intro">✉️ ${T('rereadLetter')}</button>
          <button class="btn ghost danger" data-act="reset">🗑️ ${T('resetGame')}</button></div>
        <p class="disclaimer">${T('disclaimer')}</p>
      </section></div>`;
  }

  /* ================= Render ================= */
  let pending = false;
  function render() {
    pending = false;
    const S = G.S;
    renderTop(); renderScene(); renderGoal(); renderTabs();
    document.body.dataset.tab = tab;
    const focused = document.activeElement && document.activeElement.id === 'dq';
    if (focused) { $('#dlist').innerHTML = drawerList(); return; }
    const main = $('#main');
    const html = { shop: renderShop, garden: renderGarden, workshop: renderWorkshop, blend: renderBlend, board: renderBoard, book: renderBook, upgrades: renderUpgrades }[tab]();
    main.innerHTML = html;
    Sound.setFire(S.fire);
  }
  function schedule() { if (!pending) { pending = true; requestAnimationFrame(render); } }

  /* Live-Werte ohne komplettes Neuzeichnen */
  function live() {
    const S = G.S;
    const c = $('#coins'); if (c) c.textContent = fmt(S.coins);
    document.querySelectorAll('[data-job]').forEach(el => {
      const [stn, i] = el.dataset.job.split(':'); const j = S.jobs[stn][+i];
      if (j) el.style.width = (1 - j.left / j.dur) * 100 + '%';
    });
    document.querySelectorAll('[data-jobt]').forEach(el => {
      const [stn, i] = el.dataset.jobt.split(':'); const j = S.jobs[stn][+i];
      if (j) el.textContent = (stn === 'oven' && S.fire <= 0) ? '❄️' : secs(j.left);
    });
    document.querySelectorAll('[data-stage]').forEach(el => {
      const [stn, i] = el.dataset.stage.split(':'); const j = S.jobs[stn][+i];
      if (!j) return;
      const sty = STYLES[G.split(j.to)[1]];
      const si = Math.min(sty.stages.length - 1, Math.floor((1 - j.left / j.dur) * sty.stages.length));
      el.textContent = STAGES[sty.stages[si]][L()];
    });
    document.querySelectorAll('[data-plot]').forEach(el => {
      const pl = S.plots[+el.dataset.plot]; if (pl) el.style.width = (1 - pl.left / pl.dur) * 100 + '%';
    });
    document.querySelectorAll('[data-plott]').forEach(el => {
      const pl = S.plots[+el.dataset.plott]; if (pl) el.textContent = secs(pl.left);
    });
    document.querySelectorAll('.sprout').forEach((el, i) => {
      const pl = S.plots[i]; if (pl) el.style.setProperty('--g', pl.left <= 0 ? 1 : 1 - pl.left / pl.dur);
    });
    document.querySelectorAll('[data-gpat]').forEach(el => {
      const g = S.guests.find(x => x.id === +el.dataset.gpat); if (g) el.style.setProperty('--p', g.pat / g.patMax);
    });
    document.querySelectorAll('[data-gbar]').forEach(el => {
      const g = S.guests.find(x => x.id === +el.dataset.gbar); if (g) el.style.width = g.pat / g.patMax * 100 + '%';
    });
    const fb = $('#firebar'); if (fb) fb.style.width = S.fire + '%';
    const ft = $('#firetxt'); if (ft) ft.textContent = S.fire > 0 ? '🔥 ' + Math.round(S.fire) + ' %' : T('fireOut');
    const stove = document.querySelector('.stove'); if (stove) stove.style.setProperty('--fire', S.fire / 100);
    const xb = $('#xpbar'); if (xb) xb.style.width = Math.min(100, S.xp / G.xpNeed(S.level) * 100) + '%';
    Sound.setFire(S.fire);
  }

  /* ================= Events from game ================= */
  function onGame(type, d) {
    const S = G.S;
    switch (type) {
      case 'guest': Sound.play('bell'); break;
      case 'left': Sound.play('sad'); toast(`${d.av} ${T('guestLeft', esc(d.name))}`, 'sad'); break;
      case 'harvest': Sound.play('harvest'); floater(`+${d.n} 🌿`); break;
      case 'ripe': if (tab !== 'garden') Sound.play('pop'); break;
      case 'jobDone': Sound.play('done'); toast(`${icon(d.to, 22)} ${T('jobDone', esc(G.productShort(d.to, L())), d.n)}`); break;
      case 'jobStart': Sound.play(d.st === 'mortar' ? 'grind' : d.st === 'oven' ? 'log' : 'rustle'); break;
      case 'nudge': Sound.play(d.st === 'mortar' ? 'grind' : 'rustle'); return;
      case 'chop': Sound.play('chop'); schedule(); return;
      case 'chopped': floater('+1 🪵'); break;
      case 'log': Sound.play('log'); break;
      case 'buy': Sound.play('coin'); break;
      case 'levelup': Sound.play('level'); toast(`🎉 ${T('levelUp', d.level, esc(G.title(L())))}`, 'gold'); break;
      case 'recipe': Sound.play('discover'); showDiscovery(d.r, d.bonus); break;
      case 'seed': Sound.play('harvest'); toast(`🌰 ${T('seedBought', esc(PLANTS[d.pid].name[L()]))}`); break;
      case 'newProduct': if (STYLES[d.form] && d.form !== 'fermented') toast(`🍵 ${T('newTea', esc(G.productShort(G.key(d.pid, d.form), L())))}`, 'gold'); break;
      case 'goal': toast(`📌 ${T('goalDone')}`, 'gold'); break;
      case 'served':
        if (d.auto) { toast(`🧑‍🎓 ${d.g.av} ${T('apprenticeServed', esc(d.g.name))} ${hearts(d.r.hearts)} +${d.r.pay + d.r.tip}🪙`); Sound.play('coin'); }
        if (d.blue) toast(`💜 ${T('colorMagic')}`, 'gold');
        break;
      case 'upgrade': case 'decor': Sound.play('discover'); break;
      case 'quiet': return;
    }
    schedule();
  }

  function showDiscovery(r, bonus) {
    modal(`<div class="discover"><div class="sparkle">✨📜✨</div><h2>${T('newRecipe')}</h2><h1>${esc(r[L()])}</h1>
      <p>${esc(L() === 'de' ? r.dd : r.ed)}</p><p class="gold">+${bonus} 🪙</p>
      <button class="btn big" data-act="modal-close">${T('wonderful')}</button></div>`);
  }

  /* ================= Actions ================= */
  function doServe() {
    const S = G.S;
    if (!st.selGuest || !st.selTin || st.serving) return;
    st.serving = true; Sound.play('pour'); schedule();
    const gid = st.selGuest, tid = st.selTin;
    const extras = { honey: st.honey, lemon: st.lemon };
    setTimeout(() => {
      st.serving = false;
      const g = S.guests.find(x => x.id === gid);
      if (!g) { schedule(); return; }
      const gcopy = Object.assign({}, g);
      const r = G.serve(gid, tid, extras, false);
      if (r) {
        st.lastServe = { g: gcopy, r };
        Sound.play('hearts', r.hearts); setTimeout(() => Sound.play('coin'), 350);
        floater(`+${r.pay + r.tip} 🪙`);
        st.selGuest = null;
        if (!S.tins.find(t => t.id === tid)) st.selTin = null;
        st.honey = false; st.lemon = false;
      }
      schedule();
    }, 1400);
  }

  const ACT = {
    tab: a => { tab = a; st.lastServe = tab === 'shop' ? st.lastServe : null; window.scrollTo({ top: 0 }); },
    lang: () => { I18N.set(L() === 'de' ? 'en' : 'de'); document.documentElement.lang = L(); },
    music: () => Sound.set('music', !Sound.prefs.music),
    amb: () => Sound.set('amb', !Sound.prefs.amb),
    sfx: () => Sound.set('sfx', !Sound.prefs.sfx),
    help: () => helpModal(),
    intro: () => introModal(),
    'modal-close': () => closeModal(),
    'guest-go': a => { tab = 'shop'; st.selGuest = +a; },
    'guest-sel': a => { st.selGuest = +a; st.lastServe = null; },
    'tin-sel': a => { st.selTin = a; },
    'tin-discard': (a, b, ev) => { ev.stopPropagation(); if (confirm(T('confirmDiscard'))) G.discardTin(a); },
    honey: () => { if (G.S.honey > 0) st.honey = !st.honey; else toast(T('buyInUpgrades')); },
    lemon: () => { if (G.S.lemon > 0) st.lemon = !st.lemon; else toast(T('buyInUpgrades')); },
    serve: () => doServe(),
    'plot-pick': (a, b, ev) => { ev.stopPropagation(); plotPicker(+a); },
    'plot-plant': (a, b) => { G.plant(+a, b); closeModal(); Sound.play('rustle'); },
    'plot-harvest': a => G.harvest(+a),
    'plot-clear': (a, b, ev) => { ev.stopPropagation(); G.clearPlot(+a); },
    'buy-fresh': (a, b) => { if (!G.buyFresh(a, +b)) Sound.play('error'); },
    'inv-sel': a => { st.selInv = a; Sound.play('click'); },
    'inv-filter': a => { st.invFilter = a; },
    batch: a => { st.batch = a; },
    'act-start': a => {
      const k = st.selInv, act = G.actionsFor(k)[+a];
      const it = G.S.inv[k];
      const n = st.batch === 'max' ? Math.min(it.n, G.upg('batch')) : 1;
      const r = G.startJob(k, act, n);
      if (r !== 'ok') { Sound.play('error'); toast(T('err.' + r)); }
      if (!G.S.inv[k]) st.selInv = null;
    },
    nudge: (a, b) => G.nudgeJob(a, +b),
    'fire-log': () => G.addLog(),
    chop: () => G.chopWood(),
    supply: (a, b) => { if (!G.buy(a, +b)) Sound.play('error'); },
    'blend-add': a => {
      if (st.blend.find(c => c.k === a)) { st.blend = st.blend.filter(c => c.k !== a); return; }
      if (st.blend.length >= G.upg('blend')) { Sound.play('error'); toast(T('blendFull')); return; }
      st.blend.push({ k: a, parts: 1 }); Sound.play('click');
    },
    'blend-inc': a => { const c = st.blend[+a]; if (c && c.parts < 3 && G.S.inv[c.k].n > c.parts) c.parts++; },
    'blend-dec': a => { const c = st.blend[+a]; if (!c) return; c.parts--; if (c.parts <= 0) st.blend.splice(+a, 1); },
    'blend-rm': a => { st.blend.splice(+a, 1); },
    'blend-clear': () => { st.blend = []; },
    'blend-make': () => {
      const r = G.makeBlend(st.blend);
      if (r === 'ok') { Sound.play('pour'); toast(`🥫 ${T('tinFilled')}`); st.blend = st.blend.filter(c => G.S.inv[c.k] && G.S.inv[c.k].n >= c.parts); }
      else { Sound.play('error'); toast(T('err.' + r)); }
    },
    'drawer-filter': a => { st.drawerFilter = a; },
    'plant-info': a => plantInfo(a),
    'board-add': (a, b, ev) => { ev.stopPropagation(); const r = G.toggleBoard(a); if (r === 'full') { toast(T('boardFull')); Sound.play('error'); } else Sound.play('click'); if ($('#modal').classList.contains('open')) plantInfo(a); },
    'board-rm': (a, b, ev) => { ev.stopPropagation(); G.toggleBoard(a); Sound.play('click'); if ($('#modal').classList.contains('open')) closeModal(); },
    'seed-buy': (a, b, ev) => { ev.stopPropagation(); if (!G.buySeed(a)) Sound.play('error'); else if ($('#modal').classList.contains('open')) plantInfo(a); },
    'book-tab': a => { st.bookTab = a; },
    'upg-buy': a => { if (!G.buyUpgrade(a)) Sound.play('error'); },
    'decor-buy': a => { if (!G.buyDecor(a)) Sound.play('error'); },
    reset: () => { if (confirm(T('confirmReset'))) { G.reset(); st.blend = []; st.selInv = null; tab = 'shop'; introModal(); } },
  };

  function helpModal() {
    modal(`<h2>🫖 ${T('howTo')}</h2><div class="help">${T('helpText')}</div><p class="disclaimer">${T('disclaimer')}</p>`, 'wide');
  }
  function introModal() {
    modal(`<div class="letter"><div class="stamp">🌿</div>${T('letter')}<button class="btn big" data-act="modal-close">${T('openShop')}</button></div>`, 'wide');
  }

  function bind() {
    document.addEventListener('pointerdown', e => { px = e.clientX; py = e.clientY; Sound.init(); }, true);
    document.addEventListener('click', e => {
      const el = e.target.closest('[data-act]');
      if (!el || el.disabled) return;
      const fn = ACT[el.dataset.act];
      if (!fn) return;
      fn(el.dataset.a, el.dataset.b, e);
      schedule();
    });
    document.addEventListener('input', e => {
      if (e.target.id === 'dq') { st.drawerQ = e.target.value; $('#dlist').innerHTML = drawerList(); }
      if (e.target.dataset.chg === 'vol') Sound.set('vol', +e.target.value);
    });
    document.addEventListener('change', e => {
      const c = e.target.dataset.chg;
      if (c === 'blendfx') { st.blendFx = e.target.value || null; schedule(); }
      if (c === 'drawerfx') { st.drawerFx = e.target.value; schedule(); }
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
    I18N.onChange(() => schedule());
  }

  function start() {
    document.documentElement.lang = L();
    const isNew = G.load();
    G.on(onGame);
    bind();
    const away = isNew ? null : G.catchUp();
    render();
    if (isNew || !G.S.intro) { G.S.intro = true; introModal(); }
    else if (away && away.secs > 60) {
      const h = Math.floor(away.secs / 3600), m = Math.floor(away.secs % 3600 / 60);
      modal(`<div class="welcome"><h2>☕ ${T('welcomeBack')}</h2><p>${T('awayFor', h, m)}</p>
        <ul>${away.harvested ? `<li>🌱 ${T('awayHarvest', away.harvested)}</li>` : ''}${away.processed ? `<li>🧤 ${T('awayProcessed', away.processed)}</li>` : ''}
        ${away.served ? `<li>🧑‍🎓 ${T('awayServed', away.served)}</li>` : ''}${away.coins > 0 ? `<li>🪙 +${fmt(away.coins)}</li>` : ''}</ul>
        <p class="hint">${T('awayNote')}</p><button class="btn big" data-act="modal-close">${T('openShop')}</button></div>`);
    }
    let last = performance.now();
    setInterval(() => {
      const now = performance.now();
      const dt = Math.min(90, (now - last) / 1000); last = now;
      G.tick(dt, false);
      live();
    }, 250);
    // Hintergrund-Tabs laufen gedrosselt weiter (dt bis 90 s pro Tick)
    document.addEventListener('visibilitychange', () => { if (document.hidden) G.save(); else schedule(); });
    window.addEventListener('beforeunload', () => G.save());
  }

  return { start, toast };
})();

window.addEventListener('DOMContentLoaded', () => UI.start());
