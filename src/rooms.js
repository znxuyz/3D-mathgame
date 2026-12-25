// 依照片重建的室內：教務處、人事室與主計室、資科程創教室、積木教室，以及二樓西走廊與後棟南側走廊。
import { buildOffice } from './office.js';
import { buildKinder } from './kinder.js';
import { buildAuditorium } from './auditorium.js';
import { buildLibrary } from './library.js';
import { PRESUMED, buildPresumed } from './presumed.js';
export const CUSTOM = ['教師辦公室', '教務處', '學務處', '總務處', '輔導室', '人事室', '主計室', '資科程創教室', '積木教室', '幼兒教室', '視聽教室', '圖書館', ...PRESUMED]; // 這些房間不用通用擺設

export function buildRooms({ door, beams, rods, lumps, FLOOR0, FLOOR_H, SLAB, RAIL, BACK, box, beam, bar, rod, boxes, signs, polys, arcs, arcPoints }) {
  const y1 = FLOOR0, y2 = FLOOR0 + FLOOR_H, H = FLOOR_H - SLAB;
  const block = (x0, x1, z0, z1, y, h) => boxes.push({ color: null, solid: true, x0, x1, y0: y, y1: y + h, z0, z1 });
  const flat = (c, ...v) => box(c, ...v, false);
  // 以 (cx, y, cz) 為原點、可轉向的座標系；不轉時用方塊，轉了用斜方塊
  const at = (cx, y, cz, rot = 0) => (c, a0, a1, h0, h1, b0, b1) => {
    if (!rot) return flat(c, cx + a0, cx + a1, y + h0, y + h1, cz + b0, cz + b1);
    const a = (a0 + a1) / 2, b = (b0 + b1) / 2, cs = Math.cos(rot), sn = Math.sin(rot);
    beam(c, [cx + a * cs + b * sn, y + (h0 + h1) / 2, cz - a * sn + b * cs], [a1 - a0, h1 - h0, b1 - b0], [0, rot, 0]);
  };
  const text = (t, x, y, z, ry, w, h, bg, fg, more) => signs.push({ text: t, x, y, z, ry, w, h, bg, fg, fine: true, ...more });
  const E = Math.PI / 2, N = Math.PI; // 牌子朝東、朝北

  const desk = (x, y, z, rot = 0, top = 'mint', w = 1.4, d = 0.7) => { // 公文桌：玻璃墊、右側三層抽屜
    const P = at(x, y, z, rot);
    P('steelCream', -w / 2, w / 2, 0.7, 0.74, -d / 2, d / 2); P(top, -w / 2 + 0.03, w / 2 - 0.03, 0.74, 0.75, -d / 2 + 0.03, d / 2 - 0.03);
    P('steelCream', w / 2 - 0.45, w / 2 - 0.03, 0.06, 0.7, -d / 2 + 0.04, d / 2 - 0.04); P('steelCream', -w / 2 + 0.03, -w / 2 + 0.07, 0, 0.7, -d / 2 + 0.05, d / 2 - 0.05); P('steelCream', -w / 2 + 0.07, w / 2 - 0.45, 0.3, 0.7, -0.02, 0.02);
    for (const h of [0.27, 0.48]) for (const s of [-1, 1]) P('steel', w / 2 - 0.44, w / 2 - 0.04, h, h + 0.012, s * (d / 2 - 0.035) - 0.004, s * (d / 2 - 0.035) + 0.004);
    const side = Math.abs(Math.sin(rot)) > 0.5, hw = (side ? d : w) / 2, hd = (side ? w : d) / 2; block(x - hw, x + hw, z - hd, z + hd, y, 0.75);
  };
  const officeChair = (x, y, z, rot, c = 'deepTeal') => { // 旋轉椅，椅背在 +b 側
    const P = at(x, y, z, rot);
    P(c, -0.24, 0.24, 0.42, 0.52, -0.24, 0.24); P(c, -0.23, 0.23, 0.6, 1.02, 0.2, 0.28); P('dark', -0.03, 0.03, 0.08, 0.42, -0.03, 0.03); P('dark', -0.03, 0.03, 0.45, 0.65, 0.24, 0.27);
    P('dark', -0.28, 0.28, 0.04, 0.08, -0.03, 0.03); P('dark', -0.03, 0.03, 0.04, 0.08, -0.28, 0.28);
  };
  const monitor = (x, y, z, rot, on = 'screen') => { const P = at(x, y, z, rot); P('screen', -0.27, 0.27, 0.12, 0.45, -0.02, 0.02); P(on, -0.255, 0.255, 0.135, 0.435, 0.02, 0.024); P('screen', -0.03, 0.03, 0, 0.15, -0.05, -0.02); P('screen', -0.12, 0.12, 0, 0.015, -0.1, 0.08); P('dark', -0.22, 0.2, 0, 0.02, 0.18, 0.32); };
  const papers = (x, y, z, n, seed = 0) => { for (let i = 0; i < n; i++) flat(['white', 'paleBlue', 'red', 'steelCream', 'yellow', 'deepTeal'][(i * 5 + seed) % 6], x - 0.14, x + 0.14 + (i % 3) * 0.02, y + i * 0.035, y + 0.032 + i * 0.035, z - 0.11, z + 0.1); };
  const carton = (x, y, z, w = 0.45, h = 0.36, d = 0.36, solid = true) => { box('carton', x - w / 2, x + w / 2, y, y + h, z - d / 2, z + d / 2, solid); flat('cartonTape', x - 0.03, x + 0.03, y + h - 0.1, y + h + 0.004, z - d / 2 - 0.004, z + d / 2 + 0.004); };
  const fileCabinet = (x0, x1, z0, z1, y, face) => { // 上玻璃門、下鐵門的公文櫃；face：門朝哪個方向
    box('steelCream', x0, x1, y, y + 1.85, z0, z1);
    const X = face === 'e' || face === 'w', f = { e: x1, w: x0, s: z1, n: z0 }[face], o = face === 'e' || face === 's' ? 1 : -1, a0 = X ? z0 : x0, a1 = X ? z1 : x1, n = Math.max(2, Math.round((a1 - a0) / 0.45));
    const F = (c, a, b, h0, h1, t) => X ? flat(c, Math.min(f, f + o * t), Math.max(f, f + o * t), y + h0, y + h1, a, b) : flat(c, a, b, y + h0, y + h1, Math.min(f, f + o * t), Math.max(f, f + o * t));
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n + 0.03, b = a0 + (a1 - a0) * (i + 1) / n - 0.03;
      F('window', a, b, 0.98, 1.78, 0.008); for (let k = 0; k < 3; k++) F(['white', 'paleBlue', 'mint', 'pinkTop'][(i + k) % 4], a + 0.04, b - 0.05, 1.02 + k * 0.26, 1.2 + k * 0.26, 0.012);
      F('steel', b - 0.03, b - 0.015, 0.4, 0.55, 0.02); F('steel', b + 0.025, b + 0.035, 0.05, 1.8, 0.01);
    }
  };
  const fan5 = (x, y, z, k = 0) => { // 木葉吊扇
    flat('dark', x - 0.12, x + 0.12, y - 0.45, y - 0.29, z - 0.12, z + 0.12); flat('dark', x - 0.02, x + 0.02, y - 0.29, y, z - 0.02, z + 0.02);
    for (let b = 0; b < 5; b++) { const q = b * 1.257 + k; beam('trunk', [x + 0.42 * Math.cos(q), y - 0.37, z + 0.42 * Math.sin(q)], [0.62, 0.015, 0.14], [0.15, -q, 0]); }
  };
  const fan3 = (x, y, z, k = 0) => { // 黑色三葉吊扇
    flat('screen', x - 0.1, x + 0.1, y - 0.55, y - 0.43, z - 0.1, z + 0.1); flat('screen', x - 0.015, x + 0.015, y - 0.43, y, z - 0.015, z + 0.015);
    for (let b = 0; b < 3; b++) { const q = b * 2.094 + k; beam('screen', [x + 0.42 * Math.cos(q), y - 0.5, z + 0.42 * Math.sin(q)], [0.7, 0.014, 0.12], [0.12, -q, 0]); }
  };
  const tube = (x, y, z, alongX, L = 1.25, drop = 0.35) => { // 吊掛的雙管日光燈
    const a = alongX ? [L / 2, 0.11] : [0.11, L / 2];
    flat('white', x - a[0], x + a[0], y - drop, y - drop + 0.06, z - a[1], z + a[1]);
    for (const s of [-0.05, 0.05]) alongX ? flat('lamp', x - L / 2 + 0.05, x + L / 2 - 0.05, y - drop - 0.035, y - drop, z + s - 0.015, z + s + 0.015) : flat('lamp', x + s - 0.015, x + s + 0.015, y - drop - 0.035, y - drop, z - L / 2 + 0.05, z + L / 2 - 0.05);
    for (const s of [-0.7, 0.7]) alongX ? flat('white', x + s * L / 2 - 0.006, x + s * L / 2 + 0.006, y - drop, y, z - 0.006, z + 0.006) : flat('white', x - 0.006, x + 0.006, y - drop, y, z + s * L / 2 - 0.006, z + s * L / 2 + 0.006);
  };
  const boxFan = (x, y, z, rot) => { const P = at(x, y, z, rot); P('screen', -0.3, 0.3, 0.12, 0.72, -0.06, 0.06); P('dark', -0.22, 0.22, 0.2, 0.64, 0.06, 0.065); P('screen', -0.34, 0.34, 0, 0.05, -0.16, 0.16); block(x - 0.25, x + 0.25, z - 0.25, z + 0.25, y, 0.7); };
  // 牆上開洞：holes 為 [a0, a1, h0, h1]
  const holed = (put, a0, a1, h0, h1, holes) => {
    const cuts = [...new Set([a0, a1, ...holes.flatMap(h => [h[0], h[1]])])].filter(v => v >= a0 && v <= a1).sort((p, q) => p - q);
    cuts.slice(1).forEach((b, i) => {
      const a = cuts[i]; let h = h0;
      for (const q of holes.filter(q => q[0] <= a + 1e-6 && q[1] >= b - 1e-6).sort((m, n) => m[2] - n[2])) { put(a, b, h, q[2]); h = q[3]; }
      put(a, b, h, h1);
    });
  };

  // ---- 不鏽鋼單人門：門框、有幾何窗花的氣窗、門片。z 門中央、k 開到底時門片往哪邊、s 走廊在哪一側（1 東、−1 西）----
  const steelDoor = (y, z, k, s) => {
    const F = s > 0 ? 13.06 : -12.26, X = (a, b) => [Math.min(F + s * a, F + s * b), Math.max(F + s * a, F + s * b)];
    for (const q of [z - 0.52, z + 0.48]) flat('shutter', ...X(0, 0.28), y, y + 2.95, q, q + 0.04);
    for (const h of [2.08, 2.9]) flat('shutter', ...X(0, 0.28), y + h, y + h + 0.06, z - 0.48, z + 0.48);
    flat('frostGrey', ...X(0.12, 0.16), y + 2.14, y + 2.9, z - 0.48, z + 0.48);
    for (let i = 0; i < 3; i++) { const q = z - 0.36 + i * 0.27, d = (i % 2) * 0.08; for (const p of [q, q + 0.14]) flat('steel', ...X(0.17, 0.19), y + 2.22 + d, y + 2.74 + d, p, p + 0.02); for (const h of [2.22, 2.72]) flat('steel', ...X(0.17, 0.19), y + h + d, y + h + d + 0.02, q, q + 0.16); }
    door({ x: F - s * 0.03, z: z + k * 0.46, y, w: 0.92, h: 2.05, dir: [0, -k], into: [-s, 0], swing: 3.08, style: 'steel' });
    flat('granite', ...X(0.24, 0.69), y + 0.012, y + 0.02, z - 0.6, z + 0.6);
  };

  // ---- 一樓四個處室：同一種配置。中間六張公文桌三張一排、面對面靠齊，大桌橫在最裡面（南端、檔案櫃前）的頂端，合成「I」字 ----
  // s：走廊在哪一側（1 東、−1 西）；a 由最內側的牆往走廊算，b 沿著走廊
  const bureau = ({ x0, x1, z0, z1, s, doors, inner, tops }) => {
    const y = y1, X = a => s > 0 ? x0 + a : x1 - a, D = x1 - x0, mid = (doors[0] + doors[1]) / 2, face = s > 0 ? 'e' : 'w';
    const R = (c, a0, a1, h0, h1, p, q, solid = false) => box(c, Math.min(X(a0), X(a1)), Math.max(X(a0), X(a1)), y + h0, y + h1, p, q, solid);
    flat('vinylTile', x0, x1, y, y + 0.012, z0, z1); flat('ceilPanel', x0, x1, y + 2.95, y + 3, z0, z1);
    for (const z of doors) steelDoor(y, z, z === doors[0] ? 1 : -1, s);
    const n = Math.max(2, Math.round((z1 - z0) / 3.4));
    for (let i = 0; i < n; i++) { const z = z0 + (z1 - z0) * (i + 0.5) / n; for (const a of [1.5, 3.7, 5.9]) flat('lamp', X(a) - 0.3, X(a) + 0.3, y + 2.935, y + 2.95, z - 0.6, z + 0.6); if (i < n - 1) for (const a of [2.6, 4.8]) fan5(X(a), y + 2.95, z0 + (z1 - z0) * (i + 1) / n, a + i); }
    // 大桌：寬 1.4 公尺 = 兩張一般桌的深度；背對南端的檔案櫃、面向北邊的門。兩排一般桌從大桌往北排
    const d = 0.7, big = 0.8, W = z1 - z0 < 7 ? 1.2 : 1.4, cx = (x0 + x1) / 2, zb = z1 - 1.2;
    desk(cx, y, zb - big / 2, 0, tops[2], d * 2, big); officeChair(cx, y, zb + 0.36, 0, 'navy'); monitor(cx - 0.3, y + 0.75, zb - big * 0.62, 0); papers(cx + 0.5, y + 0.75, zb - 0.4, 5, 2); flat('screen', cx + 0.1, cx + 0.24, y + 0.755, y + 0.8, zb - 0.36, zb - 0.2);
    for (let i = 0; i < 3; i++) for (const k of [-1, 1]) {
      const x = cx + k * d / 2, z = zb - big - W * (i + 0.5);
      desk(x, y, z, k * E, tops[(i + (k > 0)) % 2], W, d); monitor(x - k * 0.14, y + 0.75, z - 0.1, k * E); officeChair(x + k * 0.72, y, z - 0.08, k * E, i % 2 ? 'navy' : 'deepTeal');
      papers(x + k * 0.05, y + 0.75, z + 0.42, 3 + (i * 2 + k + 1) % 5, i + k + 1); if ((i + k) % 2) flat('mural', x - 0.04, x + 0.03, y + 0.75, y + 0.85, z - W / 2 + 0.1, z - W / 2 + 0.17);
    }
    // 兩端短牆的公文櫃，最內側牆面避開通往教師辦公室的門
    if (z1 - z0 > 7) { // 教務處較短，北側留作通往教師辦公室的走道
      fileCabinet(X(s > 0 ? 0.9 : 5.6), X(s > 0 ? 5.6 : 0.9), z0 + 0.02, z0 + 0.45, y, 's'); [['carton', 1.4], ['mural', 2], ['carton', 3.2], ['deepTeal', 3.8], ['carton', 4.9]].forEach(([c, a], i) => R(c, a - 0.2, a + 0.22, 1.85, 2.08 + (i % 3) * 0.1, z0 + 0.07, z0 + 0.4));
    }
    fileCabinet(X(s > 0 ? 1.6 : 4.8), X(s > 0 ? 4.8 : 1.6), z1 - 0.45, z1 - 0.02, y, 'n'); carton(X(2.1), y + 1.85, z1 - 0.24, 0.42, 0.26, 0.34, false); carton(X(3.9), y + 1.85, z1 - 0.24, 0.46, 0.3, 0.34, false);
    const wallX = X(0), ry = s * E, [b0, b1] = inner > mid ? [z0 + 0.6, inner - 0.9] : [inner + 0.9, z1 - 0.6], m = Math.min(b1 - 0.9, Math.max(b0 + 0.9, mid)); // 內側牆：行事曆白板、月曆、公告
    R('steel', 0, 0.03, 1.15, 2.05, m - 0.85, m + 0.85); R('white', 0.03, 0.034, 1.19, 2.01, m - 0.81, m + 0.81); for (let i = 1; i < 5; i++) R('steel', 0.034, 0.036, 1.19 + i * 0.164, 1.194 + i * 0.164, m - 0.81, m + 0.81);
    text('12', X(6.3), y + 1.5, z0 + 0.012, 0, 0.48, 0.42, '#fbfbf7', '#c8323a'); flat('red', X(6.3) - 0.24, X(6.3) + 0.24, y + 1.71, y + 1.95, z0, z0 + 0.01);
    [[-0.5, 1.55, 0.3, 0.5, 'paleBlue'], [0, 1.45, 0.42, 0.6, 'white'], [0.55, 1.5, 0.42, 0.6, 'lavender']].forEach(([a, h, w, t, c]) => flat(c, X(5.7) + a - w / 2, X(5.7) + a + w / 2, y + h - t / 2, y + h + t / 2, z1 - 0.007, z1));
    flat('white', X(3.4) - 0.45, X(3.4) + 0.45, y + 2.35, y + 2.66, z0, z0 + 0.22);  // 冷氣
    text('10:25', X(0.012), y + 2.55, m, ry, 0.36, 0.2, '#15100f', '#ff4a3c');
    if (z1 - z0 > 10) { // 較長的房間：靠門的北端放沙發茶几，南端放影印機
      const far = z0 + 2.4, cp = z1 - 2.2;
      for (const q of [far - 1.25, far + 0.35]) { box('sofa', X(3.2) - 0.95, X(3.2) + 0.95, y, y + 0.42, q, q + 0.72); const back = q < far - 0.5 ? q : q + 0.54; box('sofa', X(3.2) - 0.95, X(3.2) + 0.95, y + 0.42, y + 0.82, back, back + 0.18); }
      box('greyWood', X(3.2) - 0.55, X(3.2) + 0.55, y + 0.36, y + 0.42, far - 0.4, far + 0.22); for (const p of [-0.5, 0.45]) flat('dark', X(3.2) + p, X(3.2) + p + 0.05, y, y + 0.36, far - 0.35, far + 0.17);
      R('white', 5.6, 6.3, 0, 1.05, cp - 0.6, cp + 0.1, true); R('dark', 5.62, 6.28, 1.05, 1.15, cp - 0.58, cp + 0.08); R('screen', 5.7, 5.95, 1.15, 1.17, cp - 0.5, cp - 0.2);
      fileCabinet(...(s > 0 ? [X(0.02), X(0.45)] : [X(0.45), X(0.02)]), z1 - 4.6, z1 - 1.2, y, face);
    }
  };
  for (const [i, o] of [
    { x0: -12.3, x1: -4.7, z0: 13.4, z1: 21.5, s: -1, doors: [14.85, 20.7], inner: 14.7 }, { x0: -12.3, x1: -4.7, z0: 21.7, z1: 37, s: -1, doors: [22.4, 28.2], inner: 25.2 },
    { x0: 5.8, x1: 13.1, z0: 13.4, z1: 20.1, s: 1, doors: [14.85, 19.45], inner: 14.7 }, { x0: 5.8, x1: 13.1, z0: 20.3, z1: 37, s: 1, doors: [21, 31.9], inner: 24 },
  ].entries()) bureau({ ...o, tops: [['mint', 'paleBlue', 'white'], ['paleBlue', 'white', 'mint'], ['mint', 'white', 'paleBlue'], ['white', 'mint', 'mint']][i] });
  { // 教務處照片裡的東西：綠色補磚、柱子與喇叭、影印紙、立扇
    const y = y1;
    for (const [x, z] of [[6.2, 14.4], [9.7, 14.8], [11.3, 15.3]]) flat('sill', x, x + 0.45, y + 0.012, y + 0.016, z, z + 0.45);
    box('white', 5.8, 6.35, y, y + 2.95, 18.5, 19.1); flat('cream', 6.35, 6.47, y + 2.45, y + 2.75, 18.65, 18.85);
    box('mural', 5.85, 6.25, y, y + 0.28, 15.6, 15.92); text('Double A', 6.256, y + 0.14, 15.76, E, 0.3, 0.2, '#3f8fd0', '#ffffff');
  }

  const y3 = y2 + FLOOR_H; buildAuditorium({ door, y: y3, box, flat, beam, bar, rod, block, text, signs, polys }); buildLibrary({ door, y: y3, box, flat, beam, bar, rod, block, signs, polys, arcs, lumps, arcPoints, fan3, monitor });
  buildPresumed({ y1, y2, y3, box, flat, rod, block, text, desk, officeChair, monitor, papers, carton, fileCabinet, fan5 });
  buildKinder({ y: y1, box, flat, beam, bar, rod, block, text, lumps, signs, fan5, tube, room: { x0: -54, x1: -45.45, z0: 21.6, z1: 29.2 } });
  buildOffice({ door, y: y1, H, box, flat, beam, bar, rod, block, at, text, lumps, signs, desk, officeChair, monitor, papers, carton, fileCabinet, fan5 });

  // ---- 二樓人事室、主計室：一間教室從中間隔開，兩扇門 ----
  {
    const y = y2, x0 = 5.2, x1 = 13.1, M = 24.85;
    flat('vinylTile', x0, x1, y, y + 0.012, 20.2, 29.5); flat('ceilPanel', x0, x1, y + 2.95, y + 3, 20.2, 29.5);
    for (const [z, s] of [[22.5, 1], [27.2, -1]]) { // 兩間大致對稱
      for (const x of [7.2, 10.6]) flat('lamp', x - 0.6, x + 0.6, y + 2.935, y + 2.95, z - 0.3, z + 0.3);
      fan5(8.9, y + 2.95, z, s);
      const a = z + s * 0.75; desk(9.3, y, a, N); monitor(9.2, y + 0.75, a, N, 'mural'); officeChair(9.2, y, a - 0.75, N); papers(8.8, y + 0.75, a, 5, 1); papers(9.75, y + 0.75, a, 3, 3);
      desk(6.9, y, a, N); monitor(6.8, y + 0.75, a, N); officeChair(6.8, y, a - 0.75, N, 'navy'); papers(7.35, y + 0.75, a, 7, 2);
      fileCabinet(x0 + 0.02, x0 + 0.45, z - 1.2, z + 1.2, y, 'e');
      const w0 = s > 0 ? M - 0.45 : M + 0.22, w1 = w0 + 0.43; box('steelCream', 10.3, 11.6, y, y + 1.05, w0, w1); papers(10.6, y + 1.05, (w0 + w1) / 2, 5, 4); flat('dark', 11, 11.45, y + 1.05, y + 1.2, w0 + 0.06, w1 - 0.06);
      for (const x of [12.55, 12.8]) flat('peach', x, x + 0.18, y + 0.95, y + 2.5, z + s * 0.5, z + s * 0.5 + 0.03);
    }
    for (const [i, z] of [0.12, 0.3, 0.2].entries()) flat('white', 8.3, 8.6, y + i * 0.13, y + 0.12 + i * 0.13, 27.75 + z / 5, 28.05 + z / 5); // 綁好的簿本
    // 走廊側：中央磚柱、冷氣與角鋼架、共用的室名牌
    box('pinkTile', 13.3, 13.65, y, y + H, 24.5, 25.15);
    for (const z of [23.5, 25.3]) { flat('white', 13.42, 13.77, y + 2.45, y + 3.02, z, z + 0.85); flat('dark', 13.77, 13.78, y + 2.5, y + 2.97, z + 0.08, z + 0.55); }
    for (const x of [13.45, 13.74]) flat('dark', x, x + 0.03, y + 2.4, y + 2.45, 23.4, 26.3); for (const z of [23.5, 26.1]) bar('dark', [13.35, y + 1.9, z], [13.75, y + 2.4, z], 0.03);
    for (const s of [0, N]) text('人事・主計室', 14, y + 2.12, 24.82 + (s ? -0.02 : 0.02), s, 0.62, 0.24, '#eee6bd', '#2b4a35'); flat('steel', 13.65, 14.32, y + 1.99, y + 2.25, 24.81, 24.83);
    for (const [z, k] of [[19.1, 1], [21.1, 1], [28.4, -1]]) steelDoor(y, z, k, 1);
    text('為確保場域品質，\n請勿擅入校史室。', 13.32, y + 1.35, 18.35, E, 0.26, 0.2, '#f6f2dc', '#26221c');
  }

  // ---- 二樓資科程創教室：走廊側牆上是彩色方窗，南面是整片弧形窗 ----
  {
    const y = y2, Z = 32.5, W0 = -9.8, W1 = 10.5, CX = 0.4, CZ = 25.2, R = 17, Q = 0.475;
    const reds = [[-2.3, 1.78, 'red'], [-2.8, 1.78, 'red'], [-3.3, 1.78, 'red'], [-2.55, 1.3, 'navy'], [-3.05, 1.3, 'navy'], [-2.3, 0.82, 'yellow'], [-2.8, 0.82, 'yellow'], [-2.55, 0.34, 'red'],
      [2.45, 1.85, 'yellow'], [3.15, 1.85, 'yellow'], [2.8, 1.35, 'red'], [3.5, 1.35, 'red'], [2.45, 0.85, 'navy'], [3.15, 0.85, 'navy']];
    const D0 = -1.5, D1 = 1.9;
    holed((a, b, h0, h1) => box('white', a, b, y + h0, y + h1, Z, Z + 0.2), -12.5, 13.3, 0, H,
      [[D0, D1, 0, 2.6], [7.6, 13.1, 2.05, 3.1], [-9.6, -5.6, 2.05, 3.1], ...reds.map(([x, h]) => [x - 0.17, x + 0.17, h, h + 0.36])]);
    for (const [x, h, c] of reds) { // 方窗：彩色內框、玻璃
      for (const [a, b, p, q] of [[-0.17, -0.13, 0, 0.36], [0.13, 0.17, 0, 0.36], [-0.13, 0.13, 0, 0.04], [-0.13, 0.13, 0.32, 0.36]]) box(c, x + a, x + b, y + h + p, y + h + q, Z - 0.025, Z + 0.225, false);
      box('glass', x - 0.13, x + 0.13, y + h + 0.04, y + h + 0.32, Z + 0.09, Z + 0.11);
    }
    for (const [a, b] of [[7.6, 13.1], [-9.6, -5.6]]) { // 兩端的高窗
      box('glass', a, b, y + 2.05, y + 3.1, Z + 0.08, Z + 0.12); const n = Math.round((b - a) / 1.35);
      for (let i = 0; i <= n; i++) { const x = a + (b - a - 0.08) * i / n; flat('white', x, x + 0.08, y + 2.05, y + 3.1, Z - 0.02, Z + 0.22); }
      for (const h of [2.05, 3.04]) flat('white', a, b, y + h, y + h + 0.06, Z - 0.02, Z + 0.22);
    }
    // 白框霧面玻璃門：中間兩扇往兩側滑開，兩邊是固定窗
    const pane = (a, b, z, solid) => {
      for (const x of [a, b - 0.06]) box('white', x, x + 0.06, y, y + 2.6, z - 0.03, z + 0.03, solid);
      for (const h of [0, 0.62, 1.95, 2.54]) flat('white', a, b, y + h, y + h + 0.07, z - 0.03, z + 0.03);
      box('frosted', a + 0.06, b - 0.06, y + 0.07, y + 1.95, z - 0.01, z + 0.01, solid); flat('glass', a + 0.06, b - 0.06, y + 2.02, y + 2.54, z - 0.01, z + 0.01);
    };
    pane(D0, -0.72, Z + 0.06, true); pane(0.75, D1, Z + 0.06, true); for (const k of [-1, 1]) door({ x: k < 0 ? -0.71 : 0.74, z: Z + 0.16, y, w: 0.72, h: 2.5, dir: [-k, 0], slide: -0.74, style: 'slide', pair: 'itcm' });
    flat('white', -0.72, 0.75, y + 2.5, y + 2.6, Z, Z + 0.2);
    for (const [t, x] of [['馬到成功', 1.15], ['億馬當先', -1.1]]) text(t, x, y + 1.5, Z + 0.02, N, 0.24, 0.8, '#b3203c', '#17110f', { vertical: true });
    [['lightGreen', -0.8, -0.4], ['yellow', -0.4, 0.45], ['lightGreen', 0.45, 0.85]].forEach(([c, a, b]) => flat(c, a, b, y + 0.012, y + 0.03, 31.85, 32.4)); // 巧拼地墊
    text('S T E M\n資科程創教室', 2.05, y + 2.62, 32.1, -E, 0.62, 0.36, '#e6c48a', '#26201a'); text('S T E M\n資科程創教室', 2.07, y + 2.62, 32.1, E, 0.62, 0.36, '#e6c48a', '#26201a');
    const rack = (x, z, n, w = 0.8, d = 0.4, c = 'steel', yy = y) => { for (const a of [0, w - 0.03]) for (const b of [0, d - 0.03]) flat(c, x + a, x + a + 0.03, yy, yy + n * 0.33, z + b, z + b + 0.03); for (let i = 0; i < n; i++) flat(c, x, x + w, yy + 0.12 + i * 0.32, yy + 0.135 + i * 0.32, z, z + d); block(x, x + w, z, z + d, yy, n * 0.33); };
    rack(1.95, 32.02, 3); rack(-2.35, 32.02, 3, 0.75); flat('dark', 2.2, 2.5, y + 0.78, y + 0.85, 32.1, 32.35);
    rod('brickRed', [-2, y + 0.78, 32.22], [-2, y + 1.1, 32.22], 0.2, 0.15);

    // 室內：灰白大地磚、兩端白磁磚牆
    flat('floorWhite', W0, W1, y, y + 0.012, 32.7, 40); polys.push({ color: 'slab', points: arcPoints(CX, CZ, R, -Q, Q), y0: y - 0.3, y1: y }, { color: 'floorWhite', points: arcPoints(CX, CZ, R - 0.1, -Q, Q), y0: y, y1: y + 0.011 });
    flat('white', W0, W1, y + 3.2, y + 3.29, 32.7, 40); polys.push({ color: 'white', points: arcPoints(CX, CZ, R, -Q, Q), y0: y + 3.15, y1: y + 3.28 });
    for (const [a, b] of [[W0 - 0.2, W0], [W1, W1 + 0.2]]) box('whiteTile', a, b, y, y + H, 32.7, 40.2);
    flat('maroon', W0, D0, y, y + 0.1, Z + 0.2, Z + 0.215); flat('maroon', D1, W1, y, y + 0.1, Z + 0.2, Z + 0.215);
    const E0 = CX - R * Math.sin(Q), E1 = CX + R * Math.sin(Q); // 弧窗兩端
    arcs.push({ color: 'whiteTile', x: CX, z: CZ, r: R, from: -Q, to: Q, y0: y, y1: y + 0.85 }, { color: 'pinkTile', x: CX, z: CZ, r: R - 0.15, from: -Q, to: Q, y0: y, y1: y + 0.85 }, { color: 'white', x: CX, z: CZ, r: R, from: -Q, to: Q, y0: y + 2.85, y1: y + 3.2 }, { color: 'zebra', x: CX, z: CZ, r: R - 0.12, from: -Q, to: Q, y0: y + 0.9, y1: y + 2.9 }, { color: 'glass', x: CX, z: CZ, r: R - 0.02, from: -Q, to: Q, y0: y + 0.85, y1: y + 2.85 });
    const on = (q, r) => [CX + r * Math.sin(q), CZ + r * Math.cos(q)];
    for (let i = 0; i <= 12; i++) { const q = -Q + 2 * Q * i / 12, P = at(on(q, R - 0.06)[0], y, on(q, R - 0.06)[1], q); P('white', -0.035, 0.035, 0.85, 2.88, -0.1, 0.1); if (i < 12) { const m = q + Q / 12, C = at(on(m, R - 0.07)[0], y, on(m, R - 0.07)[1], m); C('white', -0.7, 0.7, 0.83, 0.88, -0.1, 0.1); C('white', -0.7, 0.7, 2.02, 2.07, -0.04, 0.04); C('steel', -0.7, 0.7, 2.84, 2.92, -0.12, -0.05); } }
    for (let q = -Q; q <= Q; q += 0.018) { const [x, z] = on(q, R - 0.05); block(x - 0.18, x + 0.18, z - 0.18, z + 0.25, y, 3.1); }
    for (const [a, b] of [[W0, E0], [E1, W1]]) { // 兩端的平面落地窗
      box('frosted', a, b, y + 0.06, y + 0.95, 40, 40.04); box('glass', a, b, y + 0.95, y + 2.85, 40, 40.04); flat('zebra', a, b, y + 0.95, y + 2.88, 39.9, 39.93); box('white', a, b, y + 2.85, y + H, 39.95, 40.2);
      for (const x of [a, (a + b) / 2, b - 0.07]) flat('white', x, x + 0.07, y, y + 2.85, 39.94, 40.1); for (const h of [0, 0.93]) flat('white', a, b, y + h, y + h + 0.06, 39.94, 40.1);
    }
    for (const x of [E0 - 0.35, E1 - 0.35]) box('whiteTile', x, x + 0.7, y, y + H, 39.2, 39.95); // 兩根磁磚柱
    flat('white', W0, W1, y + 2.85, y + 3.2, 39.35, 39.75); for (const x of [-7.5, -3.4, 0.4, 4.2, 8.2]) flat('white', x - 0.15, x + 0.15, y + 2.85, y + 3.2, 32.7, Math.abs(x) < 7 ? 41.4 : 39.4);
    for (const [x, z] of [[-5.4, 35.8], [-1.5, 35.8], [2.3, 35.8], [6.2, 35.8]]) fan3(x, y + 3.2, z, x); for (const x of [-3, 3.8]) fan3(x, y + 3.2, 40.4, x);
    for (const x of [-8.7, -5.4, -1.5, 2.3, 6.2, 9.3]) for (const z of [34.2, 37.6]) tube(x, y + 3.2, z, true); for (const x of [-2, 2.8]) tube(x, y + 3.2, 40.4, false, 1.1);
    for (const x of [W0 + 0.02, W1 - 0.24]) flat('white', x, x + 0.22, y + 2.3, y + 2.6, 35.4, 36.4); // 冷氣

    // 弧窗下：黃框教具架，每格兩個桃紅盒子
    for (let i = 0; i < 8; i++) {
      const q = -0.28 + i * 0.08, [x, z] = on(q, R - 0.5), P = at(x, y, z, q);
      for (const a of [-0.62, 0.58]) for (const b of [-0.2, 0.16]) P('yellow', a, a + 0.04, 0, 0.88, b, b + 0.04);
      for (let k = 0; k < 3; k++) { P('yellow', -0.62, 0.62, 0.08 + k * 0.32, 0.1 + k * 0.32, -0.2, 0.2); for (const a of [-0.55, 0.03]) { P(i === 0 && k ? 'yellow' : 'pinkRack', a, a + 0.5, 0.1 + k * 0.32, 0.22 + k * 0.32, -0.19, 0.17); P(['dark', 'orange', 'lightGreen', 'white', 'navy'][(i * 2 + k + (a > 0)) % 5], a + 0.05, a + 0.45, 0.2 + k * 0.32, 0.245 + k * 0.32, -0.14, 0.12); } }
      block(x - 0.45, x + 0.45, z - 0.3, z + 0.3, y, 0.95);
    }
    for (const [q, metal] of [[-0.375, false], [0.375, false], [-0.44, true]]) { // 兩端的白櫃、網架，上面擺積木作品
      const [x, z] = on(q, R - 0.55), P = at(x, y, z, q), top = metal ? 1.35 : 1.15;
      for (const a of [-0.5, 0.47]) P(metal ? 'steel' : 'white', a, a + 0.03, 0, top, -0.2, 0.2); if (!metal) P('steelCream', -0.47, 0.47, 0, top, 0.17, 0.2);
      for (let k = 0; k < 4; k++) { const h = 0.05 + k * (top - 0.08) / 3; P(metal ? 'steel' : 'white', -0.48, 0.48, h, h + 0.03, -0.2, 0.2); if (k < 3) for (let j = 0; j < 3; j++) P((metal ? ['sofa', 'yellow', 'yellow'] : ['pinkRack', 'white', 'dark'])[(k + j) % 3], -0.44 + j * 0.3, -0.18 + j * 0.3, h + 0.03, h + 0.24, -0.15, 0.13); }
      for (let j = 0; j < 4; j++) P(['yellow', 'red', 'dark', 'yellow'][j], -0.4 + j * 0.22, -0.33 + j * 0.22, top, top + 0.25 + (j % 2) * 0.2, -0.05, 0.03); P('yellow', -0.4, 0.33, top + 0.22, top + 0.26, -0.05, 0.03);
      block(x - 0.45, x + 0.45, z - 0.35, z + 0.35, y, top);
    }
    const table = (x, z, rot, L = 1.8, peg = true) => { // 白色折疊長桌，上面是黑色洞洞板
      const P = at(x, y, z, rot); P('white', -L / 2, L / 2, 0.7, 0.745, -0.38, 0.38);
      for (const a of [-L / 2 + 0.22, L / 2 - 0.25]) { for (const b of [-0.3, 0.27]) P('dark', a, a + 0.03, 0, 0.7, b, b + 0.03); P('dark', a, a + 0.03, 0.28, 0.31, -0.3, 0.3); }
      if (peg) { P('screen', -L / 2 + 0.2, L / 2 - 0.15, 0.745, 0.77, -0.22, 0.22); for (let i = 0; i < 6; i++) P('pinkRack', -0.6 + i * 0.09, -0.56 + i * 0.09, 0.77, 0.8, i % 2 ? -0.16 : 0.12, i % 2 ? -0.12 : 0.16); }
      const w = Math.abs(Math.cos(rot)) * L / 2 + Math.abs(Math.sin(rot)) * 0.38, d = Math.abs(Math.sin(rot)) * L / 2 + Math.abs(Math.cos(rot)) * 0.38; block(x - w + 0.05, x + w - 0.05, z - d + 0.05, z + d - 0.05, y, 0.76);
      return P;
    };
    table(0.4, 36.2, E); { const P = table(0.4, 38.6, 0, 1.8, false); P('pinkRack', -0.55, -0.2, 0.745, 0.83, -0.2, 0.15); P('pinkRack', 0.05, 0.4, 0.745, 0.83, -0.1, 0.25); P('dark', -0.15, 0, 0.745, 0.8, -0.2, 0.2); }
    table(3.1, 36.4, E); table(-2.4, 36.4, E); table(4.8, 36.6, E);
    { const P = at(5.3, y, 36.6, E); P('screen', -0.95, 0.95, 0.95, 1.55, -0.03, 0.03); P('yellow', -0.95, 0.95, 0.745, 0.95, -0.06, 0.06); for (let i = 0; i < 7; i++) P('dark', -0.85 + i * 0.27, -0.7 + i * 0.27, 1.38, 1.53, 0.03, 0.06); P('pinkRack', -0.95, 0.95, 1.53, 1.545, 0.03, 0.05); }
    // 門東側：四座灰色公文櫃；再過去靠牆長桌與綠椅
    for (let i = 0; i < 4; i++) { const x = 2.15 + i * 0.52; box('steelCream', x, x + 0.5, y, y + 1.02, 32.72, 33.3); for (let k = 0; k < 3; k++) { flat('steel', x + 0.01, x + 0.49, y + 0.34 * (k + 1) - 0.01, y + 0.34 * (k + 1), 33.3, 33.305); flat('steel', x + 0.17, x + 0.33, y + 0.2 + k * 0.34, y + 0.24 + k * 0.34, 33.3, 33.31); } }
    flat('pinkRack', 2.7, 3.2, y + 1.02, y + 1.12, 32.8, 33.15); for (const x of [3.35, 3.7]) flat('yellow', x, x + 0.32, y + 1.02, y + 1.22, 32.8, 33.2); for (let i = 0; i < 7; i++) flat('tote', 3.35 + (i * 0.17 % 0.6), 3.49 + (i * 0.17 % 0.6), y + 1.22 + (i % 3) * 0.09, y + 1.33 + (i % 3) * 0.09, 32.85 + (i % 2) * 0.13, 32.99 + (i % 2) * 0.13);
    for (const x of [6.1, 7.7, 9.3]) { box('white', x - 0.78, x + 0.78, y + 0.7, y + 0.74, 32.72, 33.4); for (const a of [-0.72, 0.68]) flat('steel', x + a, x + a + 0.04, y, y + 0.7, 32.8, 33.35); const P = at(x - 0.1, y, 33.75, 0); P('lime', -0.2, 0.2, 0.42, 0.46, -0.2, 0.2); P('lime', -0.2, 0.2, 0.55, 0.85, 0.19, 0.23); for (const a of [-0.18, 0.15]) for (const b of [-0.18, 0.15]) P('steel', a, a + 0.03, 0, 0.42, b, b + 0.03); flat('steel', x - 0.35, x, y + 0.74, y + 0.755, 32.95, 33.2); flat('dark', x + 0.15, x + 0.3, y + 0.74, y + 0.8, 33, 33.1); flat(['sofa', 'red', 'lightGreen'][(x | 0) % 3], x + 0.4, x + 0.65, y + 0.74, y + 0.95, 32.8, 33.05); block(x - 0.78, x + 0.78, 32.72, 33.4, y, 0.75); }
    // 東端柱旁的書架、紙箱、大電扇
    box('steelCream', 7.6, 7.65, y, y + 1.9, 38.2, 39.15); box('steelCream', 8.5, 8.55, y, y + 1.9, 38.2, 39.15); for (let k = 0; k < 6; k++) { flat('wood', 7.65, 8.5, y + 0.05 + k * 0.36, y + 0.08 + k * 0.36, 38.2, 39.15); if (k < 5) for (let j = 0; j < 3; j++) flat(['sofa', 'white', 'pinkRack', 'carton', 'lavender'][(k * 2 + j) % 5], 7.68 + j * 0.27, 7.92 + j * 0.27, y + 0.08 + k * 0.36, y + 0.3 + k * 0.36, 38.3, 39.05); } block(7.6, 8.55, 38.2, 39.15, y, 1.95);
    flat('navy', 7.58, 8.57, y + 1.6, y + 1.93, 38.16, 38.19); carton(9, y, 38.1, 0.6, 0.55, 0.55); carton(9, y + 0.55, 38.1, 0.6, 0.5, 0.55, false); boxFan(9.8, y, 38.6, 0.5);
    // 西側：跑道地墊、筆電桌、電視、整理箱
    flat('green', -6.6, -4.2, y + 0.012, y + 0.02, 34.4, 37.9); for (const [a, b, p, q] of [[-6.1, -4.7, 34.8, 34.95], [-6.1, -4.7, 37.35, 37.5], [-6.1, -5.95, 34.95, 37.35], [-4.85, -4.7, 34.95, 37.35]]) { flat('white', a, b, y + 0.02, y + 0.024, p, q); const v = b - a > 0.5; flat('screen', a + (v ? 0 : 0.05), b - (v ? 0 : 0.05), y + 0.024, y + 0.027, p + (v ? 0.05 : 0), q - (v ? 0.05 : 0)); }
    for (const [x, z, c] of [[-6.3, 37.4, 'yellow'], [-6.2, 36.7, 'sofa'], [-4.5, 34.7, 'yellow'], [-4.45, 36.3, 'red']]) { for (const s of [-0.18, 0.14]) flat(c, x - 0.18, x + 0.18, y + 0.02, y + 0.16, z + s, z + s + 0.04); flat(c, x - 0.18, x - 0.14, y + 0.02, y + 0.16, z - 0.14, z + 0.14); }
    { const P = table(-5.8, 38.75, 0, 1.6, false); P('dark', -0.5, -0.15, 0.745, 0.765, -0.15, 0.1); P('white', 0.15, 0.55, 0.745, 1.02, -0.2, 0.15); P('sofa', 0.13, 0.57, 1.02, 1.08, -0.22, 0.17); for (const a of [-0.4, 0.25]) { P('sofa', a - 0.2, a + 0.2, 0.42, 0.45, -0.85, -0.48); P('sofa', a - 0.2, a + 0.2, 0.6, 0.85, -0.88, -0.85); P('steel', a - 0.19, a - 0.16, 0, 0.6, -0.86, -0.83); P('steel', a + 0.16, a + 0.19, 0, 0.6, -0.86, -0.83); } }
    for (let i = 0; i < 4; i++) { flat('tote', -8.75, -8.2, y + i * 0.36, y + 0.32 + i * 0.36, 39.1, 39.6); flat('white', -8.78, -8.17, y + 0.32 + i * 0.36, y + 0.35 + i * 0.36, 39.07, 39.63); } block(-8.75, -8.2, 39.1, 39.6, y, 1.45); carton(-8.47, y + 1.44, 39.35, 0.5, 0.12, 0.45, false);
    { const P = at(-9.1, y, 38, -0.5); P('screen', -0.6, 0.6, 1.05, 1.75, -0.03, 0.03); P('window', -0.56, 0.56, 1.1, 1.71, -0.034, -0.03); for (const a of [-0.35, 0.31]) P('dark', a, a + 0.04, 0, 1.1, -0.02, 0.02); P('dark', -0.4, 0.4, 0.55, 0.58, -0.2, 0.2); block(-9.5, -8.7, 37.7, 38.3, y, 1.7); }
    { const P = table(-8.7, 36.4, 0, 1.7); for (const [a, c] of [[-0.5, 'yellow'], [-0.2, 'yellow']]) for (const b of [-0.12, 0.1]) P(c, a, a + 0.07, 0.77, 1.15, b, b + 0.07); P('screen', -0.55, -0.08, 1.15, 1.18, -0.18, 0.22); P('screen', 0.1, 0.65, 0.93, 0.96, -0.15, 0.15); for (const a of [0.12, 0.35, 0.58]) P('green', a, a + 0.05, 0.77, 0.93, -0.03, 0.03); for (const a of [0.2, 0.45]) P('red', a, a + 0.1, 0.96, 1.08, -0.05, 0.05); }
    { const P = table(-7.3, 33.15, 0, 1.6); for (const a of [-0.3, 0, 0.3]) P('white', a, a + 0.04, 0.77, 1.15, -0.05, 0.05); P('screen', -0.35, 0.4, 1, 1.03, -0.15, 0.15); } boxFan(-8.9, y, 33.1, 0.2);
    for (const [x, z, n] of [[-9.5, 34.3, 4], [-9.5, 34.75, 3]]) for (let i = 0; i < n; i++) carton(x, y + i * 0.36, z, 0.5, 0.36, 0.42, !i);

    // 走廊北牆（資訊室窗外）：移動白板、得獎布條、流理台；南北兩側的電纜架
    flat('white', -1.95, -0.65, y + 0.85, y + 1.85, 30.05, 30.08); for (const x of [-2, -0.65]) { flat('dark', x, x + 0.05, y + 0.05, y + 1.5, 30.04, 30.09); flat('dark', x, x + 0.05, y, y + 0.05, 29.82, 30.32); } flat('dark', -1.95, -0.65, y + 0.72, y + 0.75, 30.04, 30.16);
    text('111學年度彰化縣科技教育創意實作競賽\n銀牌　資訊科技國小組', 0.3, y + 1.95, 29.73, 0, 1.3, 0.5, '#6d3a86', '#ffffff'); text('110學年度彰化縣科技教育創意實作競賽\n銅牌　國小科技任務組', 0.3, y + 1.3, 29.73, 0, 1.3, 0.5, '#d9964a', '#3a2412');
    box('steelCream', -8.8, -5, y + 0.78, y + 0.82, 29.72, 30.3); for (const x of [-8.8, -7.3, -5.45]) { box('white', x, x + 0.45, y, y + 0.78, 29.75, 30.27); for (let k = 0; k < 4; k++) flat('dark', x + 0.15, x + 0.3, y + 0.12 + k * 0.18, y + 0.13 + k * 0.18, 30.27, 30.275); }
    for (const x of [-4.2, 5]) box('pinkTile', x - 0.3, x + 0.3, y, y + H, 29.7, 30.05); // 磚柱
  }

  // ---- 二樓西走廊：藍色布幕牆、積木大頭娃娃、置物格 ----
  {
    const y = y2, X = -15.5, S0 = BACK.south; // S0：南側走廊開口的北緣
    signs.push({ mural: 'think', x: X + 0.03, y: y + 1.5, z: S0 - 1.95, ry: E, w: 3.7, h: 2.6 }, { mural: 'maker', x: X + 0.03, y: y + 1.5, z: S0 - 5.35, ry: E, w: 3, h: 2.6 });
    box('aiSky', X - 0.02, X + 0.3, y, y + 2.85, S0 - 0.35, S0 + 0.02); // 包住柱子的藍布
    for (const [h, c] of [[2.1, 'gold'], [1.1, 'white'], [0.5, 'yellow']]) flat(c, X + 0.3, X + 0.304, y + h, y + h + 0.14, S0 - 0.26, S0 - 0.1);
    text('積木創玩區', X + 0.06, y + 1.45, BACK.edge + 3.35, E, 0.38, 1.1, '#3f86c4', '#ffffff', { vertical: true });
    flat('white', X + 0.03, X + 0.2, y + 1.55, y + 2.1, BACK.edge + 3.62, BACK.edge + 3.95); text('有電勿近', X + 0.205, y + 1.85, BACK.edge + 3.785, E, 0.2, 0.08, '#c0392b', '#ffffff');
    const zc = S0 - 1.35, P = at(X + 0.62, y, zc, E); // 娃娃：a 沿走廊、+b 朝東
    P('green', -0.62, 0.62, 0.1, 0.16, -0.42, 0.42); P('pinkTop', -0.58, 0.58, 0.16, 0.26, -0.38, 0.38); for (let i = 0; i < 5; i++) P('yellow', -0.56 + i * 0.06, 0.56 - i * 0.06, 0.26 + i * 0.11, 0.37 + i * 0.11, -0.34 + i * 0.03, 0.34 - i * 0.03);
    P('white', -0.09, -0.05, 0.4, 0.8, 0.3, 0.35); P('white', 0.05, 0.09, 0.4, 0.8, 0.3, 0.35);
    for (const [w, a, b] of [[0.34, 0.8, 0.86], [0.42, 0.86, 0.94], [0.47, 0.94, 1.42], [0.44, 1.42, 1.5]]) P('peach', -w, w, a, b, -0.34, 0.34); for (const s of [-1, 1]) P('peach', s * 0.53 - 0.07, s * 0.53 + 0.07, 1.02, 1.4, -0.1, 0.1);
    for (const [w, a, b] of [[0.52, 1.42, 1.58], [0.55, 1.58, 1.72], [0.46, 1.72, 1.82], [0.3, 1.82, 1.9]]) P('yellow', -w, w, a, b, -0.4, 0.4); for (let i = 0; i < 6; i++) P('gold', -0.5 + i * 0.18, -0.4 + i * 0.18, 1.4, 1.52, 0.38, 0.42);
    for (const s of [-1, 1]) { P('screen', s * 0.24 - 0.13, s * 0.24 + 0.13, 1.29, 1.32, 0.34, 0.35); P('screen', s * 0.36 - 0.03, s * 0.36 + 0.03, 1.24, 1.29, 0.34, 0.35); P('screen', s * 0.12 - 0.03, s * 0.12 + 0.03, 1.24, 1.29, 0.34, 0.35); } P('red', -0.09, 0.09, 1.04, 1.07, 0.34, 0.35); P('pinkRack', -0.02, 0.02, 1.35, 1.43, 0.34, 0.35);
    block(X + 0.1, X + 1.1, zc - 0.62, zc + 0.62, y, 1.9);
    box('pinkTop', X + 0.05, X + 0.75, y, y + 0.62, zc - 2.1, zc - 0.8); flat('aiSky', X + 0.75, X + 0.755, y + 0.02, y + 0.6, zc - 2.1, zc - 0.8); flat('maroon', X + 0.08, X + 0.4, y + 0.62, y + 1.05, zc - 1.9, zc - 1); flat('red', X + 0.35, X + 0.6, y + 0.62, y + 0.76, zc - 1.8, zc - 1.1);
    box('white', X + 0.05, X + 0.75, y + 0.68, y + 0.72, zc - 5, zc - 3.2); for (const z of [zc - 4.95, zc - 3.25]) flat('dark', X + 0.1, X + 0.7, y, y + 0.68, z, z + 0.04); flat('steel', X + 0.15, X + 0.65, y, y + 0.4, zc - 4.8, zc - 4.1); flat('lightGreen', X + 0.2, X + 0.6, y, y + 0.25, zc - 3.9, zc - 3.45); block(X + 0.05, X + 0.75, zc - 5, zc - 3.2, y, 0.72);
    for (let z = 21.6; z < 25.6; z += 0.15) flat('steel', -12.56, -12.54, y + 0.85, y + 2.45, z, z + 0.02); for (const h of [0.9, 1.4, 1.9, 2.4]) flat('steel', -12.57, -12.55, y + h, y + h + 0.03, 21.6, 25.6); // 鐵窗
    for (const z of [22.2, 24]) { flat('white', -12.93, -12.9, y, y + 0.95, z, z + 0.03); for (let k = 0; k <= 3; k++) { flat('white', -12.9, -12.55, y + k * 0.31, y + 0.03 + k * 0.31, z, z + 1.3); flat('white', -12.9, -12.55, y, y + 0.95, z + k * 0.423, z + 0.03 + k * 0.423); } block(-12.93, -12.55, z, z + 1.3, y, 0.96); }
    for (const s of [0, N]) text('資訊室', -12.95, y + 2.2, 26 + (s ? -0.02 : 0.02), s, 0.5, 0.22, '#eee6bd', '#2b4a35');
    // 南側走廊開口：紅色消防管、鋼板過門條
    bar('red', [X - 0.05, y + 2.95, S0 - 0.3], [X - 0.05, y + 2.95, 31.3], 0.08); bar('red', [X - 0.05, y + 2.6, 31.3], [X - 0.05, y + 2.95, 31.3], 0.08); bar('red', [X - 0.05, y + 2.95, S0 - 0.3], [-12.6, y + 2.95, S0 - 0.3], 0.08);
    for (const [a, b] of [[S0 + 0.02, 31.4], [BACK.edge + 0.2, BACK.edge + 3]]) flat('steel', X - 0.1, X + 0.12, y + 0.012, y + 0.02, a, b);
    text('走廊不奔跑\n安全最重要', X + 0.03, y + 1.4, BACK.edge - 0.18, E, 0.36, 0.26, '#e6e4da', '#3a3a3a');
  }

  // ---- 後棟南側走廊（二樓）與下方通道 ----
  {
    const Z0 = BACK.south, Z1 = BACK.outer, A = -62.5, B = -16.6;
    box('slab', A, B, 0, FLOOR0, Z0, Z1); flat('terrazzo', A, B, FLOOR0, FLOOR0 + 0.012, Z0, Z1);
    box('slab', B, -15.5, 0, FLOOR0, Z0, 31.4); flat('terrazzo', B, -15.5, FLOOR0, FLOOR0 + 0.012, Z0, 31.4);
    for (const [a, b, z] of [[A, B, Z1], [B, -15.5, 31.4]]) { box('slab', a, b, y2 - SLAB, y2, Z0, z); flat('terrazzo', a, b, y2, y2 + 0.012, Z0, z); box('slab', a, b, y2 + H, y2 + FLOOR_H, Z0, z); }
    box('pinkTile', A, B, y2 - 0.45, y2 + RAIL - 0.1, Z1 - 0.2, Z1); box('concrete', A, B, y2 + RAIL - 0.1, y2 + RAIL, Z1 - 0.24, Z1 + 0.04); flat('sill', A, B, y2 + 0.012, y2 + 0.14, Z1 - 0.215, Z1 - 0.2); box('whiteTile', A, B, y2 - 0.46, y2 + RAIL - 0.1, Z1 - 0.02, Z1 + 0.03);
    box('whiteTile', A, -19.1, 0, FLOOR0 + 0.9, Z1 - 0.1, Z1 + 0.03); box('pinkTile', A, -19.1, FLOOR0, FLOOR0 + 0.9, Z1 - 0.2, Z1 - 0.1); flat('concrete', A, -19.1, FLOOR0 + 0.9, FLOOR0 + 0.97, Z1 - 0.24, Z1 + 0.06); // 一樓南側走廊的矮牆
    box('whiteTile', A, B, y2 + FLOOR_H - 0.45, y2 + FLOOR_H + 0.9, Z1 - 0.14, Z1 + 0.06);
    const n = 10; for (let i = 0; i <= n; i++) { const x = A + (B - 0.4 - A) * i / n; box('whiteTile', x, x + 0.4, FLOOR0, y2 - SLAB, Z1 - 0.4, Z1); flat('white', x, x + 0.35, y2 + H - 0.35, y2 + H, Z0, Z1); }
    BACK.rooms.forEach(([a, b], i) => { // 每間教室外：冷氣、全熱交換機、方燈、課桌
      const x = b - 2.6; flat('white', x, x + 0.9, y2 + 2.45, y2 + 3.05, Z0 + 0.12, Z0 + 0.5); flat('dark', x + 0.08, x + 0.55, y2 + 2.5, y2 + 3, Z0 + 0.5, Z0 + 0.505); for (const q of [x + 0.1, x + 0.75]) bar('dark', [q, y2 + 2.1, Z0 + 0.02], [q, y2 + 2.42, Z0 + 0.45], 0.03);
      const g = b - 5.2; flat('steel', g, g + 0.55, y2 + 2.35, y2 + 2.72, Z0 + 0.95, Z0 + 1.4); for (const q of [g + 0.05, g + 0.48]) flat('dark', q, q + 0.015, y2 + 2.72, y2 + H, Z0 + 1.15, Z0 + 1.165); flat('steel', g + 0.2, g + 0.36, y2 + 2.45, y2 + 2.61, Z0, Z0 + 0.95);
      for (const m of [a + 2.4, b - 2.4]) flat('white', m - 0.25, m + 0.25, y2 + H - 0.08, y2 + H, Z0 + 1, Z0 + 1.5);
      box('pinkTile', (a + b) / 2 - 0.3, (a + b) / 2 + 0.3, y2, y2 + H, Z0, Z0 + 0.3);
      if (i !== 0) { box('desk', a + 1.2, a + 1.9, y2 + 0.68, y2 + 0.72, Z0 + 0.1, Z0 + 0.55); for (const q of [a + 1.22, a + 1.84]) flat('steel', q, q + 0.04, y2, y2 + 0.68, Z0 + 0.15, Z0 + 0.5); }
    });
  }

  // ---- 二樓積木教室：黑板在西側，東牆是「機冠王巢」彩繪 ----
  {
    const y = y2, [a0, a1] = BACK.rooms.at(-1), x0 = a0 + 0.1, x1 = a1 - 0.22, z0 = BACK.edge + 3.2, z1 = BACK.south - 0.2, cz = (z0 + z1) / 2, C = y + 2.95;
    flat('terrTile', x0, x1, y, y + 0.012, z0, z1); flat('ceilPanel', x0, x1, C, C + 0.05, z0, z1);
    // 黑板、白板、桌子、布條、喇叭、投影機
    const F = (c, a, b, h0, h1, p, q) => flat(c, x0 + a, x0 + b, y + h0, y + h1, cz + p, cz + q);
    F('white', 0.02, 0.06, 0.82, 2.13, -2.45, 2.45); F('board', 0.06, 0.08, 0.88, 2.07, -2.4, 2.4); F('white', 0.08, 0.09, 0.88, 2.07, -0.8, 0.8); F('white', 0.06, 0.16, 0.8, 0.84, -2.45, 2.45);
    text('World GreenMech Contest\nElementary School Division Gold Medal\n國小組　金牌', x0 + 0.05, y + 2.42, cz + 1, E, 1.75, 0.5, '#efb63c', '#23402b'); text('World GreenMech Contest\nElementary School Division Silver Medal\n國小組　銀牌', x0 + 0.05, y + 2.42, cz - 0.95, E, 1.75, 0.5, '#efb63c', '#23402b');
    for (const p of [-2.15, 2.15]) F('dark', 0.02, 0.2, 2.2, 2.5, p - 0.1, p + 0.1);
    F('white', 1.3, 1.7, 2.2, 2.33, -0.2, 0.2); F('steel', 1.48, 1.52, 2.33, 2.95, -0.02, 0.02); F('white', 0.75, 0.95, 2.55, 2.62, -1.9, 1.9); F('lamp', 0.8, 0.9, 2.53, 2.55, -1.85, 1.85);
    for (const p of [-0.95, 0.95]) { F('white', 0.3, 0.95, 0.7, 0.74, p - 0.9, p + 0.9); for (const q of [-0.75, 0.72]) F('dark', 0.35, 0.9, 0, 0.7, p + q, p + q + 0.03); } block(x0 + 0.3, x0 + 0.95, cz - 1.85, cz + 1.85, y, 0.75);
    F('steelCream', 0.7, 1.4, 0, 0.72, 2.1, 3.3); F('screen', 0.95, 0.99, 0.85, 1.2, 2.3, 2.85); F('screen', 0.95, 0.99, 0.72, 0.86, 2.55, 2.6); F('dark', 1, 1.3, 0.72, 0.95, 2.95, 3.2); block(x0 + 0.7, x0 + 1.4, cz + 2.1, cz + 3.3, y, 0.8);
    // 十六張粉紅、淺綠相間的方桌，每桌兩張藍椅
    for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) {
      const P = at(x0 + 2.55 + i * 1.5, y, cz + (k - 1.5) * 1.42);
      P((i + k) % 2 ? 'pinkTop' : 'mintTop', -0.32, 0.32, 0.71, 0.74, -0.42, 0.42); P('white', -0.31, 0.31, 0.65, 0.71, -0.41, 0.41);
      for (const a of [-0.3, 0.26]) for (const b of [-0.4, 0.36]) P('white', a, a + 0.04, 0, 0.65, b, b + 0.04);
      for (const b of [-0.21, 0.21]) { P('chair', 0.36, 0.7, 0.42, 0.45, b - 0.17, b + 0.17); P('chair', 0.69, 0.72, 0.55, 0.8, b - 0.17, b + 0.17); for (const q of [-0.16, 0.13]) { P('white', 0.38, 0.41, 0, 0.42, b + q, b + q + 0.03); P('white', 0.67, 0.7, 0, 0.6, b + q, b + q + 0.03); } P('white', 0.4, 0.68, 0.18, 0.195, b - 0.14, b + 0.14); }
      const x = x0 + 2.55 + i * 1.5, z = cz + (k - 1.5) * 1.42; block(x - 0.32, x + 0.32, z - 0.42, z + 0.42, y, 0.74);
    }
    for (let i = 0; i < 3; i++) for (const p of [-2.2, 0, 2.2]) tube(x0 + 2.5 + i * 2.2, C, cz + p, true, 1.25, 0.4); for (const x of [3.6, 6]) for (const p of [-1.1, 1.1]) fan5(x0 + x, C, cz + p, x + p); for (const p of [-1.6, 1.6]) flat('lamp', x1 - 1.3, x1 - 0.7, C - 0.012, C, cz + p - 0.3, cz + p + 0.3);
    // 東牆彩繪與黑色洞洞板，上面站一排積木機器人
    signs.push({ mural: 'steam', x: x1 - 0.02, y: y + 1.48, z: cz, ry: -E, w: z1 - z0 - 0.1, h: 2.9 });
    flat('screen', x1 - 0.09, x1 - 0.04, y + 0.95, y + 1.95, cz - 1.85, cz + 1.85); signs.push({ mural: 'pegs', x: x1 - 0.097, y: y + 1.45, z: cz, ry: -E, w: 3.62, h: 0.94 }); for (const [a, b, p, q] of [[0.91, 0.95, -1.89, 1.89], [1.95, 1.99, -1.89, 1.89], [0.95, 1.95, -1.89, -1.85], [0.95, 1.95, 1.85, 1.89]]) flat('carton', x1 - 0.1, x1 - 0.04, y + a, y + b, cz + p, cz + q); for (let i = 0; i < 12; i++) { const z = cz - 1.38 + i * 0.25; flat(['yellow', 'red', 'sofa', 'green'][i % 4], x1 - 0.14, x1 - 0.05, y + 1.95, y + 2.08, z - 0.05, z + 0.05); flat('yellow', x1 - 0.13, x1 - 0.07, y + 2.08, y + 2.15, z - 0.03, z + 0.03); flat(['green', 'yellow', 'orange'][i % 3], x1 - 0.12, x1 - 0.08, y + 2, y + 2.04, z - 0.1, z + 0.1); }
    // 兩側窗下：窗台與一排排透明零件盒；格紋窗簾
    for (const [n, a, b] of [[1, x0 + 2.2, x1 - 2.2], [0, x0 + 1.8, x1 - 2]]) {
      const F2 = (c, p, q, h0, h1, d0, d1) => flat(c, p, q, y + h0, y + h1, n ? z0 + d0 : z1 - d1, n ? z0 + d1 : z1 - d0);
      F2('white', a, b, 0.82, 0.87, 0, 0.42); block(a, b, n ? z0 : z1 - 0.42, n ? z0 + 0.42 : z1, y, 0.87);
      for (let x = a + 0.05, i = 0; x < b - 0.3; x += 0.34, i++) for (let k = 0; k < 3; k++) { F2(n ? ['pinkRack', 'yellow', 'navy'][(i / 4 | 0) % 3] : 'lavender', x, x + 0.31, 0.02 + k * 0.25, 0.2 + k * 0.25, 0.05, 0.36); F2(n ? 'sofa' : 'dark', x - 0.005, x + 0.315, 0.2 + k * 0.25, 0.235 + k * 0.25, 0.04, 0.375); }
      for (const x of [a + 0.1, (a + b) / 2 - 0.5, (a + b) / 2 + 0.2, b - 0.5]) F2(n ? 'plaid' : 'curtain', x, x + 0.38, 0.95, 2.6, 0.12, 0.18);
    }
    flat('white', x0 + 2, x0 + 2.95, y + 2.55, y + 2.82, z1 - 0.24, z1); flat('white', x1 - 3.4, x1 - 2.5, y + 2.55, y + 2.82, z1 - 0.24, z1);
  }
}
