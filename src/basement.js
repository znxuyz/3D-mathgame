// 中棟地下室：從川堂兩側（教務處、總務處旁）與輔導室旁的樓梯都能走下來。南端挑高到一樓天花板，弧牆上的玻璃磚把光帶進來。
// 位置與挑高依學校老師說明；學校簡章寫明「地下室桌球教室」，舞蹈社、流行舞社也在地下室上課，所以放桌球桌、留出舞蹈用的木地板。
// 大廳的範圍、柱子、燈、材質、球桌張數與擺法沒有照片，都是推測。
const Y = -2.7, X0 = -15.3, X1 = 16.1, V0 = -12.3, V1 = 13.1, S0 = -10, S1 = 10.7, N0 = 6.7, HALL = 11.3, VOID = 29.7;
const CX = 0.4, CZ = 25.2, R = 17, Q = 0.475, STEP = 0.25;
const arcZ = (x, r = R) => Math.abs(x - CX) < r * Math.sin(Q) ? CZ + Math.sqrt(r * r - (x - CX) ** 2) : 40.1;
const slices = Array.from({ length: Math.round((S1 - S0) / STEP) + 1 }, (_, i) => Math.min(S1, S0 + i * STEP)).filter((x, i, a) => !i || x > a[i - 1]);

// 玩家可以走到地面以下的範圍 [x0, x1, z0, z1]，以及草地要挖掉的外框
export const PITS = [[X0, X1, N0, VOID], [X0, V0, VOID, 32.6], [-16.5, -12.5, 32.6, 36.4], [V0, V1, VOID, 37.15], [S0, S1, 37.15, 40], [V1, X1, VOID, 34.6], ...slices.slice(1).map((b, i) => [slices[i], b, 40, Math.min(arcZ(slices[i], 16.9), arcZ(b, 16.9))])];
export const groundHole = arcPoints => [[X0, N0], [X1, N0], [X1, 34.7], [V1, 34.7], [V1, 37.15], [S1, 37.15], [S1, 40.1], ...arcPoints(CX, CZ, 16.95, -Q, Q).sort((a, b) => b[0] - a[0]), [S0, 40.1], [S0, 37.15], [V0, 37.15], [V0, 36.4], [-16.5, 36.4], [-16.5, 32.6], [X0, 32.6]];
export const gardenEdge = put => { put(-16.7, V0 - 0.2, 36.6); put(V0 - 0.2, S0, 37.35); put(S1, V1 + 0.2, 37.35); put(V1 + 0.2, 16.3, 36); slices.slice(1).forEach((b, i) => put(slices[i], b, Math.max(arcZ(slices[i]), arcZ(b)) + 0.12)); };

// 南端兩側各有一道台階往上，通到戶外弧牆兩旁的黑色鐵門。m 是門的中線，a..b 是台階的左右
export const EXITS = [{ m: -8.7, a: -9.93, b: -7.5 }, { m: 9.4, a: 8.2, b: 10.63 }];
const RISE = -Y / 16, RUN = 0.28, LAND = 38.8, HALFDOOR = 0.7, DOOR = 2.1;

