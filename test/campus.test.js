import test from 'node:test';
import assert from 'node:assert/strict';
import { aiPoint } from '../src/ai-center.js';
import { SPECIES, grow, plantView } from '../src/plants.js';
import { cabin, ride, tick } from '../src/lift.js';
import { buildWorld, OFFICES, OFFICE_DOORS, PLACES, placeAt, FLOOR0, FLOOR_H } from '../src/world.js';
import { SKY, skyVolume } from '../src/look.js';
import { addDoor, doorAhead, toggle } from '../src/doors.js';
import { createPhysics, createPlayer } from '../src/physics.js';

const world = buildWorld();
const physics = createPhysics(world.boxes, world.pits);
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

// 折返樓梯：左道上半層、平台轉彎、右道回到走廊
const FRONT_UP = [[-57.8, 5], [-57.8, 0], [-55.8, 0], [-55.8, 5]];
const JOIN_UP = [[-13.5, 31.8], [-13.5, 35.5], [-15.5, 35.5], [-15.5, 32], [-14, 31]]; // 中棟西走廊盡頭

test('從校門穿過穿堂，走到中庭', () => {
  walk(createPlayer(-1, -29), [[0, -10], [0, 5], [-38, 5], [-38, 9.4], [-30, 12]]);
});

test('前棟與中棟：三個樓層都有走廊互通', () => {
  const p = createPlayer(-50, 5, 1);
  for (const floor of [1, 2, 3]) {
    if (floor > 1) walk(p, FRONT_UP);
    walk(p, [[-14, 5], [-14, 30]]);
    near(p.y, level(floor));
    walk(p, [[-14, 5], [14.8, 5], [14.8, 31]]);
    near(p.y, level(floor));
    walk(p, [[14.8, 5], [-50, 5]]);
  }
});

test('中棟與後棟：一、二樓互通，三樓不通', () => {
  const p = createPlayer(-14, 10, 1);
  walk(p, [[-14, 19.9], [-50, 19.9]]); near(p.y, level(1));
  walk(p, [[-14, 19.9], [-14, 5], ...FRONT_UP, [-14, 5], [-14, 19.9], [-50, 19.9]]); near(p.y, level(2));
  walk(p, [[-14, 19.9], [-14, 5], ...FRONT_UP, [-14, 5], [-14, 19.9]]); near(p.y, level(3));
  blocked(p, [[-22, 19.9]]);
});

test('後棟西側樓梯可以上二樓，也可以走下來', () => {
  const p = walk(createPlayer(-50, 19.9, 1), [[-57.4, 19.9], [-57.4, 24.9], [-55.2, 24.9], [-55.2, 19.9]]);
  near(p.y, level(2));
  walk(p, [[-55.2, 24.9], [-57.4, 24.9], [-57.4, 19.9]]);
  near(p.y, level(1));
});

test('前棟東側樓梯通三樓', () => {
  const p = createPlayer(50, 5, 1);
  for (const n of [2, 3]) { walk(p, [[54.8, 5], [54.8, 0], [56.8, 0], [56.8, 5]]); near(p.y, level(n)); }
});

test('升旗路線：501 經中棟旁的樓梯到一樓，穿過通道走到操場', () => {
  const p = createPlayer(-10, 5, level(3) + 0.05);
  walk(p, [[-14, 5], ...[...JOIN_UP].reverse()]); near(p.y, level(2));
  walk(p, [...JOIN_UP].reverse()); near(p.y, level(1));
  walk(p, [[-14, 19.9], [-13.8, 30.4], [-17.9, 30.4], [-17.9, 39], [-28.7, 47], [-28.7, 90]]);
});

test('前棟西側樓梯下來，可沿西側通道走到後棟', () => {
  near(walk(createPlayer(-60.2, 5, 1), [[-60.2, 19.9]]).y, level(1));
});

test('教室可以進去', () => {
  walk(createPlayer(9.2, 5, 1), [[9.2, 5], [9.2, 1]]);
});

test('可以走上司令台', () => {
  near(walk(createPlayer(-12.5, 90), [[-18, 82], [-18, 77.7], [-12.5, 79], [-12.5, 75]]).y, 1);
});

test('走不進中央廚房，也走不出校門', () => {
  blocked(createPlayer(60, 78), [[60, 85]]);
  blocked(createPlayer(38, 100), [[42, 100]]);
  blocked(createPlayer(-2, -30), [[-2, -36]]);
});

