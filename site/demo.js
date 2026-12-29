// A made-up season so the app has something to show before the first real game is saved.
const Demo = () => {
  let s = 77; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const pick = a => a[Math.floor(rnd() * a.length)];
  const players = [['Mara', 'red', 1.5], ['Theo', 'blue', 1.15], ['Priya', 'yellow', 1.25], ['Jonah', 'green', .8], ['Wes', 'purple', .65]]
    .map(([name, color, k], i) => ({ id: 'd' + i, name, color, k }));
  const games = [
    { id: 'gd', name: 'Dune: Imperium Uprising', mode: 'solo', scoring: 'high', target: 10, steps: [1] },
    { id: 'gt', name: 'Tips', mode: 'teams', scoring: 'high', target: 40, steps: [1, 2], switchAt: 4 },
    { id: 'gc', name: 'Cascadia', mode: 'solo', scoring: 'high', target: null, steps: [1] }];
  const plays = [], now = Date.now(), str = ids => ids.reduce((t, id) => t + players.find(p => p.id === id).k, 0) / ids.length;
  const chooseWin = sides => { const w = sides.map(x => str(x) ** 1.6), t = w.reduce((a, b) => a + b); let r = rnd() * t; return w.findIndex(v => (r -= v) <= 0); };
  let n = 0;
  for (let night = 11; night >= 0; night--) {
    const base = new Date(now - night * 7 * 864e5 - 864e5); base.setHours(19, 10, 0, 0);
    const count = 2 + Math.floor(rnd() * 3);
    for (let i = 0; i < count; i++) {
      const g = pick([games[0], games[1], games[1], games[2]]);
      const here = players.map(p => p.id).sort(() => rnd() - .5);
      const sides = g.mode === 'teams' ? [here.slice(0, 2), here.slice(2, 4)] : here.slice(0, 3 + Math.floor(rnd() * 2)).map(id => [id]);
      const w = chooseWin(sides), top = g.id === 'gd' ? 10 + Math.floor(rnd() * 3) : g.id === 'gt' ? 40 + Math.floor(rnd() * 2) : 86 + Math.floor(rnd() * 17);
      const room = g.id === 'gd' ? 5 : g.id === 'gt' ? 19 : 20;
      plays.push({ id: 'dp' + String(n++).padStart(3, '0'), game: g.id, at: +base + i * 55 * 6e4, note: '',
        sides: sides.map((ids, j) => ({ players: ids, score: j === w ? top : top - 1 - Math.floor(rnd() * room), win: j === w })) });
    }
  }
  return { players: players.map(({ k, ...p }) => p), games, plays };
};
if (typeof module !== 'undefined') module.exports = Demo;
