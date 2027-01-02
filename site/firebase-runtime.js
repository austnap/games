/*
 * Gives the page the same small storage surface it has inside claude.ai
 * (claude.use('db') and claude.use('assets')), backed by Firebase.
 *
 * The host's shelf lives at the top level (games, players, plays, pictures).
 * Everyone can look at it and only editors can change it. Anyone else who signs
 * in gets a shelf of their own under shelves/{their id}, which only they can
 * see. firestore.rules enforces all of it. While someone is only looking,
 * <html> has the class "ro", which hides the editing controls. Visitors who
 * haven't signed in get the landing page, unless they followed a link to a game.
 *
 * Box pictures people add for listed games are shared: covers/{game} holds the
 * picture and coverlist/{game} is the light index everyone loads. Games nobody
 * has added one for use the picture that comes with the site (boxart.js).
 */
(() => {
  const CFG = window.HL_FIREBASE || {}, root = document.documentElement, cache = {}, pending = {};
  // Box pictures: files in ./boxes, or a "pictures" document for ones added on the site (ids start with fs-)
  window.HL = { pic: id => /^(fs|ph)-/.test(id) ? cache[id] || '/_blob/' + id : `./boxes/${id}.webp` };
  if (!CFG.config?.apiKey) return;

  firebase.initializeApp(CFG.config);
  const auth = firebase.auth(), fs = firebase.firestore(), LOOK = 'shelf-look', IN = 'shelf-in';
  root.classList.add('ro');
  let user = null, editor = false, first = true, at = '', space = ''; // at: where this person's shelf is kept, '' for the host's
  const mine = () => !!user && !editor, col = k => fs.collection(at + k), looking = () => { try { return sessionStorage[LOOK] === '1'; } catch { return false; } }, look = on => { try { sessionStorage[LOOK] = on ? '1' : ''; } catch {} };
  try { localStorage.removeItem(LOOK); if (/^#(g-|players)/.test(location.hash) && localStorage[IN] !== '1') look(true); HL.land = localStorage[IN] !== '1' && !looking(); } catch {}
  const hash = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('');
  const canEdit = async u => !!u?.email && u.emailVerified && CFG.editors.includes(await hash(u.email.toLowerCase()));
  const ready = new Promise(ok => auth.onAuthStateChanged(async u => {
    user = u; editor = await canEdit(u).catch(() => false); const see = mine() && looking(); at = mine() && !see ? `shelves/${u.uid}/` : ''; const ro = !editor && !at; root.classList.toggle('ro', ro); HL.guest = !u; HL.photos = !!u && !ro; HL.land = !u && !looking(); try { localStorage[IN] = u ? '1' : ''; } catch {}
    const [f = '', ...l] = (u?.displayName || '').trim().split(/\s+/); HL.me = at ? { first: (f || 'Me').slice(0, 24), last: l.join(' ').slice(0, 24) } : null; bar();
    const now = at + ro + !u; if (first) { first = false; space = now; ok(); } else if (space !== now) location.reload();
  }));

  const err = e => ({ code: ['permission-denied', 'unauthenticated'].includes(e?.code) ? 'invalid_argument' : e?.code || 'unavailable', message: String(e?.message || e) });
  const fail = e => { throw err(e); };
  const db = {
    doc: path => { const r = fs.doc(at + path); return { set: d => r.set(d).catch(fail), delete: () => r.delete().catch(fail) }; },
    collection: path => ({ onSnapshot: (next, bad) => col(path).onSnapshot(next, e => bad && bad(err(e))) })
  };

  // Pictures are kept as text in one document, so they have to stay under Firestore's 1 MB limit
  const asURL = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
  async function small(blob, MAX = 700 * 1024) {
    let url = await asURL(blob); if (url.length <= MAX) return url; const im = await createImageBitmap(blob);
    for (const side of [600, 480, 380, 280]) { const k = Math.min(1, side / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); url = c.toDataURL('image/webp', .85); if (url.length <= MAX) break; }
    return url;
  }
  const assets = {
    upload: async blob => { const id = 'fs-' + crypto.randomUUID().replace(/-/g, ''), data = await small(blob); await col('pictures').doc(id).set({ data, at: Date.now() }).catch(fail); cache[id] = data; return { id }; },
    // The host's old pictures stay, since other shelves may be using them
    delete: async id => { if (!id.startsWith('fs-') || !at) return; delete cache[id]; await col('pictures').doc(id).delete().catch(fail); }
  };
  // Shared pictures. The index is kept in this browser and only what's new is asked for.
  const IDX = 'shelf-covers', slug = n => Themes.slug(n).slice(0, 80); let idx = { t: 0, l: {} }; try { const o = JSON.parse(localStorage[IDX] || '0'); if (o?.l) idx = o; } catch {}
  const keepIdx = () => { try { localStorage[IDX] = JSON.stringify(idx); } catch {} }, note = (k, d, t) => { if (d.gone) delete idx.l[k]; else idx.l[k] = { n: String(d.name || k).slice(0, 60), c: /^#[0-9a-f]{6}$/.test(d.tint) ? d.tint : null, t }; };
  const batchOf = (k, a, b) => { const w = fs.batch(); a ? w.set(fs.doc('covers/' + k), a) : w.delete(fs.doc('covers/' + k)); w.set(fs.doc('coverlist/' + k), { ...b, by: user.uid, at: firebase.firestore.FieldValue.serverTimestamp() }); return w.commit().catch(fail); };
  Object.assign(HL, {
    cover: k => idx.l[k] ? cache['cv-' + k] || '/_blob/cv-' + k : BoxArt[k] ? `./boxes/list/${k}.webp` : '', coverTint: k => idx.l[k] ? idx.l[k].c : BoxArt[k], coverCount: () => Object.keys(idx.l).length, coverList: () => Object.values(idx.l).sort((a, b) => b.t - a.t).map(x => ({ name: x.n, tint: x.c })),
    covers: async () => { await ready; const q = await fs.collection('coverlist').where('at', '>', firebase.firestore.Timestamp.fromMillis(idx.t)).get(); q.forEach(d => { const v = d.data(), t = v.at.toMillis(); note(d.id, v, t); idx.t = Math.max(idx.t, t); }); keepIdx(); },
    share: async (name, blob, tint) => { const k = slug(name), data = await small(blob, 380 * 1024); await batchOf(k, { data }, { name: name.slice(0, 60), tint: tint || '' }); cache['cv-' + k] = data; note(k, { name, tint }, Date.now()); keepIdx(); },
    unshare: async name => { const k = slug(name); await batchOf(k, null, { name: name.slice(0, 60), tint: '', gone: true }); delete cache['cv-' + k]; delete idx.l[k]; keepIdx(); }
  });
  const load = id => cache[id] ? Promise.resolve(cache[id]) : pending[id] ||= (async () => { for (const p of id.startsWith('ph-') ? [user ? `shelves/${user.uid}/pictures/` : ''].filter(Boolean) : id.startsWith('cv-') ? ['covers/'] : new Set([at + 'pictures/', 'pictures/'])) { const d = (await fs.doc(p + id.replace(/^cv-/, '')).get()).data()?.data; if (/^data:image\//.test(d)) return cache[id] = d; } return cache[id] = ''; })().catch(() => '').finally(() => delete pending[id]);
  // Photos of games people played always go in their own private space, the host's too, even though the host's shelf is public
  const mineAt = id => fs.doc(`shelves/${user.uid}/pictures/${id}`);
  Object.assign(HL, { savePhoto: async blob => { const id = 'ph-' + crypto.randomUUID().replace(/-/g, ''), data = await small(blob); await mineAt(id).set({ data, at: Date.now() }).catch(fail); cache[id] = data; return id; }, dropPhoto: id => { if (!id.startsWith('ph-')) return; delete cache[id]; mineAt(id).delete().catch(() => {}); } });
  // Photos load when they're about to be seen
  const near = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; near.unobserve(e.target); const s = e.target.dataset.late; load(s).then(u => { if (u) e.target.src = u; else e.target.hidden = true; }); }), { rootMargin: '300px' });
  const fix = im => { const s = im.getAttribute('src') || ''; if (!s.startsWith('/_blob/')) return; im.removeAttribute('src'); if (s.startsWith('/_blob/ph-')) { im.dataset.late = s.slice(7); return near.observe(im); } load(s.slice(7)).then(u => { if (u && !im.getAttribute('src')) im.src = u; }); };
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) { if (n.tagName === 'IMG') fix(n); n.querySelectorAll('img[src^="/_blob/"]').forEach(fix); } }))).observe(document, { subtree: true, childList: true });

  // Account button in the top bar: sign in, or a small menu with backups and sign out
  let hush; const say = t => { const b = document.getElementById('toast'); b.textContent = t; b.hidden = false; clearTimeout(hush); hush = setTimeout(() => b.hidden = true, 4000); };
  const FACE = '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="8" r="4.5"/><path d="M3 21c0-5 4-7.5 9-7.5s9 2.500 9 7.500z"/></svg>';
  function signIn() { look(false); const p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); auth.signInWithPopup(p).catch(x => { if (!/popup-closed|cancelled-popup/.test(x?.code)) say(x?.code === 'auth/unauthorized-domain' ? 'Add this address to Authorized domains in Firebase first.' : "Sign-in didn't work. Try again."); }); }
  // The host's games, for people picking games for their own shelf
  Object.assign(HL, { signIn, guest: true, host: CFG.host, peek: on => { look(on); location.hash = ''; location.reload(); }, shared: async () => { await ready; return at || HL.land ? (await fs.collection('games').get()).docs.map(d => [d.id, d.data()]) : []; } });
  function bar() {
    const b = document.getElementById('auth'); if (!b) return document.addEventListener('DOMContentLoaded', bar, { once: true });
    const who = CFG.host ? CFG.host + "'s shelf" : 'The main shelf', file = editor || at;
    b.innerHTML = !user ? '<button data-a="in">Sign in</button>' : `<button data-a="menu" aria-label="Account" aria-expanded="false" aria-controls="acct">${FACE}</button><div id="acct" hidden>${mine() ? `<button data-a="look">${at ? 'See ' + who : 'Back to my shelf'}</button>` : ''}${editor ? '<button data-a="pics">Box pictures</button>' : ''}${file ? '<button data-a="save">Save backup</button><label class="fl" tabindex="0">Load backup<input type="file" accept=".json,application/json" hidden></label>' : ''}<button data-a="out">Sign out</button></div>`;
    const menu = b.querySelector('#acct'), open = on => { if (menu) { menu.hidden = !on; b.firstChild.setAttribute('aria-expanded', on); } };
    document.onpointerdown = e => { if (!b.contains(e.target)) open(false); };
    b.onkeydown = e => { if (e.key === 'Escape' && menu && !menu.hidden) { open(false); b.firstChild.focus(); } if (/^(Enter| )$/.test(e.key) && e.target.matches('.fl')) { e.preventDefault(); e.target.click(); } };
    b.onclick = e => { const a = e.target.closest('button')?.dataset.a; if (a === 'menu') return open(menu.hidden); if (a) open(false);
      if (a === 'in') signIn(); if (a === 'look') HL.peek(!!at); if (a === 'pics') HL.pictures?.();
      if (a === 'out') auth.signOut(); if (a === 'save') save(); };
    const f = b.querySelector('input'); if (f) f.onchange = () => { open(false); if (f.files[0]) restore(f.files[0]); f.value = ''; };
  }
  const KINDS = ['games', 'players', 'plays'];
  async function save() {
    const out = {}; for (const k of KINDS) { out[k] = {}; (await col(k).get()).forEach(d => out[k][d.id] = d.data()); }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(out)], { type: 'application/json' })); a.download = `the-shelf-${new Date().toISOString().slice(0, 10)}.json`; a.click();
  }
  // Adds what's in the file. Things already here are left alone, so nothing logged on the site is overwritten.
  async function restore(file) {
    try {
      const d = JSON.parse(await file.text()); let n = 0, batch = fs.batch(), m = 0;
      for (const k of KINDS) { const have = new Set((await col(k).get()).docs.map(x => x.id));
        for (const [id, v] of Object.entries(d[k] || {})) if (!have.has(id)) { batch.set(col(k).doc(id), v); n++; if (++m === 400) { await batch.commit(); batch = fs.batch(); m = 0; } } }
      if (m) await batch.commit(); say(n ? `Loaded ${n} things.` : 'Everything in that backup is already here.');
    } catch (e) { say(e?.code === 'permission-denied' ? "Firebase refused it. Check that the rules are published." : "That file didn't load."); }
  }

  window.claude = { use: async n => { if (n === 'db') { await ready; return db; } if (n === 'assets') { await ready; return editor || at ? assets : null; } return null; } };
})();
