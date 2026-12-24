// 校園資料：純資料、不依賴 three.js，所以能在 Node 裡測試。
// 座標單位是公尺。x 沿前棟大樓往東、z 往南、y 往上；原點在前棟中央。
// 尺寸量自 docs/campus-layout-check.png（20 公尺 = 75 像素，校園軸線轉正 9.5 度）。

export const FLOOR0 = 0.3;  // 一樓地板高
export const FLOOR_H = 3.6; // 樓層高
const SLAB = 0.3;
const CORRIDOR = 3;
const RAIL = 1.1;

export const COLORS = {
  wall: 0xe9e1cf, slab: 0xcfcabd, brick: 0xa5553f, rail: 0xf3eee2, glass: 0x9fc6d8,
  step: 0xb4705c, solar: 0x27344d, roof: 0xe4e8e8, steel: 0x8d979c, green: 0x3f8f73,
  court: 0x2f8375, key: 0xc65345, sand: 0xeab676, purple: 0x5b5aa6, plaza: 0xb07f6c,
  paving: 0xc2b6a2, asphalt: 0x6d7073, line: 0xf7f7f2, lawn: 0x9aa35c, garden: 0x5f8f4b,
  track: 0xb5503f, dark: 0x3a4148, trunk: 0x6b5140,
};

