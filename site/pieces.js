// The playing pieces in 3D. Each drawing is puffed up like a molded toy: every part becomes a dome, overlapping parts add up, and eyes stick out.
// Used live on the podium and in the winner reveal, and once ahead of time to make the pictures in pieces/.
window.Pieces = (() => {
  const T = window.THREE; if (!T) return null;
  const made3 = {}, LO = -6, SPAN = 112, geos = {}; let N = 120, S = N / SPAN, pad = null;
  const trace = (x, s) => { if (typeof s === 'string') return new Path2D(s); const p = new Path2D(); if (s[0] === 'e') p.ellipse(s[1], s[2], s[3], s[4], s[5] || 0, 0, Math.PI * 2); else { Meeple.limb(s).forEach(([a, b], i) => i ? p.lineTo(a, b) : p.moveTo(a, b)); p.closePath(); } return p; };
  const detail = n => { N = n; S = N / SPAN; const c = document.createElement('canvas'); c.width = c.height = N + 1; pad = c.getContext('2d', { willReadFrequently: true }); }; detail(120);
  // Exact distance to the nearest marked cell, one row and column at a time
  function edt(f) {
    const n = N + 1, d = Float64Array.from(f), v = new Int32Array(n), z = new Float64Array(n + 1), g = new Float64Array(n);
    const line = (o, st) => { for (let i = 0; i < n; i++) g[i] = d[o + i * st]; let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20; for (let q = 1; q < n; q++) { let s; do { const r = v[k]; s = (g[q] + q * q - g[r] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = 1e20; } k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[o + q * st] = (q - v[k]) ** 2 + g[v[k]]; } };
    for (let i = 0; i < n; i++) line(i, n); for (let j = 0; j < n; j++) line(j * n, 1); return d;
  }
  // Distance inside a shape (positive) or outside it (negative), in drawing units
  function field(list) {
    pad.setTransform(1, 0, 0, 1, 0, 0); pad.clearRect(0, 0, N + 1, N + 1); pad.setTransform(S, 0, 0, S, -LO * S + .5, -LO * S + .5); pad.fillStyle = '#000'; list.forEach(s => pad.fill(trace(pad, s)));
    const a = pad.getImageData(0, 0, N + 1, N + 1).data, n = (N + 1) ** 2, I = new Float64Array(n), O = new Float64Array(n), out = new Float32Array(n);
    for (let i = 0; i < n; i++) { const m = a[i * 4 + 3] / 255; I[i] = m >= 1 ? 1e12 : m <= 0 ? 0 : Math.max(0, m - .5) ** 2; O[i] = m <= 0 ? 1e12 : m >= 1 ? 0 : Math.max(0, .5 - m) ** 2; }
    const x = edt(I), y = edt(O); for (let i = 0; i < n; i++) out[i] = (Math.sqrt(x[i]) - Math.sqrt(y[i])) / S; return out;
  }
  const dome = (F, H, cap, k) => { let R = 0; for (const v of F) if (v > R) R = v; R = Math.min(R, cap); for (let i = 0; i < F.length; i++) if (F[i] > 0) { const t = 1 - Math.min(1, F[i] / R); H[i] += (R * Math.sqrt(1 - t * t) * k) ** 2; } };
  const blur = (H, times) => { const n = N + 1; for (let r = 0; r < times; r++) { const o = H.slice(); for (let j = 1; j < N; j++) for (let i = 1; i < N; i++) { const p = j * n + i; H[p] = (o[p] * 4 + 2 * (o[p - 1] + o[p + 1] + o[p - n] + o[p + n]) + o[p - n - 1] + o[p - n + 1] + o[p + n - 1] + o[p + n + 1]) / 16; } } return H; };
  function geo(kind) {
    if (geos[kind]) return geos[kind];
    const K = Meeple.kinds[kind], n = N + 1, F = field(K.body), H = new Float32Array(n * n), plain = K.plain;
    if (plain) dome(F, H, 9, .95); else for (const s of K.body) dome(field([s]), H, 24, K.prop && !K.own ? .5 : .72);
    for (let i = 0; i < H.length; i++) H[i] = Math.sqrt(H[i]); blur(H, 3);
    const flat = H.slice(), behind = []; // the back leaves out eyes and anything else raised on the front
    if (!plain) { const E = new Float32Array(n * n); for (const [s, , , up] of K.feat) if (up) dome(field([s]), E, 6, up); for (const [s, c, o] of K.feat) if (o === 1 && c !== '#1d1420' && s[0] === 'e' && s[3] > 4 && s[3] < 16) dome(field([s]), E, 14, .55); for (let i = 0; i < E.length; i++) E[i] = Math.sqrt(E[i]); blur(E, 1); for (let i = 0; i < H.length; i++) H[i] += E[i]; }
    const pos = [], uv = [], idx = [], at = new Int32Array(n * n).fill(-1), half = plain ? 11 : 4.5, w = v => v / 50, put = p => {
      if (at[p] >= 0) return at[p]; let i = p % n, j = (p - i) / n, h = H[p]; const d = F[p];
      if (d <= 0) { const gx = (F[Math.min(p + 1, F.length - 1)] - F[p - 1]) / 2, gy = (F[Math.min(p + n, F.length - 1)] - F[p - n]) / 2, L = Math.hypot(gx, gy) || 1; i += gx / L * -d * S; j += gy / L * -d * S; h = 0; }
      const x = i / S + LO, y = j / S + LO; pos.push(w(x - 50), w(96 - y), w(h + half)); behind.push(d <= 0 ? 0 : flat[p]); uv.push((x - LO) / SPAN, 1 - (y - LO) / SPAN); return at[p] = pos.length / 3 - 1; };
    for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const a = j * n + i, q = [a, a + 1, a + n, a + n + 1], c = q.filter(p => F[p] > 0).length; if (!c) continue; if (c === 4 || q.every(p => F[p] > -1.6 / S * 1.5)) { const [A, B, C, D] = q.map(put); idx.push(A, C, B, B, C, D); } else for (const t of [[0, 2, 1], [1, 2, 3]]) if (t.every(k => F[q[k]] > -2.4 / S)) idx.push(...t.map(k => put(q[k]))); }
    // the back, then a wall that joins the two edges
    const m = pos.length / 3, front = idx.length, edges = new Map(); for (let i = 0; i < m; i++) { pos.push(pos[i * 3], pos[i * 3 + 1], -half / 50 - behind[i] / 50 * .8); uv.push(.001, .001); }
    for (let i = 0; i < front; i += 3) { const t = [idx[i], idx[i + 1], idx[i + 2]]; idx.push(t[0] + m, t[2] + m, t[1] + m); for (let k = 0; k < 3; k++) { const a = t[k], b = t[(k + 1) % 3], r = b + '_' + a; if (edges.has(r)) edges.delete(r); else edges.set(a + '_' + b, [a, b]); } }
    const next = new Map(); for (const [a, b] of edges.values()) { next.set(a, [...(next.get(a) || []), b]); next.set(b, [...(next.get(b) || []), a]); idx.push(b, a, a + m, b, a + m, b + m); }
    // smooth the outline, and carry the edge color around to the back
    for (let k = 0; k < 6; k++) { const o = pos.slice(); for (const [a, l] of next) if (l.length === 2) for (const c of [0, 1]) pos[a * 3 + c] = o[a * 3 + c] * .5 + (o[l[0] * 3 + c] + o[l[1] * 3 + c]) * .25; }
    for (const a of next.keys()) { for (const c of [0, 1]) { pos[(a + m) * 3 + c] = pos[a * 3 + c]; uv[(a + m) * 2 + c] = uv[a * 2 + c]; } }
    // People from behind: the right half of the picture is their back
    if (K.back) { for (let i = 0; i < uv.length; i += 2) uv[i] *= .5; const twin = new Map(); for (let i = front; i < front * 2; i++) { const a = idx[i]; if (!twin.has(a)) { twin.set(a, pos.length / 3); pos.push(pos[a * 3], pos[a * 3 + 1], pos[a * 3 + 2]); uv.push(uv[(a - m) * 2] + .5, uv[(a - m) * 2 + 1]); } idx[i] = twin.get(a); } }
    // Armor from behind: the back of the helmet, and the cape over everything else
    if (K.metal) { const twin = new Map(), at2 = i => { if (!twin.has(i)) { twin.set(i, pos.length / 3); pos.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); uv.push(pos[i * 3 + 1] > 1.13 ? .998 : .002, .002); } return twin.get(i); }; for (let i = front; i < front * 2; i += 3) { const t = [0, 1, 2].map(k => idx[i + k]), y = t.reduce((n, k) => n + pos[k * 3 + 1], 0) / 3; t.forEach((k, j) => { const q = at2(k), c = y > 1.13 ? .998 : .002; if (uv[q * 2] !== c) { pos.push(pos[q * 3], pos[q * 3 + 1], pos[q * 3 + 2]); uv.push(c, .002); idx[i + j] = pos.length / 3 - 1; } else idx[i + j] = q; }); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return geos[kind] = g;
  }
  // The drawing itself, painted on the front
  function skin(kind, color, size = 512) {
    const c = document.createElement('canvas'), x = c.getContext('2d'), k = size / SPAN, K = Meeple.kinds[kind]; c.height = size; c.width = K.back ? size * 2 : size; x.fillStyle = Meeple.tint(K, 'B', color); x.fillRect(0, 0, c.width, size);
    if (!K.plain) for (const [list, off] of K.back ? [[K.feat, 0], [K.back, size]] : [[K.feat, 0]]) for (const [s, f, o, , wrap] of list) { x.setTransform(k, 0, 0, k, off - LO * k, -LO * k); x.globalAlpha = o; x.fillStyle = Meeple.tint(K, f, color);
      if (K.metal && (f === 'B' || f === 'S')) { const y = typeof s === 'string' ? s.match(/-?[\d.]+/g).map(Number).filter((_, i) => i % 2) : s[0] === 'e' ? [s[2] - s[4], s[2] + s[4]] : [s[3] - s[1] / 2, s[7] + s[1] / 2], a = Math.min(...y), b = Math.max(...y), g = x.createLinearGradient(0, a, 0, b), m = Meeple.metal(f, color); m.forEach((q, i) => g.addColorStop([0, .4, .56, 1][i], q)); x.fillStyle = g; }
      const q = trace(x, s); x.fill(q); if (wrap || K.metal && f === 'P') { x.strokeStyle = x.fillStyle; x.lineWidth = wrap ? 2.4 : 5; x.lineJoin = 'round'; x.stroke(q); } }
    if (K.metal) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.fillStyle = color; x.fillRect(0, size - 5, 5, 5); } // seen from behind it's all cape
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  // A piece that someone made as a real 3D model: unpack it once, each part in its own color
  function model(M) {
    const b = Uint8Array.from(atob(M.data), c => c.charCodeAt(0)).buffer, n = M.verts, P = new Int16Array(b, 0, n * 3), I = new Uint16Array(b, n * 6, M.tris * 3), Q = new Int8Array(b, n * 6 + M.tris * 6, n * 3), g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(Float32Array.from(P, v => v / M.scale), 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Float32Array.from(Q, v => v / 127), 3)); g.setAttribute('color', new T.Float32BufferAttribute(M.parts.flatMap(([k, c]) => Array.from({ length: k }, () => c)).flat(), 3)); g.setIndex(new T.BufferAttribute(I, 1)); return g;
  }
  function piece(color, kind, size) {
    const M = window.PIECE_MODELS?.[kind]; if (M) { const m = new T.Mesh(made3[kind] ||= model(M), new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .36, metalness: .1, clearcoat: .5, clearcoatRoughness: .25 })); m.castShadow = m.receiveShadow = true; return m; }
    const m = new T.Mesh(geo(kind), new T.MeshPhysicalMaterial({ map: skin(kind, color, size), roughness: .42, clearcoat: Meeple.kinds[kind].metal ? 1 : .5, clearcoatRoughness: Meeple.kinds[kind].metal ? .12 : .28 })); m.castShadow = m.receiveShadow = true; return m;
  }
  return { piece, geo, detail };
})();
