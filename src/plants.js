// 校園植物：依「校園植物尋寶圖」的 38 種植物建模與配置。
// 花、葉、果實的形狀與顏色參考學習單；花果不分季節一起顯示，方便辨認。

import { CARD } from './foliage.js';

// form 樹形；h 樹高、w 樹冠半徑（公尺）；leaf [形狀, 大小, 顏色]；bloom 花、fruit 果 [形狀, 大小, 顏色, 數量]；bark 樹皮
const S = (name, form, h, w, leaf, bloom, fruit, bark = 0x7a6552) => ({ name, form, h, w, leaf, bloom, fruit, bark });
export const SPECIES = {
  0: S('', 'round', 6, 2.6, ['oval', 0.42, 0x4f7a34], null, null),
  1: S('中東海棗', 'date', 10, 3, null, null, ['raceme', 0.9, 0xe08a2a, 9]),
  2: S('黃槐', 'round', 4.6, 2, ['pinnate', 0.6, 0x5f9a3a], ['flower', 0.2, 0xf7cf1d, 70], ['pod', 0.35, 0x7d5a35, 10]),
  3: S('美人樹', 'round', 7.5, 2.9, ['whorl', 0.36, 0x5b8f3c], ['flower', 0.3, 0xe5679c, 75], null, 0x7d8a63),
  4: S('台灣欒樹', 'round', 6.8, 2.7, ['pinnate', 0.65, 0x4f8238], ['raceme', 0.5, 0xf0c52e, 22], ['ball', 0.17, 0xdd8172, 80]),
  5: S('福木', 'column', 5.2, 1.25, ['oval', 0.42, 0x2f6b35], ['ball', 0.07, 0xdfe6b0, 16], ['ball', 0.12, 0xf0a02c, 14], 0x5d554a),
  6: S('大花紫薇', 'round', 5.4, 2.1, ['oval', 0.5, 0x5a8040], ['flower', 0.26, 0xb96ad6, 55], ['ball', 0.09, 0x6e4a2c, 20]),
  7: S('鳳凰木', 'umbrella', 6.4, 4.1, ['pinnate', 0.8, 0x5ea13c], ['flower', 0.3, 0xe2331d, 120], ['pod', 0.6, 0x5c3f26, 12]),
  8: S('胡椒木', 'shrub', 1.1, 0.8, ['pinnate', 0.2, 0x3f8f35], ['ball', 0.04, 0xcaa23a, 18], ['ball', 0.045, 0x6f8a36, 12]),
  9: S('蒲葵', 'fan', 6.6, 1.5, ['fan', 1.25, 0x5d8f3e], ['raceme', 0.7, 0xd9b04a, 5], ['ball', 0.07, 0x3a4668, 24], 0x857463),
  10: S('霸王櫚', 'fan', 6, 1.8, ['fan', 1.5, 0x9db5b0], ['raceme', 0.7, 0xcdb86a, 4], ['ball', 0.09, 0x8a7a42, 16], 0x8a8076),
  11: S('黃花風鈴木', 'round', 6, 2.5, ['whorl', 0.2, 0x7d9a45], ['flower', 0.34, 0xfbc90f, 210], ['pod', 0.35, 0xa98c60, 6]),
  12: S('桂花', 'shrub', 2.1, 1.05, ['oval', 0.24, 0x3f7a37], ['flower', 0.07, 0xf6efc4, 70], ['ball', 0.04, 0x4b4163, 14]),
  13: S('水黃皮', 'round', 5.8, 2.5, ['oval', 0.4, 0x3f8c3a], ['raceme', 0.3, 0xd58fd0, 32], ['pod', 0.22, 0xb98a4c, 18]),
  14: S('小葉欖仁', 'tier', 8.6, 2.5, ['whorl', 0.24, 0x6da544], ['raceme', 0.16, 0xcfd08a, 18], ['ball', 0.05, 0x5f8f6a, 16], 0x8c8070),
  15: S('緬梔（雞蛋花）', 'candelabra', 3.6, 1.7, ['whorl', 0.55, 0x4f8f41], ['flower', 0.17, 0xfdf3c0, 60], null, 0x9a9184),
  16: S('南洋杉', 'cone', 10.5, 2.1, ['frond', 0.95, 0x356b3a], ['pod', 0.22, 0xd98a45, 14], null, 0x6b5a4a),
  17: S('光蠟樹', 'round', 6.8, 2.4, ['pinnate', 0.6, 0x55953f], ['raceme', 0.28, 0xe9ecc6, 18], ['raceme', 0.4, 0xc9b77c, 26], 0xa39a88),
  18: S('山欖', 'round', 7, 2.6, ['whorl', 0.38, 0x36603a, 0x6f8f42], ['ball', 0.08, 0xdde3b4, 24], ['ball', 0.1, 0x8aa551, 20]),
  19: S('阿勃勒', 'round', 6.4, 2.5, ['pinnate', 0.6, 0x6a9c42], ['raceme', 0.85, 0xfdd21c, 65], ['pod', 0.7, 0x35261c, 14]),
  20: S('苦楝', 'umbrella', 6.8, 3, ['pinnate', 0.62, 0x4b8d3b], ['ball', 0.16, 0xb79ad0, 60], ['ball', 0.07, 0xd9a34a, 50]),
  21: S('雞冠刺桐', 'round', 5.2, 2.4, ['oval', 0.46, 0x4a8c3d], ['raceme', 0.42, 0xd9281f, 48], ['pod', 0.25, 0x7b5a45, 10], 0x8b7c69),
  22: S('流蘇', 'round', 4.6, 2, ['oval', 0.32, 0x4f8f3a], ['froth', 0.24, 0xfbfbf2, 280], ['ball', 0.05, 0x3d5488, 18]),
  23: S('無患子', 'round', 7, 2.6, ['pinnate', 0.72, 0x82a43c], ['ball', 0.08, 0xe6eaac, 24], ['ball', 0.1, 0xb98a3c, 55]),
  24: S('羅漢松', 'cloud', 2.3, 1, ['needle', 0.26, 0x5e9a3c], ['pod', 0.1, 0xd9c98a, 14], ['ball', 0.045, 0x4a5a7a, 14]),
  25: S('柚子', 'round', 4.2, 1.8, ['oval', 0.38, 0x2f7d36], ['flower', 0.13, 0xfdfbf0, 26], ['ball', 0.17, 0xb6c94e, 18]),
  26: S('棋盤腳', 'round', 4.6, 1.6, ['whorl', 0.55, 0x4c8c45], ['burst', 0.3, 0xf2c4dc, 14], ['ball', 0.15, 0x7fa35a, 8]),
  27: S('水茄苳', 'round', 4.2, 1.5, ['whorl', 0.48, 0x4a8537], ['burst', 0.24, 0xe58aa8, 26], ['pod', 0.18, 0x86a050, 14]),
  28: S('黃玉蘭', 'round', 5.4, 1.6, ['oval', 0.5, 0x4d933c], ['flower', 0.2, 0xf0a83a, 34], ['ball', 0.09, 0x8d5638, 12]),
  29: S('大葉欖仁', 'tier', 6.8, 3.2, ['whorl', 0.5, 0x5f9440, 0xc7472b], ['raceme', 0.25, 0xe2e3b0, 14], ['ball', 0.08, 0x7a9450, 18]),
  30: S('煙火樹', 'shrub', 2, 1, ['oval', 0.36, 0x55433f, 0x7d3a4c], ['burst', 0.3, 0xf0b9c4, 30], null),
  31: S('黑板樹', 'high', 10, 3.1, ['whorl', 0.36, 0x4c7a3e], ['ball', 0.2, 0xd6e8b8, 34], ['pod', 0.7, 0xb9a878, 22], 0x94846e),
  32: S('小實孔雀豆', 'round', 7.4, 2.8, ['pinnate', 0.62, 0x62a33d], ['raceme', 0.4, 0xeec95a, 22], ['ball', 0.055, 0xd8241c, 60]),
  33: S('玉葉金花', 'shrub', 1.3, 0.95, ['oval', 0.24, 0x3f8a4a], ['flower', 0.17, 0xfafaf5, 34], ['flower', 0.09, 0xf0b526, 20]),
  34: S('茄苳', 'round', 7, 3.2, ['oval', 0.42, 0x4c8434], ['ball', 0.09, 0xcfe09a, 20], ['ball', 0.12, 0x9a6b42, 55], 0x7d5a44),
  35: S('印度紫檀', 'round', 7.4, 3.1, ['pinnate', 0.66, 0x5fa03e], ['raceme', 0.35, 0xf2ae2a, 45], ['ball', 0.12, 0xb49460, 24]),
  36: S('樟樹', 'round', 7.4, 3, ['oval', 0.34, 0x5d9238, 0xc9532c], ['ball', 0.06, 0xeff0c4, 30], ['ball', 0.055, 0x23262b, 26], 0x6d5a48),
  37: S('七里香', 'shrub', 1.4, 0.9, ['oval', 0.16, 0x4f9a35], ['flower', 0.1, 0xfcfcf4, 45], ['ball', 0.05, 0xe2522a, 22]),
  38: S('象牙木', 'round', 4.4, 1.7, ['oval', 0.22, 0x3c6f36], ['ball', 0.05, 0xeff0d0, 16], ['ball', 0.055, 0xe8702a, 40], 0x5b5148),
  // 照片裡看得到、但尋寶圖沒有標名稱的行道樹：只做外形，不顯示名稱
  39: S('', 'round', 7.4, 2.7, ['pinnate', 0.7, 0x3a7034], null, null, 0x574a42),
  40: S('', 'round', 7.8, 2.2, ['pinnate', 0.58, 0x4a8043], null, null, 0x8a7a6a),
  41: S('', 'multi', 4.6, 1.7, ['pinnate', 0.42, 0x5c7f4a, 0x8a9a5a], null, null, 0x8d8478), // AI 中心窗前，從根部就分枝、葉子稀疏的小樹
  42: S('', 'multi', 4.3, 2.7, ['oval', 0.34, 0x587a3a, 0x93a03e], null, null, 0x54473f), // AI 中心入口旁，枝條攤開的小樹
  43: S('', 'pollard', 7.2, 1.3, ['oval', 0.2, 0x355c33], null, null, 0x7d6c62), // 羽球館對面，主幹粗、修剪成一團一團的樹
  44: S('', 'vase', 4.8, 1.9, ['oval', 0.24, 0x5d7440, 0x9a7a4a], null, null, 0x5a4e46), // 東側磚道上，枝葉稀疏的小樹
};

