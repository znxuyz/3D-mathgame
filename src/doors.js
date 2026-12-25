// 可以開關的門。門是資料：鉸鏈位置、關上時的方向、往哪一側開、樣式；畫面與碰撞都由這裡的狀態決定。
// 門片座標：a 由鉸鏈往門邊、h 往上、b 是厚度方向。
const REACH = 2.6, BODY = 0.3;

// dir：關上時由鉸鏈指向門邊的單位向量；into：往哪一側開；swing：打開的角度；slide：拉門改用平移距離
// pair：同名的門一起開關；open：一開始的狀態（預設打開，和照片一樣）
export function addDoor(world, { x, z, y, w, h, dir, into = [0, 0], swing = 1.5, slide = 0, style, pair, open = true }) {
  const [ux, uz] = dir, base = Math.atan2(-uz, ux);
  const side = Math.sign(-Math.sin(base) * into[0] - Math.cos(base) * into[1]) || 1;
  // 關上時擋路的方塊；斜的門（AI 中心）切成一小段一小段
  const straight = Math.abs(ux * uz) < 1e-6, n = straight ? 1 : Math.ceil(w / 0.15), boxes = [];
  for (let i = 0; i < n; i++) {
    const p = [x + ux * w * i / n, z + uz * w * i / n], q = [x + ux * w * (i + 1) / n, z + uz * w * (i + 1) / n];
    boxes.push({ color: null, solid: true, off: open, x0: Math.min(p[0], q[0]) - 0.05, x1: Math.max(p[0], q[0]) + 0.05, y0: y, y1: y + h, z0: Math.min(p[1], q[1]) - 0.05, z1: Math.max(p[1], q[1]) + 0.05 });
  }
  world.boxes.push(...boxes);
  const door = { x, z, y, w, h, ux, uz, base, turn: side * swing, slide, style, pair, open, boxes, t: open ? 1 : 0 };
  world.doors.push(door);
  return door;
}

// t：0 關、1 開。回傳鉸鏈位置與水平轉角
export const pose = ({ x, z, ux, uz, base, turn, slide }, t) => slide ? [x + ux * slide * t, z + uz * slide * t, base] : [x, z, base + turn * t];

const partners = (doors, door) => door.pair ? doors.filter(d => d.pair === door.pair) : [door];

// 開或關；有人站在門口時關不起來，回傳 false
export function toggle(doors, door, p) {
  const list = partners(doors, door), open = !door.open;
  const inWay = b => p.x + BODY > b.x0 && p.x - BODY < b.x1 && p.z + BODY > b.z0 && p.z - BODY < b.z1 && p.y + 1.65 > b.y0 && p.y < b.y1;
  if (!open && list.some(d => d.boxes.some(inWay))) return false;
  for (const d of list) { d.open = open; for (const b of d.boxes) b.off = open; }
  return true;
}

// 面前搆得到的門：看門口中央，也看已經打開的門片
export function doorAhead(doors, p, yaw) {
  let best = null, score = Infinity;
  for (const d of doors) {
    if (Math.abs(d.y - p.y) > 0.6 || Math.abs(d.x - p.x) > 4 || Math.abs(d.z - p.z) > 4) continue;
    const [ox, oz, r] = pose(d, d.open ? 1 : 0);
    for (const [cx, cz] of [[d.x + d.ux * d.w / 2, d.z + d.uz * d.w / 2], [ox + Math.cos(r) * d.w / 2, oz - Math.sin(r) * d.w / 2]]) {
      const dx = cx - p.x, dz = cz - p.z, far = Math.hypot(dx, dz), facing = far < 0.5 ? 0.6 : -(dx * Math.sin(yaw) + dz * Math.cos(yaw)) / far;
      if (far > REACH || facing < 0.55) continue;
      const s = far + (1 - facing) * 3;
      if (s < score) { score = s; best = d; }
    }
  }
  return best;
}