export function buildWorld() {
  const boxes = [], signs = [], trees = [], prisms = [], tracks = [];
  const box = (color, x0, x1, y0, y1, z0, z1, solid = true) => {
    if (x1 - x0 > 1e-3 && y1 - y0 > 1e-3 && z1 - z0 > 1e-3) boxes.push({ color, x0, x1, y0, y1, z0, z1, solid });
  };
  const paint = (color, x0, x1, z0, z1, layer = 1) => box(color, x0, x1, -0.1, 0.02 * layer, z0, z1, false);
  const blocker = (x0, x1, z0, z1, h = 30) => boxes.push({ color: null, x0, x1, y0: 0, y1: h, z0, z1, solid: true });

  // 一排教室。a = 沿走廊方向，d = 從走廊外緣往室內的深度。
  // side：走廊朝哪一側（n/s 沿 x 排列，w/e 沿 z 排列）。
  function wing({ side, a0, a1, edge, depth, floors, bays, gaps = [], endRails = [true, true] }) {
    const B = (c, p0, p1, y0, y1, d0, d1, solid) => {
      const inward = side === 'n' || side === 'w';
      const q0 = inward ? edge + d0 : edge - d1, q1 = inward ? edge + d1 : edge - d0;
      side === 'n' || side === 's' ? box(c, p0, p1, y0, y1, q0, q1, solid) : box(c, q0, q1, y0, y1, p0, p1, solid);
    };
    const inGap = (level, p) => gaps.some(g => g.levels.includes(level) && p > g.a0 - 0.3 && p < g.a1 + 0.3);
    const W = CORRIDOR + 0.2;
    // 樓梯：B 道靠走廊、A 道在內側，兩道都往 +a 上樓；1→2 樓走 A，2→3 樓走 B。
    const LANES = [[W + 2.15, W + 4.3], [W, W + 2]];
    const run = b => [b.a0 + 1.3, b.a1 - 1.3];
    const stairs = bays.filter(b => b.type === 'stair');

    for (let L = 0; L <= floors; L++) {
      const top = FLOOR0 + L * FLOOR_H, y0 = L ? top - SLAB : 0;
      const holed = L > 0 && L < floors ? stairs : [];
      const lane = LANES[(L - 1) % 2];
      let p = a0;
      for (const b of holed) {
        const [s0, s1] = run(b);
        B('slab', p, s0, y0, top, 0, depth);
        B('slab', s0, s1, y0, top, 0, lane?.[0]);
        B('slab', s0, s1, y0, top, lane?.[1], depth);
        p = s1;
      }
      B('slab', p, a1, y0, top, 0, depth);
    }

    const windowWall = (p0, p1, y, d) => {
      B('wall', p0, p1, y, y + 0.9, d, d + 0.2);
      B('glass', p0, p1, y + 0.9, y + 2.4, d + 0.07, d + 0.13);
      B('wall', p0, p1, y + 2.4, y + FLOOR_H - SLAB, d, d + 0.2);
    };

    for (let L = 0; L < floors; L++) {
      const y = FLOOR0 + L * FLOOR_H, yt = y + FLOOR_H - SLAB;
      const edges = [a0, ...bays.map(b => b.a1)];
      for (const e of edges) {
        const c0 = Math.min(Math.max(e - 0.2, a0), a1 - 0.4);
        if (!inGap(L, e)) B('brick', c0, c0 + 0.4, y, yt, 0, 0.4);
        const w0 = Math.min(Math.max(e - 0.1, a0), a1 - 0.2);
        B('wall', w0, w0 + 0.2, y, yt, CORRIDOR, depth);
      }
      if (L > 0) {
        let p = a0;
        for (const g of gaps.filter(g => g.levels.includes(L)).sort((m, n) => m.a0 - n.a0)) {
          B('rail', p, g.a0, y, y + RAIL, 0, 0.15);
          p = g.a1;
        }
        B('rail', p, a1, y, y + RAIL, 0, 0.15);
        if (endRails[0]) B('rail', a0, a0 + 0.15, y, y + RAIL, 0, CORRIDOR);
        if (endRails[1]) B('rail', a1 - 0.15, a1, y, y + RAIL, 0, CORRIDOR);
      }
      for (const b of bays) {
        if (b.type === 'hall' && L === 0) continue; // 穿堂：前後打通
        windowWall(b.a0, b.a1, y, depth - 0.2);
        if (b.type === 'stair') {
          const [s0, s1] = run(b), mid = LANES[1][1], back = LANES[0][1];
          B('wall', b.a0, b.a1, y, yt, back, back + 0.15);
          B('wall', s0, s1, y, L < floors - 1 ? yt : y + RAIL, mid, mid + 0.15);
          if (L > 0) {
            const [d0, d1] = LANES[(L - 1) % 2];
            B('rail', s0, s0 + 0.1, y, y + RAIL, d0, d1);
            if (d0 === LANES[1][0]) B('rail', s0, s1, y, y + RAIL, d0 - 0.1, d0);
          }
          if (L < floors - 1) {
            const [d0, d1] = LANES[L % 2], n = 11, t = (s1 - s0) / n;
            for (let i = 0; i < n; i++) {
              const h = (i + 1) * FLOOR_H / (n + 1);
              B('step', s0 + i * t, s0 + (i + 1) * t, y + Math.max(0, h - 0.45), y + h, d0, d1);
            }
          }
        } else {
          const door = b.a0 + 1;
          B('wall', b.a0, door, y, yt, CORRIDOR, W);
          B('wall', door, door + 1.4, y + 2.3, yt, CORRIDOR, W);
          windowWall(door + 1.4, b.a1, y, CORRIDOR);
          B('green', b.a1 - 0.2, b.a1 - 0.12, y + 0.9, y + 2.2, W + 2, Math.min(depth - 2, W + 6), false); // 黑板
        }
      }
    }
  }
  const rooms = (a0, a1, n) => Array.from({ length: n }, (_, i) => ({
    type: 'room', a0: a0 + (a1 - a0) * i / n, a1: a0 + (a1 - a0) * (i + 1) / n,
  }));

  // 1 前棟（三層）
  wing({
    side: 's', a0: -63, a1: 62, edge: 6.5, depth: 13, floors: 3,
    bays: [{ type: 'stair', a0: -63, a1: -54.6 }, ...rooms(-54.6, -6, 5), { type: 'hall', a0: -6, a1: 6 },
      ...rooms(6, 53.6, 5), { type: 'stair', a0: 53.6, a1: 62 }],
    gaps: [{ levels: [0, 1, 2], a0: -15.5, a1: -12.5 }, { levels: [0, 1, 2], a0: 13.3, a1: 16.3 }],
  });
  // 2 中棟（三層）：東西兩側走廊，三個樓層都接前棟；西側一、二樓接後棟
  wing({
    side: 'w', a0: 6.5, a1: 40, edge: -15.5, depth: 15.9, floors: 3, bays: rooms(6.5, 40, 3),
    gaps: [{ levels: [0, 1], a0: 22, a1: 25 }], endRails: [false, true],
  });
  wing({ side: 'e', a0: 6.5, a1: 40, edge: 16.3, depth: 15.9, floors: 3, bays: rooms(6.5, 40, 3), endRails: [false, true] });
  // 3 後棟（兩層）
  wing({
    side: 'n', a0: -62.5, a1: -18.4, edge: 22, depth: 14, floors: 2,
    bays: [{ type: 'stair', a0: -62.5, a1: -54.1 }, ...rooms(-54.1, -18.4, 4)], endRails: [true, false],
  });
  // 中棟—後棟連接走廊（只有一、二樓）
  for (let L = 0; L <= 2; L++) {
    const top = FLOOR0 + L * FLOOR_H;
    box('slab', -18.4, -15.5, L ? top - SLAB : 0, top, 22, 25);
  }
  for (const z of [22, 24.85]) box('rail', -18.4, -15.5, FLOOR0 + FLOOR_H, FLOOR0 + FLOOR_H + RAIL, z, z + 0.15);

  // 屋頂：太陽能板與樓梯間
  const r3 = FLOOR0 + 3 * FLOOR_H, r2 = FLOOR0 + 2 * FLOOR_H;
  for (const [x0, x1, y, z0, z1] of [[-49, -17, r3, -5.5, 5.5], [-15, 16, r3, -5.5, 5], [18, 47, r3, -5.5, 5.5],
    [-14, 15, r3, 15, 28], [-49, -22, r2, 23, 35]]) box('solar', x0, x1, y + 0.3, y + 0.5, z0, z1, false);
  for (const [x0, x1, y, z0, z1] of [[-58, -52, r3, -5, 3], [51, 57, r3, -5, 3], [-60, -54, r2, 24, 34],
    [-13, -7, r3, 8, 13], [5, 11, r3, 8, 13]]) box('wall', x0, x1, y, y + 2.6, z0, z1);

  // 地面
  paint('asphalt', -80, 200, -48, -36); paint('asphalt', 93, 105, -48, 200); paint('asphalt', -80, 105, 139, 151);
  paint('plaza', -16, 13.5, -33, -6.5);
  paint('asphalt', -76, -16, -31, -24); paint('asphalt', 62, 82, -12, 52); paint('asphalt', 13.5, 74, -14, -9);
  paint('paving', -62, -15.5, 6.5, 22); paint('plaza', 16.3, 62, 6.5, 17); paint('paving', 16.3, 62, 17, 46);
  paint('paving', -66, 24, 40, 49.5);
  paint('garden', -26, 24, 49.5, 80); paint('lawn', 31, 74, 52, 82.5); paint('lawn', -70, 22, 81, 128);

  // 4 大屋頂球場（用途待確認）：四周開放
  paint('court', 24.5, 60, 20, 39.5, 2);
  box('roof', 23.5, 61, 7, 7.4, 19, 40.5);
  for (let i = 0; i <= 5; i++) for (const z of [19.4, 39.7]) box('steel', 23.9 + i * 7.26, 24.3 + i * 7.26, 0, 7, z, z + 0.4);

  // 5 AI 中心：三角形，暫不開放室內
  const tri = [[61.8, -30.3], [86.4, -28.7], [80, -12.7]];
  prisms.push({ points: tri, h: 4.5, color: 'wall', roof: 'roof' });
  for (let z = -30; z < -12.8; z += 0.5) { // 用 0.5 公尺的細條近似三角形碰撞
    const xs = [];
    for (let i = 0; i < 3; i++) {
      const [ax, az] = tri[i], [bx, bz] = tri[(i + 1) % 3], t = (z + 0.25 - az) / (bz - az);
      if (t >= 0 && t <= 1) xs.push(ax + (bx - ax) * t);
    }
    if (xs.length > 1) boxes.push({ color: null, solid: true, x0: Math.min(...xs), x1: Math.max(...xs), y0: 0, y1: 4.5, z0: z, z1: z + 0.5 });
  }

  // 6 中央廚房：不開放，整區圍起來
  box('wall', 42.4, 68, 0, 5, 86, 119); box('solar', 55, 66, 5, 5.2, 88, 101, false);
  paint('asphalt', 40, 89, 83.6, 134);
  box('steel', 40, 89, 0, 1.8, 83.2, 83.4); box('steel', 40, 40.2, 0, 1.8, 83.4, 134);
  blocker(40, 89, 83.2, 83.4); blocker(40, 40.2, 83.4, 134);

  // 籃球架：dir 是籃框朝向（+1 朝南）
  const hoop = (x, z, dir) => {
    box('steel', x - 0.1, x + 0.1, 0, 3.2, z - 0.1, z + 0.1);
    box('line', x - 0.9, x + 0.9, 2.8, 3.9, z + dir * 0.5 - 0.05, z + dir * 0.5 + 0.05);
    box('key', x - 0.23, x + 0.23, 3.02, 3.07, z + dir * 0.8 - 0.23, z + dir * 0.8 + 0.23, false);
  };
  // 7 籃球場：兩面並排
  paint('court', -62, -31.5, 50, 77, 2);
  for (const x of [-54.4, -39.1]) {
    for (const [z0, z1] of [[50.5, 56], [71, 76.5]]) paint('key', x - 2.4, x + 2.4, z0, z1, 3);
    paint('line', x - 7, x + 7, 63.45, 63.55, 4);
    hoop(x, 50.4, 1); hoop(x, 76.6, -1);
  }
  paint('line', -46.8, -46.7, 50, 77, 4);

  // 8 操場與中央彩色球場
  tracks.push({ cx: -24, cz: 104, half: 21.6, outer: 22.4, inner: 16.5 });
  paint('track', -24, 36, 81.6, 87.5);
  paint('court', -45.5, 1.4, 89, 119.5, 4);
  for (const x of [-34, -10]) {
    paint('purple', x - 7, x + 7, 91, 104, 5); paint('sand', x - 7, x + 7, 104, 117.5, 5);
    paint('sand', x - 3.5, x + 3.5, 94, 104, 6); paint('purple', x - 3.5, x + 3.5, 104, 114.5, 6);
    hoop(x, 91, 1); hoop(x, 117.5, -1);
  }

  // 司令台：面向操場，綠色內頂、黑底校名
  box('slab', -19, -6, 0, 1, 73, 80);
  box('wall', -19, -6, 1, 5, 73, 73.3);
  for (const x of [-19, -7]) box('wall', x, x + 1, 1, 5, 73.3, 79.6);
  box('green', -18, -7, 4.6, 5, 73.3, 80, false); box('wall', -19.4, -5.6, 5, 6.4, 72.8, 80.2);
  for (let i = 0; i < 3; i++) box('step', -14.5, -10.5, 0, 0.9 - i * 0.3, 80 + i * 0.4, 80.4 + i * 0.4);
  signs.push({ text: 'He-ren Elementary School', x: -12.5, y: 5.7, z: 80.25, ry: 0, w: 11, h: 1.1, bg: '#23272b', fg: '#ffffff' });

  // 11 庭園小屋（用途待確認）與遊戲區
  box('wall', -26, -4.5, 0, 3, 50.3, 56); box('dark', -26.4, -4.1, 3, 3.2, 49.9, 56.4);
  paint('dark', 24.5, 31, 49, 56, 3);
  // 中庭圓形花台
  box('brick', -40, -37, 0, 0.6, 13, 16); trees.push([-38.5, 14.5, 0.7], [-25.2, 15, 1.2]);

  // 圍牆：紅磚加白欄杆。另加隱形牆，玩家不會走出校園
  const fence = (x0, x1, z0, z1) => {
    box('brick', x0, x1, 0, 0.9, z0, z1); box('rail', x0, x1, 0.9, 1.6, z0, z1); blocker(x0, x1, z0, z1);
  };
  fence(-76, -9, -33.3, -33); fence(4, 89, -33.3, -33); fence(-76.3, -76, -33.3, 134);
  fence(-76, 56, 134, 134.3); fence(89, 89.3, -33.3, 94);
  for (let i = 0; i < 11; i++) { // 東南角順著愛華路內縮
    fence(86 - i * 3, 89 - i * 3, 94 + i * 3.64, 94.3 + i * 3.64);
    fence(86 - i * 3, 86.3 - i * 3, 94 + i * 3.64, 97.64 + i * 3.64);
  }
  // 校門
  box('steel', -9, 4, 0, 1.4, -33.2, -33.05); blocker(-9, 4, -33.3, -33);
  box('brick', 4, 13, 0, 2.6, -33.6, -32.9);
  signs.push({ text: '和仁國民小學', x: 8.5, y: 1.6, z: -33.65, ry: Math.PI, w: 7.5, h: 1.3, bg: '#a5553f', fg: '#fff6e0' },
    { text: '和仁國民小學', x: 8.5, y: 1.6, z: -32.85, ry: 0, w: 7.5, h: 1.3, bg: '#a5553f', fg: '#fff6e0' },
    { text: '和仁國小', x: 0, y: 4.1, z: -6.56, ry: Math.PI, w: 7, h: 1.2, bg: '#e9e1cf', fg: '#2d6b57' },
    { text: 'AI 中心', x: 70.6, y: 3, z: -21.2, ry: Math.atan2(-17.6, 18.2), w: 5, h: 1.3, bg: '#23405c', fg: '#ffffff' },
    { text: '中央廚房｜非開放區域', x: 52, y: 1.1, z: 83.15, ry: Math.PI, w: 6, h: 0.9, bg: '#c65345', fg: '#ffffff' });

  // 樹：固定亂數，每次載入位置都一樣
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const grove = (x0, x1, z0, z1, gap) => {
    for (let x = x0; x <= x1; x += gap) for (let z = z0; z <= z1; z += gap) {
      trees.push([x + (rnd() - 0.5) * gap * 0.4, z + (rnd() - 0.5) * gap * 0.4, 0.85 + rnd() * 0.5]);
    }
  };
  grove(-60, -20, -20, -12, 7); grove(18, 56, -28, -18, 7); grove(-72, -68, -20, 74, 6.5);
  grove(-56, -20, 42, 42, 6); grove(-10, 14, 44, 44, 6); grove(30, 60, 47, 47, 5); grove(-20, 20, 60, 67, 7);
  grove(85, 85, -5, 80, 7); grove(-70, 20, 130, 130, 6.5); grove(26, 36, 92, 128, 7);
  for (const [x, z, s] of trees) box('trunk', x - 0.2, x + 0.2, 0, 2.6 * s, z - 0.2, z + 0.2);

  return { boxes, signs, trees, prisms, tracks };
}

