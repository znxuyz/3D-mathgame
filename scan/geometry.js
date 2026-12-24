// 房間掃描的計算：只用手機角度與離地高度，不碰畫面內容。
// 世界座標：掃描者站在原點，x、y 是水平面，z 往上，單位公尺。

const rad = d => d * Math.PI / 180;

// deviceorientation 的三個角度 → 後鏡頭指向的單位向量
export function direction(alpha, beta, gamma) {
  const a = rad(alpha), b = rad(beta), g = rad(gamma);
  return [
    -(Math.cos(a) * Math.sin(g) + Math.sin(a) * Math.sin(b) * Math.cos(g)),
    -(Math.sin(a) * Math.sin(g) - Math.cos(a) * Math.sin(b) * Math.cos(g)),
    -(Math.cos(b) * Math.cos(g)),
  ];
}

export function average(dirs) {
  const s = [0, 1, 2].map(i => dirs.reduce((t, d) => t + d[i], 0)), n = Math.hypot(...s);
  return s.map(v => v / n);
}

// 準星對著地板上的點：由俯角推算位置。太接近水平時誤差過大，回傳 null
export function floorPoint(dir, eye) {
  if (dir[2] > -0.08) return null;
  const t = eye / -dir[2];
  return [dir[0] * t, dir[1] * t];
}

// 由原點沿 dir 前進，最先碰到哪一面牆
export function wallHit(dir, corners) {
  let best = null;
  corners.forEach((a, i) => {
    const b = corners[(i + 1) % corners.length], ex = b[0] - a[0], ey = b[1] - a[1];
    const det = ex * dir[1] - ey * dir[0];
    if (Math.abs(det) < 1e-9) return;
    const t = (ex * a[1] - ey * a[0]) / det;         // 射線參數
    const s = (dir[0] * a[1] - dir[1] * a[0]) / det; // 牆上的比例位置
    if (t > 0 && s >= -0.02 && s <= 1.02 && (!best || t < best.t)) best = { wall: i, t, at: s * Math.hypot(ex, ey), rise: dir[2] * t };
  });
  return best;
}

// 手機的方位角會慢慢飄移。最後再瞄一次第一個牆角（check），把差距依時間平均分攤回每個標記
const yaw = d => Math.atan2(d[1], d[0]);
const turn = (d, a) => [d[0] * Math.cos(a) - d[1] * Math.sin(a), d[0] * Math.sin(a) + d[1] * Math.cos(a), d[2]];
export function drift(marks) {
  const first = marks.find(m => m.kind === 'corner'), check = marks.findLast(m => m.kind === 'check');
  if (!first || !check || !(check.t > first.t)) return null;
  const e = yaw(check.dirs[0]) - yaw(first.dirs[0]);
  return { angle: Math.atan2(Math.sin(e), Math.cos(e)), from: first.t, span: check.t - first.t };
}
function undrift(marks) {
  const e = drift(marks);
  return e ? marks.map(m => ({ ...m, dirs: m.dirs.map(d => turn(d, -e.angle * Math.max(0, (m.t - e.from) / e.span))) })) : marks;
}

// 把牆修成互相垂直。牆不是一橫一直交錯（例如有斜牆）時回傳 null
export function squareUp(corners) {
  const n = corners.length;
  if (n < 4 || n % 2) return null;
  let sx = 0, sy = 0; // 以牆長加權，找出整間教室的主方向
  corners.forEach((a, i) => { const b = corners[(i + 1) % n], q = 4 * Math.atan2(b[1] - a[1], b[0] - a[0]), L = Math.hypot(b[0] - a[0], b[1] - a[1]); sx += L * Math.cos(q); sy += L * Math.sin(q); });
  const main = Math.atan2(sy, sx) / 4, pts = corners.map(([x, y]) => turn([x, y, 0], -main));
  const flat = [], level = [];
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n], dx = Math.abs(b[0] - a[0]), dy = Math.abs(b[1] - a[1]);
    if (Math.min(dx, dy) > Math.max(dx, dy) * 0.36) return null; // 偏超過約 20 度，視為真的斜牆
    flat[i] = dx > dy; level[i] = flat[i] ? (a[1] + b[1]) / 2 : (a[0] + b[0]) / 2;
  }
  if (flat.some((f, i) => f === flat[(i + 1) % n])) return null;
  return pts.map((_, i) => { const j = (i + n - 1) % n; return turn(flat[i] ? [level[j], level[i], 0] : [level[i], level[j], 0], main).slice(0, 2); });
}

const round = v => Math.round(v * 100) / 100;

// 把標記轉成平面圖。marks：{ kind, dirs: [方向...], label }
export function build({ eye, marks: raw, square = false }) {
  const marks = undrift(raw);
  let corners = marks.filter(m => m.kind === 'corner').map(m => floorPoint(m.dirs[0], eye)).filter(Boolean);
  if (square) corners = squareUp(corners) ?? corners;
  const walls = corners.map((a, i) => {
    const b = corners[(i + 1) % corners.length];
    return Math.hypot(b[0] - a[0], b[1] - a[1]);
  });
  const closed = corners.length >= 3;
  const area = closed ? Math.abs(corners.reduce((s, a, i) => { const b = corners[(i + 1) % corners.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2 : 0;
  const openings = [], items = [], heights = [];
  for (const m of marks) {
    if (m.kind === 'item') { const p = floorPoint(m.dirs[0], eye); if (p) items.push({ label: m.label, x: round(p[0]), y: round(p[1]) }); }
    if (!closed) continue;
    if (m.kind === 'ceiling') { const h = wallHit(m.dirs[0], corners); if (h) heights.push(eye + h.rise); }
    if (m.kind === 'door' || m.kind === 'window') {
      const [p, q] = m.dirs.map(d => wallHit(d, corners));
      if (!p || !q || p.wall !== q.wall) { openings.push({ kind: m.kind, error: '兩個點不在同一面牆' }); continue; }
      const o = { kind: m.kind, wall: p.wall, from: round(Math.min(p.at, q.at)), to: round(Math.max(p.at, q.at)) };
      if (m.kind === 'window') o.bottom = round(eye + Math.min(p.rise, q.rise));
      if (m.kind === 'window' || Math.max(p.rise, q.rise) > 0) { o.top = round(eye + Math.max(p.rise, q.rise)); }
      openings.push(o);
    }
  }
  return {
    corners: corners.map(c => c.map(round)), walls: walls.map(round), area: round(area),
    height: heights.length ? round(heights.reduce((a, b) => a + b) / heights.length) : null, openings, items,
  };
}

// 知道其中一面牆的實際長度時，用它校正手機高度，整張圖會等比例修正
export const calibrate = (eye, measured, actual) => eye * actual / measured;
