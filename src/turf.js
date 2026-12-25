// 哪裡長草：純資料，不依賴 three.js，才能在 Node 裡測試
// 草地分布圖：每 25 公分一格，0 不長草，其餘是草色的編號
export const TURF = { x0: -84, z0: -58, cell: 0.25, nx: 744, nz: 768 }, TURFS = ['garden', 'lawn', 'grass'];
export function turfMap({ boxes, polys, tracks, pits = [], groundHole }) {
  const { x0, z0, cell, nx, nz } = TURF, map = new Uint8Array(nx * nz).fill(3), put = (a, b, c, d, v, inside) => {
    for (let k = Math.max(0, Math.floor((c - z0) / cell)); k < Math.min(nz, Math.ceil((d - z0) / cell)); k++) for (let i = Math.max(0, Math.floor((a - x0) / cell)); i < Math.min(nx, Math.ceil((b - x0) / cell)); i++) if (!inside || inside(x0 + (i + 0.5) * cell, z0 + (k + 0.5) * cell)) map[k * nx + i] = v;
  };
  const flat = boxes.filter(b => b.color && b.y0 < 0.15 && b.y1 > -0.05).map(b => ({ y: b.y1, color: b.color, run: v => put(b.x0, b.x1, b.z0, b.z1, v) }));
  for (const { points: P, color, y0, y1 } of polys) { const y = Math.max(...[y1].flat()); if (Math.min(...[y0].flat()) > 0.15 || y < -0.05) continue;
    const xs = P.map(p => p[0]), zs = P.map(p => p[1]); flat.push({ y, color, run: v => put(Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs), v, (x, z) => { let on = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) on = !on; return on; }) }); }
  for (const f of flat.sort((a, b) => a.y - b.y)) f.run(f.y < 0.12 ? TURFS.indexOf(f.color) + 1 : 0); // 由低往高蓋
  for (const { cx, cz, half, outer, inner } of tracks) put(cx - half - outer, cx + half + outer, cz - outer, cz + outer, 0, (x, z) => { const r = Math.hypot(Math.max(0, Math.abs(x - cx) - half), z - cz); return r < outer && r > inner - 0.8; });
  // 只長在露天的草地上：地下室與樓梯井挖空的地方、頭上有樓板或屋頂的地方都不長
  const within = (P, x, z) => { let on = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) on = !on; return on; };
  for (const [a, b, c, d] of pits) put(a - 0.3, b + 0.3, c - 0.3, d + 0.3, 0);
  if (groundHole) { const xs = groundHole.map(p => p[0]), zs = groundHole.map(p => p[1]); put(Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs), 0, (x, z) => within(groundHole, x, z)); }
  for (const b of boxes) if (b.color && b.y1 > 0.12 && b.y0 < 16 && Math.min(b.x1 - b.x0, b.z1 - b.z0) > (b.y0 > 0.5 ? 0.9 : 0.3)) put(b.x0, b.x1, b.z0, b.z1, 0);
  for (const { points: P, y1 } of polys) if (Math.max(...[y1].flat()) > 0.12) { const xs = P.map(p => p[0]), zs = P.map(p => p[1]); put(Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs), 0, (x, z) => within(P, x, z)); }
  return map;
}
