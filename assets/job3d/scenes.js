/* One scene per calculator for job3d.js. Every scene gets the toolbox K and
 * the user's sizes s (metres unless the name says cm or mm). Where a
 * calculator only knows an area, the shape is an example and the picture
 * shows the area, never a made-up length. */
(function () {
  'use strict';
  var S = Job3D.scenes, PI = Math.PI;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }

  /* Lays a x b pieces over the rectangle r = [x0,x1,z0,z1] in the x-z plane of
   * `parent`, cut off at the edges. Returns when the last one lies.
   * opt: gap, pattern, colors, thick, y, from, kind, t0, wave */
  function grid(K, parent, mat, r, a, b, opt) {
    var W = r[1] - r[0], D = r[3] - r[2], gap = opt.gap || 0, p = opt.pattern || 'straight';
    a = Math.max(a, 0.01); b = Math.max(b, 0.01);
    if (/^herring/.test(p) && a < b) { var q = a; a = b; b = q; }
    var many = W * D / (a * b), k = many > 2600 ? Math.ceil(Math.sqrt(many / 2600)) : 1; a *= k; b *= k; gap *= k;
    var A = a + gap, B = b + gap, th = p === 'diagonal' || p === 'herringbone45' ? PI / 4 : 0, c = Math.cos(th), s = Math.sin(th);
    var mx = th ? (r[0] + r[1]) / 2 : r[0], mz = th ? (r[2] + r[3]) / 2 : r[2], R = Math.hypot(W, D) + a + b, cells = [], i, j;
    function cell(x, z, w, d) {
      var X = mx + x * c + z * s, Z = mz - x * s + z * c, reach = th ? Math.hypot(w, d) / 2 : 0, hx = th ? reach : w / 2, hz = th ? reach : d / 2;
      if (X + hx > r[0] + 1e-4 && X - hx < r[1] - 1e-4 && Z + hz > r[2] + 1e-4 && Z - hz < r[3] - 1e-4) cells.push([X, Z, w - gap, d - gap]);
    }
    if (/^herring/.test(p)) {
      var n = Math.ceil(R / B) + 2, m = Math.ceil(R / A) + 2;
      for (j = -m; j <= m; j++) for (i = -n - 2 * m; i <= n + 2 * m; i++) {
        var ox = i * B + j * A, oz = i * B - j * A; if (Math.abs(ox) > R + A || Math.abs(oz) > R + A) continue;
        cell(ox + A / 2, oz + B / 2, A, B); cell(ox + A + B / 2, oz + B - A / 2, B, A);
      }
    } else {
      var i0 = th ? -Math.ceil(R / A) : -1, i1 = Math.ceil((th ? R : W) / A), j0 = th ? -Math.ceil(R / B) : 0, j1 = Math.ceil((th ? R : D) / B);
      for (j = j0; j <= j1; j++) for (i = i0; i <= i1; i++) cell((i + 0.5 + (p === 'halfBrick' && j & 1 ? 0.5 : 0)) * A, (j + 0.5) * B, A, B);
    }
    var bt = K.batch(parent, mat, r), t0 = opt.t0 || 0, len = opt.time || clamp(0.8 + cells.length * 0.05, 1, 4.2), up = opt.reverse;
    cells.forEach(function (q) {
      var u = (q[0] - r[0]) / W, v = up ? (r[3] - q[1]) / D : (q[1] - r[2]) / D;
      K.put(bt, K.pick(opt.colors), Math.max(q[2], 0.004), opt.thick, Math.max(q[3], 0.004), q[0], opt.y, q[1], th, t0 + clamp((u * (opt.wave || 0.5) + v) / (1 + (opt.wave || 0.5)), 0, 1) * len + K.rnd() * 0.1, opt.from || [0, 1.6, 0], opt.dur || 0.45, opt.kind || 'drop');
    });
    return t0 + len + 0.55;
  }
  /* A group whose x-z plane stands up as a wall: x along, -z is up, y to the viewer. */
  function upright(K, x, y, z) { var g = K.group(x, y, z); g.rotation.x = PI / 2; return g; }
  function example(area, ratio) { var w = Math.sqrt(area * ratio); return [w, area / w]; }
  /* Small and huge things are drawn at a handy size. */
  function fit(a, lo, hi) { var m = Math.max.apply(null, a); return m < lo ? lo / m : m > hi ? hi / m : 1; }

  var TILE = [0xe8e6e0, 0xdcd9d2, 0xf0eeea, 0xd0ccc4], CLINK = [0x9a5a44, 0x8b4e3b, 0xa5664c, 0x7d4a3c, 0x93604f], BRICK = [0xa9502f, 0x9a4428, 0xb65c38, 0x8f3f28],
    WOOD = [0xc98a4a, 0xb97a3c, 0xd39a58, 0xad6d33], PLY = [0xdcb988, 0xd2ad79, 0xe3c597], BOARD = [0xe9ebe8, 0xe1e4e0, 0xeff0ed], STEEL = 0x9aa6b0;

  S.fence = function (K, s) {
    var T = K.T;
    var o = K.o, m = K.m, box = K.box, add = K.add, pick = K.pick, H = 1.8;
      var wm = s.mat === 'dark' ? m.dark : m.woods, pm = s.mat === 'dark' ? m.dark[1] : s.mat === 'concrete' ? m.conc : m.woods[1];
      var pw = Math.max(0.03, (s.post || 10) / 100), lines = s.lines, L = lines.length;
      var DX = [0, 1, 0, -1], DZ = [-1, 0, 1, 0];               // away, right, near, left
      function hd(i) { return L === 1 ? 1 : i % 4; }

      // Where every line starts and which way it runs.
      var at = [], x = 0, z = 0, minX = 0, maxX = 0, minZ = 0, maxZ = 0;
      lines.forEach(function (ln, i) {
        var h = hd(i), w = ln.reduce(function (a, p) { return a + p.w; }, 0) / 100;
        if (i) { var b = hd(i - 1); x += (DX[b] - DX[h]) * pw / 2; z += (DZ[b] - DZ[h]) * pw / 2; }
        at.push({ x: x, z: z, h: h, w: w }); x += DX[h] * w; z += DZ[h] * w;
        [at[i].x, x].forEach(function (v) { minX = Math.min(minX, v); maxX = Math.max(maxX, v); });
        [at[i].z, z].forEach(function (v) { minZ = Math.min(minZ, v); maxZ = Math.max(maxZ, v); });
      });
      var x0 = minX - 0.9, x1 = maxX + 0.9, z0 = minZ - 1.25, z1 = maxZ + (L === 1 ? 2.35 : 0.9);
      if (z1 - z0 < 3.6) z1 = z0 + 3.6;
      if (x1 - x0 < 3.6) { var ex = (3.6 - (x1 - x0)) / 2; x0 -= ex; x1 += ex; }
      K.lawn(x0, x1, z0, z1, 3);

      var pieces = lines.reduce(function (a, l) { return a.concat(l); }, []);
      var panels = pieces.filter(function (p) { return p.k === 'panel' || p.k === 'pasvak'; }).length;
      var posts = pieces.filter(function (p) { return p.k === 'post'; }).length;
      // Long fences get fewer, wider planks, so slow phones keep up.
      var nb = panels > 30 ? 1 : panels > 14 ? 6 : 12, detail = panels <= 30;
      var step = Math.min(0.19, 3 / Math.max(1, pieces.length)), n = 0, lampEvery = Math.max(1, Math.ceil(posts / 12)), pc = 0;

      lines.forEach(function (ln, li) {
        var a = at[li], g = new T.Group(); g.position.set(a.x, 0, a.z); g.rotation.y = Math.PI / 2 * (1 - a.h); o.g.add(g);
        var px = 0;
        ln.forEach(function (p) {
          var w = p.w / 100, cx = px + w / 2, t = n * step, k;
          if (p.k === 'post') {
            add(box(g, pm, w, H + 0.14, w, cx, (H + 0.14) / 2, 0), t + 0.12, [0, 3.2, 0], 0.5, 'drop');
            if (detail) add(box(g, s.mat === 'wood' ? m.woods[3] : m.iron, w + 0.03, 0.03, w + 0.03, cx, H + 0.155, 0), t + 0.57, [0, 0.8, 0], 0.3);
            if (pc++ % lampEvery === 0) { var lamp = box(g, m.glow, 0.07, 0.13, 0.05, cx, H - 0.22, w / 2 + 0.025, true); add(lamp, t + 0.72, null, 0.25, 'pop'); o.lamps.push(lamp); }
          } else if (p.k === 'panel' || p.k === 'pasvak') {
            var h = (H - 0.06) / nb;
            for (k = 0; k < nb; k++) add(box(g, pick(wm), Math.max(0.01, w - 0.004), h - 0.007, 0.026, cx, 0.05 + h * (k + 0.5), 0), t + 1.1 + k * 0.9 / nb, [0, 0.9, 1.1], 0.38);
            if (detail) add(box(g, wm[0], w, 0.035, 0.07, cx, H + 0.01, 0), t + 2.1, [0, 0.6, 0], 0.3);
          } else if (p.k === 'gate') {
            var beam = Math.max(0, (p.beam || 0) / 100), open = Math.max(0.2, w - 2 * beam), leaves = p.dbl ? 2 : 1, W = open / leaves;
            if (beam > 0.005) [px + beam / 2, px + w - beam / 2].forEach(function (bx) { add(box(g, wm[3], beam, H, Math.min(pw, 0.09), bx, H / 2, 0), t + 1.1, [0, 2, 0], 0.45, 'drop'); });
            add(box(g, pm, w + pw * 2, 0.09, Math.min(pw, 0.1) * 0.9, cx, H + 0.19, 0), t + 1.5, [0, 1.2, 0], 0.4);
            for (var q = 0; q < leaves; q++) {
              var dir = q ? -1 : 1, pv = new T.Group(); pv.position.set(q ? px + w - beam : px + beam, 0, 0); g.add(pv);
              var lw = W - 0.012, nq = Math.max(3, Math.round(lw / 0.125));
              for (k = 0; k < nq; k++) box(pv, wm[k % 4], lw / nq - 0.008, H - 0.12, 0.024, dir * (k + 0.5) * lw / nq, H / 2 + 0.02, 0);
              [0.35, 1.4].forEach(function (y) { box(pv, wm[0], lw, 0.1, 0.03, dir * lw / 2, y, -0.028); box(pv, m.iron, 0.34, 0.045, 0.012, dir * 0.17, y, 0.019); });
              var br = box(pv, wm[1], Math.hypot(lw, 1.05) * 0.95, 0.09, 0.028, dir * lw / 2, 0.875, -0.028); br.rotation.z = dir * Math.atan2(1.05, lw);
              if (!q) box(pv, m.iron, 0.035, 0.16, 0.05, lw - 0.1, 1, 0.035);
              add(pv, t + 1.9, [0, 0, 1.6], 0.6); o.gates.push({ g: pv, dir: dir });
            }
            // Path to the gate: up to the edge of the lawn, or a few tiles inside a closed yard.
            var room = a.h === 1 && L < 3 ? z1 - a.z : 1.9, cols = Math.max(1, Math.round(w / 0.54)), cw = w / cols;
            for (var r = 0; 0.33 + r * 0.5 + 0.23 < room; r++) for (k = 0; k < cols; k++) box(g, pick(m.pave), cw - 0.03, 0.05, 0.46, px + (k + 0.5) * cw, 0.012, 0.33 + r * 0.5, true);
          }
          px += w; n++;
        });
      });

      var back = L === 1 ? at[0] : at[1], inner = back.w;
      if (inner > 2.2) K.bush(back.x + 1, back.z + 0.75, 0.3);
      if (inner > 4) K.bush(back.x + inner * 0.46, back.z + 0.55, 0.2);
      K.tree(back.x + inner * 0.22, z0 + 0.55, 2.7 + Math.min(0.5, inner * 0.03));
      lines.forEach(function (ln, i) {
        var a = at[i], txt = (s.labels || [])[i]; if (!txt || a.w < 0.2) return;
        var mx = a.x + DX[a.h] * a.w / 2, mz = a.z + DZ[a.h] * a.w / 2;
        if (a.h === 1) mz = L > 3 ? a.z + 0.5 : z1 - 0.35; else { mx += DZ[a.h] * 0.45; mz -= DX[a.h] * 0.45; }
        K.dim(txt, mx, 0.015, mz, a.w, Math.PI / 2 * (1 - a.h));
      });
  };

  S.tiles = function (K, s) {
    var q = example(s.area, 4 / 3), W = q[0], D = q[1]; K.room(-W / 2, W / 2, -D / 2, D / 2, clamp(W * 0.22, 0.5, 1.1));
    K.box(K.o.g, K.m.bed, W, 0.024, D, 0, 0.012, 0, true);
    grid(K, K.group(0, 0, 0), K.m.stoneW, [-W / 2, W / 2, -D / 2, D / 2], s.w / 100, s.h / 100, { gap: Math.max((s.grout || 0) / 1000, Math.max(W, D) * 0.0022), pattern: s.pattern, colors: TILE, thick: 0.02, y: 0.018 });
    K.tag(K.area(s.area), 0, 0.1, D / 2 + 0.42);
  };

  S.paving = function (K, s) {
    var q = example(s.area, 1.5), W = q[0], D = q[1], x = W / 2, z = D / 2, e = 0.06, m = K.m;
    K.lawn(-x - 0.8, x + 0.8, -z - 0.9, z + 1, 2.2);
    K.add(K.box(K.o.g, K.m.white, W, 0.03, D, 0, 0.012, 0, true), 0, null, 0.7, 'gx').material = sand(K);
    if (s.edge) [[W + 2 * e, e, 0, -z - e / 2], [W + 2 * e, e, 0, z + e / 2], [e, D, -x - e / 2, 0], [e, D, x + e / 2, 0]].forEach(function (k, i) { K.add(K.box(K.o.g, m.conc, k[0], 0.1, k[1], k[2], 0.04, k[3]), 0.5 + i * 0.15, [0, 1.2, 0], 0.45, 'drop'); });
    var end = grid(K, K.group(0, 0, 0), m.stoneW, [-x, x, -z, z], s.w / 100, s.h / 100, { gap: 0.004, pattern: s.pattern, colors: Math.max(s.w, s.h) > 30 ? [0xa9a59c, 0x9c988f, 0xb4b0a7] : CLINK, thick: 0.06, y: 0.045, t0: 0.9 });
    if (W > 2.6 && D > 2.2) K.add(table(K, -W * 0.12, 0.075, -D * 0.1), end - 0.3, [0, 2, 0], 0.6, 'drop');
    if (s.area > 6) { K.bush(x + 0.4, -z * 0.6, 0.28); K.tree(-x * 0.5, -z - 0.45, clamp(W * 0.5, 1.8, 3.2)); }
    K.tag(K.area(s.area), 0, 0.12, z + 0.6);
  };
  function sand(K) { var m = K.m.stoneW.clone(); m.color.set(0xd8c08e); K.o.junk.push(m); return m; }
  function table(K, x, y, z) {
    var f = K.group(x, y, z), b = K.box, m = K.m; [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]].forEach(function (q) { b(f, m.iron, 0.05, 0.7, 0.05, q[0], 0.35, q[1]); });
    for (var k = 0; k < 7; k++) b(f, m.woods[k % 4], 1.2, 0.035, 0.16, 0, 0.72, -0.54 + k * 0.18);
    [-1, 1].forEach(function (q) { b(f, m.woods[1], 1.2, 0.05, 0.32, 0, 0.42, q * 0.95); [-0.5, 0.5].forEach(function (u) { b(f, m.iron, 0.05, 0.42, 0.28, u, 0.2, q * 0.95); }); }); return f;
  }

  S.area = function (K, s) {
    var W = s.l, D = s.w, k = Math.max(W, D) / 5; K.floor(-W / 2 - 0.3 * k, W / 2 + 0.3 * k, -D / 2 - 0.3 * k, D / 2 + 0.75 * k, 0.6 * k);
    var u = K.imp ? 0.3048 : 1; if (u > Math.min(W, D)) u /= 10;
    grid(K, K.group(0, 0, 0), K.m.plain, [-W / 2, W / 2, -D / 2, D / 2], u, u, { gap: u * 0.03, colors: [0x3d8fd6, 0x2f7fc6, 0x55a2e2], thick: 0.04 * k, y: 0.03 * k, from: [0, 1.2 * k, 0] });
    K.dim(K.len(W), 0, 0.02, D / 2 + 0.35 * k, W, 0); K.dim(K.len(D), W / 2 + 0.17 * k, 0.02, 0, D, PI / 2); K.tag(K.area(W * D), 0, 0.3 * k, 0);
  };

  S.volume = function (K, s) {
    var f = fit([s.l, s.w, s.h], 3, 8), W = s.l * f, D = s.w * f, H = s.h * f, k = Math.max(W, D, H) / 5, u = f, g = K.o.g;
    function cubes(e) { return Math.ceil(W / e - 1e-6) * Math.ceil(D / e - 1e-6) * Math.ceil(H / e - 1e-6); }
    while (cubes(u) > 900) u *= 2; while (cubes(u) < 6 && cubes(u / 2) <= 900) u /= 2;
    K.floor(-W / 2 - 0.5 * k, W / 2 + 0.6 * k, -D / 2 - 0.4 * k, D / 2 + 0.8 * k, H + 0.2 * k);
    var bt = K.batch(g, K.m.plain, [-W / 2, W / 2, -D / 2, D / 2]), nx = Math.ceil(W / u - 1e-6), nz = Math.ceil(D / u - 1e-6), ny = Math.ceil(H / u - 1e-6), n = 0, all = nx * ny * nz, step = Math.min(0.09, 3.6 / all);
    for (var y = 0; y < ny; y++) for (var z = 0; z < nz; z++) for (var x = 0; x < nx; x++) {
      var h = Math.min(u, H - y * u); K.put(bt, K.pick([0x3d8fd6, 0x2f7fc6, 0x55a2e2]), u * 0.96, h * 0.96, u * 0.96, -W / 2 + (x + 0.5) * u, y * u + h / 2, -D / 2 + (z + 0.5) * u, 0, n++ * step, [0, 1.6 * k, 0], 0.4, 'drop');
    }
    K.dim(K.len(s.l), 0, 0.02, D / 2 + 0.4 * k, W, 0); K.dim(K.len(s.w), W / 2 + 0.3 * k, 0.02, 0, D, PI / 2); K.dim(K.len(s.h), -W / 2 - 0.2 * k, H / 2, D / 2, H, 0, true);
  };

  /* Openings side by side in a wall of l x h; too wide ones are scaled down. */
  function holes(l, h, ops) {
    ops = (ops || []).filter(function (q) { return q.w > 0 && q.h > 0; }); var tot = sum(ops.map(function (q) { return q.w; })), k = tot > l * 0.85 ? l * 0.85 / tot : 1, gap = (l - tot * k) / (ops.length + 1), x = -l / 2;
    return ops.map(function (q) { var w = q.w * k, H = Math.min(q.h, h * 0.92), door = q.h >= 1.9, y = door ? 0 : clamp(0.9, 0, h - H - 0.05); x += gap; var r = { x0: x, x1: x + w, y0: y, y1: y + H, door: door }; x += w; return r; });
  }
  function free(hs, a, b, y0, y1) {        // parts of a..b that are wall between y0 and y1
    var out = [[a, b]]; hs.forEach(function (q) { if (q.y1 <= y0 + 0.01 || q.y0 >= y1 - 0.01) return; var n = []; out.forEach(function (r) { if (q.x0 > r[0]) n.push([r[0], Math.min(r[1], q.x0)]); if (q.x1 < r[1]) n.push([Math.max(r[0], q.x1), r[1]]); }); out = n.filter(function (r) { return r[1] - r[0] > 0.004; }); }); return out;
  }
  function masonry(K, l, h, hs, bw, bh, j, th, colors, opt) {
    var g = opt.g || K.o.g, many = l * h / ((bw + j) * (bh + j)), k = many > 2400 ? Math.ceil(Math.sqrt(many / 2400)) : 1; bw *= k; bh *= k; j *= k;
    var bt = K.batch(g, K.m.stoneW), mt = K.batch(g, K.m.stoneW), rows = Math.max(1, Math.ceil(h / (bh + j) - 0.2)), list = [], r, still = opt.still, rh = h / rows;
    for (r = 0; r < rows; r++) {
      var y0 = r * rh, y1 = y0 + rh, fr = free(hs, -l / 2, l / 2, y0, y1);
      fr.forEach(function (f) {
        list.push([mt, 0xc9c5bb, f[0], f[1], y0, y1, th * 0.86, r]);
        for (var x = -l / 2 - (r & 1 ? (bw + j) / 2 : 0); x < f[1]; x += bw + j) { var a = Math.max(x, f[0]), b = Math.min(x + bw, f[1]); if (b - a > 0.01) list.push([bt, K.pick(colors), a, b, y0 + j / 2, y1 - j / 2, th, r]); }
      });
    }
    var time = clamp(list.length * 0.045, 1.5, 4.8);
    list.forEach(function (q, i) { K.put(q[0], q[1], q[3] - q[2], q[5] - q[4], q[6], (q[2] + q[3]) / 2, (opt.y || 0) + (q[4] + q[5]) / 2, opt.z || 0, 0, still ? -1 : (opt.t0 || 0) + i / list.length * time, still ? null : [0, 0.9, 0.5], 0.35); });
    return still ? 0 : (opt.t0 || 0) + time + 0.35;
  }
  function frames(K, hs, th, t0, y, lintel) {
    var g = K.o.g, m = K.m;
    hs.forEach(function (q, i) {
      var w = q.x1 - q.x0, h = q.y1 - q.y0, cx = (q.x0 + q.x1) / 2, cy = y + (q.y0 + q.y1) / 2, t = t0 + i * 0.3;
      if (lintel) K.add(K.box(g, m.conc, w + 0.4, 0.1, th * 1.06, cx, y + q.y1 + 0.05, 0), t0 - 0.9, [0, 1.2, 0], 0.5, 'drop');
      var f = K.group(cx, cy, 0); [[w, 0.06, 0, h / 2 - 0.03], [w, 0.06, 0, -h / 2 + 0.03], [0.06, h, -w / 2 + 0.03, 0], [0.06, h, w / 2 - 0.03, 0]].forEach(function (b) { K.box(f, m.white, b[0], b[1], 0.09, b[2], b[3], 0); });
      if (q.door) { K.box(f, m.dark[0], w - 0.1, h - 0.1, 0.05, 0, 0, 0); K.box(f, m.iron, 0.12, 0.03, 0.06, w / 2 - 0.16, -h * 0.02, 0.04); } else { K.box(f, m.glass, w - 0.1, h - 0.1, 0.02, 0, 0, 0, true); K.box(f, m.white, 0.05, h - 0.1, 0.05, 0, 0, 0); }
      K.add(f, t, [0, 0, 1.4], 0.6);
    });
  }
  function garden(K, l, h) {
    var x = l / 2; K.lawn(-x - 0.9, x + 0.9, -1.1, 1.7, h + 0.15); K.box(K.o.g, K.m.conc, l + 0.2, 0.1, 0.4, 0, 0.0, 0);
    if (l > 1.5) { K.bush(-x + 0.2, 0.75, 0.25); K.bush(x - 0.1, 0.6, 0.3); }
  }
  function wallDims(K, l, h) { K.dim(K.len(l), 0, 0.02, 1.35, l, 0); K.dim(K.len(h), -l / 2 - 0.4, h / 2 + 0.05, 0.1, h, 0, true); }

  S.brick = function (K, s) {
    var hs = holes(s.l, s.h, s.ops); garden(K, s.l, s.h);
    var n = s.perM2 || 50, bh = 0.05, bw = 0.21, k = Math.sqrt(1 / (n * (bw + 0.01) * (bh + 0.01)));     // same number of bricks per m2 as the user
    var end = masonry(K, s.l, s.h, hs, (bw + 0.01) * k - 0.01, (bh + 0.01) * k - 0.01, 0.01, 0.1, BRICK, { y: 0.05 });
    frames(K, hs, 0.1, end + 0.3, 0.05, true); wallDims(K, s.l, s.h);
  };
  S.wall = function (K, s) {
    var ops = [], open = Math.min(s.open || 0, s.l * s.h * 0.7); if (open > 0) { var h = Math.min(1.3, s.h * 0.6), n = clamp(Math.round(open / (h * 1.6)), 1, 8); for (var i = 0; i < n; i++) ops.push({ w: open / n / h, h: h }); }
    var hs = holes(s.l, s.h, ops); garden(K, s.l, s.h);
    var end = masonry(K, s.l, s.h, hs, 0.6, 0.25, 0.008, 0.15, [0xdfe1df, 0xd5d8d6, 0xe7e9e7], { y: 0.05 }); frames(K, hs, 0.15, end, 0.05); wallDims(K, s.l, s.h);
  };

  /* Paint and plaster know only the area: a wall of 2.6 m high (less for a small job). */
  function covered(K, area, raw, cover, thick, extra) {
    var h = Math.min(2.6, Math.sqrt(area / 1.4)), l = area / h, hs = [], n = clamp(Math.round(l / 0.55), 3, 60), w = l / n, x0 = -l / 2;
    K.floor(x0 - 0.5, l / 2 + extra + 0.5, -0.4, 1.7, h + 0.1); raw(l, h, extra);
    var bt = K.batch(K.o.g, K.m.plain), t = 0.2, step = clamp(5 / n / cover.length, 0.06, 0.3);
    cover.forEach(function (c, ci) { for (var i = 0; i < n; i++) K.put(bt, c, w * 1.002, h - 0.02, thick * (ci + 1), x0 + (i + 0.5) * w, h / 2, 0.06 + thick * (ci + 1) / 2, 0, t + i * step, null, 0.6, 'gy'); t += n * step + 0.35; });
    K.tag(K.area(area), 0, h * 0.5, 0.35); return [l, h];
  }
  S.paint = function (K, s) {
    var cs = [0x9cc6e6, 0x6aa9d8, 0x3f8cc6], n = clamp(Math.round(s.coats || 1), 1, 3), cover = s.primer ? [0xf4f2ec] : []; for (var i = 0; i < n; i++) cover.push(cs[n === 1 ? 2 : i + (n === 2 ? 1 : 0)]);
    var q = covered(K, s.area, function (l, h) { K.box(K.o.g, K.m.wallM, l + 0.3, h, 0.12, 0, h / 2, 0); }, cover, 0.004, 0), g = K.group(q[0] / 2 - 0.35, 0, 1), m = K.m;
    K.cyl(g, m.white, 0.16, 0.3, 0, 0.15, 0); K.cyl(g, m.water, 0.145, 0.01, 0, 0.302, 0, true);
    var r = K.group(-0.6, 0.06, 0.15, 0.5, g), c = K.cyl(r, m.white, 0.055, 0.28, 0, 0, 0); c.rotation.z = PI / 2; K.box(r, m.iron, 0.02, 0.02, 0.3, 0, 0.02, 0.17); K.box(r, m.woods[3], 0.04, 0.04, 0.2, 0, 0.02, 0.4);
  };
  S.plaster = function (K, s) {
    var th = clamp((s.mm || 10) / 1000, 0.006, 0.08);
    covered(K, s.area, function (l, h, x) { var g = K.group(x / 2, 0, 0); masonry(K, l + x, h, [], 0.21, 0.06, 0.012, 0.12, BRICK, { g: g, still: true }); }, [0xe6e1d6], th, 0.7);
    var g = K.group(-0.4, 0, 1.05, 0.3); K.cyl(g, K.m.dark[0], 0.2, 0.32, 0, 0.16, 0); K.cyl(g, K.m.wallM, 0.18, 0.01, 0, 0.322, 0, true);
  };

  S.drywall = function (K, s) {
    var bw = clamp(s.bw / 100, 0.2, 6), bh = clamp(s.bh / 100, 0.2, 6), ly = s.two ? 2 : 1, g, x, i;
    if (s.mode === 'ceiling') {
      var q = example(s.area, 1.4), W = q[0], D = q[1], H = 2.4; K.room(-W / 2, W / 2, -D / 2, D / 2, 0.5); K.bounds(-W / 2 - 0.12, W / 2 + 0.5, -D / 2 - 0.12, D / 2 + 0.75, H + 0.2, -0.3);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (c) { K.box(K.o.g, K.m.iron, 0.05, H, 0.05, c[0] * (W / 2 - 0.03), H / 2, c[1] * (D / 2 - 0.03)); });
      var n = Math.min(40, Math.ceil(D / 0.4)); for (i = 0; i <= n; i++) K.add(K.box(K.o.g, K.m.woods[i % 4], W, 0.03, 0.05, 0, H + 0.03, -D / 2 + 0.025 + i * (D - 0.05) / n), i * 0.06, [0, 1, 0], 0.4);
      for (i = 0; i < ly; i++) grid(K, K.group(0, 0, 0), K.m.plain, [-W / 2, W / 2, -D / 2, D / 2], bh, bw, { gap: 0.006, pattern: 'halfBrick', colors: BOARD, thick: 0.0125, y: H - 0.01 - i * 0.014, from: [0, -1.6, 0], kind: 'back', t0: 1.4 + i * 2, time: 1.8 });
      K.o.pitch = 0.62; K.tag(K.area(s.area), 0, H + 0.2, 0); return;
    }
    var part = s.mode === 'partition' && s.len > 0 && s.wh > 0, h = part ? s.wh / 100 : Math.min(bh, Math.sqrt(s.area / 0.8)), l = part ? s.len : s.area / h, sp = clamp((s.stud || 60) / 100, 0.1, 5);
    K.floor(-l / 2 - 0.5, l / 2 + 0.5, -0.9, 1.6, h + 0.1); g = K.o.g; n = Math.min(80, Math.ceil(l / sp - 1e-6));
    var st = K.batch(g, K.m.white); [0.02, h - 0.02].forEach(function (y, k) { K.put(st, STEEL, l, 0.04, 0.07, 0, y, 0, 0, k * 0.2, null, 0.6, 'gx'); });
    for (i = 0; i <= n; i++) K.put(st, STEEL, 0.045, h - 0.06, 0.07, clamp(-l / 2 + i * sp, -l / 2 + 0.023, l / 2 - 0.023), h / 2, 0, 0, 0.5 + i * Math.min(0.12, 1.4 / n), [0, 1.3, 0], 0.4);
    var t0 = 0.9 + Math.min(n * 0.12, 1.4);
    for (i = 0; i < ly; i++) grid(K, upright(K, 0, 0, 0.042 + i * 0.013), K.m.plain, [-l / 2, l / 2, -h, 0], bw, bh, { gap: 0.006, pattern: 'straight', reverse: true, colors: BOARD, thick: 0.0125, y: 0, from: [0, 1.4, 0], kind: 'back', t0: t0 + i * 2.2, time: clamp(l / bw * 0.35, 0.8, 3), wave: 4, dur: 0.55 });
    if (part) { K.dim(K.len(l), 0, 0.02, 1.2, l, 0); K.dim(K.len(h), -l / 2 - 0.25, h / 2, 0.1, h, 0, true); } else K.tag(K.area(s.area), 0, h / 2, 0.4);
  };

  S.insulation = function (K, s) {
    var h = Math.min(2.6, Math.sqrt(s.area / 1.4)), l = s.area / h, n = clamp(Math.ceil(l / 0.6), 1, 70), sp = l / n, ls = (s.layers || [100]).filter(function (v) { return v > 0; }).slice(0, 4).map(function (v) { return clamp(v / 1000, 0.02, 0.6); }), th = Math.max(0.06, sum(ls)), i;
    K.floor(-l / 2 - 0.5, l / 2 + 0.5, -th / 2 - 0.5, th / 2 + 1.4, h + 0.1); var g = K.o.g, f = K.batch(g, K.m.grainW), w = K.batch(g, K.m.stoneW);
    K.box(g, K.m.wallM, l, h, 0.03, 0, h / 2, -th / 2 - 0.016);
    [0.025, h - 0.025].forEach(function (y) { K.put(f, WOOD[1], l, 0.05, th, 0, y, 0, 0, 0, null, 0.5, 'gx'); });
    for (i = 0; i <= n; i++) K.put(f, WOOD[i % 4], 0.045, h - 0.1, th, clamp(-l / 2 + i * sp, -l / 2 + 0.023, l / 2 - 0.023), h / 2, 0, 0, 0.4 + i * Math.min(0.1, 1.2 / n), [0, 1.2, 0], 0.4);
    var z = -th / 2, t = 0.9 + Math.min(n * 0.1, 1.2), rows = 2, cs = [[0xf0cf55, 0xe8c448], [0xe59a9f, 0xdd8d93], [0xa9c9a0, 0x9bbd91], [0xb9b9b3, 0xadada7]];
    ls.forEach(function (d, k) { var step = Math.min(0.12, 2.6 / n / rows / ls.length); for (i = 0; i < n; i++) for (var r = 0; r < rows; r++) K.put(w, K.pick(cs[k % 4]), sp - 0.05, (h - 0.1) / rows - 0.008, d * 0.97, -l / 2 + (i + 0.5) * sp, 0.05 + (r + 0.5) * (h - 0.1) / rows, z + d / 2, 0, t + (i * rows + r) * step, [0, 0.2, 1.4], 0.5); t += n * rows * step + 0.3; z += d; });
    K.tag(K.area(s.area), 0, h / 2, th / 2 + 0.3);
  };

  S.sheets = function (K, s) {
    var W = s.l, D = s.w, i, k = Math.max(W, D) / 5; K.floor(-W / 2 - 0.4, W / 2 + 0.55 * k + 0.2, -D / 2 - 0.4, D / 2 + 0.7 * k + 0.1, 0.8);
    var n = clamp(Math.ceil(W / 0.6), 1, 80), b = K.batch(K.o.g, K.m.grainW); for (i = 0; i <= n; i++) K.put(b, WOOD[i % 4], 0.05, 0.15, D, clamp(-W / 2 + i * W / n, -W / 2 + 0.025, W / 2 - 0.025), 0.075, 0, 0, i * Math.min(0.1, 1.2 / n), [0, 1, 0], 0.4);
    grid(K, K.group(0, 0, 0), K.m.grainW, [-W / 2, W / 2, -D / 2, D / 2], s.sl / 1000, s.sw / 1000, { gap: 0.006, pattern: 'halfBrick', colors: PLY, thick: 0.018, y: 0.16, t0: 1.5, dur: 0.55 });
    K.dim(K.len(W), 0, 0.02, D / 2 + 0.4 * k, W, 0); K.dim(K.len(D), W / 2 + 0.3 * k, 0.02, 0, D, PI / 2);
  };

  S.flooring = function (K, s) {
    var W = s.l, D = s.w, k = Math.max(W, D) / 5, roll = Math.max(0.2, s.roll || 4), n = Math.min(60, Math.ceil(D / roll - 1e-6)), t = 0.3; K.room(-W / 2, W / 2, -D / 2, D / 2, clamp(W * 0.2, 0.5, 1));
    var step = clamp(4 / n, 0.12, 1.1);
    for (var i = 0; i < n; i++) {
      var a = -D / 2 + i * roll, b = Math.min(a + roll, D / 2), m = K.m.stoneW.clone(); m.color.set(i & 1 ? 0x5f7f8e : 0x6b8b9a); K.o.junk.push(m); K.add(K.box(K.o.g, m, W, 0.012, b - a - 0.004, 0, 0.008, (a + b) / 2), t, null, step * 1.2, 'gx');
      var r = K.group(W / 2, 0.09, (a + b) / 2); K.cyl(r, m, 0.08, b - a - 0.01, 0, 0, 0).rotation.x = PI / 2; K.add(r, t, [-W, 0, 0], step * 1.2, 'line'); t += step;
    }
    K.dim(K.len(W), 0, 0.02, D / 2 + 0.42, W, 0); K.dim(K.len(D), W / 2 + 0.3, 0.02, 0, D, PI / 2);
  };

  S.perimeter = function (K, s) {
    var W = s.l, D = s.w, x = W / 2, z = D / 2; K.room(-x, x, -z, z, clamp(W * 0.22, 0.5, 1)); var g = K.o.g, h = 0.09, c = K.m.woods[2];
    grid(K, K.group(0, 0, 0), K.m.grainW, [-x, x, -z, z], 1.2, 0.19, { gap: 0.003, pattern: 'halfBrick', colors: [0xd8b98c, 0xcfae7f, 0xe0c49a], thick: 0.01, y: 0.005, time: 1.4 });
    [[W, 0, -z + 0.01, 0], [D, -x + 0.01, 0, PI / 2], [W, 0, z - 0.01, 0], [D, x - 0.01, 0, PI / 2]].forEach(function (q, i) { K.add(K.box(K.group(q[1], h / 2 + 0.01, q[2], q[3]), c, q[0], h, 0.02, 0, 0, 0), 2 + i * 0.6, null, 0.6, 'gx'); });
    K.dim(K.len(W), 0, 0.02, z + 0.42, W, 0); K.dim(K.len(D), x + 0.3, 0.02, 0, D, PI / 2);
  };

  S.linear = function (K, s) {
    var f = fit([s.l], 3, 9), L = s.l * f, g = K.o.g, n, i, u = K.imp ? 0.3048 : 1; K.floor(-L / 2 - 0.5, L / 2 + 0.5, -0.8, 1.1, 0.95);
    n = Math.max(2, Math.round(L / 2)); for (i = 0; i < n; i++) { var q = K.group(-L / 2 + (i + 0.5) * L / n, 0, 0); K.box(q, K.m.woods[3], 0.08, 0.06, 0.8, 0, 0.55, 0); [-1, 1].forEach(function (e) { var b = K.box(q, K.m.woods[3], 0.05, 0.55, 0.05, 0, 0.27, e * 0.3); b.rotation.x = -e * 0.2; }); }
    K.add(K.box(g, K.m.woods[0], L, 0.06, 0.24, 0, 0.61, 0), 0, [0, 1, 0], 0.5, 'drop');
    var y = K.m.plain.clone(); y.color.set(0xf5c430); K.o.junk.push(y); K.add(K.box(g, y, L, 0.012, 0.15, 0, 0.65, 0.04), 0.6, null, 2.4, 'gx'); var e = K.group(L / 2 + 0.05, 0.68, 0.04); K.box(e, y, 0.16, 0.14, 0.14, 0, 0, 0); K.box(e, K.m.iron, 0.1, 0.08, 0.145, 0, 0, 0); K.add(e, 0.6, [-L, 0, 0], 2.4, 'line');
    while (s.l / u > 60) u *= 10; while (s.l / u < 2) u /= 10; var b = K.batch(g, K.m.plain); for (i = 1; i * u <= s.l + 1e-6; i++) K.put(b, 0x22262b, 0.03, 0.014, 0.15, -L / 2 + i * u * f, 0.652, 0.04, 0, 0.6 + 2.4 * i * u / s.l, null, 0.1, 'pop');
    K.dim(K.len(s.l), 0, 0.02, 0.75, L, 0);
  };

  S.concrete = function (K, s) {
    var f = fit([s.l, s.w], 3, 12), W = s.l * f, D = s.w * f, H = clamp(s.d / 100 * f, 0.05, 4), k = Math.max(W, D) / 5, g = K.o.g, i, n; K.lawn(-W / 2 - 0.7 * k, W / 2 + 0.9 * k, -D / 2 - 0.6 * k, D / 2 + 1.1 * k, H + 0.5 * k);
    if (s.form) [[W + 0.1, 0.05, 0, -D / 2 - 0.025], [W + 0.1, 0.05, 0, D / 2 + 0.025], [0.05, D, -W / 2 - 0.025, 0], [0.05, D, W / 2 + 0.025, 0]].forEach(function (q, j) { K.add(K.box(g, K.m.woods[j], q[0], H + 0.03, q[1], q[2], (H + 0.03) / 2, q[3]), j * 0.2, [0, 1, 0], 0.45, 'drop'); });
    var t = 0.9; if (s.rebar) { var b = K.batch(g, K.m.white), y = Math.min(H * 0.45, 0.1), nx = clamp(Math.round(W / 0.25), 2, 60), nz = clamp(Math.round(D / 0.25), 2, 60);
      for (i = 1; i < nx; i++) K.put(b, 0x8a5a40, 0.014, 0.014, D - 0.08, -W / 2 + i * W / nx, y, 0, 0, t + i / nx * 0.9, null, 0.5, 'gz'); for (i = 1; i < nz; i++) K.put(b, 0x8a5a40, W - 0.08, 0.014, 0.014, 0, y + 0.014, -D / 2 + i * D / nz, 0, t + 0.5 + i / nz * 0.9, null, 0.5, 'gx'); t += 2; }
    n = 24; var c = K.batch(g, K.m.stoneW); for (i = 0; i < n; i++) K.put(c, 0xb4b6b4, W / n * 1.001, H, D, -W / 2 + (i + 0.5) * W / n, H / 2, 0, 0, t + i * 0.1, null, 0.9, 'gy');
    K.dim(K.len(s.l), 0, 0.02, D / 2 + 0.6 * k, W, 0); K.dim(K.len(s.w), W / 2 + 0.45 * k, 0.02, 0, D, PI / 2); K.dim(K.len(s.d / 100), -W / 2 - 0.25 * k, H / 2, D / 2 + 0.1, H, 0, true);
    if (W > 2) K.bush(-W / 2 - 0.3 * k, -D / 2 - 0.2 * k, 0.2 * k);
  };

  S.excavation = function (K, s) {
    var f = fit([s.l, s.w, s.d], 3, 9), W = s.l * f, D = s.w * f, H = s.d * f, k = Math.max(W, D) / 5, g = K.o.g, m = K.m, a = 0.6 * k, x0 = -W / 2 - a, x1 = W / 2 + 2.4 * k, z0 = -D / 2 - a, z1 = D / 2 + 1.1 * k, y = H + 0.35, i;
    K.bounds(x0, x1, z0, z1, 0.9 * k, -y);
    if (s.round) {
      var sh = new K.T.Shape(); sh.moveTo(x0, z0); sh.lineTo(x1, z0); sh.lineTo(x1, z1); sh.lineTo(x0, z1); var hole = new K.T.Path(); hole.absarc(0, 0, W / 2, 0, PI * 2, true); sh.holes.push(hole);
      [[m.grass, 0.12, 0], [m.soil, y - 0.12, -0.12]].forEach(function (q) { K.mesh(g, new K.T.ExtrudeGeometry(sh, { depth: q[1], bevelEnabled: false, curveSegments: 40 }), q[0], 0, q[2], 0).rotation.x = PI / 2; });
    } else [[x0, x1, z0, -D / 2], [x0, x1, D / 2, z1], [x0, -W / 2, -D / 2, D / 2], [W / 2, x1, -D / 2, D / 2]].forEach(function (q) { var w = q[1] - q[0], d = q[3] - q[2], cx = (q[0] + q[1]) / 2, cz = (q[2] + q[3]) / 2; K.box(g, m.grass, w, 0.12, d, cx, -0.06, cz); K.box(g, m.soil, w * 0.999, y - 0.12, d * 0.999, cx, -0.12 - (y - 0.12) / 2, cz); });
    if (s.round) K.cyl(g, m.soil, W / 2 * 1.001, 0.35, 0, -H - 0.175, 0); else K.box(g, m.soil, W, 0.35, D, 0, -H - 0.175, 0);
    var n = 5, lay = H / n; for (i = 0; i < n; i++) if (s.round) K.add(K.cyl(g, i ? m.soil : m.grass, W / 2 * 0.995, lay, 0, -(i + 0.5) * lay, 0), 0.3 + i * 0.6, null, 0.6, 'dig'); else for (var j = 0; j < 4; j++) { var q = K.box(g, i ? m.soil : m.grass, W / 4, lay, D, -W / 2 + (j + 0.5) * W / 4, -(i + 0.5) * lay, 0); K.add(q, 0.3 + (i * 4 + j) * 0.17, null, 0.35, 'dig'); }
    var vol = (s.round ? PI / 4 : 1) * W * D * H * (1 + (s.swell || 0) / 100), R = Math.min(Math.cbrt(vol * 0.5), 0.95 * k), hx = W / 2 + 1.35 * k; for (i = 0; i < 9; i++) { var r = R * (0.45 + K.rnd() * 0.3), an = i * 2.4, e = i ? R * 0.55 : 0; K.blob(r, hx + Math.cos(an) * e, i ? r * 0.35 : R * 0.45, Math.sin(an) * e, m.soil); K.add(g.children[g.children.length - 1], 0.6 + i * 0.35, null, 0.5, 'pop'); }
    K.dim((s.round ? '\u00d8 ' : '') + K.len(s.l), 0, 0.02, D / 2 + 0.6 * k, W, 0); if (!s.round) K.dim(K.len(s.w), -W / 2 - 0.3 * k, 0.02, 0, D, PI / 2); K.dim(K.len(s.d), s.round ? 0 : W * 0.2, -H / 2, -D / 2 + 0.06 * k, H, 0, true);
  };

  S.columns = function (K, s) {
    var f = fit([s.h, s.dia / 100], 1.6, 5), R = Math.max(s.dia / 200 * f, 0.02), H = s.h * f, n = clamp(Math.round(s.n || 1), 1, 60), c = Math.ceil(Math.sqrt(n * 1.6)), rows = Math.ceil(n / c), sp = Math.max(R * 2 + 0.5, H * 0.45), W = (c - 1) * sp, D = (rows - 1) * sp, i; K.lawn(-W / 2 - R - 0.8, W / 2 + R + 0.8, -D / 2 - R - 0.7, D / 2 + R + 1.1, H + 0.2);
    var step = Math.min(0.35, 3 / n);
    for (i = 0; i < n; i++) { var x = -W / 2 + (i % c) * sp, z = -D / 2 + Math.floor(i / c) * sp, t = i * step; for (var j = 0; j < 4; j++) K.add(K.box(K.o.g, K.m.iron, 0.02, H * 1.04, 0.02, x + Math.cos(j * PI / 2 + 0.78) * R * 0.6, H * 0.52, z + Math.sin(j * PI / 2 + 0.78) * R * 0.6), t, [0, 1.5, 0], 0.4, 'drop'); K.add(K.cyl(K.o.g, K.m.conc, R, H, x, H / 2, z), t + 0.5, null, 1.2, 'gy'); }
    K.dim(K.len(s.h), -W / 2 - R - 0.3, H / 2, D / 2 + R, H, 0, true); K.dim('\u00d8 ' + K.len(s.dia / 100), -W / 2, 0.02, D / 2 + R + 0.35, R * 2, 0);
  };

  /* A round tank on its side: the water is a slice of the circle. */
  function lying(K, s) {
    var f = fit([s.dia / 100, s.h / 100], 3, 3), R = s.dia / 200 * f, L = s.h / 100 * f, g = K.o.g, T = K.T, lv = clamp((s.fill || 0) / 100, 0, 1) * 2 * R, y0 = 0.12;
    K.floor(-L / 2 - 0.9, L / 2 + 0.9, -R - 0.5, R + 1, 2 * R + 0.3);
    [-0.32, 0.32].forEach(function (x) { K.box(g, K.m.woods[3], 0.14, y0 + R * 0.35, R * 1.5, x * L, (y0 + R * 0.35) / 2, 0); });
    if (lv > 0.001) {
      var sh = new T.Shape(), a = Math.acos(clamp((R - lv) / R, -1, 1)), r = R - 0.03, n = 40; for (var i = 0; i <= n; i++) { var q = -a + 2 * a * i / n; sh[i ? 'lineTo' : 'moveTo'](Math.sin(q) * r, R - Math.cos(q) * r); }
      var geo = new T.ExtrudeGeometry(sh, { depth: L - 0.04, bevelEnabled: false }); geo.translate(0, 0, -L / 2 + 0.02); var w = K.mesh(g, geo, K.m.water, 0, y0, 0, true); w.rotation.y = PI / 2; K.add(w, 0.7, null, 0.8, 'pop');
    }
    var c = K.cyl(g, K.m.glass, R, L, 0, y0 + R, 0, true); c.rotation.z = PI / 2; c.renderOrder = 2; K.add(c, 0, [0, 1.5, 0], 0.6, 'drop');
    K.dim(K.len(s.h / 100), 0, 0.02, R + 0.5, L, 0); K.dim('\u00d8 ' + K.len(s.dia / 100), -L / 2 - 0.35, y0 + R, 0.1, 2 * R, 0, true);
  }

  S.tank = function (K, s) {
    if (s.lying) { lying(K, s); return; }
    var round = s.dia > 0 && s.h > 0, a = round ? [s.dia, s.dia, s.h] : [s.l, s.w, s.rh], f = fit([a[0] / 100, a[1] / 100, a[2] / 100], 3, 3), W = a[0] / 100 * f, D = a[1] / 100 * f, H = a[2] / 100 * f, g = K.o.g, p = clamp((s.fill || 0) / 100, 0, 1), e = 0.03;
    K.floor(-W / 2 - 0.9, W / 2 + 0.9, -D / 2 - 0.5, D / 2 + 1, H + 0.1);
    function body(m, r, h, y) { return round ? K.cyl(g, m, W / 2 - r, h, 0, y, 0, true) : K.box(g, m, W - 2 * r, h, D - 2 * r, 0, y, 0, true); }
    body(K.m.dark[0], -0.02, 0.05, 0.025); var gl = body(K.m.glass, 0, H, H / 2); gl.renderOrder = 2; K.add(gl, 0, [0, 1.5, 0], 0.6, 'drop');
    if (p > 0) K.add(body(K.m.water, e, H * p, H * p / 2 + 0.05), 0.7, null, 2.6, 'gy');
    K.dim((round ? '\u00d8 ' : '') + K.len(a[0] / 100), 0, 0.02, D / 2 + 0.5, W, 0); if (!round) K.dim(K.len(a[1] / 100), W / 2 + 0.45, 0.02, 0, D, PI / 2); K.dim(K.len(a[2] / 100), -W / 2 - 0.35, H / 2, 0.1, H, 0, true);
  };

  /* n pieces of l x w x h, stacked with laths in between. */
  function stack(K, n, l, w, h, mat, colors) {
    var f = fit([l], 3.4, 3.4), L = l * f, B = Math.max(w * f, 0.012), H = Math.max(h * f, 0.006), shown = clamp(n, 1, 240), g = K.o.g, per = clamp(Math.round(Math.sqrt(shown * (H + 0.02) / (B + 0.01) * 1.5)), 1, 30), rows = Math.ceil(shown / per), D = per * (B + 0.012), y = 0.08, i;
    K.floor(-L / 2 - 0.5, L / 2 + 0.5, -D / 2 - 0.5, D / 2 + 0.9, rows * (H + 0.02) + 0.3); [-0.36, 0.36].forEach(function (x) { K.box(g, K.m.woods[3], 0.08, 0.08, Math.max(D, 0.3), x * L, 0.04, 0); });
    var b = K.batch(g, mat), step = Math.min(0.14, 3.6 / shown); for (i = 0; i < shown; i++) { var r = Math.floor(i / per), left = Math.min(per, shown - r * per); K.put(b, K.pick(colors), L * (0.995 + K.rnd() * 0.005), H, B, 0, y + r * (H + 0.02) + H / 2, (i % per - (left - 1) / 2) * (B + 0.012), 0, i * step, [0, 1.3, 0.5], 0.42); if (i % per === 0 && r) [-0.36, 0.36].forEach(function (x) { K.put(b, WOOD[3], 0.04, 0.02, D, x * L, y + r * (H + 0.02) - 0.01, 0, 0, i * step, null, 0.2, 'pop'); }); }
    K.dim(K.len(l), 0, 0.02, D / 2 + 0.5, L, 0); K.tag(Math.round(n) + '\u00d7', 0, y + rows * (H + 0.02) + 0.22, 0);
  }
  S.wood = function (K, s) {
    if (s.n > 0) { stack(K, s.n, s.l, s.w, s.h, K.m.grainW, WOOD); return; }
    var f = fit([s.l, s.w, s.h], 3.4, 3.4), W = s.l * f, D = Math.max(s.w * f, 0.02), H = Math.max(s.h * f, 0.02); K.floor(-W / 2 - 0.8, W / 2 + 0.8, -D / 2 - 0.5, D / 2 + 1, H + 0.3);
    [-0.36, 0.36].forEach(function (x) { K.box(K.o.g, K.m.woods[3], 0.1, 0.08, Math.max(D, 0.3), x * W, 0.04, 0); }); var n = Math.max(1, Math.round(H / 0.12)); for (var i = 0; i < n; i++) K.add(K.box(K.o.g, K.m.woods[i % 4], W, H / n * 0.99, D, 0, 0.08 + (i + 0.5) * H / n, 0), i * 0.2, [0, 1.4, 0], 0.5, 'drop');
    K.dim(K.len(s.l), 0, 0.02, D / 2 + 0.5, W, 0); K.dim(K.len(s.w), W / 2 + 0.4, 0.02, 0, D, PI / 2); K.dim(K.len(s.h), -W / 2 - 0.3, 0.08 + H / 2, D / 2, H, 0, true);
  };
  S.steel = function (K, s) {
    var bars = s.d > 0 && s.l > 0 && s.n > 0; if (bars) { var d = Math.max(s.d / 1000, s.l * 0.007); stack(K, Math.round(s.n), s.l, d, d, metal(K), [0x8d99a3, 0x7f8b95, 0x9ba7b1]); return; }
    var W = s.pl / 1000, D = s.pw / 1000, f = fit([W, D], 3, 3); W *= f; D *= f; var H = clamp(s.pt / 1000 * f, 0.02, 1.5); K.floor(-W / 2 - 0.7, W / 2 + 0.8, -D / 2 - 0.5, D / 2 + 1, 0.6);
    [-0.3, 0.3].forEach(function (x) { K.box(K.o.g, K.m.woods[3], 0.1, 0.1, D, x * W, 0.05, 0); }); var m = metal(K); m.color.set(0x93a0aa); K.add(K.box(K.o.g, m, W, H, D, 0, 0.1 + H / 2, 0), 0.2, [0, 2, 0], 0.8, 'drop'); K.dim(K.len(s.pl / 1000), 0, 0.02, D / 2 + 0.5, W, 0); K.dim(K.len(s.pw / 1000), W / 2 + 0.4, 0.02, 0, D, PI / 2);
  };
  function metal(K) { var m = K.m.plain.clone(); m.roughness = 0.4; m.metalness = 0.35; K.o.junk.push(m); return m; }

  S.stairs = function (K, s) {
    var n = clamp(Math.round(s.steps), 1, 60), r = s.h / n, a = s.tread / 100, W = Math.max(0.3, s.width / 100), m = K.m, runs, hd = [0, 0], N, corner = s.shape !== 'straight' && n > 3;
    // A corner stair: the landing in the middle takes one of the steps.
    N = corner ? [Math.floor((n - 1) / 2), n - 1 - Math.floor((n - 1) / 2)] : [n]; var g = K.o.g, x = 0, z = 0, box = [0, 0, 0, 0], parts = [], turn = 0, k0 = 0;
    function grow(X, Z) { box = [Math.min(box[0], X), Math.max(box[1], X), Math.min(box[2], Z), Math.max(box[3], Z)]; }
    N.forEach(function (c, i) {
      parts.push({ x: x, z: z, ry: turn, n: c, k: k0 }); var dx = Math.cos(turn), dz = -Math.sin(turn), nx = -dz, nz = dx;
      [-1, 1].forEach(function (q) { grow(x + nx * q * W / 2, z + nz * q * W / 2); grow(x + dx * c * a + nx * q * W / 2, z + dz * c * a + nz * q * W / 2); });
      x += dx * c * a; z += dz * c * a; k0 += c;
      if (corner && !i) { // landing, then turn left (away) or all the way back
        var u = s.shape === 'uShape', lw = u ? 2 * W + 0.1 : W, lx = x + W / 2, lz = u ? -W / 2 - 0.05 : 0; parts.push({ land: 1, x: lx, z: lz, w: W, d: lw, y: (k0 + 1) * r }); grow(x + W, lz + lw / 2); grow(x + W, lz - lw / 2); k0++;
        if (u) { z = -W - 0.1; turn = PI; } else { x += W / 2; z = -W / 2; turn = PI / 2; }
      }
    });
    var L = parts[parts.length - 1], dx = Math.cos(L.ry), dz = -Math.sin(L.ry), ex = L.x + dx * (L.n * a + 0.45), ez = L.z + dz * (L.n * a + 0.45); grow(ex + Math.abs(dx) * 0.45, ez + Math.abs(dz) * 0.45); grow(ex - Math.abs(dx) * 0.45, ez - Math.abs(dz) * 0.45);
    K.floor(box[0] - 0.6, box[1] + 0.5, box[2] - 0.4, box[3] + 0.9, s.h + (s.rail ? 1 : 0.2)); K.o.cx = (box[0] + box[1] - 0.1) / 2;
    var t = 0.2, step = Math.min(0.22, 3.4 / n), ang = Math.atan2(r, a);
    parts.forEach(function (p) {
      if (p.land) { K.add(K.box(g, m.woods[2], p.w, 0.05, p.d, p.x, p.y - 0.025, p.z), t, [0, 1.2, 0], 0.5, 'drop'); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { K.add(K.box(g, m.woods[1], 0.08, p.y - 0.05, 0.08, p.x + q[0] * (p.w / 2 - 0.05), (p.y - 0.05) / 2, p.z + q[1] * (p.d / 2 - 0.05)), t, null, 0.4, 'gy'); }); t += 0.5; return; }
      var G = K.group(p.x, p.k * r, p.z, p.ry), len = Math.hypot(p.n * a, p.n * r), sn = clamp(Math.round(s.stringers || 2), 1, 5), i;
      for (i = 0; i < sn; i++) { var side = sn === 1 ? 0 : -1 + 2 * i / (sn - 1), b = K.box(G, m.woods[1], len, 0.24, 0.045, p.n * a / 2 + 0.05, p.n * r / 2 - 0.06, side * (W / 2 - 0.023)); b.rotation.z = ang; K.add(b, t + i * 0.12, [0, 1.3, 0], 0.5); }
      t += 0.5; for (i = 0; i < p.n; i++) { if (s.risers) K.add(K.box(G, m.wallM, 0.018, r - 0.035, W, i * a + 0.01, i * r + r / 2 - 0.02, 0), t + i * step, [-0.7, 0, 0], 0.32); K.add(K.box(G, m.woods[2], a + 0.03, 0.04, W, i * a + a / 2 - 0.01, (i + 1) * r - 0.02, 0), t + i * step + 0.12, [-0.4, 0.7, 0], 0.36); }
      t += p.n * step + 0.2;
      if (s.rail && p.n > 1) { var posts = Math.max(1, Math.round(p.n * a / 0.55)); for (i = 0; i <= posts; i++) { var k = Math.round(i * (p.n - 1) / posts); K.add(K.box(G, m.iron, 0.025, 0.88, 0.025, (k + 0.5) * a, (k + 1) * r + 0.44, W / 2 - 0.05), t + i * 0.06, [0, 0.8, 0], 0.35); } var h = K.box(G, m.woods[3], Math.hypot((p.n - 1) * a, (p.n - 1) * r) + 0.12, 0.05, 0.06, p.n * a / 2, (p.n + 1) * r / 2 + 0.9, W / 2 - 0.05); h.rotation.z = ang; K.add(h, t + 0.4, [0, 0.9, 0], 0.4); t += 0.6; }
    });
    var F = K.group(ex, s.h - 0.1, ez, L.ry); K.box(F, m.wallM, 0.9, 0.2, W + 0.2, 0, 0, 0); [-1, 1].forEach(function (q) { K.box(F, m.conc, 0.09, s.h - 0.2, 0.09, 0.38, -s.h / 2, q * W / 2); }); K.add(F, t, [0, 1.2, 0], 0.5, 'drop');
    K.dim(K.len(s.h), box[0] - 0.3, s.h / 2, parts[0].z + W / 2, s.h, 0, true); if (!corner) K.dim(K.len(n * a), n * a / 2, 0.02, W / 2 + 0.45, n * a, 0);
  };

  S.roof = function (K, s) {
    var run = s.run / 100, rise = s.rise / 100, known = s.width > 0, W = known ? s.width : clamp(run * 1.4, 3, 8), f = fit([run, W, rise], 3.2, 9); run *= f; rise *= f; W *= f;
    var H = Math.min(2.2 * f, Math.max(1, run * 0.7)), g = K.o.g, m = K.m, x = W / 2, z = run / 2, len = Math.hypot(run, rise), ang = Math.atan2(rise, run), i, over = 0.25; K.lawn(-x - 1, x + 1, -z - 0.9, z + 1.5, H + rise + 0.4);
    var wm = K.m.stoneW.clone(); wm.color.set(0xb9694a); K.o.junk.push(wm);
    K.box(g, wm, W, H, 0.12, 0, H / 2, z - 0.06); K.box(g, wm, W, H + rise, 0.12, 0, (H + rise) / 2, -z + 0.06);
    var sh = new K.T.Shape(); sh.moveTo(-z, 0); sh.lineTo(z, 0); sh.lineTo(z, H); sh.lineTo(-z, H + rise); [-1, 1].forEach(function (q) { var b = K.mesh(g, new K.T.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: false }), wm, q > 0 ? x : -x + 0.12, 0, 0); b.rotation.y = -PI / 2; });
    K.box(g, m.dark[0], 0.95, Math.min(2, H * 0.85), 0.04, -W * 0.22, Math.min(2, H * 0.85) / 2, z + 0.01); K.box(g, m.glass, 1.1, H * 0.4, 0.04, W * 0.2, H * 0.6, z + 0.01, true); K.box(g, m.white, 1.2, H * 0.4 + 0.1, 0.02, W * 0.2, H * 0.6, z + 0.004); K.box(g, m.dark[2], 1.1, H * 0.4, 0.02, W * 0.2, H * 0.6, z + 0.012); K.box(g, m.white, 0.05, H * 0.4, 0.03, W * 0.2, H * 0.6, z + 0.02);
    // Slope: a group whose z runs down the roof.
    var R = K.group(0, H + rise / 2 + 0.05, 0); R.rotation.x = ang; var l0 = -len / 2 - 0.05, l1 = len / 2 + over, X = x + 0.2, n = clamp(Math.round(2 * X / 0.6), 2, 60), rb = K.batch(R, m.grainW), t = 0;
    for (i = 0; i <= n; i++) K.put(rb, WOOD[i % 4], 0.06, 0.14, l1 - l0, -X + 0.03 + i * (2 * X - 0.06) / n, 0.07, (l0 + l1) / 2, 0, i * Math.min(0.1, 1.2 / n), [0, 1.4, 0], 0.4); t = 1.4;
    var y = 0.16, tile = s.material === 'tiles';
    if (tile) { var bs = clamp((s.batten || 32) / 100 * f, 0.12, 2), bn = Math.min(80, Math.floor((l1 - l0) / bs)); for (i = 0; i <= bn; i++) K.put(rb, WOOD[2], 2 * X, 0.03, 0.045, 0, y, l1 - 0.03 - i * bs, 0, t + i * Math.min(0.06, 1 / (bn + 1)), null, 0.4, 'gx'); t += 1.2; y += 0.04;
      t = grid(K, R, m.stoneW, [-X, X, l0, l1], Math.max(0.1, 0.3 * f), bs, { gap: 0.012, colors: [0xb5532f, 0xa94a29, 0xc06038, 0x9d4426], thick: 0.035, y: y, reverse: true, t0: t, from: [0, 1.2, 0] });
      K.add(K.cyl(R, m.wallM, 0.09, 2 * X, 0, y + 0.01, l0 + 0.03), t - 0.2, [0, 1, 0], 0.4, 'drop').rotation.z = PI / 2; K.o.P[K.o.P.length - 1].m.material = tileM(K);
    } else { K.put(rb, PLY[1], 2 * X, 0.02, l1 - l0, 0, y, (l0 + l1) / 2, 0, t, null, 0.8, 'gx'); t += 0.9; var metalRoof = s.material === 'metal'; grid(K, R, metalRoof ? metal(K) : m.stoneW, [-X, X, l0, l1], metalRoof ? 1 : s.material === 'epdm' ? 2 * X : 1, l1 - l0, { gap: 0.012, colors: metalRoof ? [0x6d7b86, 0x667480] : [0x2b2f33, 0x30353a], thick: 0.02, y: y + 0.025, t0: t, kind: 'gz', wave: 9, time: 1.6, dur: 0.8 }); if (metalRoof) for (i = 0; i <= 2 * X; i++) K.put(rb, 0x5d6973, 0.03, 0.05, l1 - l0, -X + i, y + 0.05, (l0 + l1) / 2, 0, t + 1.2 + i * 0.05, null, 0.6, 'gz'); }
    K.tag((Math.round(ang * 1800 / PI) / 10 + '\u00b0').replace('.', s.comma ? ',' : '.'), 0, H + rise * 0.6 + 0.5, z * 0.2);
    if (known) K.dim(K.len(s.width), 0, 0.02, z + 1, W, 0); K.dim(K.len(s.run / 100), x + 0.55, 0.02, 0, run, PI / 2); if (rise > 0.1) K.dim(K.len(s.rise / 100), -x - 0.5, H + rise / 2, -z, rise, 0, true);
  };
  function tileM(K) { var m = K.m.stoneW.clone(); m.color.set(0x9d4426); K.o.junk.push(m); return m; }

  S.drill = function (K, s) {
    var g = K.o.g, m = K.m, wall = K.m.conc, i, th;
    if (s.saw) { // a cut with the blade still in it
      var f = fit([s.saw], 2.4, 5), L = s.saw * f, fl = s.floor, d = clamp(s.depth / 100 * f, 0.05, 1.2); K.floor(-L / 2 - 0.7, L / 2 + 0.7, -0.9, 1.5, fl ? d + 0.8 : 2);
      var P = fl ? K.group(0, d, 0) : upright(K, 0, 1, d / 2); if (fl) K.box(g, wall, L + 0.9, d, 1.8, 0, d / 2, 0.1); else K.box(g, wall, L + 0.9, 1.8, d, 0, 0.9, 0);
      K.add(K.box(P, m.iron, L, 0.006, 0.035, 0, 0.002, 0, true), 0.5, null, 2.8, 'gx'); var B = K.group(L / 2, 0.06, 0, 0, P), c = K.cyl(B, m.dark[1], 0.32, 0.018, 0, 0, 0); c.rotation.x = PI / 2; var c2 = K.cyl(B, K.m.white, 0.07, 0.05, 0, 0, 0); c2.rotation.x = PI / 2; K.add(B, 0.5, [-L, 0, 0], 2.8, 'line');
      K.dim(K.len(s.saw), 0, 0.02, 1.22, L, 0); return;
    }
    var hs = []; (s.holes || []).forEach(function (h) { for (var j = 0; j < h.n && hs.length < 24; j++) if (h.d > 0) hs.push(h); }); if (!hs.length) return;
    var big = Math.max.apply(null, hs.map(function (h) { return h.d; })) / 1000, q = fit([big], 0.22, 0.45); th = clamp(Math.max.apply(null, hs.map(function (h) { return h.t; })) / 100 * q, 0.08, 1.2);
    var cell = big * q * 1.7, col = Math.ceil(Math.sqrt(hs.length * 1.8)), rows = Math.ceil(hs.length / col), W = Math.max(col * cell + 0.4, 1.6), H = Math.max(rows * cell + 0.5, 1.4); K.floor(-W / 2 - 0.4, W / 2 + 0.4, -th - 0.3, th + 1.3, H + 0.1); K.box(g, wall, W, H, th, 0, H / 2, -th / 2);
    var step = Math.min(0.55, 5 / hs.length); hs.forEach(function (h, i) { var r = h.d / 2000 * q, x = (i % col - (Math.min(col, hs.length - Math.floor(i / col) * col) - 1) / 2) * cell, y = H - 0.25 - (Math.floor(i / col) + 0.5) * cell, t = 0.3 + i * step, k = K.cyl(g, m.dark[1], r, 0.006, x, y, 0.001, true); k.rotation.x = PI / 2; K.add(k, t, null, 0.25, 'pop'); var d = Math.min(h.t / 100 * q, th), out = 0.55 * d + 0.12, core = K.cyl(g, K.m.stoneW, r * 0.93, d, x, y, out - d / 2 + 0.1); core.rotation.x = PI / 2; K.add(core, t + 0.15, [0, 0, -out - 0.1], 0.9); });
    var one = {}; hs.forEach(function (h) { one[h.d] = 1; }); K.tag(Object.keys(one).slice(0, 4).map(function (d) { return '\u00d8 ' + d; }).join(' / ') + ' mm', 0, 0.1, th + 0.9);
  };
})();
