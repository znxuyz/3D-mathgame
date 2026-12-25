// 一般教室：依照兩張實拍。二、三樓是磨石子地、淺木紋桌面配白色鐵腳與藍綠色塑膠椅；一樓是綠色地板與全木桌椅（樓層分配已確認）。
// Z(顏色, 離黑板 a..b, 高 ya..yb, 由中央往左手邊 p..q)、U 同樣但直接給世界座標 z；block 是看不見的碰撞體
export function furnishClass({ Z, U, block, say, rod, len, x0, x1, z0, z1, y, cz, s, k }) {
  const upper = y > 2; let seed = 97 + k * 131; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, pick = a => a[rnd() * a.length | 0];
  const KIT = ['navy', 'red', 'key', 'orange', 'mural', 'purple', 'lightGreen', 'dark'];
  // 格柵燈：白框，中間三排燈管
  for (const u of [2.2, 4.6, 7]) for (const p of [-3, 0, 3]) { U('white', u - 0.63, u + 0.63, 2.942, 2.95, cz + p - 0.33, cz + p + 0.33); U('troffer', u - 0.6, u + 0.6, 2.932, 2.942, cz + p - 0.3, cz + p + 0.3); }

  // 三十套課桌椅
  for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) {
    const u = 2.35 + i * 1.12 + (rnd() - 0.5) * 0.05, p = (j - 2.5) * Math.min(1.22, ((z1 - z0) / 2 - 1.8) / 2.5) + (rnd() - 0.5) * 0.04, c = u + 0.4 + rnd() * 0.1, m = p + (rnd() - 0.5) * 0.07;
    if (upper) {
      Z('maple', u, u + 0.43, 0.695, 0.72, p - 0.31, p + 0.31);
      Z('white', u + 0.03, u + 0.38, 0.54, 0.552, p - 0.26, p + 0.26); Z('white', u + 0.03, u + 0.042, 0.54, 0.695, p - 0.26, p + 0.26); // 抽屜
      for (const q of [-0.275, 0.25]) { Z('white', u + 0.05, u + 0.075, 0.03, 0.695, p + q, p + q + 0.025); Z('white', u + 0.33, u + 0.355, 0.03, 0.695, p + q, p + q + 0.025); Z('white', u + 0.01, u + 0.42, 0.012, 0.035, p + q, p + q + 0.025); Z('white', u + 0.03, u + 0.38, 0.54, 0.6, p + q, p + q + 0.012); }
      Z('chairTeal', c, c + 0.36, 0.4, 0.42, m - 0.185, m + 0.185); Z('chairTeal', c + 0.35, c + 0.37, 0.54, 0.8, m - 0.18, m + 0.18);
      for (const q of [-0.18, 0.16]) { Z('white', c + 0.02, c + 0.04, 0, 0.4, m + q, m + q + 0.02); Z('white', c + 0.33, c + 0.35, 0, 0.78, m + q, m + q + 0.02); Z('white', c + 0.02, c + 0.35, 0.16, 0.175, m + q, m + q + 0.02); }
    } else {
      Z('desk', u, u + 0.45, 0.69, 0.72, p - 0.32, p + 0.32); Z('wood', u + 0.03, u + 0.42, 0.52, 0.535, p - 0.27, p + 0.27); Z('wood', u + 0.03, u + 0.05, 0.535, 0.69, p - 0.27, p + 0.27);
      for (const q of [-0.3, 0.255]) { Z('wood', u + 0.02, u + 0.065, 0, 0.69, p + q, p + q + 0.045); Z('wood', u + 0.385, u + 0.43, 0, 0.69, p + q, p + q + 0.045); Z('wood', u + 0.065, u + 0.385, 0.12, 0.165, p + q + 0.01, p + q + 0.035); Z('wood', u + 0.065, u + 0.385, 0.52, 0.69, p + q + 0.01, p + q + 0.03); }
      Z('desk', c, c + 0.36, 0.4, 0.425, m - 0.19, m + 0.19);
      for (const h of [0.52, 0.7]) Z('desk', c + 0.335, c + 0.355, h, h + 0.1, m - 0.15, m + 0.15);
      for (const q of [-0.19, 0.15]) { Z('wood', c + 0.01, c + 0.05, 0, 0.4, m + q, m + q + 0.04); Z('wood', c + 0.325, c + 0.365, 0, 0.82, m + q, m + q + 0.04); Z('wood', c + 0.05, c + 0.325, 0.18, 0.21, m + q + 0.01, m + q + 0.03); }
    }
    block(u, u + 0.45, 0.72, p - 0.32, p + 0.32);
    const t = rnd(); // 有些座位掛著書包、放著課本或水壺
    if (t < 0.4) { const b = pick(KIT); Z(b, c + 0.385, c + 0.5, 0.34, 0.72, m - 0.14, m + 0.14); Z(b, c + 0.5, c + 0.53, 0.38, 0.55, m - 0.1, m + 0.1); }
    if (t > 0.3 && t < 0.62) { const q = p - 0.2 + rnd() * 0.12; Z(pick(KIT), u + 0.1, u + 0.31, 0.72, 0.732, q, q + 0.16); Z('white', u + 0.1, u + 0.305, 0.732, 0.742, q + 0.005, q + 0.155); }
    if (t > 0.74) { const q = p + 0.17; Z(pick(['mural', 'paleBlue', 'pinkRack', 'lightGreen']), u + 0.06, u + 0.12, 0.72, 0.9, q, q + 0.06); Z('white', u + 0.07, u + 0.11, 0.9, 0.93, q + 0.01, q + 0.05); }
    if (rnd() < 0.6) Z(pick(['white', 'paleBlue', 'yellow', 'mural']), u + 0.07, u + 0.33, 0.552, 0.6 + rnd() * 0.05, p - 0.2, p + 0.12); // 抽屜裡的書
  }

  // 黑板：接縫、板溝裡的粉筆與板擦；觸控螢幕關著
  for (const p of [-2.35, 2.35]) Z('screen', 0.08, 0.083, 0.88, 2.07, p - 0.004, p + 0.004);
  Z('stainless', 0.03, 0.09, 2.07, 2.13, -3.05, 3.05); for (const p of [-3.05, 3]) Z('stainless', 0.03, 0.09, 0.84, 2.07, p, p + 0.05);
  for (const p of [-1.9, 1.6]) Z('navy', 0.09, 0.14, 0.84, 0.875, p, p + 0.13); for (let i = 0; i < 6; i++) Z(['white', 'yellow', 'red'][i % 3], 0.1, 0.112, 0.84, 0.852, -2.6 + i * 0.12, -2.53 + i * 0.12);
  say('值\n日\n生', 0.09, 1.72, -2.68, 0.16, 0.42, null, '#eef2ec');
  Z('screen', 0.08, 0.17, 0.86, 2.09, -1.12, 1.12); Z('glossBlack', 0.17, 0.176, 0.95, 2.05, -1.07, 1.07); Z('dark', 0.17, 0.178, 0.88, 0.93, -1.07, 1.07);
  U('dark', 0, 0.015, 0.012, 0.1, z0, z1); U('dark', len - 0.015, len, 0.012, 0.1, z0, z1); // 踢腳
  // 講桌（摺疊桌）、資訊講桌、老師的桌子
  Z('white', 1.05, 1.65, 0.7, 0.735, -1.2, 1.2); for (const p of [-1.05, 1.03]) { Z('dark', 1.12, 1.145, 0, 0.7, p, p + 0.025); Z('dark', 1.555, 1.58, 0, 0.7, p, p + 0.025); Z('dark', 1.145, 1.555, 0.12, 0.14, p, p + 0.02); } block(1.05, 1.65, 0.74, -1.2, 1.2);
  Z('dark', 0.3, 0.95, 0, 0.95, 2.6, 3.2, true); Z('steel', 0.952, 0.956, 0.1, 0.85, 2.68, 2.9); Z('screen', 0.45, 0.8, 0.95, 0.965, 2.7, 3.1);
  Z('white', 0.25, 0.85, 0.68, 0.74, 3.3, 4.2); Z('steel', 0.25, 0.85, 0, 0.68, 3.3, 3.35); Z('screen', 0.4, 0.43, 0.84, 1.16, 3.5, 4); Z('screen', 0.42, 0.45, 0.74, 0.86, 3.72, 3.78); Z('dark', 0.55, 0.7, 0.74, 0.76, 3.52, 3.92);
  // 字畫四幅、時鐘
  ['yellow', 'red', 'navy', 'orange'].forEach((c, i) => { const p = 1.05 - i * 0.7; Z(c, 0.02, 0.04, 2.36, 2.7, p - 0.2, p + 0.2); Z('white', 0.04, 0.05, 2.4, 2.66, p - 0.16, p + 0.16); for (let r = 0; r < 3; r++) Z(['red', 'navy', 'purple'][r], 0.05, 0.052, 2.44 + r * 0.075, 2.475 + r * 0.075, p - 0.11, p + 0.11); });
  const q = cz - s * 3.6; rod('dark', [x1 - 0.02, y + 2.1, q], [x1 - 0.06, y + 2.1, q], 0.185); rod('white', [x1 - 0.03, y + 2.1, q], [x1 - 0.07, y + 2.1, q], 0.165);
  U('dark', 0.07, 0.076, 2.1, 2.2, q - 0.007, q + 0.007); U('dark', 0.07, 0.076, 2.02, 2.1, q - 0.008, q + 0.008); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, h = 2.1 + Math.cos(a) * 0.14, z = q + Math.sin(a) * 0.14; U('dark', 0.07, 0.074, h - 0.009, h + 0.009, z - 0.006, z + 0.006); }
  Z('green', 0.02, 0.04, 1.4, 2.2, 3.35, 4.3); for (let i = 0; i < 6; i++) Z(['white', 'cream', 'yellow'][i % 3], 0.04, 0.045, 1.47 + (i / 3 | 0) * 0.36, 1.78 + (i / 3 | 0) * 0.36, 3.42 + (i % 3) * 0.29, 3.65 + (i % 3) * 0.29);

  // 教室後方：布告欄貼滿作品，下面是置物櫃
  U('stainless', len - 0.05, len - 0.02, 0.97, 2.23, z0 + 0.97, z1 - 2.37); U('board', len - 0.055, len - 0.05, 1, 2.2, z0 + 1, z1 - 2.4);
  for (let r = 0; r < 2; r++) for (let i = 0, n = Math.floor((z1 - z0 - 3.4) / 0.59); i < n; i++) { const a = z0 + 1 + (z1 - z0 - 3.4) * (i + 0.5) / n - 0.18, h = 1.08 + r * 0.55 + (rnd() - 0.5) * 0.04; U('white', len - 0.062, len - 0.055, h, h + 0.46, a, a + 0.36); U(pick(['yellow', 'mural', 'red', 'lightGreen', 'orange', 'paleBlue', 'key']), len - 0.066, len - 0.062, h + 0.12, h + 0.42, a + 0.03, a + 0.33); }
  U('cabinet', len - 0.45, len - 0.02, 0, 0.75, z0 + 0.6, z1 - 2.4, true); U('white', len - 0.47, len - 0.02, 0.75, 0.79, z0 + 0.6, z1 - 2.4);
  for (let a = z0 + 0.6; a < z1 - 2.5; a += 0.5) { U('steel', len - 0.456, len - 0.45, 0.04, 0.75, a - 0.012, a + 0.012); U('steel', len - 0.456, len - 0.45, 0.385, 0.405, a, Math.min(a + 0.5, z1 - 2.4)); for (const h of [0.2, 0.56]) U('dark', len - 0.47, len - 0.45, h, h + 0.035, a + 0.4, a + 0.435); }

  // 窗下藍色矮櫃：灰框、黑色把手；檯面上放著書本與收納盒
  for (const [a, b, face] of [[z0, z0 + 0.4, 1], [z1 - 0.4, z1, -1]]) {
    const u0 = 2.1, u1 = len - 2.7, f = face > 0 ? b : a; U('cabinet', u0, u1, 0, 0.72, a, b, true); U('white', u0, u1, 0.72, 0.76, a - 0, b);
    const front = (c, m, n, h0, h1, d) => U(c, m, n, h0, h1, Math.min(f, f + face * d), Math.max(f, f + face * d));
    for (let u = u0; u < u1 - 0.1; u += 0.55) { front('steel', u - 0.012, u + 0.012, 0.05, 0.72, 0.006); front('steel', u, Math.min(u + 0.55, u1), 0.375, 0.395, 0.006); for (const h of [0.2, 0.54]) front('dark', u + 0.44, u + 0.475, h, h + 0.035, 0.02); }
    front('dark', u0, u1, 0, 0.05, 0.004);
    for (let u = u0 + 0.2 + rnd() * 0.4; u < u1 - 0.6; u += 0.5 + rnd() * 0.9) {
      const e = face > 0 ? a + 0.06 : b - 0.3;
      if (rnd() < 0.55) { let v = u; for (let i = 0; i < 7; i++) { const w = 0.02 + rnd() * 0.02; U(pick([...KIT, 'white', 'cream']), v, v + w, 0.76, 0.94 + rnd() * 0.07, e, e + 0.2); v += w + 0.002; } }
      else U(pick(['paleBlue', 'pinkRack', 'white', 'lightGreen']), u, u + 0.32, 0.76, 0.89, e, e + 0.22);
    }
  }
}

