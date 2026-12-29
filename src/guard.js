// 校門口的警衛室與校門（依 115 年底從校內拍的兩張照片；平面角度由照片視線交會與衛星影像量得）
import { area } from './roads.js';

// 牆外緣的轉角：西南面（門、窗）、南面（玻璃磚、長凳）、東面、臨馬路的兩面
const K = [[7.2, -31.45], [9, -29.4], [11.4, -29.3], [11.3, -34.8], [9, -37.4], [5.7, -35.4]], MID = [8.9, -33];
const roofAt = (x, z) => 4.25 + 0.0124 * (x - 8.9) + 0.1275 * (z + 28.6); // 屋頂上緣：往馬路那側慢慢低下去
const DOOR = [0.3, 1.1];

export function buildGuard({ box, beam, bar, rod, boxes, polys, signs, blocker, door }) {
  const flat = (c, ...v) => box(c, ...v, false);
  const prism = (color, pts, y0, y1, seam) => { const list = area(pts) > 0 ? pts.slice().reverse() : pts, h = y => typeof y === 'function' ? list.map(p => y(...p)) : y; polys.push({ color, points: list, y0: h(y0), y1: h(y1), seam }); };
  const under = (x, z) => roofAt(x, z) - 0.2;
  // 沿牆的座標：t 由第一個轉角量起、o 往外為正
  const side = (p, q) => {
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L]; let n = [u[1], -u[0]]; if ((MID[0] - p[0]) * n[0] + (MID[1] - p[1]) * n[1] > 0) n = [-n[0], -n[1]];
    const at = (t, o) => [p[0] + u[0] * t + n[0] * o, p[1] + u[1] * t + n[1] * o], put = (c, t0, t1, y0, y1, o0, o1, seam) => prism(c, [at(t0, o0), at(t1, o0), at(t1, o1), at(t0, o1)], y0, y1, seam);
    const wall = (t0, t1, h = 4) => { const k = Math.ceil((t1 - t0) / 0.2); for (let i = 0; i <= k; i++) { const [x, z] = at(t0 + (t1 - t0) * i / k, -0.08); boxes.push({ color: null, solid: true, x0: x - 0.08, x1: x + 0.08, y0: 0, y1: h, z0: z - 0.08, z1: z + 0.08 }); } };
    const sign = (t, y, o, props) => { const [x, z] = at(t, o); signs.push({ x, y, z, ry: Math.atan2(n[0], n[1]), fine: true, ...props }); };
    return { L, u, n, at, put, wall, sign };
  };
  const sides = K.map((p, i) => side(p, K[(i + 1) % K.length])), [B, C, E, N1, N2] = sides, A = side(K[0], K[5]);
  // 牆：抿石子加一圈直立紅磚；holes 是門窗的洞 [t0, t1, 下緣, 上緣]
  const skin = (s, holes = []) => {
    const g = (a, b, y0, y1) => { s.put('stoneGrey', a, b, y0, y1, -0.16, 0, true); s.put('white', Math.max(a, s === A || s === B ? -0.05 : 0.04), Math.min(b, s.L - 0.04), y0, y1, -0.172, -0.16, true); }; let t = 0;
    for (const [a, b, y0, y1] of holes) { g(t, a, 0, under); if (y0 > 0) g(a - 0.02, b + 0.02, 0, y0); g(a - 0.02, b + 0.02, y1, under); t = b; }
    g(t, s.L, 0, under); s.put('bandBrick', -0.01, s.L + 0.01, 2.62, 2.9, -0.01, 0.014);
  };
  skin(A, [[...DOOR, 0, 2.12]]); skin(B, [[0.68, 2.05, 1.02, 2.2]]); skin(C, [[1, 1.22, 0.5, 2.32]]); skin(E); skin(N1); skin(N2, [[0.7, 3.1, 1.05, 2.05]]);
  A.wall(0, DOOR[0]); A.wall(DOOR[1], A.L); for (const s of [B, C, E, N1, N2]) s.wall(0, s.L);

  // 窗：白框對拉窗，上下各一道凸出的抿石子窗台
  const window_ = (s, a, b, y0, y1, n) => {
    for (const [p, q] of [[a, a + 0.05], [b - 0.05, b]]) s.put('white', p, q, y0, y1, -0.18, 0.02); for (const [p, q] of [[y0, y0 + 0.06], [y1 - 0.05, y1]]) s.put('white', a, b, p, q, -0.18, 0.02);
    for (let i = 1; i < n; i++) { const t = a + (b - a) * i / n; s.put('white', t - 0.025, t + 0.025, y0, y1, -0.09, i % 2 ? -0.01 : 0.01); } s.put('glass', a + 0.05, b - 0.05, y0 + 0.06, y1 - 0.05, -0.06, -0.045);
  };
  window_(B, 0.68, 2.05, 1.02, 2.2, 4); window_(N2, 0.7, 3.1, 1.05, 2.05, 5);
  B.put('stoneGrey', 0.48, 2.25, 2.24, 2.44, 0, 0.22); B.put('stoneGrey', 0.48, 2.27, 0.8, 1.0, 0, 0.24);
  for (let i = 0; i < 9; i++) { C.put('glassBlock', 1.012, 1.208, 0.515 + i * 0.2, 0.7 + i * 0.2, -0.1, -0.02); } C.put('dark', 1, 1.22, 0.5, 2.32, -0.13, -0.1); for (const t of [1, 1.21]) C.put('stoneGrey', t, t + 0.01, 0.5, 2.32, -0.17, -0.002); // 一直條玻璃磚
  for (const o of [0.06, 0.18, 0.3]) C.put('benchWood', 0.02, 2.36, 0.46, 0.5, o - 0.02, o + 0.09); // 固定在牆上的長凳
  for (const t of [0.12, 1.2, 2.24]) { C.put('benchWood', t - 0.03, t + 0.03, 0.38, 0.46, 0, 0.38); C.put('benchWood', t - 0.03, t + 0.03, 0, 0.4, 0, 0.06); const a = C.at(t, 0.04), b = C.at(t, 0.34); bar('benchWood', [a[0], 0.12, a[1]], [b[0], 0.4, b[1]], 0.05); }
  { const [x, z] = C.at(1.19, 0.2); boxes.push({ color: null, solid: true, x0: x - 1.17, x1: x + 1.17, y0: 0, y1: 0.5, z0: z - 0.2, z1: z + 0.2 }); }

  // 門（鋁框，門片往內開）、告示、門牌、監視器與垂下來的電線
  for (const t of [DOOR[0], DOOR[1] - 0.05]) A.put('white', t, t + 0.05, 0, 2.12, -0.18, 0.03); A.put('white', DOOR[0], DOOR[1], 2.07, 2.12, -0.18, 0.03); A.put('ageStone', DOOR[0], DOOR[1], 0, 0.05, -0.16, 0.05);
  { const [x, z] = A.at(DOOR[1] - 0.06, -0.1); door({ x, z, y: 0.05, w: DOOR[1] - DOOR[0] - 0.12, h: 2.0, dir: [-A.u[0], -A.u[1]], into: [-A.n[0], -A.n[1]], swing: 1.45, style: 'class' }); }
  for (const t of [2.62, 2.92]) { A.put('carton', t - 0.13, t + 0.13, 1.88, 2.22, 0, 0.012); for (let i = 0; i < 6; i++) A.put('benchGrey', t - 0.1, t + 0.1 - (i % 3) * 0.03, 2.16 - i * 0.045, 2.172 - i * 0.045, 0.012, 0.022); }
  A.put('white', 2.52, 2.98, 1.42, 1.78, 0, 0.012); A.put('teal', 2.52, 2.98, 1.66, 1.78, 0.012, 0.024); A.put('green', 2.6, 2.75, 1.47, 1.62, 0.012, 0.024); A.put('sofa', 2.79, 2.93, 1.47, 1.62, 0.012, 0.024);
  A.put('red', 1.2, 1.27, 1.62, 1.7, 0, 0.012); A.sign(0.7, 2.3, 0.02, { text: '警衛室', w: 0.62, h: 0.2, bg: '#2b6652', fg: '#ffffff' });
  { const a = B.at(0, 0.1), b = B.at(0.12, 0.42); flat('white', a[0] - 0.1, a[0] + 0.1, 2.95, 3.15, a[1] - 0.1, a[1] + 0.1); for (const d of [-0.18, 0.12]) { rod('steel', [a[0], 3, a[1]], [b[0] + d, 2.92, b[1] - d], 0.045); rod('dark', [b[0] + d, 2.92, b[1] - d], [b[0] + d - 0.02, 2.915, b[1] - d + 0.03], 0.05); } rod('dark', [a[0], 3.1, a[1]], [a[0], under(...a), a[1]], 0.025); rod('dark', [a[0] + 0.05, 3.1, a[1]], [a[0] + 0.03, under(...a), a[1] + 0.03], 0.018); }

  // 屋頂：薄薄一片斜板，尖端往校門伸出去；邊緣有雨水痕
  const R = [[6.6, -31], [8.9, -28.6], [11.9, -28.5], [11.8, -35.5], [9.3, -38.4], [2.4, -34.1], [2.75, -33.1]];
  prism('roofPale', R, (x, z) => roofAt(x, z) - 0.2, roofAt);
  for (let i = 0; i < R.length; i++) { // 邊緣的水痕
    const [a, b] = [R[i], R[(i + 1) % R.length]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), s = side(a, b);
    for (let k = 0; k * 0.23 < L - 0.2; k++) { const t = 0.05 + k * 0.23 + (k * 7 % 5) * 0.03, h = 0.02 + (k * 11 % 7) * 0.014, [x, z] = s.at(t, 0), y = roofAt(x, z); s.put('stoneBeige', t, t + 0.02 + (k % 3) * 0.02, y - h, y - 0.004, 0, 0.004); }
  }
  { const y = roofAt(8.9, -28.6); bar('steel', [8.85, y, -28.75], [8.85, y + 0.25, -28.75], 0.05); beam('dark', [8.82, y + 0.36, -28.7], [0.46, 0.36, 0.08], [0.25, -0.5, 0]); beam('lamp', [8.79, y + 0.355, -28.655], [0.4, 0.3, 0.02], [0.25, -0.5, 0]); } // 投光燈
  const wire = (p, q, sag) => { let last = p; for (let i = 1; i <= 10; i++) { const k = i / 10, w = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k - sag * 4 * k * (1 - k), p[2] + (q[2] - p[2]) * k]; rod('dark', last, w, 0.007); last = w; } };
  wire([6.75, under(6.8, -31.1) - 0.02, -31], [4.1, under(4.1, -32.4), -32.45], 0.45); wire([6.75, under(6.8, -31.1) - 0.02, -31], [8.6, under(8.6, -29), -28.95], 0.35);

  // 屋內：桌子、螢幕、椅子、備用的三角錐
  prism('floorTile', K.map(([x, z]) => [x + (MID[0] - x) * 0.05, z + (MID[1] - z) * 0.05]), -0.05, 0.05);
  box('desk', 9.2, 10.9, 0.72, 0.76, -31.1, -30.45); for (const x of [9.25, 10.8]) flat('steel', x, x + 0.05, 0.05, 0.72, -31.05, -30.5); flat('dark', 9.8, 10.35, 0.86, 1.2, -30.6, -30.56); flat('dark', 10.03, 10.12, 0.76, 0.88, -30.62, -30.56); flat('white', 9.35, 9.6, 0.76, 0.79, -30.9, -30.6);
  rod('dark', [9.9, 0.05, -31.6], [9.9, 0.45, -31.6], 0.05); flat('dark', 9.65, 10.15, 0.45, 0.53, -31.85, -31.35); flat('dark', 9.68, 10.12, 0.6, 1.05, -31.9, -31.84); box('white', 10.6, 11.1, 0.05, 1.8, -34.2, -33.3); box('shutter', 8.2, 9.8, 0.05, 0.9, -36.1, -35.6);
  for (const [x, z, c] of [[7.35, -33.9, 'coneOrange'], [7.15, -34.6, 'cone']]) { rod(c, [x, 0.05, z], [x, 0.75, z], 0.17, 0.03); } flat('lamp', 8.6, 9.3, 3.1, 3.14, -33.4, -32.7); for (const x of [8.65, 9.25]) rod('steel', [x, 3.14, -33.05], [x, under(x, -33.05), -33.05], 0.008);

  // 矮牆：左邊實心、右邊凹進去一格，上方兩截高低不同；後面一根方柱撐住屋頂尖端
  box('stoneBeige', 2.6, 5.3, 0, 2.58, -34.25, -33.8); flat('bandBrick', 2.585, 5.315, 2.18, 2.42, -34.265, -33.785);
  prism('stoneBeige', [[2.6, -33.8], [3.72, -33.8], [3.95, -33], [2.6, -33]], 0, 1.98); prism('stoneBeige', [[2.6, -33.8], [5.08, -33.8], [5.08, -33.2], [3.9, -33], [2.6, -33]], 1.98, 2.12); blocker(2.6, 3.9, -33.8, -33, 2.1);
  prism('stoneGrey', [[4.62, -34.4], [5.22, -34.4], [5.22, -34], [4.62, -34]], 2.5, under);
  // 旁邊的深色小鐵門
  { const x0 = 5.32, x1 = 6.3, z = -34.05; for (const x of [x0, x1 - 0.06]) flat('dark', x, x + 0.06, 0.05, 1.8, z - 0.03, z + 0.03); for (const y of [0.1, 0.62, 1.2, 1.74]) flat('dark', x0, x1, y, y + 0.05, z - 0.02, z + 0.02); for (let i = 1; i < 6; i++) flat('dark', x0 + i * 0.163, x0 + i * 0.163 + 0.03, 0.1, 1.74, z - 0.015, z + 0.015); blocker(x0, x1 + 0.1, z - 0.06, z + 0.06); }
  // 三角錐：紅褐色兩支（其中一支立在灰色蓋板上）、窗前一支橘色
  flat('ageStone', 4.2, 5.1, -0.05, 0.035, -32.65, -32.0);
  for (const [x, z, c] of [[4.35, -33.05, 'maroon'], [4.7, -32.3, 'maroon'], [7.55, -30.35, 'coneOrange']]) { rod(c, [x, 0.03, z], [x, 0.78, z], 0.18, 0.035); flat('dark', x - 0.22, x + 0.22, 0.035, 0.075, z - 0.22, z + 0.22); if (c === 'coneOrange') rod('white', [x, 0.5, z], [x, 0.62, z], 0.096, 0.074); }
  // 東側的白色配電箱
  box('ageStone', 11.55, 13.2, 0, 0.12, -30.4, -29.1); box('cream', 11.65, 13.05, 0.12, 2.05, -30.3, -29.3); prism('white', [[11.52, -30.42], [13.18, -30.42], [13.18, -29.18], [11.52, -29.18]], 2.05, 2.17); flat('dark', 12.34, 12.35, 0.2, 2, -29.3, -29.294);
  signs.push({ text: '⚡\n危險\n小心觸電', x: 12.7, y: 1.5, z: -29.29, ry: 0, w: 0.3, h: 0.42, bg: '#f3efe2', fg: '#2a2a2a', fine: true });
  blocker(11.2, 11.6, -33.4, -33); // 屋子與圍牆之間

  // 臨馬路那面的跑馬燈
  N2.sign(N2.L / 2, 2.35, 0.05, { text: '歡迎來到和仁國小', w: 2.6, h: 0.36, bg: '#1b211d', fg: '#7dff6a' });

  // ---- 電動伸縮門、軌道、校名塔旁的矮牆 ----
  flat('concrete', -13.6, 2.6, -0.1, 0.034, -34, -33.45); flat('steel', -8.4, 2.6, 0.034, 0.045, -33.76, -33.72); flat('dark', -8.4, 2.6, 0.034, 0.04, -33.7, -33.66);
  for (let i = 0; i < 21; i++) { const x = -8.2 + i * 0.29; for (const z of [-33.86, -33.58]) { bar('fenceGreen', [x, 0.08, z], [x, 1.42, z], 0.045); bar('fenceGreen', [x, 0.2, z], [x + 0.29, 1.3, z], 0.03); bar('fenceGreen', [x, 1.3, z], [x + 0.29, 0.2, z], 0.03); } bar('fenceGreen', [x, 1.42, -33.86], [x + 0.1, 1.54, -33.72], 0.045); bar('fenceGreen', [x + 0.1, 1.54, -33.72], [x, 1.42, -33.58], 0.045); }
  flat('fenceGreen', -2.1, -1.5, 0.35, 1.5, -33.92, -33.5); flat('shutter', -2.15, -1.45, 0.06, 0.35, -33.95, -33.47); rod('red', [-1.8, 1.5, -33.72], [-1.8, 1.68, -33.72], 0.07); signs.push({ text: '和仁國小', x: -1.8, y: 1.05, z: -33.49, ry: 0, w: 0.5, h: 0.2, bg: '#1d2b52', fg: '#ffffff', fine: true });
  for (const [x, c] of [[-0.6, 'coneOrange'], [0.7, 'cone'], [1.8, 'cone']]) { rod(c, [x, 0.03, -34.9], [x, 0.75, -34.9], 0.18, 0.035); rod('white', [x, 0.45, -34.9], [x, 0.58, -34.9], 0.106, 0.083); }
  blocker(-14.3, 2.7, -33.4, -33.2);
}