// 地點：area 是平面範圍 [x0, x1, z0, z1]；spawn 是傳送點 [x, z, 朝向]，朝向 0 = 往北看。
export const PLACES = [
  { name: '校門廣場', area: [-16, 13.5, -33, -6.5], spawn: [-2, -30, Math.PI] },
  { name: '前棟大樓', area: [-63, 62, -6.5, 6.5], floors: true, spawn: [0, 5, 0] },
  { name: '中棟大樓', area: [-15.5, 16.3, 6.5, 40], floors: true, spawn: [-14, 12, Math.PI] },
  { name: '後棟大樓', area: [-62.5, -15.5, 22, 36], floors: true, spawn: [-30, 23.5, Math.PI / 2] },
  { name: '中庭', area: [-62.5, -15.5, 6.5, 22], spawn: [-45, 14, -Math.PI / 2] },
  { name: '大屋頂球場', area: [23.5, 61, 19, 40.5], spawn: [42, 38, 0] },
  { name: 'AI 中心', area: [57, 89, -33, -11], spawn: [66, -14, -0.6] },
  { name: '籃球場', area: [-62, -31.5, 50, 77], spawn: [-46.7, 75, 0] },
  { name: '庭園', area: [-26, 24, 49.5, 72], spawn: [10, 56, Math.PI] },
  { name: '司令台', area: [-19.5, -5.5, 72, 81.5], spawn: [-12.5, 92, 0] },
  { name: '草地', area: [31, 74, 52, 82.5], spawn: [52, 78, 0] },
  { name: '操場', area: [-69, 36, 81.5, 127], spawn: [-22, 118, 0] },
  { name: '中央廚房（非開放區域）', area: [40, 89, 83.2, 134] },
];

export function placeAt(x, y, z) {
  const p = PLACES.find(({ area: [x0, x1, z0, z1] }) => x >= x0 && x <= x1 && z >= z0 && z <= z1);
  if (!p) return '和仁國小校園';
  return p.floors ? `${p.name} ${Math.max(1, Math.floor((y - FLOOR0 + 0.4) / FLOOR_H) + 1)} 樓` : p.name;
}
