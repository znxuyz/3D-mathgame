// 矮牆的接縫：二、三樓從走廊往外「灌水」，只有看得到的牆擋得住；流得到戶外的半空中，就是有一處沒接好。
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildWorld, FLOOR0, FLOOR_H } from '../src/world.js';

const C = 0.04, X0 = -66, Z0 = -12, NX = Math.round(132 / C), NZ = Math.round(58 / C);
const world = buildWorld();

// 回傳漏出去的位置（沒有就是空陣列）
export function leaks(w, y, seeds) {
  const wall = new Uint8Array(NX * NZ), floor = new Uint8Array(NX * NZ), seen = new Uint8Array(NX * NZ), h = y + 0.55;
  const fill = (map, x0, x1, z0, z1) => { // 只填中心點落在範圍內的格子；太薄的牆至少填一格
    const at = (a, b, o) => { const i = Math.ceil((a - o) / C - 0.5), j = Math.floor((b - o) / C - 0.5); return i > j ? [Math.floor(((a + b) / 2 - o) / C), Math.floor(((a + b) / 2 - o) / C)] : [i, j]; };
    const [i0, i1] = at(x0, x1, X0), [j0, j1] = at(z0, z1, Z0);
    for (let j = Math.max(0, j0); j <= Math.min(NZ - 1, j1); j++) map.fill(1, j * NX + Math.max(0, i0), j * NX + Math.max(0, Math.min(NX, i1 + 1)));
  };
  const under = (lo, hi) => lo < h && hi > h, ground = top => top > y - 0.75 && top < y + 0.42;
  for (const b of w.boxes) {
    if (b.color && under(b.y0, b.y1)) fill(wall, b.x0, b.x1, b.z0, b.z1);
    if (b.solid && ground(b.y1)) fill(floor, b.x0 - 0.04, b.x1 + 0.04, b.z0 - 0.04, b.z1 + 0.04);
  }
  for (const d of w.doors) if (under(d.y, d.y + d.h)) { const p = d.x + d.ux * d.w, q = d.z + d.uz * d.w; fill(wall, Math.min(d.x, p) - 0.04, Math.max(d.x, p) + 0.04, Math.min(d.z, q) - 0.04, Math.max(d.z, q) + 0.04); }
  for (const a of w.arches) if (under(a.y0, a.y1)) fill(wall, a.x - a.width / 2, a.x + a.width / 2, a.z, a.z + a.depth);
  for (const a of w.arcs) if (under(a.y0, a.y1)) for (let q = a.from; q <= a.to; q += 0.015 / a.r) { const x = a.x + a.r * Math.sin(q), z = a.z + a.r * Math.cos(q); fill(wall, x - 0.03, x + 0.03, z - 0.03, z + 0.03); }
  for (const p of w.polys) {
    const lo = Math.min(...[p.y0].flat()), hi = Math.max(...[p.y1].flat()), map = under(lo, hi) ? wall : ground(hi) ? floor : null;
    if (!map) continue;
    const zs = p.points.map(q => q[1]);
    for (let z = Math.min(...zs) + C / 2; z < Math.max(...zs); z += C / 2) {
      const cut = p.points.flatMap(([ax, az], i) => { const [bx, bz] = p.points[(i + 1) % p.points.length]; return (az > z) !== (bz > z) ? [ax + (bx - ax) * (z - az) / (bz - az)] : []; });
      if (cut.length > 1) fill(map, Math.min(...cut), Math.max(...cut), z - C / 2, z + C / 2);
    }
  }
  const air = k => !wall[k] && !floor[k], around = k => [k - 1, k + 1, k - NX, k + NX].filter(n => n >= 0 && n < NX * NZ);
  const outside = new Uint8Array(NX * NZ), stack = [0]; outside[0] = 1; // 從校園角落的半空中往內連，樓梯間、挑高不算在內
  while (stack.length) for (const n of around(stack.pop())) if (!outside[n] && air(n)) { outside[n] = 1; stack.push(n); }
  const queue = seeds.map(([x, z]) => Math.floor((z - Z0) / C) * NX + Math.floor((x - X0) / C)), out = [];
  for (const k of queue) { assert.ok(!wall[k] && floor[k], '起點要站在走廊上'); seen[k] = 1; }
  while (queue.length) for (const n of around(queue.pop())) if (!seen[n] && !wall[n]) {
    seen[n] = 1;
    if (outside[n]) out.push([X0 + (n % NX + 0.5) * C, Z0 + (Math.floor(n / NX) + 0.5) * C].map(v => +v.toFixed(2))); else queue.push(n);
  }
  return out;
}

const HALLS = [[-14, 12], [14.8, 12], [-30, 4.6], [30, 4.6]];
test('二、三樓走廊的矮牆全部接在一起，沒有缺口', () => {
  for (const [y, seeds] of [[FLOOR0 + FLOOR_H, [...HALLS, [-30, 19.6]]], [FLOOR0 + 2 * FLOOR_H, HALLS]]) assert.deepEqual(leaks(world, y, seeds).slice(0, 5), [], `高度 ${y} 有缺口`);
});

test('這個檢查真的抓得到缺口', () => { // 拿掉前棟西端的轉角矮牆，就應該漏
  const holed = { ...world, boxes: world.boxes.filter(b => !(b.x0 < -63.05 && b.x1 < -62.4 && b.z0 > 6.4 && b.z0 < 6.6)&& !(b.x0 > -62.9 && b.x0 < -62.8 && b.z0 > 6.4 && b.z0 < 6.45)) };
  const [hit] = leaks(holed, FLOOR0 + FLOOR_H, HALLS);
  assert.ok(hit && Math.abs(hit[0] + 62.7) < 0.5 && Math.abs(hit[1] - 6.6) < 0.5, `${hit}`);
});
