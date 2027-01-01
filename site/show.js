// Shared helpers, sound and the winner reveal.
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const say = s => esc(s).replace(/\//g, '/<wbr>'); // a name on screen: may wrap after a slash
const COLORS = {
  red: ['Red', '#d92f26', '#fff'], blue: ['Blue', '#1f5bd8', '#fff'], yellow: ['Yellow', '#ffc61a', '#1d1420'], green: ['Green', '#17814a', '#fff'], purple: ['Purple', '#7a39c4', '#fff'],
  orange: ['Orange', '#f58220', '#1d1420'], pink: ['Pink', '#f27aae', '#1d1420'], teal: ['Teal', '#0b7f8c', '#fff'], bone: ['Bone', '#e8dfd0', '#1d1420'], black: ['Black', '#3a2f3d', '#fff'],
  sky: ['Sky', '#4fb3e8', '#1d1420'], coral: ['Coral', '#ff7a66', '#1d1420'], lime: ['Lime', '#a3cf2b', '#1d1420'], brown: ['Brown', '#8a5230', '#fff'], slate: ['Slate', '#6f7b8a', '#fff'] };
const col = p => COLORS[p?.color] || COLORS.black;
const pv = p => `--p:${col(p)[1]};--o:${col(p)[2]};--p2:${col(p)[2] === '#fff' ? '#1d1420' : '#fff'}`;
const mp = p => Meeple.svg(col(p)[1], p?.kind);
const face = (p, on) => `<span class="faces">${p.map(q => Meeple.svg(on ? col(q)[2] : col(q)[1], q.kind)).join('')}</span>`;
const list = a => a.length < 3 ? a.join(' & ') : a.slice(0, -1).join(', ') + ' & ' + a[a.length - 1];
const calm = matchMedia('(prefers-reduced-motion:reduce)');

const Sound = (() => {
  let ctx, on = true; try { on = localStorage.getItem('hl-sound') !== 'off'; } catch {}
  const wake = () => { try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch {} return on && ctx; };
  const env = (g, t, a, v, d) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
  const tone = (f, t, d, v, type = 'sawtooth', cut = 2400) => { const o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createBiquadFilter(); o.type = type; o.frequency.value = f; l.type = 'lowpass'; l.frequency.setValueAtTime(cut * .3, t); l.frequency.linearRampToValueAtTime(cut, t + .06); env(g, t, .015, v, d); o.connect(l).connect(g).connect(ctx.destination); o.start(t); o.stop(t + d + .1); return o; };
  const noise = (t, d, v, f0, f1) => { const n = ctx.createBufferSource(), b = ctx.createBuffer(1, ctx.sampleRate * d, ctx.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; n.buffer = b; const l = ctx.createBiquadFilter(), g = ctx.createGain(); l.type = 'bandpass'; l.frequency.setValueAtTime(f0, t); l.frequency.exponentialRampToValueAtTime(f1, t + d); env(g, t, d * .4, v, d * .6); n.connect(l).connect(g).connect(ctx.destination); n.start(t); };
  const play = f => { if (wake()) try { f(ctx.currentTime + .01); } catch {} };
  return {
    whoosh: () => play(t => noise(t, .45, .22, 300, 3500)),
    thump: () => play(t => { const o = tone(120, t, .4, .6, 'sine', 900); o.frequency.exponentialRampToValueAtTime(38, t + .3); noise(t, .09, .25, 1800, 400); }),
    fanfare: () => play(t => [[0, [196, 294, 392]], [.17, [196, 294, 392]], [.34, [262, 392, 523, 659]]].forEach(([d, c], i) => c.forEach(f => { tone(f, t + d, i === 2 ? 1.1 : .13, .055); tone(f * 1.005, t + d, i === 2 ? 1.1 : .13, .04); }))),
    boom: () => play(t => { noise(t, 1.1, .9, 900, 60); const o = tone(90, t, 1, .8, 'sine', 700); o.frequency.exponentialRampToValueAtTime(24, t + .9); }),
    hit: () => play(t => { noise(t, .3, .2, 500, 4000);[262, 330, 392].forEach(f => tone(f, t + .1, .5, .05)); }),
    crown: () => play(t => [784, 988, 1319].forEach((f, i) => tone(f, t + i * .07, .22, .07, 'triangle', 5000))),
    sad: () => play(t => [294, 277, 262, 247].forEach((f, i) => tone(f, t + i * .28, i === 3 ? .9 : .24, .09, 'sawtooth', 900))),
    tick: () => play(t => tone(660, t, .06, .09, 'triangle', 3000)),
    get on() { return on; }, toggle() { on = !on; try { localStorage.setItem('hl-sound', on ? 'on' : 'off'); } catch {} if (on) this.tick(); return on; }
  };
})();

// Sets the biggest type size that fits the given box.
function fit(el, w, h) {
  el.style.fontSize = '100px'; const r = document.createRange(); r.selectNodeContents(el);
  const now = r.getBoundingClientRect().width || 1; el.style.fontSize = Math.max(20, Math.min(h / .86, w / now * 100)) + 'px';
}

const REC = {
  high: ['Highest score', r => r.num], low: ['Lowest winning score', r => r.num], blow: ['Biggest blowout', r => r.num, r => 'Won ' + r.line], close: ['Closest finish', r => r.num, r => 'Won ' + r.line],
  streak: ['Longest win streak', r => r.num, r => r.num + ' in a row'], night: ['Most wins in one night', r => r.num], upset: ['Biggest upset', r => r.num, r => 'Beat someone rated ' + r.num + ' points higher'], peak: ['Highest rating ever', r => r.num], wins: ['Most wins', r => r.num] };

const Reveal = (() => {
  let scene, timers = [], ending = null, open = false;
  const ez = 'cubic-bezier(.6,0,.15,1)', WIPE = [{ clipPath: 'polygon(0 0,0 0,-20% 100%,-20% 100%)' }, { clipPath: 'polygon(0 0,120% 0,100% 100%,-20% 100%)' }];
  const at = (ms, f) => timers.push(setTimeout(f, ms));
  function close() { timers.forEach(clearTimeout); timers = []; scene?.stop(); $('reveal').hidden = true; $('reveal').innerHTML = ''; open = false; scene = null; document.body.style.overflow = ''; const f = ending; ending = null; f && f(); }

  // o: { play, game, by(id)->player, impact, onEnd, onRematch, auto }
  function run(o) {
    if (open) { ending = null; close(); }
    const { play, game, by } = o, box = $('reveal'), slow = calm.matches ? 0 : 1;
    ending = o.onEnd; open = true; document.body.style.overflow = 'hidden';
    const winS = play.sides.filter(s => s.win), lost = !winS.length, W = (lost ? play.sides : winS).flatMap(s => s.players).map(by).filter(Boolean);
    const names = o.title || (lost ? 'The game wins' : list(W.map(p => p.name))), lead = lost ? { color: 'black' } : W[0], F = o.flood, hex = F ? F[0] : col(lead)[1];
    const back = W.length === 1 && !lost && !o.title && W[0].nick || names; // one winner with a nickname gets it shouted behind them
    const best = winS[0], num = s => typeof s?.score === 'number', loseS = play.sides.filter(s => !s.win), low = game.scoring === 'low';
    const second = loseS.filter(num).sort((a, b) => low ? a.score - b.score : b.score - a.score)[0];
    const line = o.line ? o.line : lost ? `${list(W.map(p => p.name))} lost to ${game.name}` : game.mode === 'coop' ? `Beat ${game.name} together` :
      (winS.length > 1 && !o.many ? `Tied at the top of ${game.name}` : o.verb ? o.verb[W.length > 1 ? 1 : 0].replace(/^./, c => c.toUpperCase()) : `${W.length > 1 ? 'Win' : 'Wins'} ${game.name}`) + (num(best) ? second ? `, ${best.score.toLocaleString()} to ${second.score.toLocaleString()}` : ` with ${best.score.toLocaleString()}` : '');
    const alt = W[1] && !lost ? col(W[1])[1] : '#fff';
    box.style.cssText = F ? `--p:${F[0]};--o:${F[1]};--p2:${F[1] === '#fff' ? '#1d1420' : '#fff'}` : pv(lead);
    const kind = o.kind ?? (slow ? Math.floor(Math.random() * 3) : 0), B = o.pic && slow ? 1050 : 0, mix = ['#fff', '#1d1420', hex];
    box.innerHTML = `${B ? `<div class="slam" style="--t:${o.tint}"><div>${o.pic}</div></div>` : ''}<div class="${['bars', 'rings', 'blocks'][kind]} wipe">${Array.from({ length: [8, 4, 60][kind] }, () => `<i></i>`).join('')}</div>
      <div class="rows">${Array.from({ length: 5 }, () => `<div>${esc((back + '  ').repeat(back.length > 14 ? 4 : 8))}</div>`).join('')}</div>
      <canvas></canvas><div class="title">${say(names)}</div><div class="third">${esc(line)}</div><button class="skip" type="button">Skip</button>`;
    box.hidden = false;
    if (B) { const s = box.querySelector('.slam'), p = s.firstChild; s.animate([{ clipPath: 'circle(0 at 50% 50%)' }, { clipPath: 'circle(120% at 50% 50%)' }], { duration: 380, easing: ez }); p.animate([{ transform: 'scale(4) rotate(-28deg)', opacity: 0 }, { transform: 'scale(1) rotate(4deg)', opacity: 1, offset: .32, easing: 'ease-out' }, { transform: 'scale(1.12) rotate(2deg)', offset: .4 }, { transform: 'scale(1.04) rotate(3deg)', offset: .8, easing: 'ease-in' }, { transform: 'scale(.2) rotate(40deg)' }], { duration: 1150, fill: 'both' });
      at(370, () => { Sound.thump(); s.animate([0, -14, 11, -7, 4, 0].map((v, i) => ({ transform: `translate(${v}px,${i % 2 ? v : -v}px)` })), { duration: 330 }); Motion.burst(box, innerWidth / 2, innerHeight / 2, ['#fff', hex, '#ffc61a', '#1d1420'], 34, 1.6); }); }
    if (kind === 1) [...box.querySelectorAll('.rings i')].forEach((b, i) => { b.style.background = [mix[0], mix[2], mix[1], hex][i]; b.animate([{ transform: 'translate(-50%,-50%) scale(0)' }, { transform: 'translate(-50%,-50%) scale(1)' }], { duration: 620, delay: B + i * 110, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'both' }); });
    if (kind === 2) [...box.querySelectorAll('.blocks i')].forEach((b, i) => { b.style.background = hex; b.animate([{ transform: 'scale(0) rotate(90deg)', background: mix[i % 3] }, { transform: 'scale(1.03) rotate(0)', background: mix[i % 3], offset: .6 }, { transform: 'scale(1.03)', background: hex }], { duration: 620, delay: B + Math.random() * 320, easing: ez, fill: 'both' }); });
    if (!kind) [...box.querySelectorAll('.bars i')].forEach((b, i) => { b.style.background = hex;
      if (slow) b.animate([{ transform: 'translateY(' + (i % 2 ? '102%' : '-102%') + ')', background: i % 3 === 1 ? '#fff' : i % 3 === 2 ? '#1d1420' : hex }, { transform: 'none', background: i % 3 === 1 ? '#fff' : i % 3 === 2 ? '#1d1420' : hex, offset: .55 }, { transform: 'none', background: hex }], { duration: 760, delay: B + i * 45, easing: ez, fill: 'both' }); else b.style.transform = 'none'; });
    at(B, Sound.whoosh);
    const title = box.querySelector('.title'), third = box.querySelector('.third'), cards = [];
    fit(title, innerWidth * .94, innerHeight * .24);
    if (names.length > 14 && innerWidth < 700) { title.style.whiteSpace = 'normal'; let s = 72; do title.style.fontSize = (s -= 2) + 'px'; while (s > 22 && (title.scrollWidth > innerWidth || title.offsetHeight > innerHeight * .25)); }

    at(B + 620 * slow, () => {
      const rows = box.querySelector('.rows'); rows.style.opacity = 1;
      if (slow) [...rows.children].forEach((r, i) => r.animate([{ transform: `translateX(${i % 2 ? -34 : -4}%)` }, { transform: `translateX(${i % 2 ? -4 : -34}%)` }], { duration: 26000, iterations: Infinity, direction: 'alternate' }));
      scene = Stage.ok && Stage.reveal(box.querySelector('canvas')) || null;
      const boom = i => { if (i < 0) { o.boom ? Sound.boom() : Sound.thump(); if (o.boom && slow) { const f = document.createElement('div'); f.className = 'flash'; box.append(f); f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: 'ease-out' }).finished.then(() => f.remove()).catch(() => {}); } at(700, Sound.sad); } else if (lost && o.prop) Sound.thump(); else if (lost) { Sound.thump(); if (!i) at(900, Sound.sad); } else { Sound.thump(); if (!i) at(180, Sound.fanfare); } };
      if (scene) scene.play({ heroes: o.podium?.length > 1 ? o.podium.filter(q => q.who.length).sort((a, b) => a.place - b.place).map(q => ({ hex: col(q.who[0])[1], kind: q.who[0].kind, step: q.place })) : W.slice(0, 10).map(p => ({ hex: col(p)[1], kind: p.kind })), palette: [alt, '#fff', '#ffc61a', '#1d1420', ...W.map(p => col(p)[1])], lost, onLand: boom, art: o.art, prop: o.prop }); else boom(0);
    });
    at(B + 1500 * slow, () => {
      title.style.opacity = third.style.opacity = 1;
      if (slow) { title.animate([{ transform: 'scaleX(.05) scaleY(1.4)', opacity: 0 }, { transform: 'scaleX(1.12)', opacity: 1, offset: .6 }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.8,.3,1)' }); third.animate([{ transform: 'translateY(60px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 450, delay: 260, easing: ez, fill: 'backwards' }); }
    });

    const im = o.impact || { records: [] };
    if (im.champ) { const n = by(im.champ.to), f = im.champ.from.map(by).filter(Boolean); cards.push([n, `New ${game.name} champ`, '1', f.length ? `Takes it from ${list(f.map(p => p.name))}` : '', [n], f]); }
    if (im.crown) { const n = by(im.crown.to), f = by(im.crown.from); cards.push([n, 'Now leading everyone', '1', f ? `Passes ${f.name}` : '', [n], f ? [f] : []]); }
    if (o.best) cards.push([W[0], 'New group best', o.best[0], o.best[1], W.slice(0, 10)]);
    if (im.hot) { const n = by(im.hot.id); cards.push([{ ...n, fire: true }, 'On fire', String(im.hot.n), `${n.name} has won ${im.hot.n} in a row`, [n]]); }
    for (const r of im.records) { const h = r.holders.map(by), was = r.prev.holders.map(by).filter(Boolean), same = r.prev.holders.slice().sort().join() === r.holders.slice().sort().join();
      cards.push([h[0], REC[r.type][0] + (r.game ? ' in ' + game.name : ''), REC[r.type][1](r), same ? `Beats their own ${r.prev.num}` : `Beats ${list(was.map(p => p.name))}'s ${r.prev.num}`, h, was]); }
    if (im.mile && cards.length < 3) { const n = by(im.mile.id); cards.push([n, `Win number`, String(im.mile.n), n.name, [n]]); }
    let t = slow ? B + (!lost && !o.podium && W.some(p => Meeple.kinds[p.kind]?.fx === 'dunk') ? 5300 : 4300) : 3000;
    for (const [p, a, v, s, h, was] of cards.slice(0, 3)) {
      at(t, () => { const from = was?.[0] && was[0] !== p ? was[0] : null, c = document.createElement('div'); c.className = 'card'; c.style.cssText = pv(p);
        if (p.fire) c.classList.add('hotcard'); c.innerHTML = `${p.fire ? Motion.flames() : ''}<div class="t">${esc(a)}</div><div class="v num">${esc(v)}</div><div class="faces" style="--n:${(h || [p]).length}">${(h || [p]).map(q => Meeple.svg(p.fire ? col(q)[2] === '#fff' ? '#fff' : col(q)[1] : col(q)[2], q.kind)).join('')}</div><div class="s">${esc(s)}</div>`;
        const put = () => { box.querySelector('.skip').before(c); Sound.hit(); if (slow) { Motion.count(c.querySelector('.v'), 0, 600, 260); setTimeout(() => c.isConnected && Motion.burst(c, innerWidth / 2, innerHeight * .45, ['#fff', '#ffc61a', '#1d1420', col(p)[1]], 30, 1.7), 520); [...c.querySelectorAll('.faces .mp')].forEach((m, i) => m.animate([{ transform: 'none' }, { transform: 'translateY(-34px) rotate(-10deg)', offset: .4 }, { transform: 'scale(1.15,.84)', offset: .75 }, { transform: 'none' }], { duration: 620, delay: 520 + i * 120, iterations: 3 })); c.animate(WIPE, { duration: 520, easing: ez, fill: 'forwards' }); c.querySelector('.v').animate([{ transform: 'scale(2.4)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: 300, easing: 'cubic-bezier(.2,1.3,.4,1)', fill: 'backwards' }); } else c.style.clipPath = 'none'; };
        if (from) { const w = document.createElement('div'); w.className = 'card'; w.style.cssText = pv(from); box.querySelector('.skip').before(w); slow ? w.animate(WIPE, { duration: 420, easing: ez, fill: 'forwards' }) : w.style.clipPath = 'none'; at(260, put); } else put(); });
      t += slow ? 2500 : 3000;
    }
    const finish = () => {
      timers.forEach(clearTimeout); timers = []; if (o.auto) return close();
      const e = document.createElement('div'); e.className = 'end';
      const rows = play.sides.filter(s => s.players.some(by)).sort((a, b) => (b.win - a.win) || (a.place || 9) - (b.place || 9) || (low ? (a.score ?? 1e9) - (b.score ?? 1e9) : (b.score ?? -1e9) - (a.score ?? -1e9)));
      e.innerHTML = `<h2 tabindex="-1">${say(names)}</h2><ol>${(o.rows || rows).map(s => { const ps = s.players.map(by).filter(Boolean); return `<li style="${pv(ps[0])}">${Meeple.svg(col(ps[0])[2], ps[0]?.kind)}<span>${say(list(ps.map(p => p.name)))}</span><span class="num">${s.score ?? ['', '1st', '2nd', '3rd'][s.place || 0]}</span><span></span></li>`; }).join('')}</ol><div class="acts"><button class="go" type="button">Done</button>${o.onPostcard ? '<button class="pc" type="button">Postcard</button>' : ''}${o.onScores ? '<button class="sc" type="button">Score card</button>' : ''}<button class="re" type="button">Play again</button></div>`;
      e.querySelector('.go').onclick = () => { close(); };
      for (const [c, f] of [['.pc', o.onPostcard], ['.sc', o.onScores]]) { const b = e.querySelector(c); if (b) b.onclick = () => { close(); f(); }; }
      e.querySelector('.re').onclick = () => { close(); o.onRematch && o.onRematch(); };
      e.onclick = ev => ev.stopPropagation(); box.append(e); slow ? e.animate(WIPE, { duration: 500, easing: ez, fill: 'forwards' }).finished.then(() => scene?.stop()).catch(() => {}) : e.style.clipPath = 'none';
      box.onclick = null; e.querySelector('h2').focus({ preventScroll: true });
    };
    at(t + (o.auto ? 1200 : 0), finish);
    box.onclick = () => o.auto ? close() : finish();
    box.querySelector('.skip').focus({ preventScroll: true });
  }
  addEventListener('keydown', e => { if (open && e.key === 'Escape') { e.preventDefault(); close(); } });
  return { run, close, get open() { return open; } };
})();
