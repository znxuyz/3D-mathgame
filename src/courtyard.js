// 依照片重建：中庭、西側兩層連廊與月洞圓環、教室走廊的細部、西側停車場與車道。
export function buildCourtyard({ FLOOR0, FLOOR_H, SLAB, RAIL, BACK, box, beam, bar, rod, boxes, signs, polys, arcs, lumps, trees, paint, blocker, arcPoints, solidPoly }) {
  const y1 = FLOOR0, y2 = FLOOR0 + FLOOR_H, r2 = FLOOR0 + 2 * FLOOR_H, r3 = FLOOR0 + 3 * FLOOR_H, H = FLOOR_H - SLAB;
  const flat = (c, ...v) => box(c, ...v, false), F0 = 6.5, B0 = BACK.edge, E = Math.PI / 2;
  const block = (x0, x1, z0, z1, a, b) => boxes.push({ color: null, solid: true, x0, x1, y0: a, y1: b, z0, z1 });
  const disc = (color, x, z, r, a, b, from = 0, to = Math.PI * 2, n = 32) => polys.push({ color, points: arcPoints(x, z, r, from, to, n).slice(0, to - from > 6 ? n : n + 1), y0: a, y1: b });

  // ---- 地面：西邊水泥鋪面、中間紅灰磚、東邊泥土花圃 ----
  paint('washed', -58, -45, F0, B0); paint('paver', -45, -32.6, F0, B0); paint('soil', -32.6, -15.5, F0, B0); paint('garden', -32.6, -17, F0, 8.2, 2); paint('garden', -24, -17, 16.8, B0, 2);
  paint('concrete', -45.2, -44.9, F0, B0, 2); paint('concrete', -32.75, -32.5, F0, B0, 3); for (const z of [7.5, B0 - 1.05]) paint('concrete', -45, -35.6, z, z + 0.12, 2);
  for (const s of [0, 1]) { // 兩側草地、鐵收邊、卵石帶：靠前棟是白卵石，靠後棟是黑卵石
    const m = z => s ? F0 + B0 - z : z, pts = [[-57.7, 7.9], [-49.7, 7.9], [-48.9, 8.4], [-49.3, 9.4], [-51.4, 10.4], [-54, 10.7], [-57.7, 10.7]].map(([x, z]) => [x, m(z)]);
    polys.push({ color: 'garden', points: pts, y0: 0, y1: 0.07 });
    pts.slice(0, 5).forEach((p, i) => { const q = pts[i + 1]; if (i < 5) bar('steel', [p[0], 0.05, p[1]], [q[0], 0.05, q[1]], 0.07); });
    flat(s ? 'pebbleDark' : 'pebbleWhite', -57.9, -48.6, -0.1, 0.045, Math.min(m(F0 + 0.05), m(7.88)), Math.max(m(F0 + 0.05), m(7.88)));
    flat('maroon', -57.9, -49.9, 0, 0.3, Math.min(m(F0 + 0.02), m(F0 + 0.14)), Math.max(m(F0 + 0.02), m(F0 + 0.14)));
  }

  // ---- 圓形木椅花台：大理石、鵝卵石與桂花 ----
  {
    const x = -39.6, z = 12.45, R = 2.15, r = 1.45;
    arcs.push({ color: 'darkWood', x, z, r: R - 0.04, from: 0, to: Math.PI * 2, y0: 0, y1: 0.42 }, { color: 'dark', x, z, r: r + 0.03, from: 0, to: Math.PI * 2, y0: 0, y1: 0.42 });
    disc('soil', x, z, r + 0.02, 0, 0.16); disc('asphalt', x, z, R + 0.3, 0, 0.035);
    for (let i = 0; i < 52; i++) { const q = i * Math.PI / 26, c = (R + r) / 2; beam(i % 5 ? 'darkWood' : 'maroon', [x + c * Math.sin(q), 0.44, z + c * Math.cos(q)], [2 * Math.PI * c / 52 - 0.012, 0.05, R - r], [0, q, 0]); if (i % 2) beam('maroon', [x + (R - 0.02) * Math.sin(q), 0.21, z + (R - 0.02) * Math.cos(q)], [0.02, 0.42, 0.03], [0, q, 0]); }
    solidPoly(arcPoints(x, z, R, 0, Math.PI * 2, 20), 0.46); block(x - 0.95, x + 0.95, z - 0.95, z + 0.95, 0, 1.15);
    lumps.push({ color: 'rock', at: [x - 0.62, 0.42, z + 0.5], size: [0.72, 0.5, 0.52], rot: 0.5 }, { color: 'rock', at: [x + 0.62, 0.46, z + 0.38], size: [0.62, 0.55, 0.5], rot: -0.6 }, { color: 'rock', at: [x + 0.1, 0.4, z - 0.75], size: [0.6, 0.45, 0.42], rot: 0.1 });
    for (let i = 0; i < 22; i++) { const q = i * 0.29 + (i % 3) * 0.06, c = 1.2 + (i % 4) * 0.05; lumps.push({ color: i % 3 ? 'pebble' : 'cream', at: [x + c * Math.sin(q), 0.19, z + c * Math.cos(q)], size: [0.1 + (i % 3) * 0.02, 0.06, 0.07], rot: q }); }
    trees.push([x, z - 0.1, 0.52, 0.42, 12]);
  }

  // ---- 花圃的樹、燈柱、藍色浪板 ----
  trees.push([-29.4, 11.4, 1.02, 0, 4], [-30.4, 15.3, 1.05, 0, 0], [-33.4, 9.4, 0.62, 0, 12], [-33.2, 16, 0.6, 0, 12], [-26.6, 9.2, 0.75, 0, 12], [-26, 16.4, 0.7, 0, 12]);
  lumps.push({ color: 'trunk', at: [-27.6, 0.12, 13.2], size: [0.4, 0.3, 0.35], rot: 0.4 });
  for (const [x, z] of [[-31.4, 7.4], [-27.8, 14], [-31.6, 17.5]]) { // 黑色燈柱、黃色燈罩
    box('screen', x - 0.05, x + 0.05, 0, 3, z - 0.05, z + 0.05); rod('amber', [x, 3, z], [x, 3.4, z], 0.14); flat('dark', x - 0.16, x + 0.16, 2.97, 3.02, z - 0.16, z + 0.16); flat('gold', x - 0.13, x + 0.13, 3.4, 3.43, z - 0.13, z + 0.13);
  }
  beam('blueMetal', [-16.85, 0.86, 10], [2.5, 0.04, 5], [0, 0, 0.09]); block(-18.05, -15.6, 7.5, 12.5, 0, 0.95); for (const z of [7.6, 10, 12.4]) for (const x of [-17.95, -15.75]) flat('steel', x, x + 0.05, 0, 0.78, z, z + 0.05);

  // ---- 前、後棟面向中庭的突出柱框 ----
  const frame = (z, o, x0, x1, floors) => { // o：往中庭的方向
    const Z = (a, b) => [Math.min(z + o * a, z + o * b), Math.max(z + o * a, z + o * b)], top = FLOOR0 + floors * FLOOR_H + 0.92;
    for (const x of [x0, x1 - 0.45]) box('whiteTile', x, x + 0.45, 0, top, ...Z(-0.02, 0.62));
    for (let L = 0; L <= floors; L++) { const y = FLOOR0 + L * FLOOR_H, h = L === floors ? 0.92 : L ? RAIL : 0.9; box('whiteTile', x0 + 0.45, x1 - 0.45, L ? y - 0.46 : 0, y + h, ...Z(0, 0.55)); flat('sill', x0 + 0.45, x1 - 0.45, y + h, y + h + 0.06, ...Z(-0.1, 0.6)); }
    flat('sill', x0 - 0.03, x1 + 0.03, top, top + 0.06, ...Z(-0.1, 0.66));
  };
  frame(F0, 1, -50.1, -45.2, 3); frame(F0, 1, -35.75, -30.8, 3); frame(B0, -1, -49.9, -45.2, 2); frame(B0, -1, -36.75, -32, 2);

  // ---- 教室走廊：地坪接縫、洗手台與木棧板 ----
  for (const [z0, z1] of [[F0 - 3, F0], [B0, B0 + 3]]) { flat('asphalt', -62.4, -15.6, y1 + 0.012, y1 + 0.015, (z0 + z1) / 2, (z0 + z1) / 2 + 0.015); for (let x = -57; x < -16; x += 1.5) flat('asphalt', x, x + 0.012, y1 + 0.012, y1 + 0.015, z0, z1); }
  const trough = (x0, x1, z, o, h = 0.72) => { // 磁磚洗手台：靠牆 z，往 o 方向突出
    const Z = (a, b) => [Math.min(z + o * a, z + o * b), Math.max(z + o * a, z + o * b)];
    box('pinkTile', x0, x1, y1 + 0.42, y1 + h, ...Z(0.42, 0.52)); box('pinkTile', x0, x1, y1 + 0.36, y1 + 0.46, ...Z(0, 0.52)); for (const x of [x0, x1 - 0.12]) box('pinkTile', x, x + 0.12, y1, y1 + h, ...Z(0, 0.52));
    flat('steel', x0, x1, y1 + h + 0.12, y1 + h + 0.15, ...Z(0, 0.03)); for (let x = x0 + 0.25; x < x1 - 0.1; x += 0.35) { flat('steel', x, x + 0.03, y1 + h + 0.1, y1 + h + 0.15, ...Z(0, 0.16)); flat('steel', x, x + 0.03, y1 + h + 0.02, y1 + h + 0.12, ...Z(0.13, 0.16)); }
    box('greyWood', x0 + 0.1, x1 - 0.1, y1 + 0.1, y1 + 0.14, ...Z(0.55, 1.15)); for (const q of [0.57, 0.83, 1.09]) flat('trunk', x0 + 0.1, x1 - 0.1, y1, y1 + 0.1, ...Z(q, q + 0.06));
  };
  trough(-33.3, -31.5, F0 - 0.26, -1); trough(-34.2, -32.5, B0 + 0.26, 1);
  const bucket = (x, y, z, c = 'red', s = 1) => rod(c, [x, y, z], [x, y + 0.27 * s, z], 0.11 * s, 0.15 * s);
  bucket(-30.6, y1, 3.85); bucket(-31.9, y1 + 0.96, B0 + 0.14, 'orange', 0.9); bucket(-41.8, y1 + 0.55, B0 + 2.7, 'red', 1); bucket(-41.8, y1 + 0.02, B0 + 2.7, 'amber', 1);
  for (const [a, b, h] of [[-42.05, -41.55, 0.55]]) { box('trunk', a, b, y1 + h - 0.04, y1 + h, B0 + 2.5, B0 + 2.92); for (const x of [a, b - 0.04]) for (const z of [2.5, 2.88]) flat('trunk', x, x + 0.04, y1, y1 + h, B0 + z, B0 + z + 0.04); }

  // ---- 中棟一樓西走廊往中庭凸出的半圓：矮牆、弧形磁磚座椅、青色遮簷 ----
  {
    const x = -15.5, z = 15, R = 2.2, A = -Math.PI;
    disc('floorTile', x, z, R, 0, y1 + 0.012, A, 0, 18); solidPoly(arcPoints(x, z, R, A, 0, 14), y1);
    arcs.push({ color: 'whiteTile', x, z, r: R, from: A, to: 0, y0: 0, y1: y1 + 0.9 }, { color: 'pinkTile', x, z, r: R - 0.18, from: A, to: 0, y0: y1, y1: y1 + 0.9 }, { color: 'cyan', x, z, r: R + 0.03, from: A, to: 0, y0: y2 - 0.42, y1: y2 - 0.12 });
    for (let i = 0; i < 18; i++) {
      const q = A + (i + 0.5) * Math.PI / 18, at = r => [x + r * Math.sin(q), z + r * Math.cos(q)], w = Math.PI / 18, [a, b] = at(R - 0.09), [c, d] = at(R - 0.42);
      beam('sill', [a, y1 + 0.93, b], [w * R + 0.02, 0.06, 0.26], [0, q, 0]); block(a - 0.13, a + 0.13, b - 0.13, b + 0.13, y1, y1 + 0.95);
      beam('pinkTile', [c, y1 + 0.4, d], [w * (R - 0.2), 0.1, 0.48], [0, q, 0]); if (i % 4 === 1) beam('pinkTile', [c, y1 + 0.17, d], [0.14, 0.35, 0.46], [0, q, 0]); block(c - 0.18, c + 0.18, d - 0.18, d + 0.18, y1, y1 + 0.45);
      if (i % 3 === 1) { rod('brickRed', [a, y1 + 0.96, b], [a, y1 + 1.08, b], 0.05, 0.08); lumps.push({ color: 'garden', at: [a, y1 + 1.17, b], size: [0.13, 0.12, 0.13], rot: i }); }
    }
    for (const q of [12.75, 17]) box('whiteTile', -15.5, -15.1, y1, y1 + H, q, q + 0.35);
    flat('shutter', -15.4, -12.6, y1 + 2.75, y1 + H, 31.1, 31.38); // 走廊底的鐵捲門箱
  }

  // ---- 西側連廊（兩層）與月洞圓環 ----
  const X0 = -62.5, X1 = -58, C = 12.3, R = 2.7, G0 = C - R, G1 = C + R;
  box('slab', X0, X1, 0, y1, F0, B0); flat('terrazzo', X0, X1, y1, y1 + 0.012, F0, B0);
  box('slab', X0, X1, y2 - SLAB, y2, F0, B0); flat('terrazzo', X0, X1, y2, y2 + 0.012, F0, B0); box('slab', X0, X1, y2 + H, r2, F0, B0);
  for (const y of [y2, r2]) disc('slab', X1, C, R - 0.03, y - SLAB, y, 0, Math.PI, 20); // 兩層半圓陽台
  disc('terrazzo', X1 - 0.01, C, R - 0.2, y2, y2 + 0.012, 0, Math.PI, 20);
  for (let z = G0; z < G1; z += 0.3) { const w = Math.sqrt(Math.max(0, R * R - Math.max((z - C) ** 2, (z + 0.3 - C) ** 2))); for (const y of [y2, r2]) if (w) block(X1, X1 + w, z, z + 0.3, y - SLAB, y); } // 陽台地板的碰撞
  for (const [y, h] of [[y2, RAIL], [r2, 0.9]]) {
    arcs.push({ color: 'lilac', x: X1, z: C, r: R, from: 0, to: Math.PI, y0: y - 0.45, y1: y + h }, { color: y === y2 ? 'pinkTile' : 'lilac', x: X1, z: C, r: R - 0.16, from: 0, to: Math.PI, y0: y, y1: y + h });
    for (let i = 0; i < 20; i++) { const q = (i + 0.5) * Math.PI / 20, a = X1 + (R - 0.08) * Math.sin(q), b = C + (R - 0.08) * Math.cos(q); beam('sill', [a, y + h + 0.03, b], [Math.PI / 20 * R + 0.02, 0.06, 0.26], [0, q, 0]); block(a - 0.15, a + 0.15, b - 0.15, b + 0.15, y, y + h + 0.05); }
  }
  const parapet = (x, o, z0, z1, y, h, foot) => { // 外白內粉的矮牆；o：外側方向
    const X = (a, b) => [Math.min(x + o * a, x + o * b), Math.max(x + o * a, x + o * b)];
    box('whiteTile', ...X(-0.1, 0.02), foot, y + h, z0, z1); box('pinkTile', ...X(-0.2, -0.1), y, y + h, z0, z1); flat('sill', ...X(-0.24, 0.06), y + h, y + h + 0.06, z0, z1); flat('sill', ...X(-0.215, -0.2), y + 0.012, y + 0.12, z0, z1);
  };
  parapet(X0, -1, 9.4, B0, y1, 0.9, 0); parapet(X1, 1, F0, G0, y1, 0.9, 0); parapet(X1, 1, G1, B0, y1, 0.9, 0);
  parapet(X0, -1, F0, B0, y2, RAIL, y2 - 0.45); parapet(X1, 1, F0, G0, y2, RAIL, y2 - 0.45); parapet(X1, 1, G1, B0, y2, RAIL, y2 - 0.45);
  for (const [x, a, b] of [[X0 - 0.02, F0, B0], [X1 - 0.12, F0, G0], [X1 - 0.12, G1, B0]]) { box('whiteTile', x, x + 0.14, r2 - 0.45, r2 + 0.9, a, b); flat('sill', x - 0.05, x + 0.19, r2 + 0.9, r2 + 0.96, a, b); }
  for (const y of [y1, y2]) {
    for (const z of [9.2, C - 0.2, G1 - 0.05]) box('whiteTile', X0 - 0.02, X0 + 0.4, y, y + H, z, z + 0.4);
    for (const z of [G0 - 0.4, G1]) { box('postGrey', X1 - 0.42, X1 + 0.02, y, y + H, z, z + 0.4); if (y === y1) flat('steelBlue', X1 - 0.43, X1 + 0.03, y, y + 1.15, z - 0.01, z + 0.41); }
    for (const z of [F0 + 0.35, B0 - 0.7]) box('whiteTile', X1 - 0.38, X1 + 0.02, y, y + H, z, z + 0.35);
    for (const z of [9.2, G0 - 0.4, G1, B0 - 0.6]) flat('white', X0 + 0.02, X1 - 0.02, y + H - 0.35, y + H, z + 0.05, z + 0.35); flat('white', X1 - 0.35, X1 - 0.02, y + H - 0.4, y + H, G0, G1);
    for (const z of [8, C, 16.6]) { flat('dark', -60.5, -60, y + H - 0.1, y + H, z - 0.25, z + 0.25); flat('ceiling', -60.45, -60.05, y + H - 0.115, y + H - 0.1, z - 0.2, z + 0.2); }
  }
  flat('asphalt', -60.26, -60.245, y1 + 0.012, y1 + 0.015, F0, B0); for (let z = 7.5; z < B0; z += 1.5) flat('asphalt', X0, X1, y1 + 0.012, y1 + 0.015, z, z + 0.012);
  for (const s of [-1, 1]) for (let i = 0; i < 14; i++) { // 圓環：左右兩片弦月，淡紫灰沖孔板上有雲紋
    const RO = 4.05, RI = 2.95, cy = 4.18, lim = Math.asin(2.62 / RO), q = lim + (Math.PI - 2 * lim) * (i + 0.5) / 14, m = (RO + RI) / 2, w = (Math.PI - 2 * lim) / 14;
    const P = (r, d = 0) => [X1 + 0.3 + d, cy + r * Math.cos(q), C + s * r * Math.sin(q)];
    beam('moon', P(m), [0.08, RO - RI, w * RO + 0.03], [s * q, 0, 0]); for (const r of [RO, RI]) beam('steel', P(r), [0.12, 0.05, w * r + 0.03], [s * q, 0, 0]);
    beam('lilac', P(m + 0.28 * Math.sin(i * 1.4)), [0.1, 0.05, w * m * 0.9], [s * (q + 0.5 * Math.cos(i * 1.4)), 0, 0]); if (i % 3 === 1) beam('lilac', P(m - 0.2 * Math.sin(i)), [0.1, 0.05, w * m * 0.7], [s * (q - 0.7), 0, 0]);
  }
  // 圓形平台：水泥圓盤、褐色木棧板、最外圈水泥階
  disc('concrete', X1 - 0.3, C, 2.55, y1, y1 + 0.018);
  for (const [c, r, h] of [['concrete', 2.3, y1], ['deck', 4.1, 0.6], ['concrete', 4.7, 0.3]]) { disc(c, X1, C, r, 0, h, 0, Math.PI, 28); solidPoly(arcPoints(X1, C, r, 0, Math.PI, 20), h); }
  arcs.push({ color: 'darkWood', x: X1, z: C, r: 4.11, from: 0, to: Math.PI, y0: 0.3, y1: 0.56 });

  // 連廊兩端：北端白牆的圓鏡、洗手台、機器人門板；南端不鏽鋼門框與磁磚洗手台
  {
    const z = F0 - 3; flat('white', -63, -62, y1, y1 + H, z, z + 0.03); flat('white', -60.6, -59.1, y1, y1 + H, z, z + 0.03); flat('white', -62, -60.6, y1 + 2.3, y1 + H, z, z + 0.03);
    signs.push({ mural: 'robot', x: -60.1, y: y1 + 1.05, z: z + 0.05, ry: 0, w: 0.9, h: 2.05 });
    for (const x of [-62.5, -59.35]) { rod('steel', [x, y1 + 1.55, z + 0.03], [x, y1 + 1.55, z + 0.06], 0.23); rod('window', [x, y1 + 1.55, z + 0.06], [x, y1 + 1.55, z + 0.066], 0.2); box('white', x - 0.4, x + 0.25, y1 + 0.72, y1 + 0.86, z + 0.03, z + 0.5); for (const q of [-0.2, 0.05]) flat('steel', x + q, x + q + 0.03, y1 + 0.86, y1 + 1.02, z + 0.08, z + 0.2); }
  }
  trough(-62.45, -61.6, B0 + 3, -1, 0.7); trough(-60, -58.6, B0 + 3, -1, 0.7); flat('steel', -61.6, -59.95, y1 + 2.3, y1 + 2.85, B0 + 2.93, B0 + 2.99); flat('mint', -59.7, -58.9, y1 + 1.1, y1 + 1.75, B0 + 2.96, B0 + 2.99);

  // ---- 西側外牆：白磁磚、成對小窗、三座往車道的樓梯 ----
  const skin = (x, z0, z1, a, b) => flat('whiteTile', x - 0.06, x + 0.01, a, b, z0, z1);
  skin(-63, -6.5, 3.4, 0, r3 + 0.9); skin(-62.5, B0 + 3.1, BACK.south, 0, r2 + 0.9);
  box('whiteTile', -63.06, -62.95, 0, y1 + 0.9, 3.4, F0); for (const L of [1, 2, 3]) skin(-63, 3.4, F0, FLOOR0 + L * FLOOR_H - 0.45, FLOOR0 + L * FLOOR_H + (L > 2 ? 0.9 : RAIL));
  for (const y of [y2, r2]) skin(-62.5, B0, B0 + 3.1, y - 0.45, y + (y === y2 ? RAIL : 0.9)); box('whiteTile', -62.56, -62.4, y2 - 0.45, r2 + 0.9, BACK.south, BACK.outer);
  const win = (x, z, y) => { flat('white', x - 0.1, x - 0.05, y + 1.35, y + 2.2, z, z + 1.2); for (const q of [0.05, 0.63]) flat('window', x - 0.11, x - 0.1, y + 1.41, y + 2.14, z + q, z + q + 0.52); };
  for (const z of [-4.8, -3.2, 0.6, 2]) for (const y of [y1, y2, r2]) win(-63, z, y); for (const z of [22.3, 23.7, 26, 27.4]) for (const y of [y1, y2]) win(-62.5, z, y);
  const stairs = (z0, z1) => {
    for (let i = 0; i < 5; i++) box('stepGrey', X0 - (i + 1) * 0.32, X0 - i * 0.32, 0, 0.75 - i * 0.15, z0, z1);
    for (const z of [z0 - 0.2, z1]) { polys.push({ color: 'whiteTile', points: [[X0, z], [X0, z + 0.2], [X0 - 1.8, z + 0.2], [X0 - 1.8, z]], y0: 0, y1: [y1 + 0.85, y1 + 0.85, 0.85, 0.85] }); beam('concrete', [X0 - 0.9, (y1 + 1.7) / 2 + 0.03, z + 0.1], [Math.hypot(1.8, y1) + 0.02, 0.08, 0.28], [0, 0, Math.atan2(y1, 1.8)]); blocker(X0 - 1.8, X0, z, z + 0.2, y1 + 0.85); }
  };
  stairs(F0 + 0.4, 9.2); stairs(B0 + 0.35, B0 + 2.9); stairs(BACK.south + 0.25, BACK.outer - 0.25);
  { const z = BACK.south + 0.5; for (const [a, b] of [[[-62.75, 6.6, z], [-62.75, 3.7, z]], [[-62.75, 3.7, z], [-62.3, 3.4, z]]]) rod('steel', a, b, 0.17); } // 排煙管

  // ---- 停車場：車道、植草磚、車棚、汽機車 ----
  paint('asphalt', -71.2, -65.4, -31, 41); paint('grassBlock', -75.8, -71.2, -14.5, 37.5, 1.5); paint('concrete', -71.2, -64, 41, 41.7, 2); for (const x of [-70, -66.4]) paint('dark', x, x + 1.3, 41.1, 41.6, 3); paint('plaza', -72, -66, 41.7, 43.8);
  polys.push({ color: 'line', points: [[-68.3, -24.6], [-67.6, -23.4], [-69, -23.4]], y0: 0, y1: 0.03 }); paint('line', -68.42, -68.18, -23.4, -21.6, 1.5);
  beam('roofUnder', [-73.4, 2.62, 11.5], [4.9, 0.1, 52], [0, 0, 0.06]); beam('dark', [-73.4, 2.52, 11.5], [4.7, 0.08, 51.8], [0, 0, 0.06]); flat('concrete', -70.98, -70.9, 2.68, 2.86, -14.5, 37.5);
  for (let z = -14; z <= 37.2; z += 5.1) { box('dark', -74.9, -74.65, 0, 2.4, z - 0.12, z + 0.12); bar('dark', [-74.7, 1.7, z], [-73.4, 2.45, z], 0.14); flat('dark', -75.7, -71.1, 2.34, 2.46, z - 0.06, z + 0.06); }
  const car = (x, z, rot, c, tall = 0) => { // 車頭朝 +a；不放車牌
    const cs = Math.cos(rot), sn = Math.sin(rot), P = (k, a0, a1, h0, h1, b0, b1, tilt = 0) => { const a = (a0 + a1) / 2, b = (b0 + b1) / 2; beam(k, [x + a * cs + b * sn, (h0 + h1) / 2, z - a * sn + b * cs], [a1 - a0, h1 - h0, b1 - b0], [0, rot, tilt]); };
    const h = 1.42 + tall; P(c, -2.15, 2.1, 0.32, 0.86, -0.87, 0.87); P(c, -2, 0.75, 0.8, 0.96, -0.85, 0.85); P(c, 0.7, 2.05, 0.8, 0.92, -0.82, 0.82, -0.07);
    P('screen', -1.75, 0.45, 0.94, h - 0.05, -0.76, 0.76); P(c, -1.65, 0.3, h - 0.07, h, -0.74, 0.74); P('screen', 0.33, 0.9, 1.08, 1.13, -0.74, 0.74, -0.75); P(c, -1.95, -1.6, 0.94, h - 0.2, -0.78, 0.78);
    for (const a of [-0.62, -0.02]) for (const b of [-0.775, 0.755]) P(c, a, a + 0.07, 0.94, h - 0.04, b, b + 0.02);
    for (const a of [-1.35, 1.3]) for (const b of [-0.9, 0.7]) { P('screen', a - 0.32, a + 0.32, 0.12, 0.54, b, b + 0.2); P('screen', a - 0.21, a + 0.21, 0.01, 0.65, b, b + 0.2); P('steel', a - 0.19, a + 0.19, 0.14, 0.52, b + (b < 0 ? -0.01 : 0.19), b + (b < 0 ? 0 : 0.21)); }
    P('dark', 2.08, 2.12, 0.42, 0.68, -0.5, 0.5); for (const b of [-0.8, 0.5]) { P('white', 2.08, 2.12, 0.66, 0.8, b, b + 0.3); P('red', -2.17, -2.13, 0.7, 0.84, b, b + 0.3); }
    const w = Math.abs(cs) * 2.1 + Math.abs(sn) * 0.9, d = Math.abs(sn) * 2.1 + Math.abs(cs) * 0.9; blocker(x - w, x + w, z - d, z + d, h);
  };
  [['white', 0.2], ['screen'], ['steel'], ['white', 0.25], ['dark', 0.2], ['steelBlue'], ['white'], ['screen', 0.2], ['steel', 0.2], ['white', 0.2]].forEach(([c, t], i) => car(-73.2, -11.5 + i * 3.1 + (i > 6 ? 0.8 : 0), 0, c, t));
  car(-66.5, -19, -E, 'steel', 0.35); car(-66.4, -25, -E, 'white', 0.2);
  for (let i = 0; i < 12; i++) { // 機車
    const z = 22.2 + i * 1.05, x = -72.6 + (i % 3) * 0.12, c = ['screen', 'white', 'pinkRack', 'steelBlue', 'red', 'frost'][i * 5 % 6], P = (k, a0, a1, h0, h1, w) => flat(k, x + a0, x + a1, h0, h1, z - w, z + w);
    for (const a of [-0.65, 0.55]) { beam('screen', [x + a, 0.24, z], [0.44, 0.24, 0.1]); beam('screen', [x + a, 0.24, z], [0.44, 0.24, 0.1], [0, 0, E]); }
    P(c, -0.75, -0.05, 0.42, 0.72, 0.15); P('screen', -0.7, 0.1, 0.72, 0.82, 0.14); P(c, -0.05, 0.4, 0.25, 0.33, 0.16); beam(c, [x + 0.42, 0.62, z], [0.12, 0.75, 0.32], [0, 0, 0.25]); P('dark', 0.24, 0.32, 0.98, 1.03, 0.32); P('white', 0.42, 0.48, 0.82, 0.92, 0.09); for (const s of [-1, 1]) flat('window', x + 0.28, x + 0.31, 1.05, 1.18, z + s * 0.32 - 0.06, z + s * 0.32 + 0.06);
    blocker(x - 0.85, x + 0.75, z - 0.25, z + 0.25, 1);
  }
  rod('steel', [-74.3, 0.2, -17], [-74.3, 2.7, -17], 0.95); for (const h of [0.7, 1.3, 1.9, 2.5]) rod('shutter', [-74.3, h, -17], [-74.3, h + 0.05, -17], 1); rod('shutter', [-74.3, 2.7, -17], [-74.3, 2.95, -17], 0.95, 0.3); blocker(-75.3, -73.3, -18, -16, 3); // 不鏽鋼水塔
  for (const [a, b] of [[[-76, 42.4], [-71.4, 42.4]], [[-71.4, 42.4], [-71.4, 44]]]) { for (const h of [0.08, 1.15]) bar('green', [a[0], h, a[1]], [b[0], h, b[1]], 0.08); flat('net', Math.min(a[0], b[0]), Math.max(a[0], b[0]) + 0.01, 0.1, 1.12, a[1], b[1] + 0.01); } blocker(-76, -71.4, 42.3, 42.5, 1.2); // 綠色網籬
  for (const x of [-76, -73.7, -71.4]) box('green', x - 0.04, x + 0.04, 0, 1.2, 42.36, 42.44);
  // 建築旁的小葉欖仁與修剪過的七里香
  for (const z of [-5, 0.2, 11, 13.9, 16.9, 23.2, 27]) trees.push([-64.7, z, 0.9 + (z & 3) * 0.05, 0, 14]);
  for (const [z, s] of [[22, 0.7], [24.6, 0.75], [26, 0.7], [33.4, 0.8], [35, 0.75]]) trees.push([-63.7, z, s, 0, 37]);
  for (const [x, z] of [[-63.9, -23], [-63.9, -16.5], [-63.9, -11]]) trees.push([x, z, 0.95, 0, 21]);
  for (let z = -12; z < 38; z += 7) trees.push([-78.6, z, 1.15, 0, 0]);
}
