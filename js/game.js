/* ==========================================================================
   Teale – Spiellogik / Game engine
   Zustand, Simulation (Garten, Trocknen, Ofen, Mörser, Tinkturen,
   Teewerkstatt), Mischungen, Gäste, Fortschritt, Speichern.
   ========================================================================== */
'use strict';

const SAVE_KEY = 'teale_save_v1';
const OFFLINE_CAP = 8 * 3600;
const TINS_PER_BATCH = 10;   // eine Herstellung ergibt immer 10 Teedosen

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
      upg: {}, decor: {}, recipes: {}, products: {}, served: {}, regulars: {}, recipeHints: {}, orders: [], nextOrder: 40, orderSeq: 0,
      stats: { served: 0, earned: 0, hearts: 0, processed: 0, harvested: 0, left: 0, angry: 0, prepaid: 0 },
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
  /* Rezept-Komponente 'pflanze:form*anteile' zerlegen */
  function parseSpec(spec) {
    const [main, parts] = spec.split('*');
    const [plant, form] = main.split(':');
    return { plant, form: form || null, parts: +(parts || 1) };
  }
  function specMatches(sp, pid, form) {
    if (sp.plant === 'tea') return isCamellia(pid) && form === sp.form;
    if (sp.plant !== pid) return false;
    return sp.form ? sp.form === form : ['fresh', 'dried', 'cut', 'extract'].includes(form);
  }
  const specPlantOk = (sp, pid) => sp.plant === 'tea' ? isCamellia(pid) : sp.plant === pid;
  /* Zuordnung Mischung ↔ Rezept; test(sp, pid, form) entscheidet, was als passend gilt */
  function assign(r, comps, test) {
    const used = new Array(comps.length).fill(false), pairs = [];
    for (const spec of r.c) {
      const sp = parseSpec(spec);
      let found = -1;
      for (let i = 0; i < comps.length; i++) {
        if (used[i]) continue;
        const [pid, form] = split(comps[i].k);
        if (test(sp, pid, form)) { found = i; break; }
      }
      if (found < 0) return null;
      used[found] = true; pairs.push([sp, comps[found]]);
    }
    return pairs;
  }
  const ratioOk = pairs => { const k = pairs[0][1].parts / pairs[0][0].parts; return pairs.every(([sp, c]) => c.parts === sp.parts * k); };
  function matchRecipe(comps) {
    for (const r of RECIPES) {
      if (r.c.length !== comps.length) continue;
      const pairs = assign(r, comps, specMatches);
      if (pairs && ratioOk(pairs)) return r;
    }
    return null;
  }
  /* Gleiche Pflanzen wie ein Rezept, aber Verarbeitung oder Anteile stimmen nicht */
  function nearRecipe(comps) {
    for (const r of RECIPES) {
      if (r.c.length !== comps.length) continue;
      const pairs = assign(r, comps, (sp, pid) => specPlantOk(sp, pid));
      if (!pairs) continue;
      const wrongForm = pairs.filter(([sp, c]) => !specMatches(sp, ...split(c.k))).map(([sp]) => sp);
      return { r, wrongForm, wrongRatio: !wrongForm.length && !ratioOk(pairs) };
    }
    return null;
  }

  /* Rezept-Tipps: Großtantes Notizen verraten weitere Zutaten */
  const hintsShown = rid => S.recipes[rid] ? 99 : (S.recipeHints[rid] || 1);
  const hintCost = rid => 6 + 8 * hintsShown(rid);
  function buyHint(rid) {
    const r = RECIPES.find(x => x.id === rid);
    if (!r || hintsShown(rid) >= r.c.length) return false;
    const c = hintCost(rid);
    if (S.coins < c) return false;
    S.coins -= c; S.recipeHints[rid] = hintsShown(rid) + 1;
    emit('buy'); emit('change'); return true;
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
    return { fx, tastes, caff, temp, q: q / tot, parts: tot, recipe, portions: TINS_PER_BATCH };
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
    // Pause bis zum nächsten Gast – läuft nur, wenn niemand am Tresen steht
    let b = 75 - Math.min(25, S.level * 2);
    if (hasDecor('lantern')) b *= 0.85;
    return b * (0.8 + Math.random() * 0.4);
  }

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
    // Stammgast oder neues Gesicht mit eigener Persönlichkeit
    const regs = Object.values(S.regulars);
    const reg = regs.length >= 3 && Math.random() < 0.35 ? rnd(regs) : null;
    let pers, name, av;
    if (reg) { pers = reg.pers; name = reg.name; av = reg.av; }
    else { const P = rnd(PERSONALITIES); pers = P.id; name = rnd(GUEST_NAMES); av = rnd(P.av); }
    const g = { id: ++S.guestSeq, name, av, ail: ail.id, qi, wish, pers, hi: Math.floor(Math.random() * 2),
                visits: reg ? reg.visits + 1 : 1, grudge: !!(reg && reg.angry), prepaid: 0, asked: false };
    S.guests.push(g);
    emit('guest', g);
    emit('change');
  }

  function persOf(g) { return PERSONALITIES.find(p => p.id === g.pers) || PERSONALITIES.find(p => p.id === 'chatty'); }
  function regKey(g) { return g.name + '|' + g.pers; }
  /* Grundpreis eines Gastes: Beschwerde, Stufe, Persönlichkeit, Treue, Groll */
  function guestBase(g) {
    const ail = AILMENTS.find(a => a.id === g.ail);
    const P = persOf(g);
    const loyalty = 1 + 0.05 * Math.min(10, (g.visits || 1) - 1);
    return ail.pay * (1 + S.level * 0.04) * P.pay * loyalty * (g.grudge ? 0.6 : 1);
  }
  function prepayAmount(g) {
    const P = persOf(g);
    return Math.max(2, Math.round(guestBase(g) * (P.prepay === 'grudging' ? 0.4 : 0.6)));
  }
  function askPrepay(gid) {
    const g = S.guests.find(x => x.id === gid);
    if (!g || g.asked) return null;
    g.asked = true;
    const P = persOf(g);
    if (P.prepay === 'no' || g.grudge) { emit('change'); return { ok: false, g }; }
    const amount = prepayAmount(g);
    g.prepaid = amount; S.coins += amount; S.stats.prepaid += 1;
    emit('prepaid', { g, amount }); emit('change');
    return { ok: true, g, amount };
  }
  function rememberGuest(g, hearts, angry) {
    const k = regKey(g);
    const r = S.regulars[k] || { name: g.name, av: g.av, pers: g.pers, visits: 0, hearts: 0, served: 0, angry: false };
    r.visits += 1;
    if (hearts !== null) { r.hearts += hearts; r.served += 1; if (hearts === 3) r.angry = false; }
    if (angry) r.angry = true;
    S.regulars[k] = r;
    const keys = Object.keys(S.regulars);
    if (keys.length > 40) delete S.regulars[keys[0]];
  }
  function sendAway(gid) {
    const gi = S.guests.findIndex(x => x.id === gid);
    if (gi < 0) return null;
    const g = S.guests[gi];
    S.guests.splice(gi, 1);
    S.nextGuest = guestInterval();
    const angry = g.prepaid > 0;
    let lost = 0;
    if (angry) {
      lost = Math.min(S.xp, 6 + S.level * 2);
      S.xp -= lost; S.stats.angry += 1;
    }
    rememberGuest(g, null, angry);
    emit('sentAway', { g, angry, lost }); emit('change');
    return { angry, lost };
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
      if (wish.t) wishOk = tastes.includes(wish.t) || (wish.t === 'sweet' && tastes.includes('honey'));   // honigartig zählt als süß
      else if (wish.nocaff) wishOk = !tin.caff;
      else if (wish.caff) wishOk = tin.caff;
      if (wish.nocaff && tin.caff) caffClash = true;
    }
    if (!needs.length && wishOk) score = 1;
    score = clamp(score, 0, 1);
    let hearts = score >= 0.85 ? 3 : score >= 0.55 ? 2 : score >= 0.25 ? 1 : 0;
    const prepaid = g.prepaid || 0;
    if (prepaid) hearts = Math.max(0, hearts - 1);   // Vorauszahlung kostet ein Herz
    const P = persOf(g);
    const base = guestBase(g) * (tin.recipe ? 1.25 : 1) * Math.sqrt(tin.q);
    let pay = Math.max(1, Math.round(base * (0.3 + score)));
    if (P.picky && hearts < 3) pay = Math.round(pay * 0.6);
    // Zufriedene Gäste zahlen deutlich mehr
    const bonus = hearts === 3 ? Math.round(base * 0.6 * P.happy) : hearts === 2 ? Math.round(base * 0.2) : 0;
    let tip = 0;
    if (wishOk) tip += Math.round(base * 0.4 * P.tip);
    if (P.recipeFan && tin.recipe) tip = tip * 2 + Math.round(base * 0.3);
    if (hasDecor('armchair')) tip = Math.round(tip * 1.15);
    if (hasDecor('cat')) tip += Math.round(base * 0.1);
    const total = Math.max(0, pay + bonus + tip - prepaid);
    return { score, hearts, pay, bonus, tip, prepaid, total, wishOk, caffClash, parts, wish };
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
    S.nextGuest = guestInterval();
    S.coins += r.total;
    S.stats.served += 1; S.stats.earned += r.total; S.stats.hearts += r.hearts;
    S.served[g.ail] = (S.served[g.ail] || 0) + 1;
    const P = persOf(g);
    gainXp((r.hearts * 2 + (tin.recipe ? 1 : 0)) * (hasDecor('gramophone') ? 1.2 : 1) * (P.xp || 1));
    // Geschenke zufriedener Gäste
    let gift = null;
    if (r.hearts === 3 && P.gift) {
      if (P.gift === 'honey') { S.honey += 1; gift = { i: '🍯', n: 1 }; }
      if (P.gift === 'lemon') { S.lemon += 2; gift = { i: '🍋', n: 2 }; }
      if (P.gift === 'logs') { S.logs += 3; gift = { i: '🪵', n: 3 }; }
      if (P.gift === 'alcohol') { S.alcohol += 1; gift = { i: '🍶', n: 1 }; }
      if (P.gift === 'herbs' && S.board.length) {
        const pid = rnd(S.board); addInv(key(pid, 'fresh'), 3, 1); gift = { pid, n: 3 };
      }
    }
    r.gift = gift;
    if (g.grudge && r.hearts === 3) r.reconciled = true;
    rememberGuest(g, r.hearts, false);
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

  /* ---------------- Aufträge / Orders ---------------- */
  // Kunden bestellen Ware (z. B. 5× Salbei getrocknet) oder Ladungen eines Rezepts – ohne Frist.
  const FORM_VALUE = { dried: 1.6, cut: 2, roasted: 2.2, extract: 4, fermented: 2.6, white: 3, green: 3, oolong: 3.4, black: 3, puerh: 4, matcha: 4.2, smoked: 3.6 };
  function orderOptions() {
    const opts = [];
    const pool = S.board.length ? S.board : Object.keys(S.unlocked);
    pool.forEach(pid => {
      const p = PLANTS[pid];
      if (isCamellia(pid)) {
        const styles = ['white'];
        if (upg('workshop') > 0) styles.push('green', 'black', 'oolong');
        if (upg('workshop') > 0 && S.level >= 6) styles.push('puerh', 'matcha');
        styles.forEach(f => opts.push(key(pid, f)));
        return;
      }
      opts.push(key(pid, 'dried'));
      if (S.level >= 2) opts.push(key(pid, 'cut'));
      if (p.roast && S.level >= 2) opts.push(key(pid, 'roasted'));
      if (p.ferm && upg('workshop') > 0) opts.push(key(pid, 'fermented'));
      if (upg('jars') > 0 && S.level >= 4) opts.push(key(pid, 'extract'));
    });
    return opts;
  }
  function spawnOrder() {
    const P = rnd(PERSONALITIES);
    const o = { id: ++S.orderSeq, name: rnd(GUEST_NAMES), av: rnd(P.av), pers: P.id, items: [], reward: 0, recipe: null };
    const known = Object.keys(S.recipes);
    const openRecipes = S.orders.map(x => x.recipe).filter(Boolean);
    const freeKnown = known.filter(r => !openRecipes.includes(r));
    if (freeKnown.length && Math.random() < 0.25) {
      const rid = rnd(freeKnown), n = 2 + Math.floor(Math.random() * 3);
      o.recipe = rid; o.items.push({ recipe: rid, n });
      o.reward = Math.round(n * (9 + 3 * RECIPES.find(r => r.id === rid).c.length) * (1 + S.level * 0.05));
    } else {
      const taken = S.orders.flatMap(x => x.items.map(i => i.k));
      const opts = orderOptions().filter(k => !taken.includes(k));
      if (!opts.length) return;
      const count = S.level >= 4 && Math.random() < 0.35 ? 2 : 1;
      for (let i = 0; i < count; i++) {
        const k = rnd(opts);
        if (o.items.some(x => x.k === k)) continue;
        const [pid, form] = split(k);
        const n = form === 'extract' ? 1 + Math.floor(Math.random() * 2) : 2 + Math.floor(Math.random() * 5);
        o.items.push({ k, n });
        o.reward += n * TIER_PRICE[PLANTS[pid].tier] * (PLANTS[pid].exotic ? 1.6 : 1) * (FORM_VALUE[form] || 1.5) * 1.5;
      }
      o.reward = Math.round(o.reward * P.pay + 4);
    }
    o.xp = 2 + o.items.length * 2;
    S.orders.push(o);
    emit('order', o); emit('change');
  }
  function tinForRecipe(rid, n) { return S.tins.find(t => t.recipe === rid && t.portions >= n); }
  function canDeliver(o) {
    return o.items.every(it => it.recipe ? !!tinForRecipe(it.recipe, it.n) : (S.inv[it.k] && S.inv[it.k].n >= it.n));
  }
  function deliverOrder(id) {
    const o = S.orders.find(x => x.id === id);
    if (!o || !canDeliver(o)) return false;
    o.items.forEach(it => {
      if (it.recipe) { const t = tinForRecipe(it.recipe, it.n); t.portions -= it.n; if (t.portions <= 0) S.tins = S.tins.filter(x => x !== t); }
      else takeInv(it.k, it.n);
    });
    S.coins += o.reward; S.stats.orders = (S.stats.orders || 0) + 1; S.stats.earned += o.reward;
    gainXp(o.xp);
    S.orders = S.orders.filter(x => x !== o);
    emit('delivered', o); emit('change'); return true;
  }
  function declineOrder(id) { S.orders = S.orders.filter(x => x.id !== id); S.nextOrder = Math.min(S.nextOrder, 60); emit('change'); }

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
    // Gäste: immer nur einer am Tresen, niemand geht ungeduldig
    const canGuests = !offline || upg('apprentice') > 0;
    if (canGuests && S.guests.length === 0) {
      S.nextGuest -= dt;
      if (S.nextGuest <= 0) { spawnGuest(); S.nextGuest = guestInterval(); }
    }
    // Aufträge: bis zu 3 offen, alle paar Minuten ein neuer
    if (S.orders.length < 3) {
      S.nextOrder -= dt;
      if (S.nextOrder <= 0) { spawnOrder(); S.nextOrder = 150 + Math.random() * 120; }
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
    canDeliver, deliverOrder, declineOrder, parseSpec, nearRecipe, hintsShown, hintCost, buyHint, specMatches,
    evalServe, serve, bestTinFor, persOf, prepayAmount, askPrepay, sendAway,
    xpNeed, title, GOALS,
    buy, buyFresh, freshPrice, buySeed, seedPrice, canSeed, toggleBoard, buyUpgrade, buyDecor,
  };
})();
