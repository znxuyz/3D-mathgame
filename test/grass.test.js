import test from 'node:test';
import assert from 'node:assert/strict';
import { buildWorld } from '../src/world.js';
import { turfMap, TURF } from '../src/turf.js';

const world = buildWorld(), map = turfMap(world), at = (x, z) => map[Math.floor((z - TURF.z0) / TURF.cell) * TURF.nx + Math.floor((x - TURF.x0) / TURF.cell)];

test('草不長在地下室、樓梯井，也不長在室內、走廊與屋簷下', () => {
  for (const [a, b, c, d] of world.pits) for (let x = a; x <= b; x += 0.2) for (let z = c; z <= d; z += 0.2) assert.equal(at(x, z), 0, `地下室 ${x},${z}`);
  for (const r of world.rooms) if (r.y < 1) for (let x = r.x0; x < r.x1; x += 0.4) for (let z = r.z0; z < r.z1; z += 0.4) assert.equal(at(x, z), 0, `${r.name} ${x},${z}`);
  for (const b of world.boxes) if (b.color === 'slab' && b.x1 - b.x0 > 1 && b.z1 - b.z0 > 1) for (let x = b.x0 + 0.3; x < b.x1; x += 0.5) for (let z = b.z0 + 0.3; z < b.z1; z += 0.5) assert.equal(at(x, z), 0, `樓板下 ${x},${z}`);
});

test('戶外的草地仍然有草', () => {
  let n = 0; for (const v of map) if (v) n++; assert.ok(n * TURF.cell ** 2 > 3000, `${n * TURF.cell ** 2} 平方公尺`);
});
