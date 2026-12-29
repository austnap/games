// What makes each game feel like itself: a drawing, the words for winning and losing, how it ended, and colours for its score sheet.
const Themes = (() => {
  const flip = s => typeof s === 'string' ? s.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${+(100 - x).toFixed(2)} ${y}`) : s[0] === 'e' ? ['e', 100 - s[1], s[2], s[3], s[4], -(s[5] || 0)] : ['l', s[1], 100 - s[2], s[3], 100 - s[4], s[5], 100 - s[6], s[7], s[8]];
  const both = (...a) => a.flatMap(s => [s, flip(s)]), o = (x, y, r, ry = r, t = 0) => ['e', x, y, r, ry, t], l = (w, ...p) => ['l', w, ...(p.length > 4 ? p : [p[0], p[1], (p[0] + p[2]) / 2, (p[1] + p[3]) / 2, p[2], p[3]])];
  const box = (x, y, w, h) => `M${x} ${y}L${x + w} ${y}L${x + w} ${y + h}L${x} ${y + h}Z`, K = '#1d1420', dk = (...s) => s.map(x => [x, '#000', .18]), wt = (...s) => s.map(x => [x, '#fff', .85]), ink = (...s) => s.map(x => [x, K, 1]), of = (c, ...s) => s.map(x => [x, c, 1]);
  // name: [colour, outline, details]
  const A = {
    bomb: ['#2b2430', [o(48, 60, 34), box(40, 18, 16, 14), l(5, 48, 20, 52, 4, 70, 10)], [...wt(o(34, 46, 7, 10, .6)), ...of('#ffc61a', 'M74 0L78 8L87 6L82 13L89 20L79 19L75 28L71 19L62 20L68 13L63 5L71 8Z'), ...of('#ff5a2a', o(75, 13, 5))]],
    snips: ['#ffc61a', [...both(l(9, 30, 90, 26, 66, 47, 50)), ...both('M46 50L64 14L68 8C72 24 66 40 55 54Z'), o(50, 50, 9)], [...dk(o(50, 50, 4)), ...of('#d92f26', l(5, 4, 30, 40, 18, 60, 22), l(5, 72, 26, 86, 30, 98, 22))]],
    plane: ['#f4f7fa', ['M50 4C57 10 59 22 59 36L96 60L96 70L59 58L57 80L70 90L70 96L50 91L30 96L30 90L43 80L41 58L4 70L4 60L41 36C41 22 43 10 50 4Z'], [...of('#1c7fa8', 'M44 17C47 14 53 14 56 17L56 22L44 22Z'), ...dk('M59 36L96 60L96 70L59 58Z')]],
    crash: ['#aab4bd', ['M8 30C22 26 40 34 52 44L82 26L90 32L66 56L78 78L70 84L52 68L34 82L26 76L38 56C26 48 14 40 8 30Z'], [...ink(l(4, 20, 36, 28, 42)), ...of('#ff7a2a', 'M72 60L82 58L92 48L90 64L98 74L86 76L80 90L74 76Z')]],
    fish: ['#2aa7a0', ['M8 50C22 26 52 24 70 46L94 28C88 44 88 56 94 72L70 54C52 76 22 74 8 50Z'], [...wt(o(26, 46, 5)), ...ink(o(25, 46, 2.5)), ...dk(l(4, 40, 34, 48, 50, 40, 66))]],
    wave: ['#1f6f9a', ['M4 92L4 66C10 28 44 8 74 20C88 28 90 44 80 50C76 38 62 36 56 46C50 60 66 74 96 72L96 92Z'], [...wt(l(5, 16, 62, 26, 34, 54, 27), l(4, 28, 78, 40, 60, 46, 74))]],
    ghost: ['#dfe9f2', ['M50 6C74 6 82 26 82 48L86 92L74 82L62 94L50 82L38 94L26 82L14 92L18 48C18 26 26 6 50 6Z'], [...ink(o(39, 40, 5, 8), o(61, 40, 5, 8), o(50, 60, 5, 7))]],
    lens: ['#c99a3a', [o(40, 40, 32), l(13, 64, 64, 90, 90)], [...of('#cfe8f0', o(40, 40, 23)), ...wt(l(5, 26, 38, 28, 28, 38, 25))]],
    clover: ['#4f9d2f', [...both('M50 48C34 46 14 36 18 20C22 8 38 6 50 22Z', 'M50 48C38 46 16 54 18 70C20 84 40 84 50 68Z'), l(7, 50, 50, 54, 76, 44, 94)], [...dk(l(3, 50, 48, 32, 28), l(3, 50, 48, 68, 28), l(3, 50, 48, 32, 66), l(3, 50, 48, 68, 66))]],
    pencil: ['#ffc61a', ['M24 60L70 14L88 32L42 78Z', 'M24 60L42 78L10 92Z'], [...of('#f27aae', 'M70 14L78 6C84 2 100 18 95 25L88 32Z'), ...of('#f2dcb8', 'M24 60L42 78L18 88L14 84Z'), ...ink('M14 80L22 88L10 92Z'), ...dk(l(3, 33, 69, 79, 23))]],
    hex: ['#e08a2c', ['M50 4L91 27L91 73L50 96L9 73L9 27Z'], [...of('#f3cf6b', o(50, 50, 20)), ...ink(o(43, 50, 3), o(57, 50, 3)), ...dk('M50 96L91 73L91 27L81 33L81 67L50 85Z')]],
    dune: ['#d98a3a', ['M2 92C10 62 34 48 50 58C60 40 86 44 98 92Z', o(68, 28, 17)], [...of('#ffd98a', o(68, 28, 13)), ...dk('M50 58C44 72 56 78 48 92L98 92C86 44 60 40 50 58Z')]],
    wings: ['#2f8fb0', ['M8 40C20 14 48 18 56 38C68 24 88 22 96 30C86 34 84 40 80 48C72 72 48 80 22 74L6 84L14 62C10 54 6 48 8 40Z'], [...dk('M34 40C44 60 62 60 72 44C66 66 46 72 32 60Z'), ...wt(o(22, 38, 5)), ...ink(o(21, 38, 2.5)), ...of('#ffc61a', 'M8 40L0 46L10 49Z')]],
    pyramid: ['#d9b25a', ['M50 6L97 92L3 92Z'], [...dk('M50 6L97 92L62 92Z'), ...dk(l(2.5, 32, 40, 57, 40), l(2.5, 22, 58, 59, 58), l(2.5, 12, 76, 61, 76))]],
    pine: ['#2f7f4a', ['M50 4L74 36L62 36L82 62L66 62L90 84L10 84L34 62L18 62L38 36L26 36Z', box(43, 82, 14, 14)], [...dk('M50 4L74 36L62 36L82 62L66 62L90 84L50 84Z'), ...of('#7a4a24', box(43, 84, 14, 12))]],
    train: ['#b3321f', [box(10, 34, 52, 40), box(58, 14, 32, 60), box(18, 14, 14, 24), 'M10 74L2 86L20 86L24 74Z', o(26, 82, 11), o(50, 82, 11), o(76, 82, 11)], [...wt(box(66, 22, 17, 18)), ...dk(o(26, 82, 5), o(50, 82, 5), o(76, 82, 5)), ...of('#ffc61a', o(18, 50, 5))]],
    gem: ['#2f9ad0', ['M26 12L74 12L96 40L50 94L4 40Z'], [...wt('M26 12L40 40L4 40Z'), ...dk('M74 12L60 40L96 40Z', 'M60 40L96 40L50 94Z'), [ 'M40 40L60 40L50 12Z', '#fff', .35]]],
    tile: ['#1f7f92', [box(8, 8, 84, 84)], [...wt('M50 14L62 38L86 50L62 62L50 86L38 62L14 50L38 38Z'), ...of('#f58220', o(50, 50, 9)), ...both(o(20, 20, 6), o(20, 80, 6)).map(s => [s, '#fff', .6])]],
    castle: ['#a9adb5', ['M8 94L8 28L18 28L18 36L26 36L26 28L36 28L36 44L42 44L42 10L48 10L48 18L54 18L54 10L60 10L60 44L64 44L64 28L74 28L74 36L82 36L82 28L92 28L92 94Z'], [...ink('M42 94L42 74C44 64 56 64 58 74L58 94Z', box(20, 50, 6, 12), box(76, 50, 6, 12)), ...of('#d92f26', 'M51 10L51 -4L68 2L51 7Z')]],
    bean: ['#8a4a2a', ['M24 24C44 0 88 10 90 44C92 80 54 100 28 86C8 74 20 60 36 56C50 52 10 46 24 24Z'], [...wt(l(5, 74, 26, 84, 40, 80, 56)), ...ink(o(50, 32, 3.5), o(64, 34, 3.5), l(3, 50, 44, 57, 51, 64, 45))]],
    camel: ['#d9a441', ['M12 22C14 12 28 12 32 20L34 46C40 20 56 20 60 42C70 34 86 42 86 60L86 94L76 94L74 70L46 70L44 94L34 94L30 62C20 56 20 40 18 32L6 32C4 26 8 22 12 22Z'], [...ink(o(18, 22, 2.6)), ...of('#d92f26', 'M40 34C46 24 56 26 60 42L60 56L38 54Z'), ...dk(l(3, 6, 28, 14, 29))]],
    skull: ['#f3ead8', ['M50 8C78 8 90 26 88 48C87 60 80 66 74 70L74 90L26 90L26 70C20 66 13 60 12 48C10 26 22 8 50 8Z'], [...ink(o(33, 48, 10, 12), o(67, 48, 10, 12), 'M50 58L56 70L44 70Z', l(2.5, 42, 78, 42, 90), l(2.5, 50, 78, 50, 90), l(2.5, 58, 78, 58, 90)), ...of('#c42a74', o(26, 14, 9), o(40, 9, 7)), ...of('#ffc61a', o(27, 14, 3.5))]],
    crown: ['#ffc21a', ['M10 84L4 26L28 48L50 12L72 48L96 26L90 84Z'], [...of('#d92f26', o(50, 68, 7)), ...of('#1f5bd8', o(26, 70, 5), o(74, 70, 5)), ...dk(box(11, 80, 78, 5))]],
    trophy: ['#ffc21a', ['M26 8L74 8C76 40 68 58 56 62L56 76L72 82L72 92L28 92L28 82L44 76L44 62C32 58 24 40 26 8Z', ...both(l(7, 28, 18, 2, 16, 30, 46))], [...wt(l(5, 36, 18, 36, 34, 42, 46)), ...dk(box(28, 84, 44, 8))]],
    baseball: ['#fbf6ee', [o(50, 50, 43)], both(l(3.5, 22, 18, 42, 50, 22, 82), l(3, 23, 34, 34, 30), l(3, 27, 50, 38, 48), l(3, 23, 66, 34, 68)).map(s => [s, '#d92f26', 1])],
    pot: ['#3d4450', ['M12 34L88 34L88 44L84 44C92 70 78 90 50 90C22 90 8 70 16 44L12 44Z', o(30, 90, 7), o(70, 90, 7)], [...of('#6fce3f', 'M18 34C24 18 34 30 40 22C50 8 62 28 70 22C80 18 82 30 82 34Z', o(40, 8, 5), o(60, 5, 3.5)), ...wt(l(5, 25, 52, 22, 66, 32, 78))]],
    tent: ['#e8750f', ['M50 10L92 46L86 92L14 92L8 46Z'], [...wt('M50 10L64 46L62 92L38 92L36 46Z'), ...ink('M50 56L60 92L40 92Z'), ...of('#d92f26', 'M50 12L50 -4L66 3Z')]],
    lizard: ['#3fae5a', ['M8 42C10 22 36 16 48 28C72 22 88 36 88 54C90 76 66 82 62 68C60 58 74 58 72 64C80 62 76 50 66 56L54 60L54 80L46 80L44 62L30 62L30 80L22 80L20 56C12 54 8 50 8 42Z'], [...wt(o(26, 36, 8)), ...ink(o(24, 36, 4)), ...of('#ffc61a', o(48, 42, 4), o(60, 40, 4), o(70, 46, 3.5)), ...ink(l(3, 9, 47, 16, 50, 24, 49))]],
    timer: ['#1a7fc4', [o(50, 56, 38), box(42, 4, 16, 16), l(8, 78, 22, 86, 14)], [...wt(o(50, 56, 29)), ...of('#d92f26', 'M50 56L50 27C66 27 79 40 79 56Z'), ...ink(l(4, 50, 56, 50, 34), o(50, 56, 4))]],
    cards: ['#1f9a98', ['M8 34L44 22L64 84L28 96Z', 'M36 14L74 8L86 74L48 82Z'], [...wt('M42 20L69 16L79 68L52 73Z'), ...of('#d92f26', 'M60 28L70 44L62 60L52 46Z'), ...dk('M8 34L36 25L48 82L52 87L28 96Z')]],
    rocket: ['#eef2f7', ['M50 2C70 18 74 44 68 72L32 72C26 44 30 18 50 2Z', ...both('M31 46L12 72L16 86L34 72Z')], [...of('#2a63b8', o(50, 36, 9)), ...of('#ff7a2a', 'M38 72L62 72L50 98Z'), ...of('#d92f26', ...both('M31 46L12 72L16 86L34 72Z'))]],
    leaf: ['#c9702a', ['M50 4C84 20 92 58 54 82L52 96L46 96L46 82C8 58 16 20 50 4Z'], [...dk(l(3, 49, 14, 49, 84), ...both(l(2.5, 50, 40, 30, 28), l(2.5, 50, 58, 26, 46), l(2.5, 50, 72, 34, 64)))]],
    mic: ['#d94f86', [o(66, 28, 24), 'M44 34L62 54L20 92L8 80Z'], [...ink('M44 34L62 54L20 92L8 80Z'), ...wt(l(3, 52, 18, 78, 42), l(3, 66, 10, 86, 30)), ...of('#ffc61a', l(6, 43, 36, 60, 53))]],
    shield: ['#a8431f', ['M50 4C64 14 78 16 90 14C94 56 80 82 50 96C20 82 6 56 10 14C22 16 36 14 50 4Z'], [...of('#ffc61a', 'M50 26L57 44L76 45L61 57L66 76L50 65L34 76L39 57L24 45L43 44Z'), ...dk('M50 4C64 14 78 16 90 14C94 56 80 82 50 96L50 86C72 74 82 54 80 24C68 24 58 20 50 14Z')]],
    sword: ['#d7dde6', ['M44 62L44 14L50 2L56 14L56 62Z', box(26, 60, 48, 9), box(45, 66, 10, 20), o(50, 90, 7)], [...of('#c9820f', box(26, 60, 48, 9), o(50, 90, 7)), ...of('#5b2f1a', box(45, 69, 10, 15)), ...dk('M50 2L56 14L56 60L50 60Z')]],
    ballot: ['#e0552b', [box(10, 44, 80, 50), 'M30 6L70 6L70 50L30 50Z'], [...wt('M32 8L68 8L68 44L32 44Z'), ...ink(box(24, 42, 52, 6), l(5, 40, 24, 48, 32), l(5, 48, 32, 61, 15)), ...dk(box(10, 86, 80, 8))]],
    clock: ['#5a3a78', ['M50 0L78 26L78 96L22 96L22 26Z'], [...wt(o(50, 46, 19)), ...ink(l(4, 50, 46, 50, 32), l(4, 50, 46, 60, 50), 'M43 96L43 80C45 72 55 72 57 80L57 96Z')]],
    lock: ['#2f7a99', [box(16, 44, 68, 50), 'M26 46L26 30C28 -4 72 -4 74 30L74 46L62 46L62 30C60 14 40 14 38 30L38 46Z'], [...of('#ffc61a', o(50, 64, 8), 'M46 66L54 66L57 84L43 84Z')]],
    club: ['#8a5a34', ['M58 6C78 0 96 18 90 38C80 60 52 66 34 78L20 96L4 80L22 66C34 48 38 16 58 6Z'], [...wt('M62 14L70 8L72 20Z', 'M78 28L90 26L82 38Z', 'M56 36L64 34L62 46Z'), ...dk(l(3, 26, 72, 44, 56, 60, 52))]],
    flag: ['#f4f4f4', [l(7, 14, 6, 14, 96), 'M16 10C36 0 54 22 92 10L92 58C54 70 36 48 16 58Z'], ink('M16 10C24 6 30 7 36 9L36 26C30 23 24 23 16 26Z', 'M54 15C62 17 68 16 74 14L74 31C68 33 62 33 54 31Z', 'M36 26C42 28 48 30 54 31L54 47C48 46 42 44 36 42Z', 'M74 31C80 30 86 28 92 26L92 42C86 44 80 46 74 47Z', 'M16 42C24 39 30 40 36 42L36 53C30 53 22 55 16 58Z', 'M54 47C62 49 68 48 74 47L74 62C68 63 60 62 54 60Z')],
    medal: ['#ffc21a', [o(50, 66, 29), ...both('M30 2L48 2L58 40L44 44Z')], [...of('#7a55b0', ...both('M30 2L46 2L56 38L45 42Z')), ...wt('M50 48L55 60L68 61L58 69L62 82L50 75L38 82L42 69L32 61L45 60Z')]],
    dial: ['#e8d9c0', ['M4 76C4 14 96 14 96 76Z', box(4, 74, 92, 12)], [...of('#e2574c', 'M50 74L24 38C32 30 40 28 47 28Z'), ...of('#f2b632', 'M50 74L47 28C54 27 60 29 65 32Z'), ...of('#1d2b57', 'M50 74L65 32C72 35 77 40 80 45Z'), ...ink(l(4, 50, 74, 58, 26), o(50, 74, 7))]],
    dice: ['#f4f4f4', ['M20 10L80 10C88 10 90 14 90 20L90 80C90 88 86 90 80 90L20 90C12 90 10 86 10 80L10 20C10 12 14 10 20 10Z'], ink(o(30, 30, 8), o(70, 30, 8), o(50, 50, 8), o(30, 70, 8), o(70, 70, 8))],
    mascot: ['#f58220', [o(34, 26, 18), o(66, 26, 18), o(50, 48, 34, 32), l(16, 36, 74, 30, 92), l(16, 64, 74, 70, 92)], [...wt(o(38, 42, 8), o(62, 42, 8)), ...ink(o(40, 42, 4), o(60, 42, 4), l(4, 38, 58, 50, 68, 62, 58)), ...of('#2f7a35', box(18, 26, 64, 6))]]
  };
  for (const k in A) Meeple.kinds['x-' + k] = { prop: true, color: A[k][0], top: 5, body: A[k][1], feat: A[k][2] };

  // v: what the winner did (one person, more than one). u: what is being counted. end: ways it can finish, by outcome.
  const G = {
    'bomb-busters': { m: 'bomb', wm: 'snips', win: 'Defused', lose: 'Exploded', lt: '#e2430f', boom: true, end: { game: ['Cut a red wire', 'Detonator ran out'] } },
    'sky-team': { m: 'plane', lm: 'crash', win: 'Landed', lose: 'Crashed', lt: '#8a2f1c', boom: true, end: { game: ['Hit another plane', 'Spun out', 'Overshot', 'Came down short', 'Too fast'] } },
    'the-crew-mission-deep-sea': { m: 'fish', lm: 'wave', win: 'Mission complete', lose: 'Lost at sea', lt: '#0b2f3d' },
    'mysterium': { m: 'ghost', wm: 'lens', win: 'Case solved', lose: 'Case went cold', lt: '#231a33', end: { game: ['Ran out of time', 'Picked the wrong culprit'] } },
    'so-clover': { m: 'clover' }, 'just-one': { m: 'pencil' },
    'avalon': { m: 'sword', end: { 1: ['3 quests passed'], 2: ['3 quests failed', 'Named Merlin', '5 teams voted down'] } },
    'blood-on-the-clocktower': { m: 'clock', end: { 1: ['Demon executed', 'Mayor held the town'], 2: ['Only 2 left alive', 'Saint executed'] } },
    'secret-hitler': { m: 'ballot', end: { 1: ['5 Liberal policies', 'Hitler shot'], 2: ['6 Fascist policies', 'Hitler elected'] } },
    'captain-sonar': { m: 'wave', v: ['sinks the other sub', 'sink the other sub'], t: 'sank them' },
    'decrypto': { m: 'lock', v: ['cracks the code', 'crack the code'], t: 'cracked it', end: { any: ['2 interceptions', 'The others slipped twice'] } },
    'poetry-for-neanderthals': { m: 'club', v: ['talks good', 'talk good'], t: 'talk good' },
    'wavelength': { m: 'dial', v: ['reads minds', 'read minds'], t: 'read minds' },
    'azul': { m: 'tile', v: ['lays the best wall', 'lay the best wall'] },
    'bat-flip-dynasty': { m: 'baseball', wm: 'trophy', v: ['builds a dynasty', 'build a dynasty'], u: 'trophies' },
    'blank-slate': { m: 'pencil', v: ['fills in the blank', 'fill in the blank'] },
    'bohnanza': { m: 'bean', v: ['sells the most beans', 'sell the most beans'], u: 'coins' },
    'camel-up': { m: 'camel', v: ['backs the right camel', 'back the right camel'], u: 'coins' },
    'cascadia': { m: 'pine', v: ['settles the wild', 'settle the wild'], c: ['#7a4a24', '#c98d4a', '#e2574c', '#8a5a3c', '#f58220', '#2f7f4a', '#1f8f8a', '#d9b25a'] },
    'catan': { m: 'hex', v: ['rules the island', 'rule the island'] },
    'the-chameleon': { m: 'lizard', v: ['blends right in', 'blend right in'] },
    'coup': { m: 'crown', v: ['is the last one standing', 'are the last ones standing'] },
    'dnup': { m: 'cards', v: ['goes out on top', 'go out on top'] },
    'dune-imperium': { m: 'dune', v: ['controls the spice', 'control the spice'] },
    'dune-imperium-uprising': { m: 'dune', v: ['rules the desert', 'rule the desert'] },
    'everdell': { m: 'leaf', v: ['builds the best city', 'build the best city'], c: ['#4f9d2f', '#d9b25a', '#7a39c4', '#2f8fb0', '#c9702a'] },
    'flip-7': { m: 'cards', v: ['pushes it just enough', 'push it just enough'] },
    'wingspan': { m: 'wings', v: ['rules the roost', 'rule the roost'], c: ['#2f8fb0', '#7a39c4', '#17814a', '#e8dfd0', '#d9a441', '#6f7b8a'] },
    'carcassonne': { m: 'castle', v: ['holds the land', 'hold the land'] },
    'got-five': { m: 'lens', v: ['names all five', 'name all five'] },
    'grab-the-mic': { m: 'mic', v: ['drops the mic', 'drop the mic'] },
    'heat-pedal-to-the-metal': { m: 'flag', v: ['takes the checkered flag', 'take the checkered flag'] },
    'hot-streak': { m: 'mascot', v: ['beats the odds', 'beat the odds'], u: 'money' },
    'magical-athlete': { m: 'medal', v: ['takes the gold', 'take the gold'] },
    'quacks': { m: 'pot', v: ['brews the best potion', 'brew the best potion'] },
    'scout': { m: 'tent', v: ['steals the show', 'steal the show'] },
    '7-wonders': { m: 'pyramid', v: ['builds a wonder', 'build a wonder'], c: ['#c22a22', '#e0a92b', '#9a7b52', '#2563b0', '#f2c21a', '#7b3fa0', '#2f8a46'] },
    'skull': { m: 'skull', v: ['calls the bluff', 'call the bluff'] },
    'space-base': { m: 'rocket', v: ['commands the fleet', 'command the fleet'] },
    'splendor': { m: 'gem', v: ['corners the gem market', 'corner the gem market'] },
    'tapple': { m: 'timer', v: ['beats the clock', 'beat the clock'], u: 'cards' },
    'ticket-to-ride': { m: 'train', v: ['rules the rails', 'rule the rails'], c: ['#b3321f', '#d9b25a', '#17814a'] },
    'lords-of-waterdeep': { m: 'shield', v: ['runs the city', 'run the city'], c: ['#2563b0', '#f58220', '#e0a92b', '#7a39c4'] }
  };
  const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), none = { m: 'dice' };
  const of2 = g => G[slug(g.name)] || none;
  const art = (k, fill) => Meeple.svg(fill || Meeple.kinds['x-' + k].color, 'x-' + k);
  // The game's drawing as a quiet pattern
  const pats = {}, pattern = g => { const k = of2(g).m; return pats[k] ||= `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="150" height="150" viewBox="0 0 150 150"><g opacity=".2">${[[10, 14, -14], [84, 88, 12]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r} 27 27) scale(.54)">${Meeple.svg('#fff', 'x-' + k).replace(/<svg[^>]*>|<\/svg>/g, '')}</g>`).join('')}</g></svg>`).replace(/'/g, '%27')}")`; };
  return { of: of2, art, pattern, all: G, props: A };
})();
