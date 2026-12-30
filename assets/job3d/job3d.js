/* A job that builds itself in 3D, from the user's own sizes. Used by the app
 * (WebView) and the website. scenes.js has one scene per calculator.
 *
 *   var j = new Job3D(canvas);
 *   j.set({kind:'brick', l:5, h:2.6, ...});   // imp:true = feet, comma:true = 1,5
 *   j.play();
 *
 * Drawing stops when nothing moves. */
(function () {
  'use strict';
  function Job3D(canvas) {
    var T = THREE, self = this;
    T.ColorManagement.legacyMode = false;
    var R = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
    R.outputEncoding = T.sRGBEncoding;
    R.toneMapping = T.ACESFilmicToneMapping;
    R.shadowMap.enabled = true;
    R.shadowMap.type = T.PCFSoftShadowMap;
    R.setClearColor(0, 0);
    var dpr = Math.min(window.devicePixelRatio || 1, 2);

    var scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, 0.1, 1000);
    var hemi = new T.HemisphereLight(0xd6ebff, 0x7c8a58, 0.85);
    var sun = new T.DirectionalLight(0xfff0d6, 2.7);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.03; R.localClippingEnabled = true;
    scene.add(hemi, sun, sun.target);
    var lights = [0, 1, 2].map(function () { var l = new T.PointLight(0xffb45e, 0, 6, 2); scene.add(l); return l; });

    var seed = 7;
    function rnd() { return (seed = (seed * 16807) % 2147483647) / 2147483647; }
    function pick(a) { return a[Math.floor(rnd() * a.length)]; }
    function tex(draw, rep) {
      var c = document.createElement('canvas'); c.width = c.height = 256; draw(c.getContext('2d'), 256);
      var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 4; return t;
    }
    var grain = tex(function (g, s) {
      g.fillStyle = '#fff'; g.fillRect(0, 0, s, s);
      for (var i = 0; i < 70; i++) {
        g.strokeStyle = 'rgba(70,35,10,' + (0.05 + rnd() * 0.16) + ')'; g.lineWidth = 0.6 + rnd() * 1.8;
        var y = rnd() * s, a = rnd() * 6; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(s / 3, y + a, s * 0.66, y - a, s, y); g.stroke();
      }
    }, 1);
    function speck(alpha, n) {
      return tex(function (g, s) {
        g.fillStyle = '#fff'; g.fillRect(0, 0, s, s);
        for (var i = 0; i < n; i++) { g.fillStyle = 'rgba(' + (rnd() < 0.5 ? '0,0,0' : '255,255,255') + ',' + rnd() * alpha + ')'; g.fillRect(rnd() * s, rnd() * s, 2, 1 + rnd() * 4); }
      }, 3);
    }
    function M(color, o) { var m = new T.MeshStandardMaterial({ color: color, roughness: 0.85 }); if (o) m.setValues(o); return m; }
    var stoneT = speck(0.16, 2500);
    var grass = M(0x76a63e, { map: speck(0.35, 5000) }), soil = M(0x74502f, { map: speck(0.4, 2500) });
    var woods = [0xc98a4a, 0xb97a3c, 0xd39a58, 0xad6d33].map(function (c) { return M(c, { map: grain }); });
    var dark = [0x3b434b, 0x363e46, 0x414a52, 0x343b43].map(function (c) { return M(c, { map: grain, roughness: 0.7 }); });
    var conc = M(0xb4b6b4, { map: stoneT }), iron = M(0x22262b, { roughness: 0.45, metalness: 0.5 });
    var pave = [0xa9a59c, 0x9c988f, 0xb4b0a7].map(function (c) { return M(c, { map: stoneT }); });
    var leaf = [0x4f8a35, 0x3f7a30, 0x64983c].map(function (c) { return M(c, { flatShading: true }); }), trunk = M(0x6e4a2c);
    var glow = M(0xffe2ae, { emissive: new T.Color(0xffb04a), emissiveIntensity: 0 });
    var mark = new T.MeshBasicMaterial({ color: 0x1f74bd, toneMapped: false });
    // White ones get their colour per box.
    var white = M(0xffffff), grainW = M(0xffffff, { map: grain }), stoneW = M(0xffffff, { map: stoneT }), plain = M(0xffffff, { roughness: 0.95 });
    var bed = M(0x8f8a80, { map: stoneT }), wallM = M(0xe9e4da), floorM = M(0xcfc8ba, { map: stoneT });
    var glass = M(0xbfe0f5, { transparent: true, opacity: 0.32, roughness: 0.1, depthWrite: false }), water = M(0x2f8fd0, { transparent: true, opacity: 0.8, roughness: 0.15 });
    var unit = new T.BoxGeometry(1, 1, 1), cylG = new T.CylinderGeometry(1, 1, 1, 28), ico = new T.IcosahedronGeometry(1, 1);

    function box(parent, m, w, h, d, x, y, z, noShadow) {
      var b = new T.Mesh(unit, m); b.scale.set(w, h, d); b.position.set(x, y, z);
      b.castShadow = !noShadow; b.receiveShadow = true; parent.add(b); return b;
    }
    function blob(o, r, x, y, z, mat) {
      var m = new T.Mesh(ico, mat || pick(leaf)); m.scale.set(r * (0.8 + rnd() * 0.4), r * (0.8 + rnd() * 0.4), r * (0.8 + rnd() * 0.4));
      m.position.set(x, y, z); m.rotation.y = rnd() * 6; m.castShadow = m.receiveShadow = true; o.g.add(m);
    }

    var world = null;
    // Sizes as people write them; the app sends metres and the unit setting.
    function num(v, dec) { var t = v.toFixed(dec); if (dec) t = t.replace(/\.?0+$/, ''); return spec.comma ? t.replace('.', ',') : t; }
    var spec = {};

    /* The toolbox a scene builds with: see scenes.js. */
    function kit(o) {
      var K = {
        T: T, o: o, rnd: rnd, pick: pick, imp: !!spec.imp,
        m: { grass: grass, soil: soil, woods: woods, dark: dark, conc: conc, iron: iron, pave: pave, leaf: leaf, trunk: trunk, glow: glow, mark: mark, white: white, grainW: grainW, stoneW: stoneW, plain: plain, glass: glass, water: water, wallM: wallM, floorM: floorM, bed: bed },
        len: function (m) {
          if (spec.imp) { var ft = m / 0.3048; return ft < 1 ? num(m / 0.0254, 1) + ' in' : num(ft, 1) + ' ft'; }
          return m < 1 ? num(m * 100, 1) + ' cm' : num(m, 2) + ' m';
        },
        area: function (a) { return spec.imp ? num(a / 0.09290304, 0) + ' ft\u00b2' : num(a, 1) + ' m\u00b2'; },
        seed: function (n) { seed = n; },
        group: function (x, y, z, ry, parent) { var g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry || 0; (parent || o.g).add(g); return g; },
        box: box,
        mesh: function (parent, geo, m, x, y, z, noShadow) { var b = new T.Mesh(geo, m); o.junk.push(geo); b.position.set(x, y, z); b.castShadow = !noShadow; b.receiveShadow = true; parent.add(b); return b; },
        cyl: function (parent, m, r, h, x, y, z, noShadow) { var b = new T.Mesh(cylG, m); b.scale.set(r, h, r); b.position.set(x, y, z); b.castShadow = !noShadow; b.receiveShadow = true; parent.add(b); return b; },
        add: function (m, t, from, dur, kind) {
          o.P.push({ m: m, t: t, dur: dur || 0.5, p: m.position.clone(), s: m.scale.clone(), f: from, kind: kind, u: -1 });
          o.end = Math.max(o.end, t + (dur || 0.5)); return m;
        },
        // Many equal boxes in one go; every box still flies in on its own.
        batch: function (parent, m, clip) {
          if (clip) {
            m = m.clone(); o.junk.push(m); m.clipShadows = true; parent.updateWorldMatrix(true, false);
            m.clippingPlanes = [[1, 0, 0, -clip[0]], [-1, 0, 0, clip[1]], [0, 0, 1, -clip[2]], [0, 0, -1, clip[3]]].map(function (q) { return new T.Plane(new T.Vector3(q[0], q[1], q[2]), q[3]).applyMatrix4(parent.matrixWorld); });
          }
          var b = { parent: parent, m: m, n: [] }; o.B.push(b); return b;
        },
        put: function (b, color, w, h, d, x, y, z, ry, t, from, dur, kind) {
          b.n.push({ c: color, s: new T.Vector3(w, h, d), p: new T.Vector3(x, y, z), r: ry || 0, t: t, f: from, dur: dur || 0.4, kind: kind, u: -1 });
          o.end = Math.max(o.end, t + (dur || 0.4));
        },
        bounds: function (x0, x1, z0, z1, h, y0) { o.cx = (x0 + x1) / 2; o.cz = (z0 + z1) / 2; o.w = x1 - x0; o.d = z1 - z0; o.h = h; o.y0 = y0 === undefined ? -0.6 : y0; },
        lawn: function (x0, x1, z0, z1, h) {
          K.bounds(x0, x1, z0, z1, h || 2.6);
          box(o.g, grass, o.w, 0.18, o.d, o.cx, -0.09, o.cz, true); box(o.g, soil, o.w * 0.996, 0.5, o.d * 0.996, o.cx, -0.43, o.cz, true);
        },
        floor: function (x0, x1, z0, z1, h) {
          K.bounds(x0, x1, z0, z1, h || 1.4, -0.3);
          box(o.g, floorM, o.w, 0.1, o.d, o.cx, -0.05, o.cz, true); box(o.g, conc, o.w * 0.996, 0.2, o.d * 0.996, o.cx, -0.2, o.cz, true);
        },
        // Two low walls, cut open so you look into the room.
        room: function (x0, x1, z0, z1, h) {
          h = h || 0.9; K.floor(x0 - 0.12, x1 + 0.5, z0 - 0.12, z1 + 0.75, h + 0.1);
          box(o.g, wallM, x1 - x0 + 0.12, h, 0.12, (x0 + x1) / 2 - 0.06, h / 2, z0 - 0.06); box(o.g, wallM, 0.12, h, z1 - z0, x0 - 0.06, h / 2, (z0 + z1) / 2);
        },
        blob: function (r, x, y, z, m) { blob(o, r, x, y, z, m); },
        bush: function (x, z, r) { for (var i = 0; i < 4; i++) blob(o, r, x + (rnd() - 0.5) * r * 1.6, r * 0.5, z + (rnd() - 0.5) * r); },
        tree: function (x, z, h) { box(o.g, trunk, 0.16, h * 0.6, 0.16, x, h * 0.3, z); for (var i = 0; i < 6; i++) blob(o, h * 0.2, x + (rnd() - 0.5) * h * 0.34, h * 0.64 + rnd() * h * 0.3, z + (rnd() - 0.5) * h * 0.3); },
        tag: function (txt, x, y, z, parent) { var sp = sprite(o, txt); sp.position.set(x, y, z); (parent || o.g).add(sp); o.late.push([sp, 'pop']); return sp; },
        // Measuring line on the ground along x, turned by ry; up = standing line for a height.
        dim: function (txt, x, y, z, len, ry, up) {
          if (!(len > 0)) return; var g = K.group(x, y, z, ry), k = Math.max(o.w, o.d, o.h) / 9; if (up) g.rotation.z = Math.PI / 2;
          box(g, mark, len, 0.012 * k, 0.035 * k, 0, 0, 0, true); [-1, 1].forEach(function (q) { box(g, mark, 0.04 * k, 0.012 * k, 0.3 * k, q * len / 2, 0, 0, true); });
          var sp = sprite(o, txt); if (up) sp.position.y = 0; else sp.position.y = 0.2 * k; g.add(sp); o.late.push([g, 'pop']);
        }
      };
      return K;
    }

    function sprite(o, txt) {
      var c = document.createElement('canvas'), q = c.getContext('2d'), r = 30, font = '700 56px Roboto,Figtree,"Segoe UI",sans-serif'; c.height = 96;
      q.font = font; c.width = Math.ceil(q.measureText(txt).width) + 72; var cw = c.width;
      q.fillStyle = '#1f74bd'; q.beginPath(); q.moveTo(r, 4); q.arcTo(cw - 4, 4, cw - 4, 92, r); q.arcTo(cw - 4, 92, 4, 92, r); q.arcTo(4, 92, 4, 4, r); q.arcTo(4, 4, cw - 4, 4, r); q.fill();
      q.fillStyle = '#fff'; q.font = font; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(txt, cw / 2, 51);
      var ct = new T.CanvasTexture(c); ct.encoding = T.sRGBEncoding; ct.generateMipmaps = false; ct.minFilter = T.LinearFilter;
      var sp = new T.Sprite(new T.SpriteMaterial({ map: ct, toneMapped: false, depthTest: false, sizeAttenuation: false })), kk = 0.044;
      sp.scale.set(kk * cw / 96, kk, 1); sp.renderOrder = 5; o.junk.push(ct, sp.material); return sp;
    }

    function build(s) {
      seed = 11;
      var o = { g: new T.Group(), P: [], B: [], junk: [], late: [], lamps: [], gates: [], end: 0, y0: -0.6 }, K = kit(o);
      Job3D.scenes[s.kind](K, s);
      var t0 = Math.max(0, o.end - 0.2); o.late.forEach(function (l) { K.add(l[0], t0, null, 0.4, l[1]); });
      if (o.end > 9) {        // never let people wait longer than this
        var fast = 9 / o.end; o.end = 9; o.P.forEach(function (q) { q.t *= fast; q.dur *= fast; }); o.B.forEach(function (b) { b.n.forEach(function (q) { q.t *= fast; q.dur *= fast; }); });
      }
      var col = new T.Color();
      o.B.forEach(function (b) {
        if (!b.n.length) return; var im = new T.InstancedMesh(unit, b.m, b.n.length); im.castShadow = im.receiveShadow = true; im.frustumCulled = false;
        b.n.forEach(function (q, i) { im.setColorAt(i, col.setHex(q.c)); }); b.im = im; b.parent.add(im);
      });
      return o;
    }

    function backE(u) { var c = 1.4, v = u - 1; return 1 + (c + 1) * v * v * v + c * v * v; }
    function bounce(u) { var n = 7.56, d = 2.75; if (u < 1 / d) return n * u * u; if (u < 2 / d) return n * (u -= 1.5 / d) * u + 0.75; if (u < 2.5 / d) return n * (u -= 2.25 / d) * u + 0.9375; return n * (u -= 2.625 / d) * u + 0.984; }

    var orbit = 0, time = 0, playing = false, yaw = 0.5, pitch = 0.33, swing = 0, idle = 0, visible = true, dirty = true, raf = 0, last = 0, night = false;
    var M4 = new T.Matrix4(), Q = new T.Quaternion(), UP = new T.Vector3(0, 1, 0), vp = new T.Vector3(), vs = new T.Vector3();
    /* Where a part is at u (0..1) of its own movement. */
    function part(q, u) {
      vp.copy(q.p); vs.copy(q.s);
      if (q.kind === 'pop') { vs.multiplyScalar(Math.max(0.001, backE(u))); return; }
      if (q.kind === 'line') { var b = 1 - u * u * (3 - 2 * u); vp.set(q.p.x + q.f[0] * b, q.p.y + q.f[1] * b, q.p.z + q.f[2] * b); return; }   // along with gx
      if (q.kind === 'gx' || q.kind === 'gy' || q.kind === 'gz' || q.kind === 'dig') {     // grows from its low end; dig sinks away
        var a = q.kind === 'gx' ? 'x' : q.kind === 'gz' ? 'z' : 'y', e = u * u * (3 - 2 * u); if (q.kind === 'dig') e = 1 - e;
        e = Math.max(0.0005, e); vp[a] = q.p[a] - q.s[a] / 2 * (1 - e); vs[a] = q.s[a] * e; return;
      }
      var k = 1 - (q.kind === 'drop' ? bounce(u) : backE(u)); if (q.f) vp.set(q.p.x + q.f[0] * k, q.p.y + q.f[1] * k, q.p.z + q.f[2] * k);
    }
    function pose() {
      world.P.forEach(function (q) {
        var u = Math.min(1, Math.max(0, (time - q.t) / q.dur)); if (u === q.u) return; q.u = u;
        q.m.visible = q.kind === 'dig' ? u < 1 : u > 0; if (!q.m.visible) return; part(q, u); q.m.position.copy(vp); q.m.scale.copy(vs);
      });
      world.B.forEach(function (b) {
        if (!b.im) return; var ch = false;
        for (var i = 0; i < b.n.length; i++) {
          var q = b.n[i], u = Math.min(1, Math.max(0, (time - q.t) / q.dur)); if (u === q.u) continue; q.u = u; ch = true;
          if (u > 0) part(q, u); else { vp.copy(q.p); vs.set(0, 0, 0); }
          b.im.setMatrixAt(i, M4.compose(vp, Q.setFromAxisAngle(UP, q.r), vs));
        }
        if (ch) b.im.instanceMatrix.needsUpdate = true;
      });
      world.gates.forEach(function (q) { q.g.rotation.y = q.dir * swing; });
    }
    var v = new T.Vector3(), v2 = new T.Vector3();
    function light() {
      var o = world;
      glow.emissiveIntensity = night ? 3 : 0; hemi.intensity = night ? 0.42 : 0.85; hemi.color.set(night ? 0x7ea4e8 : 0xd6ebff);
      sun.color.set(night ? 0x9db9f5 : 0xfff0d6); sun.intensity = night ? 0.55 : 2.7; R.toneMappingExposure = night ? 1.05 : 0.62;
      var r = Math.max(o.w, o.d, o.h) * 0.75 + 1, c = sun.shadow.camera;
      sun.position.set(o.cx - r * 0.7, r * 1.25, r * 0.95 + o.cz); sun.target.position.set(o.cx, 0, o.cz);
      if (c.right !== r) { c.left = c.bottom = -r; c.right = c.top = r; c.far = r * 5; c.updateProjectionMatrix(); }
      lights.forEach(function (p, i) {
        var l = o.lamps.length && o.lamps[Math.round((i + 0.5) * (o.lamps.length - 1) / 3)];
        p.intensity = night && l && l.visible ? 2.6 : 0; if (l) { v.set(0, 0, 7); l.updateWorldMatrix(true, false); p.position.copy(l.localToWorld(v)); }
      });
    }
    function frameCam() {
      var yw = yaw + 0.12 * Math.sin(orbit * 0.45), o = world, w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return false;
      var pr = R.getPixelRatio(); if (pr !== dpr || self._w !== w || self._h !== h) { self._w = w; self._h = h; R.setPixelRatio(dpr); R.setSize(w, h, false); }
      cam.aspect = w / h; cam.updateProjectionMatrix();
      var c = new T.Vector3(o.cx, (o.h + o.y0) / 2 + 0.05 * o.h, o.cz), dir = new T.Vector3(Math.sin(yw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yw) * Math.cos(pitch));
      cam.position.copy(c).add(dir); cam.lookAt(c);
      var X = new T.Vector3().setFromMatrixColumn(cam.matrix, 0), Y = new T.Vector3().setFromMatrixColumn(cam.matrix, 1), t = Math.tan(cam.fov * Math.PI / 360), tx = t * cam.aspect * 0.95, ty = t * 0.92, D = 0, i, pts = [];
      [-1, 1].forEach(function (sx) { [-1, 1].forEach(function (sz) { [o.y0, o.h].forEach(function (y) { pts.push(new T.Vector3(o.cx + sx * o.w / 2, y, o.cz + sz * o.d / 2)); }); }); });
      function need() { D = 0; pts.forEach(function (p) { v2.copy(p).sub(c); var zz = v2.dot(dir); D = Math.max(D, Math.abs(v2.dot(X)) / tx + zz, Math.abs(v2.dot(Y)) / ty + zz); }); }
      need();
      for (i = 0; i < 4; i++) {     // move the middle until both sides have the same margin
        var x0 = 9, x1 = -9, y0 = 9, y1 = -9; pts.forEach(function (p) { v2.copy(p).sub(c); var zz = D - v2.dot(dir), a = v2.dot(X) / zz, b = v2.dot(Y) / zz; x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); });
        c.addScaledVector(X, (x0 + x1) / 2 * D).addScaledVector(Y, (y0 + y1) / 2 * D); need();
      }
      cam.position.copy(c).addScaledVector(dir, D); return true;
    }

    // Slow phone: first a lower resolution, then no shadows.
    var slow = 0, frames = 0, level = 0;
    function quality(dt) {
      // The first frames compile shaders; after that eight slow ones more than fast ones.
      if (++frames < 6) return; slow = Math.max(0, slow + (dt > 0.045 ? 1 : -1));
      if (slow > 8 && level < 3) {
        level++; frames = 0; slow = 0;
        if (level === 1) dpr = Math.min(dpr, 1.25); else if (level === 2) { sun.castShadow = false; } else dpr = 0.85;
      }
    }
    function tick(now) {
      raf = 0; if (!world || !visible) return;
      var real = (now - last) / 1000, dt = Math.min(0.05, real); if (last && playing) quality(real); last = now;
      if (playing) { time += dt; if (time >= world.end + 0.05) { time = world.end + 0.05; playing = false; idle = 0; } dirty = true; }
      var want = !playing && time >= world.end ? 0.85 : 0;
      if (Math.abs(want - swing) > 0.003) { swing += (want - swing) * Math.min(1, dt * 2.4); dirty = true; }
      if (!grab && idle < 7) { idle += dt; orbit += dt; dirty = true; }
      if (dirty) { pose(); light(); if (frameCam()) R.render(scene, cam); dirty = false; wake(); }
    }
    function wake() { if (!raf && visible) raf = requestAnimationFrame(tick); }
    function kick() { dirty = true; if (!raf) last = 0; wake(); }

    var grab = null;
    canvas.addEventListener('pointerdown', function (e) { grab = [e.clientX, e.clientY, yaw, pitch]; try { canvas.setPointerCapture(e.pointerId); } catch (x) { /* old WebView */ } });
    canvas.addEventListener('pointermove', function (e) {
      if (!grab) return; yaw = grab[2] - (e.clientX - grab[0]) * 0.01; pitch = Math.min(1.25, Math.max(0.06, grab[3] + (e.clientY - grab[1]) * 0.007)); idle = 99; kick();
    });
    ['pointerup', 'pointercancel'].forEach(function (n) { canvas.addEventListener(n, function () { grab = null; }); });
    window.addEventListener('resize', kick);
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); });
    canvas.addEventListener('webglcontextrestored', kick);

    /* Shows another fence. Without play() it stands there finished. */
    this.set = function (s) {
      spec = s; night = !!s.night; canvas.classList.toggle('night', night);
      if (world) {
        scene.remove(world.g); world.junk.forEach(function (j) { j.dispose(); });
        world.B.forEach(function (b) { if (b.im) b.im.dispose(); }); world = null;
      }
      if (!Job3D.scenes[s.kind]) return;
      world = build(s); if (s.kind !== self._k) { self._k = s.kind; yaw = 0.5; pitch = world.pitch || 0.33; } scene.add(world.g); time = world.end + 0.05; playing = false; kick();
    };
    this.setNight = function (on) { night = !!on; canvas.classList.toggle('night', night); kick(); };
    this.play = function () { if (!world) return; time = 0; swing = 0; playing = true; idle = 0; kick(); };
    this.setVisible = function (on) { visible = !!on; if (on) kick(); };
    this.stats = function () { return { level: level, dpr: dpr, parts: world ? world.P.length + world.B.reduce(function (a, b) { return a + b.n.length; }, 0) : 0, end: world && world.end, calls: R.info.render.calls, drawing: !!raf }; };
  }
  Job3D.scenes = {};
  window.Job3D = Job3D;
})();
