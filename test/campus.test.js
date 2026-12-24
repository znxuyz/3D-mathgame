import test from 'node:test';
import assert from 'node:assert/strict';
import { buildWorld, PLACES, placeAt, FLOOR0, FLOOR_H } from '../src/world.js';
import { createPhysics, createPlayer } from '../src/physics.js';

const physics = createPhysics(buildWorld().boxes);
const near = (a, b, eps = 0.15) => assert.ok(Math.abs(a - b) < eps, `${a} 應接近 ${b}`);
const level = n => FLOOR0 + (n - 1) * FLOOR_H;

// 照路線點走，走不到就失敗
function walk(p, points) {
  for (const [x, z] of points) {
    for (let i = 0; Math.hypot(x - p.x, z - p.z) > 0.15; i++) {
      assert.ok(i < 3000, `走不到 (${x}, ${z})，停在 (${p.x.toFixed(1)}, ${p.y.toFixed(1)}, ${p.z.toFixed(1)})`);
      const d = Math.hypot(x - p.x, z - p.z), v = Math.min(4, d * 60);
      physics.step(p, (x - p.x) / d * v, (z - p.z) / d * v, false, 1 / 60);
    }
  }
  return p;
}
const blocked = (p, pts) => assert.throws(() => walk(p, pts), /走不到/);

// 前棟西側樓梯：1→2 樓走內側，2→3 樓走外側
const FRONT_UP2 = [[-62.3, 5], [-62.3, -0.2], [-55.2, -0.2], [-55.2, 5]];
const FRONT_UP3 = [[-62.3, 5], [-62.3, 2.3], [-55.2, 2.3], [-55.2, 5]];

test('從校門穿過穿堂，走到中庭', () => {
  walk(createPlayer(-2, -30), [[0, -10], [0, 5], [-14, 5], [-20, 10], [-30, 12]]);
});

test('前棟與中棟：三個樓層都有走廊互通', () => {
  const p = createPlayer(-50, 5);
  for (const floor of [1, 2, 3]) {
    if (floor > 1) walk(p, floor === 2 ? FRONT_UP2 : FRONT_UP3);
    walk(p, [[-14, 5], [-14, 38]]);
    near(p.y, level(floor));
    walk(p, [[-14, 5], [14.8, 5], [14.8, 38]]);
    near(p.y, level(floor));
    walk(p, [[14.8, 5], [-50, 5]]);
  }
});

test('中棟與後棟：一、二樓互通，三樓不通', () => {
  const p = createPlayer(-14, 10);
  walk(p, [[-14, 23.5], [-50, 23.5]]); near(p.y, level(1));
  walk(p, [[-14, 23.5], [-14, 5], ...FRONT_UP2, [-14, 5], [-14, 23.5], [-50, 23.5]]); near(p.y, level(2));
  walk(p, [[-14, 23.5], [-14, 5], ...FRONT_UP3, [-14, 5], [-14, 23.5]]); near(p.y, level(3));
  blocked(p, [[-20, 23.5]]);
});

test('後棟樓梯可以上二樓，也可以走下來', () => {
  const p = walk(createPlayer(-50, 23.5), [[-61.8, 23.5], [-61.8, 28.7], [-54.7, 28.7], [-54.7, 23.5]]);
  near(p.y, level(2));
  walk(p, [[-54.7, 28.7], [-61.8, 28.7], [-61.8, 23.5]]);
  near(p.y, level(1));
});

test('教室可以進去', () => {
  walk(createPlayer(8, 5), [[7.7, 5], [7.7, 1]]);
});

test('可以走上司令台', () => {
  near(walk(createPlayer(-12.5, 90), [[-12.5, 77]]).y, 1);
});

test('走不進中央廚房，也走不出校門', () => {
  blocked(createPlayer(60, 78), [[60, 85]]);
  blocked(createPlayer(38, 100), [[42, 100]]);
  blocked(createPlayer(-2, -30), [[-2, -36]]);
});

test('每個傳送點都站得住，而且地點名稱正確', () => {
  for (const { name, spawn, area } of PLACES) {
    if (!spawn) continue;
    const p = createPlayer(spawn[0], spawn[1]);
    assert.equal(physics.hits(p.x, p.y, p.z).length, 0, `${name} 的傳送點卡在物件裡`);
    for (let i = 0; i < 60; i++) physics.step(p, 0, 0, false, 1 / 60);
    assert.ok(p.grounded, name);
    if (spawn[0] >= area[0] && spawn[0] <= area[1] && spawn[1] >= area[2] && spawn[1] <= area[3]) {
      assert.ok(placeAt(p.x, p.y, p.z).startsWith(name), name);
    }
  }
});
