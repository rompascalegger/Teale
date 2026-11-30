/* ==========================================================================
   Teale – Gezeichnete Pflanzensymbole (SVG) / Hand-drawn plant icons
   Form je nach Pflanzenteil, Farbe je nach Pflanze, Tönung je nach Verarbeitung.
   ========================================================================== */
'use strict';

const Icons = (() => {
  function hex(c) { c = c.replace('#', ''); return [0, 2, 4].map(i => parseInt(c.substr(i, 2), 16)); }
  function mix(a, b, t) {
    const A = hex(a), B = hex(b);
    return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
  }
  const dark = c => mix(c, '#1e1410', 0.45);

  function tint(color, form) {
    switch (form) {
      case 'dried': return mix(color, '#a08a5a', 0.3);
      case 'cut': return mix(color, '#a08a5a', 0.35);
      case 'roasted': return mix(color, '#4a2a16', 0.6);
      case 'fermented': return mix(color, '#b0502a', 0.6);
      default: return color;
    }
  }

  const SHAPES = {
    leaf: (c, d) => `<path d="M32 6 C50 16 54 40 32 58 C10 40 14 16 32 6Z" fill="${c}" stroke="${d}" stroke-width="2"/>
      <path d="M32 12 L32 54 M32 26 L42 20 M32 34 L22 28 M32 42 L41 36" stroke="${d}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`,
    flower: (c, d) => {
      let s = '';
      for (let i = 0; i < 6; i++) {
        const a = i * 60;
        s += `<ellipse cx="32" cy="17" rx="8" ry="13" fill="${c}" stroke="${d}" stroke-width="1.6" transform="rotate(${a} 32 32)"/>`;
      }
      return s + `<circle cx="32" cy="32" r="7.5" fill="#f2c94c" stroke="${d}" stroke-width="1.6"/>`;
    },
    herb: (c, d) => `<path d="M32 60 C31 44 33 26 32 8" stroke="${d}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      ${[[14, -1], [24, 1], [34, -1], [44, 1]].map(([y, s]) =>
        `<ellipse cx="${32 + s * 9}" cy="${y}" rx="9" ry="5" fill="${c}" stroke="${d}" stroke-width="1.5" transform="rotate(${s * -30} ${32 + s * 9} ${y})"/>`).join('')}
      <ellipse cx="32" cy="8" rx="5" ry="7" fill="${c}" stroke="${d}" stroke-width="1.5"/>`,
    root: (c, d) => `<path d="M22 8 C40 6 46 12 42 22 C38 34 36 46 30 60 C28 46 24 34 20 22 C17 14 18 9 22 8Z" fill="${c}" stroke="${d}" stroke-width="2"/>
      <path d="M24 20 L14 26 M38 28 L48 32 M28 38 L20 44 M34 46 L40 52" stroke="${d}" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M25 16 L37 16 M27 28 L35 28 M29 40 L33 40" stroke="${d}" stroke-width="1.2" opacity=".6"/>`,
    bark: (c, d) => `<rect x="10" y="14" width="44" height="12" rx="6" fill="${c}" stroke="${d}" stroke-width="2"/>
      <rect x="14" y="30" width="40" height="12" rx="6" fill="${c}" stroke="${d}" stroke-width="2"/>
      <rect x="8" y="46" width="38" height="10" rx="5" fill="${c}" stroke="${d}" stroke-width="2"/>
      <path d="M14 20 C18 17 22 23 26 20 M20 36 C24 33 28 39 32 36" stroke="${d}" stroke-width="1.4" fill="none"/>`,
    seed: (c, d) => [[22, 24, -30], [40, 22, 20], [30, 40, 70], [46, 42, -10]].map(([x, y, r]) =>
      `<ellipse cx="${x}" cy="${y}" rx="6" ry="11" fill="${c}" stroke="${d}" stroke-width="1.8" transform="rotate(${r} ${x} ${y})"/>
       <path d="M${x} ${y - 9} L${x} ${y + 9}" stroke="${d}" stroke-width="1.2" transform="rotate(${r} ${x} ${y})"/>`).join(''),
    grain: (c, d) => `<path d="M32 60 L32 10" stroke="${d}" stroke-width="2"/>` +
      [12, 22, 32, 42].map((y, i) => `<ellipse cx="${i % 2 ? 38 : 26}" cy="${y}" rx="6" ry="8" fill="${c}" stroke="${d}" stroke-width="1.6" transform="rotate(${i % 2 ? 30 : -30} ${i % 2 ? 38 : 26} ${y})"/>`).join('') +
      `<ellipse cx="32" cy="8" rx="4.5" ry="7" fill="${c}" stroke="${d}" stroke-width="1.6"/>`,
    fruit: (c, d) => `<circle cx="32" cy="36" r="20" fill="${c}" stroke="${d}" stroke-width="2"/>
      <path d="M32 16 C32 12 34 8 36 6" stroke="${d}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path d="M34 12 C42 4 50 8 48 12 C44 14 38 14 34 12Z" fill="#6a9a4a" stroke="${d}" stroke-width="1.4"/>
      <ellipse cx="24" cy="30" rx="5" ry="3" fill="#fff" opacity=".35"/>`,
    berry: (c, d) => [[24, 40], [40, 40], [32, 26]].map(([x, y]) =>
      `<circle cx="${x}" cy="${y}" r="11" fill="${c}" stroke="${d}" stroke-width="2"/><circle cx="${x - 3}" cy="${y - 4}" r="2.5" fill="#fff" opacity=".4"/>`).join('') +
      `<path d="M32 15 L32 8 M32 10 L38 6" stroke="${d}" stroke-width="2" stroke-linecap="round"/>`,
    peel: (c, d) => `<path d="M10 40 C10 20 30 12 44 18 C56 24 54 40 44 44 C36 47 30 40 34 34" fill="none" stroke="${d}" stroke-width="12" stroke-linecap="round"/>
      <path d="M10 40 C10 20 30 12 44 18 C56 24 54 40 44 44 C36 47 30 40 34 34" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round"/>
      <circle cx="22" cy="26" r="1.4" fill="${d}"/><circle cx="38" cy="19" r="1.4" fill="${d}"/><circle cx="50" cy="32" r="1.4" fill="${d}"/>`,
    bud: (c, d) => `<path d="M32 60 L32 30" stroke="${d}" stroke-width="5" stroke-linecap="round"/>
      <path d="M32 60 L32 30" stroke="${c}" stroke-width="3" stroke-linecap="round"/>
      <path d="M22 30 L42 30 L38 20 L26 20Z" fill="${c}" stroke="${d}" stroke-width="1.8"/>
      <circle cx="32" cy="15" r="7" fill="${mix(c, '#f0c08a', 0.3)}" stroke="${d}" stroke-width="1.8"/>`,
  };

  function shapeFor(p) {
    if (p.id === 'safran') return (c, d) => `<path d="M32 58 C30 40 22 26 16 8 M32 58 C32 40 32 24 32 6 M32 58 C34 40 42 26 48 8" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    if (p.id === 'islaendischmoos') return (c, d) => `<path d="M14 54 C10 40 20 30 16 18 C26 22 28 34 32 26 C34 16 44 14 48 8 C50 22 42 30 50 40 C54 48 44 56 32 56Z" fill="${c}" stroke="${d}" stroke-width="2"/>`;
    return SHAPES[p.part] || SHAPES.leaf;
  }

  /* Spezialdarstellungen für Teestile, Tinktur, Matcha, zerkleinert */
  function special(p, form, c, d) {
    if (form === 'extract') {
      return `<path d="M26 6 L38 6 L38 14 C48 18 52 26 52 36 L52 52 C52 57 48 60 44 60 L20 60 C16 60 12 57 12 52 L12 36 C12 26 16 18 26 14Z" fill="#e8f0ec" stroke="#5a4a3a" stroke-width="2"/>
        <path d="M14 36 L50 36 L50 52 C50 56 47 58 44 58 L20 58 C17 58 14 56 14 52Z" fill="${c}" opacity=".85"/>
        <rect x="24" y="2" width="16" height="7" rx="2" fill="#8a5a3a"/>
        <ellipse cx="22" cy="28" rx="3" ry="6" fill="#fff" opacity=".5"/>`;
    }
    if (form === 'matcha') {
      return `<path d="M8 30 L56 30 C56 46 46 56 32 56 C18 56 8 46 8 30Z" fill="#3a3028" stroke="#1e1410" stroke-width="2"/>
        <ellipse cx="32" cy="30" rx="24" ry="7" fill="#8ac04a" stroke="#1e1410" stroke-width="2"/>
        <path d="M18 29 C24 26 28 33 34 29 C38 26 42 31 46 29" stroke="#c6e68a" stroke-width="2" fill="none"/>`;
    }
    if (form === 'puerh') {
      return `<ellipse cx="32" cy="34" rx="26" ry="20" fill="${STYLES.puerh.col}" stroke="#1e1410" stroke-width="2"/>
        <ellipse cx="32" cy="34" rx="6" ry="4" fill="#1e1410" opacity=".5"/>
        <path d="M14 30 L22 34 M40 26 L48 30 M24 44 L30 46 M38 42 L46 44" stroke="#7a5a3a" stroke-width="2" stroke-linecap="round"/>`;
    }
    if (STYLES[form] && form !== 'fermented') {
      const col = STYLES[form].col, dd = dark(col);
      // gerollte Teeblätter
      return [[20, 24, -20], [40, 20, 30], [28, 42, 60], [44, 42, -40], [16, 44, 10]].map(([x, y, r]) =>
        `<path d="M${x - 9} ${y} C${x - 4} ${y - 7} ${x + 4} ${y - 7} ${x + 9} ${y} C${x + 4} ${y + 5} ${x - 4} ${y + 5} ${x - 9} ${y}Z" fill="${col}" stroke="${dd}" stroke-width="1.5" transform="rotate(${r} ${x} ${y})"/>`).join('') +
        (form === 'white' ? `<circle cx="24" cy="22" r="2" fill="#fff" opacity=".8"/><circle cx="42" cy="44" r="2" fill="#fff" opacity=".8"/>` : '') +
        (form === 'smoked' ? `<path d="M30 14 C26 8 34 6 30 0 M40 14 C36 8 44 6 40 0" stroke="#9a9a9a" stroke-width="2" fill="none" opacity=".7"/>` : '');
    }
    if (form === 'cut') {
      const pcs = [[16, 18], [30, 12], [46, 18], [22, 32], [38, 30], [52, 34], [14, 46], [30, 46], [44, 50], [26, 58]];
      return pcs.map(([x, y], i) => `<path d="M${x - 5} ${y - 3} L${x + 4} ${y - 5} L${x + 6} ${y + 3} L${x - 3} ${y + 5}Z" fill="${i % 3 ? c : mix(c, '#ffffff', 0.15)}" stroke="${d}" stroke-width="1.3" transform="rotate(${i * 37} ${x} ${y})"/>`).join('');
    }
    return null;
  }

  function plant(pid, form, size) {
    const p = PLANTS[pid];
    form = form || 'fresh';
    size = size || 40;
    const c = tint(p.color, form), d = dark(c);
    const body = special(p, form, c, d) || shapeFor(p)(c, d);
    const badge = form === 'roasted' ? `<circle cx="54" cy="54" r="8" fill="#c0502a" stroke="#fff" stroke-width="1.5"/><text x="54" y="58" font-size="10" text-anchor="middle">🔥</text>` : '';
    return `<svg class="picon" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">${body}${badge}</svg>`;
  }

  /* Teedose / Tea tin */
  function tin(colors, size) {
    size = size || 54;
    const c1 = colors[0] || '#8a6a4a', c2 = colors[1] || c1, c3 = colors[2] || c2;
    return `<svg width="${size}" height="${size * 1.15}" viewBox="0 0 64 74" aria-hidden="true">
      <rect x="10" y="12" width="44" height="58" rx="5" fill="#c9a86a" stroke="#5a3e28" stroke-width="2.5"/>
      <rect x="10" y="26" width="44" height="30" fill="${c1}" opacity=".9"/>
      <circle cx="24" cy="41" r="7" fill="${c2}" stroke="#fff" stroke-width="1.5"/>
      <circle cx="40" cy="41" r="7" fill="${c3}" stroke="#fff" stroke-width="1.5"/>
      <rect x="7" y="5" width="50" height="11" rx="4" fill="#8a5a3a" stroke="#5a3e28" stroke-width="2.5"/>
      <rect x="14" y="7" width="10" height="3" rx="1.5" fill="#fff" opacity=".3"/>
    </svg>`;
  }

  return { plant, tin, mix };
})();