// 各種門片的零件：[顏色, a0, a1, h0, h1, b0, b1]
export function leaf({ style, w, h }) {
  const T = 0.022, out = [], P = (c, a0, a1, h0, h1, t = T) => out.push([c, a0, a1, h0, h1, -t, t]);
  const frame = (c, k, rails, t = T) => { P(c, 0, k, 0.02, h, t); P(c, w - k, w, 0.02, h, t); for (const [p, q] of rails) P(c, k, w - k, p, q, t); };
  const knob = (c = 'dark', at = 1) => { const a = w - 0.1; P(c, a, a + 0.035, at - 0.07, at + 0.07, 0.05); P(c, a - 0.09, a + 0.035, at - 0.01, at + 0.012, 0.065); };
  if (style === 'class') { // 教室鋁門：上半淺藍色霧面
    P('shutter', 0, w, 0.02, h); P('paleBlue', 0.12, w - 0.12, 1, h - 0.1, 0.028); for (const k of [0.3, 0.62]) P('steel', 0.12, w - 0.12, k, k + 0.012, 0.027); knob('dark', 0.95);
  } else if (style === 'steel') { // 不鏽鋼門：下方小窗、上方霧面玻璃
    P('shutter', 0, w, 0.02, h); P('window', 0.12, w - 0.12, 0.2, 0.85, 0.028); P('frostGrey', 0.12, w - 0.12, 1.15, h - 0.1, 0.028); knob('dark', 1);
  } else if (style === 'glass') { // 酒紅色框的玻璃門
    frame('maroon', 0.06, [[0.02, 0.09], [1, 1.07], [h - 0.07, h]]); P('glass', 0.06, w - 0.06, 0.09, h - 0.07, 0.006);
    for (let a = 0.165; a < w - 0.08; a += 0.105) P('steel', a, a + 0.008, 0.09, h - 0.07, 0.011); knob('steel', 1.15);
  } else if (style === 'grid') { // 方格玻璃門
    frame('shutter', 0.07, [[0.02, 0.14], [0.9, 1.12], [h - 0.08, h]]); P('glass', 0.07, w - 0.07, 0.14, h - 0.08, 0.006);
    for (let a = 0.17; a < w - 0.1; a += 0.12) P('steel', a, a + 0.01, 0.14, h - 0.08, 0.011); for (let k = 0.24; k < h - 0.1; k += 0.12) if (k < 0.9 || k > 1.12) P('steel', 0.07, w - 0.07, k, k + 0.01, 0.011); knob('dark', 1);
  } else if (style === 'office') { // 隔間牆上的門：下半鐵板、上半玻璃
    frame('steelCream', 0.08, [[0.02, 1], [h - 0.1, h]]); P('glass', 0.08, w - 0.08, 1, h - 0.1, 0.006); P('steel', 0.12, w - 0.12, 0.2, 0.86, 0.026); knob('dark', 1.02);
  } else if (style === 'ai') { // AI 中心：白框霧面玻璃
    frame('white', 0.055, [[0, 0.07], [0.7, 0.77], [1.3, 1.37], [1.75, 1.82], [h - 0.07, h]], 0.03); P('frostGrey', 0.055, w - 0.055, 0.07, h - 0.07, 0.01); P('steel', w - 0.12, w - 0.085, 0.85, 1.45, 0.07);
  } else if (style === 'slide') { // 資科程創教室的拉門
    frame('white', 0.06, [[0.02, 0.07], [0.62, 0.69], [1.95, 2.02], [h - 0.06, h]], 0.03); P('frosted', 0.06, w - 0.06, 0.07, 1.95, 0.01); P('glass', 0.06, w - 0.06, 2.02, h - 0.06, 0.01); P('steel', w - 0.045, w - 0.02, 0.95, 1.25, 0.036);
  } else if (style === 'entry') { // 大辦公室正門的玻璃拉門
    frame('steel', 0.05, [[0.02, 0.09], [h - 0.06, h]], 0.025); P('glass', 0.05, w - 0.05, 0.09, h - 0.06, 0.006); for (let a = 0.15; a < w - 0.08; a += 0.1) P('white', a, a + 0.012, 0.1, h - 0.07, 0.011); P('maroon', 0.1, w - 0.1, 1.05, 1.25, 0.018);
  } else if (style === 'iron') { // 地下室出口的黑色鐵門
    P('screen', 0, w, 0.02, h); for (const [p, q] of [[0.15, 0.95], [1.1, h - 0.12]]) P('dark', 0.09, w - 0.09, p, q, 0.027); knob('steel', 1.02);
  } else if (style === 'lift') { // 電梯門：不鏽鋼，對開
    P('shutter', 0, w, 0.005, h); P('steel', 0.06, 0.075, 0.1, h - 0.1, 0.024); P('dark', w - 0.008, w - 0.001, 0.005, h - 0.005, 0.0235);
  } else { P('white', 0, w, 0.02, h); P('steel', 0.08, w - 0.08, 0.1, 0.14, 0.026); knob('dark', 1); } // 素面白門
  return out;
}
