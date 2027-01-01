/* Home page: a laser measures the wall behind the phone and it gets tiled (the same 25 m2 as on the screen), you can draw
   your own surface, a tape measure follows while you scroll and a spirit level closes the page. No libraries.
   Up to 960 px wide only the spirit level is used; there hero3d.js shows a job in 3D instead. */
(function () {
  'use strict';
  var hero = document.querySelector('.hx'), vis = document.querySelector('.hx-visual'), phone = vis && vis.querySelector('.phone'), band = document.querySelector('.cta-band'); if (!hero || !phone) return;
  var still = matchMedia('(prefers-reduced-motion:reduce)').matches, NL = document.documentElement.lang.slice(0, 2) === 'nl', DPR = Math.min(window.devicePixelRatio || 1, 2), TAU = Math.PI * 2, narrow = matchMedia('(max-width:960px)'), now = 0, start = 0;
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function num(v, d) { var s = v.toFixed(d); return NL ? s.replace('.', ',') : s; }
  function back(t) { t = cl(t, 0, 1) - 1; return 1 + 2.500 * t * t * t + 1.500 * t * t; }
  function ease(t) { t = cl(t, 0, 1); return 1 - Math.pow(1 - t, 3); }
  function tiles(m2) { return Math.ceil(m2 / .36 * 1.100 - 1e-6); }   // 60 x 60 cm, 10% cut waste: the same sum as in the app
  var m = { x: 0, y: 0, t: -99, over: false };

  // ------------------------------------------------------------------ the wall
  var cv = document.createElement('canvas'), g = cv.getContext('2d'), hb = { left: 0, top: 0, width: 1, height: 1 }, wall = null, U = 96, dev = { x: 0, y: 0, a: -1, r: 1 }, mine = null, waves = [], drawn = false, card = hero.querySelector('.hx-f3');
  cv.className = 'bt-cv'; cv.setAttribute('aria-hidden', 'true'); hero.insertBefore(cv, hero.firstChild); hero.classList.add('bt-on');
  function shade(i, j) { var s = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453; return s - Math.floor(s); }
  function Wall(x, y, w, h) { this.x = x; this.y = y; this.w = w; this.h = h; this.born = {}; this.lift = {}; this.gone = 0; }
  Wall.prototype.each = function (f) { var s = U * .6, c = Math.ceil(this.w / s - .02), r = Math.ceil(this.h / s - .02), i, j; for (j = 0; j < r; j++) for (i = 0; i < c; i++) f.call(this, i, j, this.x + i * s, this.y + this.h - (j + 1) * s, s); };
  Wall.prototype.paint = function (time, mx, my, live) {
    var me = this; g.save(); g.shadowColor = 'rgba(15,42,102,.16)'; g.shadowBlur = 26; g.shadowOffsetY = 12; g.fillStyle = 'rgba(178,194,220,' + (.62 * ease(time * 2.500) * (1 - this.gone)).toFixed(3) + ')'; g.fillRect(this.x, this.y, this.w, this.h); g.restore();
    g.save(); g.beginPath(); g.rect(this.x - 8, this.y - 14, this.w + 16, this.h + 22); g.clip();
    this.each(function (i, j, x, y, s) {
      var key = i + '_' + j, b = me.born[key]; if (b === undefined) return; var q = (time - b) / .42; if (q <= 0) return; var k = back(q) * (1 - me.gone), top = Math.max(y, me.y), right = Math.min(x + s, me.x + me.w), w = right - x, h = y + s - top; if (w < 2 || h < 2) return;
      var cx = x + w / 2, cy = top + h / 2, to = 0; if (live) to = Math.pow(cl(1 - Math.hypot(mx - cx, my - cy) / (s * 2.100), 0, 1), 1.500); waves.forEach(function (v) { var d = Math.hypot(cx - v.x, cy - v.y) - (time - v.t) * 520; if (Math.abs(d) < 60) to = Math.max(to, (1 - Math.abs(d) / 60) * cl(1.300 - (time - v.t), 0, 1)); });
      var l = me.lift[key] || 0; l += (to - l) * .2; me.lift[key] = l; var v = shade(i, j), base = [250 - v * 17 - l * 34, 251 - v * 13 - l * 13, 254 - v * 7], up = l * 7 + (1 - Math.min(1, q)) * 34, gap = U * .011 + .5;
      g.save(); g.translate(cx, cy - up); g.scale(k * (1 + l * .035), k * (1 + l * .035)); g.rotate((1 - Math.min(1, q)) * (v - .5) * .7); g.globalAlpha = cl(q * 3, 0, 1) * (1 - me.gone); var W = w / 2 - gap, H = h / 2 - gap;
      if (l > .03 || q < 1) { g.shadowColor = 'rgba(15,42,102,' + (.12 + l * .2).toFixed(2) + ')'; g.shadowBlur = 6 + up; g.shadowOffsetY = 2 + up; }
      g.fillStyle = 'rgb(' + base.map(Math.round).join() + ')'; g.fillRect(-W, -H, 2 * W, 2 * H); g.shadowColor = 'transparent';
      var sh = g.createLinearGradient(-W, -H, W, H); sh.addColorStop(0, 'rgba(255,255,255,.75)'); sh.addColorStop(.5, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(120,145,190,.17)'); g.fillStyle = sh; g.fillRect(-W, -H, 2 * W, 2 * H);
      g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(-W, -H, 2 * W, 1.500); g.fillRect(-W, -H, 1.500, 2 * H); g.fillStyle = 'rgba(100,125,170,.30)'; g.fillRect(-W, H - 1.500, 2 * W, 1.500); g.fillRect(W - 1.500, -H, 1.500, 2 * H); g.restore();
    });
    if (live) { g.beginPath(); g.rect(this.x, this.y, this.w, this.h); g.clip(); var r = g.createRadialGradient(mx, my - 20, 0, mx, my - 20, 190); r.addColorStop(0, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(mx - 190, my - 210, 380, 380); }
    g.restore();
  };
  function pill(x, y, txt, turn, dark, al) {
    g.save(); g.globalAlpha = al === undefined ? 1 : al; g.translate(x, y); if (turn) g.rotate(-Math.PI / 2); g.font = '700 13px Inter, system-ui, sans-serif'; var w = g.measureText(txt).width + 16; g.fillStyle = dark ? '#1D4ED8' : 'rgba(255,255,255,.95)'; g.shadowColor = 'rgba(15,42,102,.22)'; g.shadowBlur = 8; g.shadowOffsetY = 2; g.beginPath(); rr(-w / 2, -12, w, 24, 8); g.fill(); g.shadowColor = 'transparent'; g.fillStyle = dark ? '#fff' : '#1D4ED8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, .5); g.restore();
  }
  function rr(x, y, w, h, r) { g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function dim(x0, y0, x1, y1, q, al) {   // a dimension line with little end strokes
    if (q <= 0) return; var x = x0 + (x1 - x0) * q, y = y0 + (y1 - y0) * q, v = Math.abs(x1 - x0) < 1; g.save(); g.globalAlpha = al === undefined ? 1 : al; g.strokeStyle = '#2563EB'; g.lineWidth = 1.600; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x, y); [[x0, y0], [x, y]].forEach(function (p) { if (v) { g.moveTo(p[0] - 6, p[1]); g.lineTo(p[0] + 6, p[1]); } else { g.moveTo(p[0], p[1] - 6); g.lineTo(p[0], p[1] + 6); } }); g.stroke(); g.restore();
  }
  function lay(w, from, span) { var s = U * .6, far = w.w / s + w.h / s; w.each(function (i, j) { if (w.born[i + '_' + j] === undefined) w.born[i + '_' + j] = from + (i + j + shade(j, i) * 1.500) / far * span; }); }
  function place() {
    hb = hero.getBoundingClientRect(); var w = Math.round(hb.width * DPR), h = Math.round(hb.height * DPR); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    var p = phone.getBoundingClientRect(), room = Math.min(vis.parentNode.getBoundingClientRect().right + 18, hb.left + hb.width - 4) - (p.left + p.width / 2), small = innerWidth < 900; U = cl(Math.min(room * 2 - 44, small ? hb.width - 60 : 490), 250, 490) / 5;
    var cx = p.left + p.width / 2 - hb.left, cy = p.top + p.height / 2 - hb.top, old = wall; wall = new Wall(cx - 2.500 * U, cy - 2.500 * U - 6, 5 * U, 5 * U); if (old) wall.born = old.born; else lay(wall, still ? -9 : 1.300, 1.900);
    dev.x = Math.max(cx - p.width / 2 - 46, 34); dev.y = p.bottom - hb.top - 30;
  }
  function device(tx, ty, on, dot) {
    var a = Math.atan2(ty - dev.y, tx - dev.x), d = Math.atan2(Math.sin(a - dev.a), Math.cos(a - dev.a)); dev.a += d * .22; var c = Math.cos(dev.a), s = Math.sin(dev.a), L = 31, bx = dev.x + c * L, by = dev.y + s * L, r = Math.hypot(tx - dev.x, ty - dev.y), ex = dev.x + c * r, ey = dev.y + s * r;
    if (on > 0 && r > L + 6) { [[7, .10], [3.200, .28], [1.300, .95]].forEach(function (w) { g.globalAlpha = w[1] * on; g.strokeStyle = '#EF4444'; g.lineWidth = w[0]; g.beginPath(); g.moveTo(bx, by); g.lineTo(ex, ey); g.stroke(); }); if (dot) { var q = g.createRadialGradient(ex, ey, 0, ex, ey, 15); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.22, 'rgba(239,68,68,.95)'); q.addColorStop(1, 'rgba(239,68,68,0)'); g.fillStyle = q; g.fillRect(ex - 15, ey - 15, 30, 30); } g.globalAlpha = 1; }
    g.save(); g.translate(dev.x, dev.y); g.fillStyle = 'rgba(15,23,42,.13)'; g.beginPath(); g.ellipse(0, 33, 30, 5, 0, 0, TAU); g.fill(); g.strokeStyle = '#475569'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 4); g.lineTo(-17, 31); g.moveTo(0, 4); g.lineTo(17, 31); g.moveTo(0, 4); g.lineTo(0, 30); g.stroke();
    g.rotate(dev.a); if (c < 0) g.scale(1, -1); var k = g.createLinearGradient(0, -15, 0, 15); k.addColorStop(0, '#3B82F6'); k.addColorStop(1, '#1D4ED8'); g.fillStyle = '#0F172A'; g.beginPath(); rr(-31, -15, 62, 30, 9); g.fill(); g.fillStyle = k; g.beginPath(); rr(-27, -11.500, 48, 23, 6); g.fill(); g.fillStyle = '#D9F99D'; g.beginPath(); rr(-20, -7, 25, 14, 3); g.fill(); g.fillStyle = '#365314'; g.fillRect(-16, -2.500, 12, 2); g.fillRect(-16, 1.500, 17, 2); g.fillStyle = '#F59E0B'; g.beginPath(); g.arc(13, 0, 4, 0, TAU); g.fill(); g.fillStyle = '#EF4444'; g.beginPath(); g.arc(30, 0, 3, 0, TAU); g.fill(); g.restore();
  }
  function paint() {
    if (narrow.matches) return;
    var t = still ? 99 : now - start, mx = m.x - hb.left, my = m.y - hb.top, live = !still && m.over && now - m.t < 5, w = wall; g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, hb.width, hb.height); waves = waves.filter(function (v) { return t - v.t < 1.400; });
    w.paint(t, mx, my, live && !mine); var h = ease((t - .35) / .5), b = ease((t - .8) / .5); dim(w.x + w.w + 13, w.y + w.h, w.x + w.w + 13, w.y, h); dim(w.x, w.y - 13, w.x + w.w, w.y - 13, b);
    if (h > .9) pill(w.x + w.w + 13, w.y + w.h * .47, num(5, 2) + ' m', true); if (b > .9 && phone.getBoundingClientRect().left - hb.left - w.x > 58) pill(w.x + Math.max(33, w.w * .1), w.y - 13, num(5, 2) + ' m');
    if (card && t > 3.300) card.classList.add('on');
    if (mine) {
      if (!mine.held && t - mine.end > 3.600) mine.wall.gone += .06; var q = mine.wall, al = 1 - q.gone; if (al <= 0) mine = null; else if (q.w > 12 && q.h > 12) { q.paint(t, mx, my, live && !mine.held); dim(q.x, q.y - 12, q.x + q.w, q.y - 12, 1, al); dim(q.x + q.w + 12, q.y + q.h, q.x + q.w + 12, q.y, 1, al); pill(q.x + q.w / 2, q.y - 12, num(q.w / U, 2) + ' m', false, false, al); pill(q.x + q.w + 12, q.y + q.h / 2, num(q.h / U, 2) + ' m', true, false, al); var m2 = q.w / U * q.h / U; pill(q.x + q.w / 2, q.y + q.h + 21, num(m2, 1) + ' m² = ' + tiles(m2) + (NL ? ' tegels' : ' tiles'), false, true, al); }
    }
    if (still) return; var tx, ty, on = 1, dot = true;
    if (live) { tx = mx; ty = my; } else if (t < .9) { tx = w.x + w.w; ty = w.y + w.h - w.h * h; } else if (t < 1.700) { tx = w.x + w.w * b; ty = w.y; } else { var k = Math.floor(t / 3.600) % 3, f = [[0, .06], [.12, 0], [0, .6]][k]; tx = w.x + w.w * f[0]; ty = w.y + w.h * f[1]; on = cl((t % 3.600 - .7) * 4, 0, 1) * cl((3.300 - t % 3.600) * 4, 0, 1); }
    device(tx, ty, on, dot); if (live && !(mine && mine.held)) { var r = Math.hypot(tx - dev.x, ty - dev.y) / U, P = phone.getBoundingClientRect(), left = mx > hb.width - 230 || mx > P.left - hb.left - 190 && mx < P.right - hb.left; pill(mx + (left ? -52 : 52), my - 24, num(r, 2) + ' m', false, true); if (!drawn && innerWidth > 900 && m.free && mx < w.x - 175) pill(mx + (left ? -86 : 86), my + 26, NL ? 'Sleep en teken een vlak' : 'Drag to draw a surface'); }
  }

  // ------------------------------------------------------------------ drawing your own surface
  function free(e) { return !(e.target.closest && e.target.closest('h1,p,a,button,li,.badge,.phone,.hx-float')); }
  hero.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return; m.x = e.clientX; m.y = e.clientY; m.t = performance.now() / 1000; m.over = true; m.free = free(e); if (mine && mine.held) { var q = mine.wall, x = cl(e.clientX - hb.left, 4, hb.width - 4), y = cl(e.clientY - hb.top, 26, hb.height - 4); q.x = Math.min(x, mine.x); q.y = Math.min(y, mine.y); q.w = Math.abs(x - mine.x); q.h = Math.abs(y - mine.y); lay(q, now - start, .12); } wake();
  }, { passive: true });
  hero.addEventListener('pointerleave', function () { m.over = false; });
  hero.addEventListener('pointerdown', function (e) {
    hb = hero.getBoundingClientRect(); var x = e.clientX - hb.left, y = e.clientY - hb.top; if (still) return; if (x > wall.x && x < wall.x + wall.w && y > wall.y && y < wall.y + wall.h) waves.push({ x: x, y: y, t: now - start }); wake();
    if (e.pointerType !== 'mouse' || e.button || !free(e)) return; e.preventDefault(); mine = { x: x, y: y, held: true, end: 0, wall: new Wall(x, y, 0, 0) }; hero.classList.add('bt-draw');
  });
  addEventListener('pointerup', function () { if (mine && mine.held) { mine.held = false; mine.end = now - start; if (mine.wall.w < 14 || mine.wall.h < 14) mine = null; else drawn = true; } hero.classList.remove('bt-draw'); });

  // ------------------------------------------------------------------ the tape measure next to the page
  var tape = null, CM = 6;
  function tapeMake() {
    var from = document.querySelector('.strip') || hero, c = document.querySelector('.hx .container').getBoundingClientRect(), gut = c.left + 24; if (!band) return; if (tape) { tape.el.remove(); tape.hook.remove(); tape.box.remove(); } if (narrow.matches) { tape = null; return; }
    var big = gut >= 58, w = big ? 30 : 9, B = big ? 54 : 21, x = big ? Math.min(gut / 2, 90) : 12, y0 = Math.round(from.getBoundingClientRect().bottom + scrollY) + 10, b = band.getBoundingClientRect(), y1 = b.top + scrollY + b.height / 2, el = document.createElement('div'), hook = document.createElement('div'), box = document.createElement('div'), len = y1 - y0, i, h = '';
    var tick = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="60"><g stroke="#1E293B" stroke-width="1.200">'; for (i = 0; i < 10; i++) { var L = i === 0 ? (big ? 8 : 9) : i === 5 ? (big ? 8 : 5) : (big ? 5 : 3); tick += '<path d="M0 ' + (i * CM + .6) + 'h' + L + (big ? 'M' + w + ' ' + (i * CM + .6) + 'h-' + L : '') + '"/>'; } tick += '</g></svg>';
    if (big) for (i = 1; i * 10 * CM < len; i++) h += '<b' + (i % 10 ? '' : ' class="m"') + ' style="top:' + (i * 10 * CM - 5) + 'px">' + (i % 10 ? i * 10 : i / 10 + 'm') + '</b>';
    el.className = 'bt-tape'; el.style.cssText = 'width:' + w + 'px;height:0;transform:translate(' + (x - w / 2) + 'px,' + y0 + 'px)'; el.innerHTML = '<i style="height:' + len + 'px;background-image:url(&quot;data:image/svg+xml,' + encodeURIComponent(tick).replace(/'/g, '%27') + '&quot;)"></i>' + h; hook.className = 'bt-hook'; hook.style.cssText = 'left:' + (x - w / 2 - 4) + 'px;top:' + (y0 - 5) + 'px;width:' + (w + 8) + 'px';
    box.className = 'bt-case'; box.style.width = box.style.height = B + 'px'; [el, hook, box].forEach(function (e) { e.setAttribute('aria-hidden', 'true'); document.body.appendChild(e); });
    box.innerHTML = '<svg viewBox="0 0 54 54"><defs><linearGradient id="btc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3B82F6"/><stop offset="1" stop-color="#1E40AF"/></linearGradient></defs><rect width="54" height="54" rx="15" fill="#0F172A"/><rect x="3.500" y="3.500" width="47" height="47" rx="12" fill="url(#btc)"/><path d="M8 9Q27 3 46 9" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".35" fill="none"/><g class="w"><circle cx="27" cy="21" r="12.500" fill="#0F172A"/><circle cx="27" cy="21" r="9.500" fill="#FFD84A"/><g stroke="#0F172A" stroke-width="2"><path d="M27 12v18M19.200 16.500l15.600 9M19.200 25.500l15.600-9"/></g><circle cx="27" cy="21" r="3.200" fill="#0F172A"/></g><rect x="9" y="36.500" width="36" height="11.500" rx="3.500" fill="#0F172A"/><text x="27" y="45.300" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="9.500" font-weight="800" fill="#D9F99D"></text></svg>';
    var keep = tape; tape = { el: el, hook: hook, box: box, wheel: box.querySelector('.w'), txt: box.querySelector('text'), x: x, B: B, y0: y0, y1: y1, p: keep ? cl(keep.p, 0, len) : 0, v: 0, h: document.documentElement.scrollHeight, W: innerWidth }; tapeShow();
  }
  function tapeShow() { var t = tape; t.el.style.height = Math.max(0, t.p) + 'px'; t.box.style.transform = 'translate(' + (t.x - t.B / 2) + 'px,' + (t.y0 + t.p - 6).toFixed(1) + 'px)'; t.wheel.setAttribute('transform', 'rotate(' + (t.p * 2.200 % 360).toFixed(1) + ' 27 21)'); var s = num(t.p / CM / 100, 2) + ' m'; if (t.s !== s) t.txt.textContent = t.s = s; }
  function tapeStep(dt) {
    if (!tape) return false; var t = tape, to = cl(scrollY + innerHeight * .56 - t.y0, 0, t.y1 - t.y0 - t.B / 2); t.v += ((to - t.p) * 95 - t.v * 15) * dt; t.p = Math.max(0, t.p + t.v * dt); if (Math.abs(to - t.p) < .3 && Math.abs(t.v) < 2) { if (t.p !== to) { t.p = to; t.v = 0; tapeShow(); } return false; } tapeShow(); return true;
  }

  // ------------------------------------------------------------------ the spirit level at the end
  var lev = null;
  function levelMake() {
    var e = document.createElement('div'); e.className = 'bt-level'; e.setAttribute('aria-hidden', 'true');
    e.innerHTML = '<svg viewBox="0 0 330 78"><defs><linearGradient id="btl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE372"/><stop offset=".5" stop-color="#FFCB2E"/><stop offset="1" stop-color="#E9A90C"/></linearGradient><linearGradient id="btv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F1FFB8"/><stop offset=".5" stop-color="#C5F04B"/><stop offset="1" stop-color="#8FCB1B"/></linearGradient></defs><g data-l="all"><rect x="6" y="12" width="318" height="54" rx="9" fill="url(#btl)"/><rect x="6" y="12" width="318" height="5" rx="2.500" fill="#fff" opacity=".6"/><rect x="0" y="9" width="20" height="60" rx="6" fill="#0F172A"/><rect x="310" y="9" width="20" height="60" rx="6" fill="#0F172A"/>' +
      '<g stroke="#92600A" stroke-width="1.500" opacity=".55"><path d="M34 66v-9M46 66v-6M58 66v-9M70 66v-6M260 66v-9M272 66v-6M284 66v-9M296 66v-6"/></g><rect x="88" y="17" width="154" height="44" rx="15" fill="#0F172A"/><rect data-l="glow" x="88" y="17" width="154" height="44" rx="15" fill="none" stroke="#4ADE80" stroke-width="5" opacity="0"/><rect x="95" y="23" width="140" height="32" rx="14" fill="url(#btv)"/><g data-l="bub"><ellipse cx="165" cy="37" rx="19" ry="10.500" fill="#F7FFD9" stroke="#7FB40F" stroke-width="1.500"/><ellipse cx="159" cy="32.500" rx="8" ry="2.600" fill="#fff"/></g><path d="M142 23v32M188 23v32" stroke="#0F172A" stroke-width="2.200"/><rect x="101" y="26" width="128" height="5" rx="2.500" fill="#fff" opacity=".45"/>' +
      '<g data-l="mark" transform="translate(277 38) scale(0)"><circle r="14" fill="#16A34A" stroke="#fff" stroke-width="2.500"/><path d="M-6 .5l4 4.500 8-9" fill="none" stroke="#fff" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/></g></g></svg>';
    band.insertBefore(e, band.firstChild); lev = { el: e, a: still ? 0 : -9, v: 0, b: still ? 0 : 60, bv: 0, ok: 0, hold: 0, seen: false, go: still }; e.querySelectorAll('[data-l]').forEach(function (q) { lev[q.getAttribute('data-l')] = q; });
    new IntersectionObserver(function (q) { lev.seen = q[q.length - 1].isIntersecting; if (lev.seen) setTimeout(function () { lev.go = true; wake(); }, 350); wake(); }, { threshold: .6 }).observe(e); e.addEventListener('click', function () { lev.v += 75; lev.hold = 0; wake(); });
    band.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') { lev.mx = e.clientX; lev.mt = performance.now() / 1000; wake(); } }, { passive: true });
  }
  function levelStep(dt) {
    var l = lev, to = l.go ? 0 : -9, live = l.go && now - (l.mt || -99) < 1.200; if (live) { var b = l.el.getBoundingClientRect(); to = cl((l.mx - b.left - b.width / 2) / 60, -7, 7); if (Math.abs(to) < .7) to = 0; } l.v += ((to - l.a) * 42 - l.v * 6.500) * dt; l.a += l.v * dt; l.bv += ((cl(-l.a * 9, -49, 49) - l.b) * 26 - l.bv * 4.200) * dt; l.b = cl(l.b + l.bv * dt, -50, 50);
    var good = Math.abs(l.b) < 3 && Math.abs(l.a) < .5; l.hold = good ? l.hold + dt : 0; l.ok += ((l.hold > .35 ? 1 : 0) - l.ok) * Math.min(1, dt * 9); levelShow(); return live || Math.abs(l.v) + Math.abs(l.bv) > .05 || l.ok > .01 && l.ok < .99 || Math.abs(to - l.a) > .05;
  }
  function levelShow() { var l = lev; l.all.setAttribute('transform', 'rotate(' + l.a.toFixed(2) + ' 165 39)'); l.bub.setAttribute('transform', 'translate(' + l.b.toFixed(1) + ' 0)'); l.glow.setAttribute('opacity', l.ok.toFixed(2)); l.mark.setAttribute('transform', 'translate(277 38) scale(' + Math.max(0, back(l.ok)).toFixed(3) + ')'); }

  // ------------------------------------------------------------------ running
  var going = false, last = 0, seen = true;
  function wake() { if (!going && !still) { going = true; last = performance.now(); requestAnimationFrame(tick); } }
  function tick(t) {
    var dt = cl((t - last) / 1000, .001, .032), more = false; last = t; now = t / 1000; if (document.hidden) { going = false; return; } if (!start) start = now;
    if (seen) { hb = hero.getBoundingClientRect(); if (!narrow.matches) { paint(); more = true; } } if (tapeStep(dt)) more = true; if (lev && lev.seen && levelStep(dt)) more = true; if (more) requestAnimationFrame(tick); else going = false;
  }
  place(); if (band) { levelMake(); levelShow(); }
  if (still) { paint(); addEventListener('resize', function () { place(); paint(); }); addEventListener('load', function () { place(); paint(); }); return; }
  new ResizeObserver(function () { place(); wake(); }).observe(hero); new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; wake(); }).observe(hero);
  var T; function again() { clearTimeout(T); T = setTimeout(function () { if (!tape || Math.abs(tape.h - document.documentElement.scrollHeight) > 2 || tape.W !== innerWidth) { tapeMake(); wake(); } }, 200); }
  function ready() { place(); tapeMake(); new ResizeObserver(again).observe(document.querySelector('main') || document.body); addEventListener('resize', again); wake(); }
  if (document.readyState === 'complete') ready(); else addEventListener('load', ready); addEventListener('scroll', wake, { passive: true }); document.addEventListener('visibilitychange', wake); wake();
})();
