// 校園資料：純資料、不依賴 three.js，所以能在 Node 裡測試。
// 座標單位是公尺。x 沿前棟大樓往東、z 往南、y 往上；原點在前棟中央。
// 尺寸量自 docs/campus-layout-check.png（20 公尺 = 75 像素，校園軸線轉正 9.5 度）。

export const FLOOR0 = 0.9;  // 一樓地板高（正門有一段紅磚階梯）
export const FLOOR_H = 3.6; // 樓層高
const SLAB = 0.3;
const CORRIDOR = 3;
const RAIL = 1.1;

export const COLORS = {
  wall: 0xe9e1cf, slab: 0xcfcabd, brick: 0xa5553f, rail: 0xf3eee2, glass: 0x9fc6d8,
  step: 0xb4705c, solar: 0x27344d, roof: 0xe4e8e8, steel: 0x8d979c, green: 0x3f8f73,
  court: 0x2f8375, key: 0xc65345, sand: 0xeab676, purple: 0x5b5aa6, plaza: 0xb07f6c,
  paving: 0xc2b6a2, asphalt: 0x6d7073, line: 0xf7f7f2, lawn: 0x9aa35c, garden: 0x5f8f4b,
  track: 0xb5503f, house1: 0xd8d2c6, house2: 0xb9b4ac, house3: 0xc9b8a0, house4: 0x9fae9f, window: 0x66757d, dark: 0x3a4148, trunk: 0x6b5140,
  tile: 0xf1f1ec, white: 0xf4f4ef, pink: 0xd0a696, concrete: 0xb9b6ad, block: 0x9ba0a4, shutter: 0xb4b8ba,
  blueRoof: 0x7fb6da, teal: 0x4c8aa0, beam: 0xd9d0b4, gold: 0xc79a3a, orange: 0xe2902f, hedge: 0xa3b03c,
  glass2: 0x5f8f93, floor: 0x4a8f62, palm: 0x4f7a3a, cone: 0x9be52f, red: 0xd2402f, yellow: 0xf0c230, mural: 0x7cc3e6, wood: 0xc79c63, classFloor: 0xd8cdb8, board: 0x2f5b49, screen: 0x1d2733,
};

