// 依照片重建的三樓圖書館：橫跨中棟南端。北側長書牆與星空拱頂，南側沿弧牆是墊高的閱讀平台與兩面彩色玻璃磚。
// 照片拍於施工期間；依使用者說明，書架擺滿書，不放工具與紙箱。
export const LIB = { x0: -12.3, x1: 13.1, z0: 28.4, doors: [30.2, 31] };

export function buildLibrary(kit) {
  const { y, box, flat, bar, beam, rod, block, signs, polys, arcs, lumps, arcPoints, fan3, monitor } = kit, { x0, x1, z0, doors } = LIB, N = Math.PI, E = N / 2;
  const CX = 0.4, CZ = 25.2, R = 17, Q = 0.475, W0 = -9.8, W1 = 10.5, CEIL = 2.95, arcZ = (x, r) => Math.abs(x - CX) < r * Math.sin(Q) ? CZ + Math.sqrt(r * r - (x - CX) ** 2) : 40;
  const edge = x => 36.7 - 1.15 * Math.sin((x + 9.4) / 18.8 * N * 2 - 0.5) - Math.max(0, Math.abs(x - CX) - 8) * 0.4; // 平台前緣的 S 形曲線
  const ribbon = (c, a, b, h0, h1, front, back, n = 48) => { for (let i = 0; i < n; i++) { const p = a + (b - a) * i / n, q = a + (b - a) * (i + 1) / n; polys.push({ color: c, points: [[p, front(p)], [q, front(q)], [q, back(q)], [p, back(p)]], y0: y + h0, y1: y + h1 }); } };

  // ---- 南端外殼：兩側牆、弧牆內側、樓板與屋頂 ----
  box('slab', W0, W1, y - 0.3, y, 37, 40.2); polys.push({ color: 'slab', points: arcPoints(CX, CZ, R, -Q, Q), y0: y - 0.3, y1: y }); box('slab', W0, W1, y + 3.3, y + 3.6, 37, 40.2);
  for (const [a, b] of [[W0 - 2.9, W0], [W1, W1 + 3]]) box('whiteTile', a, b, y - 0.3, y + 4.5, 37, 40.2); box('whiteTile', W0, W1, y + 3.6, y + 4.5, 40, 40.2);
  const S0 = CX - R * Math.sin(Q), S1 = CX + R * Math.sin(Q); for (const [a, b] of [[W0, S0], [S1, W1]]) { box('whiteTile', a, b, y - 0.3, y + 3.6, 40, 40.2); flat('white', a, b, y, y + CEIL, 39.986, 40); }
  for (const x of [S0, S1]) box('whiteTile', x - 0.12, x + 0.12, y - 0.3, y + 3.6, 40.01, 40.36);
  for (const x of [W0, W1 - 0.014]) flat('white', x, x + 0.014, y, y + CEIL, 37, 40);
  for (let x = S0; x < S1; x += 0.4) { const z = Math.min(arcZ(x, R - 0.42), arcZ(x + 0.4, R - 0.42)); block(x, x + 0.4, z, 42.6, y, 3.2); }

  // ---- 地板：紅褐木紋，中央灰色人字拼；平台高 0.3 ----
  flat('libWood', x0, x1, y, y + 0.012, z0, 37); flat('libWood', W0, W1, y, y + 0.012, 37, 38.2); flat('libGrey', -7.4, 6.2, y + 0.012, y + 0.018, 30.6, 35.2);
  for (let i = 0; i < 34; i++) for (let k = 0; k < 11; k++) for (const s of [-1, 1]) beam((i + k + (s > 0)) % 3 ? 'libGrey2' : 'libGrey3', [-7.2 + i * 0.4 + (s > 0 ? 0.2 : 0), y + 0.02, 30.85 + k * 0.41], [0.52, 0.004, 0.09], [0, s * 0.785, 0]);
  ribbon('trunk', W0, W1, 0, 0.27, x => edge(x) + 0.02, x => arcZ(x, R - 0.05)); ribbon('libWood', W0, W1, 0.27, 0.3, edge, x => arcZ(x, R - 0.05));
  for (let x = W0; x < W1 - 0.01; x += 0.35) block(x, Math.min(W1, x + 0.35), Math.max(edge(x), edge(x + 0.35)), 41.6, y, 0.3);

  // ---- 天花板：藍色主天花板與橫梁；平台上方白色弧形天花；北側星空 ----
  flat('libBlue', x0, x1, y + CEIL, y + CEIL + 0.05, z0, 37); ribbon('white', W0, W1, 2.62, 2.94, x => edge(x) - 0.75, x => arcZ(x, R - 0.05)); flat('libBlue', W0, W1, y + CEIL, y + CEIL + 0.04, 37, 40);
  flat('libBlue', x0, x1, y + 2.62, y + CEIL, 32, 32.4); for (const x of [-6.4, 0, 6.4]) flat('libBlue', x - 0.18, x + 0.18, y + 2.7, y + CEIL, 32.4, 36);
  for (const x of [-9.4, -3.2, 3.2]) { fan3(x, y + CEIL, 34, x); fan3(x, y + CEIL, 30.9, x + 1); for (const s of [-1.5, 1.5]) for (const z of [33.2, 34.9]) rod('white', [x + s, y + CEIL - 0.05, z], [x + s, y + CEIL, z], 0.15, 0.13); flat('libBlue2', x - 1.52, x - 1.48, y + CEIL - 0.02, y + CEIL, 32.4, 36); }
  for (let i = 0; i < 9; i++) { const x = -9.5 + i * 1.9; flat('screen', x - 0.03, x + 0.03, y + 2.5, y + 2.62, 31.93, 31.99); beam('screen', [x, y + 2.46, 31.9], [0.08, 0.08, 0.16], [0.5, 0, 0]); } // 軌道燈
  for (let i = 0; i < 9; i++) { const x = -7.6 + i * 2, z = arcZ(x, R - 1.7); rod('lamp', [x, y + 2.612, z], [x, y + 2.62, z], 0.09); }
  signs.push({ mural: 'galaxy', x: -2.1, y: y + CEIL - 0.012, z: 30.72, ry: 0, rx: E, w: 16.4, h: 2.3 }, { mural: 'galaxy2', x: -2.1, y: y + 2.5, z: 29.2, ry: 0, rx: 0.78, w: 16.4, h: 1.18 });
  for (let i = 0; i <= 12; i++) { const x = -10.3 + i * 16.4 / 12; beam('blind', [x, y + 2.5, 29.19], [0.04, 1.2, 0.05], [0.78, 0, 0]); flat('blind', x - 0.02, x + 0.02, y + CEIL - 0.03, y + CEIL - 0.014, 29.6, 31.9); } for (const z of [29.62, 30.75, 31.88]) flat('blind', -10.3, 6.1, y + CEIL - 0.03, y + CEIL - 0.014, z - 0.02, z + 0.02);

  // ---- 書架：格子裡擺滿書。P(顏色, 左右 u0,u1, 高 h0,h1, 深 v0,v1)，v = 0 是靠牆側 ----
  const SPINES = ['white', 'navy', 'fireRed', 'yellow', 'tyreGreen', 'steelBlue', 'cream', 'orange', 'teal', 'peach', 'maroon', 'paleBlue', 'pinkTop', 'lime'];
  let seed = 11; const rnd = () => (seed = seed * 48271 % 2147483647) / 2147483647;
  const books = (P, u0, u1, h, room, d) => { let u = u0 + 0.02; const c0 = rnd() * 14 | 0; while (u < u1 - 0.05) { const w = Math.min(u1 - 0.02 - u, 0.035 + rnd() * 0.08), t = room * (0.62 + rnd() * 0.24); if (rnd() > 0.04) { const c = SPINES[(c0 + (rnd() * 6 | 0)) % 14]; P(c, u, u + w - 0.004, h, h + t, d * 0.2, d * (0.8 + rnd() * 0.08)); if (w > 0.07) P(c === 'white' ? 'steelBlue' : 'white', u + 0.01, u + w - 0.014, h + t * 0.62, h + t * 0.76, d * 0.88, d * 0.886); } u += w; } };
  const cases = (P, u0, u1, h0, h1, cols, rows, d, frame = 'shelfGrey', board = 'cream', skip) => {
    P(frame, u0, u1, h0, h1, 0, 0.02); const g = (h1 - h0 - 0.06) / rows;
    for (let i = 0; i <= cols; i++) { const u = u0 + (u1 - u0 - 0.03) * i / cols; P(frame, u, u + 0.03, h0, h1, 0.02, d); }
    P(frame, u0, u1, h0, h0 + 0.05, 0.02, d); P(frame, u0, u1, h1 - 0.03, h1, 0.02, d + 0.005);
    for (let i = 0; i < cols; i++) for (let r = 0; r < rows; r++) { const a = u0 + (u1 - u0 - 0.03) * i / cols + 0.03, b = u0 + (u1 - u0 - 0.03) * (i + 1) / cols, h = h0 + 0.05 + g * r; if (skip?.(i, r)) continue; if (r) P(board, a, b, h - 0.025, h, 0.02, d - 0.01); books(P, a, b, h, g - 0.03, d); }
  };
  const north = z => (c, a, b, h0, h1, v0, v1) => flat(c, a, b, y + h0, y + h1, z + v0, z + v1), west = x => (c, a, b, h0, h1, v0, v1) => flat(c, x + v0, x + v1, y + h0, y + h1, a, b), east = x => (c, a, b, h0, h1, v0, v1) => flat(c, x - v1, x - v0, y + h0, y + h1, a, b), south = z => (c, a, b, h0, h1, v0, v1) => flat(c, a, b, y + h0, y + h1, z - v1, z - v0);

  // 北側長書牆，中間一段上半部是行星壁畫
  cases(north(z0), -10.3, 6.1, 0, 2.1, 18, 6, 0.36, 'shelfGrey', 'cream', (i, r) => i > 6 && i < 11 && r > 1); block(-10.3, 6.1, z0, z0 + 0.36, y, 2.1);
  { const a = -10.3 + 16.4 * 7 / 18, b = -10.3 + 16.4 * 11 / 18; flat('libBlue2', a, b, y + 0.74, y + 2.09, z0 + 0.02, z0 + 0.365); signs.push({ mural: 'planet', x: (a + b) / 2, y: y + 1.415, z: z0 + 0.372, ry: 0, w: b - a, h: 1.34 }); }
  // 西側：門兩旁的書架；東北角黃色書櫃與借還書櫃台
  cases(west(x0), 31.2, 33.6, 0, 1.95, 3, 6, 0.32); block(x0, x0 + 0.32, 31.2, 33.6, y, 1.95); cases(west(x0), 34.4, 36.8, 0, 1.95, 3, 6, 0.32); block(x0, x0 + 0.32, 34.4, 36.8, y, 1.95);
  cases(north(z0), 9.6, 12.9, 0.9, 2.2, 4, 3, 0.32, 'shelfYellow', 'shelfYellow'); box('shelfYellow', 9.6, 12.9, y, y + 0.85, z0, z0 + 0.45); for (let i = 1; i < 6; i++) flat('gold', 9.6 + i * 0.55, 9.61 + i * 0.55, y + 0.05, y + 0.8, z0 + 0.45, z0 + 0.454); flat('white', 6.6, 9.3, y + 0.6, y + 2, z0, z0 + 0.03); flat('steel', 6.55, 9.35, y + 0.56, y + 0.6, z0, z0 + 0.05);
  box('peachWood', 7.4, 11.4, y, y + 0.92, 29.75, 29.9); box('peachWood', 7.4, 7.55, y, y + 0.92, 29, 29.75); flat('white', 7.34, 11.46, y + 0.92, y + 0.97, 29.3, 29.98); block(7.34, 11.46, 29.3, 29.98, y, 0.97); for (const x of [8.5, 10.2]) monitor(x, y + 0.97, 29.55, N); flat('screen', 9.1, 9.5, y + 0.97, y + 1.12, 29.45, 29.75);
  for (const [x, z] of [[8, 30.5], [9.5, 30.3], [11, 30.6], [6.4, 34.3]]) { rod('dark', [x, y + 2.05, z], [x, y + 2.3, z], 0.28, 0.06); rod('gold', [x, y + 2.045, z], [x, y + 2.05, z], 0.26); bar('dark', [x, y + 2.3, z], [x, y + CEIL, z], 0.012); } // 黑色吊燈，內側金色
  // 雲朵狀的白色天花板
  for (const [x, z, r] of [[8.2, 30, 1.25], [9.9, 30.6, 1.1], [11.4, 30, 1.2], [6.6, 33.4, 1.25], [7.9, 34.2, 0.95], [-7.4, 33.4, 1.15], [-9.9, 34.6, 0.9], [-10.6, 30.4, 1]]) rod('white', [x, y + CEIL - 0.13 - (x * 10 % 3 === 0 ? 0.03 : 0), z], [x, y + CEIL - 0.03, z], r);

  // ---- 柱子：東側白柱配圓檯面；西側深藍幾何花紋柱，嵌著小書架 ----
  box('white', 6.3, 6.9, y, y + CEIL, 33.1, 33.7); rod('white', [6.6, y, 33.4], [6.6, y + 0.82, 33.4], 0.72); rod('marble', [6.6, y + 0.82, 33.4], [6.6, y + 0.87, 33.4], 0.76); block(6, 7.2, 32.8, 34, y, 0.87); box('white', 7.2, 9.4, y + 0.82, y + 0.87, 33.15, 33.6); box('white', 9.25, 9.4, y, y + 0.82, 33.15, 33.6); flat('peachWood', 7.3, 9.4, y + 1.15, y + 1.32, 33.6, 33.64); flat('peachWood', 7.3, 9.4, y + 0.87, y + 0.92, 33.6, 33.64); for (let i = 0; i < 9; i++) flat('gold', 7.3 + i * 0.255, 7.34 + i * 0.255, y + 0.92, y + 1.15, 33.605, 33.635);
  rod('libNavy', [-7.4, y, 33.4], [-7.4, y + CEIL, 33.4], 0.52); block(-7.85, -6.95, 32.95, 33.85, y, 2.9);
  for (let h = 0; h < 9; h++) for (let i = 0; i < 14; i++) { const q = i * N / 7 + (h % 2) * N / 14; if (Math.abs(Math.atan2(Math.sin(q - E), Math.cos(q - E))) < 0.5) continue; for (const s of [-1, 1]) beam(s > 0 ? 'white' : 'steelBlue', [-7.4 + 0.522 * Math.sin(q + s * 0.09), y + 0.2 + h * 0.31, 33.4 + 0.522 * Math.cos(q + s * 0.09)], [0.06, 0.24, 0.012], [0, q + s * 0.09, s * 0.55]); }
  cases(west(-6.97), 33.18, 33.62, 0.1, 2.3, 1, 7, 0.16, 'white', 'white');
  for (const [x, z] of [[-9.05, 39.35], [9.75, 39.35]]) { rod('white', [x, y + 0.3, z], [x, y + 2.62, z], 0.72); block(x - 0.62, x + 0.62, z - 0.62, z + 0.62, y, 2.7); for (let h = 0; h < 14; h++) for (let i = 0; i < 20; i++) { const q = i * N / 10 + (h % 2) * 0.157; if (Math.cos(q) > 0.45) continue; beam('blind', [x + 0.722 * Math.sin(q), y + 0.4 + h * 0.16, z + 0.722 * Math.cos(q)], [0.045, 0.12, 0.008], [0, q, h % 2 ? 0.5 : -0.5]); } } // 葉紋圓柱

  // ---- 弧牆：書架與兩面彩色玻璃磚 ----
  arcs.push({ color: 'white', x: CX, z: CZ, r: R - 0.06, from: -Q, to: Q, y0: y, y1: y + CEIL });
  const curved = (q0, q1, cols) => { for (let i = 0; i < cols; i++) { // 一格一個直立書架，順著弧度排
    const q = q0 + (q1 - q0) * (i + 0.5) / cols, w = (R - 0.4) * (q1 - q0) / cols, s = Math.sin(q), c = Math.cos(q), r = R - 0.08;
    const P = (k, a, b, h0, h1, v0, v1) => { const u = (a + b) / 2, v = r - (v0 + v1) / 2; beam(k, [CX + v * s + u * c, y + (h0 + h1) / 2, CZ + v * c - u * s], [b - a, h1 - h0, v1 - v0], [0, q, 0]); };
    cases(P, -w / 2, w / 2, 0.32, 2.6, 1, 6, 0.3);
  } };
  curved(-0.4, -0.31, 2); curved(-0.105, 0.105, 4); curved(0.31, 0.4, 2);
  for (const [q0, side] of [[-0.295, 0], [0.12, 1]]) {
    const n = 16, m = 13, dq = 0.175 / n, r = R - 0.12;
    for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) {
      const q = q0 + dq * (i + 0.5), h = 0.5 + (k + 0.5) * 0.155, t = Math.hypot(i / n - (side ? 0.45 : 0.75), k / m - 0.5) + (rnd() - 0.5) * 0.22, pal = side ? ['glassCream', 'glassLime', 'glassLilac', 'glassPurple'] : ['glassCream', 'glassLime', 'glassTeal', 'glassBlueB'];
      const c = pal[Math.max(0, Math.min(3, t * 5.2 | 0))]; beam(c, [CX + r * Math.sin(q), y + h, CZ + r * Math.cos(q)], [dq * r - 0.014, 0.141, 0.03], [0, q, 0]);
    }
    for (const q of [q0 - 0.004, q0 + 0.179]) beam('steel', [CX + r * Math.sin(q), y + 1.5, CZ + r * Math.cos(q)], [0.05, 2.1, 0.08], [0, q, 0]);
    arcs.push({ color: 'steel', x: CX, z: CZ, r: r + 0.03, from: q0, to: q0 + 0.175, y0: y + 0.45, y1: y + 2.54 });
  }
  // ---- 矮書櫃、圓弧台階座位、閱讀桌椅 ----
  const low = (a, b, z, h = 1.12) => { const n = Math.round((b - a) / 0.75); flat('white', a - 0.03, a, y, y + h + 0.03, z - 0.3, z + 0.3); flat('white', b, b + 0.03, y, y + h + 0.03, z - 0.3, z + 0.3); cases(north(z), a, b, 0.05, h, n, 3, 0.29, 'shelfGrey', 'white'); cases(south(z), a, b, 0.05, h, n, 3, 0.29, 'shelfGrey', 'white'); block(a - 0.03, b + 0.03, z - 0.3, z + 0.3, y, h); };
  low(-11.2, -8.4, 32.6); low(-10.8, -8.6, 35.6); low(-5.9, -4.4, 31.5); low(-5.9, -4.4, 33.4);
  for (const [r, h] of [[2, 0.5], [1.3, 0.7]]) { polys.push({ color: 'trunk', points: arcPoints(8.2, 38.6, r, E, N * 1.5), y0: y + 0.3, y1: y + h - 0.03 }, { color: 'libWood', points: arcPoints(8.2, 38.6, r, E, N * 1.5), y0: y + h - 0.03, y1: y + h }); block(8.2 - r * 0.7, 8.2 + r * 0.7, 38.6 - r * 0.7, 38.6, y, h); }
  for (const [x, z] of [[-1.8, 33.3], [2, 33.3]]) { rod('white', [x, y + 0.64, z], [x, y + 0.68, z], 0.62); rod('steel', [x, y, z], [x, y + 0.64, z], 0.05); rod('steel', [x, y + 0.012, z], [x, y + 0.04, z], 0.3); block(x - 0.45, x + 0.45, z - 0.45, z + 0.45, y, 0.68); for (let i = 0; i < 4; i++) { const q = i * E + 0.785, u = x + 0.95 * Math.cos(q), v = z + 0.95 * Math.sin(q); rod(['lime', 'orange', 'steelBlue', 'yellow'][i], [u, y + 0.02, v], [u, y + 0.4, v], 0.17, 0.19); } }

  // ---- 兩端的雙開玻璃門 ----
  for (const [X, z, s] of [[x0, doors[0], 1], [x1, doors[1], -1]]) {
    const D = (c, d0, d1, h0, h1, a, b) => flat(c, Math.min(X + s * d0, X + s * d1), Math.max(X + s * d0, X + s * d1), y + h0, y + h1, a, b);
    for (const q of [z - 0.7, z + 0.65]) D('maroon', -0.2, 0.03, 0, 2.95, q, q + 0.05); D('maroon', -0.2, 0.03, 2.25, 2.3, z - 0.7, z + 0.7); D('frosted', 0, 0.01, 2.3, 2.95, z - 0.65, z + 0.65);
    for (const k of [-1, 1]) { const q = z + k * 0.66; for (const [a, b] of [[0.05, 0.1], [0.58, 0.63]]) D('maroon', a, b, 0.02, 2.2, q - 0.02, q + 0.02); for (const h of [0.02, 1, 2.14]) D('maroon', 0.05, 0.63, h, h + 0.07, q - 0.02, q + 0.02); D('glass', 0.1, 0.58, 0.09, 2.14, q - 0.006, q + 0.006); }
  }

  // ---- 東門外的走廊：拱形氣窗、玻璃告示板、直式木匾、成排的冷氣室外機 ----
  {
    const X = x1 + 0.2, d = doors[1], A = (c, a, b, h0, h1, t0, t1) => flat(c, X + t0, X + t1, y + h0, y + h1, a, b);
    A('frost', d - 0.65, d + 0.65, 2.3, 2.95, 0, 0.012); A('steel', d - 0.7, d + 0.7, 2.24, 2.31, 0, 0.03);
    const P = (q, r, h = 2.32) => [X + 0.02, y + h + r * Math.sin(q), d + r * Math.cos(q) * 1.06];
    for (const [r, w] of [[0.6, 0.03], [0.46, 0.018]]) for (let i = 0; i < 14; i++) bar('white', P(i * N / 14, r), P((i + 1) * N / 14, r), w);
    for (const s of [-1, 1]) for (let i = 0; i < 10; i++) { const q = v => [X + 0.02, y + 2.32 + 0.44 * v, d + s * 0.4 * Math.sin(v * N) ]; bar('white', q(i / 10), q((i + 1) / 10), 0.018); }
    A('granite', d - 0.7, d + 0.7, 0, 0.025, 0, 0.4);
    A('steel', 31.72, 32.66, 0.28, 2.52, 0, 0.02); A('frosted', 31.74, 32.64, 0.3, 2.5, 0.02, 0.035); for (const z of [32.04, 32.34]) A('steel', z, z + 0.008, 0.3, 2.5, 0.035, 0.038);
    box('pinkTile', X, X + 0.12, y, y + 3.3, 29.45, 30.05); A('brickRed', 29.62, 29.88, 1.15, 2.3, 0.12, 0.15); signs.push({ text: '和仁圖書館', x: X + 0.155, y: y + 1.725, z: 29.75, ry: E, w: 0.24, h: 1.12, bg: '#7a3a2c', fg: '#15100e', vertical: true, fine: true });
    flat('lightGreen', X + 0.1, X + 0.5, y + 2.5, y + 2.68, 29.3, 29.34); bar('steel', [X + 0.3, y + 2.68, 29.32], [X + 0.3, y + 3.28, 29.32], 0.015);
    for (const z of [28.5, 25.6, 22.7, 19.8]) { // 冷氣室外機掛在窗戶上方
      A('cream', z - 0.45, z + 0.45, 2.42, 3.05, 0.1, 0.48); for (let k = 0; k < 9; k++) A('steel', z - 0.4, z + 0.12, 2.48 + k * 0.06, 2.495 + k * 0.06, 0.48, 0.488); A('dark', z + 0.18, z + 0.4, 2.5, 2.98, 0.48, 0.486);
      for (const s of [-0.35, 0.3]) { A('steel', z + s, z + s + 0.04, 2.38, 2.42, 0, 0.5); bar('steel', [X, y + 2.1, z + s + 0.02], [X + 0.46, y + 2.38, z + s + 0.02], 0.025); } bar('white', [X + 0.05, y + 2.6, z + 0.52], [X + 0.05, y + 0.1, z + 0.52], 0.03);
    }
  }
}