test('每個傳送點都站得住，而且地點名稱正確', () => {
  for (const { name, spawn, area } of PLACES) {
    if (!spawn) continue;
    const p = createPlayer(spawn[0], spawn[1], 1);
    assert.equal(physics.hits(p.x, p.y, p.z).length, 0, `${name} 的傳送點卡在物件裡`);
    for (let i = 0; i < 60; i++) physics.step(p, 0, 0, false, 1 / 60);
    assert.ok(p.grounded, name);
    if (spawn[0] >= area[0] && spawn[0] <= area[1] && spawn[1] >= area[2] && spawn[1] <= area[3]) {
      assert.ok(placeAt(p.x, p.y, p.z).startsWith(name), name);
    }
  }
});

test('羽球館可以從兩側鐵捲門進出，台階與折返坡道都能上舞台', () => {
  const p = walk(createPlayer(32, 43), [[32, 30], [32, 17], [32, 33], [30.2, 35.2], [25.5, 35.2]]);
  near(p.y, 1);
  walk(p, [[25.4, 25], [25.4, 22]]); near(p.y, 1); // 準備室
  walk(p, [[25.4, 25], [27, 24.8], [27, 19.6], [28.6, 19.6], [28.6, 25]]); near(p.y, 0);
  walk(p, [[28.6, 19.6], [27, 19.6], [27, 25]]); near(p.y, 1);
  for (let z = 19; z < 23.35; z += 0.05) assert.ok(physics.hits(29.5, 0.6, z).length, `坡道外側在 z=${z.toFixed(2)} 有缺口`);
  const q = walk(createPlayer(31, 37.6), [[27, 37.6], [27.2, 39.8]]); assert.match(placeAt(q.x, q.y, q.z, world.rooms), /體育器材室$/);
});

test('中棟二樓的室內走廊連通東、西走廊', () => {
  near(walk(createPlayer(14.8, 28, level(2) + 0.05), [[14.8, 31.2], [-14, 31.2]]).y, level(2));
});

test('平面圖上的教室與處室都有，而且門口都走得進去', () => {
  const names = world.rooms.map(r => r.name);
  for (const grade of [1, 2, 3, 4, 5, 6]) for (let n = 1; n <= 5; n++) assert.ok(names.includes(`${grade}0${n}`), `${grade}0${n}`);
  const doors = world.rooms.flatMap(r => [r.door && r, r.door2 && { ...r, door: r.door2 }]).filter(Boolean);
  for (let g = 1; g <= 6; g++) for (let n = 1; n <= 5; n++) assert.ok(world.rooms.find(r => r.name === `${g}0${n}`).door2, `${g}0${n} 要有前後門`);
  for (const r of doors) {
    const p = createPlayer(...r.door, r.y + 0.05);
    assert.equal(physics.hits(p.x, p.y, p.z).length, 0, `${r.name} 門口被擋住`);
    const dx = -Math.sin(r.dir), dz = -Math.cos(r.dir);
    walk(p, [[p.x + dx * 2.6, p.z + dz * 2.6]]);
    assert.ok(placeAt(p.x, p.y, p.z, world.rooms).endsWith(r.name), `${r.name}：走進去卻是 ${placeAt(p.x, p.y, p.z, world.rooms)}`);
  }
});

test('每層樓的廁所都進得去', () => {
  assert.equal(world.rooms.filter(r => r.name === '廁所').length, 8); // 前棟東西各三間、後棟兩間（進門測試已涵蓋）
  for (const [n, x] of [['女廁', 6.6], ['男廁', -6.9]]) { // 大辦公室兩側通道旁
    assert.equal(world.rooms.filter(r => r.name === n && r.wc).length, 1, n);
    walk(createPlayer(x, 12, level(1) + 0.05), [[x, 10], [x, 8.6]]);
  }
});

for (const [name, x, inner] of [['東', 14.8, 9.7], ['西', -14, -8.9]]) {
  test(`川堂${name}側樓梯朝中棟${name}走廊開口，三層上下都通`, () => {
    const up = [[x, 7.8], [inner, 7.8], [inner, 10], [x, 10]], p = createPlayer(x, 5, 1);
    for (const n of [2, 3]) { walk(p, up); near(p.y, level(n)); }
    for (const n of [2, 1]) { walk(p, [...up].reverse()); near(p.y, level(n)); }
  });
}

test('升旗路線：601 從川堂東側樓梯下樓，走到羽球館旁', () => {
  walk(createPlayer(9.2, 5, level(3) + 0.05), [[14.8, 5], [14.8, 10], [9.7, 10], [9.7, 7.8], [14.8, 7.8], [14.8, 10], [9.7, 10], [9.7, 7.8], [14.8, 7.8],
    [14.8, 25], [19.8, 25], [19.8, 45], [20.5, 85]]);
});