export function buildWorld() {
  const boxes = [], signs = [], trees = [], tracks = [];
  const beams = []; // 斜放的方塊：at 中心、size 尺寸、rot 旋轉
  const rods = [];  // 圓柱：a→b 兩端點，ra/rb 兩端半徑
  const polys = []; // 平面多邊形往上長：points [x, z]，y0/y1 可以是每個頂點各自的高度
  const arcs = [];  // 弧形欄杆或弧牆：圓心 x,z、半徑 r、角度 from→to（0 = 朝南）
  const rooms = []; // 有名稱的空間，給門牌、地點名稱與「前往教室」使用
  const arches = [];// 拱門牆
  const rod = (color, a, b, ra, rb = ra) => rods.push({ color, a, b, ra, rb });
  const beam = (color, at, size, rot = [0, 0, 0]) => beams.push({ color, at, size, rot });
  const box = (color, x0, x1, y0, y1, z0, z1, solid = true) => {
    if (x1 - x0 > 1e-3 && y1 - y0 > 1e-3 && z1 - z0 > 1e-3) boxes.push({ color, x0, x1, y0, y1, z0, z1, solid });
  };
  const paint = (color, x0, x1, z0, z1, layer = 1) => box(color, x0, x1, -0.1, 0.02 * layer, z0, z1, false);
  // 凸多邊形的碰撞：切成 0.5 公尺的細條
  const solidPoly = (pts, h) => {
    const zs = pts.map(q => q[1]);
    for (let z = Math.min(...zs); z < Math.max(...zs); z += 0.5) {
      const xs = [];
      pts.forEach(([ax, az], i) => {
        const [bx, bz] = pts[(i + 1) % pts.length], s = (z + 0.25 - az) / (bz - az);
        if (s >= 0 && s <= 1) xs.push(ax + (bx - ax) * s);
      });
      if (xs.length > 1) boxes.push({ color: null, solid: true, x0: Math.min(...xs), x1: Math.max(...xs), y0: 0, y1: h, z0: z, z1: z + 0.5 });
    }
  };
  const arcPoints = (x, z, rad, from, to, n = 14) => Array.from({ length: n + 1 }, (_, i) => {
    const q = from + (to - from) * i / n;
    return [x + rad * Math.sin(q), z + rad * Math.cos(q)];
  });
  const blocker = (x0, x1, z0, z1, h = 30) => boxes.push({ color: null, x0, x1, y0: 0, y1: h, z0, z1, solid: true });

  // 室內擺設。kind：class 普通教室（黑板朝東）、lab 專科教室、library 圖書館、office 辦公室
  function furnish(kind, x0, x1, z0, z1, y, clear = 2) { // clear：東側牆邊留多寬的走道
    const cz = (z0 + z1) / 2;
    paint2('classFloor', x0, x1, z0, z1, y);
    for (const z of [z0 + (z1 - z0) * 0.3, z0 + (z1 - z0) * 0.7]) box('line', x0 + 1.5, x1 - 1.5, y + 3.2, y + 3.28, z - 0.12, z + 0.12, false); // 日光燈
    if (kind === 'class') {
      box('board', x1 - 0.18, x1 - 0.12, y + 0.9, y + 2.2, cz - 3, cz + 3, false);
      box('wood', x1 - 0.2, x1 - 0.12, y + 0.84, y + 0.9, cz - 3, cz + 3, false);
      box('screen', x1 - 0.24, x1 - 0.18, y + 1, y + 2.1, cz - 1, cz + 1, false); // 大型觸控螢幕
      box('wood', x1 - 1.7, x1 - 1.1, y, y + 0.8, cz + 1.8, cz + 3.1); // 講桌
      box('tile', x0 + 0.12, x0 + 0.5, y, y + 1, z0 + 0.6, z1 - 3.2); // 置物櫃
      for (let i = 0; i < 4; i++) for (let k = 0; k < 5; k++) {
        const x = x0 + 3.2 + i * 1.3, z = cz + (k - 2) * 1.5;
        box('wood', x, x + 0.45, y + 0.68, y + 0.72, z - 0.32, z + 0.32, false);
        box('steel', x + 0.05, x + 0.4, y, y + 0.68, z - 0.27, z - 0.23, false); box('steel', x + 0.05, x + 0.4, y, y + 0.68, z + 0.23, z + 0.27, false);
        box('wood', x - 0.5, x - 0.12, y + 0.4, y + 0.44, z - 0.19, z + 0.19, false); box('wood', x - 0.52, x - 0.48, y + 0.1, y + 0.85, z - 0.19, z + 0.19, false);
        boxes.push({ color: null, solid: true, x0: x, x1: x + 0.45, y0: y, y1: y + 0.72, z0: z - 0.32, z1: z + 0.32 });
      }
    } else if (kind === 'wc') { // 隔間與洗手台
      for (let z = z0 + 0.4; z < z1 - 3.4; z += 1.2) {
        box('mural', x1 - 1.5, x1 - 0.1, y + 0.1, y + 2, z, z + 0.05);
        box('line', x1 - 1.55, x1 - 1.5, y + 0.1, y + 2, z + 0.1, z + 1.15);
      }
      box('line', x0 + 0.1, x0 + 0.6, y + 0.65, y + 0.85, z0 + 1.5, z1 - 3.4); box('glass2', x0 + 0.02, x0 + 0.05, y + 1.1, y + 2, z0 + 1.5, z1 - 3.4, false);
    } else if (kind === 'library') {
      for (let x = x0 + 1.6; x < x1 - 1.4; x += 2) for (const [a, b] of [[z0 + 1, cz - 2.6], [cz + 2.6, z1 - 1]]) {
        box('wood', x, x + 0.4, y, y + 1.7, a, b);
        for (let i = 0; i < 3; i++) box(['red', 'mural', 'yellow'][i], x - 0.02, x + 0.42, y + 0.2 + i * 0.5, y + 0.5 + i * 0.5, a + 0.1, b - 0.1, false);
      }
    } else {
      const lab = kind === 'lab';
      if (lab) box('screen', x1 - 0.2, x1 - 0.12, y + 0.9, y + 2.1, cz - 1.2, cz + 1.2, false);
      for (let x = x0 + 3; x < x1 - clear; x += 3) for (let z = z0 + 2.6; z < z1 - 1.4; z += 3.4) {
        box(lab ? 'tile' : 'wood', x, x + 1.4, y + 0.7, y + 0.76, z - 0.7, z + 0.7); box('steel', x + 0.2, x + 1.2, y, y + 0.7, z - 0.5, z + 0.5);
        if (!lab) box('screen', x + 0.6, x + 0.66, y + 0.8, y + 1.15, z - 0.28, z + 0.28, false);
      }
    }
  }
  const paint2 = (c, x0, x1, z0, z1, y) => box(c, x0, x1, y, y + 0.012, z0, z1, false);
  const kindOf = n => n === '廁所' ? 'wc' : /^\d{3}$/.test(n) ? 'class' : /自然|積木|電腦|資科|食育|音樂|視聽|陽光|幼兒/.test(n) ? 'lab' : /圖書/.test(n) ? 'library' : 'office';
  const doorSign = (text, x, y, z, ry) => signs.push({ text, x, y, z, ry, w: Math.min(2.6, 0.5 + text.length * 0.3), h: 0.42, bg: '#2b6652', fg: '#ffffff' });

  // 一排教室。a = 沿走廊方向，d = 從走廊外緣往室內的深度。
  // side：走廊朝哪一側（n/s 沿 x 排列，w/e 沿 z 排列）。
  function wing({ side, a0, a1, edge, depth, floors, bays, gaps = [], endRails = [true, true], ledge = false, bare = false }) // bare：只做樓梯本身，樓板與走廊由別棟提供
  {
    const B = (c, p0, p1, y0, y1, d0, d1, solid) => {
      const inward = side === 'n' || side === 'w';
      const q0 = inward ? edge + d0 : edge - d1, q1 = inward ? edge + d1 : edge - d0;
      side === 'n' || side === 's' ? box(c, p0, p1, y0, y1, q0, q1, solid) : box(c, q0, q1, y0, y1, p0, p1, solid);
    };
    const inGap = (level, p) => gaps.some(g => g.levels.includes(level) && p > g.a0 - 0.3 && p < g.a1 + 0.3);
    const W = CORRIDOR + 0.2;
    // 折返樓梯：左道往內上半層 → 平台 → 右道折回走廊。D0 起步、D1 平台前緣、D2 平台後緣
    const D0 = 3.6, D1 = 5.7, D2 = 7.3, TREAD = (D1 - D0) / 5;

    if (!bare) for (let L = 0; L <= floors; L++) {
      const top = FLOOR0 + L * FLOOR_H, y0 = L ? top - SLAB : 0;
      const holed = L > 0 && L < floors ? bays.filter(b => b.type === 'stair' || b.hole || (b.type === 'hall' && L === 1)) : [];
      let p = a0;
      for (const b of holed) {
        const [s0, s1] = b.hole ? b.hole : b.type === 'hall' ? [b.a0, b.a1] : [b.a0 + 0.1, b.a1 - 0.1];
        const [h0, h1] = b.hole ? b.hole.slice(2) : b.type === 'hall' ? [CORRIDOR, depth] : [D0, D2]; // 穿堂挑高兩層
        B('slab', p, s0, y0, top, 0, depth);
        B('slab', s0, s1, y0, top, 0, h0);
        B('slab', s0, s1, y0, top, h1, depth);
        p = s1;
      }
      B('slab', p, a1, y0, top, 0, depth);
      if (L === floors) B('tile', a0, a1, top - 0.45, top + 0.9, -0.06, 0.14); // 屋頂女兒牆
      if (ledge && L > 0) { // 教室背面的白磁磚橫帶
        for (const b of bays) {
          if (b.type === 'hall' && L < floors) { if (L === 2) B('slab', b.a0, b.a1, top - 0.25, top, depth, depth + 1); continue; }
          B('slab', b.a0, b.a1, top - 0.25, top, depth, depth + 0.85);
          B('tile', b.a0, b.a1, top - 0.55, top + 0.9, depth + 0.85, depth + 1.05);
        }
      }
    }
    // 一樓走廊外緣的兩級台階
    if (!bare) B('step', a0, a1, 0, 0.6, -0.4, 0);
    if (!bare) B('step', a0, a1, 0, 0.3, -0.8, -0.4);

    const windowWall = (p0, p1, y, d) => {
      B('pink', p0, p1, y, y + 0.9, d, d + 0.2);
      B('glass', p0, p1, y + 0.9, y + 2.4, d + 0.07, d + 0.13);
      B('pink', p0, p1, y + 2.4, y + FLOOR_H - SLAB, d, d + 0.2);
      const s0 = d > CORRIDOR + 1 ? d - 0.02 : d + 0.2; // 室內那一面是米白色油漆
      B('wall', p0, p1, y, y + 0.9, s0, s0 + 0.02, false); B('wall', p0, p1, y + 2.4, y + FLOOR_H - SLAB, s0, s0 + 0.02, false);
      const n = Math.max(2, Math.round((p1 - p0) / 1.1));
      for (let i = 0; i <= n; i++) { // 白色窗框，每三格一道牆柱
        const q = p0 + (p1 - p0) * i / n, pier = i % 3 === 0, w = pier ? 0.22 : 0.035;
        B(pier ? 'pink' : 'tile', Math.max(p0, q - w), Math.min(p1, q + w), y + 0.9, y + 2.4, d + (pier ? 0 : 0.04), d + (pier ? 0.2 : 0.16));
      }
      B('tile', p0, p1, y + 1.85, y + 1.92, d + 0.04, d + 0.16);
    };

    for (let L = 0; L < floors; L++) {
      const y = FLOOR0 + L * FLOOR_H, yt = y + FLOOR_H - SLAB;
      const edges = [a0, ...bays.map(b => b.a1)];
      for (const e of edges) {
        const c0 = Math.min(Math.max(e - 0.2, a0), a1 - 0.4);
        if (!bare && !inGap(L, e)) B('tile', c0, c0 + 0.4, y, yt, 0, 0.4);
        const w0 = Math.min(Math.max(e - 0.1, a0), a1 - 0.2);
        if (bays[0].type !== 'open') B('wall', w0, w0 + 0.2, y, yt, CORRIDOR, depth);
      }
      if (L > 0 && !bare) {
        let p = a0;
        for (const g of gaps.filter(g => g.levels.includes(L)).sort((m, n) => m.a0 - n.a0)) {
          B('tile', p, g.a0, y - 0.45, y + RAIL, -0.06, 0.14);
          p = g.a1;
        }
        B('tile', p, a1, y - 0.45, y + RAIL, -0.06, 0.14);
        const hasRail = v => Array.isArray(v) ? v.includes(L) : v;
        if (hasRail(endRails[0])) B('rail', a0, a0 + 0.15, y, y + RAIL, 0, CORRIDOR);
        if (hasRail(endRails[1])) B('rail', a1 - 0.15, a1, y, y + RAIL, 0, CORRIDOR);
      }
      for (const b of bays) {
        if (b.type === 'pass' && L === 0) continue; // 一樓南北向通道
        if (b.type === 'open' || (b.type === 'hall' && L === 2)) continue;
        if (b.type === 'hall' && L < 2) { // 穿堂：前後打通、挑高兩層，二樓走廊有欄杆
          if (L) B('tile', b.a0, b.a1, y, y + RAIL, CORRIDOR - 0.15, CORRIDOR);
          continue;
        }
        if (!bare) windowWall(b.a0, b.a1, y, depth - 0.2);
        if (b.type === 'pass') continue;
        if (b.type === 'stair') {
          const s0 = b.a0 + 0.1, s1 = b.a1 - 0.1, mid = (s0 + s1) / 2, last = L === floors - 1;
          B('wall', b.a0, b.a1, y, yt, D2, D2 + 0.15);
          B('wall', mid - 0.1, mid + 0.1, y, last ? y + RAIL : yt, D0, D1);
          if (last) B('tile', s0, mid, y, y + RAIL, D0, D0 + 0.12); // 頂樓：擋住沒有往上樓梯的那一側
          else {
            const up = FLOOR_H / 12;
            for (let i = 1; i <= 5; i++) {
              B('step', s0, mid - 0.1, y + Math.max(0, i * up - 0.45), y + i * up, D0 + (i - 1) * TREAD, D0 + i * TREAD);
              B('step', mid + 0.1, s1, y + (6 + i) * up - 0.45, y + (6 + i) * up, D1 - i * TREAD, D1 - (i - 1) * TREAD);
            }
            B('step', s0, s1, y + 6 * up - 0.3, y + 6 * up, D1, D2);
            B('steel', mid - 0.13, mid + 0.13, y + 0.95, y + 1, D0 - 0.05, D0, false);
          }
        } else {
          const door = b.a0 + 1;
          B('pink', b.a0, door, y, yt, CORRIDOR, W);
          B('pink', door, door + 1.4, y + 2.3, yt, CORRIDOR, W);
          windowWall(door + 1.4, b.a1, y, CORRIDOR);
          const name = b.names?.[L];
          if (name) {
            const z0 = side === 's' ? edge - depth + 0.2 : edge + W, z1 = side === 's' ? edge - W : edge + depth - 0.2;
            rooms.push({ name, wc: name === '廁所', x0: b.a0 + 0.1, x1: b.a1 - 0.1, y, z0, z1, door: [door + 0.7, side === 's' ? edge - 1.5 : edge + 1.5], dir: side === 's' ? 0 : Math.PI });
            if (name !== '廁所') doorSign(name, door + 0.7, y + 2.65, side === 's' ? edge - CORRIDOR + 0.02 : edge + CORRIDOR - 0.02, side === 's' ? 0 : Math.PI);
            else signs.push({ text: name, x: door + 0.7, y: y + 2.65, z: side === 's' ? edge - CORRIDOR + 0.02 : edge + CORRIDOR - 0.02, ry: side === 's' ? 0 : Math.PI, w: 1.1, h: 0.42, bg: '#2f6f9f', fg: '#ffffff' });
            furnish(kindOf(name), b.a0 + 0.1, b.a1 - 0.1, z0, z1, y);
          }
        }
      }
    }
  }
  // names：每間教室由一樓到三樓的名稱，由西往東排
  const classrooms = (a0, a1, names) => names.map((list, i, { length: n }) => ({
    type: 'room', names: list, a0: a0 + (a1 - a0) * i / n, a1: a0 + (a1 - a0) * (i + 1) / n,
  }));

  const wc = (a0, a1) => ({ type: 'room', names: ['廁所', '廁所', '廁所'], a0, a1 });

  // 1 前棟（三層）：由外往內是廁所、樓梯、教室
  wing({
    side: 's', a0: -63, a1: 62, edge: 6.5, depth: 13, floors: 3, ledge: true,
    bays: [wc(-63, -59), { type: 'stair', a0: -59, a1: -54.6 }, ...classrooms(-54.6, -7.5, [['103', '305', '505'], ['102', '304', '504'], ['101', '303', '503'], ['201', '302', '502'], ['陽光教室', '301', '501']]), { type: 'hall', a0: -7.5, a1: 7.5 },
      ...classrooms(7.5, 53.6, [['健康中心', '401', '601'], ['202', '402', '602'], ['203', '403', '603'], ['204', '404', '604'], ['205', '405', '605']]), { type: 'stair', a0: 53.6, a1: 58 }, wc(58, 62)],
    gaps: [{ levels: [0, 1, 2], a0: -15.5, a1: 16.3 }], // 整段與中棟相接，沒有欄杆
  });
  // 2 中棟（三層）：東西兩側走廊，三個樓層都接前棟；西側一、二樓接後棟
  wing({
    side: 'w', a0: 6.5, a1: 37, edge: -15.5, depth: 15.9, floors: 3, bays: [6.5, 16.67, 26.83].map(a => ({ type: 'open', a0: a, a1: a + 10.17 })),
    gaps: [{ levels: [0, 1, 2], a0: 22, a1: 25 }], endRails: [false, true],
  });
  wing({
    side: 'e', a0: 6.5, a1: 37, edge: 16.3, depth: 15.9, floors: 3, endRails: [false, true],
    bays: [6.5, 16.67, 26.83].map((a, i) => ({ type: 'open', a0: a, a1: a + 10.17, hole: i ? undefined : [7.1, 10.8, 3.3, 7.5] })),
  });
  // 川堂東側（601、401 旁）的樓梯：從前棟走廊往南進入，通三層
  wing({ side: 'n', a0: 8.7, a1: 13.1, edge: 3.5, depth: 7.5, floors: 3, bare: true, bays: [{ type: 'stair', a0: 8.7, a1: 13.1 }] });
  // 中棟室內：依 115 學年度平面位置圖隔間。
  // 牆：[方向, 位置, 起, 迄, 門...]；x 牆沿 x 走、z 牆沿 z 走。房間：[名稱, x0, x1, z0, z1, 門位置, 朝向]
  const WX = -12.5, EX = 13.1;
  const plans = [{
    walls: [['x', 6.5, WX, 8.7, 0.5], ['x', 6.5, 13.1, EX + 0.2], ['z', WX, 6.7, 37, 10, 25.5], ['z', EX, 6.7, 37, 13.5, 25.5], ['z', -4, 6.7, 37], ['z', 5, 6.7, 37],
      ['x', 21.5, -12.3, -4], ['x', 21.5, 5.2, EX]],
    rooms: [['總務處', -12.3, -4, 6.7, 21.5, 'w', 10], ['輔導室', -12.3, -4, 21.7, 37, 'w', 25.5], ['教師辦公室', -3.8, 5, 6.7, 37, 'n', 0.5],
      ['教務處', 5.2, EX, 11.1, 21.5, 'e', 13.5], ['學務處', 5.2, EX, 21.7, 37, 'e', 25.5]],
  }, {
    walls: [['x', 6.5, WX, 8.7, 0.5], ['x', 6.5, 13.1, EX + 0.2], ['z', WX, 6.7, 37, 15.5, 27], ['z', EX, 6.7, 37, 15.5, 27], ['x', 12.7, -12.3, EX], ['x', 20, -12.3, EX],
      ['z', 0.4, 12.9, 20], ['z', -4, 20.2, 37, 26, 32], ['z', 5, 20.2, 37, 26, 32], ['x', 28.5, -3.8, 5]],
    rooms: [['校長室', -12.3, 8.6, 6.7, 12.7, 'n', 0.5], ['食育美學堂', -12.3, 0.4, 12.9, 20, 'w', 15.5], ['校史室', 0.6, EX, 12.9, 20, 'e', 15.5],
      ['資訊室', -12.3, -4, 20.2, 37, 'w', 27], ['主計室・人事室', 5.2, EX, 20.2, 37, 'e', 27],
      ['資科程創教室', -3.8, 5, 20.2, 28.5, 'iw', 26], ['電腦教室', -3.8, 5, 28.7, 37, 'iw', 32]],
  }, {
    walls: [['x', 6.5, WX, 8.7, 0.5], ['x', 6.5, 13.1, EX + 0.2], ['z', WX, 6.7, 37, 10, 25.5], ['z', EX, 6.7, 37, 15], ['z', -4, 6.7, 37, 28], ['z', 5, 6.7, 37, 28],
      ['x', 21.5, -12.3, -4], ['x', 21, -3.8, 5]],
    rooms: [['個團輔室', -12.3, -4, 6.7, 21.5, 'w', 10], ['陽光教室(3)', -12.3, -4, 21.7, 37, 'w', 25.5], ['視聽教室', -3.8, 5, 6.7, 21, 'n', 0.5],
      ['圖書館', -3.8, 5, 21.2, 37, 'iw', 28], ['音樂教室', 5.2, EX, 11.1, 37, 'e', 15]],
  }];
  plans.forEach((plan, L) => {
    const y = FLOOR0 + L * FLOOR_H, yt = y + FLOOR_H - SLAB;
    for (const [axis, at, p0, p1, ...doors] of plan.walls) {
      const outer = (axis === 'x' && at === 6.5) || at === WX || at === EX;
      const part = (c, a, b, ya, yb, inset = 0) => axis === 'x' ? box(c, a, b, ya, yb, at + inset, at + 0.2 - inset) : box(c, at + inset, at + 0.2 - inset, ya, yb, a, b);
      const solid = (a, b) => {
        if (!outer || b - a < 1.5) return part(outer ? 'pink' : 'wall', a, b, y, yt);
        part('pink', a, b, y, y + 0.9); part('glass', a, b, y + 0.9, y + 2.4, 0.07); part('pink', a, b, y + 2.4, yt);
        const s0 = at === EX ? at - 0.02 : at + 0.2;
        for (const [ya, yb] of [[y, y + 0.9], [y + 2.4, yt]]) axis === 'x' ? box('wall', a, b, ya, yb, s0, s0 + 0.02, false) : box('wall', s0, s0 + 0.02, ya, yb, a, b, false);
        const n = Math.round((b - a) / 1.1);
        for (let i = 0; i <= n; i++) { const q = a + (b - a) * i / n; part('tile', Math.max(a, q - 0.04), Math.min(b, q + 0.04), y + 0.9, y + 2.4, 0.04); }
      };
      let p = p0;
      for (const d of doors) { solid(p, d - 0.7); part(outer ? 'pink' : 'wall', d - 0.7, d + 0.7, y + 2.3, yt); p = d + 0.7; }
      solid(p, p1);
    }
    for (const [name, x0, x1, z0, z1, side, d] of plan.rooms) {
      const [x, z, ry, sx, sz] = { n: [d, 5, Math.PI, d, 6.48], w: [-14, d, -Math.PI / 2, WX - 0.02, d], e: [14.8, d, Math.PI / 2, EX + 0.22, d], iw: [-5.5, d, -Math.PI / 2, -4.02, d] }[side];
      rooms.push({ name, x0, x1, y, z0, z1, door: [x, z], dir: ry });
      doorSign(name, sx, y + 2.65, sz, ry);
      if (side === 'iw') doorSign(name, 5.22, y + 2.65, d, Math.PI / 2);
      // 門口先留出走道再擺桌椅
      side === 'n' ? furnish(kindOf(name), x0, x1, z0 + (z1 - z0 > 8 ? 1 : 0), z1, y, 3.4) : furnish(kindOf(name), x0, x1, z0, z1, y, 3.4);
    }
  });
  // 3 後棟（兩層）
  wing({
    side: 'n', a0: -62.5, a1: -20, edge: 22, depth: 14, floors: 2, ledge: true,
    bays: [wc(-62.5, -58.5), { type: 'stair', a0: -58.5, a1: -54.1 }, ...classrooms(-54.1, -23, [['幼兒教室', '自然教室(1)'], ['幼兒休息室', '自然教室(2)'], ['105', '自然教室(3)'], ['104', '積木教室']]), { type: 'pass', a0: -23, a1: -20 }], endRails: [true, false],
  });
  for (const [h, z] of [[0.6, 36], [0.3, 36.4]]) box('step', -22.9, -20.1, 0, h, z, z + 0.4); // 通道往紅磚道的台階
  // 中棟與後棟之間的樓梯：一、二樓兩側相通，三樓只通中棟
  wing({
    side: 'n', a0: -20, a1: -15.5, edge: 22, depth: 9, floors: 3,
    bays: [{ type: 'stair', a0: -20, a1: -15.5 }], endRails: [[2], false],
  });

  const r3 = FLOOR0 + 3 * FLOOR_H, r2 = FLOOR0 + 2 * FLOOR_H;

  // 前棟正面：白磁磚大拱門、紅磚階梯、挑高穿堂裡的弧形陽台
  arches.push({ color: 'tile', x: 0, z: -8, width: 16, depth: 0.5, y0: FLOOR0, y1: FLOOR0 + 8.1, rx: 7.2, ry: 6 });
  for (const s of [-1, 1]) box('tile', Math.min(s * 8, s * 7), Math.max(s * 8, s * 7), 0, FLOOR0 + 2, -8, -7.5);
  box('slab', -8, 8, 0, FLOOR0, -8.2, -6.5);
  for (let i = 0; i < 6; i++) box('step', -8.5, 8.5, 0, FLOOR0 - i * 0.15, -8.2 - (i + 1) * 0.36, -8.2 - i * 0.36);
  for (const s of [-1, 1]) for (let i = s < 0 ? 3 : 0; i < 5; i++) { // 階梯兩側的白色花盆
    const x = s * 8.9, z = -8.3 - i * 0.55, y = 0.75 - i * 0.15;
    box('concrete', x - 0.25, x + 0.25, 0, y, z - 0.27, z + 0.27);
    rod('white', [x, y, z], [x, y + 0.6, z], 0.13, 0.24);
  }
  // 正門右側（西側）的無障礙坡道
  box('concrete', -9.4, -8.5, 0, FLOOR0, -9.5, -8.1);
  for (let i = 0; i < 12; i++) boxes.push({ color: null, solid: true, x0: -9.4 - (i + 1) * 0.9, x1: -9.4 - i * 0.9, y0: 0, y1: FLOOR0 * (1 - (i + 1) / 13), z0: -9.5, z1: -8.1 });
  beam('concrete', [-14.8, 0.37, -8.8], [10.84, 0.12, 1.4], [0, 0, 0.083]);
  beam('tile', [-14.8, 0.33, -9.55], [10.84, 0.55, 0.12], [0, 0, 0.083]);
  beam('steel', [-14.8, 1.35, -9.55], [10.84, 0.05, 0.05], [0, 0, 0.083]);
  for (let i = 0; i <= 6; i++) { const h = FLOOR0 * i / 6; box('steel', -20.2 + i * 1.8 - 0.02, -20.2 + i * 1.8 + 0.02, h, h + 0.9, -9.57, -9.53); }
  blocker(-20.2, -9.4, -9.62, -9.5, 2);
  const y2 = FLOOR0 + FLOOR_H;
  arcs.push({ color: 'tile', x: 0, z: 19.8, r: 17.9, from: Math.PI - 0.426, to: Math.PI + 0.426, y0: y2 - 0.5, y1: y2 + RAIL });
  polys.push({ color: 'slab', points: arcPoints(0, 19.8, 17.9, Math.PI - 0.426, Math.PI + 0.426), y0: y2 - 0.3, y1: y2 });
  signs.push({ emblem: true, x: 0, y: y2 + 0.35, z: 1.84, ry: Math.PI, w: 1.5, h: 1.1 },
    { emblem: true, x: 0, y: r3 + 0.2, z: -7.62, ry: Math.PI, w: 1.7, h: 1.25 },
    { text: '和仁國民小學', x: -1.1, y: FLOOR0 + 7.05, z: -8.03, ry: Math.PI, w: 7.6, h: 1.15, fg: '#a97c22' },
    { text: '彰化縣\n和美鎮', x: 4.6, y: FLOOR0 + 7.05, z: -8.03, ry: Math.PI, w: 2.6, h: 1.1, fg: '#a97c22' });

  // 中棟南端：兩側圓弧角、中央弧面
  box('tile', -12.7, 13.5, 0, r3 + 0.9, 37.15, 40.2);
  for (const x of [-12.7, 13.5]) {
    rod('tile', [x, 0, 39.9], [x, r3 + 0.9, 39.9], 2.7);
    blocker(x - 2.3, x + 2.3, 37.6, 42.2);
  }
  polys.push({ color: 'tile', points: arcPoints(0.4, 25.2, 17, -0.49, 0.49), y0: y2, y1: y2 + 4.2 });
  for (const y of [y2 + 1.2, y2 + FLOOR_H + 1.6]) for (const x of [-8.5, -6, 6.8, 9.3]) box('teal', x - 0.8, x + 0.8, y, y + 0.9, 40.2, 40.24, false);
  signs.push({ text: '和仁國小', x: 0.4, y: r3 - 0.5, z: 40.27, ry: 0, w: 7, h: 1.2, fg: '#8a6a2a' });
  // 前棟與中棟交接處的半圓陽台
  for (const [x, a] of [[-15.5, -Math.PI], [16.3, 0]]) for (let L = 1; L <= 3; L++) {
    const y = FLOOR0 + L * FLOOR_H;
    arcs.push({ color: 'tile', x, z: 15, r: 2.2, from: a, to: a + Math.PI, y0: y - 0.45, y1: y + 0.95 });
    polys.push({ color: 'slab', points: arcPoints(x, 15, 2.2, a, a + Math.PI), y0: y - 0.3, y1: y });
  }
  // 前棟與後棟西側相連：一樓是有柱子的通道，二樓先不開放
  box('slab', -62.5, -58, 0, FLOOR0, 6.5, 22);
  for (const [h, x] of [[0.6, -58], [0.3, -57.6]]) box('step', x, x + 0.4, 0, h, 7.4, 21.2);
  for (const z of [10, 14, 18]) for (const x of [-62.5, -58.4]) box('tile', x, x + 0.4, FLOOR0, y2 - 0.3, z, z + 0.4);
  box('tile', -62.5, -58, y2 - 0.3, r2 + 0.9, 7.4, 21.2);
  for (let i = 0; i < 4; i++) box('teal', -58, -57.96, 5.4, 6.8, 8.6 + i * 3.1, 10.8 + i * 3.1, false);

  // 屋頂：架高的太陽能板、樓梯間、水塔
  for (const [x0, x1, y, z0, z1] of [[-50, -17, r3, -7, 6], [-15, 16, r3, -7, 4.5], [18, 48, r3, -7, 6],
    [-14.5, 15, r3, 16, 29], [-50, -20, r2, 23, 36]]) {
    const w = x1 - x0;
    beam('solar', [(x0 + x1) / 2, y + 2.3, (z0 + z1) / 2], [w, 0.1, z1 - z0], [0.05, 0, 0]);
    for (let i = 0; i <= 5; i++) for (const z of [z0 + 1.3, z1 - 1.3]) box('steel', x0 + 0.5 + i * (w - 1) / 5 - 0.06, x0 + 0.5 + i * (w - 1) / 5 + 0.06, y, y + 2.2, z - 0.06, z + 0.06, false);
  }
  for (const [x0, x1, y, z0, z1] of [[-59, -54.6, r3, -2.5, 3.4], [53.6, 58, r3, -2.5, 3.4], [-58.5, -54.1, r2, 25, 31],
    [-13, -7, r3, 8, 13], [6.5, 13.1, r3, 7, 12.5]]) { box('tile', x0, x1, y, y + 3, z0, z1); box('dark', x0, x1, y + 3, y + 3.06, z0, z1, false); }
  rod('concrete', [9, r3, 32.5], [9, r3 + 1.8, 32.5], 1.2);

  // 地面
  paint('asphalt', -80, 200, -48, -36); paint('asphalt', 93, 105, -48, 200); paint('asphalt', -80, 105, 139, 151);
  paint('plaza', -16, 13.5, -33, -6.5);
  for (let i = 0; i < 9; i++) paint(i % 2 ? 'green' : 'line', -25, -15, -47.5 + i * 1.25, -46.25 + i * 1.25, 2); // 綠白斑馬線
  paint('asphalt', -76, -16, -31, -24); paint('asphalt', 62, 82, -12, 52); paint('asphalt', 13.5, 74, -14, -9);
  paint('paving', -62, -15.5, 6.5, 22); paint('plaza', 16.3, 62, 6.5, 17); paint('paving', 16.3, 62, 17, 46);
  paint('plaza', -66, 24, 36.8, 49.5); paint('plaza', -30.5, -27, 49.5, 81.6, 2); // 紅磚道
  paint('garden', -26, 24, 49.5, 80); paint('lawn', 23, 74, 52, 82.5); paint('plaza', 19, 22, 45, 81.6, 2);
  for (const x of [18.4, 22]) box('hedge', x, x + 0.6, 0, 0.7, 49, 80); // 步道兩側樹籬
  paint('lawn', -70, 22, 81, 128);

  // 4 羽球館：灰色砌塊矮牆、白色柱子、上半部開放、藍色山形屋頂
  {
    const X0 = 24.5, X1 = 60, Z0 = 20, Z1 = 39.5, bay = (X1 - X0) / 7, ridge = 29.75;
    paint('floor', X0, X1, Z0, Z1, 3);
    for (const z of [Z0, Z1]) for (let i = 0; i <= 7; i++) {
      const x = X0 + i * bay, out = z === Z0 ? -1 : 1;
      box('white', x - 0.35, x + 0.35, 0, 4.2, Math.min(z, z + out * 0.8), Math.max(z, z + out * 0.8) + 0.05);
      box('beam', x - 0.15, x + 0.15, 4.2, 7.1, z - 0.15, z + 0.15);
      if (i < 7 && i !== 1) box('block', x, x + bay, 0, 3.8, z - 0.1, z + 0.1); // 第二格是鐵捲門出入口
      if (i === 1) { box('white', x, x + bay, 3.6, 4.4, z - 0.2, z + 0.2); box('shutter', x, x + bay, 3.1, 3.6, z - 0.08, z + 0.08); }
    }
    box('block', X0 - 0.1, X0 + 0.1, 0, 3.8, Z0, Z1);
    for (const [z0, z1] of [[Z0, 26.5], [33.5, Z1]]) box('block', X1 - 0.1, X1 + 0.1, 0, 3.8, z0, z1);
    box('shutter', X1 - 0.06, X1 + 0.06, 0, 4, 27.2, 32.8);
    for (const z of [26.5, 32.8]) box('white', X1 - 0.35, X1 + 0.35, 0, 4.8, z, z + 0.7);
    box('white', X1 - 0.35, X1 + 0.35, 4, 4.8, 27.2, 32.8);
    for (const x of [X0, X1]) for (const z of [25, ridge, 34.5]) box('beam', x - 0.15, x + 0.15, 3.8, z === ridge ? 9.8 : 8.4, z - 0.15, z + 0.15);
    const half = 10.75, rise = 3, tilt = Math.atan2(rise, half), len = Math.hypot(half, rise);
    for (const s of [-1, 1]) {
      const zc = ridge + s * half / 2;
      beam('blueRoof', [42.25, 8.6, zc], [38, 0.12, len], [s * tilt, 0, 0]);
      for (let i = 0; i <= 7; i++) beam('beam', [X0 + i * bay, 8.3, zc], [0.2, 0.35, len - 0.6], [s * tilt, 0, 0]);
      for (let i = 0; i < 4; i++) beam('blueRoof', [29 + i * 8.8 + (s > 0 ? 0 : 1), 9.45, ridge + s * 3.6], [3.4, 0.5, 5], [s * tilt, 0, 0]);
      for (let i = 0; i < 8; i++) beam('concrete', [26.5 + i * 4.4, 8.68, zc], [0.5, 0.06, len * 0.75], [s * tilt, 0, 0]);
    }
    for (let i = 0; i < 6; i++) for (const z of [25.5, 34]) rod('line', [X0 + (i + 0.5) * bay + 2, 7.6, z], [X0 + (i + 0.5) * bay + 2, 8, z], 0.35, 0.1);
    for (const x of [37.5, 45.5, 53.5]) { // 羽球場線
      for (const dx of [-3.05, -2.59, 2.59, 3.05]) paint('line', x + dx - 0.03, x + dx + 0.03, 23.05, 36.45, 4);
      for (const z of [23.05, 27.77, 29.75, 31.73, 36.45]) paint('line', x - 3.05, x + 3.05, z - 0.03, z + 0.03, 4);
    }
    // 西端舞台
    box('slab', X0, 28.9, 0, 1, Z0 + 3, Z1 - 3);
    for (let i = 0; i < 3; i++) box('step', 28.9 + i * 0.4, 29.3 + i * 0.4, 0, 0.9 - i * 0.3, 23.3, 25.5);
    for (const [z0, z1] of [[Z0, 23], [36.5, Z1]]) box('white', 28.4, 28.7, 0, 5.4, z0, z1);
    box('white', 28.4, 28.7, 4.6, 6, 23, 36.5); box('white', X0 + 0.1, X0 + 0.3, 1, 6, 23, 36.5);
    signs.push({ text: '和仁國小', x: X0 + 0.34, y: 2.9, z: ridge, ry: Math.PI / 2, w: 7.5, h: 2.6, bg: '#7cc3e6', fg: '#ffffff' });
    for (const [x, z] of [[34.8, 21.2], [58, 21.4], [58, 38]]) box('green', x, x + 1.3, 0, 1.6, z - 0.4, z + 0.4); // 大型水冷扇
    for (const [z, s] of [[Z0 + 0.5, 1], [Z1 - 0.5, -1]]) { box('line', 45, 46.8, 2.9, 4, z - 0.05, z + 0.05); box('key', 45.7, 46.1, 3.05, 3.1, Math.min(z, z + s * 0.45), Math.max(z, z + s * 0.45), false); }
  }

  // 羽球館西南角的白色小屋、旁邊的斑馬線、東側交通安全練習道的標線
  box('white', 23.2, 27.4, 0, 3, 39.7, 42.4); box('concrete', 23, 27.6, 3, 3.2, 39.6, 42.6); box('steel', 25, 26, 0, 2.1, 42.4, 42.44, false);
  for (let i = 0; i < 6; i++) paint('line', 18.2 + i * 0.75, 18.6 + i * 0.75, 43, 45.6, 4);
  for (const z of [23, 26, 33, 36]) paint('line', 62.5, 69, z, z + 0.12, 3);
  for (const [rad, n] of [[6.5, 24], [3.5, 16]]) for (let i = 0; i < n; i++) {
    const q = Math.PI * i / (n - 1), w = Math.PI * rad / (n - 1);
    beam('line', [69 + rad * Math.sin(q), 0.035, 29.56 + rad * Math.cos(q)], [w + 0.05, 0.05, 0.12], [0, q, 0]);
  }
  // 東側圍牆邊的紅瓦小涼亭、廚房出入口旁的崗亭
  for (const [dx, dz] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]]) box('white', 82.2 + dx - 0.12, 82.2 + dx + 0.12, 0, 2.6, 13.3 + dz - 0.12, 13.3 + dz + 0.12);
  rod('step', [82.2, 2.6, 13.3], [82.2, 4, 13.3], 2.9, 0.1); rod('concrete', [82.2, 0, 13.3], [82.2, 0.45, 13.3], 0.7);
  box('white', 80, 82.6, 0, 2.6, 72, 74.6); box('blueRoof', 79.6, 83, 2.6, 2.8, 71.6, 75); box('glass2', 79.96, 80, 1, 2, 72.4, 74.2, false);

  // 5 AI 中心：船首般挑出的三角屋頂、三根斜柱、藍白相間的直立窗柱
  {
    const tip = [61.8, -30.3], roofY = (x, z) => 6.6 - 0.065 * Math.hypot(x - tip[0], z - tip[1]);
    const lid = [tip, [86.4, -29.4], [80.6, -12.2]], top = lid.map(q => roofY(...q));
    polys.push({ color: 'blueRoof', points: lid, y0: top.map((y, i) => y - (i ? 0.45 : 0.12)), y1: top });
    const body = [[69.9, -29.2], [84.6, -28.6], [79.9, -14], [69.9, -23.6]];
    polys.push({ color: 'teal', points: body, y0: 0, y1: body.map(q => roofY(...q) - 0.35) });
    solidPoly(body, 5);
    const [bx, bz] = body[2], [ax, az] = body[3], dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz), ry = Math.atan2(-dz, dx);
    const nx = -dz / L, nz = dx / L; // 朝停車場的外側方向
    const on = (s, off, y) => [ax + dx * s / L + nx * off, y, az + dz * s / L + nz * off];
    beam('white', on(L / 2, 0.03, 0.5), [L, 1, 0.1], [0, ry, 0]);
    beam('glass2', on(L / 2, 0.04, 2.7), [L, 3.3, 0.08], [0, ry, 0]);
    for (let i = 0; i <= 13; i++) {
      const at = on(0.2 + i * (L - 0.4) / 13, 0.2, 0), h = roofY(at[0], at[2]) - 0.4;
      beam(i % 2 ? 'white' : 'teal', [at[0], h / 2, at[2]], [0.28, h, 0.5], [0, ry, 0]);
    }
    for (const y of [1.7, 2.5, 3.3, 4.1]) beam('white', on(L / 2, 0.09, y), [L, 0.06, 0.06], [0, ry, 0]);
    box('white', 69.78, 69.9, 0, 3.9, -27.7, -25.3); box('glass', 69.72, 69.78, 0.4, 3.7, -27.5, -26.6, false); box('glass', 69.72, 69.78, 0.4, 3.7, -26.4, -25.5, false);
    rod('concrete', [66.6, 0, -26.9], [66.6, 0.6, -26.9], 1.4); blocker(65.6, 67.6, -27.9, -25.9, 3);
    for (const [x0, z0, x1, z1] of [[66, -27.4, 64.6, -29], [66.6, -26.8, 66.4, -28.8], [67.2, -26.5, 68.4, -27.9]]) {
      rod('white', [x0, 0.5, z0], [x1, roofY(x1, z1) - 0.2, z1], 0.2, 0.22);
    }
    signs.push({ text: 'AI 中心', x: 69.7, y: 4.35, z: -26.5, ry: -Math.PI / 2, w: 2.4, h: 0.7, fg: '#ffffff' });
  }

  // 6 中央廚房：不開放，整區圍起來
  box('wall', 42.4, 68, 0, 5, 86, 119); box('green', 42.9, 67.5, 5, 5.05, 86.5, 118.5, false);
  box('solar', 55, 66, 5.4, 5.5, 88, 101, false); beam('blueRoof', [63.5, 5.6, 110], [9, 0.12, 17], [0, 0, -0.06]);
  for (let i = 0; i < 6; i++) box('steel', 45 + (i % 2) * 3, 47 + (i % 2) * 3, 5, 6, 90 + (i >> 1) * 8, 92 + (i >> 1) * 8, false);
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
  paint('track', -71, 36, 81.6, 87.5);
  for (let i = 0; i <= 6; i++) paint('line', -71, 36, 81.6 + i * 0.97, 81.68 + i * 0.97, 4);
  paint('track', 29, 31, 87.5, 116, 2); paint('concrete', 28, 32, 116, 125, 2); paint('court', 28.6, 31.4, 117, 124, 3); // 跳遠場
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

  // 11 遊戲場：深色安全地墊、溜滑梯組；旁邊另有攀爬架
  const mat = (x0, x1, z0, z1) => paint('dark', x0, x1, z0, z1, 3);
  mat(-26, -4.5, 48.5, 56); mat(24.5, 31, 49, 56); mat(-74, -69, 44, 62);
  const playSet = (x, z) => {
    for (const dx of [0, 1.8]) for (const dz of [0, 1.8]) box('yellow', x + dx - 0.07, x + dx + 0.07, 0, 3, z + dz - 0.07, z + dz + 0.07);
    box('mural', x - 0.1, x + 1.9, 1.3, 1.42, z - 0.1, z + 1.9);
    for (const s of [-1, 1]) beam('red', [x + 0.9 + s * 0.55, 3.25, z + 0.9], [1.3, 0.08, 2.3], [0, 0, -s * 0.5]);
    beam('red', [x + 3.2, 0.75, z + 0.9], [2.9, 0.08, 0.7], [0, 0, -0.46]);
    for (const s of [-1, 1]) beam('yellow', [x + 3.2, 0.9, z + 0.9 + s * 0.38], [2.9, 0.25, 0.06], [0, 0, -0.46]);
    blocker(x + 1.9, x + 4.4, z + 0.5, z + 1.3, 1.2);
    for (let i = 0; i < 4; i++) box('mural', x - 1.3 + i * 0.32, x - 0.98 + i * 0.32, 0, 0.32 * (i + 1), z + 0.4, z + 1.4);
  };
  playSet(-22, 50.5); playSet(-13, 51.5); playSet(-72.5, 56);
  for (let i = 0; i < 6; i++) { // 攀爬架
    const q = i / 6 * Math.PI * 2, q2 = (i + 1) / 6 * Math.PI * 2, c = 27.7, d = 52.5;
    rod('yellow', [c + 1.9 * Math.cos(q), 0, d + 1.9 * Math.sin(q)], [c + 0.7 * Math.cos(q), 2.1, d + 0.7 * Math.sin(q)], 0.05);
    for (const [y, w] of [[1, 1.33], [2.1, 0.7]]) rod('orange', [c + w * Math.cos(q), y, d + w * Math.sin(q)], [c + w * Math.cos(q2), y, d + w * Math.sin(q2)], 0.05);
  }
  blocker(26.7, 28.7, 51.5, 53.5, 2.1);
  // 中庭圓形花台
  box('brick', -40, -37, 0, 0.6, 13, 16); trees.push([-38.5, 14.5, 0.7], [-25.2, 15, 1.2]);

  // 車棚（西側）與正門旁的兒童遊戲區
  box('blueRoof', -75.7, -72.4, 2.5, 2.6, -12, 38);
  for (let z = -11.8; z <= 38; z += 4.95) for (const x of [-75.6, -72.6]) box('steel', x, x + 0.1, 0, 2.5, z, z + 0.1);
  paint('concrete', -75.8, -72, -12.5, 38.5, 2);
  mat(16, 26, -20, -12); playSet(19, -17);

  // 圍牆：紅磚面板與白色欄杆交錯。另加隱形牆，玩家不會走出校園
  const fence = (ax, az, bx, bz) => {
    const L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / 3)), ry = Math.atan2(az - bz, bx - ax), w = L / n;
    const at = (s, y) => [ax + (bx - ax) * s / L, y, az + (bz - az) * s / L];
    beam('concrete', at(L / 2, 0.15), [L, 0.3, 0.3], [0, ry, 0]); beam('white', at(L / 2, 1.55), [L, 0.14, 0.36], [0, ry, 0]);
    for (let i = 0; i < n; i++) {
      beam('white', at(i * w + 0.12, 0.85), [0.26, 1.5, 0.34], [0, ry, 0]);
      if (i % 2) for (let k = 0; k < 6; k++) beam('white', at((i + 0.18 + k * 0.145) * w, 0.9), [0.13, 1.2, 0.12], [0, ry, 0]);
      else beam('brick', at((i + 0.5) * w, 0.9), [w - 0.2, 1.2, 0.2], [0, ry, 0]);
    }
    if (ax === bx || az === bz) blocker(Math.min(ax, bx) - 0.15, Math.max(ax, bx) + 0.15, Math.min(az, bz) - 0.15, Math.max(az, bz) + 0.15);
  };
  fence(-65, -33.2, -14.3, -33.2); fence(-76, -33.2, -72, -33.2); fence(11.5, -33.2, 89, -33.2); fence(-76, -33.2, -76, 134); fence(-57, 134, 56, 134); fence(-76, 134, -64, 134);
  for (const [x0, x1, z, name, ry] of [[-72, -65, -33.2, '側門', 0], [-64, -57, 134, '南門', Math.PI]]) { // 側門、南門：關上的鐵門
    blocker(x0, x1, z - 0.2, z + 0.2);
    for (const x of [x0, x1]) box('white', x - 0.3, x + 0.3, 0, 2.3, z - 0.3, z + 0.3);
    for (let i = 1; i < 28; i++) box('steel', x0 + i * 0.25 - 0.02, x0 + i * 0.25 + 0.02, 0.1, 1.7, z - 0.03, z + 0.03, false);
    for (const y of [0.15, 1.65]) box('steel', x0, x1, y, y + 0.08, z - 0.04, z + 0.04, false);
    signs.push({ text: name, x: (x0 + x1) / 2, y: 1.2, z: z + (ry ? -0.08 : 0.08), ry, w: 1.5, h: 0.6, bg: '#2b6652', fg: '#ffffff' });
  }
  const curve = [[89, -33.2], [89, 94], [86.5, 106], [80, 117], [70, 127], [56, 134]]; // 東南角順著愛華路轉彎
  for (let i = 1; i < curve.length; i++) fence(...curve[i - 1], ...curve[i]);

  // 校門（從馬路往學校看：左邊警衛室、中間入口、右邊校名塔）
  blocker(-14.3, 11.5, -33.4, -33);
  box('concrete', 3.5, 11, 0, 3, -33.6, -29.6); box('white', 3.4, 11.1, 0.9, 1, -34, -29.5);
  box('glass', 4.2, 10.4, 1.05, 2.05, -33.68, -33.62, false); for (let i = 0; i <= 4; i++) box('white', 4.2 + i * 1.53, 4.28 + i * 1.53, 1, 2.1, -33.72, -33.6, false);
  box('orange', 3.48, 11.02, 2.35, 2.55, -33.63, -29.58, false);
  polys.push({ color: 'concrete', points: [[-1.5, -32.8], [0, -30.6], [12.6, -28.8], [12.6, -35]], y0: [3.05, 3.05, 3.4, 3.4], y1: [3.15, 3.15, 3.85, 3.85] });
  box('concrete', 1.2, 3.5, 0, 2, -33.4, -31);
  box('concrete', -13.6, -11.6, 0, 7, -33.9, -33.1); box('concrete', -13.6, -13.2, 7, 8.6, -33.9, -33.1); box('concrete', -12, -11.6, 7, 8.2, -33.9, -33.1);
  beam('concrete', [-12.6, 8.55, -33.5], [2.1, 0.35, 0.8], [0, 0, -0.18]);
  box('concrete', -11.6, -10.4, 0, 4.9, -33.8, -33.2); box('orange', -11.62, -10.38, 3, 3.25, -33.83, -33.17, false);
  box('orange', -14.3, -13.65, 1.6, 9, -33.7, -33.3); rod('steel', [-14, 0, -33.5], [-14, 1.6, -33.5], 0.4);
  box('concrete', -13.6, -8.4, 0, 1.5, -34.2, -33.9); box('orange', -13.6, -8.4, 1.1, 1.3, -34.23, -33.87, false); box('hedge', -13.2, -8.8, 0.3, 0.95, -35, -34.3);
  for (const s of [-1, 1]) signs.push({ text: '和仁國民小學', vertical: true, x: -12.6, y: 4.3, z: -33.5 + s * 0.43, ry: s < 0 ? Math.PI : 0, w: 0.95, h: 5.2, fg: '#33302b' });
  signs.push({ text: '歡迎來到和仁國小', x: 7.3, y: 2.8, z: -33.66, ry: Math.PI, w: 3.8, h: 0.42, bg: '#1b211d', fg: '#7dff6a' });
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) beam('green', [-8 + i * 0.5, 0.8, -33.2], [0.06, 1.55, 0.06], [0, 0, s * 0.35]); // 伸縮門
  for (let i = 0; i < 4; i++) rod('cone', [-3.2 + i * 1.8, 0, -34.6], [-3.2 + i * 1.8, 0.9, -34.6], 0.25, 0.05);
  for (let i = 0; i < 3; i++) box('yellow', -3.2 + i * 1.8, -1.4 + i * 1.8, 0.75, 0.81, -34.63, -34.57, false);

  // 廣場圓環：海棗樹、草地與大石頭
  rod('concrete', [-4.4, 0, -21], [-4.4, 0.25, -21], 3.4); rod('garden', [-4.4, 0.2, -21], [-4.4, 0.3, -21], 3.1);
  blocker(-6.8, -2, -23.4, -18.6, 3);
  const palm = [-4.4, 9.2, -21];
  rod('trunk', [-4.4, 0, -21], palm, 0.36, 0.28);
  rod('concrete', [-3, 0.2, -22.6], [-3, 1.4, -22.6], 0.8, 0.45);
  for (let i = 0; i < 18; i++) { // 每片葉子兩段，外段下垂
    const q = i * 2.4, up = (i % 3) * 0.3, c = Math.cos(q), s = Math.sin(q), r1 = 1.7;
    beam('palm', [palm[0] + c * r1 / 2, palm[1] + 0.25 + up / 2, palm[2] + s * r1 / 2], [r1 + 0.1, 0.06, 0.5], [0, -q, 0.3 + up * 0.5]);
    beam('palm', [palm[0] + c * (r1 + 0.8), palm[1] + 0.2 + up, palm[2] + s * (r1 + 0.8)], [2, 0.05, 0.42], [0, -q, -0.45 + up * 0.4]);
  }

  // 校外街屋：只當背景，不能走過去
  const house = (x0, x1, z0, z1, h, k, face) => {
    box(`house${k % 4 + 1}`, x0, x1, 0, h, z0, z1, false);
    for (let y = 1; y + 2 < h; y += 3.2) {
      if (face === 's') box('window', x0 + 0.6, x1 - 0.6, y, y + 1.5, z1, z1 + 0.06, false);
      if (face === 'n') box('window', x0 + 0.6, x1 - 0.6, y, y + 1.5, z0 - 0.06, z0, false);
      if (face === 'w') box('window', x0 - 0.06, x0, y, y + 1.5, z0 + 0.6, z1 - 0.6, false);
      if (face === 'e') box('window', x1, x1 + 0.06, y, y + 1.5, z0 + 0.6, z1 - 0.6, false);
    }
  };
  for (let i = 0; i < 26; i++) {
    const h = 6.6 + (i * 7 % 3) * 3.2, d = 11 + (i * 5 % 4) * 2;
    if (i < 13 || i > 17) house(-82 + i * 6.2, -76.2 + i * 6.2, -53 - d, -53, h, i, 's');
    house(-82 + i * 6.2, -76.2 + i * 6.2, 155, 155 + d, h, i + 1, 'n');
    if (i > 9) house(110, 110 + d, -36 + i * 7, -29.6 + i * 7, h, i + 2, 'w');
    if (i > 8 && i < 22) house(-84 - d, -84, -40 + i * 7, -33.6 + i * 7, h, i + 3, 'e');
  }

  // 樹：固定亂數，每次載入位置都一樣
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const grove = (x0, x1, z0, z1, gap) => {
    for (let x = x0; x <= x1; x += gap) for (let z = z0; z <= z1; z += gap) {
      trees.push([x + (rnd() - 0.5) * gap * 0.4, z + (rnd() - 0.5) * gap * 0.4, 0.85 + rnd() * 0.5]);
    }
  };
  grove(-60, -20, -20, -12, 7); grove(18, 56, -28, -26, 7); grove(31, 56, -19, -18, 7); grove(-69, -69, -20, 36, 6.5); grove(-70, -70, 66, 74, 7);
  grove(-56, -20, 42, 42, 6); grove(-10, 14, 44, 44, 6); grove(30, 60, 47, 47, 5); grove(-20, 13, 60, 67, 7);
  grove(86.3, 86.3, -5, 80, 7); grove(-70, 20, 130, 130, 6.5); grove(25, 25, 92, 128, 7); grove(35.5, 35.5, 92, 128, 7);
  for (const [x, z, s] of trees) box('trunk', x - 0.2, x + 0.2, 0, 2.6 * s, z - 0.2, z + 0.2);

  return { rooms, boxes, beams, rods, polys, arcs, arches, signs, trees, tracks };
}

