// Tap a player and their character turns all the way around. One small hidden 3D view draws it, over the picture that is already there.
window.Spin = (() => {
  const T = window.THREE, calm = matchMedia('(prefers-reduced-motion:reduce)'), made = {}, YAW = -.36; let R = null, scene, cam, dead = !T || !window.Pieces;
  // Same lights and camera as the ready-made pictures, so the swap can't be seen
  function setup() {
    R = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.NoToneMapping;
    const e = new T.Scene(); e.background = new T.Color(0x9298a6);
    for (const [c, i, at, sz] of [[0xffffff, 7, [0, 8, 3], [9, 5]], [0xfff1e0, 4.5, [-7, 3, 5], [3, 8]], [0xdfe6ff, 3, [7, 2, 3], [2, 8]], [0x8d92a0, 1.2, [0, -6, 0], [20, 20]], [0xffffff, 1.6, [0, 1, 9], [10, 7]], [0x22202a, 1, [4, 0, 8], [1.2, 9]]]) { const m = new T.Mesh(new T.PlaneGeometry(...sz), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(...at); m.lookAt(0, 0, 0); e.add(m); }
    scene = new T.Scene(); scene.environment = new T.PMREMGenerator(R).fromScene(e, .02).texture;
    const k = new T.DirectionalLight(0xfff6ea, 1.75); k.position.set(-3, 5, 6); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); k.shadow.radius = 5; k.shadow.bias = -.0004; k.shadow.normalBias = .02; Object.assign(k.shadow.camera, { left: -2, right: 2, top: 3, bottom: -1 }); scene.add(k, new T.AmbientLight(0xffffff, .1));
    cam = new T.OrthographicCamera(-1, 1, 1, -1, .1, 30); cam.position.set(0, 2.3, 10); cam.lookAt(0, .95, 0); cam.updateMatrixWorld(true);
  }
  function get(kind, color) {
    return made[kind + color] ||= (() => {
      const m = Pieces.piece(color === '#1d1420' ? '#2a2030' : color, kind), g = new T.Group(), v = new T.Vector3(), a = [9, 9, -9, -9], p = m.geometry.attributes.position; m.material.envMapIntensity = .62; g.add(m); g.rotation.y = YAW; g.updateMatrixWorld(true);
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).applyMatrix4(cam.matrixWorldInverse); a[0] = Math.min(a[0], v.x); a[1] = Math.min(a[1], v.y); a[2] = Math.max(a[2], v.x); a[3] = Math.max(a[3], v.y); }
      const r = Math.max(a[2] - a[0], a[3] - a[1], 1.9) / .965 / 2; return { g, r, x: (a[0] + a[2]) / 2, y: a[1] - r * .05 };
    })();
  }
  function draw(M, c, t) {
    const n = c.width, r = M.r * (1 + .1 * Math.sin(Math.PI * t)), e = t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, y = M.y + M.r - r;
    M.g.rotation.y = YAW + e * Math.PI * 2; cam.left = M.x - r; cam.right = M.x + r; cam.bottom = y; cam.top = y + 2 * r; cam.updateProjectionMatrix();
    R.setSize(n, n, false); scene.add(M.g); R.render(scene, cam); scene.remove(M.g); const x = c.getContext('2d'); x.clearRect(0, 0, n, n); x.drawImage(R.domElement, 0, 0);
  }
  function go(el, ms = 900) {
    if (!el || calm.matches || !el.matches('svg.mp')) return;
    const { mk: k, mc: c } = el.dataset, box = el.getBoundingClientRect(); if (!box.width) return;
    if (!dead && k) try {
      if (!R) setup(); const M = get(k, c), can = document.createElement('canvas'); can.width = can.height = Math.round(Math.min(640, Math.max(box.width, box.height) * Math.min(3, devicePixelRatio || 1)));
      can.className = el.getAttribute('class'); can.style.cssText = el.style.cssText + ';animation:none;object-fit:contain'; draw(M, can, 0); el.replaceWith(can); el.style.animation = 'none';
      const t0 = performance.now(), f = now => { if (!can.isConnected) return; const t = Math.min(1, Math.max(0, now - t0) / ms); if (t >= 1) return can.replaceWith(el); draw(M, can, t); requestAnimationFrame(f); }; return void requestAnimationFrame(f);
    } catch (e) { dead = true; }
    el.animate([{ transform: 'perspective(400px) rotateY(0)' }, { transform: 'perspective(400px) rotateY(360deg)' }], { duration: ms, easing: 'ease-in-out' });
  }
  return { go };
})();
