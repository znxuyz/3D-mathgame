// 中棟東走廊盡頭的電梯，地下一樓到三樓共四停。每個樓層都有一個一模一樣的車廂；門關上、到達之後才把乘客換到那一層的車廂，
// 所以看起來就是同一台電梯在移動，碰撞也不必處理會動的地板。
import { addDoor, toggle } from './doors.js';

export const LIFT = { x0: 14.35, x1: 15.95, z0: 32.95, z1: 34.6, d0: 14.85, d1: 15.9, doorZ: 32.8, H: 2.4, DOOR_H: 2.15 };
export const FLOORS = ['B1', '1', '2', '3'];
const HOLD = 6, SHUT = 0.8;

export function buildLift(world, { box, FLOOR0, FLOOR_H, SLAB, top }) {
  const { x0, x1, z0, z1, d0, d1, doorZ, H, DOOR_H } = LIFT, signs = world.signs, levels = FLOORS.map((_, L) => FLOOR0 + (L - 1) * FLOOR_H);
  // 井道外殼：西、南、東三面實心，中間留給車廂
  box('tile', 13.3, x0 - 0.05, levels[0], top, 32.9, 37.2); box('tile', x0 - 0.05, 16.4, levels[0], top, z1 + 0.05, 37.2); box('tile', x1 + 0.05, 16.4, levels[0], top, 32.9, z1 + 0.05);
  levels.forEach((y, L) => {
    const lid = L === 3 ? top : L ? y + FLOOR_H - SLAB : 0, roof = L ? y + FLOOR_H - SLAB : 0; // 地下室的天花板在 y = 0
    box('granite', 13.1, d0, y, roof, 32.7, 32.9); box('granite', d1, 16.4, y, roof, 32.7, 32.9); box('granite', d0, d1, y + DOOR_H, roof, 32.7, 32.9);
    box('tile', x0 - 0.05, x1 + 0.05, y + H + 0.04, lid, 32.9, z1 + 0.05);
    // 外框、樓層顯示、叫車按鈕
    box('steel', d0 - 0.1, d0, y, y + 2.25, 32.66, 32.7, false); box('steel', d1, d1 + 0.1, y, y + 2.25, 32.66, 32.7, false); box('steel', d0, d1, y + DOOR_H, y + 2.25, 32.66, 32.7, false);
    box('dark', 15.13, 15.62, y + 2.32, y + 2.56, 32.67, 32.7, false);
    box('white', 14.4, 14.6, y + 1.1, y + 1.4, 32.66, 32.7, false); box('steel', 14.46, 14.54, y + 1.21, y + 1.29, 32.65, 32.66, false);
    // 車廂：不鏽鋼內壁、扶手、燈板、樓層按鈕
    box('floorWhite', x0, x1, y, y + 0.012, 32.7, z1, false); box('white', x0 - 0.05, x1 + 0.05, y + H, y + H + 0.04, 32.9, z1 + 0.05);
    box('cabin', x0 - 0.05, x0, y, y + H, 32.9, z1 + 0.05); box('cabin', x1, x1 + 0.05, y, y + H, 32.9, z1 + 0.05); box('cabin', x0, x1, y, y + H, z1, z1 + 0.05);
    box('cabin', x0, d0, y, y + H, 32.9, z0); box('cabin', d1, x1, y, y + H, 32.9, z0); box('cabin', d0, d1, y + DOOR_H, y + H, 32.9, z0);
    for (const q of [x0 + 0.5, x0 + 1.06]) box('steel', q, q + 0.02, y + 0.12, y + H - 0.1, z1 - 0.006, z1, false);
    box('steel', x0 + 0.12, x1 - 0.12, y + 0.86, y + 0.9, z1 - 0.07, z1 - 0.03, false); for (const q of [x0 + 0.3, x1 - 0.34]) box('steel', q, q + 0.04, y + 0.86, y + 0.9, z1 - 0.03, z1, false);
    box('lamp', x0 + 0.35, x1 - 0.35, y + H - 0.02, y + H, z0 + 0.4, z1 - 0.35, false);
    box('dark', 15.13, 15.62, y + 2.17, y + 2.38, z0, z0 + 0.02, false);
    box('steel', x0, x0 + 0.02, y + 0.95, y + 1.8, 33.3, 33.62, false);
    for (let i = 0; i < FLOORS.length; i++) signs.push({ text: FLOORS[i], x: x0 + 0.03, y: y + 1.1 + i * 0.19, z: 33.46, ry: Math.PI / 2, w: 0.14, h: 0.14, bg: i === L ? '#ffd76a' : '#f4f2ea', fg: '#26302e' });
    signs.push({ text: '電梯\nLIFT', x: 14.5, y: y + 1.62, z: 32.69, ry: Math.PI, w: 0.3, h: 0.26, bg: '#26302e', fg: '#f3eee2' });
    for (const [x, dx] of [[d0, 1], [d1, -1]]) addDoor(world, { x, z: doorZ, y, w: (d1 - d0) / 2, h: DOOR_H, dir: [dx, 0], slide: -0.48, style: 'lift', pair: `lift${L}`, open: false }).lift = L;
  });
  // floor：停在哪一層；at：顯示用的高度（0–3，0 是地下一樓）；goal：下一個要去的樓層
  return { floor: 1, at: 1, goal: null, from: 1, phase: 'shut', clock: 0, levels, doors: levels.map((_, L) => world.doors.find(d => d.lift === L)), all: world.doors };
}