test('一樓走廊外側是矮牆，只能從出入口走到中庭', () => {
  blocked(createPlayer(-25, 5, 1), [[-25, 9]]);
  blocked(createPlayer(-14, 27, 1), [[-18, 27]]); // 輔導室對面是教室的牆
  walk(createPlayer(-14, 28, 1), [[-14, 30.4], [-18, 30.4]]);
});

test('正門的無障礙坡道可以走到穿堂', () => {
  near(walk(createPlayer(-21, -8.8), [[-8.6, -8.8], [-6, -8.4], [0, -5]]).y, level(1));
});

test('AI 中心可以從正門走進去，繞過家具走到最裡面，而且穿不過牆', () => {
  const world = buildWorld(), physics = createPhysics(world.boxes), p = createPlayer(...aiPoint(6.5, -0.2), 0);
  const go = (u, v) => { const [x, z] = aiPoint(u, v); for (let i = 0; i < 400; i++) { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < 0.15) return true; physics.step(p, dx / d * 3, dz / d * 3, false, 1 / 60); } return false; };
  for (const [u, v] of [[8.6, -0.2], [10.6, -0.3], [11.6, -1.7], [14, -0.8], [18, 0], [23, 0]]) assert.ok(go(u, v), `走不到 AI 中心 (${u}, ${v})`);
  assert.equal(go(20, -11), false);
});

test('38 種植物都種在校園裡，而且都有地方可以站著看', () => {
  const world = buildWorld(), physics = createPhysics(world.boxes);
  for (let k = 1; k <= 38; k++) assert.ok(plantView(world.trees, k, physics), `${k} ${SPECIES[k].name}`);
});

test('二樓南側走廊：從中棟西端的樓梯口走到自然教室，也能從後門進積木教室', () => {
  const p = walk(createPlayer(-14, 30.4, level(2) + 0.05), [[-18, 30.4], [-50, 30.8]]); near(p.y, level(2));
  walk(p, [[-16.3, 30.4], [-16.3, 28.3]]);
  assert.ok(placeAt(p.x, p.y, p.z, world.rooms).endsWith('積木教室'));
});

test('教務處穿過教師辦公室可以走到總務處', () => {
  const p = walk(createPlayer(12.5, 14.85, 1), [[6.6, 14.7], [3, 14.7], [-2.9, 14.8], [-5.4, 14.7]]);
  assert.ok(placeAt(p.x, p.y, p.z, world.rooms).endsWith('總務處'));
});

test('西側連廊：二樓連通前後棟，一樓可從圓形平台走下中庭', () => {
  near(walk(createPlayer(-45, 5, level(2) + 0.05), [[-60.2, 5], [-60.2, 19.9], [-45, 19.9]]).y, level(2));
  near(walk(createPlayer(-60.2, 12.3, level(1) + 0.05), [[-50, 12.3]]).y, 0);
  blocked(createPlayer(-60.2, 12.3, level(2) + 0.05), [[-54, 12.3]]);
  blocked(createPlayer(-60.2, 11, level(1) + 0.05), [[-66, 11]]);
});

test('停車場：沿車道走，三座樓梯都能上到一樓走廊', () => {
  walk(createPlayer(-68.3, 39), [[-68.3, -28]]);
  for (const [z, x] of [[7.9, -60.5], [19.9, -57], [30.6, -50]]) near(walk(createPlayer(-66.5, z), [[x, z]]).y, level(1));
  walk(createPlayer(-50, 30.6, level(1) + 0.05), [[-18, 30.6], [-18, 36]]);
});

test('後棟一、二樓每間教室都能從南側走廊的後門進去', () => {
  const rooms = world.rooms.filter(r => !r.wc && r.z0 > 21 && r.z1 < 30 && r.x1 < -15); assert.equal(rooms.length, 8);
  for (const r of rooms) {
    const x = r.x1 + 0.1 - 0.775, p = walk(createPlayer(x, 30.5, r.y + 0.05), [[x, 28.4]]);
    assert.ok(placeAt(p.x, p.y, p.z, world.rooms).endsWith(r.name), r.name);
  }
});