// 尋寶圖上的位置換算成校園座標。範圍內原有的樹換成該種植物：[編號, x0, x1, z0, z1]
const ZONES = [
  [8, -64, -47, -23, -16], [36, -47, -20, -23, -16],
  [6, -64, -56, -16, -9], [9, -56, -42, -16, -9], [10, -42, -20, -16, -9],
  [3, 14, 28, -34, -29], [32, 28, 44, -34, -29], [18, 44, 58, -34, -29], [31, 28, 41, -23, -15], [18, 41, 58, -23, -15],
  [14, 17, 23, 19, 43], [25, 16, 19, 46, 51], [35, 35, 66, 44, 51],
  [30, -23, -18, 57, 72], [25, -5, 14, 57, 64], [38, -15, 14, 64, 72], [16, -74, -66, 63, 78],
  [15, 80, 90, -9, 12], [11, 81, 90, 12, 41], [35, 81, 90, 41, 56],
  [20, 22, 40, 88, 118], [34, 22, 40, 118, 131], [7, -74, -60, 126, 133], [29, -60, -35, 126, 133], [19, -35, -3, 126, 133], [34, -3, 20, 126, 133],
];
// 圖上有、但校園裡原本沒有樹的位置：[編號, x, z]
const EXTRA = [
  [1, -4.4, -21], [2, 24, -36], [2, 31, -36.3], [2, 38, -36], [5, 15.6, -11.4], [5, 28.5, -12.2], [5, 33, -12],
  [24, -51.2, 9], [24, -51.2, 15.9], [26, -19.6, 10.4], [27, -20.2, 14], [27, -21.6, 15.6], [27, -21.4, 12.4], [28, -21, 8.4],
  [33, 33, 50.6], [33, 36.6, 50.6], [22, -52, 79.2], [22, -43, 79.2], [23, -40.2, 78.9], [23, -26, 79.2],
  [4, 85.2, 66], [4, 85.4, 73], [13, -72.8, 90], [13, -72.8, 97], [17, -72.8, 105], [17, -72.8, 112], [7, -72.4, 121],
];
export function plantCampus(trees) {
  for (const t of trees) if (!t[3] && !t[4]) t[4] = ZONES.find(([, x0, x1, z0, z1]) => t[0] >= x0 && t[0] < x1 && t[1] >= z0 && t[1] < z1)?.[0] ?? 0;
  EXTRA.forEach(([k, x, z], i) => trees.push([x, z, 0.94 + (i % 3) * 0.06, 0, k]));
}
// 樹幹（或灌木叢）的碰撞半徑
export const girth = ([, , s, , k = 0]) => SPECIES[k].form === 'shrub' ? SPECIES[k].w * s * 0.7 : k === 1 ? 0 : 0.2;