// 地點：area 是平面範圍 [x0, x1, z0, z1]；spawn 是傳送點 [x, z, 朝向]，朝向 0 = 往北看。
export const PLACES = [
  { name: '校門廣場', area: [-16, 13.5, -33, -7.5], spawn: [-1, -29, Math.PI] },
  { name: '前棟大樓', area: [-63, 62, -8.2, 6.5], floors: true, spawn: [0, 5, 0] },
  { name: '中棟大樓', area: [-15.5, 16.3, 6.5, 40], floors: true, spawn: [-14, 12, Math.PI] },
  { name: '後棟大樓', area: [-62.5, -15.5, 22, 36], floors: true, spawn: [-30, 23.5, Math.PI / 2] },
  { name: '中庭', area: [-62.5, -15.5, 6.5, 22], spawn: [-45, 14, -Math.PI / 2] },
  { name: '風雨球場（羽球館）', area: [23.5, 61, 19, 40.5], spawn: [56, 30, Math.PI / 2] },
  { name: 'AI 中心', area: [57, 89, -33, -11], spawn: [66, -15, -0.75] },
  { name: '籃球場', area: [-62, -31.5, 50, 77], spawn: [-46.7, 75, 0] },
  { name: '兒童遊戲區', area: [-26, 19, 48, 72], spawn: [-8, 59, 0.7] },
  { name: '司令台', area: [-19.5, -5.5, 72, 81.5], spawn: [-12.5, 92, 0] },
  { name: '草地', area: [31, 74, 52, 82.5], spawn: [52, 78, 0] },
  { name: '操場', area: [-69, 36, 81.5, 127], spawn: [-22, 118, 0] },
  { name: '兒童遊戲區（正門旁）', area: [16, 26, -20, -12] },
  { name: '幼兒園遊戲區', area: [-75, -68, 43, 63], spawn: [-70, 64, 0] },
  { name: '車棚', area: [-76, -72, -12.5, 38.5], spawn: [-71.5, -14, Math.PI + 0.3] },
  { name: '中央廚房（非開放區域）', area: [40, 89, 83.2, 134] },
];

export function placeAt(x, y, z, rooms = []) {
  const p = PLACES.find(({ area: [x0, x1, z0, z1] }) => x >= x0 && x <= x1 && z >= z0 && z <= z1);
  if (!p) return '和仁國小校園';
  if (!p.floors) return p.name;
  const r = rooms.find(q => x >= q.x0 && x <= q.x1 && z >= q.z0 && z <= q.z1 && y > q.y - 0.3 && y < q.y + 3);
  return `${p.name} ${Math.max(1, Math.floor((y - FLOOR0 + 0.4) / FLOOR_H) + 1)} 樓${r ? '｜' + r.name : ''}`;
}