test('大辦公室：大門進來能走兩條通道出拱形門，也能走到最南邊、進學務處與輔導室', () => {
  const y = level(1) + 0.05, enter = [[-0.62, 8.4], [-1.9, 8.4], [-1.9, 12.3]];
  walk(createPlayer(-0.62, 5.5, y), [...enter, [-9, 12], [-14, 11.75]]);
  walk(createPlayer(-0.62, 5.5, y), [[-0.62, 8.4], [2.2, 8.4], [2.2, 11.9], [6, 12.2], [9.5, 12.2], [12.4, 11.75], [14.5, 11.75]]);
  const inside = (p, name) => assert.ok(placeAt(p.x, p.y, p.z, world.rooms).endsWith(name), name);
  inside(walk(createPlayer(4.4, 14.7, y), [[4.55, 16], [4.55, 22.85], [6.6, 22.85]]), '學務處');
  inside(walk(createPlayer(-3.1, 14.7, y), [[-3.6, 22.85], [-5.6, 22.85]]), '輔導室');
  inside(walk(createPlayer(4.4, 14.7, y), [[4.55, 16], [4.55, 26.1], [-3.45, 26.1], [-3.45, 15]]), '教師辦公室');
});

test('戶外：步道走到底、遊戲場、籃球場、後棟台階與無障礙坡道', () => {
  walk(createPlayer(20, 46.5), [[-66, 46.5]]);
  walk(createPlayer(-24, 46.5), [[-24, 58], [-18, 58.2], [-8.5, 58.6]]);
  walk(createPlayer(-28, 46.5), [[-28, 64], [-28, 79], [-39, 81], [-46.7, 78.4], [-46.7, 52]]);
  near(walk(createPlayer(-18, 44), [[-18, 30.5]]).y, level(1));
  near(walk(createPlayer(-32.5, 32.8), [[-18, 32.8]]).y, level(1));
  blocked(createPlayer(-68, 55), [[-72, 55]]);
  blocked(createPlayer(-8, 47), [[-8, 53]]);
});

test('幼兒教室：前門進、繞過矮櫃、從南側的門出去', () => {
  walk(createPlayer(-52.6, 19.9, level(1) + 0.05), [[-52.6, 23], [-51.9, 24], [-51.9, 24.05]]);
  const p = walk(createPlayer(-46.8, 19.9, level(1) + 0.05), [[-46.8, 23.5], [-46.35, 25], [-46.35, 28.6]]);
  assert.ok(placeAt(p.x, p.y, p.z, world.rooms).endsWith('幼兒教室')); walk(p, [[-46.1, 28.8], [-46.1, 30.6]]);
});

test('視聽教室：兩扇後門都能進，走道一階一階下到舞台', () => {
  for (const [door, aisle] of [[-3.8, -2.07], [5, 3.27]]) {
    const p = walk(createPlayer(door, 5, level(3) + 0.05), [[door, 7.6], [aisle, 7.6], [aisle, 18.5], [-1, 18.5], [-1, 21.5]]); near(p.y, level(3) + 0.2);
    assert.ok(placeAt(p.x, p.y, p.z, world.rooms).endsWith('視聽教室'));
  }
});

test('圖書館：西門進、東門出，也能走上弧形平台', () => {
  const p = walk(createPlayer(-14, 25.5, level(3) + 0.05), [[-14, 30.2], [-11.5, 30.2], [-3, 29.6], [-3, 34.5], [-3, 40]]); near(p.y, level(3) + 0.3);
  assert.ok(placeAt(p.x, p.y, p.z, world.rooms).endsWith('圖書館'));
  walk(p, [[-3, 34.5], [0.3, 31.2], [11.6, 31], [14.8, 31]]); near(p.y, level(3));
});

test('視聽教室：11 排，中間 8 人、兩側各 4 人；第一排最低，第二、三排起每兩排高一階', () => {
  const seats = world.boxes.filter(b => /^seat/.test(b.color) && b.y1 - b.y0 < 0.04), rows = new Map();
  for (const b of seats) { const z = ((b.z0 + b.z1) / 2).toFixed(2); rows.has(z) ? rows.get(z).push(b) : rows.set(z, [b]); }
  const list = [...rows].sort((a, b) => b[0] - a[0]).map(([, r]) => r);
  assert.equal(list.length, 11); for (const r of list) assert.equal(r.length, 16);
  assert.deepEqual(list.map(r => Math.round((r[0].y0 - list[0][0].y0) * 10)), [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5]);
  const xs = list[0].map(b => b.x0).sort((a, b) => a - b), gaps = xs.slice(1).flatMap((x, i) => x - xs[i] > 1 ? [i + 1] : []);
  assert.deepEqual(gaps, [4, 12]);
});