// 長出一棵植物。回傳 cores（葉團）、limbs（枝幹）、bits（葉、花、果），座標已是校園座標
export function grow([x, z, s, y = 0, kind = 0], index) {
  const sp = SPECIES[kind], cores = [], limbs = [], bits = [];
  const size = kind ? 0.8 + s * 0.2 : s, h = sp.h * size, w = sp.w * size; // 有名稱的植物大小差異小一點
  let seed = index * 7919 + kind * 131 + 17;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const add = (p, q) => p.map((v, i) => v + q[i]);
  const limb = (a, b, r) => limbs.push({ a: add([x, y, z], a), b: add([x, y, z], b), r, color: sp.bark });
  const core = (p, rx, ry) => cores.push({ p: add([x, y, z], p), r: [rx, ry, rx] });
  const bit = (shape, p, dir, up, k, color) => bits[bits.push({ shape, p: add([x, y, z], p), dir, up, size: k * (shape === 'ball' ? 0.72 : 1) * (0.8 + rnd() * 0.4), color, shade: 0.82 + rnd() * 0.36 }) - 1];
  const [shape, ls, lc, lc2] = sp.leaf ?? [], tint = () => lc2 && rnd() < 0.16 ? lc2 : lc;
  const ls1 = ls * (kind ? 1 : s);

  // 在葉團表面撒葉、花、果
  const scatter = (density) => {
    const local = cores.map(c => ({ p: [c.p[0] - x, c.p[1] - y, c.p[2] - z], r: c.r }));
    const area = local.map(c => c.r[0] * (c.r[0] + c.r[1])), total = area.reduce((a, b) => a + b, 0);
    const spot = low => { // 隨機取一點與它的朝外方向（避開埋在別團葉子裡的點）；low：偏向下方（果實、垂花）
      let p, d;
      for (let tries = 0; tries < 8; tries++) {
        let k = 0, t = rnd() * total; while ((t -= area[k]) > 0 && k < local.length - 1) k++;
        const c = local[k], a = rnd() * 6.283, v = Math.min(1, low ? -0.75 + rnd() * 1.05 : -0.97 + rnd() * 1.97), q = Math.sqrt(1 - v * v), n = [Math.cos(a) * q, v, Math.sin(a) * q];
        p = n.map((m, i) => c.p[i] + m * c.r[i]); d = n.map((m, i) => m / c.r[i]); const L = Math.hypot(...d); d = d.map(m => m / L);
        if (!local.some(o => o !== c && Math.hypot(...p.map((m, i) => (m - o.p[i]) / o.r[i])) < 0.93)) break;
      }
      return [p, d];
    };
    const side = CARD[shape] * ls1, low = Math.min(...local.map(c => c.p[1] - c.r[1])), high = Math.max(...local.map(c => c.p[1] + c.r[1])), mx = local.reduce((t, c) => t + c.p[0], 0) / local.length, mz = local.reduce((t, c) => t + c.p[2], 0) / local.length;
    const n = Math.min(s < 0.3 ? 80 : 320, Math.max(14, Math.round(density * 5.4 * total / (side * side))));
    for (let i = 0; i < n; i++) { // 一張卡片一小枝：貼著葉團表面、深淺不一，稍微翹起
      const [p, d] = spot(false), jit = () => (rnd() - 0.5) * 1.1, a = rnd() * 6.283, deep = rnd() * 0.3;
      const along = Math.abs(d[1]) > 0.9 ? [Math.cos(a), 0, Math.sin(a)] : [-d[2] * Math.cos(a), Math.sin(a) - 0.35, d[0] * Math.cos(a)];
      const o = p.map((v, j) => v - d[j] * deep * w * 0.4 - along[j] * side * 0.4), from = [p[0] - mx, (p[1] - (low + high) / 2) * 0.8 + w * 0.25, p[2] - mz], L = Math.hypot(...from) || 1;
      const b = bit(shape, o, along.map((v, j) => v + d[j] * 0.3), d.map(v => v + jit()), ls1, tint()), out = d.map((v, j) => v * 0.6 + from[j] / L), M = Math.hypot(...out) || 1;
      b.out = out.map(v => v / M); b.shade *= (0.86 + 0.5 * (p[1] - low) / (high - low || 1)) * (1.12 - deep * 1.3); // 樹冠下方與深處較暗
    }
    for (const [part, low] of [[sp.bloom, false], [sp.fruit, true]]) if (part) {
      const [kindOf, k, color, count] = part, hang = kindOf === 'raceme' || kindOf === 'pod';
      for (let i = 0; i < count; i++) { const [p, d] = spot(low || kindOf === 'raceme'), o = p.map((v, j) => v + d[j] * (0.05 + ls1 * 0.12)); bit(kindOf, o, hang ? [d[0] * 0.25, -1, d[2] * 0.25] : [d[2], 0.05, -d[0]], hang ? [d[0], 0.3, d[2]] : d, k, color); }
    }
  };

  if (sp.form === 'round') {
    const top = h - w * 0.75, bole = h * 0.36, lean = (rnd() - 0.5) * 0.25;
    limb([0, -0.05, 0], [lean, bole, -lean], 0.035 * h);
    core([0, top + w * 0.12, 0], w * 0.66, w * 0.6);
    for (let i = 0; i < 6; i++) { const a = i * 1.047 + rnd() * 0.5, d = w * (0.5 + rnd() * 0.1), q = [Math.cos(a) * d, top - w * (0.12 + (i % 2) * 0.24), Math.sin(a) * d]; core(q, w * 0.5, w * 0.42); if (i % 2) limb([lean, bole * 0.95, -lean], q, 0.017 * h); }
    scatter(1.5);
  } else if (sp.form === 'high') { // 高大的主幹，上半才分成幾支往上長，樹冠疏朗
    const fork = [0, h * 0.4, 0]; limb([0, -0.05, 0], fork, 0.026 * h);
    for (let i = 0; i < 3; i++) {
      const a = i * 2.094 + rnd(), c = Math.cos(a), q = Math.sin(a), up = [c * w * 0.28, h * (0.68 + rnd() * 0.08), q * w * 0.28]; limb(fork, up, 0.015 * h);
      for (let j = 0; j < 4; j++) { const b = a - 0.95 + j * 0.63, r = w * (0.55 + rnd() * 0.3), tip = [Math.cos(b) * r, h * (0.62 + j % 2 * 0.17 + rnd() * 0.08), Math.sin(b) * r]; limb([up[0] * 0.7, h * 0.6, up[2] * 0.7], tip, 0.006 * h); core(tip, w * 0.32, w * 0.16); }
      core([c * w * 0.25, h * 0.93, q * w * 0.25], w * 0.4, w * 0.2); limb(up, [c * w * 0.25, h * 0.93, q * w * 0.25], 0.008 * h);
    }
    scatter(2.2);
  } else if (sp.form === 'pollard') {
    const bole = h * 0.44; limb([0, -0.05, 0], [0, h * 0.2, 0], 0.34); limb([0, h * 0.2, 0], [0.05, bole, 0], 0.27);
    for (let i = 0; i < 4; i++) { const a = i * 1.571 + rnd() * 0.7, c = Math.cos(a), q = Math.sin(a), r = w * (0.45 + rnd() * 0.25), top = h * (0.72 + (i % 2) * 0.16 + rnd() * 0.05); limb([0.05, bole - 0.1, 0], [c * r, h * 0.56, q * r], 0.16); limb([c * r, h * 0.56, q * r], [c * r, top, q * r], 0.09); for (const [k, m] of [[0.56, 0.4], [0.7, 0.36], [0.84, 0.3]]) if (h * k < top + 0.4) core([c * r * 1.15, h * k, q * r * 1.15], w * m, h * 0.075); }
    scatter(1.5);
  } else if (sp.form === 'multi' || sp.form === 'vase') {
    for (let i = 0; i < 6; i++) {
      const a = i * 1.047 + rnd() * 0.6, c = Math.cos(a), q = Math.sin(a), r = w * (0.35 + rnd() * 0.3), y1 = h * (0.4 + rnd() * 0.12), mid = [c * r * 0.4, y1, q * r * 0.4], tip = [c * r, h * (0.72 + rnd() * 0.2), q * r];
      if (sp.form === 'vase') { if (!i) limb([0, -0.05, 0], [0, h * 0.27, 0], 0.075); limb([0, h * 0.25, 0], mid, 0.035); } else limb([c * 0.05, -0.05, q * 0.05], mid, kind === 42 ? 0.055 : 0.032); limb(mid, tip, 0.02); core(tip, w * 0.3, w * 0.17);
      const b = a + 0.8, far = [Math.cos(b) * w * 0.8, h * (0.55 + rnd() * 0.2), Math.sin(b) * w * 0.8]; limb(mid, far, 0.014); core(far, w * 0.24, w * 0.13);
    }
    scatter(1.5);
  } else if (sp.form === 'umbrella') {
    const bole = h * 0.42; limb([0, -0.05, 0], [0.1, bole, 0], 0.04 * h);
    core([0, h - w * 0.2, 0], w * 0.5, w * 0.2);
    for (let i = 0; i < 7; i++) { const a = i * 0.898 + 0.3, q = [Math.cos(a) * w * 0.62, h - w * (0.28 + (i % 2) * 0.07), Math.sin(a) * w * 0.62]; core(q, w * 0.38, w * 0.15); limb([0.1, bole * 0.94, 0], q, 0.018 * h); }
    scatter(3.2);
  } else if (sp.form === 'tier') { // 枝條一層一層水平展開
    limb([0, -0.05, 0], [0, h - 0.2, 0], 0.022 * h);
    for (let L = 0; L < 5; L++) { const r = w * (1 - L * 0.17), yy = h * (0.38 + L * 0.145), n = 5; for (let i = 0; i < n; i++) { const a = i * 1.2566 + L * 0.6, q = [Math.cos(a) * r * 0.6, yy + r * 0.12, Math.sin(a) * r * 0.6]; core(q, r * 0.38, 0.2 * size); limb([0, yy - 0.05, 0], q, 0.008 * h); } }
    scatter(2.8);
  } else if (sp.form === 'cloud') { // 造型松：彎曲主幹，一團一團扁平的葉片
    const spine = [[0, -0.05, 0], [0.06, h * 0.22, 0], [-0.12, h * 0.48, 0.05], [0.1, h * 0.72, 0], [0, h * 0.94, 0]];
    for (let i = 0; i < 4; i++) limb(spine[i], spine[i + 1], 0.05 - i * 0.009);
    for (const [a, d, y0, r] of [[0.2, 0.75, 0.42, 0.42], [2.4, 0.7, 0.47, 0.4], [4.4, 0.62, 0.52, 0.36], [1.3, 0.5, 0.66, 0.34], [3.5, 0.52, 0.7, 0.32], [5.4, 0.36, 0.78, 0.28], [0, 0, 0.95, 0.32]]) {
      const q = [Math.cos(a) * d * w, h * y0, Math.sin(a) * d * w]; core(q, r * w, 0.13 * size); if (d) limb([0, h * (y0 - 0.12), 0], q, 0.024);
    }
    scatter(6);
  } else if (sp.form === 'column') {
    limb([0, -0.05, 0], [0, h * 0.4, 0], 0.028 * h);
    for (let i = 0; i < 5; i++) core([(rnd() - 0.5) * 0.15, h * (0.26 + i * 0.155), (rnd() - 0.5) * 0.15], w * (1 - i * 0.17), h * 0.14);
    scatter(3.2);
  } else if (sp.form === 'shrub') {
    core([0, h * 0.5, 0], w * 0.7, h * 0.48); for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.4; core([Math.cos(a) * w * 0.5, h * 0.4, Math.sin(a) * w * 0.5], w * 0.5, h * 0.4); }
    scatter(1.5);
  } else if (sp.form === 'cone') {
    limb([0, -0.05, 0], [0, h, 0], 0.02 * h);
    for (let L = 0; L < 13; L++) {
      const r = w * (1 - L / 14), yy = h * (0.18 + L * 0.062);
      for (let i = 0; i < 6; i++) { const a = i * 1.047 + L * 0.5, c = Math.cos(a), q = Math.sin(a), tip = [c * r, yy + r * 0.12, q * r]; limb([0, yy, 0], tip, 0.03);
        for (let k = r > 1 ? 0.3 : 0.05; k < r; k += 0.5) for (const side of [-1, 1]) bit('frond', [c * k, yy + k * 0.12, q * k], [c - side * q * 0.8, 0.12, q + side * c * 0.8], [0, 1, 0], ls * Math.max(0.4, 1 - k / r * 0.5), lc); }
    }
    for (let i = 0; i < sp.bloom[3]; i++) { const a = i * 2.4, r = w * (0.4 + rnd() * 0.4); bit('pod', [Math.cos(a) * r, h * (0.25 + rnd() * 0.2), Math.sin(a) * r], [0, -1, 0.1], [1, 0, 0], sp.bloom[1], sp.bloom[2]); }
  } else if (sp.form === 'fan') {
    limb([0, -0.05, 0], [0, h - 0.4, 0], 0.028 * h);
    for (let i = 0; i < 26; i++) { const a = i * 2.4, e = 1.15 - i * 0.075, c = Math.cos(a) * Math.cos(e), q = Math.sin(a) * Math.cos(e), t = Math.sin(e), r = w * 0.62, p = [c * r, h - 0.3 + t * r, q * r]; limb([0, h - 0.4, 0], p, 0.022); bit('fan', p, [c, t - 0.25, q], [-t * Math.cos(a), Math.cos(e) + 0.2, -t * Math.sin(a)], ls, i > 22 ? 0xa89262 : lc); }
    for (const [part, r] of [[sp.bloom, 0.5], [sp.fruit, 0.6]]) for (let i = 0; i < part[3]; i++) { const a = i * 2.4 + r; bit(part[0], [Math.cos(a) * r * (0.7 + rnd() * 0.5), h - 0.75 - rnd() * 0.5, Math.sin(a) * r * (0.7 + rnd() * 0.5)], [Math.cos(a) * 0.5, -1, Math.sin(a) * 0.5], [0, 0, 1], part[1], part[2]); }
  } else if (sp.form === 'candelabra') { // 粗短的枝條一再分叉，葉子長在枝端
    const tips = [], fork = (p, d, L, r, n) => {
      const q = p.map((v, i) => v + d[i] * L); limb(p, q, r);
      if (!n) return tips.push([q, d]);
      const a0 = rnd() * 6.283; for (let i = 0; i < 3; i++) { const a = a0 + i * 2.094, v = [d[0] * 0.5 + Math.cos(a) * 0.75, 0.75, d[2] * 0.5 + Math.sin(a) * 0.75], m = Math.hypot(...v); fork(q, v.map(k => k / m), L * 0.72, r * 0.68, n - 1); }
    };
    fork([0, -0.05, 0], [0, 1, 0], h * 0.34, 0.11, 3);
    for (const [q, d] of tips) { bit('whorl', q, [d[1], 0, 0.2], d, ls, lc); if (rnd() < 0.75) for (let i = 0; i < 3; i++) { const a = i * 2.1; bit('flower', [q[0] + Math.cos(a) * 0.1, q[1] + 0.14, q[2] + Math.sin(a) * 0.1], [1, 0, 0], [Math.cos(a) * 0.5, 1, Math.sin(a) * 0.5], sp.bloom[1], sp.bloom[2]); } }
  } else if (sp.form === 'date') { // 樹幹在 world.js；羽葉由直立到下垂繞一圈，葉柄間一串串橘色的果實
    for (let i = 0; i < 72; i++) { const a = i * 2.4, e = 1.4 - (i / 72) ** 0.85 * 2.15, c = Math.cos(a), q = Math.sin(a), ce = Math.cos(e), se = Math.sin(e); bit('plume', [c * 0.2, h + 0.1 - i * 0.008, q * 0.2], [c * ce, se, q * ce], [-c * se, ce, -q * se], 3.3, i > 66 ? 0xa08a48 : [0x5f7f48, 0x4d6e3c, 0x6b8a50][i % 3]); }
    for (let i = 0; i < sp.fruit[3]; i++) { const a = i * 0.698; bit('raceme', [Math.cos(a) * 0.6, h - 0.1, Math.sin(a) * 0.6], [Math.cos(a) * 0.45, -1, Math.sin(a) * 0.45], [0, 0, 1], sp.fruit[1], sp.fruit[2]); }
  }
  return { cores, limbs, bits, coreColor: lc, fill: s >= 0.3 && /round|shrub/.test(sp.form) ? 0.72 : s < 0.3 ? 0.35 : sp.form === 'multi' || sp.form === 'vase' ? 0.12 : sp.form === 'high' ? 0.3 : 0.5 }; // fill：葉團深處的實心部分佔多少
}

