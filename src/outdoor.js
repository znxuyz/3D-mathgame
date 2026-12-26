// 依照片重建的戶外區：紅磚步道、中棟南側弧牆、後棟南側台階與坡道、遊戲場、籃球場、操場、司令台、幼兒園遊戲區。
// flags：三角旗 {at, ry, color}；rings：圓環（輪胎、籃框）{at, R, r, axis, color}。
import { EXITS, gardenEdge } from './basement.js';
export const KIDS = { x0: -75.6, x1: -69.4, z0: 42.7, z1: 66 };

export function buildOutdoor(kit) {
  const { FLOOR0, FLOOR_H, box, beam, bar, rod, signs, polys, arcs, lumps, trees, flags, rings, paint, blocker, arcPoints, solidPoly } = kit;
  const flat = (c, ...v) => box(c, ...v, false), E = Math.PI / 2, N = Math.PI, y2 = FLOOR0 + FLOOR_H, y3 = y2 + FLOOR_H, y4 = y3 + FLOOR_H;
  const tree = (x, z, s, kind) => trees.push([x, z, s, 0, kind]);

  // ---- 紅磚步道：紅磚底，灰磚排成方格，偶爾一塊灰綠色 ----
  const brick = (x0, x1, z0, z1) => {
    paint('brickPath', x0, x1, z0, z1, 2);
    for (let x = x0 + 0.7; x < x1 - 0.2; x += 1.54) paint('brickGrey', x, Math.min(x1, x + 0.22), z0, z1, 3);
    for (let z = z0 + 0.7; z < z1 - 0.2; z += 1.54) paint('brickGrey', x0, x1, z, Math.min(z1, z + 0.22), 2.5);
    let i = 0; for (let x = x0 + 1.4; x < x1 - 0.5; x += 1.54) for (let z = z0 + 1.4; z < z1 - 0.5; z += 1.54) if (i++ % 3 === 0) paint('brickGreen', x, x + 0.44, z, z + 0.44, 3);
  };
  brick(-69.2, 24, 43.4, 48.9); brick(-69.2, -62.4, 48.9, 50.2); brick(-30.1, -19.6, 48.9, 63.4); brick(-30.1, -25.4, 63.4, 81.6); brick(-19.5, -16.7, 35.4, 43.4);
  for (const [a, b] of [[-69.2, -30.1], [-19.6, 24]]) paint('concrete', a, b, 48.9, 49.02, 4); for (const [a, b] of [[-62, -19.5], [-16.7, 17]]) paint('concrete', a, b, 43.28, 43.4, 4);
  for (const x of [-30.22, -19.6]) paint('concrete', x, x + 0.12, 49, 63.4, 4);
  paint('garden', -62, -19.5, 32, 43.3, 1.5); gardenEdge((a, b, z) => paint('garden', a, b, z, 43.3, 1.5)); paint('garden', -19.5, 24, 49, 81.6, 1); paint('garden', -31.5, -25.4, 49, 81.6, 1); paint('garden', -69.4, -31.5, 48.9, 81.6, 1);
  for (let i = 0; i < 26; i++) { const x = -22 + (i * 37 % 100) / 14, z = 44 + (i * 53 % 100) / 24; paint('worn', x, x + 0.25 + (i % 3) * 0.22, z, z + 0.12, 3.3); } // 磨掉的白漆字
  for (let i = 0; i < 90; i++) { const x = -60 + (i * 61.8 % 82), z = 43.6 + (i * 27.7 % 5); paint(['leafFall', 'yellow', 'carton'][i % 3], x, x + 0.1, z, z + 0.05, 3.5); } // 落葉

  for (const { m } of EXITS) paint('brickGrey', m - 0.85, m + 0.85, 40.2, 43.4, 2.5); // 地下室出口的黑門（門在 basement.js）到步道的小路
  // ---- 中棟南側：三層弧牆、一樓與三樓的玻璃磚、連接圓柱的橫帶 ----
  {
    const CX = 0.4, CZ = 25.2, R = 17, Q = 0.475, base = { x: CX, z: CZ };
    for (const [a, b] of [[0, y2 - 0.3], [y3 - 0.35, y4 + 0.95]]) { arcs.push({ color: 'whiteTile', ...base, r: R + 0.02, from: -Q, to: Q, y0: a, y1: b }); const lid = a ? y4 + 0.02 : b; polys.push({ color: a ? 'roofDark' : 'slab', points: arcPoints(CX, CZ, R, -Q, Q), y0: lid - 0.02, y1: lid }); if (a) arcs.push({ color: 'whiteTile', ...base, r: R - 0.18, from: -Q, to: Q, y0: y4, y1: b }); }
    arcs.push({ color: 'sill', ...base, r: R + 0.06, from: -Q, to: Q, y0: y4 + 0.9, y1: y4 + 1.02 }, { color: 'sill', ...base, r: R + 0.06, from: -Q, to: Q, y0: y2 + 0.8, y1: y2 + 0.9 });
    for (const [q0, q1] of [[-0.44, -0.27], [0.27, 0.44]]) for (const [a, b] of [[0.75, 3.75], [y3 + 0.5, y3 + 3]]) { arcs.push({ color: 'glassBlock', ...base, r: R + 0.035, from: q0, to: q1, y0: a, y1: b }); arcs.push({ color: 'tile', ...base, r: R + 0.05, from: q0, to: q1, y0: a - 0.08, y1: a }); }
    for (const [a, b] of [[-10.55, -7.4], [8.2, 11.35]]) { // 凹進去的那一段：二樓橫帶、冷氣、黑色鐵門
      box('slab', a, b, y2 - 0.45, y2 - 0.3, 40.2, 41.6); box('whiteTile', a, b, y2 - 0.45, y2 + 0.85, 41.5, 41.7); for (const x of [a, b - 0.15]) box('whiteTile', x, x + 0.15, y2 - 0.45, y2 + 0.85, 40.2, 41.5); flat('sill', a, b, y2 + 0.85, y2 + 0.95, 41.46, 41.74); box('whiteTile', a, b, y4 + 0.1, y4 + 0.95, 41.3, 41.7); flat('white', a, b, y4, y4 + 0.1, 40.2, 41.7);
      const m = (a + b) / 2; for (const s of a < 0 ? [-0.8, 0.1] : [-0.4]) { flat('white', m + s, m + s + 0.75, y2 + 0.95, y2 + 1.5, 41.35, 41.7); flat('dark', m + s + 0.06, m + s + 0.5, y2 + 1, y2 + 1.45, 41.7, 41.71); }
    }
    for (const s of [-1, 1]) { const x = s < 0 ? -10.03 : 10.8; flat('window', x, x + 0.05, 1.1, 3, 39.6, 40.2); for (let i = 0; i < 5; i++) flat('dark', x - 0.02, x + 0.07, 1.1, 3, 39.62 + i * 0.13, 39.65 + i * 0.13); }
    rod('fireRed', [-15.62, 2.7, 37.9], [-15.62, 9.4, 37.9], 0.09); rod('fireRed', [-15.62, 2.7, 37.9], [-16.6, 2.6, 36.8], 0.08); // 紅色消防管與灰色線管
    for (const h of [3, 5, 7]) flat('steel', -15.75, -15.45, h, h + 0.04, 37.8, 38);
    for (const [x, z, s] of [[-10.15, 42.8, 0.8], [-7.35, 42.35, 0.7], [10.75, 42.5, 1.1], [7.6, 42.9, 0.7]]) lumps.push({ color: 'bush', at: [x, s * 0.45, z], size: [s * 0.5, s * 0.5, s * 0.4], rot: x });
    for (let i = 0; i < 14; i++) lumps.push({ color: i % 2 ? 'bush' : 'garden', at: [10.75 + (i * 7 % 10) / 12, 0.4 + (i % 5) * 0.32, 41.55 + (i % 3) * 0.22], size: [0.36, 0.35, 0.3], rot: i }); // 攀在牆邊的爬藤
  }

  // ---- 後棟東端：抿石子台階、斜牆、無障礙坡道，樹下的七里香矮籬 ----
  {
    const Z = 31.9, top = 33.4;
    box('granite', -19.4, -16.7, 0, FLOOR0, Z, top); for (let i = 1; i < 6; i++) { box('granite', -19.2, -16.7, 0, FLOOR0 - i * 0.15, top + (i - 1) * 0.36, top + i * 0.36); flat('sill', -19.2, -16.7, FLOOR0 - i * 0.15, FLOOR0 - i * 0.15 + 0.012, top + i * 0.36 - 0.05, top + i * 0.36); }
    beam('whiteTile', [-19.32, 0.72, top + 0.95], [0.2, 0.7, 2.3], [0.42, 0, 0]); beam('concrete', [-19.32, 1.1, top + 0.95], [0.26, 0.08, 2.35], [0.42, 0, 0]);
    const x0 = -31.4, x1 = -19.4, L = x1 - x0, a = Math.atan2(FLOOR0, L), len = Math.hypot(L, FLOOR0); // 坡道往西下降
    for (let i = 0; i < 24; i++) box(null, x0 + i * L / 24, x0 + (i + 1) * L / 24, 0, FLOOR0 * (i + 0.9) / 24, Z + 0.25, top);
    beam('concrete', [(x0 + x1) / 2, FLOOR0 / 2 - 0.04, (Z + 0.25 + top) / 2], [len, 0.1, top - Z - 0.25], [0, 0, a]);
    beam('whiteTile', [(x0 + x1) / 2, FLOOR0 / 2 - 0.05, top + 0.06], [len, 0.42, 0.12], [0, 0, a]); blocker(x0, x1, top, top + 0.12, 1.6);
    for (const h of [0.45, 0.85]) bar('steel', [x0, h, top + 0.06], [x1, FLOOR0 + h, top + 0.06], 0.05); for (let i = 0; i <= 14; i++) { const x = x0 + i * L / 14, h = FLOOR0 * i / 14; flat('steel', x - 0.02, x + 0.02, h, h + 0.85, top + 0.04, top + 0.08); }
    signs.push({ text: '無障礙坡道', x: -21.5, y: FLOOR0 + 0.62, z: BACKZ(kit) + 0.03, ry: 0, w: 0.9, h: 0.3, bg: '#f7f7f4', fg: '#25302c', fine: true });
    const hedge = (a, b, z0, z1) => { box('bush', a, b, 0, 0.62, z0, z1); for (let x = a + 0.25; x < b; x += 0.55) lumps.push({ color: (x * 10 | 0) % 2 ? 'bush' : 'hedgeTop', at: [x, 0.58, (z0 + z1) / 2], size: [0.38, 0.17, (z1 - z0) * 0.52], rot: x }); };
    for (const [a, b] of [[-61, -57], [-56, -50.5], [-49.5, -43], [-42, -35.5], [-34.5, -28.8], [-26.5, -20]]) hedge(a, b, 42.2, 43.1); hedge(-26.5, -23.5, 38, 38.8); box('bush', -20.7, -20, 0, 0.62, 38.6, 42.2);
    for (let i = 0; i < 9; i++) tree(-57.5 + i * 4.35, 39.6 + (i % 2) * 0.5, 1 + (i % 3) * 0.12, 14);
  }

  // ---- 步道南側行道樹與長椅；三角旗串 ----
  for (const [i, x] of [-18.4, -14.2, -10.4, -6.6, -2.4, 1.8, 6, 10.4, 14.6].entries()) { tree(x, 49.75, 1 + (i % 3) * 0.1, 39); if (i % 2) lumps.push({ color: 'hedgeTop', at: [x + 1.9, 0.25, 49.5], size: [0.75, 0.35, 0.35], rot: i }); }
  for (let i = 0; i < 7; i++) tree(-59.5 + i * 4.5, 49.45, 1 + (i % 2) * 0.12, 40);
  { // 弧牆腳下一排修過又長出新葉的矮籬；對面樹下是落葉泥土，間著小灌木
    for (const [a, b] of [[-15.2, -10.6], [-7.6, -2.6], [-2.3, 2.6], [2.9, 6.9], [11, 15.6]]) {
      box('bush', a, b, 0, 0.55, 42.55, 43.18);
      for (let x = a + 0.2, i = 0; x < b; x += 0.42, i++) lumps.push({ color: ['bush', 'hedgeTop', 'garden'][(i * 7 + (a * 10 | 0) + 200) % 3], at: [x, 0.5 + (i * 5 % 4) * 0.05, 42.86 + (i % 3 - 1) * 0.08], size: [0.33, 0.2 + (i % 3) * 0.05, 0.36], rot: i });
    }
    paint('soil', -19.4, 17, 49.02, 50.45, 3);
    for (let i = 0; i < 150; i++) { const x = -19.2 + (i * 61.8 % 36), z = 49.1 + (i * 27.7 % 13) / 10, k = 0.05 + (i % 4) * 0.02; paint(['leafFall', 'yellow', 'carton', 'leafFall'][i % 4], x, x + k * 1.6, z, z + k, 4.5); }
    for (const [i, x] of [-16.9, -8.3, -4.8, 3.6, 8.2, 12.6].entries()) for (let k = 0; k < 3; k++) lumps.push({ color: k % 2 ? 'hedgeTop' : 'bush', at: [x + k * 0.42, 0.24 + (k % 2) * 0.1, 50.1 - (i + k) % 2 * 0.15], size: [0.36, 0.34, 0.3], rot: i + k });
  }
  const bench = (x, z, w = 1.9, c = 'benchGrey') => { flat(c, x - w / 2, x + w / 2, 0.4, 0.47, z - 0.2, z + 0.2); for (const s of [-1, 1]) flat('concrete', x + s * w * 0.32 - 0.09, x + s * w * 0.32 + 0.09, 0, 0.4, z - 0.15, z + 0.15); blocker(x - w / 2, x + w / 2, z - 0.2, z + 0.2, 0.47); };
  for (let i = 0; i < 6; i++) bench(-57.3 + i * 4.5, 49.45); bench(-16.3, 49.7);
  const string = (a, b, sag = 0.5, off = 0) => { // 一串旗：繩子加三角旗，顏色照順序輪
    const L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.round(L / 0.62), ry = Math.atan2(a[2] - b[2], b[0] - a[0]), P = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
    for (let i = 0; i < 6; i++) bar('white', P(i / 6), P((i + 1) / 6), 0.012);
    for (let i = 0; i < n; i++) flags.push({ at: P((i + 0.5) / n), ry, color: ['flagWhite', 'flagSky', 'flagGold', 'flagWhite', 'flagSky', 'flagNavy', 'flagGold'][(i + off) % 7] });
  };
  for (const [i, [x, d, z]] of [[14.6, 1, 42.5], [6, 2, 42.2], [-2.4, -1.5, 42.2], [-10.4, 2, 42.4], [-18.4, -1.2, 42.4], [-32.5, 0, 40], [-41.5, 0.3, 39.8], [-50.5, 0.2, 40], [-59.5, 2, 40]].entries()) string([x, 3.3, 49.7], [x + d, 3.5, z], 0.45, i * 2);
  string([-18.4, 3.2, 49.7], [-30, 3, 54], 0.6, 1); string([-30, 3, 54], [-30, 2.9, 63], 0.6, 3); string([-20.6, 3.1, 63.6], [-30, 2.9, 63], 0.55, 2); string([-18.4, 3.2, 49.7], [-20.6, 3.1, 63.6], 0.6, 4);

  // ---- 遊戲場 ----
  const net = (ax, az, bx, bz, h = 1.1, posts = 1.9) => { // 綠框菱形網籬
    const L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / posts)), X = Math.abs(bx - ax) > Math.abs(bz - az);
    for (const q of [0.1, h]) bar('fenceGreen', [ax, q, az], [bx, q, bz], 0.07);
    for (let i = 0; i <= n; i++) { const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n; flat('fenceGreen', x - 0.04, x + 0.04, 0, h + 0.03, z - 0.04, z + 0.04); }
    flat('chain', Math.min(ax, bx) - (X ? 0 : 0.006), Math.max(ax, bx) + (X ? 0 : 0.006), 0.13, h - 0.03, Math.min(az, bz) - (X ? 0.006 : 0), Math.max(az, bz) + (X ? 0.006 : 0));
    blocker(Math.min(ax, bx) - 0.05, Math.max(ax, bx) + 0.05, Math.min(az, bz) - 0.05, Math.max(az, bz) + 0.05, 1.3);
  };
  const board = (x, z, ry, c, w, h, bg, top, lines) => { const s = ry ? -1 : 1; for (const k of [-1, 1]) flat(c, x + k * w / 2 - 0.035, x + k * w / 2 + 0.035, 0, 0.75 + h + 0.1, z - 0.035, z + 0.035); flat(c, x - w / 2, x + w / 2, 0.75, 0.75 + h, z - 0.02, z + 0.02); signs.push({ text: [top, ...lines].join('\n'), x, y: 0.75 + h / 2, z: z + s * 0.028, ry, w: w - 0.08, h: h - 0.06, bg, fg: '#2b5a48', fine: true }); };
  {
    const X0 = -19.5, X1 = 1.5, Z0 = 50.6, Z1 = 62.8;
    paint('playMat', X0, X1, Z0, Z1, 3); net(-20.6, Z0 - 0.1, X1, Z0 - 0.1); net(X1, Z0 - 0.1, X1, Z1); net(X1, Z1, -20.6, Z1);
    // 不鏽鋼垃圾櫃、石頭、告示牌、黑板樹
    box('shutter', -20.9, -20.1, 0, 0.95, 50.9, 51.4); flat('gold', -20.9, -20.1, 0.02, 0.78, 51.4, 51.41); flat('steel', -20.94, -20.06, 0.95, 1, 50.86, 51.44); lumps.push({ color: 'rock', at: [-21, 0.1, 50], size: [0.4, 0.2, 0.25], rot: 1 });
    board(-13, Z0 - 0.3, N, 'chair', 1.15, 1.25, '#f0d779', '遊戲場使用須知 ATTENTION', ['依序排隊　不推擠', '溜滑梯請坐著滑', '盪鞦韆請保持距離', '發現損壞請告訴老師']); board(-17.8, Z1 - 0.3, N, 'mural', 1.05, 0.85, '#e9eccb', '注意安全', ['遊玩時請有大人陪同', '雨天濕滑請勿使用']);
    tree(-21.6, 64.2, 1.05, 31); for (const [x, z] of [[-21.9, 66.6], [-21.2, 69.6], [-22.4, 72.2]]) tree(x, z, 1, 30); bench(-15.5, 51.6, 2.6, 'peachWood');
    // 五道藍色拱架的鞦韆
    for (let i = 0; i < 5; i++) { const x = -14 + i * 2.8, z = 60.6; let p = [x, 0, z - 0.85]; for (let k = 0; k <= 8; k++) { const q = k / 8 * N, n = [x, 1.75 + 0.55 * Math.sin(q), z - 0.85 * Math.cos(q)]; bar('swingBlue', p, n, 0.11); p = n; } bar('swingBlue', p, [x, 0, z + 0.85], 0.11); blocker(x - 0.08, x + 0.08, z - 0.93, z - 0.77, 2.2); blocker(x - 0.08, x + 0.08, z + 0.77, z + 0.93, 2.2); }
    bar('swingBlue', [-14, 2.3, 60.6], [-2.8, 2.3, 60.6], 0.1); for (let i = 0; i < 4; i++) for (const s of [-0.62, 0.62]) { const x = -12.6 + i * 2.8 + s; flat('red', x - 0.21, x + 0.21, 0.48, 0.53, 60.5, 60.7); for (const k of [-0.2, 0.2]) bar('steel', [x + k, 0.52, 60.6], [x + k, 2.28, 60.6], 0.015); }
    // 搖搖樂：紅、紫色旋轉座，綠色與橘色動物
    for (const [x, z, c] of [[-14.6, 54, 'fireRed'], [-10.8, 56.2, 'purple']]) { rod('white', [x, 0, z], [x, 0.4, z], 0.08); rod(c, [x, 0.4, z], [x, 0.72, z], 0.13, 0.34); blocker(x - 0.25, x + 0.25, z - 0.25, z + 0.25, 0.7); }
    for (const [x, z, c] of [[-16.4, 56, 'green'], [-12.8, 58, 'amber']]) { rod('screen', [x, 0, z], [x, 0.42, z], 0.16); flat(c, x - 0.45, x + 0.45, 0.45, 0.75, z - 0.05, z + 0.05); lumps.push({ color: c, at: [x + 0.42, 0.9, z], size: [0.2, 0.22, 0.08], rot: 0 }, { color: c, at: [x - 0.45, 0.8, z], size: [0.13, 0.2, 0.06], rot: 0 }); bar('steel', [x + 0.2, 0.9, z - 0.25], [x + 0.2, 0.9, z + 0.25], 0.03); blocker(x - 0.4, x + 0.4, z - 0.2, z + 0.2, 0.8); }
    // 木板塔樓遊具：兩座塔、藍色與紅色溜滑梯、攀岩板、樓梯、彩色圓筒
    const T = [[-6.4, 53.6], [-3.4, 54.6]], P = 1.25;
    for (const [i, [x, z]] of T.entries()) {
      for (const a of [-0.8, 0.8]) for (const b of [-0.8, 0.8]) flat('maroon', x + a - 0.06, x + a + 0.06, 0, 2.95, z + b - 0.06, z + b + 0.06);
      flat('playWood', x - 0.8, x + 0.8, P - 0.08, P, z - 0.8, z + 0.8); blocker(x - 0.85, x + 0.85, z - 0.85, z + 0.85, 2.9);
      for (let k = 0; k < 9; k++) { const q = -0.7 + k * 0.175; if (i || Math.abs(q) > 0.36) flat(i ? 'peachWood' : 'playWood', x + q - 0.06, x + q + 0.06, i ? 1.9 : P, 2.85 - (k % 2) * 0.06, z + 0.76, z + 0.8); if (i ? k < 9 : Math.abs(q) > 0.36) flat('playWood', x + q - 0.06, x + q + 0.06, i ? P : 1.1, 2.85 - (k % 2) * 0.06, z - 0.8, z - 0.76); flat(i ? 'playWood' : 'peachWood', i ? x + 0.76 : x - 0.8, i ? x + 0.8 : x - 0.76, 2, 2.8, z + q - 0.06, z + q + 0.06); }
      for (const s of [-1, 1]) { flat('maroon', x - 0.8, x + 0.8, 2.7, 2.78, z + s * 0.8 - 0.03, z + s * 0.8 + 0.03); for (let k = 0; k < 6; k++) flat('playWood', x - 0.7 + k * 0.28, x - 0.55 + k * 0.28, 0.1, 1.1, z + s * 0.78 - 0.02, z + s * 0.78 + 0.02); }
    }
    const slide = (c, x, z, dx, dz, h, len) => { // 溜滑梯：由 (x,z) 往 (dx,dz) 方向滑下
      const ry = Math.atan2(-dz, dx), a = Math.atan2(h - 0.25, len), at = (t, off, up) => [x + dx * t - dz * off, up, z + dz * t + dx * off];
      beam(c, at(len / 2, 0, (h + 0.25) / 2), [Math.hypot(len, h - 0.25) + 0.1, 0.06, 0.6], [0, ry, -a]); beam(c, at(len + 0.3, 0, 0.24), [0.75, 0.06, 0.6], [0, ry, 0]);
      for (const s of [-0.3, 0.3]) { beam(c, at(len / 2, s, (h + 0.25) / 2 + 0.1), [Math.hypot(len, h - 0.25) + 0.1, 0.24, 0.06], [0, ry, -a]); beam(c, at(len + 0.3, s, 0.32), [0.75, 0.18, 0.06], [0, ry, 0]); }
      const e = at(len + 0.6, 0, 0); blocker(Math.min(x, e[0]) - 0.32, Math.max(x, e[0]) + 0.32, Math.min(z, e[2]) - 0.32, Math.max(z, e[2]) + 0.32, 1.1);
    };
    slide('slideBlue', -6.4, 52.8, 0, -1, P, 1.35); slide('fireRed', -7.2, 53.6, -1, 0, P, 2.1);
    for (const s of [-0.42, 0.42]) { rod('slideBlue', [-6.4 + s, P, 52.78], [-6.4 + s, 2.5, 52.78], 0.1); } rod('slideBlue', [-6.85, 2.5, 52.78], [-5.95, 2.5, 52.78], 0.13); lumps.push({ color: 'slideBlue', at: [-6.4, 2.66, 52.78], size: [0.42, 0.16, 0.12], rot: 0 });
    flat('fireRed', -7.26, -7.18, P, 2.4, 53.05, 53.25); flat('fireRed', -7.26, -7.18, P, 2.4, 53.95, 54.15); flat('fireRed', -7.26, -7.18, 2.1, 2.55, 53.05, 54.15); rings.push({ color: 'green', at: [-7.28, 1.95, 53.6], R: 0.36, r: 0.06, axis: 'x' });
    rod('lime', [-5.6, 1.75, 53.9], [-4.2, 1.75, 54.4], 0.42); rod('yellow', [-5.6, 0.65, 53.9], [-4.2, 0.65, 54.4], 0.42); blocker(-5.6, -4.2, 53.5, 54.8, 2.2);
    beam('peachWood', [-1.85, 0.62, 54.6], [1.75, 0.08, 1.3], [0, 0, -0.78]); for (let i = 0; i < 12; i++) lumps.push({ color: ['fireRed', 'yellow', 'chair'][i % 3], at: [-2.35 + (i % 4) * 0.33, 1.2 - (i % 4) * 0.33, 54.15 + (i / 4 | 0) * 0.42 + (i % 2) * 0.12], size: [0.07, 0.06, 0.07], rot: 0 }); blocker(-2.6, -1.25, 53.95, 55.25, 1.2);
    for (let i = 0; i < 5; i++) flat('trunk', -3.9, -2.9, 0.18 + i * 0.22, 0.24 + i * 0.22, 56.5 - i * 0.24, 56.75 - i * 0.24); for (const s of [-3.95, -2.85]) { bar('white', [s, 0.9, 56.7], [s, 2.1, 55.45], 0.06); bar('white', [s, 0.2, 56.7], [s, P, 55.45], 0.06); for (let i = 0; i < 4; i++) flat('white', s - 0.025, s + 0.025, 0.2 + i * 0.28, 0.95 + i * 0.3, 56.6 - i * 0.32, 56.65 - i * 0.32); } blocker(-4, -2.8, 55.4, 56.75, 1.2);
    // 遊戲場南側與東側的樹
    for (const [x, z, s] of [[-17.5, 65.3, 1], [-12.6, 66.2, 1.05], [-8, 65.4, 0.95], [-3.4, 66.4, 1], [-16, 70, 1.05], [-9.2, 70.4, 1]]) tree(x, z, s, 29);
    for (const [x, z] of [[4.5, 62], [4.8, 66.5], [9.2, 63.5], [13.5, 67], [4.2, 71.5], [9.6, 71]]) tree(x, z, 0.95, x > 8 ? 25 : 38);
    for (const [x, z] of [[-24.2, 68], [-22.6, 75], [-24, 78.6], [2.5, 76.5], [6, 79], [11, 78]]) tree(x, z, 0.95, 4);
  }

  // ---- 籃球場：藍色護墊、不鏽鋼三角架、透明籃板；墨綠地面、暗紅禁區 ----
  const seg = (cx, cz, r, q0, q1, n, layer = 4, w = 0.06) => { for (let i = 0; i < n; i++) { const q = q0 + (q1 - q0) * (i + 0.5) / n; beam('line', [cx + r * Math.sin(q), 0.02 * layer - 0.02, cz + r * Math.cos(q)], [Math.abs(q1 - q0) * r / n + 0.02, 0.05, w], [0, q, 0]); } };
  const L = (x0, x1, z0, z1, layer = 4) => paint('line', x0, x1, z0, z1, layer);
  paint('courtGreen', -62, -31.5, 50.1, 77.2, 2);
  for (const c of [-54.45, -39.05]) {
    const W = 7.25, za = 51.3, zb = 76; L(c - W, c + W, za - 0.03, za + 0.03); L(c - W, c + W, zb - 0.03, zb + 0.03); for (const s of [-W, W]) L(c + s - 0.03, c + s + 0.03, za, zb);
    L(c - W, c + W, 63.62, 63.68); rod('courtRed', [c, 0, 63.65], [c, 0.052, 63.65], 1.75); seg(c, 63.65, 1.75, 0, N * 2, 28);
    for (const [z, d] of [[za, 1], [zb, -1]]) {
      const Z = (a, b) => d > 0 ? [z + a, z + b] : [z - b, z - a], f = d > 0 ? 0 : N;
      paint('courtRed', c - 2.45, c + 2.45, ...Z(0, 5.8), 3); for (const s of [-2.45, 2.45]) L(c + s - 0.03, c + s + 0.03, ...Z(0, 5.8)); L(c - 2.45, c + 2.45, ...Z(5.77, 5.83));
      seg(c, z + d * 5.8, 1.75, f - E, f + E, 14); seg(c, z + d * 1.55, 1.25, f - E, f + E, 12); for (const s of [-1.25, 1.25]) L(c + s - 0.03, c + s + 0.03, ...Z(1.2, 1.55));
      seg(c, z + d * 1.55, 6.65, f - 1.37, f + 1.37, 28); for (const s of [-1, 1]) { L(c + s * 6.52 - 0.03, c + s * 6.52 + 0.03, ...Z(0, 2.88)); for (const m of [1.75, 2.6, 3.45, 4.3]) paint('line', Math.min(c + s * 2.45, c + s * 2.62), Math.max(c + s * 2.45, c + s * 2.62), ...Z(m, m + (m < 2 ? 0.4 : 0.06)), 4); }
      const p = z - d * 0.75, X = (cc, dx, y0, a, y1, b, w) => bar(cc, [c + dx, y0, p + d * a], [c + dx, y1, p + d * b], w); // 籃球架
      rod('shutter', [c, 0, p], [c, 3.75, p], 0.13); rod('padBlue', [c, 0, p], [c, 1.95, p], 0.2); for (const h of [2.55, 3.1, 3.7]) rod('steel', [c, h, p], [c, h + 0.07, p], 0.15); blocker(c - 0.2, c + 0.2, p - 0.2, p + 0.2, 3.7);
      for (const dx of [-0.24, 0.24]) { X('shutter', dx, 3.65, 0, 3.65, 1.75, 0.07); X('shutter', dx, 3.1, 0, 3.05, 1.75, 0.07); X('shutter', dx, 2.6, 0.05, 3.08, 0.95, 0.06); X('shutter', dx, 3.6, 0.35, 3.1, 0.95, 0.05); X('shutter', dx, 3.1, 0.95, 3.62, 1.6, 0.05); }
      const bz = p + d * 1.8; flat('glass', c - 0.9, c + 0.9, 2.9, 3.95, bz - 0.012, bz + 0.012); for (const h of [2.88, 3.93]) flat('screen', c - 0.92, c + 0.92, h, h + 0.05, bz - 0.025, bz + 0.025); for (const s of [-0.92, 0.87]) flat('screen', c + s, c + s + 0.05, 2.88, 3.98, bz - 0.025, bz + 0.025);
      for (const h of [3.1, 3.52]) flat('fireRed', c - 0.3, c + 0.3, h, h + 0.05, bz - 0.02, bz + 0.02); for (const s of [-0.3, 0.25]) flat('fireRed', c + s, c + s + 0.05, 3.1, 3.57, bz - 0.02, bz + 0.02);
      const rz = bz + d * 0.38; rings.push({ color: 'orange', at: [c, 3.05, rz], R: 0.23, r: 0.016, axis: 'y' }); flat('orange', c - 0.05, c + 0.05, 3.02, 3.08, Math.min(bz, rz - d * 0.23), Math.max(bz, rz - d * 0.23)); for (let i = 0; i < 10; i++) { const q = i * N / 5; bar('white', [c + 0.23 * Math.sin(q), 3.04, rz + 0.23 * Math.cos(q)], [c + 0.13 * Math.sin(q + 0.5), 2.62, rz + 0.13 * Math.cos(q + 0.5)], 0.012); }
    }
  }
  const cone = (x, z) => { rod('coneOrange', [x, 0.04, z], [x, 0.7, z], 0.17, 0.03); rod('white', [x, 0.38, z], [x, 0.5, z], 0.1, 0.075); flat('screen', x - 0.2, x + 0.2, 0, 0.05, z - 0.2, z + 0.2); }; cone(-39.6, 50.5); cone(-29.9, 79.4); cone(9.6, 80.6);
  // 籃球場東側的木色圍欄與台灣欒樹
  for (const h of [0.2, 0.42, 0.64, 0.86, 1.08]) flat(h > 1 ? 'playWood' : 'maroon', -30.94, -30.86, h - 0.04, h + (h > 1 ? 0.04 : 0.02), 50.9, 62.4); for (let z = 50.9; z <= 62.5; z += 1.92) flat('playWood', -30.97, -30.83, 0, 1.2, z - 0.06, z + 0.06); blocker(-30.97, -30.83, 50.9, 62.5, 1.3);
  for (const z of [53.8, 58.2, 62.8, 69.5, 75.4]) tree(-31.1 + (z > 63 ? 0.3 : 0.55), z, 1, 4);
  for (const [x, z, s] of [[-65.8, 53, 0.8], [-66.4, 58.6, 0.7], [-65.6, 63.4, 0.9], [-66.2, 69.2, 1], [-60, 79.3, 1], [-53, 79.4, 1.05], [-46, 79.2, 1], [-39, 79.4, 1.05]]) tree(x, z, s, z > 78 ? 22 + ((x | 0) % 2 ? 1 : 0) : 0);

  // ---- 操場：暗紅跑道旁的排水溝；彩色球場的線與壘包 ----
  for (const [a, b, g0] of [[87.55, 88.7, 88.05], [119.35, 120.5, 119.75]]) { paint('gutter', -45.6, -2.4, a, b, 4.5); for (let x = -43; x < -3; x += 4.6) { paint('screen', x, x + 0.9, g0 - 0.2, g0 + 0.25, 5); for (let i = 0; i < 9; i++) paint('steel', x + 0.06 + i * 0.095, x + 0.09 + i * 0.095, g0 - 0.18, g0 + 0.23, 5.5); } }
  const frame = (x0, x1, z0, z1) => { L(x0, x1, z0 - 0.04, z0 + 0.04, 7); L(x0, x1, z1 - 0.04, z1 + 0.04, 7); for (const x of [x0, x1]) L(x - 0.04, x + 0.04, z0, z1, 7); };
  paint('fieldGreen', -47.5, 0, 88.7, 119.35, 4);
  for (const [x, a, b] of [[-35.2, 'fieldPeach', 'fieldBlue'], [-11.7, 'fieldBlue', 'fieldPeach']]) { // 兩端的ㄇ字形色塊只到罰球區，中段兩側是綠色；兩個球場顏色相反
    for (const [c, z0, z1] of [[a, 91, 99.2], [b, 109, 117.4]]) { paint(c, x - 8.1, x + 8.1, z0, z1, 5); if (c === 'fieldBlue') frame(x - 8.1, x + 8.1, z0, z1); }
    paint(b, x - 4.9, x + 4.9, 94.2, 104, 6); paint(a, x - 4.9, x + 4.9, 104, 114, 6);
    frame(x - 4.9, x + 4.9, 94.2, 114); L(x - 4.9, x + 4.9, 103.96, 104.04, 7); seg(x, 104, 1.1, 0, N * 2, 24, 7.2);
    for (const [q, z] of [[x - 8.1, 91], [x + 8.1, 91]]) paint('line', q - 0.25, q + 0.25, z - 0.25, z + 0.25, 7.6);
  }
  for (const [x, solid, open] of [[-26, 107.8, 100.6], [-2.6, 101.2, 108.4]]) { rod('white', [x, 0, solid], [x, 0.105, solid], 1.05); seg(x, solid, 1.05, 0, N * 2, 24, 6.2); seg(x, open, 1.05, 0, N * 2, 24, 6.2); }
  for (let i = 0; i < 5; i++) for (const [x, c] of [[-30 + i * 1.2, 'amber'], [-6 + i * 1.6, 'white']]) paint(c, x, x + 0.07, 82.8 + (i % 2) * 0.97, 83.5 + (i % 2) * 0.97, 4.5);

  { // 西彎道上的起跑線與搶道虛線（依網路上的操場照片；位置是估計）。q 從正北往西數
    const at = (r, q) => [-48 - r * Math.sin(q), 104 - r * Math.cos(q)], R0 = 16.5, W = 5.9 / 6;
    const mark = (c, p, q, w, y) => beam(c, [(p[0] + q[0]) / 2, y, (p[1] + q[1]) / 2], [Math.hypot(q[0] - p[0], q[1] - p[1]), 0.01, w], [0, -Math.atan2(q[1] - p[1], q[0] - p[0]), 0]);
    for (let i = 0; i < 6; i++) for (const [q0, step] of [[0.3, 0.17], [1.75, 0.09]]) { const q = q0 + i * step; mark('line', at(R0 + i * W + 0.05, q), at(R0 + (i + 1) * W - 0.05, q), 0.06, 0.086); }
    for (const [c, q0, span] of [['line', 0.12, 0.75], ['line', 0.2, 0.75], ['amber', 0.02, 0.8]]) for (let i = 0; i < 34; i++) { const t = i / 34, u = t + 0.014, r = v => R0 + 0.1 + 5.7 * v ** 1.6; mark(c, at(r(t), q0 + span * t), at(r(u), q0 + span * u), 0.06, c === 'line' ? 0.08 : 0.074); }
  }

  // ---- 籃球場東南角的旗桿台：黃磚台座、混凝土壓頂與兩端台階，中間一根高旗桿，兩旁剩短樁 ----
  {
    const X = -36, Z = 78.7;
    box('orangeBrick', X - 1.9, X + 1.9, 0, 0.72, Z - 0.9, Z + 0.9); box('concrete', X - 2, X + 2, 0.72, 0.86, Z - 1, Z + 1);
    for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const a = X + d * (1.9 + i * 0.3), b = a + d * 0.3; box('concrete', Math.min(a, b), Math.max(a, b), 0, [0.86, 0.57, 0.28][i], Z - 0.8, Z + 0.8); }
    rod('steel', [X, 0.86, Z], [X, 13.4, Z], 0.09, 0.05); lumps.push({ color: 'steel', at: [X, 13.46, Z], size: [0.1, 0.1, 0.1], rot: 0 });
    for (const dx of [-0.8, 0.8]) rod('steel', [X + dx, 0.86, Z], [X + dx, 1.35, Z], 0.1);
    blocker(X - 0.15, X + 0.15, Z - 0.15, Z + 0.15, 13);
  }

  // ---- 司令台 ----
  {
    const X0 = -17.3, X1 = -7.7, C = -12.5, B = 73, F = 81.1, G = 1;
    paint('diamond', -22.5, -2.5, 78, 81.6, 2);
    box('stageFloor', -19.6, -5.4, 0, G, B, 78.3); box('orangeBrick', X0 + 0.35, X1 - 0.35, 0, G - 0.12, 78.3, F); box('orangeBrick', X0, X1, 0, G - 0.12, 78.3, F - 0.35); for (const x of [X0 + 0.35, X1 - 0.35]) rod('orangeBrick', [x, 0, F - 0.35], [x, G - 0.12, F - 0.35], 0.35);
    box('granite', X0 - 0.03, X1 + 0.03, G - 0.12, G, 78.3, F - 0.35); box('granite', X0 + 0.35, X1 - 0.35, G - 0.12, G, F - 0.35, F + 0.03); for (const x of [X0 + 0.35, X1 - 0.35]) rod('granite', [x, G - 0.12, F - 0.35], [x, G, F - 0.35], 0.38);
    for (const s of [-1, 1]) {
      const X = (a, b) => s < 0 ? [C - b, C - a] : [C + a, C + b];
      box('orangeBrick', ...X(4.75, 7.1), G, 3.3, 76.6, 77.1); box('granite', ...X(4.75, 7.12), 3.3, 3.75, 76.55, 77.15); box('orangeBrick', ...X(6.8, 7.1), G, 3.3, B, 76.6); box('granite', ...X(6.78, 7.12), 3.3, 3.75, B, 76.6); // 兩翼紅磚牆
      box('orangeBrick', ...X(4.05, 4.8), G, 3.4, 77.1, 77.85); box('granite', ...X(4.03, 4.82), 3.4, 5, 77.08, 77.87); // 前柱
      box('white', ...X(4.55, 4.75), G + 1.1, 5, B + 0.3, 77.1); box('granite', ...X(4.52, 4.76), G, G + 1.1, B + 0.3, 77.1); flat('cream', ...X(4.5, 4.52), G, G + 2.05, 74.5, 75.35); flat('steel', ...X(4.48, 4.5), G + 0.95, G + 1.02, 74.58, 74.66);
      for (let i = 0; i < 4; i++) box('granite', ...X(4.9, 6.2), 0, G - 0.2 * (i + 1), 78.3 + i * 0.36, 78.66 + i * 0.36); // 台階與外側斜坡
      beam('granite', [C + s * 6.65, 0.42, 79.7], [0.9, 0.16, 3], [0.34, 0, 0]); blocker(...X(6.2, 7.1), 78.3, 80.9, 1.1);
      const D = 6; for (let i = 0; i < D; i++) { const q0 = i / D * E, q1 = (i + 1) / D * E, A = q => [C + s * (4.75 + 0.55 * (1 - Math.cos(q))), 4.55 + 0.75 * Math.sin(q), 77.5]; const a = A(q0), b = A(q1); beam('white', [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 77.3], [0.06, Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.04, 7.4], [0, 0, -s * Math.atan2(Math.abs(b[0] - a[0]), b[1] - a[1])]); } // 柱頂外張的弧面
      box('granite', ...X(4.85, 5.35), 5.25, 6.5, B, F + 0.1); flat('granite', ...X(4.75, 4.86), 4.95, 5.4, B, F + 0.1);
      for (let r = 0; r < 14; r++) for (let k = 0; k < 2; k++) flat('screen', ...X(3.62 + k * 0.4, 3.9 + k * 0.4), G + 0.1 + r * 0.24, G + 0.26 + r * 0.24, B + 0.3, B + 0.305); flat('concrete', ...X(3.52, 4.42), G, G + 3.5, B + 0.29, B + 0.3); // 花格磚
      rod('steel', [C + s * 4.9, 6.5, F - 0.6], [C + s * 4.9, 7.4, F - 0.4], 0.035); beam('screen', [C + s * 5.05, 7.42, F - 0.1], [0.32, 0.06, 0.7], [0.2, 0, 0]); rod('steel', [C + s * 4.4, 6.75, F - 0.5], [C + s * 4.4, 6.72, F], 0.07, 0.24); // 路燈與喇叭
    }
    box('granite', X0, X1, G, 5.3, B, B + 0.3); for (const h of [0.75, 1.6, 2.45, 3.3]) flat('screen', C - 3.5, C + 3.5, G + h, G + h + 0.025, B + 0.3, B + 0.304);
    flat('white', -17.05, -7.95, 4.5, 5.25, B + 0.3, B + 0.7); flat('white', -17.05, -7.95, 4.75, 5.3, 77.1, 77.6); flat('stageTeal', -17.2, -7.8, 5.3, 5.4, B, F); for (const z of [B + 0.8, 77.7, F - 0.35]) flat('stageTeal', -17, -8, 5.22, 5.3, z, z + 0.12); for (const x of [-15, -10]) flat('white', x, x + 1.2, 5.24, 5.3, 79.6, 79.72);
    box('granite', X0 - 0.4, X1 + 0.4, 5.4, 6.5, B, F + 0.1); flat('white', -17.45, -7.55, 5.42, 6.62, F + 0.1, F + 0.16); signs.push({ mural: 'stageBanner', x: C, y: 6.02, z: F + 0.175, ry: 0, w: 9.75, h: 1.1 });
    signs.push({ text: '司令台', vertical: true, x: -18.9, y: 2.3, z: 77.12, ry: 0, w: 0.34, h: 0.8, bg: '#4c2c24', fg: '#e8d8b0', fine: true });
    for (const [x, z] of [[-1.2, 78.5], [1, 75]]) { rod('trunk', [x, 0, z], [x, 0.6, z], 0.07); lumps.push({ color: 'garden', at: [x, 1.45, z], size: [0.95, 1.15, 0.95], rot: x }); blocker(x - 0.8, x + 0.8, z - 0.8, z + 0.8, 2); }
  }

  // ---- 幼兒園遊戲區：碎石地、白色圍欄、輪胎牆、小屋塔與藍色螺旋溜滑梯 ----
  {
    const { x0, x1, z0, z1 } = KIDS, f = 0.14;
    box('gravel', x0, x1, 0, f, z0, z1); for (const [a, b, c, d] of [[x0, x1, z0, z0 + 0.14], [x1 - 0.14, x1, z0, z1], [x0, x1, z1 - 0.14, z1]]) box('white', a, b, 0, f + 0.06, c, d);
    net(x0, z0 - 0.1, x1 + 0.1, z0 - 0.1, 1.2); net(x1 + 0.1, z0 - 0.1, x1 + 0.1, 49.5, 1.2); net(x1 + 0.1, 60.5, x1 + 0.1, z1 + 0.1, 1.2); net(x1 + 0.1, z1 + 0.1, x0, z1 + 0.1, 1.2);
    paint('worn', x1 + 0.1, x1 + 1.1, 49, 61, 2); for (const h of [0.12, 1.12]) flat('white', x1 + 0.07, x1 + 0.13, h, h + 0.05, 49.5, 60.5); for (let z = 49.5; z <= 60.51; z += 0.157) flat('white', x1 + 0.085, x1 + 0.115, 0.1, 1.14, z - 0.015, z + 0.015); for (let z = 49.5; z <= 60.6; z += 2.2) flat('white', x1 + 0.05, x1 + 0.15, 0, 1.24, z - 0.05, z + 0.05); blocker(x1 + 0.04, x1 + 0.16, 49.5, 60.5, 1.35);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 36; i++) rings.push({ color: ['tyreGreen', 'tyreCream', 'tyreBrown'][(i + r) % 3], at: [x0 + 0.14, 0.42 + r * 0.46, z0 + 0.55 + i * 0.63 + r * 0.31], R: 0.22, r: 0.075, axis: 'x' }); blocker(x0 - 0.1, x0 + 0.25, z0, z1, 1.2);
    // 小屋塔（z 46.5）、繩橋、低台與樓梯、直溜滑梯（往南）、螺旋溜滑梯（往北）
    const tx = -72.7, tz = 46.6, P = 1.55; for (const a of [-0.65, 0.65]) for (const b of [-0.65, 0.65]) flat('maroon', tx + a - 0.07, tx + a + 0.07, 0, 3.3, tz + b - 0.07, tz + b + 0.07); flat('playWood', tx - 0.7, tx + 0.7, P - 0.08, P, tz - 0.7, tz + 0.7); box('peachWood', tx - 0.6, tx + 0.6, 0, 1.3, tz - 0.6, tz + 0.6); blocker(tx - 0.75, tx + 0.75, tz - 0.75, tz + 0.75, 3.2);
    for (const s of [-1, 1]) { for (let k = 0; k < 7; k++) flat('peachWood', tx + s * 0.66 - 0.02, tx + s * 0.66 + 0.02, P + 0.05, P + 0.95, tz - 0.58 + k * 0.17, tz - 0.46 + k * 0.17); beam('roofBrown', [tx + s * 0.48, 3.62, tz], [1.25, 0.08, 1.85], [0, 0, -s * 0.85]); }
    for (const s of [-1, 1]) polys.push({ color: 'roofBrown', points: [[tx - 0.75, tz + s * 0.8], [tx + 0.75, tz + s * 0.8], [tx + 0.75, tz + s * 0.84], [tx - 0.75, tz + s * 0.84]], y0: 3.2, y1: 3.3 }); flat('roofBrown', tx - 0.45, tx + 0.45, 3.3, 3.75, tz - 0.8, tz + 0.8); rod('lime', [tx + 0.44, 3.62, tz], [tx + 0.5, 3.62, tz], 0.2); for (const q of [0, E]) beam('roofBrown', [tx + 0.51, 3.62, tz], [0.02, 0.36, 0.04], [q, 0, 0]);
    const lz = 50.4; for (const a of [-0.6, 0.6]) for (const b of [-0.6, 0.6]) flat('maroon', tx + a - 0.06, tx + a + 0.06, 0, 2.3, lz + b - 0.06, lz + b + 0.06); flat('playWood', tx - 0.65, tx + 0.65, 1.12, 1.2, lz - 0.65, lz + 0.65); flat('peachWood', tx - 0.62, tx - 0.56, 1.2, 2.3, lz - 0.55, lz + 0.55); blocker(tx - 0.7, tx + 0.7, lz - 0.7, lz + 0.7, 2.2);
    for (let i = 0; i < 9; i++) { const t = (i + 0.5) / 9; flat('trunk', tx - 0.4, tx + 0.4, 1.5 - 0.35 * t - 0.12 * Math.sin(t * N), 1.55 - 0.35 * t - 0.12 * Math.sin(t * N), 47.35 + t * 2.3, 47.55 + t * 2.3); for (const s of [-0.45, 0.45]) { bar('white', [tx + s, 1.5 - 0.35 * t, 47.3 + t * 2.4], [tx + s, 2.45 - 0.4 * t, 47.55 + t * 2.4], 0.025); bar('white', [tx + s, 1.5 - 0.35 * t, 47.55 + t * 2.4], [tx + s, 2.45 - 0.4 * t, 47.3 + t * 2.4], 0.025); } } for (const s of [-0.45, 0.45]) bar('white', [tx + s, 2.5, 47.3], [tx + s, 2.05, 49.8], 0.05); blocker(tx - 0.5, tx + 0.5, 47.3, 49.8, 2);
    for (let i = 0; i < 5; i++) flat('playWood', -72 + i * 0.27, -71.65 + i * 0.27, f + 0.85 - i * 0.2, f + 0.92 - i * 0.2, lz - 0.5, lz + 0.5); for (const s of [-0.55, 0.55]) { bar('white', [-72, 2, lz + s], [-70.55, 1, lz + s], 0.06); bar('white', [-72, 1.1, lz + s], [-70.55, 0.2, lz + s], 0.06); for (let i = 0; i < 7; i++) flat('white', -72 + i * 0.22, -71.97 + i * 0.22, 1.05 - i * 0.14, 1.95 - i * 0.14, lz + s - 0.015, lz + s + 0.015); } blocker(-72.05, -70.5, lz - 0.6, lz + 0.6, 1.2);
    beam('slideBlue', [tx, 0.75, lz + 1.75], [0.62, 0.06, 2.45], [0.45, 0, 0]); for (const s of [-0.32, 0.32]) beam('slideBlue', [tx + s, 0.88, lz + 1.75], [0.06, 0.28, 2.45], [0.45, 0, 0]); blocker(tx - 0.36, tx + 0.36, lz + 0.6, lz + 3, 1);
    flat('slideBlue', tx - 0.62, tx + 0.62, P, P + 1.15, tz - 0.78, tz - 0.68); flat('window', tx - 0.4, tx + 0.4, P + 0.35, P + 0.85, tz - 0.785, tz - 0.78); for (let k = 0; k < 4; k++) flat('slideBlue', tx - 0.42 + k * 0.24, tx - 0.32 + k * 0.24, P + 0.3, P + 0.9, tz - 0.79, tz - 0.785);
    const sx = tx + 0.15, sz = 44.75; rod('slideBlue', [sx, 0, sz], [sx, 2.9, sz], 0.1); lumps.push({ color: 'slideBlue', at: [sx, 2.75, sz + 0.55], size: [0.45, 0.3, 0.6], rot: 0 }); // 螺旋：一圈下來
    for (let i = 0; i < 20; i++) { const q = i / 20 * N * 1.85, h = P - 0.05 - i / 20 * 1.25, r = 0.62; beam('slideBlue', [sx + r * Math.sin(q), h, sz + r * Math.cos(q)], [0.3, 0.05, 0.62], [0, q, 0]); beam('slideBlue', [sx + 0.95 * Math.sin(q), h + 0.16, sz + 0.95 * Math.cos(q)], [0.36, 0.34, 0.05], [0, q, 0]); } blocker(sx - 0.95, sx + 0.95, sz - 0.95, sz + 1.1, 2.6);
    for (const [i, c] of ['yellow', 'chair', 'peachWood', 'yellow', 'green'].entries()) { const z = 54.4 + i * 1.75; box(c, -71.3 - (i % 2) * 0.35, -71.1 - (i % 2) * 0.35, 0, f + 0.24, z, z + 1.5); } // 平衡木
    for (let i = 0; i < 10; i++) { const q = -0.2 + (i + 0.5) / 10 * 3.5, r = 1.15; beam('peachWood', [-72.4, 0.1 + r * Math.sin(q), 63.4 + r * Math.cos(q)], [1.9, 0.08, r * 0.37], [q + E, 0, 0]); for (let k = 0; k < 4; k++) lumps.push({ color: k % 2 ? 'white' : 'fireRed', at: [-73.1 + k * 0.45 + (i % 2) * 0.12, 0.1 + (r + 0.05) * Math.sin(q), 63.4 + (r + 0.05) * Math.cos(q)], size: [0.06, 0.05, 0.06], rot: 0 }); } blocker(-73.4, -71.4, 62.2, 64.6, 1.2); // 拱形攀岩
    const post = (z, t, lines) => { for (const s of [-0.42, 0.42]) flat('steel', x1 + 0.3, x1 + 0.36, 0, 1.95, z + s - 0.03, z + s + 0.03); signs.push({ text: [t, ...lines].join('\n'), x: x1 + 0.375, y: 1.35, z, ry: E, w: 0.84, h: 1.15, bg: '#f3ecd4', fg: '#3a5f7a', fine: true }); flat('white', x1 + 0.32, x1 + 0.36, 0.76, 1.94, z - 0.42, z + 0.42); }; post(47, '碎石鋪面 安全告示牌', ['請勿丟擲石頭', '請勿奔跑推擠', '玩完記得洗手']); post(61.6, '注意 ATTENTION', ['幼兒專用遊戲場', '請由老師陪同']);
  }

  // ---- 西側校外的四棟樓 ----
  const wins = (x, z0, z1, ys, n, w, h, c = 'window') => { for (const y of ys) for (let i = 0; i < n; i++) { const z = z0 + (z1 - z0) * (i + 0.5) / n; flat(c, x, x + 0.06, y, y + h, z - w / 2, z + w / 2); flat('white', x, x + 0.1, y - 0.12, y, z - w / 2 - 0.1, z + w / 2 + 0.1); flat('white', x + 0.06, x + 0.08, y, y + h, z - 0.03, z + 0.03); } };
  const tank = (x, y, z) => { rod('shutter', [x, y, z], [x, y + 1.5, z], 0.55); rod('steel', [x, y + 1.5, z], [x, y + 1.75, z], 0.55, 0.15); };
  flat('bldGreen', -98, -84, 0, 11.4, 37, 45); flat('bldGreen', -97, -85, 0, 8.4, 28, 37); flat('bldGreen', -96, -88, 11.4, 12.6, 38, 44.5); wins(-84, 37.4, 44.6, [2.6, 5.8], 2, 1.9, 1.6); wins(-84, 37.4, 44.6, [9], 2, 1, 1.3); wins(-85, 28.4, 36.6, [2.6, 5.6], 4, 0.9, 1.3); for (const z of [38.6, 40, 42, 43.6]) tank(-90, 12.6, z);
  flat('bldGrey', -98, -84.6, 0, 13.4, 46.4, 60.6); flat('white', -84.6, -83.9, 0, 13.6, 50, 57); for (const y of [2.4, 5.8, 9.2]) { flat('window', -83.9, -83.86, y, y + 1.7, 50.6, 56.4); for (let i = 0; i < 6; i++) flat('dark', -83.86, -83.84, y, y + 1.7, 51 + i * 0.9, 51.04 + i * 0.9); flat('window', -84.6, -84.55, y, y + 1.6, 47, 49.4); flat('white', -84.6, -84.2, y - 0.6, y + 0.35, 46.8, 49.6); } wins(-84.6, 57.2, 60.4, [2.6, 5.9, 9.2], 2, 0.7, 1.3); flat('bldGrey', -96, -88, 13.4, 15.4, 50, 56); 
  flat('bldTan', -98, -84, 0, 12, 61.4, 70); flat('bldTan', -96, -86, 12, 14.4, 62, 69); wins(-84, 61.8, 69.6, [2.4, 5.6, 8.8], 2, 1.9, 1.7); for (const y of [1.9, 5.1, 8.3]) for (const z of [63.7, 67.6]) flat('cream', -84, -83.5, y - 0.3, y + 0.15, z - 1.3, z + 1.3);
  flat('bldCream', -98, -82.6, 0, 16, 71, 80); flat('steel', -90, -82.55, 13.2, 15.8, 71.6, 79.4); wins(-82.6, 71.4, 79.6, [3, 6.4, 9.8], 2, 0.6, 1); tank(-91, 16, 73); tank(-91, 16, 75);
}
const BACKZ = ({ BACK }) => BACK.outer;