// 兩側牆：中段綁起來的格紋窗簾、牆柱上的標語海報。a..b 是窗戶範圍，piers 是中間的牆柱
export function drape({ box, say, y, z, face, a, b, piers, posters, half = 0.22, top = 2.6, foot = 0.95 }) {
  const near = z + face * 0.05, far = z + face * 0.15, N = 15, S = Array.from({ length: N }, (_, i) => { const t = (i + 0.5) / N; return t < 0.6 ? 1 - 0.55 * (t / 0.6) ** 2.6 : 0.45 + 0.4 * ((t - 0.6) / 0.4) ** 0.6; }), lap = (x, dir) => S.forEach((w, i) => { // 靠牆柱那一側是直的，另一側往綁帶收攏
    const h = (top - foot) / N, w1 = 0.42 * w, hi = y + top - i * h, tie = i === 8; box(tie ? 'cream' : 'curtain', dir > 0 ? x : x - w1, dir > 0 ? x + w1 : x, hi - h, hi, Math.min(near, far), Math.max(near, far), false);
  });
  lap(a + 0.05, 1); lap(b - 0.05, -1); for (const p of piers) { lap(p - half, -1); lap(p + half, 1); }
  box('stainless', a, b, y + top, y + top + 0.025, Math.min(z + face * 0.09, z + face * 0.115), Math.max(z + face * 0.09, z + face * 0.115), false);
  (half > 0.5 ? [piers[0] - 0.45, piers[0] + 0.45] : piers).forEach((p, i) => { if (!posters?.[i]) return; const at = (c, w, h0, h1, d0, d1) => box(c, p - w, p + w, y + h0, y + h1, Math.min(z + face * d0, z + face * d1), Math.max(z + face * d0, z + face * d1), false);
    at('board', 0.2, 1.22, 1.86, 0.022, 0.034); say(posters[i], p, 1.54, z + face * 0.037, face > 0 ? 0 : Math.PI, 0.32, 0.54, '#f7f4ee', '#cf4a2c'); at('cream', 0.09, 2.06, 2.28, 0.022, 0.13); at('steel', 0.065, 2.09, 2.25, 0.13, 0.134); });
}
