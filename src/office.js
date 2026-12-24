// 依照片重建的一樓大辦公室（教師辦公室）：門廳、沙發區、三排公文桌，以及東西兩條通往拱形門的通道。
// 桌上不放任何人的姓名牌。
export const HALL = { x0: -4.5, x1: 5.6, z1: 37, passage: [11.3, 13.2] };

export function buildOffice(kit) {
  const { y, H, box, flat, beam, bar, rod, block, at, text, lumps, signs, desk, officeChair, monitor, papers, carton, fileCabinet, fan5 } = kit;
  const { x0, x1, z1, passage: [p0, p1] } = HALL, C = (x0 + x1) / 2, E = Math.PI / 2, N = Math.PI;
  const picture = (mural, x, h, z, ry, w, t, frame = 'gold') => { // 掛畫：畫框加畫面；ry 只有朝東、朝西、朝北
    const X = ry !== N, s = ry === E ? 1 : -1, d = 0.045;
    X ? flat(frame, Math.min(x, x + s * d), Math.max(x, x + s * d), y + h - t / 2 - 0.07, y + h + t / 2 + 0.07, z - w / 2 - 0.07, z + w / 2 + 0.07) : flat(frame, x - w / 2 - 0.07, x + w / 2 + 0.07, y + h - t / 2 - 0.07, y + h + t / 2 + 0.07, z - d, z);
    signs.push({ mural, x: X ? x + s * (d + 0.006) : x, y: y + h, z: X ? z : z - d - 0.006, ry, w, h: t, fine: true });
  };
  const wallAc = (x, z, s) => { flat('white', Math.min(x, x + s * 0.22), Math.max(x, x + s * 0.22), y + 2.3, y + 2.6, z - 0.45, z + 0.45); flat('steel', Math.min(x + s * 0.1, x + s * 0.225), Math.max(x + s * 0.1, x + s * 0.225), y + 2.31, y + 2.34, z - 0.42, z + 0.42); };
  const plate = (t, x, z, ry) => text(t, x, y + 2.42, z, ry, 0.56, 0.22, '#eee6bd', '#2b4a35');

  // ---- 地板、天花板、燈與吊扇 ----
  flat('vinylTile', x0, x1, y, y + 0.012, 6.72, z1); flat('ceilPanel', x0, x1, y + 2.95, y + 3, 6.72, z1);
  for (const [a, b] of [[-12.3, x0], [x1, 13.1]]) { flat('vinylTile', a, b, y, y + 0.012, p0, p1); flat('ceilPanel', a, b, y + 2.95, y + 3, p0, p1); }
  const strip = (c, a, b, za, zb, k) => flat(c, C + a, C + b, y + 0.012, y + 0.012 + k * 0.004, za, zb);
  for (const s of [-1, 1]) { const m = (a, b) => s > 0 ? [a, b] : [-b, -a]; strip('tileBlue', ...m(3.35, 4.03), 7.6, 18.2, 1); strip('tileCream', ...m(2.48, 3.35), 8.28, 18.2, 1); strip('tileTeal', ...m(1.58, 2.48), 9.1, 16.6, 1); strip('tileCream', ...m(0.68, 1.58), 10, 16.6, 1); }
  strip('tileBlue', -3.35, 3.35, 7.6, 8.28, 1); strip('tileTeal', -1.58, 1.58, 9.1, 10, 1); strip('tileCream', -0.68, 0.68, 10, 10.9, 1); strip('tileBlue', -0.68, 0.68, 10.9, 16.6, 1); strip('tileBlue', -5.05, 5.05, 18.2, 19.1, 1);
  for (const [x, z] of [[4.4, 13.9], [-3.6, 14.4], [-5.2, 12], [4.3, 21.2], [-3.9, 32.4], [4.6, 30.4]]) flat('tileTeal', x, x + 0.45, y + 0.012, y + 0.017, z, z + 0.45);
  for (const [a, b] of [[-3.6, -3.15], [-3.15, -2.7]]) flat('window', a, b, y + 0.012, y + 0.017, a < -3.2 ? 33 : 33.45, a < -3.2 ? 33.45 : 33.9); // 磨破的地磚
  const lamp = (x, z, on, w = 0.6, d = 0.3) => { flat('steel', x - w - 0.03, x + w + 0.03, y + 2.932, y + 2.95, z - d - 0.03, z + d + 0.03); flat(on ? 'lamp' : 'frostGrey', x - w, x + w, y + 2.925, y + 2.932, z - d, z + d); for (let i = 0; i < 9; i++) flat('white', x - w + (i + 0.5) * w * 2 / 9 - 0.006, x - w + (i + 0.5) * w * 2 / 9 + 0.006, y + 2.918, y + 2.925, z - d, z + d); flat('white', x - w, x + w, y + 2.918, y + 2.925, z - 0.01, z + 0.01); };
  [8, 11.4, 14.6, 17.6, 21, 24.6, 28.2, 31.8, 35.2].forEach((z, i) => [-2.9, 0.6, 3.9].forEach((x, k) => lamp(x, z, (i * 3 + k * 2) % 4 !== 1)));
  for (const x of [-10, -6.8, 7.6, 11]) lamp(x, 12.25, x === -6.8);
  for (const [x, z] of [[-2.4, 9.8], [3.5, 9.8], [-2.4, 13.2], [3.5, 13.2]]) fan5(x, y + 2.95, z, x + z);
  for (const z of [19.3, 22.8, 26.4, 30, 33.5]) for (const x of [-2.4, C, 3.5]) fan5(x, y + 2.95, z, x + z);
  for (const z of [10, 20, 30]) flat('white', C - 0.06, C + 0.06, y + 2.9, y + 2.95, z - 0.06, z + 0.06); // 偵煙器

  // ---- 牆面：大門內側刷白、柱子、黑色踢腳 ----
  for (const [a, b] of [[x0, -3.9], [-2.8, -1.25], [2.25, 3.8], [4.9, x1]]) flat('wall', a, b, y, y + 2.95, 6.7, 6.72);
  for (const s of [-1, 1]) {
    const X = s > 0 ? x1 : x0, W = (a, b) => s > 0 ? [X - b, X - a] : [X + a, X + b];
    for (const z of [13.2, 18.4, 25.9, 32]) { const d = z === 13.2 ? 0.6 : 0.3; box('white', ...W(0, d), y, y + 2.95, z, z + 0.68); flat('screen', ...W(0, d + 0.012), y, y + 0.1, z - 0.012, z + 0.692); }
    flat('cream', ...W(0.6, 0.74), y + 2.42, y + 2.75, 13.24, 13.46); // 喇叭
    for (const [a, b] of [[15.4, 18.4], [19.08, s > 0 ? 23.3 : 24.5], [s > 0 ? 24.7 : 26.58, z1]]) flat('screen', ...W(0, 0.012), y, y + 0.1, a, b);
    // 通道盡頭的拱形門：不鏽鋼框、方格玻璃，一扇開著
    const e = s > 0 ? 13.1 : -12.5, D = (a, b) => [e + a, e + b], mid = (p0 + p1) / 2, r = (p1 - p0) / 2;
    box('pinkTile', ...D(0, 0.2), y + 2.95, y + H, p0 - 0.02, p1);
    for (const z of [p0, mid - 0.03, p1 - 0.06]) flat('shutter', ...D(0.05, 0.15), y + (z === mid - 0.03 ? 2.05 : 0), y + 2.95, z, z + 0.06);
    for (const h of [2.05, 2.89]) flat('shutter', ...D(0.05, 0.15), y + h, y + h + 0.06, p0, p1); flat('glass', ...D(0.09, 0.11), y + 2.11, y + 2.89, p0, p1);
    for (const k of [1, 0.45]) for (let i = 0; i < 12; i++) { const P = q => [e + 0.08, y + 2.1 + 0.78 * k * Math.sin(q), mid + r * k * Math.cos(q)]; bar('dark', P(i * N / 12), P((i + 1) * N / 12), 0.025); }
    for (const q of [0.25, 0.5, 0.75]) bar('dark', [e + 0.08, y + 2.1 + 0.35 * Math.sin(q * N), mid + r * 0.45 * Math.cos(q * N)], [e + 0.08, y + 2.1 + 0.78 * Math.sin(q * N), mid + r * Math.cos(q * N)], 0.025);
    const leaf = (open) => { // open：靠北那扇往走廊反方向推開，貼著北牆
      const u0 = open ? 0 : mid + 0.02, u1 = open ? r - 0.08 : p1 - 0.06, L = (c, a, b, h0, h1, t = 0.03) => open ? flat(c, s > 0 ? e - b : e + 0.2 + a, s > 0 ? e - a : e + 0.2 + b, y + h0, y + h1, p0 + 0.05 - t / 2, p0 + 0.05 + t / 2) : flat(c, e + 0.1 - t / 2, e + 0.1 + t / 2, y + h0, y + h1, a, b);
      const put = (c, a, b, h0, h1, t) => L(c, a, b, h0, h1, t);
      for (const [a, b] of [[u0, u0 + 0.07], [u1 - 0.07, u1]]) put('shutter', a, b, 0.02, 2.04, 0.045);
      for (const [a, b] of [[0.02, 0.14], [0.9, 1.12], [1.96, 2.04]]) put('shutter', u0, u1, a, b, 0.045);
      put('glass', u0 + 0.07, u1 - 0.07, 0.14, 0.9, 0.012); put('glass', u0 + 0.07, u1 - 0.07, 1.12, 1.96, 0.012);
      for (let a = u0 + 0.17; a < u1 - 0.1; a += 0.12) put('steel', a, a + 0.01, 0.14, 1.96, 0.02); for (let h = 0.24; h < 1.95; h += 0.12) if (h < 0.9 || h > 1.12) put('steel', u0 + 0.07, u1 - 0.07, h, h + 0.01, 0.02);
      if (!open) block(e + 0.05, e + 0.15, u0, u1, y, 2.05);
    }; leaf(true); leaf(false);
  }
  plate('教務處', x1 - 0.012, 14.7, -E); plate('總務處', x0 + 0.012, 14.7, E); plate('學務處', x1 - 0.012, 24, -E); plate('輔導室', x0 + 0.012, 25.2, E);
  text('10:25', x1 - 0.62, y + 2.5, 13.7, -E, 0.36, 0.2, '#15100f', '#ff4a3c');

  // ---- 門廳東側：服務台、電箱、沙發、書架 ----
  box('gold', 2.75, 4.75, y, y + 1.02, 7.3, 7.85); flat('dark', 2.68, 4.82, y + 1.02, y + 1.07, 7.24, 7.92); flat('brown', 2.74, 3.6, y + 0.02, y + 0.98, 7.85, 7.855); flat('trunk', 2.74, 3.2, y + 0.02, y + 0.98, 7.855, 7.86);
  lumps.push({ color: 'lavender', at: [3.9, y + 1.15, 7.58], size: [0.17, 0.1, 0.17], rot: 0 }); // 開運竹
  for (let i = 0; i < 14; i++) { const q = i * 2.4, r = 0.05 + (i % 4) * 0.02; bar('green', [3.9 + r * Math.cos(q), y + 1.2, 7.58 + r * Math.sin(q)], [3.9 + r * 1.6 * Math.cos(q), y + 1.45 + (i % 5) * 0.08, 7.58 + r * 1.6 * Math.sin(q)], 0.022); for (let k = 0; k < 2; k++) beam('garden', [3.9 + r * 2.4 * Math.cos(q + k), y + 1.45 + ((i + k * 2) % 6) * 0.08, 7.58 + r * 2.4 * Math.sin(q + k)], [0.2, 0.008, 0.035], [0, -q - k, 0.7]); }
  flat('cream', x1 - 0.12, x1, y + 0.75, y + 1.95, 6.95, 7.4); flat('screen', x1 - 0.125, x1 - 0.12, y + 1.15, y + 1.9, 7, 7.35); for (const [z, h] of [[7.5, 1.45], [7.75, 1.45], [7.5, 1.15]]) flat('white', x1 - 0.1, x1, y + h, y + h + 0.25, z, z + 0.22);
  rod('steel', [x1 - 0.18, y + 2.05, 7.75], [x1 - 0.1, y + 2.05, 7.75], 0.2);
  box('gold', x1 - 0.5, x1, y, y + 0.4, 7.45, 8); flat('steel', x1 - 0.45, x1 - 0.05, y + 0.4, y + 0.68, 7.5, 7.95); flat('screen', x1 - 0.455, x1 - 0.45, y + 0.44, y + 0.64, 7.54, 7.8); // 小烤箱
  for (const [a, b] of [[8.05, 8.58], [8.6, 9.12], [9.14, 9.55]]) flat('steelCream', x1 - 0.04, x1, y + 0.1, y + 1.3, a, b); // 配電櫃門
  for (const z of [8.32, 8.95]) text('危險\n小心觸電', x1 - 0.046, y + 1.08, z, -E, 0.2, 0.26, '#f5f4ee', '#2b2b2b');
  picture('grove', x1, 1.75, 8.8, -E, 1.2, 0.62); picture('sunflower', x1, 1.72, 10.75, -E, 0.8, 0.72); wallAc(x1, 9.95, -1);
  const sofa = (cx, cz, w, rot) => { // 酒紅皮沙發；椅背在 +b 側
    const P = at(cx, y, cz, rot);
    P('sofaRed', -w / 2, w / 2, 0.1, 0.44, -0.36, 0.3); P('sofaRed', -w / 2, w / 2, 0.44, 0.84, 0.14, 0.38); for (const s of [-1, 1]) { P('sofaRed', s > 0 ? w / 2 - 0.16 : -w / 2, s > 0 ? w / 2 : -w / 2 + 0.16, 0.44, 0.6, -0.36, 0.2); P('trunk', s > 0 ? w / 2 - 0.05 : -w / 2, s > 0 ? w / 2 : -w / 2 + 0.05, 0, 0.62, -0.38, -0.3); }
    const n = Math.round(w / 0.62); for (let i = 1; i < n; i++) P('maroon', -w / 2 + i * w / n - 0.006, -w / 2 + i * w / n + 0.006, 0.44, 0.845, -0.36, 0.145);
    const a = (rot ? 0.38 : w / 2), b = rot ? w / 2 : 0.38; block(cx - a, cx + a, cz - b, cz + b, y, 0.8);
  };
  sofa(5.12, 9.05, 1.85, E); sofa(3.25, 9.3, 1.9, -E); sofa(4.35, 10.45, 1.25, 0);
  box('marble', 3.75, 4.6, y + 0.52, y + 0.58, 8.35, 9.85); flat('trunk', 3.95, 4.4, y, y + 0.52, 8.55, 9.65); block(3.75, 4.6, 8.35, 9.85, y, 0.58);
  for (const z of [9.62, 10.2]) flat('brickRed', x1 - 0.3, x1, y, y + 1.05, z, z + 0.04); for (const h of [0.08, 0.42, 0.76, 1]) flat('brickRed', x1 - 0.3, x1, y + h, y + h + 0.03, 9.62, 10.24); block(x1 - 0.3, x1, 9.62, 10.24, y, 1);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 11; i++) flat(['white', 'paleBlue', 'mural', 'garden', 'pinkRack', 'yellow'][(i * 5 + r * 2) % 6], x1 - 0.24, x1 - 0.06, y + [0.45, 0.79, 1.03][r], y + [0.45, 0.79, 1.03][r] + 0.19 + (i % 3) * 0.025, 9.67 + i * 0.047, 9.71 + i * 0.047);
  box('steelCream', x1 - 0.62, x1, y + 0.7, y + 0.75, 10.35, 11.25); flat('steelCream', x1 - 0.6, x1 - 0.57, y + 0.3, y + 0.7, 10.4, 11.2); for (const z of [10.37, 11.19]) flat('steelCream', x1 - 0.6, x1 - 0.04, y, y + 0.7, z, z + 0.04); block(x1 - 0.62, x1, 10.35, 11.25, y, 0.75);
  for (const z of [10.45, 10.95]) flat('white', x1 - 0.004, x1, y + 0.95, y + 1.17, z - 0.15, z + 0.15);

  // ---- 大門旁：電視、機櫃、回收桶、展示冰箱、圖紙櫃、推車 ----
  flat('screen', 2.4, 3.65, y + 1.75, y + 2.45, 6.72, 6.78); flat('window', 2.4, 2.85, y + 0.95, y + 1.65, 6.72, 6.73); text('0 1 : 1 8', -1.5, y + 2.4, 6.73, 0, 0.3, 0.3, '#15100f', '#ff4a3c');
  const rack = (a, b, h) => { box('white', a, b, y + 0.06, y + h, 6.75, 7.35); flat('window', a + 0.06, b - 0.06, y + 0.16, y + h - 0.1, 7.35, 7.355); for (let i = 1; i < 4; i++) flat('screen', a + 0.1, b - 0.1, y + h * i / 4.5, y + h * i / 4.5 + 0.08, 7.355, 7.36); }; rack(-2.75, -2.1, 1.85); rack(-2.05, -1.45, 1.02);
  monitor(-1.75, y + 1.02, 7.05, 0, 'steelBlue');
  for (let i = 0; i < 4; i++) { const x = -4.2 + i * 0.36, z = 7.12 + (i % 2) * 0.1; rod('chair', [x, y, z], [x, y + 0.42, z], 0.13, 0.17); } block(-4.4, -2.9, 6.9, 7.4, y, 0.42);
  carton(-4.15, y, 7.75, 0.5, 0.32, 0.4);
  box('screen', x0, -3.95, y, y + 1.0, 8.1, 8.5); flat('dark', x0 + 0.05, -4.05, y + 1, y + 1.3, 8.13, 8.47); flat('green', -4.05, -4.045, y + 1.15, y + 1.22, 8.2, 8.35);
  box('screen', x0, -3.78, y + 0.08, y + 1.95, 8.55, 9.95); // 雙門展示冰箱
  for (const z of [8.62, 9.28]) { flat('window', -3.78, -3.775, y + 0.3, y + 1.8, z, z + 0.6); for (let k = 0; k < 4; k++) { flat('steel', -3.775, -3.77, y + 0.42 + k * 0.34, y + 0.435 + k * 0.34, z + 0.03, z + 0.57); for (let i = 0; i < 4; i++) flat('white', -3.775, -3.768, y + 0.435 + k * 0.34, y + 0.51 + k * 0.34, z + 0.07 + i * 0.13, z + 0.16 + i * 0.13); } flat('white', -3.775, -3.766, y + 0.85, y + 0.97, z + 0.15, z + 0.42); }
  box('peachWood', x0, -3.75, y + 0.1, y + 1.12, 10.05, 11.15); for (let i = 0; i < 10; i++) { flat('trunk', -3.75, -3.745, y + 0.15 + i * 0.095, y + 0.158 + i * 0.095, 10.08, 11.12); for (const z of [10.3, 10.9]) flat('gold', -3.745, -3.72, y + 0.19 + i * 0.095, y + 0.215 + i * 0.095, z, z + 0.025); }
  for (let i = 0; i < 7; i++) { flat('white', -4.1, -3.85, y + 1.12, y + 1.3, 10.1 + i * 0.145, 10.23 + i * 0.145); flat('paleBlue', -4.3, -3.95, y + 1.3, y + 1.42 + (i % 3) * 0.04, 10.12 + i * 0.145, 10.2 + i * 0.145); } flat('chair', -4.45, -4.1, y + 1.12, y + 1.5, 10.1, 11.1);
  picture('lotus', x0, 1.95, 10.6, E, 0.85, 0.55, 'wood');
  const cart = (c, a, b, za, zb, h, tote) => { flat(c, a, b, y + 0.2, y + 0.26, za, zb); for (const x of [a + 0.08, b - 0.08]) for (const z of [za + 0.12, zb - 0.12]) rod('screen', [x - 0.03, y + 0.1, z], [x + 0.03, y + 0.1, z], 0.1); for (const x of [a + 0.05, b - 0.05]) bar('steel', [x, y + 0.26, zb - 0.03], [x, y + h, zb - 0.03], 0.03); for (const q of [0.55, h]) bar('steel', [a + 0.05, y + q, zb - 0.03], [b - 0.05, y + q, zb - 0.03], 0.03); if (tote) { flat('chair', a + 0.06, b - 0.06, y + 0.26, y + 0.52, za + 0.1, za + 0.7); flat('navy', a + 0.03, b - 0.03, y + 0.52, y + 0.56, za + 0.07, za + 0.73); } block(a, b, za, zb, y, 0.6); };
  cart('navy', -3.55, -2.9, 9.0, 10.15, 0.95, true); cart('yellow', -3.55, -2.95, 10.4, 11.2, 0.9);
  box('steelCream', -4.45, -4, y, y + 0.7, 11.2, 11.5); flat('pinkRack', -4.42, -4.05, y + 0.7, y + 0.76, 11.22, 11.48); carton(-3.2, y, 11.55, 0.5, 0.45, 0.45);

  // ---- 西通道：影印機、學生桌椅；東通道：觸控大電視、紅布桌、公布欄 ----
  for (const x of [-5.3, -6.15, -7]) { box('screen', x - 0.32, x + 0.32, y, y + 0.85, 12.65, 13.18); flat('white', x - 0.32, x + 0.32, y + 0.85, y + 0.98, 12.65, 13.18); flat('dark', x - 0.3, x + 0.3, y + 0.98, y + 1.06, 12.7, 13.18); for (const h of [0.2, 0.4, 0.6]) flat('steel', x - 0.28, x + 0.28, y + h, y + h + 0.01, 12.644, 12.65); flat('white', x + 0.2, x + 0.34, y + 0.98, y + 1.03, 12.56, 12.7); }
  flat('red', -5.35, -5.27, y + 0.7, y + 1.0, 12.635, 12.64); box('greyWood', -11, -8, y + 0.68, y + 0.72, 12.75, 13.18); for (const x of [-10.9, -9.5, -8.1]) flat('trunk', x - 0.03, x + 0.03, y, y + 0.68, 12.8, 13.15); for (const x of [-10.4, -9.4, -8.6]) papers(x, y + 0.72, 12.98, 4, x | 0);
  rod('steel', [-5.4, y + 2.1, 13.05], [-5.4, y + 2.1, 13.14], 0.2);
  for (const z of [13.0, 13.55]) { box('trunk', -3.85, -3.3, y + 0.68, y + 0.72, z - 0.22, z + 0.22); for (const x of [-3.82, -3.36]) for (const q of [-0.19, 0.15]) { flat('trunk', x, x + 0.04, y + 0.05, y + 0.68, z + q, z + q + 0.04); flat('yellow', x, x + 0.04, y, y + 0.05, z + q, z + q + 0.04); } flat('trunk', -3.8, -3.35, y + 0.5, y + 0.68, z - 0.18, z + 0.18); }
  { const P = at(-2.85, y, 13.2, -E); P('white', -0.22, 0.22, 0.42, 0.45, -0.22, 0.22); P('white', -0.2, 0.2, 0.55, 0.85, 0.2, 0.23); for (const a of [-0.2, 0.17]) for (const b of [-0.2, 0.17]) P('white', a, a + 0.03, 0, b > 0 ? 0.6 : 0.42, b, b + 0.03); }
  for (const [x, z, s] of [[7.1, 12.75, 1], [8.1, 11.65, -1]]) { flat('screen', x - 0.85, x + 0.85, y + 0.95, y + 1.95, z - 0.04, z + 0.04); flat('window', x - 0.8, x + 0.8, y + 1, y + 1.9, z - s * 0.046, z - s * 0.04); for (const q of [-0.35, 0.35]) flat('dark', x + q - 0.03, x + q + 0.03, y + 0.08, y + 1.5, z + 0.04, z + 0.09); flat('dark', x - 0.5, x + 0.5, y + 0.06, y + 0.1, z - 0.28, z + 0.28); flat('dark', x - 0.4, x + 0.4, y + 0.75, y + 0.78, z - 0.15, z + 0.2); block(x - 0.85, x + 0.85, z - 0.15, z + 0.15, y, 1.95); }
  box('tote', 8.4, 10.2, y + 0.45, y + 0.72, 12.72, 13.18); for (const x of [8.45, 9.3, 10.1]) flat('trunk', x, x + 0.05, y, y + 0.45, 12.76, 13.1);
  flat('steel', 8.3, 10, y + 1.1, y + 2, 13.17, 13.2); flat('board', 8.35, 9.95, y + 1.14, y + 1.96, 13.165, 13.17); for (const [x, c] of [[8.7, 'white'], [9.15, 'paleBlue'], [9.6, 'white']]) flat(c, x - 0.16, x + 0.16, y + 1.3, y + 1.8, 13.16, 13.165);
  flat('yellow', 10.7, 11.2, y + 0.3, y + 1.9, 13.12, 13.15);

  // ---- 屏風：前面是紙箱、盆栽與藍沙發，後面是置物櫃 ----
  {
    const a = -1.75, b = 2.95, z = 16.6;
    const pane = (u0, u1, v0, v1, X) => { box('deepGreen', u0, u1, y, y + 0.95, v0, v1); flat('glass', X ? u0 + 0.02 : u0, X ? u1 - 0.02 : u1, y + 1, y + 1.32, X ? v0 : v0 + 0.02, X ? v1 : v1 - 0.02); for (const h of [0.95, 1.32]) flat('white', u0 - 0.005, u1 + 0.005, y + h, y + h + 0.05, v0 - 0.005, v1 + 0.005); };
    pane(a, b, z, z + 0.06); for (const x of [a, b]) pane(x - 0.03, x + 0.03, z + 0.06, z + 0.9, true); for (let i = 0; i <= 4; i++) { const x = a + (b - a) * i / 4; flat('white', x - 0.03, x + 0.03, y + 0.95, y + 1.37, z - 0.006, z + 0.066); }
    box('white', 0.1, 2.1, y + 0.7, y + 0.74, 16.05, 16.58); for (const x of [0.12, 2.05]) flat('white', x, x + 0.04, y, y + 0.7, 16.1, 16.5); block(0.1, 2.1, 16.05, 16.58, y, 0.74);
    for (const [x, w] of [[1.9, 0.4], [1.5, 0.34], [1.2, 0.26]]) carton(x, y + 0.74, 16.35, w, 0.26, 0.34, false); flat('white', 0.45, 0.8, y + 0.74, y + 1.08, 16.2, 16.4); flat('tote', 0.85, 1.02, y + 0.74, y + 0.98, 16.2, 16.4); flat('blind', 0.2, 0.42, y + 0.74, y + 0.95, 16.2, 16.45);
    carton(0.95, y, 15.85, 0.62, 0.36, 0.42); lumps.push({ color: 'screen', at: [0.95, y + 0.46, 15.85], size: [0.3, 0.17, 0.2], rot: 0 }); flat('pinkRack', 0.3, 0.58, y, y + 0.42, 15.9, 16.05); carton(2.55, y, 16.2, 0.5, 0.2, 0.4); lumps.push({ color: 'navy', at: [1.6, y + 0.18, 15.9], size: [0.18, 0.18, 0.18], rot: 1 });
    const plant = (x, q, c, s) => { rod(c, [x, y, q], [x, y + 0.42, q], 0.1, 0.14); for (let i = 0; i < 9; i++) { const g = i * 2.4 + s, r = 0.12 + (i % 3) * 0.06, h = 0.6 + (i % 4) * 0.08, tip = [x + r * Math.cos(g), y + h, q + r * Math.sin(g)]; bar('garden', [x, y + 0.42, q], tip, 0.012); beam(i % 2 ? 'leaf' : 'garden', tip, [0.2, 0.008, 0.17], [0.3, -g, -0.35]); } };
    for (const [x, c, s] of [[2.75, 'screen', 0], [2.4, 'screen', 1], [-0.1, 'maroon', 2], [-0.42, 'screen', 3], [-0.72, 'trunk', 4], [-1.02, 'maroon', 5], [-1.34, 'trunk', 6]]) plant(x, x > 1 ? 15.75 : 15.3, c, s); block(-1.5, 0.05, 15.15, 15.45, y, 0.6); block(2.25, 2.9, 15.6, 15.9, y, 0.6);
    box('sofa', -1.72, 0, y + 0.05, y + 0.42, 15.6, 16.3); flat('sofa', -1.72, 0, y + 0.42, y + 0.85, 16.22, 16.55); for (const x of [-0.72, -1.4]) flat('red', x - 0.06, x + 0.06, y + 0.95, y + 1.2, 15.28, 15.29); // 紅色賀卡（空白）
    for (let i = 0; i < 9; i++) { const q = 16.72 + i * 0.09, c = ['chair', 'navy', 'paleBlue', 'yellow', 'purple', 'green', 'navy', 'yellow', 'red'][i]; bar('trunk', [a - 0.09, y + 1.22, q], [a - 0.09, y + 1.42, q], 0.02); beam(c, [a - 0.09, y + 0.85, q], [0.09, 0.75, 0.07], [0, i, 0]); } // 雨傘
    rod('white', [a - 0.05, y + 1.02, 16.45], [a - 0.08, y + 1.02, 16.45], 0.2); for (let i = 0; i < 4; i++) beam('red', [a - 0.09, y + 1.02 + 0.1 * Math.sin(i * N / 2 + 0.4), 16.45 + 0.1 * Math.cos(i * N / 2 + 0.4)], [0.012, 0.13, 0.13], [0, 0, 0]);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const x = a + 0.35 + i * 0.4; flat(r ? 'lime' : 'tote', x, x + 0.38, y + 0.1 + r * 0.42, y + 0.5 + r * 0.42, 16.72, 17.05); flat('white', x + 0.12, x + 0.26, y + 0.36 + r * 0.42, y + 0.4 + r * 0.42, 17.05, 17.055); } block(a + 0.35, a + 2.75, 16.7, 17.05, y, 0.95);
  }

  // ---- 三排相對的公文桌 ----
  const things = (x, z, n) => { // 桌上的書冊、資料盒、杯子
    const h = y + 0.75, s = n * 7 % 10;
    if (s < 6) papers(x - 0.12, h, z + 0.3, 2 + n % 5, n); if (s % 3 === 0) { flat('mintTop', x - 0.14, x + 0.14, h, h + 0.26, z - 0.5, z - 0.4); for (let i = 0; i < 4; i++) flat(['navy', 'white', 'paleBlue', 'yellow'][i], x - 0.12 + i * 0.05, x - 0.08 + i * 0.05, h + 0.03, h + 0.32, z - 0.48, z - 0.42); }
    if (s % 4 === 1) flat(['red', 'chair', 'orange'][n % 3], x - 0.16, x + 0.16, h, h + 0.12, z - 0.25, z + 0.05); if (s % 5 === 2) flat('white', x + 0.1, x + 0.17, h, h + 0.1, z - 0.1, z - 0.03); if (s === 7) flat('tote', x - 0.1, x + 0.1, h, h + 0.17, z + 0.1, z + 0.35);
  };
  let n = 0;
  for (const c of [C - 2.95, C, C + 2.95]) for (const s of [-1, 1]) for (let i = 0; i < 10; i++) { const x = c + s * 0.355, z = 19 + i * 1.42; desk(x, y, z, s * E, 'deskGreen'); if (n % 11 !== 5) officeChair(x + s * (0.62 + (n * 3 % 4) * 0.05), y, z + (n % 3 - 1) * 0.12, s * E); things(x, z, n++); }
  // 主管席：橫擺一排，面向北邊
  for (let i = 0; i < 6; i++) { const x = C - 3.6 + i * 1.44; desk(x, y, 34.7, 0, 'deskGreen'); officeChair(x, y, 35.4, 0); if (i % 2) papers(x + 0.3, y + 0.75, 34.7, 2, i); flat('white', x - 0.1, x + 0.1, y + 0.75, y + 0.9, 34.45, 34.5); }

  // ---- 東牆：電腦桌、投影幕、舞者畫、學務處的門、電視、公文櫃、冰箱 ----
  box('white', x1 - 0.5, x1 - 0.05, y, y + 0.4, 15.55, 16.1); carton(x1 - 0.28, y + 0.4, 15.83, 0.42, 0.32, 0.45, false);
  for (const z of [16.75, 17.75]) { desk(x1 - 0.36, y, z, -E, 'white', 1, 0.7); monitor(x1 - 0.3, y + 0.75, z, -E); } officeChair(x1 - 1.0, y, 16.8, -E);
  flat('white', x1 - 0.42, x1 - 0.3, y + 2.62, y + 2.74, 17.4, 20.1); wallAc(x1, 16.6, -1);
  box('trunk', x1 - 0.5, x1, y + 0.72, y + 0.78, 19.3, 20.4); for (const z of [19.35, 20.3]) flat('trunk', x1 - 0.45, x1 - 0.05, y, y + 0.72, z, z + 0.05); flat('wood', x1 - 0.45, x1 - 0.05, y + 0.78, y + 0.88, 19.5, 20.2);
  picture('dancers', x1, 1.55, 21.6, -E, 0.7, 0.95); flat('mintTop', x1 - 0.01, x1, y + 1, y + 1.75, 24.85, 25.25); for (let i = 0; i < 5; i++) beam('navy', [x1 - 0.12, y + 0.55, 22.3 + i * 0.12], [0.06, 0.8, 0.06], [0, i, 0]);
  wallAc(x1, 27.1, -1); flat('screen', x1 - 0.1, x1 - 0.04, y + 1.45, y + 2, 26.75, 27.75); for (const h of [0.2, 0.6, 1]) { flat('steel', x1 - 0.4, x1, y + h, y + h + 0.03, 26.7, 27.7); for (let i = 0; i < 4; i++) flat(['white', 'navy', 'yellow', 'paleBlue'][(i + h * 5 | 0) % 4], x1 - 0.32, x1 - 0.08, y + h + 0.03, y + h + 0.25, 26.76 + i * 0.23, 26.93 + i * 0.23); } block(x1 - 0.4, x1, 26.7, 27.7, y, 1.2);
  fileCabinet(x1 - 0.45, x1, 28.1, 29.9, y, 'w'); fileCabinet(x1 - 0.45, x1, 29.95, 31.75, y, 'w'); for (const z of [28.5, 30.3, 31]) carton(x1 - 0.24, y + 1.85, z, 0.38, 0.26, 0.44, false);
  box('steel', x1 - 0.4, x1, y, y + 1.4, 32.8, 33.2); for (let i = 0; i < 6; i++) flat('amber', x1 - 0.41, x1 - 0.4, y + 0.05 + i * 0.22, y + 0.24 + i * 0.22, 32.83, 33.17); box('white', x1 - 0.7, x1, y + 0.04, y + 1.8, 33.3, 34); flat('steel', x1 - 0.71, x1 - 0.7, y + 1.2, y + 1.22, 33.32, 33.98); text('公用冰箱', x1 - 0.712, y + 1.5, 33.65, -E, 0.4, 0.16, '#f7dfe0', '#6a3a3a');

  // ---- 西牆：電腦桌、湖景畫、公文櫃、飲水機、輔導室的門 ----
  desk(x0 + 0.36, y, 16.6, E, 'white', 1.6, 0.7); monitor(x0 + 0.3, y + 0.75, 16.4, E, 'mural'); flat('window', x0 + 0.12, x0 + 0.5, y + 0.75, y + 0.95, 17, 17.35); officeChair(x0 + 1.05, y, 16.5, E);
  picture('lake', x0, 1.75, 16.5, E, 0.95, 0.75); wallAc(x0, 17.8, 1); for (const [z, h] of [[17.6, 1.5], [18, 1.52], [17.75, 1.05]]) flat('white', x0, x0 + 0.006, y + h, y + h + 0.45, z - 0.15, z + 0.15);
  desk(x0 + 0.36, y, 20, E, 'white', 1.5, 0.7); flat('steelCream', x0 + 0.1, x0 + 0.55, y + 0.75, y + 1, 19.6, 20.05); papers(x0 + 0.35, y + 0.75, 20.4, 6, 2); picture('bouquet', x0 + 0.3, 1.6, 18.74, E, 0.45, 0.5, 'wood'); for (const z of [19.6, 20.2]) flat('white', x0, x0 + 0.006, y + 1.2, y + 1.85, z - 0.24, z + 0.24);
  fileCabinet(x0, x0 + 0.45, 21, 22.8, y, 'e'); carton(x0 + 0.24, y + 1.85, 21.6, 0.38, 0.26, 0.44, false); box('screen', x0, x0 + 0.4, y, y + 1.35, 23.4, 23.85); flat('white', x0 + 0.4, x0 + 0.405, y + 0.7, y + 1, 23.46, 23.79); // 飲水機
  fileCabinet(x0, x0 + 0.45, 26.7, 28.5, y, 'e'); fileCabinet(x0, x0 + 0.45, 28.55, 30.35, y, 'e'); wallAc(x0, 31.2, 1); box('trunk', x0, x0 + 0.5, y + 0.5, y + 0.55, 33, 34); for (const z of [33.05, 33.9]) flat('trunk', x0 + 0.03, x0 + 0.45, y, y + 0.5, z, z + 0.05);

  // ---- 南牆：三組木格窗，透出玻璃磚的光；行事曆白板 ----
  for (const [k, c] of [C - 3.4, C, C + 3.4].entries()) {
    const w = 1.75, a = c - w / 2; flat('frosted', a, a + w, y + 0.55, y + 2.85, z1 - 0.03, z1 - 0.02);
    flat('peach', a, a + w, y + 2.2, y + 2.85, z1 - 0.034, z1 - 0.03); for (const q of k === 1 ? [] : [0.12, 1.0]) flat('glassLight', a + q, a + q + 0.55, y + 0.6, y + 1.95, z1 - 0.034, z1 - 0.03);
    for (let i = 0; i <= 4; i++) flat('cream', a + i * w / 4 - 0.03, a + i * w / 4 + 0.03, y + 0.52, y + 2.88, z1 - 0.07, z1 - 0.034); for (const h of [0.52, 1.1, 1.7, 2.02, 2.4, 2.82]) flat('cream', a - 0.03, a + w + 0.03, y + h, y + h + 0.06, z1 - 0.075, z1 - 0.034);
  }
  flat('wall', x0, x1, y, y + 2.95, z1 - 0.015, z1 - 0.005); // 室內側的粉刷牆面
  flat('steel', C - 1.85, C + 1.85, y + 0.98, y + 2.12, z1 - 0.13, z1 - 0.08); signs.push({ mural: 'calendar', x: C, y: y + 1.55, z: z1 - 0.137, ry: N, w: 3.62, h: 1.08, fine: true });
  flat('steel', C + 2.5, C + 3.15, y + 0.9, y + 1.95, z1 - 0.13, z1 - 0.09); flat('white', C + 2.54, C + 3.11, y + 0.94, y + 1.91, z1 - 0.135, z1 - 0.13); box('cream', x0 + 0.05, x0 + 0.9, y, y + 1.1, z1 - 0.5, z1 - 0.02);
}
