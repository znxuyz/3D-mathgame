// 停著的車與機車。不放車牌。
export function vehicles({ beam, rod, rods, polys, blocker }) {
  const frame = (x, z, rot) => {
    const cs = Math.cos(rot), sn = Math.sin(rot), at = (a, h, b) => [x + a * cs + b * sn, h, z - a * sn + b * cs];
    return { at, P: (k, a0, a1, h0, h1, b0, b1, tilt = 0) => beam(k, at((a0 + a1) / 2, (h0 + h1) / 2, (b0 + b1) / 2), [a1 - a0, h1 - h0, b1 - b0], [0, rot, tilt]) };
  };
  const car = (x, z, rot, c, tall = 0, suv = false) => { // 車頭朝 +a；suv：黑色輪拱與下護板、車頂架
    const { at, P } = frame(x, z, rot), h = 1.44 + tall;
    // 沿車長切成幾段，每段給高度與半寬，接出引擎蓋、擋風玻璃和車尾的斜面
    const loft = (color, y0, st) => { for (let i = 1; i < st.length; i++) { const [a0, h0, w0] = st[i - 1], [a1, h1, w1] = st[i]; polys.push({ color, points: [[a0, -w0], [a1, -w1], [a1, w1], [a0, w0]].map(([a, b]) => { const q = at(a, 0, b); return [q[0], q[2]]; }), y0, y1: [h0, h1, h1, h0] }); } };
    loft(c, 0.32, [[-2.2, 0.82, 0.76], [-2.08, 0.98, 0.86], [-1.2, 1.0, 0.9], [0.95, 1.0, 0.9], [1.85, 0.86, 0.86], [2.18, 0.66, 0.72]]);
    loft('screen', 0.96, [[-2.02, 1.02, 0.74], [-1.68, h - 0.08, 0.7], [-0.4, h, 0.7], [0.3, h - 0.05, 0.69], [1.08, 1.0, 0.76]]);
    loft(c, h - 0.16, [[-1.86, h - 0.13, 0.7], [-1.66, h - 0.03, 0.72], [-0.4, h + 0.04, 0.72], [0.34, h - 0.02, 0.71]]);
    for (const [a, k] of [[-1.35, 0.07], [-0.42, 0.05]]) for (const b of [-0.755, 0.735]) P(c, a, a + k, 0.98, h - 0.06, b, b + 0.02);
    for (const a of [-1.35, 1.32]) for (const s of [-1, 1]) { // 輪胎與鋁圈
      const R = suv ? 0.36 : 0.32; rod('screen', at(a, R, s * 0.72), at(a, R, s * 0.925), R); rod('steel', at(a, R, s * 0.925), at(a, R, s * 0.935), R * 0.64); rod('dark', at(a, R, s * 0.935), at(a, R, s * 0.94), R * 0.16);
      for (let k = 0; k < 3; k++) { const q = k * Math.PI / 3, i = R * 0.6; rod('shutter', at(a - i * Math.cos(q), R - i * Math.sin(q), s * 0.938), at(a + i * Math.cos(q), R + i * Math.sin(q), s * 0.938), 0.028); }
    }
    P('dark', 2.1, 2.2, 0.38, 0.6, -0.55, 0.55); for (const s of [-1, 1]) { P('white', 2.02, 2.13, 0.66, 0.77, s * 0.68 - 0.13, s * 0.68 + 0.13); P('red', -2.18, -2.06, 0.74, 0.9, s * 0.68 - 0.16, s * 0.68 + 0.16); P(c, 0.72, 0.9, 0.98, 1.12, s * 0.95 - 0.07, s * 0.95 + 0.07); for (const a of [-0.75, 0.2]) P('steel', a, a + 0.18, 0.86, 0.89, s * 0.905 - 0.01, s * 0.905 + 0.01); }
    if (suv) {
      loft('dark', 0.22, [[-2.22, 0.5, 0.78], [-2.0, 0.42, 0.915], [1.9, 0.42, 0.915], [2.2, 0.42, 0.74]]); for (const b of [-0.6, 0.56]) P('dark', -1.4, 0.15, h + 0.06, h + 0.1, b, b + 0.04);
      for (const a of [-1.35, 1.32]) for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const q = (k + 0.5) * Math.PI / 6, r = 0.41; beam('dark', at(a + r * Math.cos(q), 0.36 + r * Math.sin(q), s * 0.905), [0.24, 0.07, 0.03], [0, rot, q + Math.PI / 2]); }
    }
    const turn = Math.abs(Math.sin(2 * rot)) > 0.2; // 斜停的車用一串小方塊擋，不會擋到旁邊
    if (!turn) { const cs = Math.cos(rot), sn = Math.sin(rot), w = Math.abs(cs) * 2.1 + Math.abs(sn) * 0.9, d = Math.abs(sn) * 2.1 + Math.abs(cs) * 0.9; blocker(x - w, x + w, z - d, z + d, h); }
    else for (let a = -1.7; a <= 1.71; a += 0.425) for (const b of [-0.45, 0.45]) { const p = at(a, 0, b); blocker(p[0] - 0.42, p[0] + 0.42, p[2] - 0.42, p[2] + 0.42, h); }
  };
  const scooter = (x, z, rot, c) => { // 速克達：椅墊上放一頂白色安全帽
    const { at, P } = frame(x, z, rot), tube = (k, p, q, r) => rod(k, at(...p), at(...q), r);
    for (const a of [-0.6, 0.62]) { tube('screen', [a, 0.24, -0.055], [a, 0.24, 0.055], 0.24); tube('steel', [a, 0.24, -0.06], [a, 0.24, 0.06], 0.13); }
    P(c, -0.75, -0.1, 0.42, 0.7, -0.14, 0.14, -0.12); P('dark', -0.72, 0, 0.7, 0.8, -0.13, 0.13, -0.05); P('dark', -0.2, 0.35, 0.26, 0.34, -0.14, 0.14); P(c, 0.3, 0.42, 0.3, 0.88, -0.18, 0.18, 0.3); P(c, 0.42, 0.8, 0.48, 0.54, -0.07, 0.07);
    P(c, 0.2, 0.36, 0.86, 1, -0.13, 0.13); P('white', 0.36, 0.4, 0.86, 0.95, -0.07, 0.07); tube('dark', [0.22, 1, -0.32], [0.22, 1, 0.32], 0.02); tube('steel', [0.62, 0.24, 0.08], [0.36, 0.8, 0.05], 0.022); P('red', -0.86, -0.8, 0.58, 0.66, -0.08, 0.08); P('steel', -0.7, -0.2, 0.2, 0.3, 0.1, 0.2);
    for (const s of [-1, 1]) { tube('dark', [0.24, 1, s * 0.22], [0.2, 1.2, s * 0.32], 0.008); P('screen', 0.18, 0.2, 1.16, 1.24, s * 0.32 - 0.05, s * 0.32 + 0.05); }
    rods.push({ color: 'white', a: at(0.1, 1.12, 0), ball: 0.135 }); P('screen', 0.17, 0.235, 1.06, 1.16, -0.09, 0.09);
    blocker(x - 0.45, x + 0.45, z - 0.45, z + 0.45, 1.1);
  };
  return { car, scooter };
}
