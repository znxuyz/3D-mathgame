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

const round = v => Math.round(v * 100) / 100;

// 把標記轉成平面圖。marks：{ kind, dirs: [方向...], label }
export function build({ eye, marks }) {
  const corners = marks.filter(m => m.kind === 'corner').map(m => floorPoint(m.dirs[0], eye)).filter(Boolean);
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
      if (m.kind === 'window') { o.bottom = round(eye + Math.min(p.rise, q.rise)); o.top = round(eye + Math.max(p.rise, q.rise)); }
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