test('天光分布：操場全亮、教室深處暗、走廊介於中間', () => {
  const data = skyVolume(world), at = (x, y, z) => data[Math.floor((y - SKY.y0) / SKY.up) * SKY.nx * SKY.nz + Math.floor((z - SKY.z0) / SKY.cell) * SKY.nx + Math.floor((x - SKY.x0) / SKY.cell)] / 255;
  assert.ok(at(0, 1.5, 75) > 0.95); assert.ok(at(0.6, 9.5, 15) < 0.05); const c = at(15.8, 9.5, 20); assert.ok(c > 0.1 && c < 0.9, `走廊 ${c}`);
});

test('四個處室一樣大，前後兩間合起來等於大辦公室的長度', () => {
  const [a, b, c, d] = OFFICES.map(n => world.rooms.find(r => r.name === n)); for (const r of [b, c, d]) near(r.z1 - r.z0, a.z1 - a.z0, 0.01);
  const hall = world.rooms.find(r => r.name === '教師辦公室'); near(b.z1 - a.z0, hall.z1 - a.z0, 0.01); assert.ok(a.z1 - a.z0 < 8.1);
});

test('四個處室：靠走廊的牆左右兩端都有門，都走得進去；三張一排的兩排桌與大桌合成 I 字', () => {
  for (const name of OFFICES) {
    const r = world.rooms.find(q => q.name === name), east = r.x0 > 0, ds = OFFICE_DOORS[east ? 1 : 0].filter(z => z > r.z0 && z < r.z1);
    assert.equal(ds.length, 2, name);
    for (const z of ds) { const p = walk(createPlayer(east ? 14.8 : -14, z, r.y + 0.05), [[east ? 12.6 : -11.8, z]]); assert.ok(placeAt(p.x, p.y, p.z, world.rooms).endsWith(name)); }
    const desks = world.boxes.filter(b => !b.color && b.y0 === r.y && Math.abs(b.y1 - b.y0 - 0.75) < 1e-6 && b.x0 > r.x0 && b.x1 < r.x1 && b.z0 > r.z0 && b.z1 < r.z1);
    const small = desks.filter(b => b.x1 - b.x0 < 1), [big] = desks.filter(b => b.x1 - b.x0 > 1);
    assert.equal(small.length, 6, name); assert.equal(desks.length, 7, name);
    near(Math.min(...small.map(b => b.x0)), big.x0, 0.01); near(Math.max(...small.map(b => b.x1)), big.x1, 0.01); // 大桌剛好蓋住兩排
    near(big.z0, Math.max(...small.map(b => b.z1)), 0.01); assert.ok(r.z1 - big.z1 < 1.6, name); // 大桌在最裡面（南端）
  }
});

test('每個門口都淨空：鐵窗、桌椅、櫃子都不會長在門上', () => {
  assert.ok(world.doors.length > 100);
  for (const d of world.doors) if (Math.abs(d.ux * d.uz) < 1e-6) {
    const a = d.w * 0.15, cx = [d.x + d.ux * a, d.x + d.ux * (d.w - a)], cz = [d.z + d.uz * a, d.z + d.uz * (d.w - a)], t = d.ux ? [0, 0.32] : [0.32, 0];
    const v = [Math.min(...cx) - t[0], Math.max(...cx) + t[0], Math.min(...cz) - t[1], Math.max(...cz) + t[1]];
    const bad = world.boxes.find(b => b.color && b.x1 > v[0] && b.x0 < v[1] && b.z1 > v[2] && b.z0 < v[3] && b.y1 > d.y + 0.35 && b.y0 < d.y + d.h - 0.1);
    assert.ok(!bad, `門 (${d.x.toFixed(2)}, ${d.y}, ${d.z.toFixed(2)}, ${d.style}) 被 ${bad?.color} 擋住：${JSON.stringify(bad)}`);
  }
});

