import test from 'node:test';
import assert from 'node:assert/strict';
import { buildWorld } from '../src/world.js';
import { ROADS, ROAD_Y, area, rounded, triangles } from '../src/roads.js';

const world = buildWorld(), low = p => Math.max(...[p.y1].flat()) < 0.3;
const inside = (P, x, z) => { let on = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) on = !on; return on; };

test('路面沒有用方塊拼，而且全校同一個高度', () => {
  assert.deepEqual(world.boxes.filter(b => b.color === 'asphalt' && b.y1 < 0.3 && b.y1 > -0.1 && (b.x1 - b.x0) * (b.z1 - b.z0) > 2), []);
  assert.deepEqual(world.beams.filter(b => b.color === 'asphalt' && b.size[0] * b.size[2] > 2), []);
  for (const p of world.polys) if (p.color === 'asphalt' && low(p) && p.points.length === 3) assert.equal(p.y1, ROAD_Y);
});

test('路面的三角形剛好鋪滿外框：沒有洞，也沒有重疊', () => {
  for (const [name, points] of Object.entries(ROADS)) { const P = rounded(points), sum = triangles(P).reduce((t, q) => t + area(q), 0); assert.ok(Math.abs(sum - Math.abs(area(P))) < 0.01, name); }
});

test('沒有草地、泥土或其他鋪面蓋在路面上', () => {
  const roads = Object.values(ROADS).map(rounded), bad = [], lay = /^(lawn|garden|grass|soil|plaza|paving|pebble|stepDark|grassBlock|brickPath)$/;
  for (let x = -79; x < 104; x += 0.5) for (let z = -55; z < 150; z += 0.5) if (roads.some(P => inside(P, x, z))) {
    for (const b of world.boxes) if (lay.test(b.color) && b.y1 > ROAD_Y - 0.004 && b.y1 < 0.3 && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) bad.push([b.color, x, z]);
    for (const p of world.polys) if (lay.test(p.color) && low(p) && Math.max(...[p.y1].flat()) > ROAD_Y - 0.004 && inside(p.points, x, z)) bad.push([p.color, x, z]);
  }
  assert.deepEqual(bad.slice(0, 8), []);
});
