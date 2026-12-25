import test from 'node:test';
import assert from 'node:assert/strict';
import { EVERY, MISSES, NEAR, decide, gap, roomOf, zone, enough, TINY } from '../src/cull.js';
import { buildWorld } from '../src/world.js';

const far = { inView: true, dist: NEAR + 10, tick: 1 };
test('連續幾次確定被擋住才關掉，一露出來馬上打開', () => {
  const z = zone([0, 1, 0, 1, 0, 1]);
  for (let i = 1; i < MISSES; i++) assert.equal(decide(z, { ...far, seen: false }).show, true);
  assert.equal(decide(z, { ...far, seen: false }).show, false);
  assert.equal(decide(z, { ...far, seen: null }).show, false);
  assert.equal(z.want, true, '關掉的組每一格都要再問');
  assert.equal(decide(z, { ...far, seen: true }).show, true);
});
test('很靠近、或不在畫面裡的組維持顯示，轉頭才不會少東西', () => {
  for (const near of [{ inView: true, dist: 1 }, { inView: false, dist: 50 }]) {
    const z = zone([0, 1, 0, 1, 0, 1]); for (let i = 0; i < MISSES; i++) decide(z, { ...far, seen: false });
    assert.equal(z.show, false); assert.equal(decide(z, { ...near, seen: false, tick: 1 }).show, true);
  }
});
test('看得到的組隔幾格才問一次', () => {
  const z = zone([0, 1, 0, 1, 0, 1]); let n = 0;
  for (let tick = 0; tick < 100; tick++) if (decide(z, { ...far, seen: true, tick }).want) n++;
  assert.ok(n <= 100 / EVERY + MISSES);
});
test('分組：整個在房間裡的才算陳設，跨出牆外的留在外殼', () => {
  const w = buildWorld(), r = w.rooms.find(r => r.name === '102');
  assert.equal(w.rooms[roomOf(w.rooms, [r.x0 + 1, r.x0 + 2, r.y, r.y + 1, r.z0 + 1, r.z0 + 2])], r);
  assert.equal(roomOf(w.rooms, [r.x0 - 1, r.x0 + 2, r.y, r.y + 1, r.z0 + 1, r.z0 + 2]), -1);
  assert.equal(gap([0, 1, 0, 1, 0, 1], { x: 4, y: 0.5, z: 5 }), 5);
});

test('立體草只長在草地上，不會長進校舍、跑道與鋪面', async () => {
  const { TURF, turfMap } = await import('../src/turf.js'), map = turfMap(buildWorld()), at = (x, z) => map[Math.floor((z - TURF.z0) / TURF.cell) * TURF.nx + Math.floor((x - TURF.x0) / TURF.cell)];
  for (const [x, z] of [[-10, 70], [40, 60]]) assert.ok(at(x, z) > 0, `${x},${z}`);
  for (const [x, z] of [[-40, 0], [0, 20], [40, 30], [-25, 85], [-20, 104], [0, -20], [2.2, 104 - 22.4 + 3]]) assert.equal(at(x, z), 0, `${x},${z}`);
});

test('遠處只略過小到看不清楚的零件，走近就全部補齊', () => {
  const sizes = Float32Array.from([2, 1, 0.5, 0.2, 0.1, 0.05, 0.02]);
  assert.equal(enough(sizes, 0), 7); assert.equal(enough(sizes, 4), 7);
  for (const d of [8, 15, 30, 55]) { const n = enough(sizes, d); assert.ok(sizes.slice(0, n).every(v => v >= d * TINY) && sizes.slice(n).every(v => v < d * TINY)); }
  assert.equal(enough(new Float32Array(), 10), 0);
});