function exitStairs({ box, flat, rod, door }) {
  for (const { m, a, b } of EXITS) {
    box('concrete', a, b, Y, 0, LAND, 40.2); flat('steel', a, b, 0, 0.012, LAND, LAND + 0.05);
    for (let i = 1; i < 16; i++) { const z = LAND - (16 - i) * RUN, h = Y + i * RISE; box('stepGrey', a, b, Y, h, z, z + RUN); flat('steel', a, b, h, h + 0.012, z, z + 0.04); }
    const z0 = LAND - 15 * RUN, hall = m < 0 ? b : a, wall = m < 0 ? a : b;
    for (const [x, end] of [[hall, 39.95], [wall, LAND]]) { // 兩側不鏽鋼扶手；靠大廳那側沿平台圍到牆邊
      const q = x + (x === a ? 0.05 : -0.05), path = [[q, Y + RISE + 0.88, z0], [q, 0.88, LAND], ...(end > LAND ? [[q, 0.88, end]] : [])];
      for (const d of [0, -0.42]) path.slice(1).forEach((p, i) => rod('stainless', [path[i][0], path[i][1] + d, path[i][2]], [p[0], p[1] + d, p[2]], 0.024));
      for (let i = 1; i <= 16; i += 3) { const z = z0 + (i - 0.5) * RUN; rod('stainless', [q, Y + i * RISE, z], [q, Y + (i + 0.5) * RISE + 0.88, z], 0.018); }
      for (let i = 1; i < 16; i++) box(null, q - 0.03, q + 0.03, Y, Y + i * RISE + 0.9, z0 + (i - 1) * RUN, z0 + i * RUN);
      if (end > LAND) { box(null, q - 0.03, q + 0.03, Y, 0.9, LAND, end); rod('stainless', [q, 0, end - 0.05], [q, 0.88, end - 0.05], 0.018); }
    }
    // 門洞四周的牆、門框、對開的黑色鐵門
    const [w0, w1] = m < 0 ? [S0, -7.3] : [8.1, S1];
    for (const [c, z, q, lo] of [['wall', 40, 40.15, Y], ['whiteTile', 40.15, 40.2, 0]]) { box(c, w0, m - HALFDOOR, lo, 3.9, z, q); box(c, m + HALFDOOR, w1, lo, 3.9, z, q); box(c, m - HALFDOOR, m + HALFDOOR, DOOR, 3.9, z, q); }
    for (const x of [m - HALFDOOR, m + HALFDOOR - 0.04]) flat('dark', x, x + 0.04, 0, DOOR, 39.98, 40.23); flat('dark', m - HALFDOOR, m + HALFDOOR, DOOR - 0.04, DOOR, 39.98, 40.23);
    for (const s of [-1, 1]) door({ x: m + s * (HALFDOOR - 0.04), z: 40.18, y: 0, w: HALFDOOR - 0.045, h: DOOR - 0.05, dir: [-s, 0], into: [0, 1], swing: 1.75, style: 'iron', pair: `basement${m}`, open: false });
    flat('white', m - 0.3, m + 0.3, 3.0, 3.06, 39.3, 39.42); flat('lamp', m - 0.28, m + 0.28, 2.98, 3.0, 39.31, 39.41); flat('steel', m - 0.01, m + 0.01, 3.06, 3.9, 39.35, 39.37);
  }
}

