// The visitor's job building itself in 3D, under the result of a calculator.
// Drawing: /assets/job3d (the same files as assets/job3d in the app, copy them
// over after a change there). This file only turns the fields of each page into
// sizes (metric) and loads the 3D code when the result comes into view.
(function () {
  const calc = location.pathname.split('/').filter(Boolean).pop() || '';
  const nl = BE.isNl();
  const V = '20261230';
  const v = (id) => BE.v(id, 0);
  const all = (sel) => Array.from(document.querySelectorAll(sel)).map(el => parseFloat(el.value) || 0);
  const chip = (id) => BE.activeChip(id);

  // What to draw, per calculator. null = nothing to show for these inputs.
  const SPECS = {
    fence: () => BE.fenceSpec(),
    tiles: () => ({ kind: 'tiles', area: v('area'), w: v('tileW'), h: v('tileH'), grout: v('groutMm'),
      pattern: chip('patternChips') === 'halfbrick' ? 'halfBrick' : chip('patternChips'), need: ['area', 'w', 'h'] }),
    paving: () => ({ kind: 'paving', area: v('area'), w: v('stoneW'), h: v('stoneH'), edge: BE.checked('edge'),
      pattern: { block: 'straight', halfbrick: 'halfBrick' }[chip('patternChips')] || chip('patternChips'), need: ['area', 'w', 'h'] }),
    area: () => {
      const r = BE.listValues('shapes').find(s => s.type === 'rect' && !s.minus && s.x > 0 && s.y > 0);
      return r && { kind: 'area', l: r.x, w: r.y };
    },
    volume: () => {
      const s = BE.listValues('shapes').find(q => (q.type === 'cyl' ? q.x > 0 && q.y > 0 : q.x > 0 && q.y > 0 && q.z > 0));
      return s && (s.type === 'cyl' ? { kind: 'columns', dia: s.x * 100, h: s.y, n: 1 } : { kind: 'volume', l: s.x, w: s.y, h: s.z });
    },
    bricks: () => ({ kind: 'brick', l: v('length'), h: v('height'), perM2: v('perM2'), need: ['l', 'h', 'perM2'],
      ops: all('.o-w').map((w, i) => ({ w, h: all('.o-h')[i] })) }),
    'wall-area': () => {
      const room = chip('modeChips') !== 'walls';
      const wall = room ? { l: v('rl'), h: v('rh') } : BE.listValues('walls').find(w => w.l > 0 && w.h > 0);
      if (!wall) return null;
      const open = v('doors') * v('doorSize') + BE.listValues('wins').reduce((a, w) => a + w.w * w.h * Math.max(w.n, 0), 0);
      // One wall is drawn; it gets its share of the openings.
      const total = room ? 2 * (v('rl') + v('rw')) * v('rh') : BE.listValues('walls').reduce((a, w) => a + w.l * w.h, 0);
      return { kind: 'wall', l: wall.l, h: wall.h, open: total > 0 ? open * wall.l * wall.h / total : 0, need: ['l', 'h'] };
    },
    paint: () => ({ kind: 'paint', area: v('area'), coats: v('coats'), primer: BE.checked('primer'), need: ['area'] }),
    plaster: () => ({ kind: 'plaster', area: Math.max(v('area') - v('openings'), 0), mm: v('mm'), need: ['area', 'mm'] }),
    drywall: () => ({ kind: 'drywall', mode: { wall: 'wallClad' }[chip('modeChips')] || chip('modeChips') || 'ceiling',
      area: v('area'), bw: v('boardW'), bh: v('boardH'), two: BE.checked('twoLayers'), len: v('wallLen'), wh: v('boardH'),
      stud: v('studSpacing'), need: ['area', 'bw', 'bh'] }),
    insulation: () => ({ kind: 'insulation', area: v('area'), layers: all('.l-thick'), need: ['area'] }),
    sheets: () => ({ kind: 'sheets', l: v('l'), w: v('w'), sl: v('sl'), sw: v('sw'), need: ['l', 'w', 'sl', 'sw'] }),
    flooring: () => ({ kind: 'flooring', l: v('l'), w: v('w'), roll: v('roll'), need: ['l', 'w', 'roll'] }),
    perimeter: () => {
      if (chip('modeChips') !== 'sides') return { kind: 'perimeter', l: v('length'), w: v('width'), need: ['l', 'w'] };
      return { kind: 'linear', l: BE.listValues('sides').reduce((a, s) => a + s.len, 0), need: ['l'] };
    },
    linear: () => ({ kind: 'linear', l: BE.listValues('segs').reduce((a, s) => a + s.len * Math.max(s.n, 1), 0), need: ['l'] }),
    concrete: () => ({ kind: 'concrete', l: v('length'), w: v('width'), d: v('depth'), rebar: v('rebar') > 0, form: BE.checked('formwork'), need: ['l', 'w', 'd'] }),
    excavation: () => (chip('shapeChips') === 'round'
      ? { kind: 'excavation', l: v('dia'), w: v('dia'), d: v('d'), swell: v('swell'), round: true, need: ['l', 'd'] }
      : { kind: 'excavation', l: v('l'), w: v('w'), d: v('d'), swell: v('swell'), need: ['l', 'w', 'd'] }),
    'round-column': () => ({ kind: 'columns', dia: v('dia'), h: v('h'), n: Math.max(v('n'), 1), need: ['dia', 'h'] }),
    tank: () => {
      const shape = chip('shapeChips') || 'upright', lv = v('level');
      const fill = (top) => (lv > 0 && top > 0 ? Math.min(lv / top, 1) * 100 : 100);
      if (shape === 'box') return { kind: 'tank', l: v('bl'), w: v('bw'), rh: v('bh'), fill: fill(v('bh')), need: ['l', 'w', 'rh'] };
      const lying = shape === 'lying';
      return { kind: 'tank', dia: v('dia'), h: v('len'), lying, fill: fill(lying ? v('dia') : v('len')), need: ['dia', 'h'] };
    },
    wood: () => {
      const mode = chip('modeChips');
      if (mode === 'planks') {
        const each = v('pL') * v('pW') * v('pT') / 1e6;
        return each > 0 && v('target') > 0 ? { kind: 'wood', n: Math.ceil(v('target') / each - 1e-9), l: v('pL'), w: v('pW') / 1000, h: v('pT') / 1000 } : null;
      }
      if (mode === 'beams') return { kind: 'wood', n: v('bCount'), l: v('bLen'), w: v('bW') / 1000, h: v('bH') / 1000, need: ['n', 'l', 'w', 'h'] };
      return { kind: 'wood', l: v('vl'), w: v('vw'), h: v('vh'), need: ['l', 'w', 'h'] };
    },
    steel: () => {
      const s = { kind: 'steel', d: v('d'), l: v('l'), n: v('n'), pl: v('pl'), pw: v('pw'), pt: v('pt') };
      return (s.d > 0 && s.l > 0 && s.n > 0) || (s.pl > 0 && s.pw > 0 && s.pt > 0) ? s : null;
    },
    stairs: () => {
      const h = v('height');
      return { kind: 'stairs', h, steps: v('riser') > 0 ? Math.max(1, Math.round(h * 100 / v('riser'))) : 0, tread: v('tread'), width: v('swidth'),
        shape: { L: 'lShape', U: 'uShape' }[chip('shapeChips')] || 'straight', stringers: v('stringers'),
        risers: BE.checked('includeRisers'), rail: BE.checked('handrail'), need: ['h', 'steps', 'tread', 'width'] };
    },
    roof: () => ({ kind: 'roof', rise: v('rise'), run: v('run'), width: v('rwidth'), material: chip('materialChips') || 'tiles', batten: v('batten'), need: ['run', 'rise'] }),
    drilling: () => {
      const mode = chip('modeChips') || 'coreDrill';
      if (mode !== 'coreDrill') return { kind: 'drill', saw: v('sawLen'), depth: v('sawDepth'), floor: mode === 'floorSaw', need: ['saw', 'depth'] };
      const t = all('.h-depth'), n = all('.h-count');
      const holes = all('.h-dia').map((d, i) => ({ d, t: t[i], n: n[i] })).filter(h => h.d > 0 && h.t > 0 && h.n > 0);
      return holes.length ? { kind: 'drill', holes } : null;
    },
  };
  const LOOKS = calc === 'fence' ? { wood: nl ? 'Hout' : 'Wood', concrete: nl ? 'Hout-beton' : 'Wood-concrete', dark: nl ? 'Antraciet' : 'Dark grey' } : null;

  const card = document.querySelector('.calc-result');
  const hero = card && card.querySelector('.result-hero');
  if (!SPECS[calc] || !hero || !window.IntersectionObserver) return;

  // Only pages with these fields have the metric/imperial switch.
  const imp = () => BE.imp() && !!document.querySelector('.unit-toggle');
  function spec() {
    let s = null;
    try { s = SPECS[calc](); } catch (e) { console.error(e); }
    if (!s || (s.need || []).some(k => !(s[k] > 0))) return null;
    delete s.need;
    s.imp = imp(); s.comma = nl;
    if (LOOKS) s.mat = look;
    return s;
  }

  let look = 'wood', view = null, sent = '', pending = false, seen = false, night = false, loading = false, timer = 0;
  const box = document.createElement('div');
  box.className = 'job3d';
  box.hidden = true;
  box.innerHTML =
    `<canvas role="img" aria-label="${nl ? 'Je klus in 3D' : 'Your job in 3D'}"></canvas><div class="job3d-bar">` +
    (LOOKS ? '<div class="chips">' + Object.keys(LOOKS).map(k => `<button type="button" class="chip${k === look ? ' active' : ''}" data-look="${k}">${LOOKS[k]}</button>`).join('') + '</div>'
      : `<span class="job3d-hint">${nl ? 'Sleep om te draaien' : 'Drag to turn'}</span>`) +
    `<span class="job3d-btns"><button type="button" data-do="night" aria-pressed="false">${nl ? 'Avond' : 'Evening'}</button>` +
    `<button type="button" data-do="play">${nl ? 'Bouw opnieuw' : 'Build again'}</button></span></div>`;
  hero.insertAdjacentElement('afterend', box);
  const canvas = box.querySelector('canvas');

  const open = () => card.hasAttribute('data-ready') || card.dataset.noLock === 'true';

  function update() {
    if (!box.isConnected) return;
    const s = open() ? spec() : null;
    box.hidden = !s;
    if (!s) { sent = ''; return; }
    const txt = JSON.stringify(s);
    if (!view || txt === sent) return;
    sent = txt;
    try { view.set(s); view.setNight(night); } catch (e) { fail(e); return; }
    pending = true;
    play();
  }
  function play() {
    if (!view || !seen || !pending) return;
    pending = false;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) view.play();
  }
  function fail(e) { console.warn('3D view unavailable', e); box.remove(); }

  function script(name) {
    return new Promise((ok, no) => {
      const el = document.createElement('script');
      el.src = '/assets/job3d/' + name + '?v=' + V;
      el.onload = ok; el.onerror = () => no(new Error(name));
      document.head.appendChild(el);
    });
  }
  async function load() {
    if (loading) return;
    loading = true;
    try {
      await script('three.min.js'); await script('job3d.js'); await script('scenes.js');
      view = new window.Job3D(canvas);
    } catch (e) { fail(e); return; }
    view.setVisible(seen);
    update();
  }

  // The 3D code is big: fetch it once the box is on screen and the page is in
  // use (or has been open for a while), so the page itself stays quick.
  let inUse = false;
  const EVENTS = ['pointerdown', 'pointermove', 'touchstart', 'keydown', 'scroll'];
  function use() { inUse = true; EVENTS.forEach(n => window.removeEventListener(n, use)); if (seen) load(); }
  EVENTS.forEach(n => window.addEventListener(n, use, { passive: true }));
  window.addEventListener('load', () => setTimeout(use, 4000));

  new IntersectionObserver((es) => {
    seen = es[es.length - 1].isIntersecting;
    if (seen && inUse) load();
    if (view) { view.setVisible(seen); play(); }
  }, { threshold: 0.35 }).observe(box);

  const later = () => { clearTimeout(timer); timer = setTimeout(update, view ? 450 : 0); };
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    e.stopPropagation();
    if (b.dataset.look) {
      look = b.dataset.look;
      box.querySelectorAll('[data-look]').forEach(q => q.classList.toggle('active', q === b));
      update();
    } else if (view && b.dataset.do === 'play') view.play();
    else if (b.dataset.do === 'night') {
      night = !night; b.setAttribute('aria-pressed', night); b.textContent = night ? (nl ? 'Overdag' : 'Daytime') : (nl ? 'Avond' : 'Evening');
      if (view) view.setNight(night);
    }
  });
  const form = document.querySelector('form.calc-form') || document.querySelector('.calc-form');
  if (form) ['input', 'change', 'click'].forEach(n => form.addEventListener(n, later));
  new MutationObserver(later).observe(card, { attributes: true, attributeFilter: ['data-ready'] });
  document.addEventListener('DOMContentLoaded', () => setTimeout(update, 0));
})();