test('門：關上就擋住、打開就能過，站在門口關不起來', () => {
  const w = buildWorld(), ph = createPhysics(w.boxes), y = level(1) + 0.05;
  const go = (p, x, z) => { for (let i = 0; i < 300; i++) { const d = Math.hypot(x - p.x, z - p.z); if (d < 0.15) return true; ph.step(p, (x - p.x) / d * 3, (z - p.z) / d * 3, false, 1 / 60); } return false; };
  const p = createPlayer(14.6, 14.85, y); go(p, 14.4, 14.85);
  const d = doorAhead(w.doors, p, Math.PI / 2); assert.ok(d && Math.abs(d.z + d.uz * d.w / 2 - 14.85) < 0.1);
  assert.equal(doorAhead(w.doors, p, -Math.PI / 2), null); // 背對門就搆不到
  assert.ok(toggle(w.doors, d, p)); assert.equal(go(p, 12, 14.85), false);
  assert.ok(toggle(w.doors, d, p)); assert.ok(go(p, 13.1, 14.85));
  assert.equal(toggle(w.doors, d, p), false); assert.equal(d.open, true); assert.ok(go(p, 12, 14.85));
  const ai = w.doors.filter(q => q.pair === 'ai'), [ax, az] = aiPoint(7, 0), q = createPlayer(ax, az, 0.05); // 斜的雙開門一起開關
  assert.equal(ai.length, 2); toggle(w.doors, ai[0], q); assert.ok(ai.every(k => !k.open)); assert.equal(go(q, ...aiPoint(10, 0)), false);
  toggle(w.doors, ai[1], q); assert.ok(go(q, ...aiPoint(10, 0)));
});

test('每扇門關上時都蓋住整個門口', () => {
  const w = { boxes: [], doors: [] }, d = addDoor(w, { x: 0, z: 0, y: 0, w: 1, h: 2, dir: [0, 1], into: [1, 0] });
  assert.ok(d.turn > 0 && w.boxes.length === 1 && w.boxes[0].off);
  assert.ok(Math.cos(d.base + d.turn) > 0.9); // 往 +x 開
});

test('電梯：叫車、走進去、選樓層、到了走出來；門關著進不去，站在門口不會關', () => {
  const w = buildWorld(), ph = createPhysics(w.boxes, w.pits), lift = w.lift, p = createPlayer(15.4, 31.5, level(1) + 0.05);
  const run = (s, x, z) => { for (let i = 0; i < s * 60; i++) { const d = x === undefined ? 0 : Math.hypot(x - p.x, z - p.z); ph.step(p, d > 0.1 ? (x - p.x) / d * 2 : 0, d > 0.1 ? (z - p.z) / d * 2 : 0, false, 1 / 60); tick(lift, p, 1 / 60); } };
  run(2, 15.4, 33.8); assert.ok(p.z < 32.6); assert.equal(cabin(lift, p), null); // 門關著
  for (const L of [3, 2, 0, 1]) { // 1→3→2→地下一樓→1
    ride(lift, lift.floor); run(1.5); run(2, 15.2, 33.8); assert.equal(cabin(lift, p), lift.floor);
    run(8); assert.equal(lift.phase, 'open'); // 沒選樓層就開著等
    ride(lift, L); run(7); assert.equal(lift.floor, L); near(p.y, level(L), 0.05); assert.equal(lift.phase, 'open');
    run(3, 15.2, 31.5); assert.ok(p.z < 32.4); near(p.y, level(L), 0.02);
    run(8); assert.equal(lift.phase, 'shut'); assert.ok(!lift.doors[L].open);
  }
  ride(lift, 3); run(10); assert.equal(lift.floor, 3); near(p.y, level(1), 0.02); // 空車離開，不會把外面的人帶走
  ride(lift, 1); run(10, 15.3, 32.8); ride(lift, 1); run(3, 15.3, 32.8); ride(lift, 2); run(4); assert.ok(lift.doors[1].open); // 站在門口關不起來
});

test('四個處室都沒有沙發', () => {
  for (const name of OFFICES) { const r = world.rooms.find(q => q.name === name); assert.ok(!world.boxes.some(b => b.color === 'sofa' && b.y0 >= r.y - 0.1 && b.y1 < r.y + 2 && b.x0 > r.x0 && b.x1 < r.x1 && b.z0 > r.z0 && b.z1 < r.z1), name); }
});

test('地下室：從川堂兩側的樓梯走下去，南端挑高到一樓天花板', () => {
  for (const [x, inner] of [[-14, -9], [14.8, 9.7]]) {
    const p = walk(createPlayer(x, 10, level(1) + 0.05), [[inner, 10], [inner, 7.8], [x, 7.8], [x, 14], [0.5, 14], [0.5, 27], [0.5, 35]]);
    near(p.y, level(0)); assert.equal(placeAt(p.x, p.y, p.z, world.rooms), '中棟大樓 地下室');
    near(walk(p, [[0.5, 27], [0.5, 14], [x, 14], [x, 7.8], [inner, 7.8], [inner, 10], [x, 10]]).y, level(1));
  }
  assert.ok(!world.boxes.some(b => b.color && b.x0 < 3 && b.x1 > 3 && b.z0 < 34 && b.z1 > 34 && b.y0 < 4 && b.y1 > -2.6));
  blocked(createPlayer(0.5, 40.8, 0.05), [[0.5, 44]]); near(walk(createPlayer(0.5, 44, 0.1), [[-6, 44]]).y, 0, 0.1);
});

