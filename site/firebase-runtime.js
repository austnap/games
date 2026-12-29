/*
 * Gives the page the same small storage surface it has inside claude.ai
 * (claude.use('db') and claude.use('assets')), backed by Firebase.
 *
 * Everyone can look. Only editors can change things: firestore.rules enforces
 * it, and until an editor signs in <html> has the class "ro", which hides the
 * editing controls.
 */
(() => {
  const CFG = window.HL_FIREBASE || {}, root = document.documentElement, cache = {}, pending = {};
  // Box pictures: files in ./boxes, or a "pictures" document for ones added on the site (ids start with fs-)
  window.HL = { pic: id => id.startsWith('fs-') ? cache[id] || '/_blob/' + id : `./boxes/${id}.webp` };
  if (!CFG.config?.apiKey) return;

  firebase.initializeApp(CFG.config);
  const auth = firebase.auth(), fs = firebase.firestore(), pictures = fs.collection('pictures');
  root.classList.add('ro');
  let user = null, editor = false, first = true;
  const hash = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('');
  const canEdit = async u => !!u?.email && u.emailVerified && CFG.editors.includes(await hash(u.email.toLowerCase()));
  const ready = new Promise(ok => auth.onAuthStateChanged(async u => {
    const was = editor; user = u; editor = await canEdit(u).catch(() => false); root.classList.toggle('ro', !editor); bar();
    if (first) { first = false; ok(); } else if (was !== editor) location.reload();
  }));

  const err = e => ({ code: ['permission-denied', 'unauthenticated'].includes(e?.code) ? 'invalid_argument' : e?.code || 'unavailable', message: String(e?.message || e) });
  const fail = e => { throw err(e); };
  const db = {
    doc: path => { const r = fs.doc(path); return { set: d => r.set(d).catch(fail), delete: () => r.delete().catch(fail) }; },
    collection: path => ({ onSnapshot: (next, bad) => fs.collection(path).onSnapshot(next, e => bad && bad(err(e))) })
  };

  // Pictures are kept as text in one document, so they have to stay under Firestore's 1 MB limit
  const MAX = 700 * 1024, asURL = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
  async function small(blob) {
    let url = await asURL(blob); if (url.length <= MAX) return url; const im = await createImageBitmap(blob);
    for (const side of [600, 480, 380, 280]) { const k = Math.min(1, side / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); url = c.toDataURL('image/png'); if (url.length <= MAX) break; }
    return url;
  }
  const assets = {
    upload: async blob => { const id = 'fs-' + crypto.randomUUID().replace(/-/g, ''), data = await small(blob); await pictures.doc(id).set({ data, at: Date.now() }).catch(fail); cache[id] = data; return { id }; },
    delete: async id => { if (!id.startsWith('fs-')) return; delete cache[id]; await pictures.doc(id).delete().catch(fail); }
  };
  const load = id => cache[id] ? Promise.resolve(cache[id]) : pending[id] ||= pictures.doc(id).get().then(d => cache[id] = /^data:image\//.test(d.data()?.data) ? d.data().data : '').catch(() => '').finally(() => delete pending[id]);
  const fix = im => { const s = im.getAttribute('src') || ''; if (!s.startsWith('/_blob/')) return; im.removeAttribute('src'); load(s.slice(7)).then(u => { if (u && !im.getAttribute('src')) im.src = u; }); };
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) { if (n.tagName === 'IMG') fix(n); n.querySelectorAll('img[src^="/_blob/"]').forEach(fix); } }))).observe(document, { subtree: true, childList: true });

  // Sign-in and backup, at the bottom of the page
  const say = t => { const b = document.getElementById('auth'); b.textContent = t; setTimeout(bar, 4000); };
  function bar() {
    const b = document.getElementById('auth'); if (!b) return document.addEventListener('DOMContentLoaded', bar, { once: true });
    b.innerHTML = !user ? '<button data-a="in">Sign in to edit</button>' : editor ? '<label class="fl" tabindex="0">Load backup<input type="file" accept=".json,application/json" hidden></label><button data-a="save">Save backup</button><button data-a="out">Sign out</button>' : 'This account can only look. <button data-a="out">Sign out</button>';
    b.onclick = e => { const a = e.target.closest('button')?.dataset.a;
      if (a === 'in') { const p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); auth.signInWithPopup(p).catch(x => { if (!/popup-closed|cancelled-popup/.test(x?.code)) say(x?.code === 'auth/unauthorized-domain' ? 'Add this address to Authorized domains in Firebase first.' : "Sign-in didn't work. Try again."); }); }
      if (a === 'out') auth.signOut(); if (a === 'save') save(); };
    const f = b.querySelector('input'); if (f) f.onchange = () => f.files[0] && restore(f.files[0]);
  }
  const KINDS = ['games', 'players', 'plays'];
  async function save() {
    const out = {}; for (const k of KINDS) { out[k] = {}; (await fs.collection(k).get()).forEach(d => out[k][d.id] = d.data()); }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(out)], { type: 'application/json' })); a.download = `house-league-${new Date().toISOString().slice(0, 10)}.json`; a.click();
  }
  // Adds what's in the file. Things already here are left alone, so nothing logged on the site is overwritten.
  async function restore(file) {
    try {
      const d = JSON.parse(await file.text()); let n = 0, batch = fs.batch(), m = 0;
      for (const k of KINDS) { const have = new Set((await fs.collection(k).get()).docs.map(x => x.id));
        for (const [id, v] of Object.entries(d[k] || {})) if (!have.has(id)) { batch.set(fs.collection(k).doc(id), v); n++; if (++m === 400) { await batch.commit(); batch = fs.batch(); m = 0; } } }
      if (m) await batch.commit(); say(n ? `Loaded ${n} things.` : 'Everything in that backup is already here.');
    } catch (e) { say(e?.code === 'permission-denied' ? "Firebase refused it. Check that the rules are published." : "That file didn't load."); }
  }

  window.claude = { use: async n => { if (n === 'db') { await ready; return db; } if (n === 'assets') { await ready; return editor ? assets : null; } return null; } };
})();
