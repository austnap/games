// All the maths. Takes plain players, games and plays; returns standings, records and rivalries.
// A play: { id, game, at, sides:[{ players:[id], score:number|null, win:bool }], note }
const Stats = (() => {
  const START = 1000, K = 24, MIN = 3;

  const nightKey = at => { // a night runs to 5am, so a midnight finish still counts
    const d = new Date(at - 5 * 3600e3);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  };

  // People who played but weren't named
  const extra = x => Math.max(0, (x.count || 0) - x.sides.reduce((n, s) => n + s.players.length, 0));
  function compute(players, games, plays) {
    const G = Object.fromEntries(games.map(g => [g.id, g]));
    const P = {};
    for (const p of players) P[p.id] = {
      id: p.id, plays: 0, comp: 0, wins: 0, chance: 0, coopW: 0, coopL: 0, rating: START, peak: START,
      hist: [], streak: 0, best: 0, form: [], byGame: {}, beat: {}, lostTo: {}, last: 0
    };
    const records = {}, nights = {}, gameStreak = {}, ups = {};
    const sorted = plays.filter(x => G[x.game] && x.sides && x.sides.length).slice().sort((a, b) => a.at - b.at || (a.id < b.id ? -1 : 1));

    // Keeps the best value so far, and remembers who had it before.
    const mark = (key, o, better) => {
      const cur = records[key];
      if (cur && !better(o.num, cur.num)) return;
      const prev = cur ? (cur.play === o.play ? cur.prev : cur) : null;
      records[key] = { key, ...o, prev: prev && { ...prev, prev: null } };
    };
    const more = (a, b) => a > b, less = (a, b) => a < b;

    for (const x of sorted) {
      const g = G[x.game];
      const sides = x.sides.map(s => ({ ...s, players: s.players.filter(id => P[id]) })).filter(s => s.players.length);
      if (!sides.length) continue;
      const all = sides.flatMap(s => s.players);
      const coop = g.mode === 'coop', more2 = extra(x), known = x.sides.some(s => s.win) || !!x.other; // with no winner on record nobody wins or loses
      for (const s of sides) for (const id of s.players) {
        const p = P[id]; p.plays++; p.last = x.at;
        const bg = p.byGame[g.id] ||= { plays: 0, wins: 0 };
        bg.plays++; if (s.win) bg.wins++;
        if (coop) { s.win ? p.coopW++ : p.coopL++; continue; }
        if (!known) continue;
        p.comp++; p.chance += 1 / (sides.length + (g.mode === 'solo' ? more2 : 0));
        if (s.win) { p.wins++; p.streak = Math.max(0, p.streak) + 1; p.best = Math.max(p.best, p.streak); }
        else p.streak = Math.min(0, p.streak) - 1;
        p.form.push(s.win ? 1 : 0);
        const gs = gameStreak[g.id] ||= {};
        gs[id] = s.win ? (gs[id] || 0) + 1 : 0;
        if (gs[id] >= 2) mark('g:' + g.id + ':streak', { type: 'streak', game: g.id, num: gs[id], holders: [id], at: x.at, play: x.id }, more);
        if (s.win) {
          if (p.streak >= 2) mark('all:streak', { type: 'streak', game: null, num: p.streak, holders: [id], at: x.at, play: x.id }, more);
          const nk = nightKey(x.at) + '|' + id; nights[nk] = (nights[nk] || 0) + 1;
          if (nights[nk] >= 2) mark('all:night', { type: 'night', game: null, num: nights[nk], holders: [id], at: x.at, play: x.id }, more);
        }
      }
      if (coop) continue;
      const W = sides.filter(s => s.win), L = sides.filter(s => !s.win);
      if (!W.length) continue;

      // Rating: every winner takes points from every loser, more for beating someone rated higher.
      const avg = s => s.players.reduce((t, id) => t + P[id].rating, 0) / s.players.length;
      const d = {}; all.forEach(id => d[id] = 0);
      const gap = L.length ? Math.max(...L.map(avg)) - Math.max(...W.map(avg)) : 0;
      for (const w of W) for (const l of L) {
        const swing = K * (1 - 1 / (1 + 10 ** ((avg(l) - avg(w)) / 400)));
        w.players.forEach(id => d[id] += swing); l.players.forEach(id => d[id] -= swing);
        for (const a of w.players) for (const b of l.players) {
          P[a].beat[b] = (P[a].beat[b] || 0) + 1; P[b].lostTo[a] = (P[b].lostTo[a] || 0) + 1;
        }
      }
      for (const id of all) { const p = P[id]; p.rating += d[id]; p.peak = Math.max(p.peak, p.rating); p.hist.push({ at: x.at, r: p.rating, play: x.id }); }
      ups[x.id] = d;

      // Score records
      if (g.scoring !== 'none') {
        const low = g.scoring === 'low', num = s => typeof s.score === 'number' && isFinite(s.score);
        const ws = W.filter(num), ls = L.filter(num);
        if (ws.length) {
          const best = ws.reduce((a, b) => (low ? b.score < a.score : b.score > a.score) ? b : a);
          mark('g:' + g.id + ':score', { type: low ? 'low' : 'high', game: g.id, num: best.score, holders: best.players, at: x.at, play: x.id }, low ? less : more);
          if (!more2 && ls.length === L.length && ls.length) {
            const second = ls.reduce((a, b) => (low ? b.score < a.score : b.score > a.score) ? b : a);
            const m = Math.abs(best.score - second.score);
            const o = { game: g.id, num: m, holders: best.players, against: second.players, line: best.score + ' to ' + second.score, at: x.at, play: x.id };
            if (m > 0) { mark('g:' + g.id + ':blow', { type: 'blow', ...o }, more); mark('g:' + g.id + ':close', { type: 'close', ...o }, less); }
          }
        }
      }
    }

    const list = Object.values(P);
    for (const g of games) {
      const c = list.filter(p => p.byGame[g.id]?.wins).sort((a, b) => b.byGame[g.id].wins - a.byGame[g.id].wins);
      if (c.length && g.mode !== 'coop') records['g:' + g.id + ':wins'] = {
        key: 'g:' + g.id + ':wins', type: 'wins', game: g.id, num: c[0].byGame[g.id].wins,
        holders: c.filter(p => p.byGame[g.id].wins === c[0].byGame[g.id].wins).map(p => p.id), at: null, play: null, prev: null };
    }
    const ranked = list.filter(p => p.comp).sort((a, b) => b.wins - a.wins || b.wins / b.comp - a.wins / a.comp || b.last - a.last);
    const waiting = list.filter(p => !p.comp).sort((a, b) => b.plays - a.plays);
    ranked.forEach((p, i) => p.rank = i + 1);
    waiting.forEach(p => { p.rank = null; });
    return { P, ranked, waiting, order: [...ranked, ...waiting], records, sorted, deltas: ups, nights };
  }

  const most = o => { const e = Object.entries(o).sort((a, b) => b[1] - a[1])[0]; return e ? { id: e[0], n: e[1] } : null; };

  // Group scores: the most a group of this size can get, and what the result is called.
  const boards = (g, s) => g.coop?.per && s.boards ? s.boards : g.coop?.per && s.parts ? Object.keys(s.parts).length : Math.max(s.players.length, s.n || 0); // teammates share one board
  const coopMax = (g, n) => g.coop?.max || (g.coop?.per || 0) * n;
  function rate(g, score, n) { const max = coopMax(g, n) || 1, v = g.coop.pct ? score / max * 100 : score; return { score, max, pct: score / max, name: (g.coop.tiers.find(t => v >= t[0]) || ['', ''])[1] }; }

  // Everything the page of one game shows.
  function gameInfo(st, g) {
    const plays = st.sorted.filter(x => x.game === g.id), tally = {}, seen = {}, been = {}; let coopW = 0, run = null;
    for (const x of plays) for (const id of new Set(x.sides.flatMap(s => s.players))) if (st.P[id]) { const b = been[id] ||= { id, n: 0, last: 0 }; b.n++; b.last = x.at; }
    // Who has played it the most: five people, plus anyone tied with the fifth, up to ten
    const often = Object.values(been).sort((a, b) => b.n - a.n || b.last - a.last), regulars = often.filter(b => b.n >= (often[4]?.n || 0)).slice(0, 10);
    for (const x of plays) {
      if (g.mode === 'coop') { if (x.sides[0]?.win) coopW++; continue; }
      for (const s of x.sides) for (const id of s.players) if (st.P[id]) { seen[id] = (seen[id] || 0) + 1; if (s.win) tally[id] = (tally[id] || 0) + 1; }
      const w = x.sides.filter(s => s.win).flatMap(s => s.players).filter(id => st.P[id]), key = w.slice().sort().join();
      if (key) run = run && run.key === key ? { key, ids: w, n: run.n + 1 } : { key, ids: w, n: 1 }; else if (x.other) run = null;
    }
    const board = Object.keys(seen).map(id => ({ id, wins: tally[id] || 0, plays: seen[id] })).sort((a, b) => b.wins - a.wins || a.plays - b.plays);
    const top = board[0]?.wins || 0, champs = top ? board.filter(b => b.wins === top).map(b => b.id) : [];
    let group = null, level = null;
    if (g.coop?.kind === 'score') { const r = plays.filter(x => x.sides[0]?.score != null).map(x => ({ ...rate(g, x.sides[0].score, boards(g, x.sides[0])), play: x })); if (r.length) group = { best: r.reduce((a, b) => b.pct > a.pct ? b : a), avg: r.reduce((t, x) => t + x.pct, 0) / r.length, last: r.at(-1), n: r.length };
      // The top five, plus exact ties with the fifth, up to ten. A bigger group wins a tie on percent
      if (group) { const o = r.slice().sort((a, b) => b.pct - a.pct || b.score - a.score || b.play.at - a.play.at), z = o[4]; group.list = o.filter((x, i) => i < 5 || x.pct === z.pct && x.score === z.score).slice(0, 10);
        // When the most you can get depends on the group's size, the best for each size instead
        if (g.coop.per) { const m = {}; for (const x of o) { const n = x.max / g.coop.per, b = m[n]; if (!b) m[n] = { ...x, size: n, times: 1 }; else if (b.score === x.score) b.times++; } group.sizes = Object.values(m).sort((a, b) => a.size - b.size); } } }
    // Levels: logged plays, plus wins and losses marked straight on the board (g.marks: { level: [won, lost] }), which have no date or players
    let marked = 0;
    if (g.coop?.kind === 'level') { const by = {}; for (const [n, [w, l]] of Object.entries(g.marks || {})) { by[n] = [w, l]; marked += w + l; coopW += w; }
      for (const x of plays) if (x.level) (by[x.level] ||= [0, 0])[x.sides[0]?.win ? 0 : 1]++;
      const won = Object.keys(by).filter(n => by[n][0]).map(Number); level = { by, top: won.length ? Math.max(...won) : 0, beaten: won.length }; }
    const total = plays.length + marked, lostAll = g.mode === 'coop' ? total - coopW : 0;
    return { group, level, regulars, plays, board, champs, top, coopW, coopL: lostAll, total, run, score: st.records['g:' + g.id + ':score'], best: st.records['g:' + g.id + ':streak'] };
  }

  // What changed because of one play: rank moves, crown change, records set.
  function impact(before, after, playId) {
    const recs = Object.values(after.records).filter(r => r.play === playId && r.prev && before.records[r.key]);
    const pri = { night: 1, streak: 2, high: 3, low: 3, blow: 4, close: 5 };
    recs.sort((a, b) => pri[a.type] - pri[b.type] || (a.game ? 1 : 0) - (b.game ? 1 : 0));
    // an all-time streak and a per-game streak in the same play say the same thing once
    const seen = new Set(), out = [];
    for (const r of recs) { if (seen.has(r.type)) continue; seen.add(r.type); out.push(r); }
    const was = before.ranked[0]?.id, now = after.ranked[0]?.id;
    const gid = after.sorted.find(p => p.id === playId)?.game, h0 = before.records['g:' + gid + ':wins']?.holders || [], h1 = after.records['g:' + gid + ':wins']?.holders || [];
    const me = after.sorted.find(p => p.id === playId), won = gid && !(before.P[me.sides[0].players[0]]?.coopW + before.P[me.sides[0].players[0]]?.coopL < after.P[me.sides[0].players[0]]?.coopW + after.P[me.sides[0].players[0]]?.coopL) ? me.sides.filter(s => s.win).flatMap(s => s.players) : [];
    return { records: out.slice(0, 2), crown: was && now && now !== was ? { from: was, to: now } : null, champ: h0.length && h1.length === 1 && !(h0.length === 1 && h0[0] === h1[0]) ? { from: h0.filter(i => i !== h1[0]), to: h1[0] } : null,
      hot: gid && !out.some(r => r.type === 'streak') && won.map(id => ({ id, n: after.P[id]?.streak || 0 })).filter(h => h.n >= 3)[0] || null,
      mile: won.map(id => ({ id, n: after.P[id]?.wins || 0 })).filter(m => [5, 10, 25, 50, 75, 100, 150, 200].includes(m.n))[0] || null };
  }

  // The group's stories, for the stats page. Each one is null until there's enough to say it.
  function duel(st, a, b) { const o = { a: 0, b: 0, games: {} };
    for (const x of st.sorted) { const A = x.sides.find(s => s.players.includes(a)), B = x.sides.find(s => s.players.includes(b)); if (!A || !B || A === B || !A.win === !B.win) continue; const k = A.win ? 'a' : 'b'; o[k]++; (o.games[x.game] ||= { a: 0, b: 0 })[k]++; }
    return o; }
  function fun(st, games) {
    const G = Object.fromEntries(games.map(g => [g.id, g])), add = (o, k) => o[k] = (o[k] || 0) + 1, lone = (o, min) => { const e = Object.entries(o).sort((a, b) => b[1] - a[1]); return e[0] && e[0][1] >= min && (!e[1] || e[1][1] < e[0][1]) ? { id: e[0][0], n: e[0][1] } : null; };
    const pairs = {}, seconds = {}, firsts = {}, met = {}, nights = {}, types = {}, group = [], seen = new Set();
    for (const x of st.sorted) { const g = G[x.game], ok = id => st.P[id]; add(nights, nightKey(x.at));
      for (const s of x.sides) for (const id of s.players) if (ok(id)) { const k = id + '|' + g.id; if (!seen.has(k)) { seen.add(k); if (s.win && g.mode !== 'coop') add(firsts, id); } }
      if (g.mode === 'coop') { if (g.coop?.kind === 'score' && x.sides[0].score != null) group.push({ ...rate(g, x.sides[0].score, boards(g, x.sides[0])), game: g.id }); continue; }
      const W = x.sides.filter(s => s.win), L = x.sides.filter(s => !s.win); if (!W.length) continue;
      for (const s of W) { const t = s.players.filter(ok).sort(); for (const id of t) for (const y of g.types || []) add(types[y] ||= {}, id); if (!g.roles) t.forEach((a, i) => t.slice(i + 1).forEach(b => add(pairs, a + '|' + b))); }
      for (const w of W) for (const l of L) for (const a of w.players) for (const b of l.players) if (ok(a) && ok(b)) add(met, [a, b].sort().join('|'));
      if (L.length > 1 && L.every(s => typeof s.score === 'number')) { const b = (g.scoring === 'low' ? Math.min : Math.max)(...L.map(s => s.score)), z = L.filter(s => s.score === b); if (z.length === 1) z[0].players.filter(ok).forEach(id => add(seconds, id)); } }
    const recs = Object.values(st.records), lead = st.ranked[0], pair = lone(pairs, 2), rival = Object.entries(met).sort((a, b) => b[1] - a[1])[0], night = Object.entries(nights).sort((a, b) => b[1] - a[1])[0], tight = recs.filter(r => r.type === 'close').sort((a, b) => a.num - b.num)[0], blow = recs.filter(r => r.type === 'blow').sort((a, b) => b.num - a.num)[0];
    return { giant: lead?.wins > 1 ? lone(lead.lostTo, 2) : null, lead: lead?.id, duo: pair && { ids: pair.id.split('|'), n: pair.n }, second: lone(seconds, 2), first: lone(firsts, 2), rivals: rival ? rival[0].split('|') : null, night: night && night[1] > 1 ? { key: night[0], n: night[1] } : null, tight, blow, group: group.sort((a, b) => b.pct - a.pct)[0] || null,
      types: Object.entries(types).map(([t, o]) => ({ type: t, ...lone(o, 2) })).filter(t => t.id).sort((a, b) => b.n - a.n), fresh: games.filter(g => !st.sorted.some(x => x.game === g.id)) };
  }

  return { compute, gameInfo, duel, fun, coopMax, rate, boards, extra, impact, most, MIN, nightKey };
})();
if (typeof module !== 'undefined') module.exports = Stats;
