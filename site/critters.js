// The playing pieces. Each one is drawn once and used flat (SVG) and in 3D (stage.js).
// Shapes: 'M..C..Z' path, ['e', cx, cy, rx, ry, turn] oval, ['l', width, x1,y1, bendx,bendy, x2,y2, endWidth] rounded limb. Box is 100 by 100, feet at 96.
const Critters = (() => {
  const flip = s => typeof s === 'string' ? s.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${+(100 - x).toFixed(2)} ${y}`)
    : s[0] === 'e' ? ['e', 100 - s[1], s[2], s[3], s[4], -(s[5] || 0)] : ['l', s[1], 100 - s[2], s[3], 100 - s[4], s[5], 100 - s[6], s[7], s[8]];
  const both = (...a) => a.flatMap(s => [s, flip(s)]), dot = (x, y, r, ry = r, t = 0) => ['e', x, y, r, ry, t];
  const D = '#1d1420', W = '#fff', dark = (s, o = .16) => [s, '#000', o], lite = (s, o = .34) => [s, '#fff', o], ink = s => [s, D, 1], white = s => [s, W, 1];
  const eye = (x, y, r, look = 0) => [[dot(x, y, r), W, 1], [dot(x + look, y + r * .08, r * .56), D, 1], [dot(x + look + r * .2, y - r * .2, r * .17), W, 1]], eyes = (dx, y, r) => [...eye(50 - dx, y, r, r * .1), ...eye(50 + dx, y, r, -r * .1)];
  const feet = (dx = 14, w = 13) => both(dot(50 - dx, 91, w, 5));
  return {
    fish: { name: 'Fish', top: 15,
      body: [dot(43, 53, 39, 28), 'M66 53C78 44 84 28 95 24C101 36 95 46 91 53C95 60 101 70 95 82C84 78 78 62 66 53Z', 'M26 36C32 16 54 11 68 17C63 24 65 32 70 42Z', 'M30 70C30 82 27 90 22 96L45 96C48 88 48 80 46 70Z', 'M50 70C52 82 54 90 52 96L72 96C70 86 68 76 64 66Z'],
      feat: [dark('M38 28C48 40 48 66 38 78C54 82 84 72 82 53C84 34 54 24 38 28Z', .1), dark(['l', 3, 39, 31, 48, 53, 39, 75]), ...[[57, 43], [68, 48], [57, 60], [68, 60]].map(([x, y]) => dark(['l', 3.2, x, y - 5, x + 7, y, x, y + 5])), dark(['l', 3, 78, 53, 86, 49, 92, 38], .14), dark(['l', 3, 78, 53, 86, 57, 92, 68], .14), ...eye(22, 46, 8.5, -1.5), ink(['l', 2.8, 7, 60, 13, 66, 20, 63])] },
    squid: { name: 'Squid', top: 4,
      body: ['M50 3C64 12 73 32 73 52C73 66 63 73 50 73C37 73 27 66 27 52C27 32 36 12 50 3Z', ...both('M50 3C34 7 14 20 10 38C20 42 32 38 40 32Z', ['l', 11, 33, 62, 26, 82, 9, 91, 8], ['l', 11, 42, 66, 36, 84, 29, 91.5, 8.5]), ['l', 11, 50, 66, 50, 80, 50, 91.5, 8.5]],
      feat: [dark('M50 3C64 12 73 32 73 52C73 66 63 73 54 73C62 56 62 26 50 3Z', .1), dark(dot(43, 21, 3.4, 4.4)), dark(dot(55, 28, 4, 5)), dark(dot(47, 34, 2.4, 3)), ...eyes(11, 51, 9.5), ink(['l', 2.6, 46, 65, 50, 68.5, 54, 65])] },
    otter: { name: 'Otter', top: 5,
      body: [dot(50, 25, 21, 20), ...both(dot(31, 12, 6.5)), 'M34 38C26 54 25 76 30 96L70 96C75 76 74 54 66 38Z', ...feet(15, 13), 'M60 84C76 92 90 82 92 60C93 54 100 55 99 62C98 86 84 100 60 96Z', ...both(['l', 10, 33, 50, 22, 62, 40, 66, 9])],
      feat: [lite('M50 44C62 48 63 74 58 88L42 88C37 74 38 48 50 44Z'), dark(both(dot(31, 12, 3.4))[0]), dark(dot(69, 12, 3.4)), ...both(['l', 3, 33, 54, 26, 63, 41, 67]).map(s => dark(s)), [dot(50, 33, 13, 9), W, .8], ...eyes(10, 20, 5), ink('M43 26C46 24 54 24 57 26C57 31 52 33 50 33C48 33 43 31 43 26Z'), ink(['l', 2, 50, 32, 50, 38, 45, 37.5]), ink(['l', 2, 50, 32, 50, 38, 55, 37.5]), ...both(['l', 1.4, 38, 32, 30, 30, 24, 31], ['l', 1.4, 38, 36, 31, 37, 26, 40]).map(ink)] },
    hippo: { name: 'Hippo', top: 7,
      body: [...both(dot(30, 14, 7.5), ['l', 23, 29, 74, 28, 84, 28, 84.5]), dot(50, 28, 26, 21), dot(50, 44, 35, 18), dot(50, 70, 33, 21)],
      feat: [dark('M20 60C32 70 68 70 80 60C80 64 76 70 50 71C24 70 20 64 20 60Z', .2), ...both(dot(30, 14, 4)).map(s => dark(s)), lite(dot(50, 45, 30, 13.5), .22), ...eyes(13, 23, 6.5), ...both(dot(38, 40, 3.8, 2.8, -.3)).map(ink), ink(['l', 2.8, 27, 50, 50, 59, 73, 50]), ...both('M37 53.4L44.5 54.8L43.6 61C41 62.5 38.5 62 37.6 60Z').map(white), ...both(dot(23, 93, 2.6, 2), dot(30, 93.4, 2.6, 2)).map(s => dark(s, .22))] },
    crab: { name: 'Crab', top: 24,
      body: [dot(50, 66, 34, 21), ...both(['l', 9, 24, 62, 8, 58, 13, 38, 9], 'M14 46C0 42 -3 22 8 9C9 18 12 24 18 28C19 20 24 13 31 11C36 26 30 44 14 46Z', ['l', 6.5, 41, 52, 39, 42, 39, 34], dot(39, 32, 8.5), ['l', 8, 26, 74, 10, 72, 5, 90, 6], ['l', 8, 32, 80, 18, 80, 16, 92, 6.5], ['l', 8, 40, 82, 32, 86, 30, 92, 6.5])],
      feat: [dark('M18 71C28 87 72 87 82 71C76 91 24 91 18 71Z', .12), ...[[34, 57, 3], [66, 57, 3], [42, 53, 2], [58, 53, 2]].map(([x, y, r]) => dark(dot(x, y, r, r * .8))), ...eyes(11, 32, 7), ink(['l', 3, 40, 68, 50, 77, 60, 68]), ...both(dot(30, 69, 4.5, 3)).map(s => lite(s, .35))] },
    bear: { name: 'Bear', top: 5,
      body: [dot(50, 28, 26, 22), ...both(dot(28, 13, 9)), 'M32 42C20 56 20 80 26 96L74 96C80 80 80 56 68 42Z', ...feet(17, 14), ...both(['l', 13, 30, 54, 14, 60, 15, 74, 12])],
      feat: [...both(dot(28, 13, 5)).map(s => dark(s)), lite(dot(50, 74, 17, 17)), [dot(50, 36, 11, 8.5), W, .75], ...eyes(12, 25, 5), ink(dot(50, 32, 4.6, 3.4)), ink(['l', 2.2, 50, 34, 50, 40, 45, 39.5]), ink(['l', 2.2, 50, 34, 50, 40, 55, 39.5])] },
    cat: { name: 'Cat', top: 4,
      body: [dot(50, 30, 25, 21), ...both('M27 28C24 18 25 9 28 3C36 6 43 10 47 15Z'), 'M37 44C28 60 26 80 28 96L72 96C74 80 72 60 63 44Z', ...feet(13, 13), ['l', 9, 66, 91, 96, 98, 90, 58, 7]],
      feat: [...both('M31 20C30 15 30 12 31 9C35 11 38 13 40 15Z').map(s => dark(s)), lite(dot(50, 74, 13, 17), .3), ...[42, 50, 58].map(x => dark(['l', 3, x, 12.5, x, 14, x + (50 - x) * .15, 19])), ...eyes(11, 29, 6), ink('M46.5 36L53.5 36L50 40Z'), ink(['l', 2, 50, 39, 49, 43, 44, 42]), ink(['l', 2, 50, 39, 51, 43, 56, 42]), ...both(['l', 1.4, 37, 38, 29, 36, 19, 36], ['l', 1.4, 37, 41, 30, 42, 21, 45]).map(ink)] },
    frog: { name: 'Frog', top: 12,
      body: [...both(dot(31, 24, 12), dot(24, 78, 17, 15), ['l', 9, 36, 66, 34, 84, 36, 91, 9], dot(17, 91.5, 13, 4.5)), dot(50, 42, 34, 21), dot(50, 70, 27, 22)],
      feat: [lite('M50 62C66 62 69 76 64 88L36 88C31 76 34 62 50 62Z', .3), ...both(['l', 3, 12, 72, 24, 64, 31, 78]).map(s => dark(s)), ...eyes(19, 23, 8.5), ink(['l', 3, 24, 45, 50, 62, 76, 45]), ...both(dot(46, 37, 1.6)).map(ink), ...both(dot(25, 41, 4.5, 3)).map(s => lite(s, .3))] },
    bunny: { name: 'Bunny', top: 2,
      body: [...both(dot(38, 19, 7.5, 19, .12)), dot(50, 44, 23, 19), 'M36 56C26 68 25 84 29 96L71 96C75 84 74 68 64 56Z', ...feet(16, 14), dot(76, 82, 8)],
      feat: [...both(dot(38, 19, 3.4, 13, .12)).map(s => dark(s)), lite(dot(50, 80, 13, 13)), ...eyes(11, 41, 5.5), ink('M46.5 47L53.5 47L50 50.5Z'), [ 'M46.5 53L53.5 53L53 59.5L47 59.5Z', W, 1], ink(['l', 1.3, 50, 50, 50, 55, 50, 59]), ...both(dot(33, 50, 4.5, 3)).map(s => lite(s, .35))] },
    penguin: { name: 'Penguin', top: 5,
      body: ['M50 4C68 4 74 18 74 32C82 50 82 78 70 94L30 94C18 78 18 50 26 32C26 18 32 4 50 4Z', ...both('M25 42C12 52 6 66 8 78C18 78 26 70 28 60Z', dot(37, 92, 13, 4.5))],
      feat: [['M50 24C56 14 70 18 69 32C76 50 76 74 64 88L36 88C24 74 24 50 31 32C30 18 44 14 50 24Z', W, .85], ...both(dot(40.5, 28, 4)).map(ink), ['M41 36C46 32 54 32 59 36C56 42 52 45 50 45C48 45 44 42 41 36Z', '#f58220', 1], ...both(dot(37, 92, 12, 3.8)).map(s => [s, '#f58220', 1])] },
    fox: { name: 'Fox', top: 3,
      body: [...both('M22 34C19 20 21 9 25 3C34 7 42 14 46 20Z'), 'M50 14C68 14 80 26 82 38C74 48 60 58 50 60C40 58 26 48 18 38C20 26 32 14 50 14Z', 'M38 50C28 64 27 82 30 96L68 96C72 82 71 64 62 50Z', ...feet(13, 12), 'M62 88C76 86 78 70 84 56C96 60 100 74 94 86C88 97 74 98 62 96Z'],
      feat: [...both('M27 21C26 16 27 12 28 9C33 12 37 15 39 18Z').map(s => dark(s, .25)), ...both('M18 38C28 36 40 40 48 58L50 60C40 58 26 48 18 38Z').map(s => [s, W, .85]), ['M84 56C96 60 98 70 96 78C92 72 86 70 80 70C81 65 82 60 84 56Z', W, .8], [dot(50, 74, 10, 14), W, .5], ...eyes(12, 32, 5), ink(dot(50, 56, 4.6, 3.8))] },
    owl: { name: 'Owl', top: 4,
      body: ['M50 12C62 12 70 8 78 4C78 14 80 20 80 30C84 50 84 78 70 93L30 93C16 78 16 50 20 30C20 20 22 14 22 4C30 8 38 12 50 12Z', ...both(dot(38, 92, 9, 4.5))],
      feat: [...both('M20 44C32 52 32 76 28 90C16 78 16 58 20 44Z').map(s => dark(s, .16)), ...[[42, 62], [50, 62], [58, 62], [46, 71], [54, 71], [42, 80], [50, 80], [58, 80]].map(([x, y]) => lite(['l', 2.6, x - 3, y, x, y + 5, x + 3, y], .5)), ...eyes(14, 32, 13), ['M45 40L55 40L50 50Z', '#ffc61a', 1], ...both(dot(38, 93, 8, 3)).map(s => [s, '#ffc61a', 1])] },
    // Powered armor. B is silver, S a darker silver, P the player's color, G its glow; the last number lifts a plate off the body.
    armor: { name: 'Armor', top: 3, metal: true, ...(() => {
      const cape = 'M33 40C26 54 18 70 11 80C8 85 11 88 16 88C36 91 66 91 86 87C92 86 93 82 89 78C80 68 73 54 67 40Z', torso = 'M29 40C36 35 64 35 71 40C75 47 70 57 65 67L35 67C30 57 25 47 29 40Z', helm = 'M50 2C66 2 73 11 72 23C71 34 62 40 50 40C38 40 29 34 28 23C27 11 34 2 50 2Z';
      const boot = ['l', 14, 42, 66, 40, 77, 38.5, 86, 19], toe = dot(37, 90, 11, 4.5), arm = ['l', 11, 26, 45, 14, 53, 17, 63, 13], fist = dot(17.5, 67, 7, 6.5), pad = dot(26, 41, 11.5, 8.5, -.25), jet = 'M31 92L43 92L41 99L37 96L33 99Z', seam = (s, o = .45) => [s, D, o];
      return { body: [cape, ...both(jet, boot, toe), torso, ...both(arm, fist, pad), helm],
        feat: [[cape, 'P', 1], ...[24, 34, 66, 77].map((x, i) => dark(['l', 2.4, x + (50 - x) * .45, 62, x, 78, x - (50 - x) * .12, 92], .13)), ...both(jet).map(s => [s, 'G', 1]), ...both(boot, toe).map(s => [s, 'B', 1]), [torso, 'B', 1], ...both(arm, fist, pad).map(s => [s, 'B', 1]), [helm, 'B', 1],
          ['M40 38L60 38L58 43L42 43Z', D, 1], ...both('M49 43.5L49 53C43 53.5 36 51 32.5 47C33.5 43.5 40 42.5 49 43.5Z').map(s => [s, 'B', 1, .5]), ...both('M49 55L49 59.5C43 59 38.5 57.5 36 54.5L34.5 50.5C39 53.5 43.5 54.8 49 55Z').map(s => [s, 'S', 1, .4]), seam(['l', 1.8, 50, 43, 50, 52, 50, 62], .8),
          ['M34 62.5L66 62.5L65 67.5L35 67.5Z', D, 1], [dot(50, 65, 4.6), D, 1], [dot(50, 65, 3.4), 'G', 1], ['M50 71L46 91L54 91Z', D, .55],
          ...both(['l', 1.8, 16, 44, 25, 50, 36, 46]).map(s => seam(s)), ...both(['l', 2.8, 11.5, 59, 17, 61.5, 23.5, 59.5]).map(s => [s, 'G', 1]), ...both('M33 73L48 73L47.5 78L40.5 82L32.5 78Z').map(s => [s, 'S', 1, .5]), ...both(['l', 2.4, 31, 85.5, 39, 87, 46.5, 85.5]).map(s => [s, 'G', 1]),
          ['M32 17.5L50 25L68 17.5C69 25 66 30 61.5 33.5L50 38.5L38.5 33.5C34 30 31 25 32 17.5Z', D, 1], ...both('M34.5 20.5L47.5 26L46 31.5L37 28Z').map(s => [s, 'G', 1, .5]), ['M42.5 33.5L50 36.5L57.5 33.5L55 38.5L50 40L45 38.5Z', 'S', 1, .5], ...both('M49 4L49 22.5L31 15C34 8 41 4 49 4Z').map(s => [s, 'B', 1, .45]), ...both(['l', 1.6, 30, 27, 33, 33, 39, 37]).map(s => seam(s, .35))] };
    })() },
    // People. P is the player's color; a last value of true means the part reaches the outline, so its color wraps around the side. back is what you see from behind.
    baller: { name: 'Baller', top: 4, own: true, ...(() => {
      const S = '#7b4a2d', H = '#2a1c18', W = '#ffffff', O = '#f07f1f', head = dot(43, 25, 18, 20), ears = [dot(24.5, 28, 4, 5), dot(61.5, 28, 4, 5)], neck = ['l', 12, 43, 40, 43, 46, 43, 50];
      const top = 'M29 48C34 46 36 46 38 46C40 51 46 51 48 46C50 46 52 46 57 48C59 55 58 64 58 71L28 71C28 64 27 55 29 48Z', shorts = 'M27.5 69L58.5 69C60 75 61 80 61 84L45 84L43 78L41 84L25 84C25 80 26 75 27.5 69Z', legs = [['l', 9, 34, 82, 34, 87, 33.5, 92], ['l', 9, 52, 82, 52, 87, 52.5, 92]], shoes = [dot(31.5, 92.5, 9, 4.2), dot(54.5, 92.5, 9, 4.2)];
      const armL = ['l', 10, 29, 52, 17, 58, 21, 72, 8.5], armR = ['l', 10, 57, 52, 66, 67, 78, 60, 8.5], ball = dot(81, 44, 14.5, 14.5), hand = dot(80, 58.5, 7, 4.5);
      const hair = 'M25 25C22 11 31 4 43 4C55 4 64 11 61 25C59 17 54 14.5 43 14.5C32 14.5 27 17 25 25Z', all = (x, c) => x.map(s => [s, c, 1, 0, true]);
      return { body: [...legs, ...shoes, shorts, neck, top, armL, armR, ball, hand, ...ears, head],
        feat: [...all(legs, S), ...all(shoes, W), ...all([shorts], 'P'), ...all([neck], S), ...all([top], 'P'), ...all([armL, armR], S), ...all([ball], O), ...all([hand, ...ears, head], S), [hair, H, 1, .25, true],
          [['l', 1.6, 67, 41, 81, 47, 95, 41], D, .85], [['l', 1.6, 82, 30, 77, 44, 82, 58], D, .85], [['l', 1.5, 71, 34, 78, 43, 71, 53], D, .85], [['l', 1.5, 91, 34, 85, 43, 91, 53], D, .85],
          [['l', 2.2, 29, 72.5, 43, 74, 57, 72.5], W, .95], [['l', 1.8, 38, 47, 43, 54, 48, 47], W, .95], [['l', 1.8, 43, 74, 43, 77, 43, 80], D, .25], [['l', 2, 26, 93, 31, 95, 37, 93], 'P', 1], [['l', 2, 49, 93, 55, 95, 60, 93], 'P', 1],
          [dot(35.5, 27, 4.6, 5), W, 1], [dot(50.5, 27, 4.6, 5), W, 1], [dot(36.3, 27.4, 2.6, 3), D, 1], [dot(49.7, 27.4, 2.6, 3), D, 1], [dot(37.2, 26.2, .9, .9), W, .99], [dot(50.6, 26.2, .9, .9), W, .99], [['l', 1.9, 31, 20.5, 35, 18.8, 39, 20.4], H, 1], [['l', 1.9, 47, 20.4, 51, 18.8, 55, 20.5], H, 1], [dot(43, 31.5, 2.4, 1.6), D, .28], ['M35.5 35C40 37 46 37 50.5 35C49.5 41 36.5 41 35.5 35Z', W, .99], [['l', 1.2, 35, 34.8, 43, 37.6, 51, 34.8], D, .8]],
        back: [...all(legs, S), ...all(shoes, W), ...all([shorts], 'P'), ...all([neck], S), ...all([top], 'P'), ...all([armL, armR], S), ...all([ball], O), ...all([hand, ...ears], S), ...all([head], H), ...all(['M25 33C32 38 54 38 61 33C59 42 52 46 43 46C34 46 27 42 25 33Z'], S), [['l', 2.2, 29, 72.5, 43, 74, 57, 72.5], W, .95]] };
    })() },
    singer: { name: 'Singer', top: 4, own: true, ...(() => {
      const S = '#f2c3a0', H = '#f3cc62', K = '#f25fa6', L = '#ffb3d6', W = '#ffffff', hair = 'M50 3C68 3 76 14 76 28C76 38 82 42 81 51C80 60 70 62 65 57L35 57C30 62 20 60 19 51C18 42 24 38 24 28C24 14 32 3 50 3Z', head = dot(50, 28, 16.5, 17), neck = ['l', 9, 50, 42, 50, 47, 50, 51];
      const dress = 'M38 48C42 50 58 50 62 48C62 55 60 59 60 62C65 68 71 74 73 80C66 84 58 85 50 85C42 85 34 84 27 80C29 74 35 68 40 62C40 59 38 55 38 48Z', legs = both(['l', 8, 43, 82, 43, 86, 43, 90]), boots = [...both(['l', 9.5, 43, 86, 43, 89, 42.5, 92]), ...both(dot(40.5, 93, 7.5, 3.8))];
      const armL = ['l', 8, 38, 52, 24, 58, 27, 70, 7], armR = ['l', 8, 62, 52, 84, 68, 77, 53, 7], mic = ['l', 5, 78, 54, 74, 50, 69.5, 46], pop = dot(66.5, 43.5, 5.2, 5.2), fist = dot(76.5, 52.5, 5.2, 5), all = (x, c) => x.map(s => [s, c, 1, 0, true]);
      const front = 'M50 3C68 3 76 14 76 28C76 33 77 37 78 41C70 39 67 32 66 25C62 20 57 16 54 11C50 18 41 21 35 25C34 32 31 39 22 41C23 37 24 33 24 28C24 14 32 3 50 3Z', star = (x, y, r) => 'M' + Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .45 : r; return (x + Math.cos(a) * q).toFixed(2) + ' ' + (y + Math.sin(a) * q).toFixed(2); }).join('L') + 'Z';
      return { body: [hair, ...legs, ...boots, neck, dress, armL, armR, mic, pop, fist, head],
        feat: [...all([hair], H), ...both(['l', 1.8, 25, 40, 23, 47, 27, 54]).map(s => [s, '#c9973a', .55]), ...all(legs, S), ...all(boots, 'P'), ...all([neck], S), ...all([dress], K), ...all([armL, armR], S), [head, S, 1], [front, H, 1, .35, true], ...both(['l', 1.5, 47, 9, 35, 13, 29, 25]).map(s => [s, '#c9973a', .45]),
          ['M40 60L60 60L60.5 64L39.5 64Z', L, 1], [star(50, 55, 3.6), W, .98], ...[[38, 74, 2.6], [50, 72, 2.2], [61, 75, 2.6], [45, 80, 2], [56, 80.5, 2], [33, 80, 1.8], [67, 80, 1.8]].map(q => [star(...q), W, .95]), ...both(['l', 1.4, 44, 65, 42, 73, 38, 83]).map(s => [s, D, .13]),
          [mic, D, 1, 0, true], [pop, '#aeb6c2', 1, 0, true], [dot(65, 42, 1.6, 1.6), W, .8], [fist, S, 1, 0, true],
          ...both(dot(43, 29, 4.4, 5)).map(s => [s, W, 1]), [dot(43.8, 29.4, 2.6, 3.1), '#2f6fb5', 1], [dot(56.2, 29.4, 2.6, 3.1), '#2f6fb5', 1], [dot(43.8, 29.6, 1.5, 1.9), D, .99], [dot(56.2, 29.6, 1.5, 1.9), D, .99], [dot(44.6, 28.2, .9, .9), W, .99], [dot(57, 28.2, .9, .9), W, .99], ...both(['l', 1.5, 38.2, 22.4, 42.5, 19.6, 46.6, 22]).map(s => [s, '#a9782a', .99]), ...both(['l', 1.5, 38.6, 26.5, 38, 25.5, 36.4, 24.6]).map(s => [s, D, .95]), ...both(dot(38.5, 35.5, 2.8, 1.8)).map(s => [s, '#f0709a', .5]), ['M43.5 35.8C47 37.6 53 37.6 56.5 35.8C56.5 43.5 43.5 43.5 43.5 35.8Z', '#a32351', .99], ['M44.5 36.4C48 37.8 52 37.8 55.5 36.4L55 38.2C52 39 48 39 45 38.2Z', W, .99], [dot(50, 40.4, 2.8, 1.2), '#f58fa8', .99]],
        back: [...all([hair], H), ...all(legs, S), ...all(boots, 'P'), ...all([neck], S), ...all([dress], K), ...all([armL, armR], S), ...all([mic], D), ...all([pop], '#aeb6c2'), ...all([fist], S), ...all([hair], H), ...both(['l', 1.8, 46, 10, 34, 28, 36, 54]).map(s => [s, '#c9973a', .5]), [['l', 1.8, 50, 8, 51, 30, 50, 56], '#c9973a', .5]] };
    })() }
  };
})();

const Meeple = (() => {
  // Right half of the plain piece, head to foot. The left half mirrors it.
  const half = [[60, 5, 67, 12, 67, 21], [67, 27, 65, 31, 63, 34.5], [76, 38.5, 95, 46, 95, 54.5], [95, 61.5, 84, 62.5, 72, 61.5], [71, 64, 73, 69, 76.5, 75], [81.5, 83, 87, 90, 87, 93], [87, 95.4, 85, 96, 82, 96], [75, 96, 68, 96, 61, 96], [57.5, 96, 56, 94, 55, 91.5], [53.4, 86.5, 51.6, 83, 50, 83]];
  const pts = [[50, 5]]; half.forEach(c => pts.push([c[4], c[5]]));
  const left = half.map((c, i) => { const s = pts[i]; return [c[2], c[3], c[0], c[1], s[0], s[1]]; }).reverse().map(c => [100 - c[0], c[1], 100 - c[2], c[3], 100 - c[4], c[5]]);
  const d = 'M50 5' + [...half, ...left].map(c => 'C' + c.join(' ')).join('') + 'Z', shade = 'M50 5C60 5 67 12 67 21C67 27 65 31 63 34.5C76 38.5 95 46 95 54.5C95 61.5 84 62.5 72 61.5C71 64 73 69 76.5 75C81.5 83 87 90 87 93C87 95.4 85 96 82 96L70 96C70 76 60 66 57 52C54 38 58 20 50 5Z';
  const kinds = { meeple: { name: 'Meeple', top: 5, body: [d], feat: [[shade, '#000', .14]], plain: true }, ...Critters };
  const R = n => +n.toFixed(2);
  // A bent limb with round ends, as an outline
  function limb([, w, x1, y1, bx, by, x2, y2, w2 = w]) {
    const L = [], Q = [], N = 12, at = t => [(1 - t) ** 2 * x1 + 2 * t * (1 - t) * bx + t * t * x2, (1 - t) ** 2 * y1 + 2 * t * (1 - t) * by + t * t * y2];
    const dir = t => { const a = at(Math.max(0, t - .02)), b = at(Math.min(1, t + .02)); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
    for (let i = 0; i <= N; i++) { const t = i / N, [x, y] = at(t), a = dir(t) + Math.PI / 2, r = (w + (w2 - w) * t) / 2; L.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); Q.push([x - Math.cos(a) * r, y - Math.sin(a) * r]); }
    const cap = (x, y, a, r) => Array.from({ length: 5 }, (_, i) => { const b = a + Math.PI / 2 - (i + 1) / 6 * Math.PI; return [x + Math.cos(b) * r, y + Math.sin(b) * r]; });
    return [...L, ...cap(x2, y2, dir(1), w2 / 2), ...Q.reverse(), ...cap(x1, y1, dir(0) + Math.PI, w / 2)];
  }
  const el = (s, x = '') => typeof s === 'string' ? `<path d="${s}"${x}/>` : s[0] === 'e' ? `<ellipse cx="${R(s[1])}" cy="${R(s[2])}" rx="${R(s[3])}" ry="${R(s[4])}"${s[5] ? ` transform="rotate(${R(s[5] * 180 / Math.PI)} ${R(s[1])} ${R(s[2])})"` : ''}${x}/>` : `<path d="M${limb(s).map(p => R(p[0]) + ' ' + R(p[1])).join('L')}Z"${x}/>`;
  // Armor has colors of its own; everything else is simply the player's color
  const mix = (h, w) => /^#[0-9a-f]{6}$/i.test(h) ? '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - w) + 255 * w).toString(16).padStart(2, '0')).join('') : h, inky = c => c === '#1d1420' || c === '#2a2030';
  const metal = (f, c) => inky(c) ? f === 'B' ? ['#6b6075', '#453b4f', '#352c3e', '#574c61'] : ['#51475b', '#352c3e', '#2a2232', '#433a4d'] : f === 'B' ? ['#fbfcfe', '#d5dce5', '#aab5c3', '#e6ebf1'] : ['#d3dae3', '#a5b0be', '#8390a1', '#bcc6d2'];
  const tint = (K, f, c) => f === 'P' ? c : f === 'G' ? inky(c) ? '#ffffff' : /^#fff/.test(c) ? '#8a5cf0' : mix(c, .22) : f === 'B' || f === 'S' ? K.metal ? metal(f, c)[1] : c : f;
  const made = {}, art = k => made[k] ||= { b: kinds[k].body.map(s => el(s)).join(''), f: kinds[k].feat.map(([s, c, o]) => el(s, ` fill="${c}"${o < 1 ? ` opacity="${o}"` : ''}`)).join('') };
  const has = k => Object.hasOwn(kinds, k) && !kinds[k].prop ? k : 'meeple', any = k => Object.hasOwn(kinds, k) ? k : 'meeple';
  // Ready-made 3D pictures, one for each piece and player color. Anything else falls back to the flat drawing.
  const TINT = { '#d92f26': 'red', '#1f5bd8': 'blue', '#ffc61a': 'yellow', '#ffc21a': 'yellow', '#17814a': 'green', '#7a39c4': 'purple', '#f58220': 'orange', '#f27aae': 'pink', '#0b7f8c': 'teal', '#e8dfd0': 'bone', '#3a2f3d': 'black', '#4fb3e8': 'sky', '#ff7a66': 'coral', '#a3cf2b': 'lime', '#8a5230': 'brown', '#6f7b8a': 'slate', '#fff': 'white', '#1d1420': 'ink' };
  const svg = (fill, kind) => { const k = any(kind); if (TINT[fill] && !kinds[k].prop) return `<svg class="mp s3" data-mk="${k}" data-mc="${fill}" viewBox="0 0 100 100" aria-hidden="true"><image href="${window.PIECE_ART?.[k + '-' + TINT[fill]] || `pieces/${k}-${TINT[fill]}.webp`}" width="100" height="100"/></svg>`; const a = art(k); return `<svg class="mp ${k === 'meeple' ? 'pl' : ''}" viewBox="0 0 100 100" aria-hidden="true"><g fill="${fill}">${a.b}</g><g>${kinds[k].metal || kinds[k].own ? a.f.replace(/fill="([BSPG])"/g, (_, f) => `fill="${tint(kinds[k], f, fill)}"`) : a.f}</g></svg>`; };
  return { kinds, has, any, limb, svg, d, tint, metal };
})();