// 站在哪一層的車廂裡；不在車廂回傳 null
export function cabin(lift, p) {
  if (p.x < LIFT.x0 || p.x > LIFT.x1 || p.z < LIFT.z0 - 0.05 || p.z > LIFT.z1) return null;
  const L = lift.levels.findIndex(y => p.y > y - 0.3 && p.y < y + 2.4);
  return L < 0 ? null : L;
}

// 叫車或選樓層。移動中不接受新的指令
export function ride(lift, L) {
  if (lift.phase === 'move' || !(L in lift.levels)) return false;
  lift.goal = L; return true;
}

// 每格呼叫一次；回傳乘客這一格被帶著移動的高度（沒有就是 0）
export function tick(lift, p, dt) {
  const riding = cabin(lift, p) === lift.floor, door = lift.doors[lift.floor];
  lift.clock -= dt;
  if (lift.phase === 'open') {
    if (lift.goal === lift.floor) { lift.goal = null; lift.clock = HOLD; }
    if (lift.goal !== null) lift.clock = Math.min(lift.clock, 0);
    if (lift.clock > 0 || (riding && lift.goal === null)) return 0; // 有人在裡面還沒選樓層，門就開著等
    if (toggle(lift.all, door, p)) { lift.phase = 'closing'; lift.clock = SHUT; } // 有人站在門口就再等
  } else if (lift.phase === 'closing') {
    if (lift.goal === lift.floor) { toggle(lift.all, door, p); lift.phase = 'open'; lift.clock = HOLD; lift.goal = null; }
    else if (lift.clock <= 0) lift.phase = 'shut';
  } else if (lift.phase === 'shut') {
    if (lift.goal === null) return 0;
    if (lift.goal === lift.floor) { toggle(lift.all, door, p); lift.phase = 'open'; lift.clock = HOLD; lift.goal = null; }
    else { lift.phase = 'move'; lift.from = lift.floor; lift.time = lift.clock = 1 + 1.6 * Math.abs(lift.goal - lift.floor); }
  } else {
    const t = Math.min(1, 1 - lift.clock / lift.time); lift.at = lift.from + (lift.goal - lift.from) * t * t * (3 - 2 * t);
    if (t < 1) return 0;
    const dy = lift.levels[lift.goal] - lift.levels[lift.from]; lift.floor = lift.at = lift.goal; lift.phase = 'shut';
    if (riding) { p.y += dy; return dy; }
  }
  return 0;
}
