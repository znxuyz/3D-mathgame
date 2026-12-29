import { vehicles } from './car.js';

// AI 中心（AI 與 AR 擴增實境英語科技學習中心），依現場照片重建。
// 區域座標：u 沿中軸，由屋頂尖端往建築後方；v 朝停車場為正。平面是左右對稱的扇形。
const TIP = [59.2, -31], AXIS = 0.413; // 尖端位置與中軸角度（由衛星圖量得；屋頂連同後方外凸的部分，全長約 29 公尺）
const FRONT = 8.6, BACK = 25.6, W0 = 2.7, W1 = 9, PHI = Math.atan2(W1 - W0, BACK - FRONT), LEN = Math.hypot(W1 - W0, BACK - FRONT);
const BAYS = 12, BAY = LEN / BAYS;
const ceil = (u, v) => 5.4 - 0.085 * u + 0.24 * Math.abs(v); // 屋頂中間低、兩側高
const half = u => W0 + (u - FRONT) * Math.tan(PHI);           // 牆到中軸的距離

// 區域座標換成校園座標，給傳送點與測試使用
export const aiPoint = (u, v) => [TIP[0] + u * Math.cos(AXIS) - v * Math.sin(AXIS), TIP[1] + u * Math.sin(AXIS) + v * Math.cos(AXIS)];

