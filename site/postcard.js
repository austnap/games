// Turns an open postcard into a picture to send. Everything is read off the card on screen, so the two always say the same thing.
const Postcard = (() => {
  const W = 1080, M = 32, PAD = 64, INK = '#1d1420', SOFT = '#5d5063', FONT = 'Archivo, Arial, sans-serif';
  const text = el => (el?.textContent || '').trim();
  // Pictures from storage can arrive late, or never
  const ready = im => new Promise(ok => { if (!im) return ok(null); const done = () => ok(im.naturalWidth ? im : null); if (im.complete && im.naturalWidth) return done(); im.loading = 'eager'; im.addEventListener('load', done, { once: true }); setTimeout(done, 6000); });
  const open = src => new Promise(ok => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src; });
  // A drawing: player pieces are picture files, the rest is plain SVG
  const art = svg => {
    const file = svg.querySelector('image')?.getAttribute('href'); if (file) return open(file);
    const c = svg.cloneNode(true), [, , w, h] = svg.getAttribute('viewBox').split(/\s+/).map(Number);
    c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', w * 4); c.setAttribute('height', h * 4); c.removeAttribute('class'); c.setAttribute('style', `color:${getComputedStyle(svg).color};font-family:${FONT}`);
    return open('data:image/svg+xml,' + encodeURIComponent(new XMLSerializer().serializeToString(c)));
  };
  const arts = el => Promise.all([...(el?.querySelectorAll('svg') || [])].map(art)).then(l => l.filter(Boolean));

  async function draw(card) {
    const q = s => card.querySelector(s), front = q('.pcf'), fs = getComputedStyle(front), bg = fs.backgroundColor, on = fs.color, np = q('.pci > .nopic'), stampBox = q('.stp > span');
    const url = getComputedStyle(q('.pci')).backgroundImage.match(/^url\("(.*)"\)$/s)?.[1];
    const [photo, box, pattern, boxArt, mark, stamp, rows] = await Promise.all([
      ready(q('.pci button img')), ready(q('.pci > .pic')), url ? open(url) : null, np ? arts(np) : [], art(q('.pmk')), arts(stampBox),
      Promise.all([...card.querySelectorAll('.lks li')].map(async li => { const n = li.querySelector('.num'), tag = text(n?.querySelector('small')); return { won: li.classList.contains('won'), faces: await arts(li.querySelector('.faces')), name: text(li.querySelector('b')), sub: text(li.querySelector('span:not(.faces):not(.num) > small')), num: tag ? text(n).slice(0, -tag.length) : text(n), tag }; })),
      Promise.all(['900 expanded 60px Archivo', '700 30px Archivo'].map(f => document.fonts.load(f))).catch(() => {})]);
    const cv = document.createElement('canvas'), x = cv.getContext('2d'), font = (w, s, wide) => x.font = `${w} ${wide ? 'expanded ' : ''}${s}px ${FONT}`;
    const wrap = (t, max) => { const out = []; let l = ''; for (const w of t.split(/\s+/)) { if (l && x.measureText(l + ' ' + w).width > max) { out.push(l); l = w; } else l = l ? l + ' ' + w : w; } return l ? [...out, l] : out; };
    // The biggest size that fits in so many lines. Past the smallest size, the last line is cut short.
    const fit = (t, weight, sizes, max, n, wide) => { let L; for (const s of sizes) { font(weight, s, wide); L = wrap(t, max); if (L.length <= n && L.every(l => x.measureText(l).width <= max)) return { s, L, weight, wide }; } const s = sizes.at(-1); L = L.slice(0, n).map((l, i, a) => { let cut = i === a.length - 1 && wrap(t, max).length > n; while (l.length > 1 && x.measureText(l + (cut ? '…' : '')).width > max) { l = l.slice(0, -1); cut = true; } return cut ? l + '…' : l; }); return { s, L, weight, wide }; };
    const put = (f, px, py, lead = 1.1, align = 'left') => { font(f.weight, f.s, f.wide); x.textAlign = align; f.L.forEach((l, i) => x.fillText(l, px, py + f.s * .8 + i * f.s * lead)); return f.L.length * f.s * lead; };
    const into = (im, px, py, w, h) => { const k = Math.min(w / im.naturalWidth, h / im.naturalHeight), a = im.naturalWidth * k, b = im.naturalHeight * k; x.drawImage(im, px + (w - a) / 2, py + (h - b) / 2, a, b); };

    // Measure first, so the picture can take whatever room is left
    const inner = W - PAD * 2, many = rows.length > 6, fw = W - M * 2, title = fit(text(q('h2')), 900, [78, 70, 62, 54, 46], fw - 56 - (photo ? 270 : 0), 2, true), titleH = Math.max(title.L.length * title.s + 60, photo ? 150 : 0);
    const head = text(q('.pch strong')), more = text(q('.pch span')), headW = inner - 480, H1 = head && fit(head, 900, [68, 60, 52, 44], headW, 3, true), H2 = more && fit(more, 650, [34, 30, 26], headW, 3);
    for (const r of rows) {
      const f = r.fs = many ? 58 : 76; r.step = Math.min(f, 230 / Math.max(1, r.faces.length)); r.fw = r.faces.length ? f + r.step * (r.faces.length - 1) : f;
      font(r.won ? 900 : 750, r.won ? 54 : 46); const a = x.measureText(r.num).width; font(r.won ? 900 : 750, 30); r.tagW = x.measureText(r.tag).width; r.numW = Math.max(a, r.tagW);
      const room = inner - r.fw - r.numW - 48; r.n = fit(r.name, r.won ? 900 : 650, many ? [36, 32, 28] : [42, 38, 34, 30], room, r.faces.length > 2 ? 8 : 2); r.s = r.sub && fit(r.sub, 600, [28, 25, 22], room, 2);
      r.h = Math.max(many ? 74 : 96, r.n.L.length * r.n.s * 1.1 + (r.s ? r.s.L.length * r.s.s * 1.2 + 4 : 0) + 26, r.num && r.tag ? 110 : 0);
    }
    const midH = Math.max(292, (H1 ? H1.L.length * H1.s * 1.02 : 0) + (H2 ? H2.L.length * H2.s * 1.2 + 10 : 0) + 60), listH = rows.reduce((t, r) => t + r.h, 0), rest = M + titleH + midH + listH + 44, picH = Math.max(480, Math.min(720, 1350 - rest)), H = Math.round(Math.max(1350, rest + picH));
    cv.width = W; cv.height = H; x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);

    // The front: photo or box on the game's color
    x.fillStyle = bg; x.fillRect(M, M, fw, picH + titleH); x.save(); x.beginPath(); x.rect(M, M, fw, picH); x.clip();
    if (pattern) for (let py = M; py < M + picH; py += 260) for (let px = M; px < M + fw; px += 260) x.drawImage(pattern, px, py, 260, 260);
    if (photo) { const k = Math.max(fw / photo.naturalWidth, picH / photo.naturalHeight), a = photo.naturalWidth * k, b = photo.naturalHeight * k; x.drawImage(photo, M + (fw - a) / 2, M + (picH - b) / 2, a, b); }
    x.restore();
    const shade = (c, b, dx, dy) => { x.shadowColor = c; x.shadowBlur = b; x.shadowOffsetX = dx; x.shadowOffsetY = dy; }, cover = (px, py, w, h) => {
      if (box) return into(box, px, py, w, h); if (!np) return; const a = Math.min(w, h * .76), b = a / .76, l = px + (w - a) / 2, t = py + (h - b) / 2, c = getComputedStyle(np);
      x.fillStyle = '#fff'; x.fillRect(l - 6, t - 6, a + 12, b + 12); shade('#0000', 0, 0, 0); x.fillStyle = c.backgroundColor === 'rgba(0, 0, 0, 0)' ? bg : c.backgroundColor; x.fillRect(l, t, a, b); if (boxArt[0]) into(boxArt[0], l + a * .18, t + b * .4, a * .64, b * .52); x.fillStyle = c.color; put(fit(text(np), 900, [a * .15, a * .12, a * .09].map(Math.round), a * .86, 3), l + a * .07, t + b * .07);
    };
    x.save(); shade('#0007', 30, 12, 14); photo ? cover(W - M - 262, M + picH - 150, 236, 270) : cover(M + fw * .14, M + 44, fw * .72, picH - 80); x.restore();
    x.fillStyle = on; put(title, M + 28, M + picH + (titleH - title.L.length * title.s) / 2, 1);

    // Stamp, postmark and how it went
    let y = M + picH + titleH; const sw = 196, sh = 232, sx = W - PAD - sw, sy = y + 30;
    x.save(); x.translate(sx + sw / 2, sy + sh / 2); x.rotate(.035); x.translate(-sw / 2, -sh / 2); x.fillStyle = '#ece7ea'; x.fillRect(0, 0, sw, sh); x.fillStyle = '#fff'; const dot = (a, b) => { x.beginPath(); x.arc(a, b, 6.5, 0, 7); x.fill(); };
    for (let i = 0; i <= 10; i++) { dot(sw / 10 * i, 0); dot(sw / 10 * i, sh); } for (let i = 1; i < 12; i++) { dot(0, sh / 12 * i); dot(sw, sh / 12 * i); }
    x.beginPath(); x.rect(18, 18, sw - 36, sh - 36); x.fillStyle = getComputedStyle(stampBox).backgroundColor; x.fill(); x.clip(); const two = stamp.length > 1; stamp.slice(0, 2).forEach((im, i) => two ? into(im, 20 + i * 72, sh / 2 - 46, 86, 92) : into(im, 26, 26, sw - 52, sh - 52)); x.restore();
    if (mark) { x.save(); x.translate(sx - 190, sy + 62); x.rotate(-.12); x.globalCompositeOperation = 'multiply'; x.globalAlpha = .85; x.drawImage(mark, 0, 0, 330, 330 * 84 / 170); x.restore(); }
    let hy = y + 44; if (H1) { x.fillStyle = INK; hy += put(H1, PAD, hy, 1.02) + 10; } if (H2) { x.fillStyle = SOFT; put(H2, PAD, hy, 1.2); }

    // Who played
    y = H - 44 - listH;
    for (const r of rows) {
      const mid = y + r.h / 2; r.faces.forEach((im, i) => into(im, PAD + i * r.step, mid - r.fs / 2, r.fs, r.fs)); const tx = PAD + r.fw + 24, nh = r.n.L.length * r.n.s * 1.1, all = nh + (r.s ? r.s.L.length * r.s.s * 1.2 + 4 : 0);
      x.fillStyle = INK; put(r.n, tx, mid - all / 2 + 3); if (r.s) { x.fillStyle = SOFT; put(r.s, tx, mid - all / 2 + nh + 4, 1.2); }
      x.fillStyle = INK; x.textAlign = 'right'; const big = r.won ? 54 : 46; if (r.num) { font(r.won ? 900 : 750, big); x.fillText(r.num, W - PAD, mid + (r.tag ? 2 : big * .35)); } if (r.tag) { font(r.won ? 900 : 750, r.num ? 30 : 40); x.fillText(r.tag, W - PAD, mid + (r.num ? 36 : 14)); }
      y += r.h; x.fillStyle = '#bdb3c2'; x.fillRect(PAD, y - 3, inner, 3);
    }
    return new Promise((ok, no) => cv.toBlob(b => b ? ok(b) : no(Error('no picture')), 'image/jpeg', .92));
  }
  return { draw };
})();
