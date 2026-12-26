// 大辦公室兩側通道旁的男廁、女廁：各在川堂樓梯間與辦公室之間，門開在通往拱形門的通道上。
// 內部沒有照片，隔間數、洗手台與磁磚配色依一般校舍推測。
export const TOILETS = { z0: 6.7, z1: 11.1, half: 0.46, list: [{ name: '女廁', x0: 5.8, x1: 9.25, door: 6.6, side: 1 }, { name: '男廁', x0: -8.45, x1: -4.7, door: -6.9, side: -1 }] };

export function buildToilets({ y, box, rod, door, signs, rooms }) {
  const { z0, z1, half } = TOILETS, flat = (c, ...r) => box(c, ...r, false);
  for (const { name, x0, x1, door: d, side } of TOILETS.list) {
    const men = name === '男廁', tint = men ? 'mural' : 'pinkTop', W = x1 - x0;
    // u：從靠辦公室的牆往外量
    const U = (a, b) => side > 0 ? [x0 + a, x0 + b] : [x1 - b, x1 - a], u = a => side > 0 ? x0 + a : x1 - a;
    rooms.push({ name, wc: true, solo: true, x0, x1, y, z0, z1: z1 + 0.1, door: [d, 12], dir: 0 });
    // 地板、天花板、白磁磚牆與一道色帶
    flat('terrTile', x0, x1, y, y + 0.012, z0, z1 + 0.2); flat('ceilPanel', x0, x1, y + 2.75, y + 2.8, z0, z1);
    const face = (a0, a1, h0, h1, c, t) => { // 四面牆；南牆避開門口
      flat(c, x0, x1, y + h0, y + h1, z0, z0 + t); flat(c, x0, x0 + t, y + h0, y + h1, z0, z1); flat(c, x1 - t, x1, y + h0, y + h1, z0, z1);
      for (const [a, b] of [[x0, d - half - 0.05], [d + half + 0.05, x1]]) flat(c, a, b, y + h0, y + h1, z1 - t, z1);
    };
    face(0, 0, 0.1, 2.75, 'whiteTile', 0.012); face(0, 0, 1.25, 1.4, tint, 0.018); face(0, 0, 0, 0.1, 'stepGrey', 0.018);
    for (const z of [8.2, 9.9]) { flat('steel', (x0 + x1) / 2 - 0.63, (x0 + x1) / 2 + 0.63, y + 2.73, y + 2.75, z - 0.1, z + 0.1); flat('lamp', (x0 + x1) / 2 - 0.6, (x0 + x1) / 2 + 0.6, y + 2.715, y + 2.73, z - 0.07, z + 0.07); }
    // 門框與門：往廁所內開
    for (const s of [-1, 1]) box('shutter', d + s * half - 0.05, d + s * half + 0.05, y, y + 2.15, z1 - 0.03, z1 + 0.23);
    flat('shutter', d - half, d + half, y + 2.09, y + 2.15, z1 - 0.03, z1 + 0.23);
    door({ x: d - (half - 0.055), z: z1 + 0.05, y, w: 2 * half - 0.11, h: 2.07, dir: [1, 0], into: [0, -1], swing: 1.5, style: 'class' });
    // 隔間：掛牆搗擺板、門片、蹲式馬桶與水箱
    const stall = (a0, a1, w0, w1, seat) => { // 沿北牆的一格
      const [m, n] = U(a0, a1), c = (m + n) / 2, F = z0 + 1.35;
      if (seat) { flat('white', c - 0.19, c + 0.19, y + 0.012, y + 0.4, z0 + 0.2, z0 + 0.72); flat('steelCream', c - 0.2, c + 0.2, y + 0.4, y + 0.43, z0 + 0.2, z0 + 0.74); box('white', c - 0.2, c + 0.2, y + 0.012, y + 0.8, z0 + 0.012, z0 + 0.2); }
      else { flat('white', c - 0.15, c + 0.15, y + 0.012, y + 0.035, z0 + 0.3, z0 + 0.95); flat('dark', c - 0.07, c + 0.07, y + 0.035, y + 0.038, z0 + 0.42, z0 + 0.88); flat('white', c - 0.15, c + 0.15, y + 0.035, y + 0.16, z0 + 0.3, z0 + 0.37); flat('steel', c - 0.02, c + 0.02, y + 0.16, y + 1, z0 + 0.012, z0 + 0.05); flat('steel', c - 0.05, c + 0.05, y + 0.95, y + 1.05, z0 + 0.012, z0 + 0.06); }
      flat('dark', n - 0.2, n - 0.06, y + 0.75, y + 0.88, z0 + 0.6, z0 + 0.72); // 衛生紙架
      box(tint, n - 0.0125, n + 0.0125, y + 0.12, y + 2, z0 + 0.012, F); flat('steel', m, n, y + 2, y + 2.03, F - 0.02, F + 0.02);
      for (const [p, q] of [[m, w0], [w1, n]]) box(tint, p, q, y + 0.12, y + 2, F - 0.0125, F + 0.0125);
      door({ x: w0 + 0.005, z: F, y: y + 0.1, w: w1 - w0 - 0.01, h: 1.88, dir: [1, 0], into: [0, -1], swing: 1.35, style: 'plain', open: seat });
    };
    const S = W / 3; for (let i = 0; i < 3; i++) { const [m] = U(i * S, (i + 1) * S); stall(i * S, (i + 1) * S, m + 0.12, m + 0.74, i === 2); }
    if (men) for (const z of [8.6, 9.3, 10]) { // 小便斗與隔板
      box('white', ...U(0.012, 0.3), y + 0.45, y + 1.05, z - 0.17, z + 0.17); flat('frostGrey', ...U(0.3, 0.303), y + 0.6, y + 1, z - 0.12, z + 0.12); flat('white', ...U(0.3, 0.38), y + 0.45, y + 0.6, z - 0.17, z + 0.17); flat('steel', ...U(0.012, 0.08), y + 1.2, y + 1.32, z - 0.05, z + 0.05);
      box(tint, ...U(0.012, 0.42), y + 0.5, y + 1.3, z + 0.36, z + 0.385);
    } else for (const z of [9]) { // 再一排置物台與尿布台
      box('steelCream', ...U(0.012, 0.42), y + 0.8, y + 0.86, z - 0.45, z + 1.15); flat('white', ...U(0.012, 0.16), y + 1, y + 1.5, z + 0.1, z + 0.95);
    }
    // 洗手台、水龍頭、鏡子、給皂機（靠樓梯間那面牆）
    const Q = W - 0.012; box('marble', ...U(W - 0.5, Q), y + 0.74, y + 0.82, 8.55, 10.35); box('whiteTile', ...U(W - 0.44, Q), y + 0.012, y + 0.74, 8.6, 10.3);
    for (const z of [8.95, 9.9]) { flat('white', ...U(W - 0.44, W - 0.12), y + 0.82, y + 0.835, z - 0.22, z + 0.22); flat('frostGrey', ...U(W - 0.4, W - 0.16), y + 0.835, y + 0.838, z - 0.17, z + 0.17); rod('stainless', [u(W - 0.08), y + 0.82, z], [u(W - 0.08), y + 1, z], 0.014); rod('stainless', [u(W - 0.08), y + 0.99, z], [u(W - 0.24), y + 0.96, z], 0.012); }
    flat('steel', ...U(W - 0.022, Q), y + 1.08, y + 1.92, 8.58, 10.32); flat('glassLight', ...U(W - 0.027, W - 0.02), y + 1.1, y + 1.9, 8.6, 10.3); flat('cream', ...U(W - 0.11, W - 0.02), y + 1.15, y + 1.35, 9.37, 9.47);
    rod('dark', [u(W - 0.25), y + 0.012, 10.7], [u(W - 0.25), y + 0.36, 10.7], 0.13, 0.15); // 垃圾桶
    // 門牌：門上一塊、突出牆面一塊
    const bg = men ? '#2b5f9e' : '#b8456b', sign = { text: name, y: y + 2.45, bg, fg: '#ffffff' };
    signs.push({ ...sign, x: d, z: 11.32, ry: 0, w: 0.95, h: 0.34 });
    const e = d - 0.62; box('steel', e - 0.012, e + 0.012, y + 2.22, y + 2.62, 11.3, 11.66, false);
    for (const s of [-1, 1]) signs.push({ ...sign, y: y + 2.42, x: e + s * 0.016, z: 11.48, ry: s * Math.PI / 2, w: 0.34, h: 0.36, vertical: true });
  }
}
