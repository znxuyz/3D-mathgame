import test from 'node:test';
import assert from 'node:assert/strict';
import { createPace, LOW, pace } from '../src/pace.js';

const play = (speed, n = 120, canPlain = false) => { const p = createPace(); let changes = 0, plain = 0; for (let i = 0; i < n; i++) { const r = pace(p, speed(p.scale), canPlain); if (r === 'size') changes++; if (r === 'plain') plain++; } return { p, changes, plain }; };

test('跑得動就完全不動解析度', () => assert.equal(play(() => 60).changes, 0));
test('像素太多才慢：降幾次就穩定下來，不會一直變', () => {
  for (const base of [15, 25, 35, 42]) { const { p, changes } = play(s => Math.min(60, base / s ** 2)); assert.ok(p.scale < 1 && p.scale >= LOW); assert.ok(changes <= 6, `${base}: ${changes}`); }
});
test('降解析度沒有用（鎖在 30 格）就還原成清楚的畫面', () => { const { p, changes } = play(() => 30); assert.equal(p.scale, 1); assert.ok(changes <= 3); });
test('降到底還是很慢，改用流暢畫質', () => assert.equal(play(() => 12, 20, true).plain > 0, true));
