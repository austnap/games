// All the page movement outside the 3D scenes. Every helper does nothing when the device asks for reduced motion.
const Motion = (() => {
  const still = () => calm.matches, POP = 'cubic-bezier(.2,1.5,.4,1)', OUT = 'cubic-bezier(.2,.9,.3,1)';
  const go = (el, frames, o) => el && !still() ? el.animate(frames, { fill: 'backwards', easing: OUT, ...o }) : null;
  const seen = el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };

  // Boxes tumble out of the air and land with a squash.
  function rain(els) { [...els].filter(seen).forEach((el, i) => go(el, [
    { transform: `translateY(-${innerHeight * .9}px) rotate(${i % 2 ? 24 : -24}deg)`, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: 'translateY(0) rotate(0)', offset: .62, easing: 'ease-out' },
    { transform: 'scale(1.14,.82)', offset: .7 }, { transform: 'translateY(-16px) scale(.96,1.05) rotate(3deg)', offset: .82 }, { transform: 'none' }], { duration: 850, delay: 60 + i * 65, easing: 'linear' })); }

  // Moves an element from where another one was, on an arc.
  function fly(el, from, o = {}) { if (!el || !from || still()) return; const to = el.getBoundingClientRect(); if (!to.width || !from.width) return; const x = from.left + from.width / 2 - to.left - to.width / 2, y = from.top + from.height / 2 - to.top - to.height / 2, s = from.height / to.height;
    el.style.position = 'relative'; el.style.zIndex = 5; el.animate([{ transform: `translate(${x}px,${y}px) scale(${s})` }, { transform: `translate(${x * .4}px,${y * .4 - 50}px) scale(${(s + 1) / 2 + .12}) rotate(${x > 0 ? -9 : 9}deg)`, offset: .5 }, { transform: 'scale(1.06,.94)', offset: .82 }, { transform: 'none' }], { duration: o.ms || 620, easing: 'cubic-bezier(.3,.1,.3,1)' }).finished.then(() => { el.style.zIndex = ''; }).catch(() => {}); }

  const spots = els => new Map([...els].map(e => [e.dataset.g, e.getBoundingClientRect()]));
  function shuffle(els, old) { [...els].forEach((e, i) => { const a = old.get(e.dataset.g), b = e.getBoundingClientRect(); if (b.top > innerHeight * 1.3) return; if (a) go(e, [{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.3,1.3,.5,1)' }); else go(e, [{ transform: 'scale(0) rotate(-20deg)' }, { transform: 'none' }], { duration: 380, delay: 60 + i * 25, easing: POP }); }); }

  function count(el, from = 0, ms = 800, delay = 0) { const m = /^(-?[\d.]+)(.*)$/.exec(el.textContent.trim()); if (!m || still()) return; const to = +m[1], dec = (m[1].split('.')[1] || '').length, end = el.textContent, t0 = performance.now() + delay; el.textContent = from.toFixed(dec) + m[2];
    const f = t => { if (!el.isConnected) return; const k = Math.max(0, Math.min(1, (t - t0) / ms)); el.textContent = k < 1 ? (from + (to - from) * (1 - (1 - k) ** 3)).toFixed(dec) + m[2] : end; if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }

  // Little wooden bits flying out of a point.
  function burst(host, x, y, colors, n = 26, size = 1) { if (still()) return; const shapes = ['0', '50%', '3px']; for (let i = 0; i < n; i++) { const s = document.createElement('span'), a = Math.random() * Math.PI * 2, v = (70 + Math.random() * 150) * size, w = (7 + Math.random() * 9) * Math.sqrt(size), meep = i % 4 === 0; s.className = 'bit'; s.setAttribute('aria-hidden', 'true'); s.style.cssText = `left:${x}px;top:${y}px;width:${meep ? w * 1.7 : w}px;height:${meep ? w * 1.7 : w}px;` + (meep ? '' : `background:${colors[i % colors.length]};border-radius:${shapes[i % 3]}`); if (meep) s.innerHTML = Meeple.svg(colors[i % colors.length]); host.append(s);
    const dx = Math.cos(a) * v, dy = Math.sin(a) * v - 70 * size; s.animate([{ transform: 'translate(-50%,-50%) scale(.3)' }, { transform: `translate(${dx}px,${dy}px) rotate(${a * 200}deg)`, offset: .4, easing: 'cubic-bezier(.4,0,.9,.7)' }, { transform: `translate(${dx * 1.35}px,${dy + 420 * size}px) rotate(${a * 520}deg)`, opacity: 1, offset: .95 }, { opacity: 0, transform: `translate(${dx * 1.36}px,${dy + 440 * size}px) rotate(${a * 540}deg)` }], { duration: 1050 + Math.random() * 500, easing: 'cubic-bezier(.1,.8,.4,1)' }).finished.finally(() => s.remove()).catch(() => {}); } }

  // The page of one game: colour floods out from the box, then everything lands in turn.
  function gameIn(root, from) {
    const q = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)], pic = q('.gh .pic,.gh .nopic'); if (!pic) return;
    const g = q('.gh').getBoundingClientRect(), cx = from ? from.left + from.width / 2 - g.left : g.width / 2, cy = from ? from.top + from.height / 2 - g.top : 0;
    go(q('.flood'), [{ clipPath: `circle(0px at ${cx}px ${cy}px)` }, { clipPath: `circle(${Math.hypot(g.width, g.height) + Math.abs(cy)}px at ${cx}px ${cy}px)` }], { duration: 560, easing: 'cubic-bezier(.5,0,.2,1)' });
    from ? fly(pic, from) : go(pic, [{ transform: 'translateY(-130%) rotate(-14deg)', easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: 'none', offset: .6 }, { transform: 'scale(1.1,.86)', offset: .7 }, { transform: 'none' }], { duration: 700 });
    go(q('.gh h1'), [{ transform: 'scaleX(.2) translateY(30px)', opacity: 0 }, { transform: 'scaleX(1.06)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 480, delay: 230 });
    all('.tys span').forEach((e, i) => go(e, [{ transform: 'scale(0)' }, { transform: 'none' }], { duration: 300, delay: 420 + i * 70, easing: POP }));
    go(q('.rule'), [{ clipPath: 'polygon(0 0,0 0,-10% 100%,-10% 100%)' }, { clipPath: 'polygon(0 0,115% 0,105% 100%,-10% 100%)' }], { duration: 480, delay: 330, easing: 'cubic-bezier(.6,0,.15,1)' });
    all('.rule .mp').forEach((e, i) => go(e, [{ transform: 'translateY(-90px) rotate(-30deg)', opacity: 0 }, { transform: 'scale(1.15,.8)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 460, delay: 640 + i * 90 }));
    all('.nums strong').forEach((e, i) => { count(e, 0, 700, 430 + i * 110); go(e, [{ transform: 'scale(.4)' }, { transform: 'none' }], { duration: 420, delay: 430 + i * 110, easing: POP }); });
    all('.wbr').forEach((r, i) => { go(r.querySelector('i'), [{ width: 0 }, {}], { duration: 850, delay: 560 + i * 90, easing: 'cubic-bezier(.2,1.15,.4,1)' }); count(r.querySelector('em'), 0, 800, 560 + i * 90); });
    all('.hs button').slice(0, 12).forEach((e, i) => go(e, [{ transform: 'translateX(60px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, delay: 700 + i * 45 }));
  }
  function playersIn(root) {
    [...root.querySelectorAll('.slab')].forEach((e, i) => { go(e, [{ width: '0%', minWidth: 0 }, {}], { duration: 800, delay: 350 + i * 90, easing: 'cubic-bezier(.2,1.15,.4,1)' }); count(e.querySelector('.rt'), 0, 800, 350 + i * 90); });
    [...root.querySelectorAll('.fc')].forEach((e, i) => { go(e, [{ transform: 'perspective(700px) rotateX(-88deg)', transformOrigin: '50% 0' }, { transform: 'perspective(700px) rotateX(14deg)', transformOrigin: '50% 0', offset: .65 }, { transform: 'perspective(700px) rotateX(0)', transformOrigin: '50% 0' }], { duration: 560, delay: 500 + i * 80 }); count(e.querySelector('strong'), 0, 900, 600 + i * 80); });
  }
  const flames = () => `<div class="fire" aria-hidden="true">${Array.from({ length: 11 }, (_, i) => `<svg viewBox="0 0 100 160" preserveAspectRatio="none" style="left:${i * 10 - 6}%;--d:${-(i * .37 % 1).toFixed(2)}s;--h:${15 + (i * 37 % 17)}vh"><path d="M50 0C58 40 96 62 92 108C89 142 72 160 50 160C28 160 11 142 8 108C5 78 34 66 32 34C44 44 50 26 50 0Z" fill="#ff7a1a"/><path d="M52 62C58 84 76 96 74 122C72 146 62 160 50 160C38 160 28 146 27 124C26 104 44 98 43 80C49 84 52 76 52 62Z" fill="#ffd23f"/></svg>`).join('')}</div>`;

  // Spins through the shelf and lands on one game.
  function spin(D, games, pic, about, from, label) {
    const pick = from[Math.floor(Math.random() * from.length)], N = 34, seq = Array.from({ length: N + 4 }, (_, i) => i === N ? pick : games[Math.floor(Math.random() * games.length)]);
    D.innerHTML = `<div class="reel"><div class="strip">${seq.map(g => `<span>${pic(g)}</span>`).join('')}</div><i class="pin"></i></div><div class="won"><h2></h2><div class="ab"></div></div><div class="acts" hidden><button class="main" type="button" data-play>Play it</button><button class="line" type="button" data-again>Spin again</button><button class="line" type="button" data-mood></button><button class="line" type="button" data-x>Close</button></div>`; D.querySelector('[data-mood]').textContent = 'Type: ' + label; if (!D.open) D.showModal(); D.scrollTop = 0;
    const strip = D.querySelector('.strip'), cell = strip.children[N], w = strip.children[0].offsetWidth, end = () => { if (!D.open || !strip.isConnected) return; D.querySelector('h2').textContent = pick.name; D.querySelector('.ab').innerHTML = about(pick); go(D.querySelector('.ab'), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 180, fill: 'backwards' }); D.querySelector('.acts').hidden = false; cell.classList.add('hit'); go(cell.firstChild, [{ transform: 'scale(1)' }, { transform: 'scale(1.7) rotate(-8deg)', offset: .5 }, { transform: 'scale(1.35)' }], { duration: 520 }); go(D.querySelector('h2'), [{ transform: 'scaleX(.1)', opacity: 0 }, { transform: 'scaleX(1.1)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 420 }); const r = D.querySelector('.reel').getBoundingClientRect(); burst(D, r.left + r.width / 2, r.top + r.height / 2, ['#d92f26', '#ffc61a', '#1f5bd8', '#17814a', '#fff'], 46, 1.7); Sound.thump(); setTimeout(Sound.fanfare, 120); D.querySelector('[data-play]').focus({ preventScroll: true }); };
    const x = -(N * w); strip.style.transform = `translateX(${x}px)`; if (still()) return end(), pick;
    const a = strip.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${x - w * .18}px)`, offset: .94 }, { transform: `translateX(${x}px)` }], { duration: 3600, easing: 'cubic-bezier(.12,.75,.2,1)' }); let last = 0;
    const tick = () => { if (a.playState !== 'running' || !strip.isConnected || !D.open) return; const i = Math.round(-new DOMMatrix(getComputedStyle(strip).transform).m41 / w); if (i !== last) { last = i; Sound.tick(); go(D.querySelector('.pin'), [{ transform: 'rotate(-22deg)' }, { transform: 'none' }], { duration: 110 }); } requestAnimationFrame(tick); }; requestAnimationFrame(tick); a.finished.then(end).catch(() => {});
    return pick;
  }
  return { rain, fly, spots, shuffle, count, burst, gameIn, playersIn, flames, spin, go };
})();
