/* ==========================================================================
   Teale – Lofi-Musik, Kaminknistern, Regen & Geräusche
   Alles live mit WebAudio erzeugt – keine Audiodateien.
   Generative lofi music, fireplace crackle, rain and sound effects.
   ========================================================================== */
'use strict';

const Sound = (() => {
  const PREF = 'teale_audio';
  let ctx = null, master, musicBus, sfxBus, ambBus, noiseBuf, crackleBuf;
  let prefs = { music: true, sfx: true, amb: true, vol: 0.7 };
  try { Object.assign(prefs, JSON.parse(localStorage.getItem(PREF) || '{}')); } catch (e) { }
  const savePrefs = () => { try { localStorage.setItem(PREF, JSON.stringify(prefs)); } catch (e) { } };

  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  // Bandsalat-Leiern (wow & flutter) als langsame Tonhöhendrift
  const wowAt = t => 9 * Math.sin(t * 2 * Math.PI * 0.33) + 3 * Math.sin(t * 2 * Math.PI * 4.1);

  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    ctx = new C();
    master = ctx.createGain(); master.gain.value = prefs.vol;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18; comp.ratio.value = 3;
    master.connect(comp); comp.connect(ctx.destination);

    // Musik: warmer Tiefpass + leichte Sättigung
    musicBus = ctx.createGain(); musicBus.gain.value = prefs.music ? 0.55 : 0;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3200; lp.Q.value = 0.5;
    const sat = ctx.createWaveShaper();
    const curve = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; curve[i] = Math.tanh(x * 1.6) / Math.tanh(1.6); }
    sat.curve = curve;
    musicBus.connect(lp); lp.connect(sat); sat.connect(master);

    sfxBus = ctx.createGain(); sfxBus.gain.value = prefs.sfx ? 0.5 : 0; sfxBus.connect(master);
    ambBus = ctx.createGain(); ambBus.gain.value = prefs.amb ? 0.5 : 0; ambBus.connect(master);


    // Rauschpuffer
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const nd = noiseBuf.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    crackleBuf = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    const cd = crackleBuf.getChannelData(0);
    for (let i = 0; i < cd.length; i++) cd[i] = (Math.random() < 0.0006 ? (Math.random() * 2 - 1) * 0.9 : 0) + (Math.random() * 2 - 1) * 0.012;

    startVinyl();
    startRain();
    startFireBed();
    startMusic();
  }

  /* ---------------- Musik / Lofi ---------------- */
  // Jazzige Akkordfolgen (MIDI), jeweils 4 Takte
  const PROGS = [
    [[53, 57, 60, 64, 67], [52, 55, 59, 62, 64], [50, 53, 57, 60, 64], [48, 52, 55, 59, 62]],  // Fmaj9 Em7 Dm9 Cmaj9
    [[57, 60, 64, 67, 71], [50, 53, 57, 60, 64], [55, 59, 62, 65, 69], [48, 52, 55, 59, 64]],  // Am9 Dm9 G9 Cmaj7
    [[51, 55, 58, 62, 65], [50, 53, 57, 60, 64], [55, 58, 62, 65, 69], [48, 51, 55, 58, 62]],  // Ebmaj9 Dm9 Gm9 Cm9
    [[53, 57, 60, 64, 67], [55, 59, 62, 65, 69], [52, 55, 59, 62, 64], [57, 60, 64, 67, 71]],  // Fmaj9 G9 Em7 Am9
  ];
  const BPM = 72, SPB = 60 / BPM, S16 = SPB / 4;
  let step = 0, bar = 0, prog = 0, nextT = 0, timer = null, melodyOn = true;

  function startMusic() {
    nextT = ctx.currentTime + 0.2;
    timer = setInterval(schedule, 40);
  }
  function schedule() {
    if (!ctx) return;
    const ahead = document.hidden ? 1.6 : 0.2;
    while (nextT < ctx.currentTime + ahead) {
      playStep(step, nextT);
      nextT += S16; // Swing wird pro Note angewendet (swingT)
      step++;
      if (step % 16 === 0) {
        bar++;
        if (bar % 8 === 0) prog = (prog + 1 + Math.floor(Math.random() * (PROGS.length - 1))) % PROGS.length;
      }
    }
  }
  function swingT(s, t) { return (s % 2 === 1) ? t + S16 * 0.18 : t; }

  function playStep(s, t0) {
    if (!prefs.music) return;
    const pos = s % 16;
    const t = swingT(pos, t0);
    const chord = PROGS[prog][bar % 4];
    // Drums
    if (pos === 0 || pos === 10 || (pos === 7 && Math.random() < 0.3)) kick(t, pos === 0 ? 1 : 0.75);
    if (pos === 4 || pos === 12) snare(t, 0.9);
    if ((pos === 15 || pos === 6) && Math.random() < 0.25) snare(t, 0.25);
    if (pos % 2 === 0) hat(t, pos % 4 === 0 ? 0.55 : 0.35 + Math.random() * 0.2);
    else if (Math.random() < 0.2) hat(t, 0.18);
    // Keys
    if (pos === 0) chord.forEach((n, i) => keys(n, t + i * 0.012, SPB * 3.4, 0.11));
    if (pos === 10 && Math.random() < 0.55) chord.slice(1, 4).forEach((n, i) => keys(n + 12, t + i * 0.01, SPB * 1.2, 0.05));
    // Bass
    const root = chord[0] - 24 + (chord[0] - 24 < 28 ? 12 : 0);
    if (pos === 0) bass(root, t, SPB * 1.6);
    if (pos === 6 && Math.random() < 0.6) bass(root + 7, t, SPB * 0.5);
    if (pos === 11) bass(root + (Math.random() < 0.5 ? 12 : 10), t, SPB * 0.6);
    // Melodie (Kalimba)
    if (melodyOn && bar % 8 >= 2 && pos % 2 === 0 && Math.random() < 0.22) {
      const scale = chord.map(n => n + 12).concat([chord[0] + 24, chord[2] + 24]);
      mel(scale[Math.floor(Math.random() * scale.length)], t, SPB * 0.9);
    }
  }

  function keys(m, t, dur, vol) {
    const f = mtof(m);
    const car = ctx.createOscillator(), mod = ctx.createOscillator(), mg = ctx.createGain();
    const g = ctx.createGain(), f2 = ctx.createOscillator(), g2 = ctx.createGain();
    car.type = 'sine'; car.frequency.value = f;
    mod.type = 'sine'; mod.frequency.value = f; mg.gain.setValueAtTime(f * 1.4, t); mg.gain.exponentialRampToValueAtTime(f * 0.15, t + 0.4);
    mod.connect(mg); mg.connect(car.frequency);
    f2.type = 'triangle'; f2.frequency.value = f * 2.001; g2.gain.value = 0.12;
    const w = wowAt(t); car.detune.value = w; f2.detune.value = w;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(vol * 0.35, t + 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    car.connect(g); f2.connect(g2); g2.connect(g); g.connect(musicBus);
    [car, mod, f2].forEach(o => { o.start(t); o.stop(t + dur + 0.05); });
  }
  function bass(m, t, dur) {
    const o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    o.type = 'triangle'; o.frequency.value = mtof(m);
    lp.type = 'lowpass'; lp.frequency.value = 420;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.32, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.12, t + dur * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(lp); lp.connect(g); g.connect(musicBus);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function mel(m, t, dur) {
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), g2 = ctx.createGain();
    o.type = 'sine'; o.frequency.value = mtof(m);
    o2.type = 'sine'; o2.frequency.value = mtof(m) * 3.01; g2.gain.value = 0.18;
    o.detune.value = wowAt(t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(musicBus);
    o.start(t); o2.start(t); o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
  }
  function kick(t, v) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    g.gain.setValueAtTime(0.55 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
    o.connect(g); g.connect(musicBus); o.start(t); o.stop(t + 0.35);
  }
  function noiseHit(t, { vol, type, freq, q, dur }) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; s.playbackRate.value = 0.7 + Math.random() * 0.6;
    f.type = type; f.frequency.value = freq; f.Q.value = q || 0.7;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); return { s, g, f };
  }
  function snare(t, v) {
    const n = noiseHit(t, { vol: 0.22 * v, type: 'bandpass', freq: 1800, q: 0.6, dur: 0.22 });
    n.g.connect(musicBus); n.s.start(t, Math.random()); n.s.stop(t + 0.25);
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = 190; g.gain.setValueAtTime(0.1 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
    o.connect(g); g.connect(musicBus); o.start(t); o.stop(t + 0.12);
  }
  function hat(t, v) {
    const n = noiseHit(t, { vol: 0.05 * v, type: 'highpass', freq: 7500, dur: 0.05 });
    n.g.connect(musicBus); n.s.start(t, Math.random()); n.s.stop(t + 0.07);
  }

  /* ---------------- Atmosphäre ---------------- */
  let fireLevel = 0, fireRumble = null, rainGain = null;
  function startVinyl() {
    const s = ctx.createBufferSource(); s.buffer = crackleBuf; s.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 900;
    const g = ctx.createGain(); g.gain.value = 0.35;
    s.connect(f); f.connect(g); g.connect(musicBus); s.start();
  }
  function startRain() {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = 0.4;
    const f2 = ctx.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = 6000;
    rainGain = ctx.createGain(); rainGain.gain.value = 0.05;
    s.connect(f); f.connect(f2); f2.connect(rainGain); rainGain.connect(ambBus); s.start();
    // Tropfen
    setInterval(() => {
      if (!prefs.amb || document.hidden) return;
      if (Math.random() < 0.5) tone(1800 + Math.random() * 1600, 0.04, { vol: 0.02, slide: -900, bus: ambBus });
    }, 380);
  }
  function startFireBed() {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 260;
    fireRumble = ctx.createGain(); fireRumble.gain.value = 0;
    s.connect(f); f.connect(fireRumble); fireRumble.connect(ambBus); s.start();
    (function crackle() {
      const lvl = fireLevel / 100;
      if (prefs.amb && lvl > 0 && !document.hidden) {
        const n = 1 + Math.floor(Math.random() * 3);
        for (let i = 0; i < n; i++) {
          const t = ctx.currentTime + Math.random() * 0.15;
          const h = noiseHit(t, { vol: (0.05 + Math.random() * 0.25) * lvl, type: 'bandpass', freq: 1200 + Math.random() * 3500, q: 1.5, dur: 0.02 + Math.random() * 0.05 });
          h.g.connect(ambBus); h.s.start(t, Math.random()); h.s.stop(t + 0.1);
        }
      }
      setTimeout(crackle, 80 + Math.random() * (lvl > 0 ? 500 / (0.3 + lvl) : 1500));
    })();
  }
  function setFire(level) {
    fireLevel = level;
    if (fireRumble && ctx) fireRumble.gain.setTargetAtTime(0.25 * level / 100, ctx.currentTime, 0.8);
  }

  /* ---------------- Geräusche / SFX ---------------- */
  function tone(freq, dur, o) {
    o = o || {};
    if (!ctx) return;
    const t = ctx.currentTime + (o.at || 0);
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (o.slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + o.slide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(o.vol || 0.2, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(o.bus || sfxBus);
    osc.start(t); osc.stop(t + dur + 0.03);
  }
  function nz(dur, o) {
    if (!ctx) return;
    const t = ctx.currentTime + (o.at || 0);
    const h = noiseHit(t, { vol: o.vol || 0.2, type: o.type || 'bandpass', freq: o.freq || 1500, q: o.q || 1, dur });
    if (o.sweep) h.f.frequency.exponentialRampToValueAtTime(o.sweep, t + dur);
    h.g.connect(sfxBus); h.s.start(t, Math.random()); h.s.stop(t + dur + 0.05);
  }
  const notes = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
  const sfx = {
    click: () => tone(720, 0.05, { type: 'triangle', vol: 0.12 }),
    pop: () => { tone(380, 0.12, { vol: 0.2, slide: 300 }); nz(0.06, { vol: 0.12, freq: 2500 }); },
    harvest: () => { [0, 2, 4].forEach((n, i) => tone(notes[n], 0.14, { type: 'triangle', vol: 0.12, at: i * 0.06 })); nz(0.15, { vol: 0.1, freq: 3500, type: 'highpass' }); },
    coin: () => { tone(1318, 0.07, { type: 'square', vol: 0.06 }); tone(1760, 0.2, { type: 'square', vol: 0.06, at: 0.07 }); },
    bell: () => { [1568, 2093, 1568].forEach((f, i) => tone(f, 0.5, { vol: 0.07, at: i * 0.11 })); tone(3136, 0.8, { vol: 0.02, at: 0.05 }); },
    pour: () => { nz(0.9, { vol: 0.12, freq: 600, sweep: 2200, q: 0.6 }); for (let i = 0; i < 6; i++) tone(500 + Math.random() * 700, 0.06, { vol: 0.04, slide: 400, at: 0.3 + i * 0.09 }); },
    grind: () => { nz(0.12, { vol: 0.2, freq: 900, q: 2 }); nz(0.08, { vol: 0.12, freq: 3000, q: 2, at: 0.06 }); },
    chop: () => { tone(140, 0.12, { type: 'triangle', vol: 0.25, slide: -60 }); nz(0.08, { vol: 0.25, freq: 1600, q: 0.8 }); },
    log: () => { nz(0.5, { vol: 0.25, freq: 300, sweep: 1800, q: 0.5 }); tone(90, 0.3, { vol: 0.15 }); },
    rustle: () => nz(0.25, { vol: 0.08, freq: 4000, q: 0.5, sweep: 2500 }),
    done: () => { tone(880, 0.12, { type: 'triangle', vol: 0.1 }); tone(1174, 0.2, { type: 'triangle', vol: 0.1, at: 0.08 }); },
    sad: () => { tone(392, 0.25, { type: 'triangle', vol: 0.1, slide: -60 }); tone(311, 0.4, { type: 'triangle', vol: 0.1, at: 0.2, slide: -40 }); },
    hearts: n => { for (let i = 0; i <= n; i++) tone(notes[i * 2] || 1318, 0.2, { type: 'triangle', vol: 0.12, at: i * 0.1 }); },
    discover: () => { [0, 2, 4, 7, 4, 7].forEach((n, i) => tone(notes[n] || 1318, 0.3, { type: 'triangle', vol: 0.1, at: i * 0.09 })); tone(2093, 1.2, { vol: 0.04, at: 0.55 }); },
    level: () => { [0, 4, 7, 12].forEach((n, i) => tone(523.25 * Math.pow(2, n / 12), 0.5, { type: 'triangle', vol: 0.12, at: i * 0.12 })); },
    error: () => tone(200, 0.18, { type: 'triangle', vol: 0.12, slide: -40 }),
  };

  function play(name, arg) {
    if (!ctx || !prefs.sfx) return;
    try { sfx[name] && sfx[name](arg); } catch (e) { }
  }

  function set(k, v) {
    prefs[k] = v; savePrefs();
    if (!ctx) return;
    const t = ctx.currentTime;
    if (k === 'music') musicBus.gain.setTargetAtTime(v ? 0.55 : 0, t, 0.3);
    if (k === 'sfx') sfxBus.gain.setTargetAtTime(v ? 0.5 : 0, t, 0.05);
    if (k === 'amb') ambBus.gain.setTargetAtTime(v ? 0.5 : 0, t, 0.3);
    if (k === 'vol') master.gain.setTargetAtTime(v, t, 0.05);
  }

  return { init, play, set, setFire, get prefs() { return prefs; } };
})();