// 葉、花、果的形狀：三角形頂點清單。長 1 公尺，沿 +x 生長、正面朝 +y
const oval = (a, w, x0 = 0, lift = 0) => { const c = Math.cos(a), s = Math.sin(a), at = (x, z, y) => [x * c - z * s, y, x * s + z * c]; const p = at(x0, 0, 0), q = at(1, 0, lift), l = at((x0 + 1) * 0.55, w, lift * 0.4 + 0.06), r = at((x0 + 1) * 0.55, -w, lift * 0.4 + 0.06); return [p, q, l, p, r, q]; };
const ring = (n, f, from = 0, sweep = Math.PI * 2) => Array.from({ length: n }, (_, i) => f(from + sweep * i / n, i)).flat();
const gem = (l, w) => { const e = [[0.35 * l, w, 0], [0.35 * l, 0, w], [0.35 * l, -w, 0], [0.35 * l, 0, -w]]; return e.flatMap((p, i) => { const q = e[(i + 1) % 4]; return [[0, 0, 0], q, p, [l, 0, 0], p, q]; }); };
export const SHAPES = {
  whorl: ring(7, a => oval(a, 0.17, 0, 0.15)),
  frond: [[0, 0.03, 0], [1, 0.05, 0], [0.4, 0, 0.11], [0, 0.03, 0], [0.4, 0, -0.11], [1, 0.05, 0], [0, 0, 0], [0.4, 0.1, 0], [1, 0, 0]],
  fan: ring(17, a => { const r = 1 - 0.12 * Math.abs(a) ** 2 / 4, d = 0.085; return [[0, 0, 0], [Math.cos(a - d) * 0.62 * r, 0.03, Math.sin(a - d) * 0.62 * r], [Math.cos(a) * r, -0.06, Math.sin(a) * r], [0, 0, 0], [Math.cos(a) * r, -0.06, Math.sin(a) * r], [Math.cos(a + d) * 0.62 * r, 0.03, Math.sin(a + d) * 0.62 * r]]; }, -1.75, 3.7),
  flower: ring(5, a => oval(a, 0.3, 0, 0.25).map(p => p.map(v => v * 0.6))),
  burst: ring(14, (a, i) => { const e = 0.25 + (i % 3) * 0.4, c = Math.cos(a), s = Math.sin(a); return [[-s * 0.05, 0, c * 0.05], [s * 0.05, 0, -c * 0.05], [c * Math.cos(e) * 0.7, Math.sin(e) * 0.7, s * Math.cos(e) * 0.7]]; }),
  plume: (() => { // 海棗的羽狀葉：中軸往下彎，兩排細長小葉斜向上翹
    const out = [], at = t => [t, 0.1 * t - 0.42 * t * t, 0], n = 24;
    for (let i = 0; i < 5; i++) { const a = at(i / 5), b = at((i + 1) / 5); out.push([a[0], a[1], 0.008], [b[0], b[1], 0], [a[0], a[1], -0.008]); }
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const t = 0.08 + 0.9 * i / n, a = at(t), b = at(t + 0.034), L = 0.19 * Math.sin(Math.PI * Math.min(0.93, 0.22 + t * 0.72)) + 0.02; out.push(a, b, [a[0] + L * 0.62, a[1] - 0.84 * t * L * 0.62 + L * 0.3, s * L * 0.72]); }
    return out;
  })(),
  froth: ring(4, (b, k) => { const x = Math.cos(b) * 0.45, z = Math.sin(b) * 0.45, y = (k % 2) * 0.25; return ring(4, a => { const c = Math.cos(a + k), s = Math.sin(a + k); return [[x - s * 0.07, y, z + c * 0.07], [x + s * 0.07, y, z - c * 0.07], [x + c * 0.42, y + 0.14, z + s * 0.42]]; }); }), // 流蘇：一小簇一小簇的細白花
  ball: (() => { const v = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], out = []; const mid = (a, b) => { const m = a.map((k, i) => k + b[i]), L = Math.hypot(...m); return m.map(k => k / L); };
    for (const x of [0, 1]) for (const y of [2, 3]) for (const z of [4, 5]) { const [a, b, c] = (x + y + z) % 2 ? [v[x], v[y], v[z]] : [v[x], v[z], v[y]], ab = mid(a, b), bc = mid(b, c), ca = mid(c, a); out.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca); } return out; })(),
  pod: gem(1, 0.07),
  raceme: [...gem(1, 0.16), ...gem(0.6, 0.24)],
};

