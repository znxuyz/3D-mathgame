import test from 'node:test';
import assert from 'node:assert/strict';
import { buildWorld } from '../src/world.js';
import { clashes, separate, seatSigns } from '../src/skin.js';

test('沒有兩個不同顏色的面疊在同一平面（畫面不會閃爍）', () => {
  const world = buildWorld(), skin = separate(world.boxes), left = clashes(skin);
  assert.deepEqual(left.slice(0, 3).map(([a, b, key]) => [a.color, b.color, key, a[key]]), []);
  for (const [i, b] of world.boxes.filter(b => b.color).entries()) for (const k of ['x0', 'x1', 'y0', 'y1', 'z0', 'z1']) assert.ok(Math.abs(b[k] - skin[i][k]) < 0.08, `${b.color} 的 ${k} 移動太多`);
  seatSigns(world.signs, skin);
});