export function buildAiCenter({ boxes, polys, signs, trees, rod, beam, bar, door }) {
  const P = aiPoint;
  const at = (u, y, v) => { const [x, z] = P(u, v); return [x, y, z]; };
  // 以 (u0, v0) 為原點、轉 turn 角度的座標系：回傳畫方塊與貼牌子的函式
  const frame = (u0, v0, turn) => {
    const c = Math.cos(turn), s = Math.sin(turn), go = (a, b) => [u0 + a * c - b * s, v0 + a * s + b * c];
    const put = (color, a0, a1, y0, y1, b0, b1) => beam(color, at(go((a0 + a1) / 2, (b0 + b1) / 2)[0], (y0 + y1) / 2, go((a0 + a1) / 2, (b0 + b1) / 2)[1]), [a1 - a0, y1 - y0, b1 - b0], [0, -(AXIS + turn), 0]);
    put.go = go;
    // face：牌子面向的方向（0 = +b、1 = −b、2 = −a、3 = +a）
    put.sign = (a, y, b, face, props) => { const [x, z] = P(...go(a, b)); signs.push({ x, y, z, ry: -(AXIS + turn) + [0, Math.PI, -Math.PI / 2, Math.PI / 2][face], fine: true, ...props }); };
    return put;
  };
  const block = (u, v, r, h) => { const [x, z] = P(u, v); boxes.push({ color: null, solid: true, x0: x - r, x1: x + r, y0: 0, y1: h, z0: z - r, z1: z + r }); };
  const wall = (p, q, h = 5, r = 0.14) => { const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.25); for (let i = 0; i <= n; i++) block(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, r, h); };
  const plate = (color, pts, lo, hi) => polys.push({ color, points: pts.map(q => P(...q)), y0: pts.map((q, i) => typeof lo === 'function' ? lo(...q) : lo), y1: pts.map(q => typeof hi === 'function' ? hi(...q) : hi) });
  const B = frame(0, 0, 0), side = s => frame(FRONT, W0 * s, PHI * s);

  // 屋頂：兩片斜面在中軸相接，尖端與後方兩角是圓弧
  for (const s of [1, -1]) {
    const lid = [[0.4, 0], [0.5, 0.16], [0.95, 0.36], [26.2, 9.9], [27, 10.1], [27.5, 9.8], [27.75, 9.2], [29.4, 0]].map(([u, v]) => [u, v * s]);
    plate('soffit', lid, ceil, (u, v) => ceil(u, v) + 0.05);
    plate('fascia', lid, (u, v) => ceil(u, v) + 0.05, (u, v) => ceil(u, v) + 0.42);
    plate('cream', [[FRONT + 0.1, 0], [BACK - 0.1, 0], [BACK - 0.1, (W1 - 0.1) * s], [FRONT + 0.1, (W0 - 0.1) * s]], (u, v) => ceil(u, v) - 0.06, (u, v) => ceil(u, v) - 0.02);
    for (const u of [12.2, 15.6, 19, 22.4]) { // 往兩側升高的橫樑
      const v = half(u) - 0.2;
      plate('cream', [[u - 0.13, 0.2 * s], [u + 0.13, 0.2 * s], [u + 0.13, v * s], [u - 0.13, v * s]], (a, b) => ceil(a, b) - 0.5, (a, b) => ceil(a, b) - 0.07);
    }
  }
  bar('creamOut', at(FRONT + 0.1, ceil(FRONT, 0) - 0.3, 0), at(BACK - 0.1, ceil(BACK, 0) - 0.3, 0), 0.44); // 中央脊樑

  // 地面：抿石子步道、入口磨石子、木紋地板、地面投影區
  plate('pebble', [[0.8, 0], [2.2, -2.2], [FRONT, -4], [BACK + 1.6, -10.4], [BACK + 3.2, 0], [BACK + 1.6, 10.4], [FRONT, 4], [2.2, 2.2]], -0.1, 0.03);
  plate('granite', [[FRONT, -W0], [11.8, -half(11.8)], [11.8, half(11.8)], [FRONT, W0]], 0, 0.045);
  plate('vinylWood', [[11.8, -half(11.8)], [BACK, -W1], [BACK, W1], [11.8, half(11.8)]], 0, 0.045);
  B('floorWhite', 12, 17, 0.03, 0.06, -2.3, 2.3);

  // 兩側長牆：13 根藍白相間的板柱，中間 12 格窗
  for (const s of [1, -1]) {
    const F = side(s), o = (a, b) => s > 0 ? [a, b] : [-b, -a]; // o：由牆面往外的距離
    const W = (c, a0, a1, y0, y1, p, q) => F(c, a0, a1, y0, y1, ...o(p, q));
    wall([FRONT, W0 * s], [BACK, W1 * s], 5, 0.2);
    for (let i = 0; i <= BAYS; i++) {
      const a = i * BAY, u = FRONT + a * Math.cos(PHI), h = ceil(u, half(u)) + 0.02;
      W(i % 2 ? 'white' : 'aiBlue', a - 0.15, a + 0.15, 0, h, 0, 0.42);
      W('cream', i ? a - 0.17 : 0.3, i ? a + 0.17 : 0.5, 0, h, -0.5, -0.02); // 第一根縮到正面牆內側
      if (i % 6 === 0) { const [lu, lv] = F.go(a, 0.52 * s); rod('dark', at(lu, 2, lv), at(lu, 2.5, lv), 0.075); W('dark', a - 0.03, a + 0.03, 2.2, 2.3, 0.42, 0.5); }
      if (i === BAYS) continue;
      const m = a + BAY / 2, l = a + 0.15, r = a + BAY - 0.15, top = ceil(FRONT + m * Math.cos(PHI), half(FRONT + m * Math.cos(PHI)));
      W('creamOut', l, r, 0, 0.95, -0.12, 0.02);
      if (i % 2) W('frost', l, r, 0.95, 2.1, -0.06, 0);
      else { W('frostGrey', l, r, 0.95, 2.1, -0.06, 0); for (const x of [l, m - 0.03, r - 0.06]) W('white', x, x + 0.06, 0.95, 2.1, 0, 0.05); W('white', l, r, 0.95, 1.01, 0, 0.05); }
      W('frost', l, r, 2.1, 3.3, -0.06, 0); W('glass', l, r, 3.3, 3.95, -0.05, -0.01); W('frost', l, r, 3.95, top, -0.06, 0);
      for (const y of [2.1, 2.7, 3.3, 3.95]) W('white', l, r, y - 0.03, y + 0.03, 0, 0.05);
      W('white', l, l + 0.05, 0.95, top, 0, 0.04); W('white', r - 0.05, r, 0.95, top, 0, 0.04);
      W('cream', l, r, 0.04, 0.95, -0.2, -0.12); W('blind', l + 0.02, r - 0.02, 0.95, 3.28, -0.14, -0.1); W('cream', l, r, 3.95, top, -0.14, -0.08);
      if (s < 0 && i > 6) { W('greenWall', l, r, 0.4, 2.35, -0.17, -0.14); W('cabinet', l, r, 0.05, 0.4, -0.23, -0.2); W('greenWall', a - 0.17, a + 0.17, 0.05, 2.35, -0.51, -0.5); }
    }
  }

  // 正面：藍牆、雙開玻璃門（打開）、氣窗、招牌、公布欄、春聯
  const D = 0.95;
  for (const s of [1, -1]) {
    const v0 = s > 0 ? D : -W0, v1 = s > 0 ? W0 : -D;
    plate('aiBlue', [[FRONT - 0.1, v0], [FRONT + 0.1, v0], [FRONT + 0.1, v1], [FRONT - 0.1, v1]], 0, ceil);
    const skin = (a, b, lo) => plate('cream', [[FRONT + 0.1, a], [FRONT + 0.13, a], [FRONT + 0.13, b], [FRONT + 0.1, b]], lo, ceil);
    skin(v0, v1, 0); skin(0, D * s, 3.72);
    wall([FRONT, D * s + 0.1 * s], [FRONT, W0 * s]);
    plate('aiBlue', [[FRONT - 0.1, 0], [FRONT + 0.1, 0], [FRONT + 0.1, D * s], [FRONT - 0.1, D * s]], 3.7, ceil);
    const [hx, hz] = P(FRONT + 0.04, D * s - 0.07 * s), n = [Math.cos(AXIS), Math.sin(AXIS)];
    door({ x: hx, z: hz, y: 0.05, w: 0.87, h: 2.27, dir: [Math.sin(AXIS) * s, -Math.cos(AXIS) * s], into: [-n[0], -n[1]], swing: 1.45, style: 'ai', pair: 'ai' }); // 雙開玻璃門，往外開
  }
  B('frostGrey', FRONT - 0.03, FRONT + 0.03, 2.4, 3, -D, D); B('glass', FRONT - 0.03, FRONT + 0.03, 3, 3.65, -D, D);
  for (const y of [2.33, 2.98, 3.63]) B('white', FRONT - 0.06, FRONT + 0.06, y, y + 0.07, -D, D);
  for (const v of [-D, D - 0.07]) B('white', FRONT - 0.06, FRONT + 0.06, 0, 3.7, v, v + 0.07);
  for (const v of [-0.47, -0.03, 0.41]) B('white', FRONT - 0.05, FRONT + 0.05, 2.4, 3, v, v + 0.06);
  B('white', FRONT - 0.13, FRONT - 0.11, 2.05, 3.85, 1.25, 2.2); B.sign(FRONT - 0.14, 2.95, 1.725, 2, { image: 'assets/ai-sign.jpg', w: 0.93, h: 1.78 });
  B('yellow', FRONT - 0.13, FRONT - 0.1, 1.25, 1.75, 1.25, 2.15); for (const v of [1.42, 1.74]) B('white', FRONT - 0.145, FRONT - 0.13, 1.3, 1.65, v, v + 0.26);
  B.sign(FRONT - 0.13, 1.6, -1.2, 2, { text: '春', vertical: true, w: 0.22, h: 0.7, bg: '#c8202a', fg: '#26180c' });
  for (const v of [-1.35, 1.35]) block(FRONT - 0.1, v * 1.1, 0.1, 0.1);

  // 尖端下的三根斜柱與圓形石座
  rod('pebble', at(3.7, 0, 0), at(3.7, 0.4, 0), 1.25); block(3.7, 0, 0.95, 3);
  for (const [u0, v0, u1, v1] of [[3.1, 0.3, 3.3, 0.55], [3.8, -0.35, 4.7, -0.5], [4.3, 0.35, 5.8, 0.5]]) rod('white', at(u0, 0.38, v0), at(u1, ceil(u1, v1) + 0.03, v1), 0.2);

  // 後牆：往中央降低的高窗、兩道窄窗、時鐘
  for (const s of [1, -1]) {
    const q = v => v * s, R = (c, u0, u1, y0, y1, p, r) => B(c, u0, u1, y0, y1, Math.min(q(p), q(r)), Math.max(q(p), q(r)));
    const band = (c, u0, u1, v0, v1, lo, hi) => plate(c, [[u0, q(v0)], [u1, q(v0)], [u1, q(v1)], [u0, q(v1)]], lo, hi);
    const sill = (u, v) => ceil(BACK, v) - 1.05, head = (u, v) => ceil(BACK, v) - 0.4;
    band('aiBlue', BACK, BACK + 0.12, 0, W1, head, ceil); band('aiBlue', BACK, BACK + 0.12, 1.35, W1, 0, sill); R('aiBlue', BACK, BACK + 0.12, 0, 2.5, 0, 0.7);
    band(s < 0 ? 'greenWall' : 'cream', BACK - 0.04, BACK, 1.35, W1, 0.4, sill); band('cream', BACK - 0.04, BACK, 0, W1, head, ceil); R('cream', BACK - 0.04, BACK, 0, 2.5, 0, 0.7);
    if (s < 0) R('cabinet', BACK - 0.05, BACK - 0.04, 0.05, 0.4, 1.35, W1);
    band('glass', BACK + 0.04, BACK + 0.07, 0.7, W1, sill, head); R('frostGrey', BACK + 0.04, BACK + 0.08, 0.1, 2.05, 0.7, 1.35);
    for (const v of [0.7, 1.35, 3.25, 5.15, 7.05, 8.8]) R('white', BACK + 0.02, BACK + 0.1, sill(0, v) - 0.02, head(0, v) + 0.03, v - 0.03, v + 0.03);
    wall([BACK + 0.05, 0], [BACK + 0.05, q(W1)]);
    for (const v of [2.6, 4.6].slice(0, s < 0 ? 2 : 0)) { R('white', BACK - 0.3, BACK - 0.05, 2.95 + (v - 2.6) * 0.24, 3.25 + (v - 2.6) * 0.24, v, v + 1.1); } // 冷氣
  }
  rod('white', at(BACK - 0.05, 2.3, 0), at(BACK - 0.09, 2.3, 0), 0.22); B('dark', BACK - 0.1, BACK - 0.09, 2.29, 2.45, -0.012, 0.012); B('dark', BACK - 0.1, BACK - 0.09, 2.29, 2.31, 0, 0.12);

  // 六角桌與圓凳
  const desk = (u, v, turn, k) => {
    const F = frame(u, v, turn), c = k % 2 ? 'deskBlue' : 'deskYellow';
    for (let i = 0; i < 3; i++) frame(u, v, turn + i * Math.PI / 3)(c, -0.18, 0.18, 0.7, 0.74, -0.31, 0.31);
    F('steelBlue', -0.22, 0.22, 0.55, 0.69, -0.19, 0.19); F('dark', -0.19, 0.19, 0.58, 0.67, -0.2, -0.19);
    for (const a of [-0.24, 0.2]) { F('steelBlue', a, a + 0.04, 0.05, 0.6, -0.05, 0.05); F('steelBlue', a, a + 0.04, 0.05, 0.1, -0.25, 0.25); }
    const [su, sv] = F.go(0, -0.42), G = frame(su, sv, turn), seat = k % 2 ? 'steelBlue' : 'desk';
    for (const t of [0, Math.PI / 4]) frame(su, sv, turn + t)(seat, -0.14, 0.14, 0.44, 0.5, -0.14, 0.14);
    for (const a of [-1, 1]) for (const b of [-1, 1]) G('steel', a * 0.13 - 0.013, a * 0.13 + 0.013, 0.05, 0.45, b * 0.13 - 0.013, b * 0.13 + 0.013);
    G('steel', -0.13, 0.13, 0.16, 0.18, -0.13, -0.11); G('steel', -0.13, 0.13, 0.16, 0.18, 0.11, 0.13);
    block(u, v, 0.26, 0.74); block(su, sv, 0.13, 0.5);
  };
  // 停車場側：世界地標大圖、長檯面、置物箱、一排桌子
  const M = side(1), wallAt = (s, a, d) => side(s).go(a, -d * s); // 距牆 d 公尺的位置
  M('white', 4.25 * BAY, 10.75 * BAY, 0.78, 3.02, -0.56, -0.52); M.sign(7.5 * BAY, 1.9, -0.575, 1, { image: 'assets/ai-mural.jpg', w: 6.5 * BAY, h: 6.5 * BAY * 372 / 1664 });
  M.sign(3.15 * BAY, 2.15, -0.56, 1, { text: 'AI 與 AR 擴增實境\n英語科技學習中心', w: 1.9, h: 1.05, bg: '#39404c', fg: '#ffffff' });
  M('white', 3.2 * BAY, 11 * BAY, 0.72, 0.77, -1.1, -0.56); for (let i = 0; i < 8; i++) M('steel', (3.3 + i * 1.09) * BAY, (3.3 + i * 1.09) * BAY + 0.05, 0.05, 0.72, -1.05, -0.62);
  for (let i = 0; i < 9; i++) { const a = (3.5 + i * 0.82) * BAY; M(['mural', 'trunk', 'cyan'][i % 3], a, a + 0.6, 0.05, 0.45 + (i % 2) * 0.1, -0.98, -0.62); if (i % 3 !== 1) { M('paleBlue', a + 0.1, a + 0.5, 0.77, 1, -0.95, -0.65); M('cabinet', a + 0.08, a + 0.52, 1, 1.04, -0.97, -0.63); } else M('wood', a, a + 0.45, 0.77, 0.97, -0.95, -0.62); }
  wall(M.go(3.2 * BAY, -0.8), M.go(11 * BAY, -0.8), 0.77, 0.24);
  for (let i = 0; i < 11; i++) desk(...wallAt(1, (3.7 + i * 0.66) * BAY, 1.5), PHI, i);
  // 接待櫃臺：木紋弧形檯面
  const arc = [[9.35, 1.9], [9.5, 1.35], [9.95, 0.95], [10.5, 0.9], [10.95, 1.2], [11.15, 1.75], [11.2, 2.5]].map(([u, v]) => [u + 0.3, v + 0.35]), R = frame(0.3, 0.35, 0);
  arc.slice(1).forEach((q, i) => { const p = arc[i], L = Math.hypot(q[0] - p[0], q[1] - p[1]), F = frame(p[0], p[1], Math.atan2(q[1] - p[1], q[0] - p[0])); F('greyWood', -0.1, L + 0.1, 0.05, 0.72, -0.03, 0.03); F('greyWood', -0.14, L + 0.14, 0.72 + i * 0.0015, 0.77 + i * 0.0015, -0.3, 0.3); wall(p, q, 0.77, 0.2); });
  R('screen', 10.6, 10.64, 0.85, 1.2, 1.7, 2.25); R('mural', 10.59, 10.6, 0.88, 1.17, 1.73, 2.22); R('greyWood', 10.4, 10.9, 0.68, 0.72, 1.5, 2.4); R('dark', 9.9, 10.35, 0.42, 0.48, 1.7, 2.15); R('dark', 9.88, 9.93, 0.55, 1.05, 1.72, 2.13); R('dark', 10.1, 10.15, 0.05, 0.42, 1.9, 1.95); R('white', 10.9, 11.25, 0.77, 1.02, 1.5, 1.9);
  for (let i = 0; i < 4; i++) R('pinkRack', 9.75, 10.4, 0.15 + i * 0.17, 0.18 + i * 0.17, 0.5, 0.75); for (const u of [9.77, 10.36]) for (const v of [0.52, 0.71]) R('dark', u, u + 0.03, 0.05, 0.75, v, v + 0.03);
  for (const [i, v] of [[0, -0.75], [1, 0], [2, 3]]) desk(12.4, v, -Math.PI / 2, i);
  const [fu, fv] = wallAt(1, 3.1 * BAY, 1.35); rod('deskBlue', at(fu, 0.05, fv), at(fu, 0.09, fv), 0.2); rod('white', at(fu, 0.05, fv), at(fu, 1, fv), 0.02); rod('white', at(fu - 0.06, 1.1, fv), at(fu + 0.06, 1.1, fv), 0.2); // 立扇

  // 對側：飲水機、活動布條、直立螢幕、耳機架、大型觸控螢幕、推車
  const N = side(-1), shift = k => { const T = (c, a0, a1, ...v) => N(c, a0 + k, a1 + k, ...v); T.go = (a, b) => N.go(a + k, b); return T; }; // 這一側往室內為正，shift：沿牆往後移 k 公尺
  const T0 = shift(0.2), T1 = shift(1.1), T2 = shift(1.6), T3 = shift(1.9), T4 = shift(2.3), T5 = shift(2.7), T6 = shift(3.4), T = shift(0)
  T0('dark', 1.1, 1.6, 0.05, 1.3, 0.55, 1.05); T0('screen', 1.2, 1.5, 0.85, 1.15, 1.05, 1.07); block(...T0.go(1.35, 0.8), 0.28, 1.3);
  N.sign(3.3, 2.15, 0.56, 0, { text: '彰化縣 AI 與 AR 擴增實境\n英語科技學習中心\nAI・AR・VR English Learning', w: 1.15, h: 1.3, bg: '#2f9fd6', fg: '#ffffff' });
  for (const [a, t] of [[2.6, '浮空投影區'], [7.2, '點讀閱讀區'], [11, 'VR 體驗區']]) N.sign(a, 2.62, 0.85, 3, { text: t, w: 0.75, h: 0.24, bg: '#8fd0ea', fg: '#23407a' }), N.sign(a - 0.01, 2.62, 0.85, 2, { text: t, w: 0.75, h: 0.24, bg: '#8fd0ea', fg: '#23407a' });
  T1('cabinet', 3.9, 4.65, 0.05, 2, 0.75, 0.83); T1('yellow', 3.92, 4.63, 0.1, 0.35, 0.83, 0.835); T1('screen', 4, 4.55, 0.5, 1.9, 0.83, 0.85); block(...T1.go(4.28, 0.8), 0.32, 2);
  for (let i = 0; i <= 5; i++) { T2('dark', 4.85 + i * 0.13, 4.862 + i * 0.13, 1.05, 2.05, 0.53, 0.545); T2('dark', 4.85, 5.51, 1.05 + i * 0.2, 1.062 + i * 0.2, 0.53, 0.545); }
  for (let i = 0; i < 8; i++) { const a = 4.92 + (i % 2) * 0.35, y = 1.12 + (i >> 1) * 0.24; T2('screen', a, a + 0.05, y, y + 0.1, 0.55, 0.62); T2('screen', a + 0.14, a + 0.19, y, y + 0.1, 0.55, 0.62); T2('screen', a, a + 0.19, y + 0.1, y + 0.13, 0.57, 0.6); }
  T2('dark', 4.8, 5.7, 0.05, 0.75, 0.6, 1); block(...T2.go(5.25, 0.75), 0.35, 0.75);
  N.sign(7.55, 1.75, 0.54, 0, { text: '點讀閱讀區', vertical: true, w: 0.22, h: 0.95, bg: '#f0c65a', fg: '#2a4a8a' }); N.sign(11.6, 1.75, 0.54, 0, { text: 'VR體驗區', vertical: true, w: 0.22, h: 0.95, bg: '#f0c65a', fg: '#2a4a8a' });
  T3('white', 6.15, 6.75, 0.05, 1.75, 0.55, 0.95); block(...T3.go(6.45, 0.75), 0.3, 1.75);
  for (let i = 0; i < 5; i++) { const a = 6.95 + i * 0.48; for (let k = 0; k < 3; k++) { T4('white', a, a + 0.4, 0.12 + k * 0.27, 0.33 + k * 0.27, 0.55, 0.9); T4('pinkRack', a, a + 0.4, 0.33 + k * 0.27, 0.35 + k * 0.27, 0.54, 0.91); T4('cabinet', a + 0.08, a + 0.32, 0.17 + k * 0.27, 0.25 + k * 0.27, 0.9, 0.905); } } // 三層推車
  wall(T4.go(6.95, 0.72), T4.go(9.3, 0.72), 0.9, 0.18);
  const board = (a, w, y) => { T('dark', a - w / 2, a + w / 2, y, y + w * 0.57, 1.55, 1.62); T('screen', a - w / 2 + 0.03, a + w / 2 - 0.03, y + 0.03, y + w * 0.57 - 0.03, 1.62, 1.63); for (const d of [-0.35, 0.3]) { T('dark', a + d, a + d + 0.05, 0.1, y, 1.56, 1.61); T('dark', a + d, a + d + 0.05, 0.08, 0.13, 1.25, 1.9); } T('dark', a - 0.4, a + 0.4, 0.45, 0.48, 1.35, 1.8); block(...N.go(a, 1.58), 0.45, 2); };
  board(9.8, 2.1, 0.95); board(13.4, 1.5, 1);
  desk(...N.go(4.2, 1.4), Math.PI - PHI, 0); desk(...N.go(7.6, 1.6), Math.PI - PHI, 1); desk(...N.go(15.6, 1.6), Math.PI - PHI, 0);
  T5('dark', 9.6, 10.3, 0.05, 1.05, 0.55, 0.95); T6('maroon', 11.4, 12, 0.05, 1.05, 0.55, 1); // 黑色矮櫃、講桌
  block(...T5.go(9.95, 0.75), 0.3, 1.05); block(...T6.go(11.7, 0.78), 0.3, 1.05);

  // 後方：白板與校名、海報、大型印表機；另一半是玩具書櫃
  const e = BACK - 0.06;
  const V = (c, u0, u1, y0, y1, v0, v1) => B(c, u0, u1, y0, y1, v0 - 0.7, v1 - 0.7);
  V('white', e - 0.03, e, 0.95, 2.1, -4.6, -2.3); B.sign(e - 0.05, 1.93, -3.45, 2, { text: '和', w: 0.34, h: 0.34, bg: '#c93038', fg: '#ffffff' }); B.sign(e - 0.05, 1.5, -3.32, 2, { text: '仁', w: 0.34, h: 0.34, bg: '#2f8f62', fg: '#ffffff' });
  V('ceiling', e - 0.045, e - 0.03, 1.1, 1.85, -3.7, -3.2); V('navy', e - 0.03, e, 0.95, 1.95, -2.15, -1.5); for (let i = 0; i < 6; i++) V('paleBlue', e - 0.04, e - 0.03, 1.1 + (i >> 1) * 0.2, 1.24 + (i >> 1) * 0.2, -2.05 + (i % 2) * 0.28, -1.83 + (i % 2) * 0.28);
  V('greyWood', e - 0.75, e, 0.05, 0.62, -3.4, -1.5); V('white', e - 0.7, e - 0.05, 0.62, 0.9, -3.3, -1.7); V('dark', e - 0.68, e - 0.3, 0.9, 0.92, -3.2, -1.8);
  for (let i = 0; i < 4; i++) { V('steel', e - 0.45, e - 0.05, 0.45 + i * 0.42, 0.48 + i * 0.42, -5.9, -4.8); for (let k = 0; k < 3; k++) V(k % 2 ? 'white' : 'dark', e - 0.38, e - 0.12, 0.48 + i * 0.42, 0.7 + i * 0.42, -5.8 + k * 0.35, -5.55 + k * 0.35); }
  B('dark', e - 0.6, e - 0.05, 0.05, 1.2, 0.05, 0.55); V('white', e - 0.65, e, 0.62, 0.67, -1.4, -0.2);
  for (const [v, r] of [[-6.05, 0.3], [-3.7, 0.4], [-2.7, 0.4], [-1.5, 0.35], [0.3, 0.28]]) block(e - 0.35, v, r, 1.2);
  B('greyWood', e - 0.04, e, 0.05, 2.15, 1.45, 8.29); for (let i = 0; i <= 5; i++) B('greyWood', e - 0.42, e - 0.03, 0.05 + i * 0.41, 0.08 + i * 0.41, 1.45, 8.29);
  for (let i = 0; i <= 9; i++) B('greyWood', e - 0.42, e - 0.03, 0.05, 2.15, 1.45 + i * 0.76, 1.48 + i * 0.76);
  for (let i = 0; i < 9; i++) for (let k = 0; k < 2; k++) B(['paleBlue', 'white', 'orange', 'mint', 'red', 'mural', 'yellow'][(i * 3 + k) % 7], e - 0.36, e - 0.1, 0.09 + k * 0.41, 0.38 + k * 0.41, 1.58 + i * 0.76, 2.1 + i * 0.76);
  ['lightGreen', 'paleBlue', 'red', 'mint', 'orange', 'mural', 'amber', 'lavender', 'lime'].forEach((c, i) => { B('white', e - 0.44, e - 0.42, 0.95, 1.5, 1.5 + i * 0.76, 2.2 + i * 0.76); B(c, e - 0.45, e - 0.44, 0.98, 1.47, 1.53 + i * 0.76, 2.17 + i * 0.76); });
  wall([e - 0.22, 1.5], [e - 0.22, 8.25], 2.1, 0.22);
  // 中島展示桌：木框檯面、大骰子、地球儀、收納盒
  const K = frame(22, 3.7, 0);
  K('wood', -0.7, 0.7, 0.72, 0.76, -1.15, 1.15); for (const a of [-0.72, 0.69]) K('wood', a, a + 0.03, 0.7, 0.95, -1.18, 1.18); for (const b of [-1.18, 1.15]) K('wood', -0.69, 0.69, 0.7, 0.95, b, b + 0.03);
  for (const a of [-0.68, 0.62]) for (const b of [-1.12, 1.06]) K('steelBlue', a, a + 0.06, 0.05, 0.72, b, b + 0.06); K('steelBlue', -0.68, 0.68, 0.2, 0.24, -1.12, 1.12); for (let i = 0; i < 4; i++) K(['navy', 'pinkRack', 'cabinet', 'orange'][i], -0.5, 0.4, 0.24, 0.55, -1 + i * 0.52, -0.6 + i * 0.52);
  const Q = frame(21.85, 3.9, 0.4); Q('white', -0.2, 0.2, 0.76, 1.16, -0.2, 0.2); for (const a of [-0.1, 0.1]) for (const y of [0.85, 0.96, 1.07]) Q('dark', a - 0.03, a + 0.03, y - 0.03, y + 0.03, -0.205, -0.2); for (const [a, b] of [[-0.1, -0.1], [0, 0], [0.1, 0.1]]) { Q('dark', a - 0.03, a + 0.03, 1.16, 1.165, b - 0.03, b + 0.03); Q('dark', -0.205, -0.2, 0.96 + a - 0.03, 0.96 + a + 0.03, b - 0.03, b + 0.03); }
  K('dark', 0.1, 0.5, 0.76, 1.02, -0.95, -0.5); K('desk', -0.4, 0.05, 0.76, 1, -0.85, -0.35); K('yellow', -0.55, -0.1, 0.76, 0.8, 0.7, 1.08); K('mural', 0.15, 0.55, 0.76, 0.95, 0.75, 1.05);
  for (const b of [-0.7, 0, 0.7]) block(22, 3.7 + b, 0.55, 0.95);
  for (const [i, v] of [2.9, 3.7, 4.5].entries()) desk(20.8, v, -Math.PI / 2, i); desk(24, -1.6, 0.3, 1); desk(23.8, -4.2, 0.2, 0); desk(22.4, -3, 0.5, 1);

  // 天花板設備：投影機、浮空投影風扇、吊扇、喇叭、圓形燈、筒燈、分區吊牌
  const down = (u, v) => ceil(u, v) - 0.55;
  B('white', 15.9, 16.25, 2.85, 3, -0.2, 0.2); rod('white', at(16.05, 3, 0), at(16.05, down(16.05, 0), 0), 0.025);
  rod('steel', at(12.7, 2.85, 0), at(12.7, down(12.7, 0), 0), 0.03); for (const t of [0.78, -0.78]) beam('screen', at(12.67, 2.85, 0), [0.02, 1, 0.04], [t, -AXIS, 0]);
  for (const u of [14.2, 21.4]) { const y = down(u, 0) - 0.2; rod('white', at(u, y - 0.06, 0), at(u, y + 0.06, 0), 0.12); rod('white', at(u, y, 0), at(u, y + 0.25, 0), 0.02); for (let i = 0; i < 3; i++) frame(u, 0, i * 2.094)('white', 0.1, 0.65, y - 0.015, y + 0.005, -0.06, 0.06); }
  for (const [u, v] of [[16.6, 2.8], [20.4, 3], [18.4, -3.1]]) { B('screen', u - 0.15, u + 0.15, down(u, v) - 0.55, down(u, v) - 0.15, v - 0.17, v + 0.17); B('dark', u - 0.02, u + 0.02, down(u, v) - 0.15, ceil(u, v) - 0.05, v - 0.02, v + 0.02); }
  for (const u of [10.4, 13.7, 17.2, 20.7, 24]) for (const s of [-1, 1]) { const v = s * half(u) * 0.5, y = ceil(u, v) - 0.35; B('dark', u - 0.17, u + 0.17, y, y + 0.05, v - 0.17, v + 0.17); B('lamp', u - 0.13, u + 0.13, y - 0.01, y, v - 0.13, v + 0.13); B('dark', u - 0.01, u + 0.01, y + 0.05, y + 0.32, v - 0.01, v + 0.01); }
  for (const u of [13, 16.4, 19.8, 23.2]) for (const s of [-1, 1]) { const v = s * (half(u) - 1.1), y = ceil(u, v); B('white', u - 0.08, u + 0.08, y - 0.28, y - 0.04, v - 0.08, v + 0.08); }
  for (const [u, v, t] of [[16.8, 3, '地投影互動區'], [20.9, 3.5, 'AI 機器人體驗區']]) {
    B('lavender', u, u + 0.02, 2.75, 3.15, v - 0.65, v + 0.65); B.sign(u - 0.012, 2.95, v, 2, { text: t, w: 1.24, h: 0.36, bg: '#ffffff', fg: '#28606a' });
    for (const d of [-0.5, 0.5]) B('steel', u + 0.005, u + 0.015, 3.15, ceil(u, v + d) - 0.05, v + d - 0.005, v + d + 0.005);
  }
  B.sign(FRONT + 0.15, 3.95, 0, 3, { text: '出口 EXIT', w: 0.6, h: 0.2, bg: '#1f9a58', fg: '#ffffff' });

  // 外側草地、停車格線、小樹
  const O = side(1);