// 觀賞某種植物的位置：離植物幾公尺、面向它，而且站的地方和中間都沒有障礙、也少有別的樹擋住
export function plantView(trees, kind, physics) {
  const sp = SPECIES[kind], far = Math.min(9, Math.max(2.6, sp.h * 1.15));
  let best = null;
  for (const [x, z, , y = 0, k] of trees) if (k === kind && y < 1) for (const d of [far, far * 0.8, far * 0.6]) for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8, sin = Math.sin(a), cos = Math.cos(a), px = x + sin * d, pz = z + cos * d, reach = d - (kind === 1 ? 5 : y ? 2.4 : 1);
    let clear = 0; while (clear < reach && !physics.hits(px - sin * clear, 0.05, pz - cos * clear).length) clear += 0.5;
    if (clear < reach || !clear) continue;
    const cover = trees.filter(([tx, tz, , ty, tk = 0]) => {
      if (ty || (tx === x && tz === z)) return false;
      const along = Math.max(0, Math.min(d * 0.8, (px - tx) * sin + (pz - tz) * cos)); // 沿視線走到最靠近這棵樹的地方
      return Math.hypot(px - sin * along - tx, pz - cos * along - tz) < SPECIES[tk].w + 0.3;
    }).length;
    const score = d - cover * 3 + cos * 0.5 - (pz < -33.5 && z > -33 ? 9 : 0);
    if (!best || score > best.score) best = { x: px, z: pz, yaw: a, pitch: Math.atan2(y + sp.h * 0.5 - 1.5, d), score };
  }
  return best;
}