test('地下室：桌球桌之間走得過去', () => {
  walk(createPlayer(-13.8, 14, level(0) + 0.05), [[-8.5, 14], [-10.8, 17.5], [-10.8, 23], [-6.2, 23], [-6.2, 28], [-3, 34], [8, 34], [7.2, 28], [7.2, 23], [11.6, 23], [11.6, 14.5]]);
  blocked(createPlayer(-8.5, 23, level(0) + 0.05), [[-8.5, 17]]);
});

test('輔導室旁的樓梯也可以上下地下室', () => {
  const p = walk(createPlayer(-14, 28, level(1) + 0.05), [[-14.9, 32], [-15.3, 33.5], [-15.5, 35.5], [-13.5, 35.5], [-13.5, 31.4], [-13.5, 28], [0.5, 27]]);
  near(p.y, level(0)); assert.equal(placeAt(p.x, p.y, p.z, world.rooms), '中棟大樓 地下室');
  near(walk(p, [[-13.5, 28], [-13.5, 35.5], [-15.5, 35.5], [-15.3, 33.5], [-14.9, 32], [-14, 30.4], [-18, 30.4]]).y, level(1));
});

test('圓弧牆往外凸的地方，開口那條線上沒有另一道平的矮牆', () => {
  for (const a of world.arcs) {
    if (a.r < 0.9 || a.y1 - a.y0 < 0.8 || a.to - a.from > 6) continue;
    const P = q => [a.x + a.r * Math.sin(q), a.z + a.r * Math.cos(q)], p = P(a.from), q = P(a.to), m = P((a.from + a.to) / 2), c = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], L = Math.hypot(m[0] - c[0], m[1] - c[1]), n = [(m[0] - c[0]) / L, (m[1] - c[1]) / L], hit = new Map();
    for (let i = 3; i < 18; i++) for (let d = -0.4; d < L * 0.7; d += 0.1) {
      const x = p[0] + (q[0] - p[0]) * i / 20 + n[0] * d, z = p[1] + (q[1] - p[1]) * i / 20 + n[1] * d;
      for (const b of world.boxes) if (b.color && b.solid && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && Math.abs(b.y1 - a.y1) < 0.3 && b.y1 - b.y0 > 0.7 && Math.min(b.x1 - b.x0, b.z1 - b.z0) < 0.4) hit.set(b, (hit.get(b) ?? new Set()).add(i));
    }
    for (const [b, on] of hit) assert.ok(on.size < 5, `弧牆 (${a.x}, ${a.z}, y ${a.y1}) 前面還有平牆 ${JSON.stringify(b)}`);
  }
});

test('二、三樓的圓弧陽台走得進去，而且走不出弧牆、不會掉下去', () => {
  const ph = createPhysics(world.boxes, world.pits);
  for (const [x, z, dx, dz, y] of [[-14, 15, -1, 0, 4.5], [-14, 15, -1, 0, 8.1], [14.8, 15, 1, 0, 4.5], [14.8, 15, 1, 0, 8.1], [0, 5, 0, -1, 4.5]]) {
    const p = createPlayer(x, z, y + 0.05); for (let i = 0; i < 240; i++) ph.step(p, dx * 4, dz * 4, false, 1 / 60);
    const went = Math.abs(p.x - x) + Math.abs(p.z - z); near(p.y, y, 0.05); assert.ok(went > 2.4 && went < 3.6, `${x},${z},${y} 走了 ${went}`);
  }
});

test('教室的踢腳板不會穿出前棟正面的牆', () => {
  const out = world.boxes.filter(b => b.color === 'dark' && b.y1 - b.y0 < 0.2 && b.z0 < -6.6 && b.z1 > -6);
  assert.deepEqual(out, []);
});

