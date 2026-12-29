// The 3D parts: the podium on the front page and the falling meeple in the winner reveal.
const Stage = (() => {
  const T = window.THREE;
  let ok = !!T;
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  if (!ok) return { ok: false };

  // A piece in 3D: the outline cut thick like wood, with its face laid on the front.
  const X = x => (x - 50) / 50, Y = y => (96 - y) / 50, geos3 = {}, mats3 = {};
  const outline = s => {
    const p = new T.Shape();
    if (Array.isArray(s) && s[0] === 'e') p.absellipse(X(s[1]), Y(s[2]), s[3] / 50, s[4] / 50, 0, Math.PI * 2, false, -(s[5] || 0));
    else if (Array.isArray(s)) Meeple.limb(s).forEach(([x, y], i) => i ? p.lineTo(X(x), Y(y)) : p.moveTo(X(x), Y(y)));
    else for (const [, k, v] of s.matchAll(/([MCL])([^MCLZ]*)/g)) { const n = v.match(/-?[\d.]+/g).map(Number), q = n.map((a, i) => i % 2 ? Y(a) : X(a)); if (k === 'M') p.moveTo(...q); else for (let i = 0, w = k === 'C' ? 6 : 2; i < q.length; i += w) k === 'C' ? p.bezierCurveTo(...q.slice(i, i + 6)) : p.lineTo(...q.slice(i, i + 2)); }
    return p;
  };
  const bodyGeo = k => {
    if (geos3[k]) return geos3[k];
    const g = new T.ExtrudeGeometry(Meeple.kinds[k].body.map(outline), { depth: .42, bevelEnabled: true, bevelThickness: .09, bevelSize: k === 'meeple' ? .06 : .035, bevelSegments: 5, curveSegments: 14 });
    g.translate(0, k === 'meeple' ? .06 : .035, -.21); return geos3[k] = g;
  };
  const paint = c => new T.MeshPhysicalMaterial({ color: c, roughness: .42, clearcoat: .55, clearcoatRoughness: .3 });
  const piece = (color, kind) => {
    const k = Meeple.any(kind), K = Meeple.kinds[k], m = window.Pieces ? Pieces.piece(color, k) : new T.Mesh(bodyGeo(k), paint(color)); m.castShadow = m.receiveShadow = true; m.userData.top = Y(K.top) + .06; if (window.Pieces) return m;
    if (!K.plain) K.feat.forEach(([s, c, o], i) => {
      const f = new T.Mesh(geos3[k + i] ||= new T.ShapeGeometry(outline(s), 14), mats3[c + o] ||= new T.MeshStandardMaterial({ color: c, roughness: .5, transparent: o < 1, opacity: o, depthWrite: o === 1, side: T.DoubleSide }));
      f.position.set(0, .035, .303 + i * .0025); f.renderOrder = i; f.receiveShadow = true; m.add(f);
    });
    return m;
  };

  const crown = () => {
    const g = new T.Group(), mat = new T.MeshStandardMaterial({ color: '#ffc21a', roughness: .25, metalness: .55, emissive: '#7a4a00', emissiveIntensity: .35, side: T.DoubleSide });
    const band = new T.Mesh(new T.CylinderGeometry(.34, .3, .16, 28, 1, true), mat); g.add(band);
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * Math.PI * 2, c = new T.Mesh(new T.ConeGeometry(.11, .27, 4), mat);
      c.position.set(Math.cos(a) * .32, .19, Math.sin(a) * .32); g.add(c);
      const b = new T.Mesh(new T.SphereGeometry(.05, 10, 8), mat); b.position.set(Math.cos(a) * .33, .34, Math.sin(a) * .33); g.add(b);
    }
    g.traverse(o => o.castShadow = true); return g;
  };

  function base(canvas, shadow = 1024) {
    const r = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.localClippingEnabled = true;
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 100);
    scene.add(new T.HemisphereLight('#ffffff', '#b9a4ad', 1.9));
    const sun = new T.DirectionalLight('#fff4e2', 3); sun.position.set(-5, 10, 8); sun.castShadow = true;
    sun.shadow.mapSize.set(shadow, shadow); sun.shadow.radius = 5; sun.shadow.normalBias = .03;
    Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -5, near: 1, far: 30 });
    scene.add(sun);
    const rim = new T.DirectionalLight('#ffffff', 1.1); rim.position.set(6, 4, -5); scene.add(rim);
    const floor = new T.Mesh(new T.PlaneGeometry(80, 40), new T.ShadowMaterial({ opacity: .26 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    return { r, scene, cam, sun, floor };
  }

  const ground = new T.Plane(new T.Vector3(0, 1, 0), 0);

  // Podium -----------------------------------------------------------------
  function podium(canvas, onPick) {
    let b; try { b = base(canvas); } catch (e) { return null; }
    const { r, scene, cam } = b;
    const items = new Map(); let order = [], W = 0, H = 0, live = true, raf = 0, last = 0, px = 0, py = 0, cx = 0, cy = 0, data = [], hopAt = 0;
    const cr = crown(); cr.visible = false; scene.add(cr);
    const box = new T.BoxGeometry(1.86, 1, 1.5); box.translate(0, .5, 0);

    const face = it => {
      const c = it.cv ||= document.createElement('canvas'); c.width = 512; c.height = 512;
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 512, 512);
      x.fillStyle = '#1d1420'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
      if ('fontStretch' in x) x.fontStretch = 'expanded';
      x.font = '900 210px Archivo, Arial, sans-serif'; x.fillText(it.d.rank ?? '', 256, 190);
      if ('fontStretch' in x) x.fontStretch = 'normal';
      const nm = it.d.name, cut = nm.length > 9 ? nm.search(/[\/ ]/) + 1 : 0, ls = cut ? [nm.slice(0, cut).trim(), nm.slice(cut)] : [nm]; let s = cut ? 80 : 84; do { x.font = `800 ${s}px Archivo, Arial, sans-serif`; s -= 4; } while (Math.max(...ls.map(l => x.measureText(l).width)) > 450 && s > 30);
      ls.forEach((l, i) => x.fillText(l, 256, 300 + i * (s + 6))); const dy = cut ? s + 6 : 0;
      x.font = '600 62px Archivo, Arial, sans-serif'; x.fillStyle = '#5c4f60'; x.fillText(it.d.sub, 256, 378 + dy);
      if (it.tex) it.tex.needsUpdate = true;
      else { it.tex = new T.CanvasTexture(c); it.tex.colorSpace = T.SRGBColorSpace; it.tex.anisotropy = 8; }
    };
    const make = d => {
      const g = new T.Group(), side = new T.MeshStandardMaterial({ color: '#ffffff', roughness: .8 });
      const it = { d, g, y: 0, vy: 0, h: .01, hv: 0, x: 0, squash: 0, sv: 0, air: true, spin: 0, delay: 0 };
      face(it);
      const front = new T.Mesh(new T.PlaneGeometry(1.8, 1.8), new T.MeshStandardMaterial({ map: it.tex, roughness: .8, clippingPlanes: [ground] }));
      front.position.z = .756; front.receiveShadow = true;
      it.col = new T.Mesh(box, side); it.col.castShadow = it.col.receiveShadow = true;
      it.m = piece(d.hex, d.kind); it.front = front; g.add(it.col, front, it.m); g.userData.id = d.id; scene.add(g);
      return it;
    };
    const g3 = (it, d) => { it.g.remove(it.m); it.m = piece(d.hex, d.kind); it.g.add(it.m); };
    const count = () => Math.min(data.length, W < 560 ? 3 : 5);
    function layout(first) {
      const n = count(), show = data.slice(0, n), ids = new Set(show.map(d => d.id));
      for (const [id, it] of items) if (!ids.has(id)) { scene.remove(it.g); items.delete(id); }
      const slots = [0, -1, 1, -2, 2], shift = n % 2 ? 0 : .5; // champion in the middle
      const top = show[0]?.v ?? 0, low = show[n - 1]?.v ?? 0, span = Math.max(1, top - low);
      show.forEach((d, i) => {
        let it = items.get(d.id), fresh = !it;
        if (fresh) { it = make(d); items.set(d.id, it); it.y = 7 + i * .8; it.x = (slots[i] + shift) * 2.12; it.delay = first ? .15 + (n - 1 - i) * .16 : 0; }
        const changed = it.d.name !== d.name || it.d.sub !== d.sub || it.d.rank !== d.rank; if (it.d.kind !== d.kind || it.d.hex !== d.hex) g3(it, d); it.d = d;
        if (changed || fresh) face(it);
        it.tx = (slots[i] + shift) * 2.12; it.th = i === 0 ? 2.7 : 1.55 + .85 * (d.v - low) / span; it.crown = d.rank === 1;
      });
      order = show.map(d => items.get(d.id));
      frame();
    }
    function frame() {
      const n = Math.max(3, count()), wide = n * 2.12 + .5, a = W / H, f = Math.tan(cam.fov * Math.PI / 360);
      const dist = Math.max(wide / 2 / f / a, 6.1 / 2 / f) + .9;
      cam.userData = { dist }; cam.aspect = a; cam.updateProjectionMatrix();
    }
    function size() {
      const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h || (w === W && h === H)) return;
      const was = count(); W = w; H = h; r.setSize(w, h, false); (was !== count() || !order.length) && data.length ? layout(false) : frame(); draw(0);
    }
    function step(dt, t) {
      for (const it of order) {
        if (it.delay > 0) { it.delay -= dt; it.g.position.set(it.x, 0, 0); it.col.scale.y = .001; it.front.visible = false; it.m.visible = false; continue; }
        it.m.visible = it.front.visible = true;
        it.hv += ((it.th - it.h) * 90 - it.hv * 13) * dt; it.h += it.hv * dt;
        it.x += (it.tx - it.x) * Math.min(1, dt * 5);
        it.vy -= 26 * dt; it.y += it.vy * dt;
        if (it.y <= it.h) { if (it.vy < -2.5) { it.sv -= Math.min(5, -it.vy * .45); it.vy *= -.24; } else it.vy = Math.max(0, it.hv); it.y = it.h; }
        it.sv += (-it.squash * 260 - it.sv * 15) * dt; it.squash += it.sv * dt;
        if (it.spin > 0) it.spin = Math.max(0, it.spin - dt * 9);
        const q = Math.max(-.4, Math.min(.35, it.squash));
        it.g.position.x = it.x; it.col.scale.y = Math.max(.001, it.h); it.front.position.y = it.h - .95;
        it.m.position.y = it.y; it.m.scale.set(.88 * (1 - q * .5), .88 * (1 + q), .88 * (1 - q * .5));
        it.m.rotation.y = -it.x * .055 + it.spin;
        it.m.position.z = .05;
        if (it.crown) { cr.visible = true; cr.position.set(it.x, it.y + it.m.userData.top * .88 * (1 + q) + .05 + Math.max(0, -it.squash), .05); cr.rotation.y = t * .5; cr.rotation.z = .09; }
      }
      if (!order.some(i => i.crown && i.delay <= 0)) cr.visible = false;
      if (t > hopAt && order.length && !calm.matches) { hopAt = t + 2.6 + Math.random() * 3; if (hopAt > 4) hop(order[Math.floor(Math.random() * order.length)], false); }
      cx += (px - cx) * Math.min(1, dt * 4); cy += (py - cy) * Math.min(1, dt * 4);
    }
    const hop = (it, big) => { if (it && it.y - it.h < .02) { it.vy = big ? 8.5 : 4.2; it.sv += 2; if (big) it.spin = Math.PI * 2; } };
    function draw() {
      const { dist = 12 } = cam.userData;
      cam.position.set(cx * 1.6, 3.1 - cy * .5, dist); cam.lookAt(cx * .25, 2.35, 0); r.render(scene, cam);
    }
    let clock = 0;
    function loop(ms) {
      raf = 0; if (!live) return;
      const dt = Math.min(.033, (ms - last) / 1000 || .016); last = ms; clock += dt;
      step(dt / 2, clock); step(dt / 2, clock); draw(); go();
    }
    const go = () => { if (live && !raf && !calm.matches) raf = requestAnimationFrame(loop); };
    const settle = () => { for (let i = 0; i < 700; i++) step(.01, 0); draw(); };
    const ray = new T.Raycaster(), hit = e => {
      const q = canvas.getBoundingClientRect();
      ray.setFromCamera(new T.Vector2((e.clientX - q.left) / q.width * 2 - 1, -((e.clientY - q.top) / q.height * 2 - 1)), cam);
      const h = ray.intersectObjects(order.map(i => i.g), true)[0]; let o = h?.object; while (o && !o.userData.id) o = o.parent; return o && order.find(i => i.g === o);
    };
    canvas.addEventListener('pointermove', e => { const q = canvas.getBoundingClientRect(); px = (e.clientX - q.left) / q.width * 2 - 1; py = (e.clientY - q.top) / q.height * 2 - 1; canvas.style.cursor = hit(e) ? 'pointer' : ''; });
    canvas.addEventListener('pointerleave', () => { px = py = 0; });
    canvas.addEventListener('click', e => { const it = hit(e); if (it) { hop(it, true); setTimeout(() => onPick(it.d.id), calm.matches ? 0 : 680); } });
    const ro = new ResizeObserver(size); ro.observe(canvas);
    const io = new IntersectionObserver(e => { api.run(e[0].isIntersecting); }); io.observe(canvas);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) go(); });
    document.fonts?.ready.then(() => { order.forEach(face); if (calm.matches) draw(); });
    const api = {
      set(d) { const first = !data.length; data = d; size(); if (W) { layout(first); calm.matches ? settle() : go(); } },
      run(v) { live = v; if (v) go(); },
      drop() { order.forEach((it, i) => { it.y = 7 + i; it.vy = 0; it.h = .01; it.delay = .1 + (order.length - 1 - i) * .16; }); go(); },
      settle, renderer: r
    };
    return api;
  }

  // Soft pictures for smoke, sparks and beams of light
  const paint2 = f => { let t; return () => t ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 128; f(c.getContext('2d')); const q = new T.CanvasTexture(c); q.colorSpace = T.SRGBColorSpace; return q; })(); };
  const soft = paint2(x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(.35, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
  const ray = paint2(x => { for (let y = 0; y < 128; y++) { const a = y / 127, w = 6 + (1 - a) * 58, g = x.createLinearGradient(64 - w, 0, 64 + w, 0), o = a * .9 + .02; g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, `rgba(255,255,255,${o})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(64 - w, y, w * 2, 1); } });

  // Reveal -----------------------------------------------------------------
  function reveal(canvas) {
    let b; try { b = base(canvas); } catch (e) { return null; }
    const { r, scene, cam, sun } = b; sun.position.set(-3, 9, 7);
    let group = null, raf = 0, bits = [], T0 = 0;
    const geos = [new T.BoxGeometry(.26, .26, .26), new T.CylinderGeometry(.2, .2, .07, 20), null, null, null];
    function stop() { cancelAnimationFrame(raf); raf = 0; if (group) { scene.remove(group); group = null; } bits = []; }
    // heroes: colour and kind of the winning pieces. lost: true tips them over instead.
    // art: the game's drawing, which rains down on a win. prop: what lands on everyone when the game wins.
    function play({ heroes, palette, lost, onLand, art, prop }) {
      stop(); group = new T.Group(); scene.add(group);
      const w = canvas.clientWidth, h = canvas.clientHeight; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
      geos[2]?.dispose(); geos[2] = bodyGeo(Meeple.has(heroes[0]?.kind)).clone().scale(.2, .2, .2); geos[3]?.dispose(); geos[3] = geos[4] = bodyGeo(Meeple.any(art)).clone().translate(0, -.9, 0).scale(.27, .27, .27); const artMat = new T.MeshStandardMaterial({ color: Meeple.kinds[Meeple.any(art)].color || '#ffc61a', roughness: .5 });
      const n = heroes.length, gap = 1.75, f = Math.tan(cam.fov * Math.PI / 360), two = n > 3 && w < h, front = two ? Math.ceil(n / 2) : n, UP = 2.3; // a crowd on a phone stands in two rows
      if (two) { const s = new T.Mesh(new T.BoxGeometry((n - front) * gap + .5, UP, 1.2), new T.MeshStandardMaterial({ color: '#fff', roughness: .8 })); s.position.set(0, UP / 2, -1.7); s.receiveShadow = s.castShadow = true; group.add(s); }
      const dist = Math.max((front * gap + 1.7) / 2 / f / cam.aspect, (two ? 6.4 : 5.4) / 2 / f);
      const ms = heroes.map((c, i) => { const m = piece(c.hex, c.kind), g = new T.Group(); g.add(m); const back = i >= front, m0 = back ? n - front : front, k = back ? i - front : i; g.position.set((k - (m0 - 1) / 2) * gap, 9 + i * 1.1, back ? -1.6 : 0); group.add(g); return { g, m, fl: back ? UP : 0, vy: -6, q: 0, qv: 0, landed: false, tip: 0, tv: 0 }; });
      const N = lost ? 0 : 110, mats = palette.map(c => new T.MeshStandardMaterial({ color: c, roughness: .5 }));
      for (let i = 0; i < N; i++) { const m = new T.Mesh(geos[i % 5], i % 5 > 2 && i % 2 ? artMat : mats[i % mats.length]); m.visible = false; m.castShadow = i % 3 === 0; group.add(m); bits.push({ m, v: new T.Vector3(), w: new T.Vector3(), on: false }); }
      let P = null; if (lost && prop) { P = { m: piece(Meeple.kinds[prop].color, prop), y: 13, vy: 0, hit: false }; P.m.scale.setScalar(1.3); P.m.position.set(0, 13, 1.7); P.m.rotation.z = .3; group.add(P.m); }
      // Two characters bring their own show when they win: a smoking crater, and sweeping stage lights
      const fx = lost ? [] : ms.map((o, i) => [o, Meeple.kinds[Meeple.any(heroes[i].kind)].fx]).filter(q => q[1]), puffs = [], beams = [];
      for (const [o, k] of fx) if (k === 'embers') for (let i = 0; i < 34; i++) { const smoke = i < 12, s = new T.Sprite(new T.SpriteMaterial({ map: soft(), color: smoke ? '#2a2229' : i % 3 ? '#ff7a1a' : '#ffd34d', transparent: true, opacity: 0, depthWrite: false, ...(smoke ? {} : { blending: T.AdditiveBlending }) })); s.position.z = -9; group.add(s); puffs.push({ s, o, smoke, a: Math.random(), x: Math.random() * 2 - 1, r: .7 + Math.random() * .6 }); }
        else for (let i = 0; i < 4; i++) { const g = new T.PlaneGeometry(1, 1); g.translate(0, .5, 0); const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: ray(), color: i % 2 ? '#2fe0dc' : '#ff5cae', transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide })); m.scale.set(2.6, 9, 1); m.renderOrder = -1; group.add(m); beams.push({ m, o, i }); }
      const show = dt => {
        for (const p of puffs) { p.a += dt * (p.smoke ? .34 : .55) * p.r; if (p.a > 1) { p.a -= 1; p.x = Math.random() * 2 - 1; } const a = p.a, on = p.o.landed ? Math.min(1, t * .5) : 0, g = p.o.g.position; p.s.position.set(g.x + p.x * .16 + Math.sin(a * 5 + p.x * 4) * .22 * a + p.x * a * .4, g.y + 1.82 + a * (p.smoke ? 1.5 : 1.8), g.z - .05 + (p.smoke ? -.15 : .12)); p.s.scale.setScalar(p.smoke ? .3 + a * .75 : .11 * (1.2 - a)); p.s.material.opacity = on * Math.sin(Math.PI * Math.min(1, a * 1.02)) * (p.smoke ? .5 : 1); }
        for (const q of beams) { const k = q.i < 2 ? -1 : 1, g = q.o.g.position; q.m.position.set(g.x + (q.i - 1.5) * .9, g.y - .3, g.z - 1.2 - q.i * .05); q.m.rotation.z = -k * .25 + Math.sin(t * 1.5 + q.i * 1.7) * .42; q.m.material.opacity += ((q.o.landed ? .5 : 0) - q.m.material.opacity) * Math.min(1, dt * 4); }
      };
      let shake = 0, last = 0, t = 0, landed = 0, rain = 0;
      const burst = x => { const k = Math.ceil(N * .6 / n); for (const p of bits.filter(p => !p.on).slice(0, k)) {
        p.on = p.m.visible = true; const a = Math.random() * Math.PI * 2, s = 2 + Math.random() * 5;
        p.m.position.set(x + Math.cos(a) * .5, .2, Math.sin(a) * .4); p.v.set(Math.cos(a) * s, 5 + Math.random() * 7, Math.sin(a) * s * .55); p.w.set(Math.random() * 12 - 6, Math.random() * 12 - 6, Math.random() * 12 - 6); } };
      const step = dt => {
        t += dt;
        if (P && t > 1) { P.vy -= 30 * dt; P.y += P.vy * dt; if (P.y <= .02) { P.y = .02; if (!P.hit) { P.hit = true; shake = .9; onLand && onLand(-1); } P.vy *= -.22; } P.m.position.y = P.y; P.m.rotation.z += ((P.hit ? .08 : .3) - P.m.rotation.z) * Math.min(1, dt * 8); }
        for (const o of ms) {
          o.vy -= 34 * dt; o.g.position.y += o.vy * dt;
          if (o.g.position.y <= o.fl) { if (o.vy < -3) { o.qv -= o.landed ? 2.5 : 7; if (!o.landed) { o.landed = true; landed++; shake = .34; burst(o.g.position.x); onLand && onLand(landed - 1); } o.vy *= -.27; } else o.vy = 0; o.g.position.y = o.fl; }
          o.qv += (-o.q * 230 - o.qv * 13) * dt; o.q += o.qv * dt; const q = Math.max(-.45, Math.min(.35, o.q));
          o.m.scale.set(1.12 * (1 - q * .5), 1.12 * (1 + q), 1.12 * (1 - q * .5));
          if (lost && (P ? P.hit : t > 1.5)) { o.tv += (4 + o.tip * 9) * dt; o.tip = Math.min(1.5, o.tip + o.tv * dt); if (o.tip >= 1.5) o.tv *= -.3; o.m.rotation.x = -o.tip; }
          else if (!lost && landed === n) o.m.rotation.y = Math.sin((t - 1) * 1.1) * .34;
        }
        if (!lost && landed === n && t < 5) { rain += dt * 14; while (rain > 1) { rain--; const p = bits.find(p => !p.on); if (!p) break; p.on = p.m.visible = true; p.m.position.set((Math.random() - .5) * 11, 7, (Math.random() - .5) * 4 - .5); p.v.set(0, -1, 0); p.w.set(Math.random() * 6, Math.random() * 6, 0); } }
        for (const p of bits) if (p.on) {
          p.v.y -= 15 * dt; p.m.position.addScaledVector(p.v, dt); p.m.rotation.x += p.w.x * dt; p.m.rotation.y += p.w.y * dt; p.m.rotation.z += p.w.z * dt;
          if (p.m.position.y < .14) { p.m.position.y = .14; p.v.y *= -.38; p.v.x *= .7; p.v.z *= .7; p.w.multiplyScalar(.6); if (Math.abs(p.v.y) < .5) { p.v.y = 0; p.w.set(0, 0, 0); } }
        }
        show(dt); shake *= Math.exp(-dt * 7);
      };
      const draw = () => { const z = dist + 2.2 - Math.min(1, t / 1.2) * 1.5; cam.position.set(Math.sin(t * 60) * shake, (two ? 2.9 : 2.1) + Math.cos(t * 73) * shake, z); cam.lookAt(0, two ? 1.9 : 1.02, 0); r.render(scene, cam); };
      if (calm.matches) { for (let i = 0; i < 300; i++) step(.01); shake = 0; draw(); return; }
      const loop = now => { const dt = Math.min(.033, (now - last) / 1000 || .016); last = now; step(dt / 2); step(dt / 2); draw(); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
    }
    return { play, stop };
  }
  return { ok, podium, reveal };
})();
