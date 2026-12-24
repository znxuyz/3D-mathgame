// 避免閃爍：兩個同方向的面疊在同一平面（或相距不到 GAP）時，顯示卡分不出前後，畫面就會閃。
// 這裡只調整「畫出來」的方塊，把其中一面往外推 LIFT；碰撞用的方塊不變。
export const GAP = 0.006, LIFT = 0.01;
const AXES = [['x0', 'x1', 'y0', 'y1', 'z0', 'z1'], ['y0', 'y1', 'x0', 'x1', 'z0', 'z1'], ['z0', 'z1', 'x0', 'x1', 'y0', 'y1']];

// 樓板接縫與地底的底面永遠看不到，不必處理
const hiddenBottom = y => y <= 0 || [0.9, 4.5, 8.1].some(f => Math.abs(y - f) < 0.03);

// 找出互相重疊的面。回傳 [外側方塊, 內側方塊, 面的欄位名, 方向]
export function clashes(boxes) {
  const found = [];
  for (const [n0, n1, u0, u1, v0, v1] of AXES) for (const sign of [-1, 1]) {
    const key = sign < 0 ? n0 : n1, area = b => (b[u1] - b[u0]) * (b[v1] - b[v0]);
    const planes = new Map();
    for (const b of boxes) { if (key === 'y0' && hiddenBottom(b.y0)) continue; const k = Math.floor(b[key] / GAP); planes.has(k) ? planes.get(k).push(b) : planes.set(k, [b]); }
    for (const [k, own] of planes) {
      const list = [...own.map(b => [b, true]), ...(planes.get(k + 1) ?? []).map(b => [b, false])].sort((p, q) => p[0][u0] - q[0][u0]);
      for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length && list[j][0][u0] < list[i][0][u1] - 0.005; j++) {
        const [a, mineA] = list[i], [b, mineB] = list[j];
        if (a.color === b.color || !(mineA || mineB) || Math.abs(a[key] - b[key]) >= GAP) continue;
        if (Math.min(a[v1], b[v1]) - Math.max(a[v0], b[v0]) < 0.005 || Math.min(a[u1], b[u1]) - Math.max(a[u0], b[u0]) < 0.005) continue;
        const d = (a[key] - b[key]) * sign; // 正值：a 較靠外。完全同平面時，讓面積較小的（通常是細節）在外側
        const aOut = Math.abs(d) > 1e-6 ? d > 0 : area(a) < area(b);
        found.push(aOut ? [a, b, key, sign] : [b, a, key, sign]);
      }
    }
  }
  return found;
}

export function separate(boxes) {
  const skin = boxes.filter(b => b.color).map(b => ({ ...b }));
  for (let pass = 0; pass < 12; pass++) {
    const list = clashes(skin);
    if (!list.length) break;
    for (const [out, inner, key, sign] of list) if ((out[key] - inner[key]) * sign < LIFT) out[key] = inner[key] + sign * LIFT;
  }
  return skin;
}

// 牌子與彩繪貼在牆上：如果陷進牆面或貼得太近，往外移到牆面前 LIFT 的位置
export function seatSigns(signs, skin) {
  for (const s of signs) {
    const q = Math.round((s.ry ?? 0) / (Math.PI / 2));
    if (s.rx || Math.abs((s.ry ?? 0) - q * Math.PI / 2) > 1e-6) continue;
    const alongX = q % 2 !== 0, sign = [1, 1, -1, -1][(q % 4 + 4) % 4], n = alongX ? 'x' : 'z', u = alongX ? 'z' : 'x', key = n + (sign > 0 ? 1 : 0);
    let best = null;
    for (const b of skin) {
      const d = (s[n] - b[key]) * sign;
      if (d <= -0.06 || d >= LIFT) continue;
      const w = Math.min(b[u + 1], s[u] + s.w / 2) - Math.max(b[u + 0], s[u] - s.w / 2), h = Math.min(b.y1, s.y + s.h / 2) - Math.max(b.y0, s.y - s.h / 2);
      if (w > 0.02 && h > 0.02 && (best === null || (b[key] - best) * sign > 0)) best = b[key];
    }
    if (best !== null) s[n] = best + sign * 0.012;
  }
}