test('地下室南端的環形階梯每個方向都走得上去，兩端的黑門開門才能進出', () => {
  const w = buildWorld(), ph = createPhysics(w.boxes, w.pits);
  const go = (p, path) => { for (const [x, z] of path) for (let i = 0; i < 900 && Math.hypot(x - p.x, z - p.z) > 0.1; i++) { const d = Math.hypot(x - p.x, z - p.z); ph.step(p, (x - p.x) / d * 3, (z - p.z) / d * 3, false, 1 / 60); } return p; };
  for (const q of [-1, -0.6, -0.2, 0.2, 0.6, 1]) { // 從木地板往外走，一路升到最上面一圈，再走回來
    const at = r => [0.4 + r * Math.sin(q), 25.2 + r * Math.cos(q)], end = Math.abs(q) > 0.9 ? 13 : 16, p = createPlayer(...at(9.5), level(0) + 0.05);
    go(p, [at(end)]); near(p.y, end === 16 ? 0 : -2.7 + 0.3 * 4, 0.31); go(p, [at(9.5)]); near(p.y, level(0), 0.05);
  }
  const ring = go(createPlayer(-8.7, 38.5, 0.05), [[0.4, 41.3]]); near(ring.y, 0, 0.05); assert.equal(placeAt(ring.x, ring.y, ring.z, w.rooms), '中棟大樓 地下室'); near(go(ring, [[9.4, 38.5]]).y, 0, 0.05);
  const lid = (x, z) => Math.max(...w.polys.filter(q => q.color === 'stepGrey' && q.points.length > 2 && q.points.every(([a, b], i) => { const [c, d] = q.points[(i + 1) % q.points.length], k = (c - a) * (z - b) - (d - b) * (x - a), g = q.points.reduce((t, [e, f], n) => { const [u, v] = q.points[(n + 1) % q.points.length]; return t + e * v - u * f; }, 0); return k * g >= -1e-9; })).map(q => q.y1)); // 看得到的階梯面要和踩得到的一樣高，也不能有洞
  for (let x = -7; x <= 7.8; x += 0.37) for (const r of [11.1, 12.9, 14.7, 15.3, 16.3]) { const dx = x - 0.4, z = 25.2 + Math.sqrt(r * r - dx * dx); if (z < 30.2) continue; near(lid(x, z), -2.7 + 0.3 * Math.min(9, Math.floor((r - 10.8) / 0.6) + 1), 0.01); }
  for (const m of [-8.7, 9.4]) {
    const p = createPlayer(m < 0 ? -6 : 6.8, 33, level(0) + 0.05), door = w.doors.find(d => d.pair === `basement${m}`);
    go(p, [[m, 43]]); assert.ok(p.z < 40.2, '門關著要擋住'); near(p.y, 0, 0.05);
    toggle(w.doors, door, createPlayer(0, 0)); go(p, [[m, 43]]); near(p.z, 43, 0.15); near(p.y, 0, 0.1);
    go(p, [[m, 38.5], [m < 0 ? -6 : 6.8, 33]]); near(p.y, level(0), 0.05); near(p.z, 33, 0.15);
  }
});

test('前棟東端：從車道走台階或無障礙坡道，都能進一樓走廊', () => {
  near(walk(createPlayer(73, 5.2), [[67, 5.2], [63, 5.2], [55, 5]]).y, FLOOR0);
  near(walk(createPlayer(73, -4.1), [[70, -5.6], [66, -5.6], [62.9, -5.6], [62.9, 1], [62.9, 4.6], [55, 5]]).y, FLOOR0);
  blocked(createPlayer(66.5, 0), [[62.9, 0]]); // 坡道外側有矮牆
});

test('正門廣場往東，沿樹下的車道可以走到 AI 中心與前棟東側，路上沒有樹和車', () => {
  walk(createPlayer(10, -25), [[30, -25.4], [46, -25.6], [54, -24.6], [60, -19.6], [68, -11], [73, -4], [73, 12], [73, 30]]);
});

test('樹冠不會伸進前棟二、三樓的走廊', () => {
  for (const [i, t] of world.trees.entries()) if (!t[3] && t[0] > 15 && t[0] < 64 && t[1] > 6 && t[1] < 12) for (const { p, r } of grow(t, i).cores) if (p[1] > 4.5) assert.ok(p[2] - r[2] > 6.5, `(${t[0]}, ${t[1]}) 的樹`);
});

test('警衛室：從廣場走門進得去；小鐵門、伸縮門、屋子旁邊都走不到馬路', () => {
  walk(createPlayer(4.6, -30.4), [[6.3, -31.7], [8.4, -32.4], [8.8, -34.4]]);
  blocked(createPlayer(8.8, -34.4), [[8.8, -40]]);
  blocked(createPlayer(5.8, -32.6), [[5.8, -36]]);
  blocked(createPlayer(12.4, -31.4), [[12.4, -36]]);
  blocked(createPlayer(2, -32), [[2, -36]]);
});
