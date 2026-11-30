/* ==========================================================================
   Teale – Spiellogik / Game engine
   Zustand, Simulation (Garten, Trocknen, Ofen, Mörser, Tinkturen,
   Teewerkstatt), Mischungen, Gäste, Fortschritt, Speichern.
   ========================================================================== */
'use strict';

const SAVE_KEY = 'teale_save_v1';
const OFFLINE_CAP = 8 * 3600;

const Game = (() => {
  let S = null;
  const listeners = [];
  const emit = (type, data) => listeners.forEach(fn => fn(type, data));

  /* ---------------- Helpers ---------------- */
  const rnd = a => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const key = (pid, form) => pid + '|' + form;
  const split = k => { const i = k.indexOf('|'); return [k.slice(0, i), k.slice(i + 1)]; };
  const uid = () => Math.random().toString(36).slice(2, 9);

  function upg(id) {
    const u = UPGRADES.find(x => x.id === id);
    return Math.min(u.max, u.base + (S.upg[id] || 0) * u.step);
  }
  function upgCost(id) {
    const u = UPGRADES.find(x => x.id === id);
    return Math.round(u.c0 * Math.pow(u.f, S.upg[id] || 0));
  }
  const hasDecor = id => !!S.decor[id];

  /* ---------------- Fresh state ---------------- */
  function fresh() {
    const s = {
      v: 1, coins: 40, xp: 0, level: 1,
      logs: 6, chop: 0, alcohol: 0, honey: 2, lemon: 2, fire: 0,
      unlocked: {}, board: START_PLANTS.slice(),
      inv: {}, plots: [], jobs: { rack: [], oven: [], mortar: [], jars: [], workshop: [] },
      tins: [], guests: [], nextGuest: 18, guestSeq: 0,
      upg: {}, decor: {}, recipes: {}, products: {}, served: {},
      stats: { served: 0, earned: 0, hearts: 0, processed: 0, harvested: 0, left: 0 },
      goal: 0, intro: false, last: Date.now(), time: 0,
    };
    START_PLANTS.forEach(id => { s.unlocked[id] = true; });
    s.inv[key('kamille', 'dried')] = { n: 3, q: 1 };
    s.inv[key('pfefferminze', 'dried')] = { n: 3, q: 1 };
    s.inv[key('fenchel', 'dried')] = { n: 2, q: 1 };
    s.inv[key('salbei', 'dried')] = { n: 2, q: 1 };
    s.inv[key('melisse', 'fresh')] = { n: 3, q: 1 };
    s.plots = [
      { pid: 'pfefferminze', left: 12, dur: growTime('pfefferminze', s) },
      { pid: 'kamille', left: 25, dur: growTime('kamille', s) },
    ];
    return s;
  }

  /* ---------------- Products ---------------- */
  function isCamellia(pid) { return pid === 'camellia_s' || pid === 'camellia_a'; }

  function productFx(pid, form) {
    const p = PLANTS[pid];
    let base, mult = 1;
    if (STYLES[form] && form !== 'fermented') {
      base = Object.assign({}, STYLES[form].fx);
      if (pid === 'camellia_a' && (form === 'black' || form === 'smoked')) base.energy = (base.energy || 0) + 1;
    } else if (form === 'fermented') {
      base = Object.assign({}, p.fx); base.calm = (base.calm || 0) + 1;
    } else if (form === 'roasted') {
      base = p.roast ? Object.assign({}, p.roast.fx) : {};
    } else {
      base = Object.assign({}, p.fx);
      mult = FORMS[form] ? FORMS[form].mult : 1;
      if (form === 'cut') mult *= PARTS[p.part].cut;
    }
    if (form === 'extract') mult = FORMS.extract.mult;
    const out = {};
    for (const e in base) out[e] = base[e] * mult;
    return out;
  }

  function productTaste(pid, form) {
    const p = PLANTS[pid];
    if (STYLES[form] && form !== 'fermented') {
      const t = STYLES[form].taste.slice();
      if (pid === 'camellia_a' && form === 'black' && !t.includes('malty')) t.push('malty');
      return t;
    }
    if (form === 'fermented') return Array.from(new Set(['sweet', 'honey'].concat(p.taste)));
    if (form === 'roasted') return p.roast ? p.roast.taste.slice() : p.taste.concat(['nutty']);
    return p.taste.slice();
  }

  function productTemp(pid, form) {
    if (STYLES[form] && STYLES[form].temp) return STYLES[form].temp;
    return PLANTS[pid].temp;
  }
  const productCaff = pid => !!PLANTS[pid].caff;

  /* Alle möglichen Verarbeitungsschritte für ein Produkt */
  function actionsFor(k) {
    const [pid, form] = split(k);
    const p = PLANTS[pid];
    const g = PARTS[p.part].g;
    const a = [];
    if (form === 'fresh') {
      a.push({ st: 'rack', to: isCamellia(pid) ? 'white' : 'dried', q: g === 'soft' ? 1 : 0.95 });
      if (!isCamellia(pid)) {
        a.push({ st: 'oven', mode: 'low', to: 'dried', q: OVEN_MODES.low.q[g] });
        a.push({ st: 'oven', mode: 'mid', to: 'dried', q: OVEN_MODES.mid.q[g] });
      }
      if (p.ferm) p.ferm.forEach(s => a.push({ st: 'workshop', to: s, q: 1 }));
    } else if (form === 'dried') {
      a.push({ st: 'mortar', to: 'cut', q: 1 });
      if (p.roast) a.push({ st: 'oven', mode: 'roast', to: 'roasted', q: 1 });
      a.push({ st: 'jars', to: 'extract', q: 1 });
    } else if (form === 'cut') {
      a.push({ st: 'jars', to: 'extract', q: 1 });
    } else if (form === 'green' && isCamellia(pid)) {
      a.push({ st: 'mortar', to: 'matcha', q: 1 });
    } else if (form === 'black' && isCamellia(pid)) {
      a.push({ st: 'oven', mode: 'roast', to: 'smoked', q: 1 });
    }
    return a;
  }

  function jobDuration(st, k, n, mode, to) {
    const [pid] = split(k);
    const p = PLANTS[pid];
    const part = PARTS[p.part];
    const books = hasDecor('books') ? 0.8 : 1;
    const scale = 1 + 0.06 * (n - 1);
    switch (st) {
      case 'rack': return part.dry * scale;
      case 'oven': return mode === 'roast' ? 24 * (1 + 0.04 * (n - 1)) : part.dry * OVEN_MODES[mode].speed * scale;
      case 'mortar': return 3 + 2 * n;
      case 'jars': return (140 + 8 * n) * books;
      case 'workshop': return STYLES[to].dur * (1 + 0.04 * (n - 1)) * books;
    }
    return 30;
  }

  function stationSlots(st) {
    return { rack: upg('rack'), oven: upg('oven'), mortar: upg('mortar'), jars: upg('jars'), workshop: upg('workshop') }[st];
  }

  function freeSlot(st) {
    const n = stationSlots(st);
    const arr = S.jobs[st];
    for (let i = 0; i < n; i++) if (!arr[i]) return i;
    return -1;
  }

  /* ---------------- Inventory ---------------- */
  function addInv(k, n, q) {
    const it = S.inv[k];
    if (!it) { S.inv[k] = { n, q }; }
    else { it.q = (it.q * it.n + q * n) / (it.n + n); it.n += n; }
    const [pid, form] = split(k);
    if (!S.products[k]) { S.products[k] = true; emit('newProduct', { pid, form }); }
  }
  function takeInv(k, n) {
    const it = S.inv[k];
    if (!it || it.n < n) return null;
    it.n -= n;
    const q = it.q;
    if (it.n <= 0) delete S.inv[k];
    return q;
  }

  /* ---------------- Garden ---------------- */
  function growTime(pid, s) {
    s = s || S;
    const p = PLANTS[pid];
    const plants = s.decor && s.decor.plants ? 0.85 : 1;
    return Math.round(PARTS[p.part].grow * (1 + 0.18 * (p.tier - 1)) * plants);
  }
  const canGrow = pid => !PLANTS[pid].exotic || upg('greenhouse') > 0;

  function plant(i, pid) {
    if (!canGrow(pid)) return false;
    S.plots[i] = { pid, left: growTime(pid), dur: growTime(pid) };
    emit('change'); return true;
  }
  function clearPlot(i) { S.plots[i] = null; emit('change'); }
  function harvest(i) {
    const pl = S.plots[i];
    if (!pl || pl.left > 0) return false;
    const n = upg('compost');
    addInv(key(pl.pid, 'fresh'), n, 1);
    S.stats.harvested += n;
    pl.left = pl.dur = growTime(pl.pid);
    gainXp(0.5);
    checkGoal('harvest');
    emit('harvest', { pid: pl.pid, n, i });
    return true;
  }

  /* ---------------- Processing ---------------- */
  function startJob(k, act, n) {
    const slot = freeSlot(act.st);
    if (slot < 0) return 'busy';
    const it = S.inv[k];
    if (!it) return 'none';
    n = Math.min(n, it.n, upg('batch'));
    if (n <= 0) return 'none';
    if (act.st === 'jars') {
      if (S.alcohol < 1) return 'alcohol';
      S.alcohol -= 1;
    }
    if (act.st === 'oven' && S.fire <= 0) return 'fire';
    const q = takeInv(k, n);
    const [pid] = split(k);
    const dur = jobDuration(act.st, k, n, act.mode, act.to);
    S.jobs[act.st][slot] = { id: uid(), from: k, to: key(pid, act.to), n, q: q * act.q, left: dur, dur, mode: act.mode || null, st: act.st };
    emit('jobStart', { st: act.st });
    emit('change');
    return 'ok';
  }

  function nudgeJob(st, i) {
    const j = S.jobs[st][i];
    if (!j) return;
    if (st === 'oven' && S.fire <= 0) return;
    j.left = Math.max(0, j.left - (st === 'mortar' ? 1.6 : 1.2));
    emit('nudge', { st });
  }

  function finishJob(st, i) {
    const j = S.jobs[st][i];
    S.jobs[st][i] = null;
    addInv(j.to, j.n, clamp(j.q, 0.1, 1));
    S.stats.processed += j.n;
    gainXp(0.6 + 0.1 * j.n);
    checkGoal(st);
    emit('jobDone', { st, to: j.to, n: j.n });
  }

  /* ---------------- Fire ---------------- */
  function addLog() {
    if (S.logs < 1 || S.fire >= 95) return false;
    S.logs -= 1; S.fire = Math.min(100, S.fire + 30);
    emit('log'); emit('change'); return true;
  }
  function chopWood() {
    S.chop += 1;
    if (S.chop >= 5) { S.chop = 0; S.logs += 1; emit('chopped'); }
    emit('chop');
  }

  /* ---------------- Blends ---------------- */
  function normKey(pid, form) {
    return ['fresh', 'dried', 'cut', 'extract'].includes(form) ? pid : pid + ':' + form;
  }
  function compMatches(spec, pid, form) {
    const nk = normKey(pid, form);
    if (spec === nk) return true;
    if (spec.startsWith('tea:') && isCamellia(pid)) return spec.slice(4) === form;
    return false;
  }
  function matchRecipe(comps) {
    for (const r of RECIPES) {
      if (r.c.length !== comps.length) continue;
      const used = new Array(comps.length).fill(false);
      let ok = true;
      for (const spec of r.c) {
        let found = -1;
        for (let i = 0; i < comps.length; i++) {
          if (used[i]) continue;
          const [pid, form] = split(comps[i].k);
          if (compMatches(spec, pid, form)) { found = i; break; }
        }
        if (found < 0) { ok = false; break; }
        used[found] = true;
      }
      if (ok) return r;
    }
    return null;
  }

  /* comps: [{k, parts}] → Vorschau */
  function analyzeBlend(comps) {
    const fx = {}, tw = {};
    let tot = 0, caff = false, temp = 100, q = 0;
    comps.forEach(c => {
      const [pid, form] = split(c.k);
      const it = S.inv[c.k];
      const cq = it ? it.q : (c.q || 1);
      const pf = productFx(pid, form);
      for (const e in pf) fx[e] = (fx[e] || 0) + pf[e] * c.parts * cq;
      productTaste(pid, form).forEach(t => { tw[t] = (tw[t] || 0) + c.parts; });
      tot += c.parts; q += cq * c.parts;
      if (productCaff(pid)) caff = true;
      temp = Math.min(temp, productTemp(pid, form));
    });
    if (!tot) return null;
    const syn = 1 + 0.22 * (comps.length - 1);
    for (const e in fx) fx[e] = Math.round(fx[e] / tot * syn * 100) / 100;
    const tastes = Object.keys(tw).sort((a, b) => tw[b] - tw[a]).filter((t, i) => i < 2 || tw[t] >= tot * 0.34).slice(0, 4);
    const recipe = matchRecipe(comps);
    return { fx, tastes, caff, temp, q: q / tot, parts: tot, recipe, portions: tot * 3 };
  }

  function blendSignature(comps) {
    return comps.map(c => c.k + '*' + c.parts).sort().join('+');
  }

  function makeBlend(comps) {
    if (!comps.length) return 'empty';
    for (const c of comps) { if (!S.inv[c.k] || S.inv[c.k].n < c.parts) return 'stock'; }
    const a = analyzeBlend(comps);
    const sig = blendSignature(comps);
    let tin = S.tins.find(t => t.sig === sig);
    if (!tin && S.tins.length >= upg('tins')) return 'shelf';
    comps.forEach(c => takeInv(c.k, c.parts));
    if (tin) {
      tin.q = (tin.q * tin.portions + a.q * a.portions) / (tin.portions + a.portions);
      tin.portions += a.portions;
    } else {
      tin = { id: uid(), sig, comps: comps.map(c => ({ k: c.k, parts: c.parts })), fx: a.fx, tastes: a.tastes,
              caff: a.caff, temp: a.temp, q: a.q, portions: a.portions, recipe: a.recipe ? a.recipe.id : null };
      S.tins.push(tin);
    }
    let fresh = false;
    if (a.recipe && !S.recipes[a.recipe.id]) {
      S.recipes[a.recipe.id] = Date.now(); fresh = true;
      const bonus = 10 + 4 * a.recipe.c.length;
      S.coins += bonus; gainXp(4 + 2 * a.recipe.c.length);
      emit('recipe', { r: a.recipe, bonus });
      checkGoal('recipe');
    }
    checkGoal('blend');
    emit('blend', { tin, fresh });
    emit('change');
    return 'ok';
  }
  function discardTin(id) {
    S.tins = S.tins.filter(t => t.id !== id); emit('change');
  }
  function tinName(tin, lang) {
    if (tin.recipe) { const r = RECIPES.find(x => x.id === tin.recipe); if (r) return r[lang]; }
    const names = tin.comps.map(c => productShort(c.k, lang));
    return names.join(' + ');
  }
  function productShort(k, lang) {
    const [pid, form] = split(k);
    const p = PLANTS[pid];
    if (isCamellia(pid) && STYLES[form]) return STYLES[form][lang] + (pid === 'camellia_a' ? ' (Assam)' : '');
    return p.name[lang];
  }

  /* ---------------- Guests ---------------- */
  function guestInterval() {
    let b = 34 - Math.min(14, S.level * 1.2);
    if (hasDecor('lantern')) b *= 0.85;
    return b * (0.75 + Math.random() * 0.5);
  }
  function patience() { return (105 + Math.min(40, S.level * 3)) * (hasDecor('cat') ? 1.3 : 1); }

  function spawnGuest() {
    const pool = AILMENTS.filter(a => a.lvl <= S.level);
    const ail = rnd(pool);
    let wish = null;
    if (ail.wishAlways || Math.random() < 0.4) {
      let wp = WISHES.filter(w => !(ail.noCaff && w.caff) && !(ail.wishAlways && (w.nocaff || w.caff)));
      if (ail.id === 'tired' || ail.id === 'allnighter') wp = wp.filter(w => !w.nocaff);
      if (S.level < 4) wp = wp.filter(w => !w.caff);
      wish = rnd(wp).id;
    }
    const qi = Math.floor(Math.random() * ail.de.length);
    const pat = patience();
    const g = { id: ++S.guestSeq, name: rnd(GUEST_NAMES), av: rnd(GUEST_AVATARS), ail: ail.id, qi, wish, pat, patMax: pat };
    S.guests.push(g);
    emit('guest', g);
    emit('change');
  }

  function evalServe(tin, g, extras) {
    const ail = AILMENTS.find(a => a.id === g.ail);
    const wish = g.wish ? WISHES.find(w => w.id === g.wish) : null;
    const fx = Object.assign({}, tin.fx);
    const tastes = tin.tastes.slice();
    if (extras && extras.honey) { fx.throat = (fx.throat || 0) + 0.4; tastes.push('sweet', 'honey'); }
    if (extras && extras.lemon) { fx.vitamin = (fx.vitamin || 0) + 0.4; tastes.push('citrus'); }
    const needs = Object.keys(ail.need);
    let score = 0;
    const parts = {};
    if (!needs.length) score = 0.7;
    else {
      needs.forEach(e => { const v = clamp((fx[e] || 0) / ail.need[e], 0, 1); parts[e] = v; score += v; });
      score /= needs.length;
    }
    let caffClash = false;
    if (ail.noCaff && tin.caff) { score *= 0.35; caffClash = true; }
    let wishOk = false;
    if (wish) {
      if (wish.t) wishOk = tastes.includes(wish.t);
      else if (wish.nocaff) wishOk = !tin.caff;
      else if (wish.caff) wishOk = tin.caff;
      if (wish.nocaff && tin.caff) caffClash = true;
    }
    if (!needs.length && wishOk) score = 1;
    score = clamp(score, 0, 1);
    const hearts = score >= 0.85 ? 3 : score >= 0.55 ? 2 : score >= 0.25 ? 1 : 0;
    const recipeMult = tin.recipe ? 1.25 : 1;
    const pay = Math.max(1, Math.round(ail.pay * (0.3 + score) * recipeMult * Math.sqrt(tin.q) * (1 + S.level * 0.04)));
    let tip = 0;
    if (wishOk) tip += Math.round(pay * 0.4);
    if (hearts === 3) tip += Math.round(pay * 0.1);
    if (hasDecor('armchair')) tip = Math.round(tip * 1.15);
    return { score, hearts, pay, tip, wishOk, caffClash, parts, wish };
  }

  function serve(gid, tinId, extras, auto) {
    const gi = S.guests.findIndex(g => g.id === gid);
    const tin = S.tins.find(t => t.id === tinId);
    if (gi < 0 || !tin || tin.portions < 1) return null;
    if (extras && extras.honey && S.honey < 1) extras.honey = false;
    if (extras && extras.lemon && S.lemon < 1) extras.lemon = false;
    const g = S.guests[gi];
    const r = evalServe(tin, g, extras);
    if (extras && extras.honey) S.honey -= 1;
    if (extras && extras.lemon) S.lemon -= 1;
    tin.portions -= 1;
    if (tin.portions <= 0) S.tins = S.tins.filter(t => t !== tin);
    S.guests.splice(gi, 1);
    S.coins += r.pay + r.tip;
    S.stats.served += 1; S.stats.earned += r.pay + r.tip; S.stats.hearts += r.hearts;
    S.served[g.ail] = (S.served[g.ail] || 0) + 1;
    gainXp((r.hearts * 2 + (tin.recipe ? 1 : 0)) * (hasDecor('gramophone') ? 1.2 : 1));
    checkGoal('serve');
    emit('served', { g, r, tin, auto, blue: extras && extras.lemon && tin.comps.some(c => c.k.startsWith('schmetterlingserbse')) });
    emit('change');
    return r;
  }

  function bestTinFor(g) {
    let best = null, bs = -1;
    S.tins.forEach(t => {
      if (t.portions < 1) return;
      const r = evalServe(t, g, null);
      const v = r.score + (r.wishOk ? 0.05 : 0);
      if (v > bs) { bs = v; best = t; }
    });
    return best ? { tin: best, score: bs } : null;
  }

  /* ---------------- Progress ---------------- */
  function xpNeed(l) { return Math.round(14 * Math.pow(l, 1.55)); }
  function gainXp(n) {
    S.xp += n;
    let up = false;
    while (S.xp >= xpNeed(S.level)) { S.xp -= xpNeed(S.level); S.level += 1; up = true; }
    if (up) emit('levelup', { level: S.level });
  }
  function title(lang) { const t = TITLES[lang]; return t[Math.min(t.length - 1, Math.floor((S.level - 1) / 2))]; }

  /* Tutorial-Ziele */
  const GOALS = ['harvest', 'rack', 'blend', 'serve', 'oven', 'mortar', 'seed', 'recipe'];
  function checkGoal(ev) {
    if (S.goal < GOALS.length && GOALS[S.goal] === ev) {
      S.goal += 1; emit('goal', { done: ev, next: GOALS[S.goal] });
    }
  }

  /* ---------------- Shop actions ---------------- */
  function buy(what, n) {
    const price = { log: LOG_PRICE, alcohol: ALCOHOL_PRICE, honey: HONEY_PRICE, lemon: LEMON_PRICE }[what] * n;
    if (S.coins < price) return false;
    S.coins -= price;
    if (what === 'log') S.logs += n; else S[what] += n;
    emit('buy'); emit('change'); return true;
  }
  function freshPrice(pid) {
    const p = PLANTS[pid];
    return Math.round(TIER_PRICE[p.tier] * (p.exotic ? 1.8 : 1));
  }
  function buyFresh(pid, n) {
    const c = freshPrice(pid) * n;
    if (S.coins < c) return false;
    S.coins -= c; addInv(key(pid, 'fresh'), n, 1);
    emit('buy'); emit('change'); return true;
  }
  function seedPrice(pid) { return SEED_PRICE[PLANTS[pid].tier]; }
  function canSeed(pid) { return S.level >= TIER_LEVEL[PLANTS[pid].tier]; }
  function buySeed(pid) {
    if (S.unlocked[pid] || !canSeed(pid)) return false;
    const c = seedPrice(pid);
    if (S.coins < c) return false;
    S.coins -= c; S.unlocked[pid] = true;
    if (S.board.length < upg('board')) S.board.push(pid);
    gainXp(2);
    checkGoal('seed');
    emit('seed', { pid }); emit('change'); return true;
  }
  function toggleBoard(pid) {
    if (!S.unlocked[pid]) return false;
    const i = S.board.indexOf(pid);
    if (i >= 0) S.board.splice(i, 1);
    else { if (S.board.length >= upg('board')) return 'full'; S.board.push(pid); }
    emit('change'); return true;
  }
  function buyUpgrade(id) {
    const u = UPGRADES.find(x => x.id === id);
    if (upg(id) >= u.max || S.level < u.lvl) return false;
    const c = upgCost(id);
    if (S.coins < c) return false;
    S.coins -= c; S.upg[id] = (S.upg[id] || 0) + 1;
    if (id === 'plots') S.plots.push(null);
    emit('upgrade', { id }); emit('change'); return true;
  }
  function buyDecor(id) {
    const d = DECOR.find(x => x.id === id);
    if (S.decor[id] || S.level < d.lvl || S.coins < d.cost) return false;
    S.coins -= d.cost; S.decor[id] = true;
    emit('decor', { id }); emit('change'); return true;
  }

  /* ---------------- Simulation ---------------- */
  let apprenticeT = 0, saveT = 0;
  function tick(dt, offline) {
    S.time += dt;
    // Garten
    S.plots.forEach((pl, i) => {
      if (!pl) return;
      if (pl.left > 0) { pl.left = Math.max(0, pl.left - dt); if (pl.left === 0) emit(offline ? 'quiet' : 'ripe', { i }); }
      if (pl.left === 0 && upg('gardener') > 0) harvest(i);
    });
    // Feuer
    const ovenJobs = S.jobs.oven.filter(Boolean);
    if (S.fire > 0) {
      let burn = 0.04 + ovenJobs.reduce((s, j) => s + OVEN_MODES[j.mode].burn, 0);
      if (hasDecor('quilt')) burn *= 0.75;
      S.fire = Math.max(0, S.fire - burn * dt);
    }
    if (upg('stoker') > 0 && S.fire < 25 && S.logs > 0 && (ovenJobs.length || S.fire > 0)) addLog();
    // Stationen
    for (const st in S.jobs) {
      const arr = S.jobs[st];
      for (let i = 0; i < arr.length; i++) {
        const j = arr[i];
        if (!j) continue;
        if (st === 'oven' && S.fire <= 0) continue;
        j.left -= dt;
        if (j.left <= 0) finishJob(st, i);
      }
    }
    // Trockenhelfer
    if (upg('dryer') > 0) {
      for (const k in S.inv) {
        if (!k.endsWith('|fresh')) continue;
        const [pid] = split(k);
        if (!S.board.includes(pid) || isCamellia(pid) || PLANTS[pid].ferm) continue;
        if (freeSlot('rack') < 0) break;
        startJob(k, { st: 'rack', to: 'dried', q: PARTS[PLANTS[pid].part].g === 'soft' ? 1 : 0.95 }, upg('batch'));
      }
    }
    // Frische Ware welkt langsam
    for (const k in S.inv) if (k.endsWith('|fresh')) S.inv[k].q = Math.max(0.35, S.inv[k].q - 0.0008 * dt);
    // Gäste
    const canGuests = !offline || upg('apprentice') > 0;
    if (canGuests) {
      S.nextGuest -= dt;
      if (S.nextGuest <= 0) {
        if (S.guests.length < upg('queue')) spawnGuest();
        S.nextGuest = guestInterval();
      }
    }
    for (let i = S.guests.length - 1; i >= 0; i--) {
      const g = S.guests[i];
      g.pat -= dt;
      if (g.pat <= 0) {
        S.guests.splice(i, 1);
        if (!offline) { S.stats.left += 1; emit('left', g); }
        emit('change');
      }
    }
    // Lehrling
    if (upg('apprentice') > 0) {
      apprenticeT += dt;
      if (apprenticeT >= 5) {
        apprenticeT = 0;
        for (const g of S.guests.slice()) {
          const b = bestTinFor(g);
          if (b && b.score >= 0.5) { serve(g.id, b.tin.id, null, true); break; }
        }
      }
    }
    if (!offline) {
      saveT += dt;
      if (saveT > 10) { saveT = 0; save(); }
    }
  }

  function catchUp() {
    const now = Date.now();
    let dt = Math.min(OFFLINE_CAP, Math.max(0, (now - (S.last || now)) / 1000));
    if (dt < 5) return null;
    const before = { coins: S.coins, served: S.stats.served, processed: S.stats.processed, harvested: S.stats.harvested };
    const step = dt > 3600 ? 2 : 1;
    while (dt > 0) { const d = Math.min(step, dt); tick(d, true); dt -= d; }
    S.guests = S.guests.filter(g => g.pat > 20);
    return {
      secs: (now - S.last) / 1000,
      coins: S.coins - before.coins, served: S.stats.served - before.served,
      processed: S.stats.processed - before.processed, harvested: S.stats.harvested - before.harvested,
    };
  }

  /* ---------------- Save / Load ---------------- */
  function save() {
    if (!S) return;
    S.last = Date.now();
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { }
  }
  function load() {
    let raw = null;
    try { raw = localStorage.getItem(SAVE_KEY); } catch (e) { }
    if (raw) {
      try {
        const d = JSON.parse(raw);
        S = Object.assign(fresh(), d);
        for (const st of ['rack', 'oven', 'mortar', 'jars', 'workshop']) S.jobs[st] = S.jobs[st] || [];
        // ungültige Pflanzen-IDs aufräumen
        S.board = S.board.filter(id => PLANTS[id]);
        for (const k in S.inv) if (!PLANTS[split(k)[0]]) delete S.inv[k];
        S.plots = S.plots.map(p => (p && PLANTS[p.pid]) ? p : null);
        return false;
      } catch (e) { S = fresh(); return true; }
    }
    S = fresh();
    return true;
  }
  function reset() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { } S = fresh(); emit('change'); }

  return {
    get S() { return S; },
    on: fn => listeners.push(fn),
    load, save, reset, tick, catchUp,
    key, split, upg, upgCost, hasDecor, isCamellia,
    productFx, productTaste, productTemp, productCaff, productShort, actionsFor, jobDuration, stationSlots, freeSlot,
    growTime, canGrow, plant, clearPlot, harvest,
    startJob, nudgeJob, addLog, chopWood,
    analyzeBlend, makeBlend, discardTin, tinName, matchRecipe,
    evalServe, serve, bestTinFor,
    xpNeed, title, GOALS,
    buy, buyFresh, freshPrice, buySeed, seedPrice, canSeed, toggleBoard, buyUpgrade, buyDecor,
  };
})();
