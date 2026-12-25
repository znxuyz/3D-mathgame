// 玩家與方塊碰撞。玩家是直立長方體，可以自動跨上 0.35 公尺以內的台階。
const RADIUS = 0.28, HEIGHT = 1.65, STEP = 0.35, CELL = 5, EPS = 1e-4;
export const EYE = 1.5;

// pits：地下室的範圍 [x0, x1, z0, z1]，那裡的地面不是 y = 0
export function createPhysics(boxes, pits = []) {
  const low = (x, z) => pits.some(q => x >= q[0] && x <= q[1] && z >= q[2] && z <= q[3]) ? -Infinity : 0;
  const grid = new Map();
  const cell = v => Math.floor(v / CELL);
  for (const b of boxes) {
    if (!b.solid) continue;
    for (let i = cell(b.x0); i <= cell(b.x1); i++) for (let j = cell(b.z0); j <= cell(b.z1); j++) {
      const k = i + ',' + j;
      grid.has(k) ? grid.get(k).push(b) : grid.set(k, [b]);
    }
  }
  const hits = (x, y, z) => {
    const out = [];
    for (let i = cell(x - RADIUS); i <= cell(x + RADIUS); i++) for (let j = cell(z - RADIUS); j <= cell(z + RADIUS); j++) {
      for (const b of grid.get(i + ',' + j) ?? []) {
        if (b.off) continue; // 打開的門
        if (x + RADIUS > b.x0 && x - RADIUS < b.x1 && z + RADIUS > b.z0 && z - RADIUS < b.z1 &&
          y + HEIGHT > b.y0 + EPS && y < b.y1 - EPS) out.push(b);
      }
    }
    return out;
  };

  function slide(p, dx, dz) {
    const x = p.x + dx, z = p.z + dz, h = hits(x, p.y, z);
    if (h.length) {
      const top = Math.max(...h.map(b => b.y1));
      if (!p.grounded || top - p.y > STEP || hits(x, top, z).length) return;
      p.y = top;
    }
    p.x = x; p.z = z;
  }

  // vx、vz：想要的水平速度（公尺／秒）
  function step(p, vx, vz, jump, dt) {
    const n = Math.max(1, Math.ceil(Math.hypot(vx, vz) * dt / 0.12));
    for (let i = 0; i < n; i++) { slide(p, vx * dt / n, 0); slide(p, 0, vz * dt / n); }
    if (jump && p.grounded) { p.vy = 5; p.grounded = false; }
    const wasGrounded = p.grounded;
    p.vy = Math.max(p.vy - 14 * dt, -30);
    // 下樓梯時貼著台階走，不要一格一格彈跳
    const drop = wasGrounded && p.vy <= 0 ? STEP : 0;
    const m = Math.max(1, Math.ceil(Math.abs(p.vy * dt) / 0.2));
    p.grounded = false;
    const base = low(p.x, p.z);
    for (let i = 0; i < m && !p.grounded; i++) {
      const y = p.y + p.vy * dt / m, h = hits(p.x, y, p.z);
      if (h.length && p.vy > 0) { p.vy = 0; break; }
      if (h.length || y <= base) {
        p.y = Math.max(base, ...h.map(b => b.y1)); p.vy = 0; p.grounded = true;
      } else p.y = y;
    }
    if (!p.grounded && drop) {
      const h = hits(p.x, p.y - drop, p.z), top = Math.max(p.y - drop <= base ? base : -Infinity, ...h.map(b => b.y1));
      if (top > -Infinity && top <= p.y) { p.y = top; p.vy = 0; p.grounded = true; }
    }
    return p;
  }
  return { step, hits };
}

export const createPlayer = (x, z, y = 0.4) => ({ x, y, z, vy: 0, grounded: false });
