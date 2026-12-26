// 還沒有照片的房間：依用途推測的擺設，只求看起來合理。拿到照片後，把那一間改成專屬的檔案或段落。
export const PRESUMED = ['校長室', '校史室', '資訊室', '食育美學堂', '音樂教室', '健康中心', '個團輔室', '陽光教室', '陽光教室(3)', '幼兒休息室'];

export function buildPresumed({ y1, y2, y3, box, flat, rod, block, text, desk, officeChair, monitor, papers, carton, fileCabinet, fan5 }) {
  const E = Math.PI / 2, N = Math.PI;
  const base = (y, x0, x1, z0, z1, floor = 'vinylTile') => { // 地板、輕鋼架天花板、燈、吊扇
    flat(floor, x0, x1, y, y + 0.012, z0, z1); flat('ceilPanel', x0, x1, y + 2.95, y + 3, z0, z1);
    const nx = Math.max(1, Math.round((x1 - x0) / 3.2)), nz = Math.max(1, Math.round((z1 - z0) / 3.2)), X = i => x0 + (x1 - x0) * i / nx, Z = i => z0 + (z1 - z0) * i / nz;
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) { const x = X(i + 0.5), z = Z(k + 0.5); flat('steel', x - 0.62, x + 0.62, y + 2.932, y + 2.95, z - 0.32, z + 0.32); flat('lamp', x - 0.58, x + 0.58, y + 2.924, y + 2.932, z - 0.28, z + 0.28); }
    for (let i = 1; i < nx; i++) for (let k = 0; k < nz; k += 2) fan5(X(i), y + 2.95, Z(k + 0.5), i + k);
  };
  const sofa = (x, y, z, L, face, c = 'navy') => { // face：坐著時面向 n s e w
    const X = face === 'e' || face === 'w', h = [X ? 0.4 : L / 2, X ? L / 2 : 0.4], s = face === 'e' || face === 's' ? -1 : 1;
    box(c, x - h[0], x + h[0], y + 0.08, y + 0.42, z - h[1], z + h[1]);
    X ? box(c, x + s * 0.3 - 0.1, x + s * 0.3 + 0.1, y + 0.42, y + 0.85, z - h[1], z + h[1]) : box(c, x - h[0], x + h[0], y + 0.42, y + 0.85, z + s * 0.3 - 0.1, z + s * 0.3 + 0.1);
    for (const k of [-1, 1]) X ? flat(c, x - 0.4, x + 0.4, y + 0.42, y + 0.6, z + k * (L / 2 - 0.07) - 0.07, z + k * (L / 2 - 0.07) + 0.07) : flat(c, x + k * (L / 2 - 0.07) - 0.07, x + k * (L / 2 - 0.07) + 0.07, y + 0.42, y + 0.6, z - 0.4, z + 0.4);
  };
  const table = (c, x, y, z, w, d, h = 0.72, leg = 'steel') => { flat(c, x - w / 2, x + w / 2, y + h - 0.04, y + h, z - d / 2, z + d / 2); for (const a of [-1, 1]) for (const b of [-1, 1]) flat(leg, x + a * (w / 2 - 0.06) - 0.025, x + a * (w / 2 - 0.06) + 0.025, y, y + h - 0.04, z + b * (d / 2 - 0.06) - 0.025, z + b * (d / 2 - 0.06) + 0.025); block(x - w / 2, x + w / 2, z - d / 2, z + d / 2, y, h); };
  const stool = (c, x, y, z, h = 0.44) => { rod(c, [x, y + h - 0.05, z], [x, y + h, z], 0.16); rod('steel', [x, y + 0.02, z], [x, y + h - 0.05, z], 0.025); rod('steel', [x, y + 0.012, z], [x, y + 0.03, z], 0.13); };
  const chair = (c, x, y, z, s) => { flat(c, x - 0.2, x + 0.2, y + 0.42, y + 0.46, z - 0.2, z + 0.2); flat(c, x - 0.2, x + 0.2, y + 0.55, y + 0.85, z + s * 0.19 - 0.015, z + s * 0.19 + 0.015); for (const a of [-0.18, 0.16]) for (const b of [-0.18, 0.16]) flat('steel', x + a, x + a + 0.02, y, y + 0.42, z + b, z + b + 0.02); };
  const shelf = (x0, x1, z0, z1, y, h, n, front) => { // 開放書架，front：開口朝向
    box('wood', x0, x1, y, y + h, z0, z1); const X = front === 'e' || front === 'w', f = { e: x1, w: x0, s: z1, n: z0 }[front], o = front === 'e' || front === 's' ? 1 : -1, a0 = X ? z0 : x0, a1 = X ? z1 : x1;
    const F = (c, a, b, p, q, t) => X ? flat(c, Math.min(f, f + o * t), Math.max(f, f + o * t), y + p, y + q, a, b) : flat(c, a, b, y + p, y + q, Math.min(f, f + o * t), Math.max(f, f + o * t));
    for (let r = 0; r < n; r++) { const b = 0.08 + r * (h - 0.1) / n, t = (h - 0.1) / n - 0.05; F('dark', a0 + 0.04, a1 - 0.04, b, b + t, 0.008); for (let a = a0 + 0.06, i = r; a < a1 - 0.16; a += 0.13, i++) F(['mural', 'red', 'cream', 'green', 'yellow', 'navy', 'orange'][(i * 5 + r) % 7], a, a + 0.11, b, b + t * (0.7 + (i * 3 % 4) * 0.08), 0.02); }
  };

  { // 校長室：辦公桌在西側、會客沙發在東側
    const y = y2, x0 = -8.4, x1 = 9.2, z0 = 6.7, z1 = 12.7; base(y, x0, x1, z0, z1, 'oakFloor'); for (const [a, b] of [[-12.3, x0], [x1, 13.1]]) { flat('oakFloor', a, b, y, y + 0.012, 11.2, z1); flat('ceilPanel', a, b, y + 2.95, y + 3, 11.2, z1); }
    desk(-5.2, y, 10, E, 'white', 1.8, 0.9); officeChair(-6.1, y, 10, -E, 'screen'); monitor(-5.3, y + 0.75, 10.5, -E); papers(-5.1, y + 0.75, 9.5, 4, 1);
    shelf(x0 + 0.02, x0 + 0.4, 8, 12.2, y, 2.1, 5, 'e'); fileCabinet(-4.5, -1.4, z1 - 0.45, z1 - 0.02, y, 'n');
    sofa(5.2, y, 11.9, 2.1, 'n', 'trunk'); sofa(5.2, y, 9, 2.1, 's', 'trunk'); sofa(7.5, y, 10.4, 0.95, 'w', 'trunk'); table('greyWood', 5.2, y, 10.45, 1.3, 0.65, 0.42, 'dark');
    for (const x of [1.8, 8.2]) { rod('step', [x, y, z1 - 0.5], [x, y + 0.4, z1 - 0.5], 0.16, 0.21); for (let i = 0; i < 5; i++) rod('hedge', [x, y + 0.35, z1 - 0.5], [x + 0.28 * Math.cos(i * 1.26), y + 1.15 + (i % 2) * 0.15, z1 - 0.5 + 0.28 * Math.sin(i * 1.26)], 0.03, 0.05); }
  }
  { // 校史室：沿牆展示櫃與中央玻璃展櫃
    const y = y2, x0 = 0.6, x1 = 13.1, z0 = 12.9, z1 = 20; base(y, x0, x1, z0, z1, 'oakFloor');
    for (let i = 0; i < 4; i++) { const x = 1.6 + i * 2.7; box('wood', x, x + 2.3, y, y + 0.85, z0 + 0.02, z0 + 0.5); flat('lamp', x + 0.05, x + 2.25, y + 2.2, y + 2.23, z0 + 0.1, z0 + 0.4); box('glass', x, x + 2.3, y + 0.85, y + 2.2, z0 + 0.46, z0 + 0.5); flat('wood', x, x + 2.3, y + 2.23, y + 2.35, z0 + 0.02, z0 + 0.5); for (let k = 0; k < 4; k++) { const a = x + 0.35 + k * 0.52; flat('trunk', a - 0.09, a + 0.09, y + 0.85, y + 0.92, z0 + 0.16, z0 + 0.34); rod('gold', [a, y + 0.92, z0 + 0.25], [a, y + 1.2 + (k % 2) * 0.12, z0 + 0.25], 0.03, 0.09); } }
    for (const x of [3.6, 7]) { box('wood', x - 0.9, x + 0.9, y, y + 0.8, 16.2, 16.9); box('glass', x - 0.9, x + 0.9, y + 0.8, y + 1.15, 16.2, 16.9); for (let k = 0; k < 4; k++) flat(['cream', 'red', 'paleBlue', 'white'][k], x - 0.75 + k * 0.4, x - 0.45 + k * 0.4, y + 0.805, y + 0.82, 16.35, 16.75); }
    for (let i = 0; i < 6; i++) { const x = 1.6 + i * 1.6; flat('wood', x, x + 1.1, y + 1.1, y + 1.95, z1 - 0.03, z1); flat(['cream', 'paleBlue', 'sill'][i % 3], x + 0.06, x + 1.04, y + 1.16, y + 1.89, z1 - 0.036, z1 - 0.03); }
  }
  { // 資訊室：工作桌、機櫃、待修主機
    const y = y2, x0 = -12.3, x1 = -4, z0 = 20.2, z1 = 29.5; base(y, x0, x1, z0, z1);
    for (const x of [-9.6, -8.2]) for (const k of [-1, 1]) { const z = 23.4 + k * 0.35, r = k > 0 ? 0 : N; desk(x, y, z, r, k > 0 ? 'mint' : 'white'); monitor(x, y + 0.75, z - k * 0.12, r); officeChair(x, y, z + k * 0.72, r); papers(x + 0.45, y + 0.75, z, 3, x | 0); }
    for (let i = 0; i < 2; i++) { const z = 21 + i * 0.85; box('screen', x1 - 0.85, x1 - 0.05, y, y + 2, z, z + 0.7); for (let k = 0; k < 9; k++) { flat('dark', x1 - 0.858, x1 - 0.85, y + 0.2 + k * 0.19, y + 0.34 + k * 0.19, z + 0.06, z + 0.64); flat(k % 3 ? 'lime' : 'orange', x1 - 0.862, x1 - 0.858, y + 0.26 + k * 0.19, y + 0.28 + k * 0.19, z + 0.12, z + 0.2 + (k % 4) * 0.06); } }
    table('greyWood', -4.5, y, 25.6, 0.8, 3, 0.75, 'dark'); for (let i = 0; i < 5; i++) { flat(i % 2 ? 'screen' : 'steelCream', -4.75, -4.3, y + 0.75, y + 1.15, 24.4 + i * 0.52, 24.6 + i * 0.52); } carton(-4.5, y, 28.6, 0.6, 0.45, 0.5); carton(-4.5, y + 0.45, 28.6, 0.5, 0.35, 0.45, false);
    fileCabinet(-11.6, -7.2, z0 + 0.02, z0 + 0.45, y, 's');
  }
  { // 食育美學堂：白色中島料理台、牆邊流理台與冰箱
    const y = y2, x0 = -12.3, x1 = 0.4, z0 = 12.9, z1 = 20; base(y, x0, x1, z0, z1, 'floorWhite');
    for (const x of [-8.1, -5.1, -2.1]) {
      box('greyWood', x - 0.95, x + 0.95, y, y + 0.8, 15.6, 16.7); flat('white', x - 1.02, x + 1.02, y + 0.8, y + 0.85, 15.52, 16.78); flat('steel', x + 0.3, x + 0.8, y + 0.85, y + 0.856, 15.95, 16.35); rod('steel', [x + 0.55, y + 0.85, 16.5], [x + 0.55, y + 1.15, 16.5], 0.018); rod('steel', [x + 0.55, y + 1.14, 16.5], [x + 0.55, y + 1.14, 16.28], 0.018);
      flat('screen', x - 0.75, x - 0.1, y + 0.85, y + 0.862, 15.85, 16.45); for (const [a, r] of [[-0.58, 0.12], [-0.27, 0.12]]) rod('dark', [x + a, y + 0.862, 16.15], [x + a, y + 0.868, 16.15], r);
      for (const a of [-0.6, 0, 0.6]) for (const z of [15.15, 17.15]) stool('orange', x + a, y, z, 0.6);
    }
    box('greyWood', -11, x1 - 1.2, y, y + 0.82, z1 - 0.62, z1 - 0.02); flat('white', -11.02, x1 - 1.18, y + 0.82, y + 0.87, z1 - 0.65, z1 - 0.02); for (let x = -10.9; x < x1 - 1.7; x += 0.7) flat('steel', x + 0.25, x + 0.45, y + 0.7, y + 0.715, z1 - 0.64, z1 - 0.62);
    box('greyWood', -11, -2.6, y + 1.6, y + 2.3, z1 - 0.38, z1 - 0.02, false); for (let i = 0; i < 6; i++) { flat(['white', 'orange', 'steel'][i % 3], -10.6 + i * 1.3, -10.3 + i * 1.3, y + 0.87, y + 1.1 + (i % 3) * 0.06, z1 - 0.45, z1 - 0.18); }
    box('steel', x1 - 1.05, x1 - 0.1, y, y + 1.85, z1 - 0.75, z1 - 0.02); flat('dark', x1 - 0.59, x1 - 0.57, y + 0.05, y + 1.8, z1 - 0.756, z1 - 0.75);
    flat('screen', x1 - 0.05, x1, y + 1.05, y + 2.05, 15.2, 17); text('食育美學堂', x1 - 0.012, y + 2.4, 16.1, -E, 2, 0.36, '#f3e6c8', '#8a4a24');
  }
  { // 音樂教室：平台鋼琴、五線譜白板、一排排椅子
    const y = y3, x0 = 6.2, x1 = 13.1, z0 = 11.3, z1 = 28.2; base(y, x0, x1, z0, z1, 'oakFloor');
    flat('steel', 7.4, 11.9, y + 0.95, y + 2.2, z1 - 0.05, z1); flat('white', 7.45, 11.85, y + 1, y + 2.15, z1 - 0.056, z1 - 0.05); for (const h of [1.25, 1.75]) for (let i = 0; i < 5; i++) flat('dark', 7.6, 11.7, y + h + i * 0.055, y + h + i * 0.055 + 0.006, z1 - 0.06, z1 - 0.056);
    box('screen', 7, 8.5, y + 0.62, y + 0.95, 25, 26.5); flat('white', 7.05, 8.45, y + 0.72, y + 0.75, 24.82, 25); flat('screen', 7, 8.5, y + 0.62, y + 0.72, 24.8, 25); for (let i = 0; i < 20; i++) if (![2, 6, 9, 13, 16].includes(i)) flat('screen', 7.1 + i * 0.066, 7.13 + i * 0.066, y + 0.75, y + 0.765, 24.89, 25); for (const [x, z] of [[7.12, 25.1], [8.38, 25.1], [7.75, 26.35]]) rod('screen', [x, y, z], [x, y + 0.62, z], 0.05);
    flat('screen', 7.3, 8.2, y + 0.42, y + 0.48, 24.1, 24.45); for (const x of [7.34, 8.12]) flat('screen', x, x + 0.04, y, y + 0.42, 24.15, 24.4);
    for (let r = 0; r < 6; r++) for (let i = 0; i < 6; i++) chair(['chair', 'lime', 'orange'][r % 3], 7.4 + i * 0.72 + (i > 2 ? 0.5 : 0), y, 17.4 + r * 1.05, -1);
    shelf(x0 + 0.02, x0 + 0.42, 12, 15.6, y, 1.3, 3, 'e'); for (let i = 0; i < 4; i++) rod(['maroon', 'white', 'maroon', 'gold'][i], [x0 + 0.24, y + 1.3, 12.5 + i * 0.75], [x0 + 0.24, y + 1.55, 12.5 + i * 0.75], 0.17); // 鈴鼓、小鼓
    for (let i = 0; i < 5; i++) { flat('white', x0, x0 + 0.01, y + 1.3, y + 1.95, 18 + i * 1.3, 18.5 + i * 1.3); flat('trunk', x0, x0 + 0.006, y + 1.27, y + 1.98, 17.97 + i * 1.3, 18.53 + i * 1.3); }
  }
  { // 健康中心：兩張病床與隔簾、護理師辦公桌、藥品櫃、身高體重計
    const y = y1, x0 = 7.6, x1 = 16.62, z0 = -6.3, z1 = 3.3; base(y, x0, x1, z0, z1);
    for (const x of [12.7, 15]) { box('white', x - 0.45, x + 0.45, y + 0.3, y + 0.55, z0 + 0.25, z0 + 2.2); flat('paleBlue', x - 0.46, x + 0.46, y + 0.55, y + 0.6, z0 + 0.8, z0 + 2.21); flat('white', x - 0.3, x + 0.3, y + 0.55, y + 0.66, z0 + 0.3, z0 + 0.65); for (const a of [-0.42, 0.38]) for (const z of [0.3, 2.1]) flat('steel', x + a, x + a + 0.04, y, y + 0.3, z0 + z, z0 + z + 0.04); }
    for (const x of [11.7, 13.85]) { rod('steel', [x, y + 2.1, z0 + 0.05], [x, y + 2.1, z0 + 2.5], 0.012); for (let i = 0; i < 9; i++) flat('mint', x - 0.03 + (i % 2) * 0.03, x + 0.01 + (i % 2) * 0.03, y + 0.35, y + 2.08, z0 + 0.1 + i * 0.13, z0 + 0.22 + i * 0.13); }
    desk(9.2, y, -3.2, 0, 'white'); monitor(9.1, y + 0.75, -3.3, 0); officeChair(9.1, y, -2.4, 0, 'deepTeal'); papers(9.6, y + 0.75, -3.2, 4, 1); stool('navy', 10.4, y, -3, 0.46);
    fileCabinet(x0 + 0.05, x0 + 0.48, -6, -4.1, y, 'e'); box('white', x1 - 0.45, x1 - 0.03, y, y + 0.85, -2.6, 0.6); for (let i = 0; i < 6; i++) flat(['white', 'brown', 'green', 'paleBlue', 'orange', 'steel'][i], x1 - 0.32, x1 - 0.18, y + 0.85, y + 1.02 + (i % 3) * 0.05, -2.4 + i * 0.42, -2.26 + i * 0.42);
    box('white', x1 - 0.75, x1 - 0.2, y, y + 0.12, 1.3, 1.85); flat('steel', x1 - 0.24, x1 - 0.2, y + 0.12, y + 2, 1.55, 1.6); flat('screen', x1 - 0.3, x1 - 0.16, y + 1.1, y + 1.3, 1.47, 1.68); // 身高體重計
    sofa(11.6, y, 0.4, 1.8, 'n', 'mint'); flat('red', x1 - 0.012, x1, y + 1.62, y + 1.76, -1.32, -0.88); flat('red', x1 - 0.014, x1, y + 1.47, y + 1.91, -1.17, -1.03);
  }
  for (const [y, x0, x1, z0, z1, k] of [[y3, -12.3, -5, 11.3, 21.5, 1], [y3, -12.3, -5, 21.7, 28.2, 0]]) { // 個團輔室、陽光教室(3)：圓桌、軟墊、玩具櫃
    base(y, x0, x1, z0, z1, 'oakFloor'); const z = k ? 18 : 23.6, x = -8;
    for (const [i, c] of ['lightGreen', 'paleBlue', 'pinkTop', 'yellow', 'paleBlue', 'lightGreen'].entries()) flat(c, x - 1.35 + (i % 3) * 0.9, x - 0.45 + (i % 3) * 0.9, y + 0.012, y + 0.035, z - 0.9 + (i / 3 | 0) * 0.9, z + (i / 3 | 0) * 0.9);
    rod('white', [x, y + 0.58, z], [x, y + 0.62, z], 0.6); rod('steel', [x, y + 0.03, z], [x, y + 0.58, z], 0.05); block(x - 0.42, x + 0.42, z - 0.42, z + 0.42, y, 0.62); for (let i = 0; i < 5; i++) stool(['lime', 'orange', 'steelBlue', 'yellow', 'pinkRack'][i], x + 0.95 * Math.cos(i * 1.257), y, z + 0.95 * Math.sin(i * 1.257), 0.38);
    shelf(x1 - 0.42, x1 - 0.02, z0 + 0.8, z1 - 0.8, y, 1.1, 3, 'w'); sofa(-10.6, y, z1 - 0.5, 1.8, 'n', 'steelBlue');
    if (k) { desk(-7, y, 12.2, N, 'white'); monitor(-7, y + 0.75, 12.3, N); officeChair(-7, y, 11.65, N); }
  }
  { // 陽光教室：小組桌、軟墊區
    const y = y1, x0 = -16.8, x1 = -7.6, z0 = -6.3, z1 = 3.3; base(y, x0, x1, z0, z1, 'oakFloor');
    for (const [x, z, c] of [[-14.2, -3.4, 'mintTop'], [-10.6, -3.4, 'peach'], [-12.4, -0.6, 'paleBlue']]) { table(c, x, y, z, 1.5, 0.9, 0.62); for (const a of [-0.45, 0.45]) for (const b of [-0.72, 0.72]) stool(c === 'peach' ? 'orange' : 'steelBlue', x + a, y, z + b, 0.38); }
    shelf(x0 + 0.05, x0 + 0.45, -5.6, -1, y, 1.1, 3, 'e'); flat('steel', x1 - 0.06, x1 - 0.02, y + 0.9, y + 2.1, -4.2, -1); flat('white', x1 - 0.066, x1 - 0.06, y + 0.95, y + 2.05, -4.15, -1.05);
  }
  { // 幼兒休息室：木地板、一排排小床墊、棉被櫃
    const y = y1, x0 = -45.25, x1 = -36.7, z0 = 21.6, z1 = 29.2; base(y, x0, x1, z0, z1, 'oakFloor');
    for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) { const x = -43.9 + i * 0.95, z = 24.4 + r * 1.8; flat(['steelBlue', 'pinkTop', 'lightGreen'][(i + r) % 3], x - 0.36, x + 0.36, y + 0.012, y + 0.09, z - 0.65, z + 0.65); flat('white', x - 0.22, x + 0.22, y + 0.09, y + 0.15, z - 0.6, z - 0.32); }
    shelf(x0 + 0.03, x0 + 0.45, 24, 28.6, y, 1.2, 3, 'e');
  }
}