O('grass', 1, LEN + 0.5, -0.05, 0.05, 1.7, 3.6); O('asphalt', 1.6, 18.15, -0.05, 0.045, 3.6, 6.4);
  O('line', 2.4, 18.1, 0, 0.06, 6.05, 6.15); for (const a of [2.4, 7.6, 12.8, 18]) O('line', a, a + 0.1, 0, 0.06, 3.7, 6.05); // 三格沿著車道的停車格
  for (const [a, b, k] of [[5.2, 2.5, 0.8], [11.4, 2.6, 1], [15.6, 2.5, 0.7]]) trees.push([...P(...O.go(a, b)), k, 0, 41]);
  trees.push([...P(2.9, 5.6), 1, 0, 42]);
  // 入口：車道接進來的深灰抿石子小徑，兩邊立磚收邊；門旁的鐵網小門；草地上的人孔蓋
  {
    const path = [[5, 3.4], [8.2, 3.6], [8.6, 7.9], [4.4, 7.6]]; plate('stepDark', path, -0.1, 0.028);
    for (const [p, q] of [[path[3], path[0]], [path[1], path[2]]]) for (let i = 0, n = 18; i < n; i++) { const k = (i + 0.5) / n; beam('dark', at(p[0] + (q[0] - p[0]) * k, 0.02, p[1] + (q[1] - p[1]) * k), [0.09, 0.09, 0.22], [0, -AXIS + (i % 3 - 1) * 0.06, 0]); }
    for (const v of [-W0 - 0.15, -W0 - 1.5]) { rod('steel', at(FRONT + 0.3, 0, v), at(FRONT + 0.3, 1.5, v), 0.035); block(FRONT + 0.3, v, 0.05, 1.5); }
    for (const y of [0.12, 0.8, 1.45]) rod('steel', at(FRONT + 0.3, y, -W0 - 0.15), at(FRONT + 0.3, y, -W0 - 1.5), 0.02);
    for (let i = 0; i < 9; i++) { const v = -W0 - 0.15 - i * 0.15; bar('postGrey', at(FRONT + 0.3, 0.12, v), at(FRONT + 0.3, 1.45, Math.max(-W0 - 1.5, v - 0.6)), 0.008); bar('postGrey', at(FRONT + 0.3, 1.45, v), at(FRONT + 0.3, 0.12, Math.max(-W0 - 1.5, v - 0.6)), 0.008); }
    wall([FRONT + 0.3, -W0 - 0.15], [FRONT + 0.3, -W0 - 1.5], 1.5, 0.05);
    const [mx, , mz] = at(-1.4, 0, 3.2); rod('stainless', [mx, -0.05, mz], [mx, 0.03, mz], 0.42); for (const [a, b, c] of [[-0.9, 0.35, 0.3], [0.8, -0.3, -0.4], [-0.5, -0.6, 0.1]]) beam('ageStone', [mx + a, 0, mz + b], [0.6, 0.05, 0.28], [0, c, 0]);
  }
  const { car } = vehicles({ beam, rod, polys, blocker: (x0, x1, z0, z1, h) => boxes.push({ color: null, solid: true, x0, x1, y0: 0, y1: h, z0, z1 }) }), t = AXIS + PHI;
  car(...P(...O.go(4.9, 4.9)), -t, 'white', 0.16, true); car(...P(...O.go(10.1, 4.9)), Math.PI - t, 'white', 0.24, true);
  { const [u, v] = O.go(12.2, 3.2), k = at(u, 0.05, v); rod('coneOrange', k, [k[0], 0.75, k[2]], 0.17, 0.03); O('coneOrange', 12, 12.4, 0.05, 0.08, 3, 3.4); }
  for (let i = 0; i < 70; i++) { const a = 1.5 + (i * 7.31 % 17), b = 1.8 + (i * 3.17 % 1.7), k = 0.04 + (i % 3) * 0.02; O(i % 3 ? 'leafFall' : 'carton', a, a + k * 1.7, 0.05, 0.058, b, b + k); } // 草地上的落葉

  // 東南側外牆：冷氣室外機、管線、監視器、壁燈、矮圍欄與黃色三角錐
  B('white', BACK + 0.45, BACK + 0.8, 0.12, 0.92, 6.7, 7.65); B('steel', BACK + 0.5, BACK + 0.75, 0, 0.12, 6.75, 7.6); for (const v of [6.94, 7.4]) { rod('dark', at(BACK + 0.8, 0.54, v), at(BACK + 0.812, 0.54, v), 0.2); rod('steel', at(BACK + 0.812, 0.54, v), at(BACK + 0.82, 0.54, v), 0.06); } block(BACK + 0.62, 7.15, 0.45, 0.92);
  B('white', BACK + 0.12, BACK + 0.2, 0.3, 2.9, 6.5, 6.58); B('white', BACK + 0.12, BACK + 0.5, 0.3, 0.38, 6.5, 6.7);
  B('white', BACK + 0.12, BACK + 0.3, 3.75, 3.85, 8.2, 8.3); B('dark', BACK + 0.3, BACK + 0.33, 3.76, 3.84, 8.21, 8.29);
  for (const v of [1.8, 3, 4.2]) B('blueMetal', BACK + 1.2, BACK + 1.26, 0, 0.8, v, v + 0.06); B('aiBlue', BACK + 0.95, BACK + 1.5, 0.76, 0.82, 1.7, 4.4); for (const v of [2, 3, 4]) block(BACK + 1.22, v, 0.3, 0.82);
  { const k = at(BACK + 1.2, 0.03, 5.3); rod('yellow', k, [k[0], 0.7, k[2]], 0.16, 0.03); }
}
