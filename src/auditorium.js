// 依照片重建的三樓視聽教室：北側（後方）兩扇門，座位一階一階往南降到舞台。單位公尺，y 是走廊地板高。
export const AV = { x0: -4.8, x1: 6, z0: 6.7, z1: 24.2, doors: [-3.8, 5] };

export function buildAuditorium(kit) {
  const { y, box, flat, bar, beam, rod, block, text, signs, polys } = kit, { x0, x1, z0, z1, doors } = AV, N = Math.PI, E = N / 2;
  // ---- 階梯地板：後方最高，往前五階 ----
  flat('avFloor', x0, x1, y, y + 0.012, z0, z1); box('avFloor', x0, x1, y, y + 0.25, z0, 7.2);
  // 前後 11 排：第一排在最低的平地，第二、三排高一階，之後每兩排再高一階
  const steps = [7.2, 9.93, 11.63, 13.33, 15.03, 16.73], level = z => { for (let i = 4; i >= 0; i--) if (z >= steps[i]) return z < 16.73 ? 0.5 - i * 0.1 : 0; return 0.25; };
  for (let i = 0; i < 5; i++) { const h = 0.5 - i * 0.1; box('avFloor', x0, x1, y, y + h, steps[i], steps[i + 1]); flat('avRiser', x0, x1, y + h - 0.1, y + h - 0.004, steps[i + 1], steps[i + 1] + 0.012); flat('steel', x0, x1, y + h - 0.004, y + h + 0.004, steps[i + 1] - 0.03, steps[i + 1] + 0.014); }

  // ---- 天花板：燈盤、出風口、循環扇 ----
  flat('ceilPanel', x0, x1, y + 2.95, y + 3, z0, z1);
  for (const z of [8.2, 10.6, 13, 15.4, 17.8, 20.2, 22.6]) for (const x of [-3.2, 0.6, 4.4]) flat('lamp', x - 0.6, x + 0.6, y + 2.94, y + 2.95, z - 0.3, z + 0.3);
  for (const z of [9.4, 14.2, 19, 23.2]) for (const x of [-3.2, 0.6, 4.4]) { for (let k = 0; k < 4; k++) flat(k % 2 ? 'dark' : 'cream', x - 0.3 + k * 0.06, x + 0.3 - k * 0.06, y + 2.938 - k * 0.004, y + 2.95, z - 0.3 + k * 0.06, z + 0.3 - k * 0.06); flat('pinkRack', x, x + 0.012, y + 2.76, y + 2.94, z, z + 0.004); }
  for (const z of [11.8, 16.6, 21.4]) for (const x of [-1.3, 2.5]) { flat('white', x - 0.3, x + 0.3, y + 2.935, y + 2.95, z - 0.3, z + 0.3); rod('steel', [x, y + 2.9, z], [x, y + 2.935, z], 0.26); rod('white', [x, y + 2.89, z], [x, y + 2.9, z], 0.1); for (let k = 0; k < 6; k++) beam('white', [x, y + 2.896, z], [0.5, 0.008, 0.015], [0, k * N / 6, 0]); }
  flat('white', 0.4, 0.8, y + 2.62, y + 2.76, 18.3, 18.62); rod('screen', [0.68, y + 2.69, 18.62], [0.68, y + 2.69, 18.65], 0.05); rod('steel', [0.6, y + 2.76, 18.45], [0.6, y + 2.95, 18.45], 0.03); // 投影機

  // ---- 牆：白底、桃紅斜帶；前方是淡紫色吸音板與木條 ----
  const F = 19.4, wedge = (c, east, za, zb, lo, hi) => { const a = east ? x1 - 0.026 : x0 + 0.014, b = a + 0.012; polys.push({ color: c, points: [[a, za], [a, zb], [b, zb], [b, za]], y0: [lo[0], lo[1], lo[1], lo[0]].map(h => y + h), y1: [hi[0], hi[1], hi[1], hi[0]].map(h => y + h) }); };
  flat('white', x0, x0 + 0.014, y, y + 2.95, z0, F); flat('white', x1 - 0.014, x1, y, y + 2.95, z0, F);
  wedge('avPink', false, z0, 17.8, [0, 0], [2.5, 0.05]); wedge('avPink', false, z0, 19.2, [2.68, 0], [2.86, 0.16]);
  wedge('avPink', true, z0, F, [0.95, 2.78], [2.95, 2.95]); wedge('avPink', true, z0, F, [0.62, 2.4], [0.78, 2.56]);
  for (const s of [0, 1]) { const X = (a, b) => s ? [x1 - b, x1 - a] : [x0 + a, x0 + b]; flat('trunk', ...X(0.014, 0.024), y, y + 0.08, 16, F); flat('avLilac', ...X(0, 0.03), y, y + 2.95, F, z1); }
  flat('avLilac', x0, x1, y, y + 2.95, z1 - 0.03, z1);
  {
    const V = (z, h0 = 0, h1 = 2.95) => flat('wood', x1 - 0.055, x1 - 0.03, y + h0, y + h1, z - 0.025, z + 0.025), H = (h, a, b) => flat('wood', x1 - 0.055, x1 - 0.03, y + h - 0.02, y + h + 0.02, a, b);
    for (const z of [F + 0.02, 19.75, 21.35, 22.4, 23.6]) V(z); H(2.2, 19.75, 23.6); H(1.4, 21.35, 22.4); H(0.75, 22.4, 23.6);
    flat('dark', x1 - 0.034, x1 - 0.03, y, y + 2.18, 19.78, 21.33); flat('avLilac', x1 - 0.045, x1 - 0.034, y + 0.01, y + 2.17, 19.79, 20.54); flat('avLilac', x1 - 0.045, x1 - 0.034, y + 0.01, y + 2.17, 20.56, 21.32); V(20.55, 0, 2.18); H(1.4, 20.55, 21.33); H(0.7, 19.78, 20.55); // 通往準備室的雙開門（關著）
    for (const z of [20.43, 20.64, 22.52]) flat('screen', x1 - 0.06, x1 - 0.045, y + 0.98, y + 1.14, z, z + 0.05); flat('white', x1 - 0.045, x1 - 0.03, y + 1.15, y + 1.27, F + 0.12, F + 0.24); flat('red', x1 - 0.024, x1 - 0.014, y + 1.2, y + 1.3, F - 0.22, F - 0.16);
    for (const x of [x1 - 0.45, x1 - 0.7, x1 - 0.95]) flat('wood', x, x + 0.045, y, y + 2.95, z1 - 0.055, z1 - 0.03);
  }
  for (const [x, z, s] of [[x0 + 0.24, 11.4, 1], [x1 - 0.24, 11.4, -1], [x0 + 0.24, 18.9, 1], [x1 - 0.24, 18.9, -1]]) { beam('screen', [x, y + 2.55, z], [0.3, 0.42, 0.28], [0, 0, -s * 0.2]); bar('dark', [x, y + 2.7, z], [x, y + 2.95, z], 0.03); }
  flat('cream', x1 - 0.1, x1 - 0.014, y + 2.05, y + 2.28, 18.8, 19.05);

  // ---- 後牆：高窗、時鐘、兩扇附拱形氣窗的門 ----
  {
    const B = (c, a, b, h0, h1, t0 = 0, t1 = 0.014) => flat(c, a, b, y + h0, y + h1, z0 + t0, z0 + t1), [a, b] = doors, L = a + 0.74, R = b - 0.74, m = (L + R) / 2;
    B('white', x0, a - 0.74, 0, 2.95); B('white', b + 0.74, x1, 0, 2.95); B('white', L, R, 0, 1.85); B('white', L, R, 2.5, 2.95); B('avPink', m - 0.32, m + 0.32, 1.85, 2.95, 0, 0.018); B('avPink', b - 1.4, R, 1.7, 2.95, 0, 0.018);
    for (const [p, q, h0, h1, k0, k1] of [[m, R, 1.45, 1.25, 1.75, 1.7]]) { polys.push({ color: 'avPink', points: [[p, z0 + 0.018], [q, z0 + 0.018], [q, z0 + 0.024], [p, z0 + 0.024]], y0: [h0, h1, h1, h0].map(v => y + v - 0.12), y1: [h0, h1, h1, h0].map(v => y + v) }); }
    for (const [p, q] of [[L + 0.1, m - 0.34], [m + 0.34, b - 1.42]]) { for (let i = 0; i <= 4; i++) B('white', p + (q - p - 0.05) * i / 4, p + (q - p - 0.05) * i / 4 + 0.05, 1.83, 2.52, 0, 0.05); for (const h of [1.83, 2.46]) B('white', p, q, h, h + 0.06, 0, 0.05); }
    rod('steel', [m, y + 2.2, z0 + 0.018], [m, y + 2.2, z0 + 0.05], 0.17); rod('white', [m, y + 2.2, z0 + 0.05], [m, y + 2.2, z0 + 0.055], 0.15); flat('screen', m - 0.006, m + 0.006, y + 2.2, y + 2.32, z0 + 0.056, z0 + 0.06); flat('screen', m, m + 0.085, y + 2.194, y + 2.206, z0 + 0.056, z0 + 0.06);
    for (const d of doors) {
      for (const s of [-0.72, 0.66]) flat('maroon', d + s, d + s + 0.06, y, y + 2.95, z0 - 0.12, z0 + 0.05); flat('maroon', d - 0.72, d + 0.72, y + 2.27, y + 2.33, z0 - 0.12, z0 + 0.05); B('frosted', d - 0.66, d + 0.66, 2.33, 2.95, 0, 0.006);
      for (let i = 0; i < 12; i++) { const P = q => [d + 0.62 * Math.cos(q), y + 2.34 + 0.55 * Math.sin(q), z0 + 0.03]; bar('dark', P(i * N / 12), P((i + 1) * N / 12), 0.02); }
      for (let i = 1; i < 6; i++) { const q = i * N / 6, c = [d + 0.47 * Math.cos(q), y + 2.34 + 0.41 * Math.sin(q)]; bar('dark', [d, y + 2.34, z0 + 0.03], [d + 0.4 * Math.cos(q), y + 2.34 + 0.34 * Math.sin(q), z0 + 0.03], 0.014); for (let k = 0; k < 8; k++) bar('dark', [c[0] + 0.07 * Math.cos(k * N / 4), c[1] + 0.07 * Math.sin(k * N / 4), z0 + 0.03], [c[0] + 0.07 * Math.cos((k + 1) * N / 4), c[1] + 0.07 * Math.sin((k + 1) * N / 4), z0 + 0.03], 0.012); }
      for (const s of [-1, 1]) { const u = d + s * 0.68; for (const [p, q] of [[6.76, 6.82], [7.34, 7.4]]) flat('maroon', u - 0.02, u + 0.02, y + 0.52, y + 2.25, p, q); for (const h of [0.52, 1.2, 2.19]) flat('maroon', u - 0.02, u + 0.02, y + h, y + h + 0.06, 6.76, 7.4); flat('glass', u - 0.006, u + 0.006, y + 0.58, y + 2.19, 6.82, 7.34); for (let k = 1; k < 5; k++) flat('steel', u - 0.01, u + 0.01, y + 0.58, y + 2.19, 6.82 + k * 0.105, 6.828 + k * 0.105); } // 往內推開的門片
    }
    box('white', a + 0.8, a + 1.25, y + 2.55, y + 2.9, z0 + 0.02, z0 + 0.14, false);
  }

  // ---- 座位：藍色塑膠椅，扶手收著寫字板，椅下有置物網架 ----
  const row = (xa, n, z, c) => {
    const f = y + level(z), P = 0.52;
    for (let i = 0; i < n; i++) {
      const x = xa + (i + 0.5) * P; flat(c, x - 0.21, x + 0.21, f + 0.4, f + 0.43, z - 0.18, z + 0.22); beam(c, [x, f + 0.63, z - 0.24], [0.42, 0.44, 0.03], [-0.2, 0, 0]); beam(c, [x, f + 0.855, z - 0.284], [0.34, 0.05, 0.03], [-0.2, 0, 0]); beam('screen', [x, f + 0.51, z - 0.2], [0.22, 0.025, 0.012], [-0.2, 0, 0]);
      for (let k = 0; k < 4; k++) flat('screen', x - 0.17, x + 0.17, f + 0.22, f + 0.228, z - 0.1 + k * 0.08, z - 0.092 + k * 0.08);
    }
    for (let i = 0; i <= n; i++) { const x = xa + i * P; flat('screen', x - 0.022, x + 0.022, f + 0.6, f + 0.64, z - 0.2, z + 0.16); flat('screen', x - 0.018, x + 0.018, f + 0.36, f + 0.6, z + 0.12, z + 0.16); if (i < n) flat('cream', x + 0.024, x + 0.036, f + 0.34, f + 0.6, z - 0.14, z + 0.1); if (i % 2 === 0) { flat('screen', x - 0.03, x + 0.03, f, f + 0.4, z - 0.03, z + 0.03); flat('screen', x - 0.03, x + 0.03, f, f + 0.025, z - 0.2, z + 0.2); } }
    flat('screen', xa, xa + n * P, f + 0.34, f + 0.38, z - 0.02, z + 0.02); block(xa - 0.02, xa + n * P + 0.02, z - 0.27, z + 0.2, f, 0.8);
  };
  for (let i = 0; i < 11; i++) { const z = 17.15 - i * 0.85, c = i ? 'seatBlue' : 'seatNavy'; row(x0 + 0.06, 4, z, c); row(0.6 - 2.08, 8, z, c); row(x1 - 2.14, 4, z, c); } // 中間 8 人、兩側各 4 人

  // ---- 舞台：左前方圓角、木紋立面；移動白板、三支麥克風、講桌、布幕盒 ----
  {
    const h = 0.2, edge = (g, r) => [[x0, 20.4 - g], ...Array.from({ length: 7 }, (_, i) => [x1 - 1.4 - r + (r + g) * Math.sin(i * E / 6), 20.4 + r - (r + g) * Math.cos(i * E / 6)]), [x1 - 1.4 + g, z1], [x0, z1]];
    polys.push({ color: 'avRiser', points: edge(0, 0.6), y0: y, y1: y + h - 0.02 }, { color: 'wood', points: edge(0.02, 0.6), y0: y + h - 0.03, y1: y + h - 0.01 }, { color: 'avFloor', points: edge(0, 0.6), y0: y + h - 0.02, y1: y + h });
    block(x0, x1 - 1.8, 20.4, 20.7, y, h); block(x0, x1 - 1.4, 20.7, z1, y, h);
    const s = y + h; flat('white', -1.9, 3, y + 2.82, y + 2.94, z1 - 0.32, z1 - 0.18); flat('screen', -1.8, 2.9, y + 2.81, y + 2.82, z1 - 0.27, z1 - 0.24);
    flat('steel', 2, 3.5, s + 0.92, s + 1.82, 23.7, 23.72); flat('white', 2.03, 3.47, s + 0.95, s + 1.79, 23.69, 23.7); flat('navy', 2.35, 2.85, s + 1.02, s + 1.76, 23.684, 23.69); text('英語\n朗讀比賽', 2.6, s + 1.58, 23.68, N, 0.44, 0.24, '#2f4a78', '#f5f1d8'); rod('amber', [2.55, s + 1.2, 23.684], [2.55, s + 1.2, 23.68], 0.13);
    for (const x of [2, 3.46]) { flat('screen', x, x + 0.04, s + 0.08, s + 1.5, 23.72, 23.76); flat('screen', x, x + 0.04, s + 0.08, s + 0.12, 23.46, 24.02); for (const z of [23.5, 23.98]) rod('screen', [x, s + 0.04, z], [x + 0.04, s + 0.04, z], 0.04); } flat('screen', 2, 3.5, s + 0.3, s + 0.35, 23.72, 23.76); flat('screen', 2, 3.5, s + 0.86, s + 0.9, 23.62, 23.76); block(1.98, 3.52, 23.5, 24.02, s, 1.8);
    for (const [x, z] of [[2.5, 22.2], [1.6, 22], [0.7, 21.8]]) { rod('screen', [x, s + 0.12, z], [x, s + 1.12, z], 0.014); for (let k = 0; k < 3; k++) bar('screen', [x, s + 0.16, z], [x + 0.28 * Math.cos(k * 2.1), s + 0.015, z + 0.28 * Math.sin(k * 2.1)], 0.02); bar('screen', [x + 0.22, s + 0.96, z + 0.18], [x - 0.3, s + 1.3, z - 0.28], 0.016); rod('steel', [x - 0.3, s + 1.3, z - 0.28], [x - 0.4, s + 1.37, z - 0.37], 0.025, 0.03); block(x - 0.12, x + 0.12, z - 0.12, z + 0.12, s, 1.2); }
    box('maroon', -4.2, -3.55, y, y + 1.08, 19.5, 19.95); flat('white', -4.3, -3.45, y + 1.02, y + 1.16, 19.42, 20.02); flat('white', -4.22, -3.53, y, y + 0.08, 19.46, 19.98); bar('screen', [-3.85, y + 1.16, 19.6], [-3.85, y + 1.42, 19.5], 0.014); // 講桌
  }
}
