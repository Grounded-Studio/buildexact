/* Home page on a phone or small tablet (up to 960 px): a job builds itself in 3D above the fold (terrace, fence, roof),
   and a line next to the four steps fills while you scroll. Wider screens have the laser and the tape measure: tools.js.
   Drawing: /assets/job3d. Until that is loaded, and if it can't be, the pictures in /assets/hero/3d are shown. */
(function () {
  'use strict';
  var box = document.querySelector('.hx-3d'), small = matchMedia('(max-width:960px)'), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (!box) return;
  var NL = document.documentElement.lang.slice(0, 2) === 'nl', V = '20261230', IMG = '/assets/hero/3d/', IV = '?v=1';
  var post = { k: 'post', w: 10 }, panel = { k: 'panel', w: 180 };
  // The counts are what the calculators on this site give for these sizes.
  var JOBS = [
    { img: 'terrace', n: 1313, what: NL ? 'Terras van 25 m²' : '25 m² patio', unit: NL ? 'stenen' : 'pavers', s: { kind: 'paving', area: 25, w: 20, h: 10, edge: true, pattern: 'straight' } },                         // 5% waste
    { img: 'fence', n: 5, what: NL ? 'Schutting van 7 m' : '7 m fence', unit: NL ? 'palen, 3 schermen' : 'posts, 3 panels', night: true,
      s: { kind: 'fence', post: 10, labels: ['7 m'], lines: [[post, panel, post, panel, post, { k: 'gate', w: 110, dbl: false, beam: 5 }, post, panel, post]] } },
    { img: 'roof', n: 514, what: NL ? 'Dak van 8 m breed' : '8 m wide roof', unit: NL ? 'dakpannen' : 'roof tiles', s: { kind: 'roof', rise: 300, run: 500, width: 8, material: 'tiles', batten: 32 } }                // 10 per m2, 10% waste
  ];
  var stage = box.querySelector('.j3-view'), img = box.querySelector('img'), what = box.querySelector('.j3-what'), count = box.querySelector('.j3-n b'), unit = box.querySelector('.j3-n span'), tabs = box.querySelectorAll('button');
  var view = null, canvas = null, at = 0, seen = false, loading = false, timers = [], turns = 0, raf = 0;

  function later(f, ms) { timers.push(setTimeout(f, ms)); }
  function texts(i) {
    at = i; var j = JOBS[i]; what.textContent = j.what; unit.textContent = j.unit; count.textContent = j.n;
    tabs.forEach(function (b, n) { b.classList.toggle('on', n === i); b.setAttribute('aria-pressed', n === i); b.style.setProperty('--t', '0s'); });
  }
  function counting(ms) {
    var t0 = performance.now(), n = JOBS[at].n; cancelAnimationFrame(raf);
    (function step(t) { var u = Math.min(1, Math.max(0, (t - t0) / ms)); count.textContent = Math.round(n * u); if (u < 1) raf = requestAnimationFrame(step); })(t0);
  }
  function show(i) {
    timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); texts(i); stage.classList.remove('night');
    if (!view) { img.src = IMG + JOBS[i].img + '.webp' + IV; return; }
    canvas.style.opacity = 0;
    later(function () {
      var j = JOBS[i]; view.set(Object.assign({ comma: NL, calm: true }, j.s)); view.setVisible(seen); view.play();
      img.style.opacity = 0; canvas.style.opacity = 1;
      var ms = view.stats().end * 1000, hold = j.night ? 6200 : 3600; counting(ms);
      tabs[i].style.setProperty('--t', (ms + hold) / 1000 + 's'); tabs[i].classList.remove('run'); void tabs[i].offsetWidth; tabs[i].classList.add('run');
      if (j.night) later(function () { stage.classList.add('night'); view.setNight(true); }, ms + 1900);
      later(next, ms + hold);
    }, 320);
  }
  function next() { if (seen && !document.hidden && ++turns < 9) show((at + 1) % JOBS.length); }

  // Parts grow in place here instead of dropping from above, and every job takes at most 4.5 seconds.
  function calm() {
    var S = window.Job3D.scenes;
    ['paving', 'fence', 'roof'].forEach(function (k) {
      var make = S[k]; S[k] = function (K, s) {
        if (!s.calm) return make(K, s);
        var add = K.add, put = K.put;
        K.add = function (m, t, from, dur, kind) { return add(m, t, null, dur, from ? 'pop' : kind); };
        K.put = function (b, c, w, h, d, x, y, z, ry, t, from, dur, kind) { put(b, c, w, h, d, x, y, z, ry, t, null, dur, from ? 'pop' : kind); };
        make(K, s); K.add = add; var o = K.o; if (k === 'paving') o.h = 3.3;      // keep the whole tree in view
        var f = Math.min(1, 4.3 / o.end); o.end *= f;
        o.P.forEach(function (q) { q.t *= f; q.dur *= f; }); o.B.forEach(function (b) { b.n.forEach(function (q) { q.t *= f; q.dur *= f; }); });
      };
    });
  }
  function script(name) { return new Promise(function (ok, no) { var e = document.createElement('script'); e.src = '/assets/job3d/' + name + '?v=' + V; e.onload = ok; e.onerror = no; document.head.appendChild(e); }); }
  function load() {
    if (loading || still || !small.matches) return; loading = true;
    script('three.min.js').then(function () { return script('job3d.js'); }).then(function () { return script('scenes.js'); }).then(function () {
      canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true'); stage.appendChild(canvas); calm(); view = new window.Job3D(canvas); canvas.style.opacity = 0;
      canvas.addEventListener('pointerdown', function () { turns = 9; });       // somebody is turning it: stay on this job
      canvas.addEventListener('webglcontextlost', function () { canvas.remove(); view = null; img.style.opacity = 1; show(at); });
      show(at);
    }).catch(function () { if (canvas) canvas.remove(); view = null; img.style.opacity = 1; });
  }
  tabs.forEach(function (b, i) { b.addEventListener('click', function () { turns = 0; show(i); load(); }); });

  var EV = ['pointerdown', 'touchstart', 'scroll', 'keydown'], used = false, save = navigator.connection && navigator.connection.saveData;
  function use() { used = true; EV.forEach(function (n) { removeEventListener(n, use); }); if (seen && !save) load(); }
  function begin() { EV.forEach(function (n) { addEventListener(n, use, { passive: true }); }); setTimeout(use, 2500); }
  if (document.readyState === 'complete') begin(); else addEventListener('load', begin);
  new IntersectionObserver(function (e) {
    var was = seen; seen = e[e.length - 1].isIntersecting; if (seen && used && !save) load();
    if (view) { view.setVisible(seen); if (seen && !was && turns < 9) show(at); else if (!seen) { timers.forEach(clearTimeout); timers = []; } }
  }, { threshold: .25 }).observe(box);

  // ------------------------------------------------------------------ the line next to the steps
  var list = document.querySelector('.how-steps'), steps = list ? list.querySelectorAll('.how-step') : [], busy = false;
  if (!steps.length) return;
  function line() {
    busy = false; if (!small.matches) return;
    var top = list.getBoundingClientRect().top + 22, len = steps[steps.length - 1].getBoundingClientRect().top + 22 - top, p = Math.min(1, Math.max(0, (innerHeight * .55 - top) / len));
    list.style.setProperty('--len', len + 'px'); list.style.setProperty('--p', p.toFixed(4));
    steps.forEach(function (s) { s.classList.toggle('done', s.getBoundingClientRect().top + 22 - top <= p * len + 1 && innerHeight * .55 > top); });
  }
  function ask() { if (!busy) { busy = true; requestAnimationFrame(line); } }
  list.classList.add('lined'); addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); addEventListener('load', ask); ask();
})();
