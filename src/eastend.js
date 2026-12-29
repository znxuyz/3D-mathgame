// 前棟東端：白磁磚山牆、七級抿石子台階、無障礙坡道，以及樹下通到 AI 中心的車道。依現場照片重建。
// 衛星圖上這一帶的柏油路大半被樹冠遮住，路線由樹冠縫隙露出的路面、停著的車與照片推得。
import { vehicles } from './car.js';

const X = 62, S0 = 3.95, S1 = 6.5, RUN = 63.7, FOOT = 65.7;  // 山牆、台階的南北範圍、平台邊緣與最下一級
const OUT = 63.6, TURN = -4.9, BACKZ = -6.3, END = 67.4, MID = 0.24; // 坡道：先沿牆往北，再轉向東

export function buildEastEnd({ FLOOR0, FLOOR_H, RAIL, box, beam, bar, rod, rods, boxes, polys, signs, lumps, trees, paint, blocker }) {
  const flat = (c, ...v) => box(c, ...v, false), top = FLOOR0 + 3 * FLOOR_H, E = Math.PI / 2;
  const hit = (x0, x1, z0, z1, y1) => boxes.push({ color: null, solid: true, x0, x1, y0: 0, y1, z0, z1 });
  const prism = (color, x0, x1, z0, z1, hs, y0 = 0) => polys.push({ color, points: [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y0, y1: hs }); // hs：西北、東北、東南、西南四角的高度

  // ---- 山牆：白磁磚、三排高窗、校徽與校名 ----
  const skin = (z0, z1, y0, y1) => flat('gridTile', X - 0.05, X + 0.06, y0, y1, z0, z1);
  skin(-6.5, 3.62, 0, top + 0.9); for (const L of [1, 2, 3]) { const y = FLOOR0 + L * FLOOR_H; skin(3.62, 6.57, y - 0.45, y + (L > 2 ? 0.9 : RAIL)); flat('gridTile', X - 0.02, X + 0.05, y - 0.45, y + 0.9, -7.55, -6.5); }
  box('gridTile', X - 0.14, X - 0.05, top, top + 0.9, -6.5, 6.36); flat('capDark', X - 0.18, X + 0.12, top + 0.9, top + 0.98, -7.6, 6.6);
  for (const L of [1, 2]) flat('capDark', X + 0.09, X + 0.12, FLOOR0 + L * FLOOR_H + RAIL, FLOOR0 + L * FLOOR_H + RAIL + 0.06, 3.62, 6.56); flat('capDark', X + 0.02, X + 0.09, top - 0.51, top - 0.45, 3.62, 6.5);
  for (const L of [0, 1, 2]) {
    const y = FLOOR0 + L * FLOOR_H + 1.95;
    for (let i = 0, b = 3.05; i < 7; i++) { // 六扇對拉窗，中間夾一扇單片，有幾扇開著
      const a = b - (i === 3 ? 0.5 : 1.02); flat('white', X + 0.06, X + 0.1, y, y + 0.92, a, b); b = a - 0.09;
      for (const k of i === 3 ? [0] : [0, 1]) { const z = a + 0.05 + k * 0.48; flat((i * 2 + k + L * 3) % 7 === 3 ? 'screen' : 'window', X + 0.1, X + 0.108, y + 0.06, y + 0.86, z, z + (i === 3 ? 0.4 : 0.44)); }
    }
    flat('concrete', X + 0.06, X + 0.13, y - 0.05, y, -4.12, 3.1); if (L !== 1) flat('capDark', X + 0.06, X + 0.13, y + 0.92, y + 0.97, -4.12, 3.1);
    box('white', X - 0.4, X + 0.05, FLOOR0 + L * FLOOR_H, FLOOR0 + L * FLOOR_H + 3.15, 3.5, S0); // 走廊口北側漆白的柱面
    if (L) flat('ageStone', X + 0.06, X + 0.075, FLOOR0 + L * FLOOR_H - 0.05, FLOOR0 + L * FLOOR_H, -6.5, -4.85);
  }
  for (const [a, b] of [[3.12, 3.62], [-4.75, -4.2]]) { flat('gridTile', X + 0.06, X + 0.13, 0, top + 0.9, a, b); for (const z of [a - 0.02, b]) flat('capDark', X + 0.06, X + 0.09, 0.9, top + 0.3, z, z + 0.02); } // 兩道凸出的磁磚壁柱
  for (const y of [7.35, 10.6]) flat('capDark', X + 0.06, X + 0.12, y, y + 0.06, -6.5, -4.77); for (const [a, b] of [[-7.6, -4.75], [-4.2, 3.12], [3.62, 6.6]]) flat('capDark', X + 0.12, X + 0.15, top + 0.72, top + 0.98, a, b);
  signs.push({ emblem: 'tree', x: X + 0.075, y: top - 0.22, z: 1.6, ry: E, w: 1.05, h: 0.8 });
  [...'和仁國小'].forEach((text, i) => signs.push({ text, x: X + 0.08, y: top - 0.24, z: 0.5 - i * 0.95, ry: E, w: 0.8, h: 0.8, fg: '#d8a62e' }));
  signs.push({ access: true, x: X + 0.07, y: FLOOR0 + 1.5, z: 2.75, ry: E, w: 0.3, h: 0.3, bg: '#1d2f5a', fine: true });
  // 一樓窗上的管線與支架
  for (const [o, h, r] of [[0.16, 3.05, 0.035], [0.27, 3.07, 0.028], [0.36, 3.05, 0.02]]) rod('steel', [X + o, FLOOR0 + h, 6.5], [X + o, FLOOR0 + h, -6.6], r);
  for (let i = 0; i <= 10; i++) { const z = 6.3 - i * 1.28; bar('steel', [X + 0.05, FLOOR0 + 3, z], [X + 0.45, FLOOR0 + 3, z], 0.035); bar('steel', [X + 0.05, FLOOR0 + 3.25, z], [X + 0.4, FLOOR0 + 3.02, z], 0.025); }
  rod('dark', [X + 0.14, FLOOR0 + 3, 3.37], [X + 0.14, top - 0.6, 3.37], 0.014); rod('steel', [X + 0.15, 1.9, 3.2], [X + 0.15, FLOOR0 + 6.9, 3.2], 0.022);
  beam('lamp', [X + 0.4, FLOOR0 + 3.2, 5.4], [0.16, 0.07, 1.2], [0, 0, 0]);

  // ---- 台階與兩側斜牆 ----
  box('stepDark', X, RUN, 0, FLOOR0, S0, S1);
  for (let i = 1; i < 7; i++) { const h = FLOOR0 * (1 - i / 7), a = RUN + (i - 1) * 0.333; box('stepDark', a, a + 0.333, 0, h, S0, S1); flat('dark', a + 0.325, a + 0.336, h - 0.035, h - 0.02, S0, S1); }
  const lines = (axis, p, s, from, to, hAt) => { // 牆腳兩排刻縫，交會處是菱形。axis：牆面延伸的方向；p：牆面座標；s：牆面朝外的正負號
    const put = (c, a0, a1, y0, y1, t) => { const [q0, q1] = s > 0 ? [p, p + t] : [p - t, p]; axis === 'x' ? flat(c, a0, a1, y0, y1, q0, q1) : flat(c, q0, q1, y0, y1, a0, a1); };
    const n = Math.max(1, Math.round((to - from) / 1.0)), w = (to - from) / n;
    for (let i = 0; i < n; i++) { const a = from + i * w, h = Math.min(hAt(a), hAt(a + w)); put('washed', a, a + w, 0.02, Math.min(0.75, h - 0.12), 0.006); if (h > 0.9) put('benchGrey', a, a + w, 0.75, 0.757, 0.009); put('benchGrey', a, a + w, 0.36, 0.367, 0.009); }
    for (let i = 1; i < n; i++) { const a = from + i * w, h = hAt(a); put('benchGrey', a - 0.004, a + 0.004, 0.02, h - 0.03, 0.009); for (const y of [0.363, 0.753]) if (y < h - 0.15) { const m = p + s * 0.008; beam('pebble', axis === 'x' ? [a, y, m] : [m, y, a], axis === 'x' ? [0.13, 0.13, 0.04] : [0.04, 0.13, 0.13], axis === 'x' ? [0, 0, E / 2] : [E / 2, 0, 0]); } }
  };
  const HI = FLOOR0 + 0.98, LO = 0.95, slope = x => x < RUN ? HI : HI + (LO - HI) * (x - RUN) / (FOOT + 0.15 - RUN);
  for (const [z, from] of [[S1, X], [S0 - 0.2, OUT]]) {
    prism('ageStone', from, RUN, z, z + 0.2, HI); prism('ageStone', RUN, FOOT + 0.15, z, z + 0.2, [HI, LO, LO, HI]);
    hit(from, RUN, z, z + 0.2, HI); for (let i = 0; i < 6; i++) hit(RUN + i * 0.358, RUN + (i + 1) * 0.358, z, z + 0.2, slope(RUN + i * 0.358));
    const s = z > 4 ? 1 : -1, face = z > 4 ? z + 0.2 : z; if (z > 4) lines('x', face, s, from + 0.05, FOOT + 0.15, slope);
    const q = z > 4 ? z - 0.09 : z + 0.29; // 內側的雙層扶手
    for (const h of [0.86, 0.68]) { rod('stainless', [RUN + 0.05, FLOOR0 + h - 0.05, q], [FOOT - 0.05, h - 0.05, q], 0.02); if (z > 4) rod('stainless', [X + 0.5, FLOOR0 + h - 0.03, q], [RUN + 0.05, FLOOR0 + h - 0.05, q], 0.02); }
    rod('stainless', [FOOT - 0.05, 0.63, q], [FOOT - 0.05, 0.81, q], 0.02); for (const t of [0.08, 0.5, 0.92]) { const x = RUN + (FOOT - RUN) * t, h = FLOOR0 * (1 - t) + 0.7; bar('stainless', [x, h, q], [x, h - 0.03, z > 4 ? z : z + 0.2], 0.022); }
  }

  // ---- 無障礙坡道：沿牆往北，到牆角轉向東 ----
  const Z0 = S0, h1 = z => MID + (FLOOR0 - MID) * (z - TURN) / (Z0 - TURN), h2 = x => MID * (END - x) / (END - OUT - 0.2), W = 0.92;
  prism('concrete', X, OUT, TURN, Z0, [MID, MID, FLOOR0, FLOOR0]); prism('concrete', X, OUT + 0.2, BACKZ, TURN, MID); prism('concrete', OUT + 0.2, END, BACKZ, TURN, [MID, 0.01, 0.01, MID]);
  for (let i = 0; i < 16; i++) { const a = TURN + (Z0 - TURN) * i / 16; hit(X, OUT, a, a + (Z0 - TURN) / 16, h1(a + (Z0 - TURN) / 16)); const b = OUT + 0.2 + (END - OUT - 0.2) * i / 16; hit(b, b + (END - OUT - 0.2) / 16, BACKZ, TURN, h2(b)); } hit(X, OUT + 0.2, BACKZ, TURN, MID);
  prism('ageStone', OUT, OUT + 0.2, TURN, S0 - 0.2, [MID + W, MID + W, HI, HI]); prism('ageStone', OUT, OUT + 0.2, TURN - 0.2, TURN, MID + W); // 沿牆那一段的外側矮牆
  for (const z of [TURN - 0.2, BACKZ - 0.2]) prism('ageStone', z < -5 ? X : OUT + 0.2, END, z, z + 0.2, z < -5 ? [MID + W, W - 0.1, W - 0.1, MID + W] : [MID + W, W - 0.1, W - 0.1, MID + W]);
  hit(OUT, OUT + 0.2, TURN - 0.2, S0, 1.5); hit(OUT + 0.2, END, TURN - 0.2, TURN, 0.95); hit(X, END, BACKZ - 0.2, BACKZ, 0.95);
  lines('z', OUT + 0.2, 1, TURN, S0 - 0.2, z => MID + W + (HI - MID - W) * (z - TURN) / (S0 - 0.2 - TURN)); lines('x', TURN, 1, OUT + 0.25, END, x => MID + W + (W - 0.1 - MID - W) * (x - OUT) / (END - OUT));
  prism('ageStone', X + 0.06, X + 0.16, TURN, 3.6, [MID + 0.9, MID + 0.9, HI - 0.08, HI - 0.08]); hit(X, X + 0.16, TURN, 3.6, 1.5); // 坡道內側靠牆的矮牆，雙層扶手從平台一路接下去
  for (const h of [0.83, 0.65]) rod('stainless', [X + 0.25, FLOOR0 + h, 3.5], [X + 0.25, MID + h, TURN + 0.2], 0.02);
  for (const h of [0.72, 0.54]) rod('stainless', [OUT + 0.6, MID + h - 0.05, BACKZ + 0.09], [END - 0.1, h, BACKZ + 0.09], 0.02); rod('stainless', [END - 0.1, 0.54, BACKZ + 0.09], [END - 0.1, 0.72, BACKZ + 0.09], 0.02);
  for (const h of [0.85, 0.65]) rod('stainless', [OUT - 0.08, MID + h, TURN], [OUT - 0.08, FLOOR0 + h, Z0 - 0.3], 0.02);

  // ---- 鋪面：紅灰磚、植草磚、水溝蓋 ----
  paint('stepGrey', X, 69.5, S1 + 0.2, 7.6, 2); paint('stepGrey', 69.5, 70.4, -7.9, 13, 3); paint('stepGrey', X, 69.5, -7.9, BACKZ - 0.2, 2); paint('stepGrey', END, 69.5, -7.9, TURN + 0.1, 2);
  const brick = (x0, x1, z0, z1) => { // 紅磚底，灰磚鋪成斜角相接的方格，格心各有一塊綠灰磚
    paint('brickPath', x0, x1, z0, z1, 2.5); const g = (c, a, b, d, e) => { a = Math.max(a, x0); b = Math.min(b, x1); d = Math.max(d, z0); e = Math.min(e, z1); if (b > a && e > d) paint(c, a, b, d, e, 3); };
    for (let x = Math.floor(x0 / 1.76) * 1.76; x < x1; x += 1.76) g('brickGrey', x, x + 0.22, z0, z1); for (let z = Math.floor(z0 / 1.76) * 1.76; z < z1; z += 1.76) { g('brickGrey', x0, x1, z, z + 0.22); for (let x = Math.floor(x0 / 1.76) * 1.76; x < x1; x += 1.76) g('brickGreen', x + 0.88, x + 1.21, z + 0.88, z + 1.1); }
  };
  brick(FOOT, 69.3, 3.7, S1 + 0.2); brick(X, 69.4, 7.6, 13); brick(16.3, X, 8.6, 13); brick(16.3, 47.4, 6.55, 8.6); paint('lawn', 47.4, X, 6.55, 8.6, 2); paint('concrete', 16.3, 69.5, 13, 13.18, 3);
  paint('lawn', OUT + 0.2, 69.5, TURN, S0 - 0.2, 2); paint('lawn', FOOT + 0.1, 69.5, S0 - 0.3, 3.7, 2); paint('grassBlock', 65.2, 68.9, -2.2, 1.7, 2.4);
  for (let i = 0; i < 26; i++) { const x = 65 + (i * 2.63 % 3.7), z = -2.4 + (i * 1.71 % 4), k = 0.2 + (i % 4) * 0.12; paint('lawn', x, x + k * 1.5, z, z + k, 2.8); } // 草從磚縫蔓出來
  for (let i = 0; i < 9; i++) paint('lawn', 69.25 + (i % 3) * 0.09, 69.6 + (i * 5 % 4) * 0.09, 3 + i * 0.95, 3.25 + i * 0.95 + (i % 3) * 0.12, 3.6);
  const grate = (x, z, w, d, c = 'steel') => { paint('screen', x, x + w, z, z + d, 3.4); for (let i = 0; i * 0.07 < w; i++) paint(c, x + i * 0.07, x + i * 0.07 + 0.03, z, z + d, 3.9); for (const q of [0, d / 2 - 0.02, d - 0.04]) paint(c, x, x + w, z + q, z + q + 0.04, 3.9); };
  grate(69.6, 3.4, 0.7, 0.85); grate(69.6, -1.6, 0.7, 0.6); grate(69.7, -5.2, 0.7, 0.9); grate(66.7, 6.85, 0.75, 0.55, 'brown'); grate(63, 6.9, 0.7, 0.5, 'brown');

  // ---- 樹下的車道：正門廣場往東，繞過樹群彎到前棟東側 ----
  const north = [[13.5, -28.4], [30, -28.9], [46, -29.4], [54, -29], [58, -27], [59.6, -24.8], [61.6, -21.6], [64, -18.6], [75.6, -7.4], [77, -5], [77, 13.1]];
  const south = [[13.5, -22.8], [30, -23.6], [46, -23.8], [51, -23.1], [55, -21.2], [57.4, -19.4], [59.3, -17.5], [61.8, -14.4], [68, -7.6], [70.3, -5.2], [70.3, 13.1]];
  for (let i = 1; i < north.length; i++) polys.push({ color: 'asphalt', points: [north[i - 1], south[i - 1], south[i], north[i]], y0: 0, y1: 0.03 });
  for (const pts of [[[70.4, -4.4], [71.2, -4.9], [71.9, -4.6], [72.3, -3.9], [73.1, -3.8]], [[70.5, 5.2], [71.4, 4.3], [71.7, 3], [72.6, 1.9], [72.7, 0.4], [73.4, -0.7]], [[74.8, 9.5], [74.2, 7.7], [74.7, 6.1], [74.1, 4.9]], [[58, -21.5], [59.4, -22], [60.1, -23.1], [61, -23.4]]]) // 路面裂縫
    for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]]; bar('dark', [a[0], 0.027, a[1]], [b[0], 0.027, b[1]], 0.014); }
  for (let i = 0; i < 60; i++) { const x = 58 + (i * 11.3 % 11), z = -19 + (x - 58) * 1.02 + (i * 2.7 % 2.4), k = 0.05 + (i % 3) * 0.02; flat(['leafFall', 'carton', 'brown'][i % 3], x, x + k * 1.7, -0.02, 0.036, z, z + k); } // 路邊落葉
  const ground = (c, y, pts) => polys.push({ color: c, points: pts, y0: -0.05, y1: y }); // 樹下踩禿的泥土，邊緣不規則
  ground('soil', -0.012, [[57.6, -18.2], [48, -21.9], [38, -22.2], [35.5, -19.5], [41, -15.6], [50, -13.6], [60.5, -11.2], [61, -13.8]]); ground('soil', -0.012, [[64, -9.6], [61.4, -12.6], [59.6, -10.2], [60.8, -8.6], [63.4, -8.4]]);
  ground('soil', -0.012, [[60.4, -28.4], [57.8, -29.9], [48, -31], [46.5, -33], [56, -34.2], [60, -31.6]]); ground('soil', -0.012, [[63, -24.9], [62.2, -26.1], [60, -26.2], [59.7, -24.2], [61, -22.7]]);
  for (let i = 0; i < 260; i++) { const far = i % 3 === 0, x = 36 + (i * 17.93 % 25), z = far ? -29.8 - (i * 3.31 % 5) : -21 + (x - 36) * 0.18 + (i * 2.77 % 6.5), k = 0.05 + (i % 4) * 0.018; flat(['leafFall', 'carton', 'brown', 'leafFall', 'yellow'][i % 5], x, x + k * 1.8, -0.02, -0.004, z, z + k); }

  const { car, scooter } = vehicles({ beam, rod, rods, polys, blocker });
  car(51.2, -27.95, Math.PI, 'steel', 0.24, true); car(45.8, -27.95, 0, 'white', 0.16, true); car(39.9, -27.95, Math.PI, 'steelBlue', 0.1); car(34.4, -27.95, Math.PI, 'benchGrey'); car(29, -27.95, Math.PI, 'maroon', 0.05); scooter(69.1, -2.6, 0.5, 'maroon');
  paint('line', 27, 54.2, -26.72, -26.62, 2.2); for (let i = 0; i < 6; i++) { const x = 54.2 - i * 5.44; paint('line', x - 0.1, x, -29, -26.62, 2.2); } // 沿北側的停車格
  for (const [x, z, s, k] of [[61.2, -12.2, 2.2, 31], [55.4, -19.4, 1.7, 31], [50.6, -20.4, 2, 31], [38.2, -13, 1.6, 31], [57.2, -14.8, 1.5, 31], [47.6, -20.6, 1.9, 18], [53.4, -16.4, 1.6, 18], [45.6, -12.8, 1.3, 18], [58.4, -10.4, 0.6, 18], [28.6, -19.6, 1.2, 31],
    [50.4, -31.4, 2.2, 18], [55, -32.6, 2.4, 18], [58.6, -31.8, 1.8, 18], [45, -32.2, 1.8, 18]]) trees.push([x, z, s, 0, k]); // 車道兩側的黑板樹與山欖
  for (const [x, z, h] of [[21.4, -31.2, 0], [24.6, -31.2, 1]]) { // 校門邊的藍白帳篷
    for (const a of [-1.4, 1.4]) for (const b of [-1.4, 1.4]) rod('steel', [x + a, 0, z + b], [x + a, 2.1, z + b], 0.025);
    const q = [[-1.5, -1.5], [1.5, -1.5], [1.5, 1.5], [-1.5, 1.5]]; q.forEach(([a, b], i) => { const [c, d] = q[(i + 1) % 4]; polys.push({ color: (i + h) % 2 ? 'white' : 'sofa', points: [[x, z], [x + a, z + b], [x + c, z + d]], y0: [2.95, 2.05, 2.05], y1: [3, 2.1, 2.1] }); beam((i + h) % 2 ? 'white' : 'sofa', [x + (a + c) / 2, 1.98, z + (b + d) / 2], i % 2 ? [0.02, 0.22, 3] : [3, 0.22, 0.02]); });
  }

  // ---- 北側立面東段：一樓的白磁磚橫帶、廁所與樓梯外的深色直條百葉、牆角管線 ----
  box('gridTile', 16.3, X, 0.55, 1.85, -7.55, -7.35); box('capDark', 16.3, X, 1.85, 1.93, -7.59, -7.31, false); box('concrete', 16.3, X, 0.45, 0.55, -7.55, -6.5); rod('steel', [17, 0.3, -7.2], [60.8, 0.3, -7.2], 0.05);
  box('gridTile', 60.9, X + 0.05, 0, top + 0.9, -7.57, -6.5); // 牆角
  for (const [a, b] of [[1.93, 4.1], [5.52, 7.55], [9.12, 11.15]]) { box('louvre', 53.8, 60.9, a, b, -7.46, -7.38); for (const x of [53.8, 57.35, 60.8]) flat('dark', x, x + 0.1, a, b, -7.5, -7.36); }
  for (const [x, r] of [[61.2, 0.07], [61.42, 0.05], [61.58, 0.05]]) { rod('steel', [x, 0, -7.66], [x, r > 0.06 ? top : 4.4, -7.66], r); rod('steel', [x, 0.5, -7.66], [x - 0.35, 0.3, -7.66], r); } flat('shutter', 61.05, 61.85, 4.2, 4.95, -7.85, -7.58);
  for (const y of [4.06, 7.66, 11.26]) flat('teal', 16.3, 60.9, y - 0.04, y + 0.03, -7.62, -7.55);

  // ---- 南側（羽球館對面）：樹、白漆矮牆、青色滴水簷、柱上露出的鋼筋 ----
  for (const [x, s] of [[59, 1.1], [54.8, 0.9], [50.6, 1], [19.4, 0.5]]) { trees.push([x, x < 20 ? 9.4 : 8.15, s, 0, 43]); if (x < 20) { paint('soil', x - 0.7, x + 0.7, 8.7, 10.1, 3.4); } }
  flat('white', 56.9, 61.9, 0.75, 1.88, 6.53, 6.6);
  for (const y of [7.62, 11.22]) flat('teal', 16.4, X, y - 0.05, y + 0.03, 6.56, 6.72);
  for (const x of [57.7, 61.78]) for (const y of [4.75, 8.35]) { flat('orange', x - 0.18, x + 0.18, y - 0.35, y + 0.35, 6.56, 6.6); for (let i = 0; i < 6; i++) rod('leafFall', [x - 0.12 + (i % 3) * 0.12, y - 0.12 + (i / 3 | 0) * 0.24, 6.6], [x - 0.12 + (i % 3) * 0.12, y - 0.1 + (i / 3 | 0) * 0.24, 7.5 + (i * 5 % 4) * 0.12], 0.012); }
  beam('sofa', [16.95, 1.12, 13.2], [1.3, 0.04, 12.6], [0, 0, -0.16]); for (let i = 0; i < 26; i++) beam('barrel', [16.95, 1.15, 7.1 + i * 0.49], [1.3, 0.03, 0.05], [0, 0, -0.16]); // 中棟外牆下的藍色浪板
  // 車道上的標線與館外告示
  for (const [x0, x1, z0, z1] of [[33, 39.5, 15.1, 16.4], [55.5, 60.5, 17.3, 18.5]]) { for (const z of [z0, z1]) paint('line', x0, x1, z - 0.04, z + 0.04, 2.4); for (const x of [x0, x1]) paint('line', x - 0.04, x + 0.04, z0, z1, 2.4); }
  flat('white', 57, 57.8, 1.15, 2.95, 19.85, 19.89); flat('sofa', 57, 57.8, 2.72, 2.95, 19.83, 19.85); flat('sofa', 57, 57.8, 1.15, 1.22, 19.83, 19.85); for (let i = 0; i < 14; i++) flat('steelBlue', 57.08, 57.72 - (i * 7 % 5) * 0.05, 2.58 - i * 0.095, 2.61 - i * 0.095, 19.84, 19.85);

  // ---- 東側圍牆邊：紅磚道、一排樹、藍色水桶、圓形石座 ----
  const wallX = z => 86 - (z - 12) * 1.5 / 36;
  polys.push({ color: 'brickPath', points: [[77.1, 15.6], [wallX(15.6), 15.6], [wallX(48), 48], [77.1, 48]], y0: 0, y1: 0.045 }); paint('concrete', 76.95, 77.15, 15.5, 48, 3.4);
  for (let z = 17.4; z < 48; z += 3.52) paint('brickGrey', 77.15, wallX(z) - 0.1, z, z + 0.22, 2.6); for (const x of [78.9, 82.4]) paint('brickGrey', x, x + 0.22, 15.6, 48, 2.6);
  for (let z = 18.4; z < 47; z += 4.3) trees.push([78.6, z, 0.9 + (z * 7 % 3) * 0.12, 0, 44]);
  for (let i = 0; i < 27; i++) { const z = 17.2 + i * 1.02 + (i % 4 === 3 ? 0.25 : 0), x = wallX(z) - 0.62, c = i > 21 && i % 2 ? 'cream' : 'barrel'; rod(c, [x, 0.045, z], [x, 0.5, z], 0.25, 0.3); rod(c, [x, 0.5, z], [x, 0.95, z], 0.3, 0.25); rod('dark', [x, 0.9, z], [x, 0.94, z], 0.268); rod('dark', [x, 0.95, z], [x, 0.965, z], 0.235); }
  hit(wallX(17) - 0.95, wallX(17), 16.8, 44.8, 1);
  for (const z of [21, 34.4]) { rod('pebble', [81, 0, z], [81, 0.42, z], 0.85); rod('white', [81, 0.42, z], [81, 1.02, z], 0.52); rod('stainless', [81, 1.02, z], [81, 1.08, z], 0.54); for (let i = 0; i < 4; i++) flat('steelBlue', 80.46, 80.48, 0.55 + i * 0.1, 0.575 + i * 0.1, z - 0.2, z + 0.2); hit(80.2, 81.8, z - 0.8, z + 0.8, 1.05); }
  for (const z of [43.6, 44.6]) for (const x of [81, 82]) { box('step', x, x + 0.8, 0.04, 0.34, z, z + 0.35); flat('leafy', x + 0.08, x + 0.72, 0.34, 0.6, z + 0.06, z + 0.29); }
  paint('line', 74.65, 74.77, 15, 46.6, 2.3); for (let i = 0; i < 7; i++) paint('line', 74.7, 76.95, 15 + i * 5.25, 15.1 + i * 5.25, 2.3); // 停車格

  // ---- 車道東側：掃成一堆的枯棕櫚葉 ----
  for (let i = 0; i < 90; i++) { const a = i * 2.4, r = 0.2 + (i * 0.37 % 1), h = 0.55 - r * 0.38 + (i % 4) * 0.05, L = 0.8 + (i % 5) * 0.16, q = 0.5 + ((i * 0.618) % 1 - 0.5) * 1.1; bar(['kraft', 'carton', 'brown', 'steelCream'][i % 4], [79.4 + Math.cos(a) * r - Math.cos(q) * L, h * 0.35 + 0.03, -5.2 + Math.sin(a) * r * 0.8 - Math.sin(q) * L], [79.4 + Math.cos(a) * r + Math.cos(q) * L * 0.8, h, -5.2 + Math.sin(a) * r * 0.8 + Math.sin(q) * L * 0.8], 0.02 + (i % 3) * 0.012); }
  lumps.push({ color: 'brown', at: [79.4, 0.05, -5.2], size: [1.4, 0.34, 0.8], rot: -0.5 }); hit(78.6, 80.2, -5.8, -4.6, 0.4);
  for (let i = 0; i < 40; i++) { const x = 77.2 + (i * 1.93 % 3.4), z = -7 + (i * 1.37 % 6), k = 0.06; flat('leafFall', x, x + k * 1.6, -0.03, -0.016, z, z + k); }
}
