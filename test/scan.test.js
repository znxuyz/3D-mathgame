import test from 'node:test';
import assert from 'node:assert/strict';
import { direction, floorPoint, build, calibrate, drift } from '../scan/geometry.js';

const near = (a, b, eps = 0.02) => assert.ok(Math.abs(a - b) < eps, `${a} 應接近 ${b}`);
const look = (x, y, z) => { const n = Math.hypot(x, y, z); return [x / n, y / n, z / n]; };

test('手機角度換算成鏡頭方向', () => {
  const same = (d, e) => d.forEach((v, i) => near(v, e[i], 1e-9));
  same(direction(0, 0, 0), [0, 0, -1]);    // 平放：後鏡頭朝下
  same(direction(0, 90, 0), [0, 1, 0]);    // 直立：朝前
  same(direction(90, 90, 0), [-1, 0, 0]);  // 直立並往左轉 90 度
  same(direction(0, 0, 90), [-1, 0, 0]);   // 橫拿
  near(floorPoint(direction(0, 45, 0), 1.4)[1], 1.4); // 俯角 45 度，距離等於高度
  assert.equal(floorPoint(direction(0, 90, 0), 1.4), null);
});

test('由標記還原 9 × 8 公尺的教室、門、窗和天花板', () => {
  const eye = 1.4, c = [[-4, 5], [5, 5], [5, -3], [-4, -3]];
  const marks = [
    ...c.map(([x, y]) => ({ kind: 'corner', dirs: [look(x, y, -eye)] })),
    { kind: 'ceiling', dirs: [look(1, 5, 3 - eye)] },
    { kind: 'door', dirs: [look(5, 2, -eye), look(5, 1, 2 - eye)] },
    { kind: 'window', dirs: [look(-4, -2, 0.9 - eye), look(-4, 3, 2.4 - eye)] },
    { kind: 'item', label: '講桌', dirs: [look(2, 1, -eye)] },
  ];
  const p = build({ eye, marks });
  [9, 8, 9, 8].forEach((w, i) => near(p.walls[i], w));
  near(p.area, 72); near(p.height, 3);
  assert.deepEqual(p.openings, [{ kind: 'door', wall: 1, from: 3, to: 4, top: 2 }, { kind: 'window', wall: 3, from: 1, to: 6, bottom: 0.9, top: 2.4 }]);
  assert.deepEqual(p.items, [{ label: '講桌', x: 2, y: 1 }]);
  // 高度填錯時，量一面牆就能修正整張圖
  const wrong = build({ eye: 1.2, marks });
  near(build({ eye: calibrate(1.2, wrong.walls[0], 9), marks }).walls[1], 8);
});

test('複查修正方位飄移，並把牆修成直角', () => {
  const eye = 1.4, c = [[-4, 5], [5, 5], [5, -3], [-4, -3]], slip = 6 * Math.PI / 180;
  const spin = ([x, y, z], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), z];
  const marks = [...c, c[0]].map(([x, y], i) => ({ kind: i < 4 ? 'corner' : 'check', t: i * 1000, dirs: [spin(look(x, y, -eye), slip * i / 4)] }));
  near(drift(marks).angle, slip, 1e-6);
  [9, 8, 9, 8].forEach((w, i) => near(build({ eye, marks }).walls[i], w));
  const bent = [[-4, 5.2], [5.1, 5], [5, -3.1], [-4.1, -3]].map(([x, y]) => ({ kind: 'corner', dirs: [look(x, y, -eye)] }));
  const s = build({ eye, marks: bent, square: true });
  near(s.walls[0], s.walls[2]); near(s.walls[1], s.walls[3]); near(s.walls[0], 9.1, 0.06);
  const slanted = [[0, 5], [5, 0], [0, -3], [-4, -3]].map(([x, y]) => ({ kind: 'corner', dirs: [look(x, y, -eye)] }));
  assert.deepEqual(build({ eye, marks: slanted, square: true }).corners[1], [5, 0]); // 斜牆保持原樣
});