export function buildBasement({ box, arcs, top, rod, door }) {
  const flat = (c, ...v) => box(c, ...v, false), wall = (a, b, c, d, h = 0) => box('wall', a, b, Y, h, c, d);
  // ---- 地板 ----
  for (const [a, b, c, d] of [[X0 - 0.2, X1 + 0.2, N0 - 0.2, VOID], [V0 - 0.2, V1 + 0.2, VOID, 37.15], [-16.6, V0 - 0.2, VOID, 36.6], [S0, S1, 37.15, 40]]) box('concrete', a, b, Y - 0.3, Y, c, d);
  slices.slice(1).forEach((b, i) => box('concrete', slices[i], b, Y - 0.3, Y, 40, Math.max(arcZ(slices[i]), arcZ(b))));
  // ---- 大廳四周的牆、天花板、柱子與燈 ----
  wall(X0 - 0.2, X0, N0 - 0.2, VOID + 0.2); wall(X1, X1 + 0.2, N0 - 0.2, VOID + 0.2); wall(X0, -8.05, N0 - 0.2, N0); wall(8.85, X1, N0 - 0.2, N0);
  wall(-11.9, 12.7, HALL - 0.2, HALL); wall(X0 - 0.2, X0, VOID + 0.2, 32.6); wall(-16.5, X0 - 0.2, 32.4, 32.6); box('slab', -16.6, -16.5, Y, 0.9, 32.4, 36.6); box('concrete', V1, X1 + 0.2, Y - 0.3, Y, VOID, 34.7); wall(X1, X1 + 0.2, VOID, 32.7); wall(V1, V1 + 0.2, VOID, VOID + 0.2); flat('white', V1 + 0.2, X1, -0.03, 0, VOID, 32.7); flat('steel', 14.1, 15.3, -0.1, -0.03, 31.05, 31.35); flat('lamp', 14.12, 15.28, -0.125, -0.1, 31.15, 31.25); // 電梯廳（位置依一樓電梯往下推）
 
  for (const [a, b, c, d] of [[X0, X1, HALL, VOID], [X0, -11.9, N0, HALL], [12.7, X1, N0, HALL], [X0, V0 - 0.2, VOID, 32.6]]) flat('white', a, b, -0.03, 0, c, d);
  for (const x of [-12.4, -4.6, 5.7, 13.2]) for (const z of [17, 23.2, 29.4]) { box('wall', x - 0.25, x + 0.25, Y, 0, z - 0.25, z + 0.25); flat('dark', x - 0.26, x + 0.26, Y, Y + 0.1, z - 0.26, z + 0.26); }
  for (const z of [17, 23.2, 29.4]) flat('white', X0, X1, -0.4, -0.03, z - 0.15, z + 0.15); // 柱子之間的樑
  for (const x of [-12.4, -4.6, 5.7, 13.2]) flat('white', x - 0.15, x + 0.15, -0.36, -0.03, HALL, VOID);
  for (const x of [-10.4, -6.6, -1.4, 2.5, 7.6, 11.3]) for (const z of [14, 20.1, 26.3]) { flat('steel', x - 0.62, x + 0.62, -0.1, -0.03, z - 0.15, z + 0.15); for (const q of [-0.07, 0.07]) flat('lamp', x - 0.6, x + 0.6, -0.125, -0.1, z + q - 0.02, z + q + 0.02); }
  for (const [a, b, c, d] of [[X0, X0 + 0.02, N0, 32.4], [X1 - 0.02, X1, N0, VOID], [-11.9, 12.7, HALL, HALL + 0.02], [V1 + 0.2, V1 + 0.22, VOID, 32.7], [X1 - 0.02, X1, VOID, 32.7], [V0, V0 + 0.03, VOID, 37.13], [V1 - 0.03, V1, VOID, 37.13], [V0, S0, 37.11, 37.13], [S1, V1, 37.11, 37.13], [S0 + 0.07, S0 + 0.09, 37.13, 40], [S1 - 0.09, S1 - 0.07, 37.13, 40]]) flat('dark', a, b, Y, Y + 0.1, c, d); // 踢腳
  arcs.push({ color: 'dark', x: CX, z: CZ, r: 16.88, from: -Q, to: Q, y0: Y, y1: Y + 0.1 });
  for (const [x, z] of [[-13.8, 9], [-13.8, 15], [14.6, 9], [14.6, 15], [-13.9, 31.2]]) flat('lamp', x - 0.12, x + 0.12, -0.08, -0.03, z - 0.6, z + 0.6);
  // ---- 挑高的南端：兩側牆、北側上半（一樓的牆與大辦公室的窗）----
  wall(V0 - 0.2, V0, VOID + 0.2, 37.35); wall(V1, V1 + 0.2, VOID + 0.2, 37.35); flat('wall', V0, V0 + 0.02, Y, top, VOID, 37.15); flat('wall', V1 - 0.02, V1, Y, top, VOID, 37.15);
  flat('wall', V0, V1, 0, top, VOID, VOID + 0.02);
  for (const c of [-2.85, 0.55, 3.95]) { flat('frosted', c - 0.875, c + 0.875, 1.45, 3.75, VOID + 0.02, VOID + 0.03); for (let i = 0; i <= 4; i++) flat('cream', c - 0.905 + i * 0.4375, c - 0.845 + i * 0.4375, 1.42, 3.78, VOID + 0.03, VOID + 0.07); for (const h of [1.42, 2, 2.6, 3.3, 3.72]) flat('cream', c - 0.905, c + 0.905, h, h + 0.06, VOID + 0.03, VOID + 0.075); }
  // ---- 桌球桌（2.74 × 1.525 公尺、高 0.76）與舞蹈用的木地板 ----
  for (const x of [-8.5, 9.4]) for (const z of [20, 26]) {
    const h = Y + 0.76, L = 1.37, W = 0.7625;
    box('swingBlue', x - L, x + L, h - 0.03, h, z - W, z + W);
    for (const [a, b, c, d] of [[-L, L, -W, -W + 0.02], [-L, L, W - 0.02, W], [-L, -L + 0.02, -W, W], [L - 0.02, L, -W, W], [-L, L, -0.002, 0.002]]) flat('white', x + a, x + b, h, h + 0.012, z + c, z + d);
    flat('screen', x - 0.006, x + 0.006, h + 0.012, h + 0.14, z - W - 0.15, z + W + 0.15); flat('white', x - 0.009, x + 0.009, h + 0.14, h + 0.1525, z - W - 0.15, z + W + 0.15);
    for (const q of [-1.05, -0.35, 0.35, 1.05]) for (const r of [-0.6, 0.6]) flat('dark', x + q - 0.02, x + q + 0.02, Y, h - 0.03, z + r - 0.02, z + r + 0.02);
    for (const q of [-0.7, 0.7]) for (const r of [-0.6, 0.6]) flat('dark', x + q - 0.35, x + q + 0.35, Y + 0.2, Y + 0.23, z + r - 0.015, z + r + 0.015);
    box(null, x - L, x + L, Y, h - 0.03, z - W, z + W);
  }
  flat('oakFloor', -7.2, 7.9, Y, Y + 0.015, 30.6, 39.2);
  exitStairs({ box, flat, rod, door });
  // ---- 弧牆：外牆在 outdoor.js，這裡是室內那一面 ----
  for (const [a, b] of [[V0, S0], [S1, V1]]) { wall(a, b, 37.15, 37.35); flat('wall', a, b, 0, top, 37.13, 37.15); }
  for (const s of [-1, 1]) { const x = s < 0 ? S0 : S1; box('wall', Math.min(x, x + s * 0.2), Math.max(x, x + s * 0.2), Y, 0, 37.35, 40.2); flat('wall', Math.min(x, x - s * 0.07), Math.max(x, x - s * 0.07), Y, top, 37.13, 40); const e = s < 0 ? -7.36 : 8.06; box('wall', e, e + 0.1, Y, top, 40, 40.3); }
  arcs.push({ color: 'wall', x: CX, z: CZ, r: 16.9, from: -Q, to: Q, y0: Y, y1: top });
  for (const [a, b] of [[-0.44, -0.27], [0.27, 0.44]]) arcs.push({ color: 'glassLight', x: CX, z: CZ, r: 16.87, from: a, to: b, y0: 0.75, y1: 3.75 }, { color: 'tile', x: CX, z: CZ, r: 16.85, from: a, to: b, y0: 0.67, y1: 0.75 });
  for (let i = 0; i < 48; i++) { // 弧牆的碰撞
    const p = [i, i + 1].map(k => { const q = -Q + 2 * Q * k / 48; return [CX + 16.95 * Math.sin(q), CZ + 16.95 * Math.cos(q)]; });
    box(null, Math.min(p[0][0], p[1][0]), Math.max(p[0][0], p[1][0]), Y, top, Math.min(p[0][1], p[1][1]) - 0.05, Math.max(p[0][1], p[1][1]) + 0.1);
  }
}
