// 校園資料：純資料、不依賴 three.js，所以能在 Node 裡測試。
// 座標單位是公尺。x 沿前棟大樓往東、z 往南、y 往上；原點在前棟中央。
// 尺寸量自 docs/campus-layout-check.png（20 公尺 = 75 像素，校園軸線轉正 9.5 度）。

// 一樓四個處室靠走廊那面牆的門：每間左右兩端各一扇 [西側走廊, 東側走廊]
export const OFFICES = ['總務處', '輔導室', '教務處', '學務處'];
export const OFFICE_DOORS = [[14.85, 20.55, 23, 28.3], [14.85, 20.55, 23, 28.3]];
const windowRuns = (doors, a, b) => { const out = []; for (const d of [...doors, Infinity]) { const e = Math.min(b, d - 0.62); if (e - a > 1.25) out.push([a, e]); a = d + 0.62; } return out; };
export const FLOOR0 = 0.9;  // 一樓地板高（正門有一段紅磚階梯）
export const FLOOR_H = 3.6; // 樓層高
const SLAB = 0.3;
const CORRIDOR = 3;
const RAIL = 1.1;

import { drape, furnishClass } from './classroom.js';
import { buildBasement, inHall, PITS, groundHole } from './basement.js';
import { buildLift } from './lift.js';
import { addDoor } from './doors.js';
import { buildAiCenter } from './ai-center.js';
import { buildEastEnd } from './eastend.js';
import { CUSTOM, buildRooms } from './rooms.js';
import { TOILETS, buildToilets } from './toilets.js';
import { buildOutdoor } from './outdoor.js';
import { AV } from './auditorium.js';
import { LIB } from './library.js';
import { buildCourtyard } from './courtyard.js';
import { SPECIES, plantCampus, girth } from './plants.js';

export const COLORS = {
  wall: 0xe9e1cf, slab: 0xcfcabd, brick: 0xa5553f, rail: 0xf3eee2, glass: 0x9fc6d8,
  step: 0xb4705c, solar: 0x27344d, roof: 0xe4e8e8, steel: 0x8d979c, green: 0x3f8f73,
  court: 0x2f8375, key: 0xc65345, sand: 0xeab676, purple: 0x5b5aa6, plaza: 0xb07f6c,
  paving: 0xc2b6a2, asphalt: 0x6d7073, line: 0xf7f7f2, lawn: 0x9aa35c, garden: 0x6b8a4a,
  track: 0x96414a, house1: 0xd8d2c6, house2: 0xb9b4ac, house3: 0xc9b8a0, house4: 0x9fae9f, window: 0x66757d, dark: 0x3a4148, trunk: 0x6b5140,
  tile: 0xf1f1ec, facade: 0xeef0ee, facadePink: 0xdcab94, frameCream: 0xf0ead8, capGreen: 0x8b9a90, white: 0xf4f4ef, pink: 0xd0a696, concrete: 0xb9b6ad, block: 0x9ba0a4, shutter: 0xb4b8ba,
  stainless: 0xc3c8ca, blueRoof: 0x7fb6da, teal: 0x4c8aa0, beam: 0xd9d0b4, gold: 0xc79a3a, orange: 0xe2902f, hedge: 0xa3b03c,
  glass2: 0x5f8f93, floor: 0x6b8274, palm: 0x5f7f45, hedgeDark: 0x4a6a3a, cone: 0x9be52f, red: 0xd2402f, yellow: 0xf0c230, mural: 0x7cc3e6, wood: 0xc79c63, classFloor: 0xd8cdb8, board: 0x2f5b49, screen: 0x1d2733,
  pinkTile: 0xf0bfb0, whiteTile: 0xe6e6e2, lilac: 0xc6c4d2, floorTile: 0xb0949a, terrazzo: 0xaaa59a, granite: 0xb8a9a0, glassBlock: 0x7f918f,
  sill: 0x87988a, cyan: 0x25b9c6, maroon: 0x4f2d2a, stepGrey: 0x9a958c, lime: 0x7fb03c, sofa: 0x5b93d6, paleBlue: 0xcfdbe4,
  roofDark: 0x55585a, skylight: 0x5f5e5a, matRed: 0x8a4a42, matGreen: 0x3f5148, cabin: 0xb4babd, roofUnder: 0xa4a9ab, aiBlue: 0x6a859c, soffit: 0x35506e, fascia: 0x9ba5b0, cream: 0xeae5d8, creamOut: 0xe6e4d2, blind: 0xd6d0bf, frost: 0x93c1c0, frostGrey: 0xa9b3b4, greenWall: 0x86c283, vinylWood: 0x87604f, floorWhite: 0xd3dbd8, pebble: 0xa7a59f, greyWood: 0xb09a86, deskBlue: 0x6fa9d0, deskYellow: 0xe3b04f, steelBlue: 0x8394a8, pinkRack: 0xc8407c, lavender: 0xd9d2ea, terrTile: 0xa3a39d, desk: 0xd9b27c, tableTop: 0xa8755f, curtain: 0xb8a69f, cabinet: 0x3f7fc0, grass: 0x8fa568, mint: 0xa8cdbf, washed: 0xcbc5bc, ceiling: 0xe2e1dc, lamp: 0xffffff, troffer: 0xffffff, acoustic: 0xfdfdfc, chips: 0x9c9c95, classGreen: 0x5a7664, maple: 0xe3c79c, chairTeal: 0x2f8577, glossBlack: 0x11141a, chair: 0x2450c4, lightGreen: 0x7fce8f, blockWhite: 0xebe7db, stage: 0x65393b, net: 0x2a3036, navy: 0x2f4a78, vinyl: 0xcfc8c1, epoxy: 0x84696d, rubber: 0x5b6468, soil: 0x7d6a52, brown: 0x8c7565, amber: 0xe0a035,
  brickPath: 0xa3706d, brickGrey: 0x9b9c94, brickGreen: 0x93a08c, worn: 0xdcd6d2, leafFall: 0x9a6a45, bush: 0x4f8a3a, leafy: 0x5a9a4c, hedgeTop: 0x86a83f, benchGrey: 0x6a6460, fenceGreen: 0x2f6a4c, chain: 0x7f9a8c, playMat: 0x4a4e57, swingBlue: 0x2f4fb0, slideBlue: 0x2f6fd8, playWood: 0x6b4a3c, fireRed: 0xc03a4c, roofBrown: 0xa8674a, courtGreen: 0x4a8073, courtRed: 0xa8505a, padBlue: 0x24489a, coneOrange: 0xe8613a, gutter: 0x8a9a72, fieldGreen: 0x478478, fieldBlue: 0x4468c8, fieldPeach: 0xe0ab9b, diamond: 0xa78f93, orangeBrick: 0xd09a72, stageFloor: 0xa39e97, stageTeal: 0x3aa09c, gravel: 0xa9acb0, tyreGreen: 0x6f9270, tyreCream: 0xdcc58c, tyreBrown: 0x8a5446,
  flagWhite: 0xf6f4ee, flagSky: 0x6fb0dc, flagGold: 0xecae45, flagNavy: 0x34449c, bldGreen: 0x4a7f45, bldGrey: 0xa39c98, bldTan: 0xc79c86, bldCream: 0xdcd2c0,
  avFloor: 0xb3aa9e, avRiser: 0x6e4c36, avPink: 0xc25a9e, avLilac: 0xc4bfcb, seatBlue: 0x3f6fae, seatNavy: 0x2c3f86, libBlue: 0x4a55b8, libBlue2: 0x343c92, libWood: 0x86604f, libGrey: 0x5d5d60, libGrey2: 0x6d6c6e, libGrey3: 0x565558, libNavy: 0x3a4660, shelfGrey: 0x8d8780, shelfYellow: 0xd9c43f,
  glassCream: 0xeef0cf, glassLime: 0xcbdc8a, glassTeal: 0x5fb3b8, glassBlueB: 0x3f78b8, glassLilac: 0xb0a0dc, glassPurple: 0x6a4fc0,
  oakFloor: 0xc9ae88, oak: 0xd8a860, kraft: 0xc09a68, blindGreen: 0x8fa397, blindBlue: 0x7f9fae, posterPink: 0xe3b0bb, cork: 0xb9946a, basketGreen: 0x35b04a,
  tileBlue: 0x9298a6, tileCream: 0xdcd2ae, tileTeal: 0x76998f, sofaRed: 0x5c2527, marble: 0x9fc0ad, peachWood: 0xc58d78, deepGreen: 0x3c5a58, deskGreen: 0x3f937f, glassLight: 0xdde6e2, leaf: 0x3f7a45,
  deepTeal: 0x24555c, carton: 0xb98f61, cartonTape: 0xd8bd92, zebra: 0xf0efe8, frosted: 0xdfe9e6, pinkTop: 0xe6c6c6, mintTop: 0xcfe2dd, steelCream: 0xd9d6c6, tote: 0xd990bd, peach: 0xecc49f, brickRed: 0xa4534a, aiSky: 0x2f86c4, vinylTile: 0xd2cbb8, ceilPanel: 0xe0dfda, plaid: 0x7d5358,
  paver: 0x8d6a6c, pebbleWhite: 0xf1f0ea, pebbleDark: 0x4a4f58, darkWood: 0x54423b, deck: 0x7f5a4a, moon: 0xb9bacb, rock: 0xd8cfc4, blueMetal: 0x2f72c8, postGrey: 0x77797c, grassBlock: 0x7c8170, gridTile: 0xe6e7e8, stepDark: 0x87888b, ageStone: 0xaeada8, louvre: 0x34363b, capDark: 0x626d66, barrel: 0x2347b8,
};

export function buildWorld() {
  const boxes = [], signs = [], trees = [], tracks = [];
  const flags = [], rings = []; // 三角旗、圓環（見 outdoor.js）
  const beams = []; // 斜放的方塊：at 中心、size 尺寸、rot 旋轉
  const rods = [];  // 圓柱：a→b 兩端點，ra/rb 兩端半徑
  const polys = []; // 平面多邊形往上長：points [x, z]，y0/y1 可以是每個頂點各自的高度
  const arcs = [];  // 弧形欄杆或弧牆：圓心 x,z、半徑 r、角度 from→to（0 = 朝南）
  const rooms = []; // 有名稱的空間，給門牌、地點名稱與「前往教室」使用
  const lumps = []; // 石頭、小盆栽之類的橢圓塊：at 中心、size 三軸半徑、rot 水平轉角
  const arches = [];// 拱門牆
  const doors = []; // 可以開關的門，見 doors.js
  const rod = (color, a, b, ra, rb = ra) => rods.push({ color, a, b, ra, rb });
  const door = o => addDoor({ boxes, doors }, o);
  const beam = (color, at, size, rot = [0, 0, 0]) => beams.push({ color, at, size, rot });
  const bar = (color, a, b, w) => { // 兩點之間的細桿（用方塊，才能合併繪製）
    const d = b.map((v, i) => v - a[i]), L = Math.hypot(...d);
    beam(color, a.map((v, i) => v + d[i] / 2), [L, w, w], [0, Math.atan2(-d[2], d[0]), Math.asin(d[1] / L)]);
  };
  const box = (color, x0, x1, y0, y1, z0, z1, solid = true) => {
    if (x1 - x0 > 1e-3 && y1 - y0 > 1e-3 && z1 - z0 > 1e-3) boxes.push({ color, x0, x1, y0, y1, z0, z1, solid });
  };
  const paint = (color, x0, x1, z0, z1, layer = 1) => box(color, x0, x1, -0.1, 0.02 * layer, z0, z1, false);
  // 凸多邊形的碰撞：切成 0.5 公尺的細條
  const solidPoly = (pts, h, low = 0) => {
    const zs = pts.map(q => q[1]);
    for (let z = Math.min(...zs); z < Math.max(...zs); z += 0.5) {
      const xs = [];
      pts.forEach(([ax, az], i) => {
        const [bx, bz] = pts[(i + 1) % pts.length], s = (z + 0.25 - az) / (bz - az);
        if (s >= 0 && s <= 1) xs.push(ax + (bx - ax) * s);
      });
      if (xs.length > 1) boxes.push({ color: null, solid: true, x0: Math.min(...xs), x1: Math.max(...xs), y0: low, y1: h, z0: z, z1: z + 0.5 });
    }
  };
  const solidArc = (x, z, r, from, to, y0, y1) => { const n = Math.ceil(r * (to - from) / 0.24); for (let i = 0; i <= n; i++) { const q = from + (to - from) * i / n, a = x + r * Math.sin(q), b = z + r * Math.cos(q); boxes.push({ color: null, solid: true, x0: a - 0.13, x1: a + 0.13, y0, y1, z0: b - 0.13, z1: b + 0.13 }); } }; // 弧牆的碰撞
  const arcPoints = (x, z, rad, from, to, n = 14) => Array.from({ length: n + 1 }, (_, i) => {
    const q = from + (to - from) * i / n;
    return [x + rad * Math.sin(q), z + rad * Math.cos(q)];
  });
  const blocker = (x0, x1, z0, z1, h = 30) => boxes.push({ color: null, x0, x1, y0: 0, y1: h, z0, z1, solid: true });

  // 室內擺設。kind：class 普通教室（黑板朝東）、lab 專科教室、library 圖書館、office 辦公室
  function furnish(kind, x0, x1, z0, z1, y, clear = 2) { // clear：東側牆邊留多寬的走道
    const cz = (z0 + z1) / 2;
    paint2(kind === 'class' ? y > 2 ? 'chips' : 'classGreen' : kind === 'nature' ? 'chips' : 'classFloor', x0, x1, z0, z1, y);
    for (const z of [z0 + (z1 - z0) * 0.3, z0 + (z1 - z0) * 0.7]) box('line', x0 + 1.5, x1 - 1.5, y + 3.2, y + 3.28, z - 0.12, z + 0.12, false); // 日光燈
    if (kind === 'pc') { // 電腦教室：面向東側白板，五排長桌；門在右後方，南側（靠走廊）留走道
      const say = (text, x, h, z, ry, w, hh, bg, fg) => signs.push({ text, x, y: y + h, z, ry, w, h: hh, bg, fg, fine: true }), E = -Math.PI / 2;
      box('acoustic', x0, x1, y + 2.95, y + 3, z0, z1, false);
      for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) box('troffer', x0 + 1.5 + i * 3, x0 + 2.1 + i * 3, y + 2.935, y + 2.95, z0 + 1 + k * 2.2, z0 + 1.6 + k * 2.2, false);
      for (const x of [x0 + 3.2, x0 + 6.3]) for (let k = 0; k < 3; k++) { // 吊扇
        const z = z0 + 2.2 + k * 2.5;
        box('dark', x - 0.12, x + 0.12, y + 2.5, y + 2.68, z - 0.12, z + 0.12, false); box('dark', x - 0.02, x + 0.02, y + 2.68, y + 2.95, z - 0.02, z + 0.02, false);
        for (let b = 0; b < 5; b++) { const q = b * 1.257 + k; beam('trunk', [x + 0.42 * Math.cos(q), y + 2.6, z + 0.42 * Math.sin(q)], [0.62, 0.015, 0.14], [0.15, -q, 0]); }
      }
      for (let i = 0; i < 5; i++) {
        const x = x0 + 1.35 + i * 1.28, za = z0 + 0.35, n = 12, w = (7.55 - 0.35) / n;
        box('white', x, x + 0.65, y + 0.7, y + 0.74, za, z0 + 7.55, false); box('ceiling', x + 0.5, x + 0.54, y + 0.15, y + 0.7, za, z0 + 7.55, false);
        for (let k = 0; k <= 4; k++) box('steel', x + 0.05, x + 0.6, y, y + 0.7, za + k * 3 * w - 0.02, za + k * 3 * w + 0.02, false);
        boxes.push({ color: null, solid: true, x0: x, x1: x + 0.65, y0: y, y1: y + 1.1, z0: za, z1: z0 + 7.55 });
        for (let k = 0; k < n; k++) {
          const z = za + (k + 0.5) * w, lit = (i * 5 + k * 3) % 4;
          box('screen', x + 0.36, x + 0.4, y + 0.84, y + 1.15, z - 0.25, z + 0.25, false); box('screen', x + 0.38, x + 0.42, y + 0.74, y + 0.9, z - 0.03, z + 0.03, false);
          if (lit > 1) box(lit === 2 ? 'navy' : 'paleBlue', x + 0.352, x + 0.36, y + 0.86, y + 1.13, z - 0.235, z + 0.235, false);
          box('dark', x + 0.08, x + 0.21, y + 0.74, y + 0.76, z - 0.2, z + 0.16, false);
          if (k % 3 === 2) box('screen', x + 0.25, x + 0.6, y + 0.74, y + 1.05, z + w / 2 - 0.045, z + w / 2 + 0.045, false); // 主機
          box('chair', x - 0.4, x - 0.05, y + 0.4, y + 0.44, z - 0.18, z + 0.18, false); box('chair', x - 0.43, x - 0.39, y + 0.55, y + 0.82, z - 0.18, z + 0.18, false); box('steel', x - 0.25, x - 0.2, y, y + 0.4, z - 0.15, z + 0.15, false);
        }
      }
      // 前方：白板、投影機、教具架、布條、紅框布告欄
      box('steel', x1 - 0.07, x1 - 0.02, y + 0.95, y + 2.15, cz - 1.05, cz + 1.05, false); box('white', x1 - 0.08, x1 - 0.07, y + 1, y + 2.1, cz - 1, cz + 1, false);
      box('white', x1 - 0.8, x1 - 0.5, y + 2.35, y + 2.5, cz - 0.15, cz + 0.15, false);
      for (let h = 0; h < 5; h++) box('white', x1 - 0.45, x1 - 0.05, y + 0.3 + h * 0.4, y + 0.33 + h * 0.4, z0 + 0.5, cz - 1.2, false);
      boxes.push({ color: null, solid: true, x0: x1 - 0.45, x1, y0: y, y1: y + 2, z0: z0 + 0.5, z1: cz - 1.2 });
      for (let h = 0; h < 4; h++) for (let k = 0; k < 7; k++) box(['wood', 'mural', 'steel', 'yellow', 'white', 'teal', 'key'][(k * 3 + h * 2) % 7], x1 - 0.4, x1 - 0.08, y + 0.33 + h * 0.4, y + 0.5 + h * 0.4 + (k % 3) * 0.05, z0 + 0.55 + k * 0.4, z0 + 0.88 + k * 0.4, false);
      box('sofa', x1 - 0.45, x1 - 0.05, y, y + 0.95, cz + 1.2, cz + 2); box('wood', x1 - 0.5, x1 - 0.05, y, y + 0.8, cz + 2.2, cz + 2.8);
      say('資訊倫理安全\n行動網路使用安全 宣導講座', x1 - 0.06, 2.5, cz - 2.55, E, 3.2, 0.5, '#a9cbea', '#1f3f8a'); say('廣達 游於智　普及課程', x1 - 0.06, 2.5, cz + 2.4, E, 3.4, 0.5, '#f0a63a', '#7a2a1a');
      say('假日學隊', x1 - 0.06, 1.75, cz + 2, E, 1.6, 0.8, '#e9efd0', '#2e8a4a');
      box('red', x1 - 0.06, x1 - 0.03, y + 0.9, y + 2.15, cz + 3, cz + 4.1, false); box('paleBlue', x1 - 0.07, x1 - 0.06, y + 1, y + 2.05, cz + 3.12, cz + 3.98, false);
      // 北牆：宣導海報、冷氣、布條；窗邊矮櫃與電視
      ['#e8d86a', '#d9a6d6', '#5aa0d8', '#7fbce8', '#e6d24a'].forEach((bg, i) => say(['保護個資', '時間管理', '想一想再 PO', '尊重他人', '網路禮儀'][i], x0 + 1 + i * 1.05, 1.6, z0 + 0.03, 0, 0.95, 1.1, bg, '#23406a'));
      say('特色類　白金獎\nSchools CyberFair', x0 + 1.9, 2.55, z0 + 0.03, 0, 3, 0.65, '#dfe9b0', '#a0243a');
      box('yellow', x1 - 1.7, x1 - 0.8, y, y + 1.3, z0 + 0.02, z0 + 0.35);
      for (const [a, b] of [[z0 + 0.02, z0 + 0.25], [z1 - 0.25, z1 - 0.02]]) box('white', x1 - 3.4, x1 - 2.4, y + 2.45, y + 2.75, a, b, false);
      box('lightGreen', x1 - 2.6, x1 - 1.4, y, y + 0.8, z1 - 0.4, z1 - 0.02); box('screen', x1 - 1.9, x1 - 1.4, y + 1.95, y + 2.25, z1 - 0.3, z1 - 0.1, false);
      return;
    }
    if (kind === 'class' || kind === 'nature') { // u：離黑板牆的距離。一般教室黑板朝東側，自然教室在西側
      const nature = kind === 'nature', len = x1 - x0, s = nature ? 1 : -1; // s：面向黑板時，左手邊是 z 的正向或負向
      const U = (c, a, b, ya, yb, za, zb, solid = false) => nature ? box(c, x0 + a, x0 + b, y + ya, y + yb, za, zb, solid) : box(c, x1 - b, x1 - a, y + ya, y + yb, za, zb, solid);
      const squeeze = Math.min(1, ((z1 - z0) / 2 - 3.05) / 1.6), fit = v => Math.abs(v) <= 3.05 ? v : Math.sign(v) * (3.05 + (Math.abs(v) - 3.05) * squeeze); // 教室較淺時，兩側的擺設往中間收
      const Z = (c, a, b, ya, yb, p0, q0, solid) => { const p = fit(p0), q = fit(q0); return U(c, a, b, ya, yb, cz + Math.min(s * p, s * q), cz + Math.max(s * p, s * q), solid); }; // p、q：由中央往左手邊為正
      const block = (a, b, h, p0, q0) => { const p = fit(p0), q = fit(q0); boxes.push({ color: null, solid: true, x0: nature ? x0 + a : x1 - b, x1: nature ? x0 + b : x1 - a, y0: y, y1: y + h, z0: cz + Math.min(s * p, s * q), z1: cz + Math.max(s * p, s * q) }); };
      U('acoustic', 0, len, 2.95, 3, z0, z1);
      for (const u of [len * 0.33, len * 0.72]) for (const p of [-2.3, 2.3]) { // 四台吊扇
        Z('dark', u - 0.12, u + 0.12, 2.5, 2.66, p - 0.12, p + 0.12); Z('dark', u - 0.02, u + 0.02, 2.66, 2.95, p - 0.02, p + 0.02);
        for (let b = 0; b < 5; b++) { const q = b * 1.257 + p; beam('trunk', [(nature ? x0 + u : x1 - u) + 0.42 * Math.cos(q), y + 2.58, cz + s * p + 0.42 * Math.sin(q)], [0.62, 0.015, 0.14], [0.15, -q, 0]); }
      }
      // 黑板：兩側綠板，中間一般教室是觸控螢幕、自然教室是白板；上方三支黑板燈
      Z('white', 0.02, 0.06, 0.82, 2.13, -3.05, 3.05); Z('board', 0.06, 0.08, 0.88, 2.07, -3, 3); Z('white', 0.06, 0.16, 0.8, 0.84, -3.05, 3.05);
      if (nature) Z('white', 0.08, 0.09, 0.88, 2.07, -1, 1);
      
      for (const p of nature ? [-2, 0, 2] : [-1.9, 1.9]) { Z('white', 0.75, 0.9, 2.42, 2.5, p - 0.95, p + 0.95); for (const d of [-0.6, 0.6]) Z('steel', 0.81, 0.83, 2.5, 2.95, p + d, p + d + 0.02); }
      Z('white', 0.45, 0.75, 2.22, 2.34, -0.18, 0.18); Z('dark', 0.58, 0.61, 2.34, 2.95, -0.015, 0.015); // 投影機
      Z('white', 0.03, 0.12, 2.2, 2.28, -1.3, 1.3); // 布幕盒
      for (const p of [-2.4, 2.4]) Z(nature ? 'dark' : 'white', 0.02, 0.2, 2.2, 2.5, p - 0.11, p + 0.11); // 喇叭
      if (nature) {
        for (const u of [1.8, 4.2, 6.2]) for (const p of [-3.6, 0, 3.6]) { Z('white', u - 0.6, u + 0.6, 2.42, 2.52, p - 0.16, p + 0.16); Z('troffer', u - 0.55, u + 0.55, 2.41, 2.42, p - 0.12, p + 0.12); for (const d of [-0.4, 0.4]) Z('white', u + d, u + d + 0.02, 2.52, 2.95, p, p + 0.02); }
        for (const u of [2.5, 4.95]) for (const p of [-3.2, 0, 3.2]) { // 六張實驗桌，每側三張藍椅
          Z('tableTop', u, u + 1.9, 0.72, 0.76, p - 0.45, p + 0.45); Z('dark', u + 0.1, u + 1.8, 0.56, 0.58, p - 0.35, p + 0.35);
          for (const a of [u + 0.08, u + 1.78]) for (const q of [-0.4, 0.36]) Z('white', a, a + 0.04, 0, 0.72, p + q, p + q + 0.04);
          block(u, u + 1.9, 0.76, p - 0.45, p + 0.45);
          for (const q of [-1, 1]) for (let k = 0; k < 3; k++) { const a = u + 0.12 + k * 0.62; Z('chair', a, a + 0.4, 0.42, 0.46, p + q * 0.4, p + q * 0.75); Z('chair', a, a + 0.4, 0.55, 0.82, p + q * 0.75, p + q * 0.79); Z('white', a + 0.03, a + 0.06, 0, 0.42, p + q * 0.44, p + q * 0.72); Z('white', a + 0.34, a + 0.37, 0, 0.42, p + q * 0.44, p + q * 0.72); }
        }
        Z('white', 1.1, 1.75, 0.7, 0.74, -1.1, 0.9); for (const p of [-1, 0.8]) Z('dark', 1.15, 1.7, 0, 0.7, p, p + 0.04); block(1.1, 1.75, 0.74, -1.1, 0.9); // 前方摺疊桌
        for (const [c, p] of [['navy', 0.6], ['key', 0.1], ['dark', -0.6]]) Z(c, 1.25, 1.55, 0.74, 0.95, p, p + 0.28);
        Z('trunk', 0.5, 1.2, 0.68, 0.74, 1.5, 2.6); Z('trunk', 0.55, 1.15, 0, 0.68, 1.55, 1.65); Z('trunk', 0.55, 1.15, 0, 0.68, 2.45, 2.55); Z('red', 0.7, 1.1, 0.74, 0.86, 1.6, 2);
        Z('ceiling', 0.5, 1.2, 0.68, 0.74, 2.6, 3.7); Z('screen', 0.7, 0.74, 0.8, 1.15, 2.8, 3.3); block(0.5, 1.2, 0.74, 1.5, 3.7);
        Z('trunk', 0.3, 0.75, 0.68, 0.72, -2.7, -1.9); Z('trunk', 0.35, 0.7, 0, 0.68, -2.65, -1.95);
        Z('sill', 0.02, 0.1, 1.2, 1.8, -4.4, -3.6); Z('ceiling', 0.02, 0.15, 1.95, 2.5, -4.5, -3.9); // 配電箱
      } else {
        furnishClass({ Z, U, block, rod, len, x0, x1, z0, z1, y, cz, s, k: Math.round(x0 * 3 + y * 7) & 1023,
          say: (text, u, h, p, w, hh, bg, fg) => signs.push({ text, x: x1 - u, y: y + h, z: cz + s * fit(p), ry: -Math.PI / 2, w, h: hh, bg, fg, reach: 14 }) });
      }
      // 兩側窗下：一般教室是藍色矮櫃，自然教室是白色窗台；格紋窗簾
      if (nature) for (const [a, b] of [[z0, z0 + 0.4], [z1 - 0.4, z1]]) box('white', x0 + 2.7, x1 - 2.1, y + 0.84, y + 0.88, a, b, false);
      const step = (n => (x1 - x0 + 0.2) / n)(Math.max(2, Math.round((x1 - x0 + 0.2) / 1.1))), outer = z0 < 0 ? 0 : 1, piers = []; // 外牆的窗：每三格一道牆柱
      for (let i = 3; x0 - 0.1 + i * step < x1 - (outer ? 1.7 : 0.5); i += 3) piers.push(x0 - 0.1 + i * step);
      const front = z0 < -6 && !nature; if (front) piers.splice(0, 9, (x0 + x1) / 2); // 前棟：每半間一扇窗，中間是一整面牆
      const wall = (text, x, h, z, ry, w, hh, bg, fg) => signs.push({ text, x, y: y + h, z, ry, w, h: hh, bg, fg, reach: 14 });
      drape({ box, say: wall, y, z: outer ? z1 : z0, face: outer ? -1 : 1, a: x0 + (front ? (x1 - x0) / 4 - 1.35 : 0.12), b: outer ? x1 - 1.2 : front ? x1 - (x1 - x0) / 4 + 1.35 : x1 - 0.1, piers, half: front ? (x1 - x0) / 4 - 1.35 : 0.22, posters: nature ? null : ['懂感恩\n知互助\n要友愛\n有禮貌', '懂惜福\n知分寸\n要認真\n有責任'] });
      { const q = outer ? z0 : z1 - 0.02; for (const [m, n, h] of [[x0, x0 + 0.88, 0], [x1 - 0.88, x1, 0], [x0 + 0.88, x1 - 0.88, 2.42]]) box('wall', m, n, y + h, y + 2.95, q, q + 0.02, false); } // 靠走廊那面牆的室內側也是油漆
      drape({ box, say: wall, y, z: outer ? z0 : z1, face: outer ? 1 : -1, a: x0 + 2.07, b: x1 - 2.07, piers: [(x0 + x1) / 2] });
      box('white', x1 - (nature ? 2.4 : 1.6), x1 - (nature ? 1.4 : 0.6), y + 2.5, y + 2.8, nature ? z1 - 0.25 : z0 + 0.02, nature ? z1 - 0.02 : z0 + 0.25, false); // 冷氣
    } else if (kind === 'wc') { // 隔間與洗手台
      for (let z = z0 + 0.4; z < z1 - 3.4; z += 1.2) {
        box('mural', x1 - 1.5, x1 - 0.1, y + 0.1, y + 2, z, z + 0.05);
        box('line', x1 - 1.55, x1 - 1.5, y + 0.1, y + 2, z + 0.1, z + 1.15);
      }
      box('line', x0 + 0.1, x0 + 0.6, y + 0.65, y + 0.85, z0 + 1.5, z1 - 3.4); box('glass2', x0 + 0.02, x0 + 0.05, y + 1.1, y + 2, z0 + 1.5, z1 - 3.4, false);
    } else if (kind === 'library') {
      for (let x = x0 + 1.6; x < x1 - 1.4; x += 2) for (const [a, b] of [[z0 + 1, cz - 2.6], [cz + 2.6, z1 - 1]]) {
        box('wood', x, x + 0.4, y, y + 1.7, a, b);
        for (let i = 0; i < 3; i++) box(['red', 'mural', 'yellow'][i], x - 0.02, x + 0.42, y + 0.2 + i * 0.5, y + 0.5 + i * 0.5, a + 0.1, b - 0.1, false);
      }
    } else {
      const lab = kind === 'lab';
      if (lab) box('screen', x1 - 0.2, x1 - 0.12, y + 0.9, y + 2.1, cz - 1.2, cz + 1.2, false);
      for (let x = x0 + 3; x < x1 - clear; x += 3) for (let z = z0 + 2.6; z < z1 - 1.4; z += 3.4) {
        box(lab ? 'tile' : 'wood', x, x + 1.4, y + 0.7, y + 0.76, z - 0.7, z + 0.7); box('steel', x + 0.2, x + 1.2, y, y + 0.7, z - 0.5, z + 0.5);
        if (!lab) box('screen', x + 0.6, x + 0.66, y + 0.8, y + 1.15, z - 0.28, z + 0.28, false);
      }
    }
  }
  const paint2 = (c, x0, x1, z0, z1, y) => box(c, x0, x1, y, y + 0.012, z0, z1, false);
  const kindOf = n => n === '廁所' ? 'wc' : n === '電腦教室' ? 'pc' : /^自然/.test(n) ? 'nature' : /^\d{3}$/.test(n) ? 'class' : /自然|積木|資科|食育|音樂|視聽|陽光|幼兒/.test(n) ? 'lab' : /圖書/.test(n) ? 'library' : 'office';
  const doorSign = (text, x, y, z, ry) => signs.push({ text, x, y, z, ry, w: Math.min(2.6, 0.5 + text.length * 0.3), h: 0.42, bg: '#2b6652', fg: '#ffffff' });

  // 一排教室。a = 沿走廊方向，d = 從走廊外緣往室內的深度。
  // side：走廊朝哪一側（n/s 沿 x 排列，w/e 沿 z 排列）。
  function wing({ side, a0, a1, edge, depth, floors, bays: bays0, upper, backDoor = false, gaps = [], exits = [], bulge = [], bulge0 = true, skip = [], cols, skin = false, tray = false, floorC = 'floorTile', upperC = floorC, backC = 'wall', endRails = [true, true], ledge = false, bare = false }) // bare：只做樓梯本身，樓板與走廊由別棟提供
  {
    const bays = bays0; // upper：二樓以上的隔間與一樓不同時使用
    const B = (c, p0, p1, y0, y1, d0, d1, solid) => {
      const inward = side === 'n' || side === 'w';
      const q0 = inward ? edge + d0 : edge - d1, q1 = inward ? edge + d1 : edge - d0;
      side === 'n' || side === 's' ? box(c, p0, p1, y0, y1, q0, q1, solid) : box(c, q0, q1, y0, y1, p0, p1, solid);
    };
    // 樓梯用的斜面：p 沿走廊、d 往室內；高度在 d0、d1 兩端各給一個
    const spot = (q, d) => { const v = edge + (side === 'n' || side === 'w' ? d : -d); return side === 'n' || side === 's' ? [q, v] : [v, q]; };
    const ramp = (color, p0, p1, d0, d1, [a0, a1], [b0, b1]) => {
      const c = [[p0, d0, a0, b0], [p1, d0, a0, b0], [p1, d1, a1, b1], [p0, d1, a1, b1]].map(([q, d, lo, hi]) => ({ at: spot(q, d), lo, hi }));
      const area = c.reduce((t, k, i) => { const n = c[(i + 1) % 4]; return t + k.at[0] * n.at[1] - n.at[0] * k.at[1]; }, 0); if (area > 0) c.reverse(); // 正面朝上
      polys.push({ color, points: c.map(k => k.at), y0: c.map(k => k.lo), y1: c.map(k => k.hi), stair: true });
    };
    const tube = (pts, w = 0.024) => pts.slice(1).forEach((b, i) => { const [a, c] = [pts[i], b].map(([q, d, h]) => { const [x, z] = spot(q, d); return [x, h, z]; }); rod('stainless', a, c, w); }); // 不鏽鋼圓管扶手 [p, d, 高]
    // 走廊旁的單人門：a 鉸鏈位置、s 門片往哪邊、d 深度、into 往室內（1）或往外（−1）開，開到底貼著牆
    const wingDoor = (a, s, d, into, w, y, h, more) => {
      const ns = side === 'n' || side === 's', inward = side === 'n' || side === 'w' ? 1 : -1, q = edge + inward * d;
      door({ x: ns ? a : q, z: ns ? q : a, y, w, h, dir: ns ? [s, 0] : [0, s], into: ns ? [0, inward * into] : [inward * into, 0], swing: 3.08, style: 'class', ...more });
    };
    const inGap = (level, p) => gaps.some(g => g.levels.includes(level) && p > g.a0 - 0.3 && p < g.a1 + 0.3);
    const W = CORRIDOR + 0.2, colAt = (e, L) => (L || bulge0) && bulge.find(([g0, g1]) => e > g0 && e < g1 + 0.2)?.[1] || Math.min(Math.max(e - 0.2, a0), a1 - 0.4); // 柱子讓到圓弧開口的旁邊
    // 折返樓梯：左道往內上半層 → 平台 → 右道折回走廊。D0 起步、D1 平台前緣、D2 平台後緣
    const D0 = 3.6, D1 = 5.7, D2 = bare && side !== 'n' ? 6.9 : 7.3; // 川堂兩側的平台較淺，後面整塊是廁所

    if (!bare) for (let L = 0; L <= floors; L++) {
      const top = FLOOR0 + L * FLOOR_H, y0 = L ? top - SLAB : 0;
      const holed = !L ? bays.flatMap(b => (b.pit ?? []).map(hole => ({ ...b, hole }))) : L < floors ? bays.filter(b => b.type === 'stair' || b.hole || (b.type === 'hall' && L === 1)) : [];
      let p = a0;
      for (const b of holed) {
        const [s0, s1] = b.hole ? b.hole : b.type === 'hall' ? [b.a0, b.a1] : [b.a0 + 0.1, b.a1 - 0.1];
        const [h0, h1] = b.hole ? b.hole.slice(2) : b.type === 'hall' ? [CORRIDOR, depth] : [D0, D2]; // 穿堂挑高兩層
        B('slab', p, s0, y0, top, 0, depth);
        B('slab', s0, s1, y0, top, 0, h0);
        B('slab', s0, s1, y0, top, h1, depth);
        if (L < floors) B(L ? upperC : floorC, p, s0, top, top + 0.012, 0, CORRIDOR, false), B(L ? upperC : floorC, s0, s1, top, top + 0.012, 0, Math.min(h0, CORRIDOR), false);
        p = s1;
      }
      if (L < floors) B(L ? upperC : floorC, p, a1, top, top + 0.012, 0, CORRIDOR, false);
      B('slab', p, a1, y0, top, 0, depth);
      if (L === floors) { let q = a0; for (const [g0, g1] of [...bulge, [a1, a1]]) { B('tile', q, g0, top - 0.45, top + 0.9, -0.06, 0.14); q = g1; } } // 屋頂女兒牆；圓弧陽台那一段由弧牆接手
      if (ledge && L > 0) { // 教室背面的白磁磚橫帶；兩端與穿堂旁都收邊
        const cap = (p, q) => { B('facade', p, q, top - 0.55, top + 0.9, depth, depth + 0.85); B('capGreen', p, q, top + 0.9, top + 1, depth, depth + 0.81, false); };
        cap(a0, a0 + 0.2); cap(a1 - 0.2, a1); if (L === 1) for (const b of bays) if (b.type === 'hall') { cap(b.a0 - 0.2, b.a0); cap(b.a1, b.a1 + 0.2); }
        for (const b of bays) {
          if (b.type === 'hall' && L < floors) { if (L === 2) B('slab', b.a0, b.a1, top - 0.25, top, depth, depth + 1); continue; }
          B('slab', b.a0, b.a1, top - 0.25, top, depth, depth + 0.85);
          B('facade', b.a0, b.a1, top - 0.55, top + 0.9, depth + 0.85, depth + 1.05); B('capGreen', b.a0, b.a1, top + 0.9, top + 1, depth + 0.81, depth + 1.09, false);
        }
      }
    }
    // 一樓走廊外緣：粉紅磁磚矮牆，只在出入口（exits）有台階
    if (!bare) {
      let p = a0;
      for (const [g0, g1] of [...exits, ...(bulge0 ? bulge : []), ...gaps.filter(g => g.levels.includes(0)).map(g => [g.a0, g.a1]), [a1, a1]].sort((m, n) => m[0] - n[0])) {
        B('pinkTile', p, g0, FLOOR0, FLOOR0 + 0.9, 0.04, 0.24); B('sill', p, g0, FLOOR0 + 0.9, FLOOR0 + 0.96, 0, 0.28); if (skin) B('whiteTile', p, g0, 0, FLOOR0 + 0.9, -0.03, 0.04);
        p = Math.max(p, g1);
      }
      for (const [g0, g1] of exits) { const c = g1 < -20 ? 'stepGrey' : 'step'; B(c, g0, g1, 0, 0.6, -0.4, 0); B(c, g0, g1, 0, 0.3, -0.8, -0.4); }
    }

    const windowWall = (p0, p1, y, d, pink = d === CORRIDOR ? 'pinkTile' : 'pink') => {
      B(pink, p0, p1, y, y + 0.9, d, d + 0.2);
      B('glass', p0, p1, y + 0.9, y + 2.4, d + 0.07, d + 0.13);
      B(pink, p0, p1, y + 2.4, y + FLOOR_H - SLAB, d, d + 0.2);
      const s0 = d > CORRIDOR + 1 ? d - 0.02 : d + 0.2; // 室內那一面是米白色油漆
      B('wall', p0, p1, y, y + 0.9, s0, s0 + 0.02, false); B('wall', p0, p1, y + 2.4, y + FLOOR_H - SLAB, s0, s0 + 0.02, false);
      const n = Math.max(2, Math.round((p1 - p0) / 1.1));
      for (let i = 0; i <= n; i++) { // 白色窗框，每三格一道牆柱
        const q = p0 + (p1 - p0) * i / n, pier = i % 3 === 0, w = pier ? 0.22 : 0.035;
        B(pier ? pink : 'tile', Math.max(p0, q - w), Math.min(p1, q + w), y + 0.9, y + 2.4, d + (pier ? 0 : 0.04), d + (pier ? 0.2 : 0.16)); if (pier) B('wall', Math.max(p0, q - w), Math.min(p1, q + w), y + 0.9, y + 2.4, s0, s0 + 0.02, false);
      }
      B('tile', p0, p1, y + 1.85, y + 1.92, d + 0.04, d + 0.16);
    };

    // 前棟正面：每半間教室一扇米白色對開窗，每扇橫直各分兩格；窗間是方格磚牆（依正門照片）
    const frontWall = (p0, p1, y, d) => {
      const n = p1 - p0 > 6 ? 2 : 1, half = n > 1 ? 1.35 : 0.8, lo = y + 0.9, hi = y + 2.4, top = y + FLOOR_H - SLAB, C = [...Array(n).keys()].map(i => p0 + (p1 - p0) * (i + 0.5) / n);
      const both = (a, b, h0, h1) => { B('facadePink', a, b, h0, h1, d, d + 0.2); B('wall', a, b, h0, h1, d - 0.02, d, false); };
      both(p0, p1, y, lo); both(p0, p1, hi, top); [p0, ...C.map(c => c + half)].forEach((a, i) => both(a, i < n ? C[i] - half : p1, lo, hi));
      for (const c of C) {
        B('glass', c - half, c + half, lo, hi, d + 0.09, d + 0.11);
        const f = (a, b, h0, h1, t = 0.05) => B('frameCream', a, b, h0, h1, d + 0.1 - t, d + 0.1 + t, false);
        f(c - half, c + half, lo, lo + 0.07, 0.09); f(c - half, c + half, hi - 0.07, hi, 0.09); f(c - half, c - half + 0.07, lo, hi, 0.09); f(c + half - 0.07, c + half, lo, hi, 0.09); f(c - 0.075, c + 0.075, lo, hi, 0.07);
        for (const s of [-1, 1]) f(c + s * half / 2 - 0.022, c + s * half / 2 + 0.022, lo, hi, 0.035); for (const h of [1.36, 1.87]) f(c - half, c + half, y + h, y + h + 0.045, 0.035);
      }
    };

    for (let L = 0; L < floors; L++) {
      const bays = (L && upper) || bays0;
      const y = FLOOR0 + L * FLOOR_H, yt = y + FLOOR_H - SLAB;
      const edges = [a0, ...bays.map(b => b.a1)];
      for (const e of edges) {
        const c0 = colAt(e, L);
        if (!bare && !cols && !inGap(L, e)) B('whiteTile', c0, c0 + 0.4, y, yt, 0, 0.4);
        if (!bare && bays[0].type !== 'open') B('pinkTile', c0, c0 + 0.4, y, yt, CORRIDOR - 0.12, CORRIDOR);
        const w0 = Math.min(Math.max(e - 0.1, a0), a1 - 0.2);
        if (bays[0].type !== 'open' && !(L === 0 && e === a1 && bays.at(-1).type === 'pass')) { B('wall', w0, w0 + 0.2, y, yt, CORRIDOR, ledge ? depth - 0.1 : depth); if (ledge) B('facadePink', w0, w0 + 0.2, y, yt, depth - 0.1, depth); } // 隔間牆的端面在正面是磚
      }
      for (const e of cols ?? []) if (!inGap(L, e)) B('whiteTile', e - 0.2, e + 0.2, y, yt, 0, 0.4);
      if (!bare) for (const b of bays) for (const e of b.a1 - b.a0 > 6 && b.type !== 'hall' ? [b.a0, (b.a0 + b.a1) / 2] : [b.a0]) {
        const c0 = Math.max(e - 0.2, a0);
        B('white', c0, c0 + 0.4, yt - 0.35, yt, 0.4, CORRIDOR, false); // 天花板的橫樑
        if (e !== b.a0 && !cols && !inGap(L, e) && !skip.some(q => Math.abs(q - e) < 0.5)) B('whiteTile', c0, c0 + 0.4, y, yt, 0, 0.4);
      }
      if (!bare) for (const b of bays) if (b.type !== 'hall' || L !== 1) { // 天花板的方形燈、樓上走廊的淺綠壓頂在下方欄杆處
        const m = (b.a0 + b.a1) / 2, n = b.a1 - b.a0 > 6 ? [-2.2, 2.2] : [0];
        for (const q of n) if (!(b.hole && m + q > b.hole[0] - 0.4 && m + q < b.hole[1] + 0.4 && b.hole[2] < 1)) { B('white', m + q - 0.32, m + q + 0.32, yt - 0.1, yt, 1.95, 2.5, false); B('ceiling', m + q - 0.27, m + q + 0.27, yt - 0.115, yt - 0.1, 2, 2.45, false); }
      }
      if (!bare && L === 0) for (const e of [a0, ...bays.map(b => b.a1)]) if (!inGap(0, e)) { // 柱角的灰色防撞條
        const c0 = colAt(e, 0);
        for (const q of [c0 - 0.012, c0 + 0.372]) B('steel', q, q + 0.04, y + 0.3, y + 1.55, 0.375, 0.415, false);
      }
      if (tray && (L === 0 || ledge || (L === 1 && side === 'w'))) { // 吊掛的電纜線架
        const end = side === 'w' ? 31.4 : a1; // 西走廊的線架停在盡頭樓梯前
        B('white', a0, end, yt - 0.62, yt - 0.56, 1.2, 1.55, false);
        for (let q = a0 + 1; q < end; q += 2) { B('dark', q, q + 0.04, yt - 0.65, yt - 0.62, 1.1, 1.65, false); B('dark', q, q + 0.02, yt - 0.62, yt, 1.62, 1.64, false); }
      }
      if (L > 0 && !bare) {
        let p = a0;
        for (const g of [...gaps.filter(g => g.levels.includes(L)), ...bulge.map(([a0, a1]) => ({ a0, a1 })), { a0: a1, a1 }].sort((m, n) => m.a0 - n.a0)) { // bulge：圓弧陽台的開口，不能再有平的矮牆
          B('whiteTile', p, g.a0, y - 0.45, y + RAIL, -0.06, 0.14);
          if (bays[0].type === 'open') B('pinkTile', p, g.a0, y, y + RAIL - 0.08, 0.14, 0.16, false);
          B('mint', p, g.a0, y + RAIL, y + RAIL + 0.05, -0.09, 0.17, false);
          if (L === 1 && side !== 'n') for (let q = p + 0.1; q + 1.4 < g.a0; q += 1.6) if (side !== 's' || q > 16) B('cyan', q, q + 1.45, y - 0.4, y - 0.1, -0.08, -0.06, false); // 青色飾條
          p = g.a1;
        }
        const endRail = (p, k) => { // 走廊盡頭的矮牆：牆面與壓頂跟長邊的矮牆一致
          const P = (a, b) => k > 0 ? [p + a, p + b] : [p - b, p - a];
          B('rail', ...P(0, 0.15), y, y + RAIL, 0, CORRIDOR);
          if (bays[0].type !== 'open') { B('pinkTile', ...P(0.15, 0.2), y, y + RAIL, 0.02, CORRIDOR); B('sill', ...P(-0.09, 0.24), y + RAIL, y + RAIL + 0.06, -0.06, CORRIDOR, false); B('sill', ...P(0.2, 0.215), y + 0.012, y + 0.12, 0.02, CORRIDOR, false); }
        };
        const hasRail = v => Array.isArray(v) ? v.includes(L) : v;
        if (hasRail(endRails[0])) endRail(a0, 1);
        if (hasRail(endRails[1])) endRail(a1, -1);
      }
      for (const b of bays) {
        if (b.type === 'pass' && L === 0) continue; // 一樓南北向通道
        if (b.type === 'open' || (b.type === 'hall' && L === 2)) continue;
        if (b.type === 'hall' && L < 2) { // 穿堂：前後打通、挑高兩層，二樓走廊有欄杆
          continue; // 二樓往門口凸出的圓弧陽台見下方
        }
        if (backDoor && b.type === 'room' && b.a1 - b.a0 > 6) { // 後面也有走廊：窗戶加一扇單人門
          const q = b.a1 - 1.25, d = depth - 0.2;
          windowWall(b.a0, q, y, d, 'pinkTile'); B('pinkTile', q + 0.95, b.a1, y, yt, d, depth); B('pinkTile', q, q + 0.95, y + 2.9, yt, d, depth);
          for (const h of [2.04, 2.86]) B('shutter', q, q + 0.95, y + h, y + h + 0.05, d - 0.02, depth + 0.02, false); B('window', q, q + 0.95, y + 2.09, y + 2.86, d + 0.08, d + 0.12, false);
          for (const k of [q, q + 0.91]) B('shutter', k, k + 0.04, y, y + 2.9, d - 0.02, depth + 0.02, false); for (const k of [0.3, 0.62]) B('shutter', q + k, q + k + 0.03, y + 2.09, y + 2.86, d + 0.06, d + 0.14, false);
          wingDoor(q + 0.03, 1, d - 0.05, -1, 0.88, y, 2.02);
        } else if (!bare) {
          (ledge ? frontWall : windowWall)(b.a0, b.a1, y, depth - 0.2);
          if (ledge && L === 0 && b.type === 'room' && b.a1 - b.a0 > 6) { // 前棟一樓正面的白色鐵窗
            for (const c of [0.25, 0.75].map(t => b.a0 + (b.a1 - b.a0) * t)) { // 只罩住窗戶，窗間是牆
              for (let i = 0; i <= 16; i++) { const q = c - 1.42 + i * 0.1764; B('frameCream', q, q + 0.02, y + 0.86, y + 2.44, depth + 0.07, depth + 0.09, false); }
              for (const h of [0.86, 1.1, 1.38, 1.9, 2.18, 2.42]) B('frameCream', c - 1.42, c + 1.42, y + h, y + h + 0.025, depth + 0.065, depth + 0.095, false);
            }
          }
        }
        if (b.type === 'pass') continue;
        if (b.type === 'stair') {
          const RAILC = b.rail ?? 'maroon';
          const s0 = b.a0 + 0.1, s1 = b.a1 - 0.1, mid = (s0 + s1) / 2, last = L === floors - 1;
          B(backC, b.a0, b.a1, y, yt, D2, D2 + 0.15);
          // flip：上樓的那一道改在另一側。每半層 12 階
          const lane = (c, first, y0, y1, d0, d1, solid) => first !== !!b.flip ? B(c, s0, mid - 0.1, y0, y1, d0, d1, solid) : B(c, mid + 0.1, s1, y0, y1, d0, d1, solid);
          const N = 12, up = FLOOR_H / 2 / N, run = (D1 - D0) / (N - 1);
          if (last) {
            B(RAILC, mid - 0.1, mid + 0.1, y, y + RAIL, D0, D1);
            lane(RAILC, true, y, y + RAIL, D0, D0 + 0.12); // 頂樓：擋住沒有往上樓梯的那一側
            { const [l0, l1] = b.flip ? [mid + 0.1, s1] : [s0, mid - 0.1], h = y + RAIL + 0.09, far = b.flip ? l1 : l0; tube([[far, D0 + 0.06, h], [mid, D0 + 0.06, h], [mid, D1, h]]); for (const d of [D0 + 0.3, (D0 + D1) / 2, D1 - 0.1]) tube([[mid, d, y + RAIL], [mid, d, h]], 0.01); for (const q of [l0 + 0.2, (l0 + l1) / 2, l1 - 0.2]) tube([[q, D0 + 0.06, y + RAIL], [q, D0 + 0.06, h]], 0.01); }
          } else {
            for (const f of b.down && L === 0 ? [y, y - FLOOR_H] : [y]) { // down：同樣的樓梯再往下一層到地下室
            for (let i = 1; i < N; i++) {
              const u = D0 + (i - 1) * run, v = D1 - i * run;
              lane('stepGrey', true, f + Math.max(0, i * up - 0.35), f + i * up, u, u + run);
              lane('stepGrey', false, f + (N + i) * up - 0.35, f + (N + i) * up, v, v + run);
              lane('steel', true, f + i * up - 0.025, f + i * up + 0.004, u - 0.015, u + 0.03, false); lane('steel', false, f + (N + i) * up - 0.025, f + (N + i) * up + 0.004, v + run - 0.03, v + run + 0.015, false); // 防滑條
              const [m0, m1] = b.flip ? [mid, mid - 0.1] : [mid - 0.1, mid];
              B(null, m0, m0 + 0.1, f + Math.max(0, i * up - 0.4), f + i * up + 0.85, u, u + run);
              B(null, m1, m1 + 0.1, f + (N + i) * up - 0.4, f + (N + i) * up + 0.85, v, v + run);
              for (const [first, h, d] of [[true, f + i * up, u], [false, f + (N + i) * up, v]]) { // 階梯兩側的黑色踢腳
                const [l0, l1] = first !== !!b.flip ? [s0, mid - 0.1] : [mid + 0.1, s1];
                const o = b.down ? 0.1 : 0.012; for (const q of [l0 === s0 ? l0 + o : l0, l1 === s1 ? l1 - o - 0.012 : l1 - 0.012]) B('screen', q, q + 0.012, h, h + 0.1, d, d + run, false);
              }
            }
            // 依照片：斜頂的實心矮牆、上面一根不鏽鋼圓管，梯段底部是平整的白色斜面
            const h1 = d => f + up + (d - D0) / run * up, h2 = d => f + (N + 1) * up + (D1 - d) / run * up, T = 0.75, U = 0.53;
            const lanes = [true, false].map(first => first !== !!b.flip ? [s0, mid - 0.1] : [mid + 0.1, s1]), walls = b.flip ? [mid, mid - 0.1] : [mid - 0.1, mid];
            const dc = D0 + (U / up - 1) * run; // 第一段的斜底露出地面的位置
            ramp(RAILC, walls[0], walls[0] + 0.1, dc, D1, [f, h1(D1) - U], [h1(dc) + T, h1(D1) + T]); ramp(RAILC, walls[0], walls[0] + 0.1, D0, dc, [f, f], [h1(D0) + T, h1(dc) + T]);
            ramp(RAILC, walls[1], walls[1] + 0.1, D0, D1, [h2(D0) - U, h2(D1) - U], [h2(D0) + T, h2(D1) + T]);
            ramp('white', ...lanes[0], dc, D1, [f, h1(D1) - U], [f + 0.02, h1(D1) - U + 0.02]); ramp('white', ...lanes[1], D0, D1, [h2(D0) - U, h2(D1) - U], [h2(D0) - U + 0.02, h2(D1) - U + 0.02]);
            B('white', s0, s1, f + N * up - 0.33, f + N * up - 0.3, D1, D2, false);
            const c1 = walls[0] + 0.05, c2 = walls[1] + 0.05, R = T + 0.1; // 扶手中心
            tube([[c1, D0 - 0.24, h1(D0) + R - 0.1], [c1, D0 - 0.27, h1(D0) + R - 0.03], [c1, D0 - 0.2, h1(D0) + R], [c1, D0, h1(D0) + R], [c1, D1, h1(D1) + R], [c1, D1 + 0.09, h1(D1) + R], [c2, D1 + 0.09, h2(D1) + R], [c2, D1, h2(D1) + R], [c2, D0, h2(D0) + R], [c2, D0 - 0.12, h2(D0) + R]]);
            for (let k = 0; k < 5; k++) { const d = D0 + 0.1 + k * (D1 - D0 - 0.2) / 4; tube([[c1, d, h1(d) + T - 0.01], [c1, d, h1(d) + R]], 0.01); tube([[c2, d, h2(d) + T - 0.01], [c2, d, h2(d) + R]], 0.01); }
            const off = b.down ? 0.1 : 0.012; // 梯間的牆面一路接到上一層，蓋住樓板的側邊
            for (const [q0, q1] of [[s0, s0 + off], [s1 - off, s1]]) B('wall', q0, q1, f, f + FLOOR_H, D0, D2, false); B(backC, s0, s1, f, f + FLOOR_H, D2 - 0.012, D2, false);
            if (b.down) [h1, h2].forEach((h, k) => { // 牆上的同色斜腰帶與靠牆扶手
              const left = lanes[k][0] === s0, outer = left ? s0 + off : s1 - off, w = left ? 0.014 : -0.014, g = outer + Math.sign(w) * 0.075;
              ramp(RAILC, Math.min(outer, outer + w), Math.max(outer, outer + w), D0, D1, [h(D0) - up, h(D1) - up], [h(D0) + 0.95, h(D1) + 0.95]);
              B(RAILC, Math.min(outer, outer + w), Math.max(outer, outer + w), f + N * up, f + N * up + 1.05, D1, D2, false);
              tube([[outer, D0 + 0.06, h(D0 + 0.06) + 0.8], [g, D0 + 0.06, h(D0 + 0.06) + 0.8], [g, D1 - 0.06, h(D1 - 0.06) + 0.8], [outer, D1 - 0.06, h(D1 - 0.06) + 0.8]], 0.02);
              tube([[outer, (D0 + D1) / 2, h((D0 + D1) / 2) + 0.74], [g, (D0 + D1) / 2, h((D0 + D1) / 2) + 0.8]], 0.01);
            });
            if (b.down && !b.rail) B(RAILC, s0, s1, f + N * up, f + N * up + 1.05, D2 - 0.028, D2 - 0.012, false);
            B('stepGrey', s0, s1, f + N * up - 0.3, f + N * up, D1, D2);
            B(RAILC, mid - 0.12, mid + 0.12, f, f + 0.94, D0 - 0.22, D0); B('screen', mid - 0.132, mid + 0.132, f, f + 0.1, D0 - 0.232, D0, false); // 起步的方柱
            }
            if (b.down && L === 0) { B(backC, b.a0, b.a1, y - FLOOR_H, y, D2, D2 + 0.15); }
            if (b.phrases && L === 0) b.phrases.forEach((text, i) => { // 樓梯立面的英語會話
              const d = D0 + i * run - 0.02, a = b.flip ? (mid + s1) / 2 : (s0 + mid) / 2, at = side === 'n' || side === 'w' ? edge + d : edge - d;
              const ns = side === 'n' || side === 's';
              signs.push({ text, x: ns ? a : at, z: ns ? at : a, y: y + (i + 0.45) * up, ry: { n: Math.PI, s: 0, w: -Math.PI / 2, e: Math.PI / 2 }[side], w: 1.9, h: up * 0.8, bg: b.riser, fg: b.ink, fine: true });
            });
          }
        } else {
          const name = b.names?.[L], twin = /^\d{3}$|教室$|^自然/.test(name ?? ''); // 教室前後各一扇單人門，其他房間一個門口
          const door = b.a0 + 1, dw = twin ? 0.95 : 1.4;
          const doorway = (at, hinge) => { // 鋁框門：門框、氣窗，門板往室內開、貼著牆；hinge −1 開在左邊、1 開在右邊
            const end = at + dw;
            B('pinkTile', at, end, y + 2.3, yt, CORRIDOR, W);
            for (const q of [at, end - 0.04]) B('shutter', q, q + 0.04, y, y + 2.3, CORRIDOR - 0.02, W + 0.02, false);
            B('shutter', at, end, y + 2.02, y + 2.07, CORRIDOR - 0.02, W + 0.02, false); B('glass', at + 0.04, end - 0.04, y + 2.07, y + 2.28, CORRIDOR + 0.08, CORRIDOR + 0.12, false); B('shutter', at, end, y + 2.28, y + 2.33, CORRIDOR - 0.02, W + 0.02, false);
            if (name === '廁所') return; // 廁所門口沒有門
            if (twin) wingDoor(hinge < 0 ? at + 0.04 : end - 0.04, -hinge, W + 0.06, 1, dw - 0.08, y, 2);
            else for (const k of [-1, 1]) wingDoor(k < 0 ? at + 0.04 : end - 0.04, -k, W + 0.06, 1, dw / 2 - 0.05, y, 2, { pair: `${side}${at},${L}`, swing: 1.6 });
          };
          B('pinkTile', b.a0, door, y, yt, CORRIDOR, W); doorway(door, -1);
          if (twin) { windowWall(door + dw, b.a1 - 1 - dw, y, CORRIDOR); doorway(b.a1 - 1 - dw, 1); B('pinkTile', b.a1 - 1, b.a1, y, yt, CORRIDOR, W); }
          else windowWall(door + dw, b.a1, y, CORRIDOR);
          for (const q of ledge ? [door + 3, door + 5.2].filter(q => q + 0.85 < a1) : []) { B('white', q, q + 0.85, y + 2.45, y + 3, CORRIDOR - 0.36, CORRIDOR - 0.04, false); B('dark', q + 0.08, q + 0.53, y + 2.5, y + 2.95, CORRIDOR - 0.37, CORRIDOR - 0.36, false); }
          if (name) {
            const z0 = side === 's' ? edge - depth + 0.2 : edge + W, z1 = side === 's' ? edge - W : edge + depth - 0.2;
            rooms.push({ name, wc: name === '廁所', x0: b.a0 + 0.1, x1: b.a1 - 0.1, y, z0, z1, door: [door + dw / 2, side === 's' ? edge - 1.5 : edge + 1.5], dir: side === 's' ? 0 : Math.PI, door2: twin && [b.a1 - 1 - dw / 2, side === 's' ? edge - 1.5 : edge + 1.5] });
            const zw = d => side === 's' ? edge - d : edge + d;
            if (/^\d{3}$/.test(name)) { // 班級牌：從牆面伸出來，兩面都有字
              const px = b.a0 + 1 + dw + 0.16, pz = zw(CORRIDOR - 0.42), t = `${'一二三四五六'[name[0] - 1]} 年 ${+name[2]} 班\nGrade ${name[0]}-${+name[2]}`;
              box('hedge', px - 0.02, px + 0.02, y + 2.3, y + 2.62, pz - 0.36, pz + 0.36, false); box('green', px - 0.015, px + 0.015, y + 2.2, y + 2.72, Math.min(zw(CORRIDOR), zw(CORRIDOR - 0.05)), Math.max(zw(CORRIDOR), zw(CORRIDOR - 0.05)), false);
              for (const s of [-1, 1]) signs.push({ text: t, x: px + s * 0.024, y: y + 2.46, z: pz, ry: s * Math.PI / 2, w: 0.64, h: 0.26, bg: '#f1eedd', fg: '#2c3a2e', fine: true });
            } else if (name !== '廁所') doorSign(name, door + dw / 2, y + 2.65, side === 's' ? edge - CORRIDOR + 0.02 : edge + CORRIDOR - 0.02, side === 's' ? 0 : Math.PI);
            else signs.push({ text: name, x: door + dw / 2, y: y + 2.65, z: side === 's' ? edge - CORRIDOR + 0.02 : edge + CORRIDOR - 0.02, ry: side === 's' ? 0 : Math.PI, w: 1.1, h: 0.42, bg: '#2f6f9f', fg: '#ffffff' });
            if (!CUSTOM.includes(name)) furnish(kindOf(name), b.a0 + 0.1, b.a1 - 0.1, z0, z1, y);
          }
        }
      }
    }
  }
  // names：每間教室由一樓到三樓的名稱，由西往東排
  const classrooms = (a0, a1, names) => names.map((list, i, { length: n }) => ({
    type: 'room', names: list, a0: a0 + (a1 - a0) * i / n, a1: a0 + (a1 - a0) * (i + 1) / n,
  }));

  const wc = (a0, a1) => ({ type: 'room', names: ['廁所', '廁所', '廁所'], a0, a1 });

  // 後棟的前後位置：edge 北側走廊外緣、south 南側走廊起點、outer 南側走廊外緣；rooms 二樓四間教室
  const BACK = { edge: 18.4, south: 29.4, outer: 31.9, rooms: [0, 1, 2, 3].map(i => [-54.1 + 9.65 * i, -54.1 + 9.65 * (i + 1)]) };

  // 1 前棟（三層）：由外往內是廁所、樓梯、教室
  wing({
    side: 's', a0: -63, a1: 62, edge: 6.5, depth: 13, floors: 3, ledge: true, tray: true, floorC: 'terrazzo',
    exits: [[-45.2, -35.75], [24, 27], [44.2, 47]], skip: [-40.5], skin: true,
    bays: [wc(-63, -59), { type: 'stair', a0: -59, a1: -54.6 }, ...classrooms(-54.6, -7.5, [['103', '305', '505'], ['102', '304', '504'], ['101', '303', '503'], ['201', '302', '502'], ['陽光教室', '301', '501']]), { type: 'hall', a0: -7.5, a1: 7.5 },
      ...classrooms(7.5, 53.6, [['健康中心', '401', '601'], ['202', '402', '602'], ['203', '403', '603'], ['204', '404', '604'], ['205', '405', '605']]), { type: 'stair', a0: 53.6, a1: 58 }, wc(58, 62)],
    gaps: [{ levels: [0, 1], a0: -63, a1: -58 }, { levels: [0, 1, 2], a0: -15.5, a1: 16.3 }], // 整段與中棟相接，沒有欄杆
  });
  // 2 中棟（三層）：東西兩側走廊，三個樓層都接前棟；西側一、二樓接後棟
  wing({
    side: 'w', a0: 6.5, a1: 37, edge: -15.5, depth: 15.9, floors: 3, upperC: 'epoxy', tray: true, endRails: [false, true], skin: true, bulge: [[12.9, 17.1]],
    bays: [6.5, 16.67, 26.83].map((a, i) => ({ type: 'open', a0: a, a1: a + 10.17, hole: [[6.7, 11.1, 3.6, 6.9], undefined, [32.6, 36.3, 0, CORRIDOR]][i], pit: [[[6.7, 11.1, 3.6, 6.9]], undefined, [[29.7, 32.6, 3.2, 15.9], [32.6, 36.3, 0, 15.9], [36.3, 37, 3.2, 15.9]]][i] })),
    gaps: [{ levels: [0], a0: BACK.edge, a1: BACK.edge + 3 }, { levels: [0], a0: BACK.edge + 3, a1: 31.5 }, { levels: [1], a0: BACK.edge, a1: 31.5 }, { levels: [0, 1, 2], a0: 31.5, a1: 37 }],
  });
  wing({
    side: 'e', a0: 6.5, a1: 37, edge: 16.3, depth: 15.9, floors: 3, upperC: 'epoxy', endRails: [false, true], exits: [[23.5, 26.5]], bulge: [[12.9, 17.1]], bulge0: false,
    bays: [6.5, 16.67, 26.83].map((a, i) => ({ type: 'open', a0: a, a1: a + 10.17, hole: i ? undefined : [6.7, 11.1, 3.6, 6.9], pit: [[[6.7, 11.1, 3.6, 6.9]], undefined, [[29.7, 37, 3.2, 15.9]]][i] })),
  });
  // 川堂兩側的樓梯：分別朝中棟的東、西走廊開口，另有往地下室的一道
  const phrases = {
    e: ['Check in at the Airport  辦理登機手續', 'Excuse me, where is the check-in counter?', "I'd like to check-in for my flight.", 'Passport & ticket, please.', 'Window seat or aisle seat?', 'Window seat, please.', 'How many pieces of luggage?', 'Please put it on the scale.', "Here's your passport and ticket.", 'Boarding time is 9:30.'],
    w: ['Making Orders  點餐', 'May I take your order?  我能幫您點餐嗎？', "Yes, I'd like chicken.  是的，我要來份雞肉。", "What's today's special?  今日特餐是什麼？", 'How would you like your steak?  牛排要幾分熟？', 'Well done / Medium well.  全熟/七分熟。'],
  };
  for (const [side, edge] of [['w', -15.5], ['e', 16.3]]) {
    wing({ side, a0: 6.6, a1: 11.2, edge, depth: 7.05, floors: 3, bare: true, bays: [{ type: 'stair', a0: 6.6, a1: 11.2, down: true, phrases: phrases[side], ...(side === 'e' ? { riser: '#c9c4ba', ink: '#26306e' } : { riser: '#4a3028', ink: '#ffffff' }) }] });
    const s = side === 'e' ? 1 : -1, wall = side === 'e' ? 13.3 : -12.5, X = (a, b) => [Math.min(wall + s * a, wall + s * b), Math.max(wall + s * a, wall + s * b)];
    box('steel', ...X(-0.2, 0.06), FLOOR0 + 2.55, FLOOR0 + 3.05, 6.7, 11.1); // 鐵捲門箱
    for (let L = 0; L < 3; L++) { const y = FLOOR0 + L * FLOOR_H; box('pinkTile', ...X(-0.2, 0), y + (L ? 2.6 : 3.05), y + 3.3, 6.7, 11.1); for (const z of [6.5, 11.05]) box('pinkTile', ...X(-0.25, 0.02), y, y + 3.3, z, z + (z > 11 ? 0.25 : 0.45)); }
    box('red', ...X(-1.1, -0.5), FLOOR0 + 0.5, FLOOR0 + 1.7, 10.9, 11.02, false); // 消防栓
    signs.push({ text: '消防栓\nHYDRANT', x: wall - s * 0.8, y: FLOOR0 + 1.15, z: 10.88, ry: Math.PI, w: 0.5, h: 0.3, fg: '#ffffff' });
    // 一樓走廊牆邊：電話、飲水機、冷氣室外機、藍色沙發、書架
    box('steel', ...X(0, 0.2), FLOOR0 + 1, FLOOR0 + 1.5, 13.3, 13.6, false);
    if (s > 0) box('dark', ...X(0.02, 0.5), FLOOR0, FLOOR0 + 1.35, 13.75, 14.2);
    else { box('teal', ...X(0.02, 0.35), FLOOR0, FLOOR0 + 0.9, 13.4, 14.2); box('red', ...X(0.1, 0.36), FLOOR0 + 0.35, FLOOR0 + 0.8, 13.5, 14.1, false); }
    for (const z of [16, 17.2, 24.4, 25.6]) {
      box('white', ...X(0.05, 0.4), FLOOR0 + 2.4, FLOOR0 + 2.95, z, z + 0.85, false); box('dark', ...X(0.4, 0.41), FLOOR0 + 2.45, FLOOR0 + 2.9, z + 0.08, z + 0.53, false);
    }
    for (const z of s > 0 ? [16, 16.75, 24.3, 25.05] : [18.4]) { box('sofa', ...X(0.05, 0.75), FLOOR0, FLOOR0 + 0.42, z, z + 0.72); box('sofa', ...X(0.05, 0.25), FLOOR0 + 0.42, FLOOR0 + 0.85, z, z + 0.72); }
    box('white', ...X(0.05, 0.4), FLOOR0, FLOOR0 + 1.3, 17.7, 18.3);
    for (const [a, b] of windowRuns(s > 0 ? OFFICE_DOORS[1] : OFFICE_DOORS[0], 13.3, 28.9)) { // 鐵窗只裝在窗戶上，門口留空
      for (let z = a + 0.06; z < b; z += 0.13) box('steel', ...X(0.05, 0.07), FLOOR0 + 0.85, FLOOR0 + 2.4, z, z + 0.02, false);
      for (const h of [0.88, 1.6, 2.36]) box('steel', ...X(0.045, 0.075), FLOOR0 + h, FLOOR0 + h + 0.03, a, b, false);
    }
  }
  // 中棟東走廊盡頭：抿石子牆、電梯與機房門
  const lift = buildLift({ boxes, doors, signs }, { box, FLOOR0, FLOOR_H, SLAB, top: FLOOR0 + 3 * FLOOR_H + 0.9 });
  for (let L = 0; L < 3; L++) {
    const y = FLOOR0 + L * FLOOR_H;
    box('steel', 13.4, 14.25, y, y + 2.7, 32.66, 32.7, false); box('concrete', 13.46, 14.19, y, y + 2.1, 32.64, 32.66, false); box('dark', 13.46, 14.19, y + 2.2, y + 2.65, 32.64, 32.66, false);
  }
  { // 二樓東走廊：深藍沙發、盆栽、冷氣、校史室木牌
    const y = FLOOR0 + FLOOR_H;
    for (const z of [15.6, 16.35]) { box('navy', 13.35, 14.1, y, y + 0.45, z, z + 0.72); box('navy', 13.35, 13.6, y + 0.45, y + 1, z, z + 0.72); }
    for (let i = 0; i < 6; i++) { const z = 19.5 + i * 0.75; rod('red', [15.85, y, z], [15.85, y + 0.32, z], 0.13, 0.2); trees.push([15.85, z, 0.16, y + 0.1]); }
    box('white', 13.35, 13.7, y, y + 1.05, 14.2, 15.3); for (let i = 0; i < 9; i++) box('window', 13.7, 13.705, y + 0.06 + (i / 3 | 0) * 0.33, y + 0.33 + (i / 3 | 0) * 0.33, 14.25 + i % 3 * 0.35, 14.53 + i % 3 * 0.35, false); box('dark', 13.35, 13.75, y, y + 1.3, 13.4, 13.9); // 格子櫃、飲水機
    for (const z of [11.9, 13.2, 15.2]) { box('white', 13.35, 13.7, y + 2.45, y + 3, z, z + 0.85, false); box('dark', 13.7, 13.71, y + 2.5, y + 2.95, z + 0.08, z + 0.53, false); }
    signs.push({ text: '校史室', vertical: true, x: 13.36, y: y + 1.55, z: 17.9, ry: Math.PI / 2, w: 0.24, h: 1, bg: '#a0522d', fg: '#1a1512' },
      { text: '遊戲諮商室', x: 13.33, y: y + 2.75, z: 17.2, ry: Math.PI / 2, w: 0.9, h: 0.26, bg: '#f0e6b8', fg: '#2b5a3a' });
  }
  // 中棟西走廊盡頭的樓梯：通三層，也是往後棟、操場最近的樓梯
  wing({ side: 'n', a0: -16.5, a1: -12.5, edge: 29, depth: 7.5, floors: 3, bare: true, backC: 'lime', bays: [{ type: 'stair', a0: -16.5, a1: -12.5, flip: true, rail: 'lime', down: true }] });
  for (let L = 0; L < 4; L++) {
    const y = FLOOR0 + L * FLOOR_H;
    box('slab', -16.5, -15.5, L ? y - SLAB : 0, y, 31.5, L < 3 ? 32.6 : 36.5); if (!L) { box('slab', -16.5, -15.5, 0, y, 36.3, 36.5); box('slab', -12.5, -12.3, 0, y, 32.6, 36.3); } // 一樓這裡也有往地下室的樓梯
    if (L < 3) box('whiteTile', -16.5, -15.4, y, y + FLOOR_H - SLAB, 31.4, 31.6), box('whiteTile', -16.6, -16.5, y - SLAB, y + FLOOR_H, 31.4, 36.6), box('whiteTile', -16.5, -12.5, y, y + FLOOR_H, 36.46, 36.6);
  }

  // 川堂：淡紫色磁磚牆、兩側彩繪、天花板雲彩
  box('floorTile', -15.5, 16.3, FLOOR0 + 0.012, FLOOR0 + 0.02, 3.5, 6.5, false); box('floorTile', -7.4, 7.4, FLOOR0, FLOOR0 + 0.02, -8.2, 3.5, false);
  for (const s of [-1, 1]) {
    const X = (a, b) => [Math.min(s * a, s * b), Math.max(s * a, s * b)];
    box('lilac', ...X(7.36, 7.4), FLOOR0, FLOOR0 + 7.2, -6.5, 3.5, false);
    box('lilac', ...X(6.9, 7.65), FLOOR0, FLOOR0 + 6.9, 2.9, 3.6);
    for (const [y, h, seed] of [[FLOOR0 + 1.7, 3, 1], [FLOOR0 + 5.35, 3, 2]]) signs.push({ mural: seed + (s > 0 ? 2 : 0), x: s * 7.34, y, z: -1.9, ry: -s * Math.PI / 2, w: 8.8, h });
    rod('white', [s * 7, FLOOR0 + 2.95, 2.88], [s * 7, FLOOR0 + 2.95, 2.75], 0.13);
  }
  signs.push({ mural: 'sky', x: 0, y: FLOOR0 + 6.86, z: -1.6, rx: Math.PI / 2, ry: 0, w: 14.7, h: 9.6 });
  for (const z of [-4.2, 0.6]) box('white', -7.4, 7.4, FLOOR0 + 6.25, FLOOR0 + 6.88, z, z + 0.5, false);
  box('lilac', -0.15, 0.15, FLOOR0 + 6.4, FLOOR0 + 6.88, -6.5, 3.5, false);
  box('paleBlue', -7.4, 7.4, FLOOR0 + 2.75, FLOOR0 + 3.3, 3.2, 3.5, false);
  for (const [x, z] of [[-5.6, -4.3], [5.6, -4.3], [-0.2, 0.5], [0.2, 0.5]]) beam('dark', [x, FLOOR0 + 6.05, z], [0.12, 0.5, 0.3], [0.5, x > 0 ? -0.5 : 0.5, 0]); // 投射燈
  { // 處室以南：地下室的挑高空間，一樓走不進去
    const y = FLOOR0, top = y + FLOOR_H - SLAB;
    box('wall', -12.3, 13.1, y, top, 29.5, 29.7); for (const x of [-12.5, 13.1]) box('pinkTile', x, x + 0.2, y, top, 29.5, 37);
  }
  { // 西走廊南段（輔導室外）：對面是 104 教室的粉紅磚牆，盡頭是鐵捲門與綠色樓梯
    const y = FLOOR0, X = -15.5, top = y + FLOOR_H - SLAB, z0 = BACK.edge + 3, z1 = BACK.south;
    box('pinkTile', X - 0.02, X + 0.1, y, top, z0, z1); for (const [a, b] of [[z0 - 0.02, z0 + 0.4], [25.3, 25.8], [z1 - 0.45, z1 + 0.02]]) { box('pinkTile', X, X + 0.32, y, top, a, b); box('postGrey', X + 0.32, X + 0.36, y + 0.1, y + 1.35, b - 0.08, b, false); }
    box('steelCream', X + 0.1, X + 0.28, y + 1.75, y + 2.5, 23.1, 23.55, false); box('gold', X + 0.28, X + 0.285, y + 1.75, y + 1.82, 23.1, 23.55, false); // 電箱
    for (const z of [23, 24.4]) box('dark', X + 0.1, X + 0.14, y + 2.5, top, z + 0.2, z + 0.24, false);
    for (const z of [22]) { box('sofa', X + 0.12, X + 0.82, y, y + 0.42, z, z + 0.72); box('sofa', X + 0.12, X + 0.32, y + 0.42, y + 0.85, z, z + 0.72); }
    lumps.push({ color: 'dark', at: [X + 0.35, y + 0.4, 26.3], size: [0.22, 0.42, 0.26], rot: 1 }); // 黑色回收袋
    box('steel', X, -12.6, y + 2.45, top, z1 - 0.28, z1); for (const [a, b] of [[X, X + 0.1], [-12.7, -12.6]]) box('steel', a, b, y, y + 2.45, z1 - 0.2, z1 - 0.08); // 鐵捲門箱與兩側滑軌
    box('red', X + 0.1, X + 0.5, top - 0.22, top - 0.14, z1 - 0.36, z1 - 0.28, false); box('red', X + 0.1, X + 0.18, y + 2.3, top - 0.14, z1 - 0.36, z1 - 0.28, false); box('red', -12.72, -12.66, y, y + 2.6, z1 - 0.36, z1 - 0.3, false);
    box('frosted', -14.35, -13.75, y + 0.35, y + 2, 36.4, 36.45, false); box('white', -14.35, -13.75, y + 1.3, y + 1.34, 36.38, 36.4, false); // 樓梯下透光的窗
  }
  { // 西走廊：矮牆上的盆栽、餐車、黃色告示牌；轉角的凸面鏡
    const y = FLOOR0;
    for (let i = 0; i < 5; i++) { const z = 8 + i * 0.7; box(i % 2 ? 'step' : 'white', -15.5, -15.25, y + 0.96, y + 1.14, z, z + 0.3, false); trees.push([-15.37, z + 0.15, 0.085, y + 1.05]); }
    for (const h of [0.35, 0.85]) box('steel', -15.1, -14.55, y + h, y + h + 0.04, 9.4, 10.4, false);
    for (const [x, z] of [[-15.1, 9.4], [-14.59, 9.4], [-15.1, 10.36], [-14.59, 10.36]]) box('steel', x, x + 0.04, y, y + 1.05, z, z + 0.04, false);
    boxes.push({ color: null, solid: true, x0: -15.1, x1: -14.55, y0: y, y1: y + 0.9, z0: 9.4, z1: 10.4 });
    for (const s of [-1, 1]) beam('yellow', [-14.75, y + 0.3, 14.3 + s * 0.1], [0.3, 0.62, 0.02], [-s * 0.3, 0, 0]);
    rod('steel', [13.35, y + 1.9, 6.35], [13.42, y + 1.9, 6.3], 0.24);
  }
  { // 中棟一樓北面：辦公室大門、玻璃磚、電視、布告欄、世界地圖
    const Z = 6.5, y = FLOOR0, w = (c, a, b, y0, y1, off = 0) => box(c, a, b, y + y0, y + y1, Z - off, Z + 0.2);
    w('pinkTile', -12.5, -3.9, 0, 3.3); w('pinkTile', 4.9, 13.3, 0, 3.3);
    for (const x of [-5, 5.5]) w('pinkTile', x, x + 0.5, 0, 3.3, 0.15);
    for (const [a, b] of [[-3.9, -2.8], [3.8, 4.9]]) { w('granite', a, b, 0, 0.3); w('glassBlock', a, b, 0.3, 2.8); w('white', a, b, 2.8, 3.3); }
    for (const [a, b] of [[-2.8, -1.25], [2.25, 3.8]]) { w('granite', a, b, 0, 2.8); w('white', a, b, 2.8, 3.3); }
    w('white', -1.25, 2.25, 2.7, 3.3); box('steel', -1.25, 2.25, y + 2.3, y + 2.36, Z, Z + 0.12); box('glass', -1.25, 2.25, y + 2.36, y + 2.7, Z + 0.04, Z + 0.08);
    for (const [a, b] of [[0, 0.75], [0.75, 1.5], [1.5, 2.25]]) {
      box('glass', a, b, y, y + 2.3, Z + 0.04, Z + 0.08);
      for (const q of [a, b - 0.05]) box('steel', q, q + 0.05, y, y + 2.3, Z, Z + 0.12);
      for (let q = a + 0.1; q < b - 0.05; q += 0.1) box('white', q, q + 0.012, y + 0.1, y + 2.25, Z + 0.02, Z + 0.035, false);
      for (let h = 0.1; h < 2.25; h += 0.1) box('white', a, b, y + h, y + h + 0.012, Z + 0.02, Z + 0.035, false);
      box('maroon', a + 0.05, b - 0.05, y + 1.05, y + 1.25, Z, Z + 0.02, false);
    }
    door({ x: -1.24, z: Z + 0.17, y, w: 1.24, h: 2.28, dir: [1, 0], slide: 1.2, style: 'entry' }); // 最西側那片是拉門
    box('screen', 2.35, 3.75, y + 1.85, y + 2.65, Z - 0.08, Z, false);
    const on = (text, x, h, W, H, bg, fg, more) => signs.push({ text, x, y: y + h, z: Z - 0.03, ry: Math.PI, w: W, h: H, bg, fg, ...more });
    on('辦公室', -1.5, 1.6, 0.26, 0.95, '#5a3020', '#101010', { vertical: true });
    [['健康促進', '課程教學'], ['藝術美感', '永續發展'], ['課程教學', '科技教育'], ['健康促進', '藝術美感']].forEach((row, i) => row.forEach((n, k) => on(n, -1.98 - k * 0.55, 2.3 - i * 0.32, 0.52, 0.26, '#bfe3f2', '#1d3f78')));
    on('教室平面圖', 3.35, 1, 0.5, 0.75, '#d9ecf5', '#2d6f9f'); on('教室平面圖', 2.75, 1, 0.5, 0.75, '#f3dce8', '#a04a7a');
    on('3F　視聽教室・圖書室\n2F　校長室・電腦教室\n1F　學生事務處・教師辦公室・輔導室\n教務處・總務處', 7, 1.75, 1.6, 0.95, '#f5f5f2', '#333333', { fine: true });
    box('steel', 7.95, 10.35, y + 0.95, y + 2.25, Z - 0.05, Z, false); box('board', 8, 10.3, y + 1, y + 2.2, Z - 0.06, Z - 0.05, false);
    [8.4, 8.95, 9.5, 10].forEach((x, i) => box(['paleBlue', 'white', 'mural', 'yellow'][i], x - 0.2, x + 0.2, y + 1.2, y + 1.85, Z - 0.07, Z - 0.06, false));
    signs.push({ image: 'assets/world-map.jpg', x: -8.8, y: y + 1.62, z: Z - 0.03, ry: Math.PI, w: 5.4, h: 2.9 });
  }
  // 中棟室內：依 115 學年度平面位置圖隔間。
  // 牆：[方向, 位置, 起, 迄, 門...]；x 牆沿 x 走、z 牆沿 z 走。房間：[名稱, x0, x1, z0, z1, 門位置, 朝向]
  const WX = -12.5, EX = 13.1, INNER = 29.5; // INNER：二樓東西向室內走廊的北牆
  const plans = [{
    walls: [...OFFICE_DOORS.map((d, i) => ['z', i ? EX : WX, 13.2, 29.5, ...d]), ['z', -4.7, 6.7, 11.1], ['z', 5.6, 6.7, 11.1], ['z', -4.7, 13.2, 29.5, 14.7, 22.85], ['z', 5.6, 13.2, 29.5, 14.7, 22.85], ['x', 11.1, -12.3, -4.5, TOILETS.list[1].door], ['x', 11.1, 5.6, 13.1, TOILETS.list[0].door],
      ['x', 13.2, -12.3, -4.7], ['x', 13.2, 5.8, EX], ['x', 21.35, -12.3, -4.7], ['x', 21.35, 5.8, EX]], // 四個處室一樣大，前後兩間合起來等於大辦公室的長度；南牆對齊二樓的 INNER
    rooms: [['總務處', -12.3, -4.7, 13.4, 21.35, 'w', 14.85], ['輔導室', -12.3, -4.7, 21.55, 29.5, 'w', 23], ['教師辦公室', -4.5, 5.6, 6.7, 29.5, 'n', -0.62],
      ['教務處', 5.8, EX, 13.4, 21.35, 'e', 14.85], ['學務處', 5.8, EX, 21.55, 29.5, 'e', 23]],
  }, {
    walls: [['x', 6.5, WX, EX + 0.2, 0.5], ['z', WX, 11.1, 29.7, 15.5, 27], ['z', WX, 32.5, 37], ['z', EX, 11.1, 29.7, 19.1, 21.1, 28.4], ['x', 12.7, -12.3, EX], ['x', 20, -12.3, EX],
      ['z', 0.4, 12.9, 20], ['z', -4, 20.2, 29.5], ['z', 5, 20.2, 29.5], ['x', 24.75, 5.2, EX], ['x', INNER, WX + 0.2, EX, -2.8]],
    rooms: [['校長室', -8.35, 9.15, 6.7, 12.7, 'n', 0.5], ['食育美學堂', -12.3, 0.4, 12.9, 20, 'w', 15.5], ['校史室', 0.6, EX, 12.9, 20, 'e', 19.1],
      ['資訊室', -12.3, -4, 20.2, 29.5, 'w', 27], ['人事室', 5.2, EX, 20.2, 24.75, 'e', 21.1], ['主計室', 5.2, EX, 24.95, 29.5, 'e', 28.4],
      ['電腦教室', -3.8, 5, 20.2, 29.5, 's', -2.8], ['資科程創教室', -9.8, 10.5, 32.7, 42.2, 'c', 0]],
  }, {
    walls: [['x', 6.5, WX, EX + 0.2, ...AV.doors], ['z', WX, 11.1, 37, 13.5, 25, LIB.doors[0]], ['z', EX, 11.1, 37, 15, LIB.doors[1]], ['z', AV.x0 - 0.2, 6.7, 28.2], ['z', AV.x1, 6.7, 28.2], ['x', 11.1, -8.5, AV.x0 - 0.2], ['x', 11.1, AV.x1, 9.3],
      ['x', 21.5, -12.3, AV.x0 - 0.2], ['x', AV.z1, AV.x0, AV.x1], ['x', 28.2, -12.3, EX]],
    rooms: [['個團輔室', -12.3, AV.x0 - 0.2, 11.3, 21.5, 'w', 13.5], ['陽光教室(3)', -12.3, AV.x0 - 0.2, 21.7, 28.2, 'w', 25], ['視聽教室', AV.x0, AV.x1, AV.z0, AV.z1, 'n', AV.doors[0]],
      ['圖書館', LIB.x0, LIB.x1, LIB.z0, 42.2, 'w', LIB.doors[0]], ['音樂教室', AV.x1 + 0.2, EX, 11.3, 28.2, 'e', 15]],
  }];
  plans.forEach((plan, L) => {
    const y = FLOOR0 + L * FLOOR_H, yt = y + FLOOR_H - SLAB;
    for (const [axis, at, p0, p1, ...doors] of plan.walls) {
      const outer = (axis === 'x' && at === 6.5) || at === WX || at === EX || at === INNER;
      const part = (c, a, b, ya, yb, inset = 0) => axis === 'x' ? box(c, a, b, ya, yb, at + inset, at + 0.2 - inset) : box(c, at + inset, at + 0.2 - inset, ya, yb, a, b);
      const wcWall = L === 0 && at === 11.1, hw = wcWall ? TOILETS.half + 0.05 : (L === 1 && at === EX) || (L === 0 && (at === EX || at === WX)) ? 0.52 : 0.7, own = d => hw < 0.6 || (L === 2 && (at === 6.5 || LIB.doors.includes(d))); // own：門框與門片畫在各間教室的檔案
      const leaves = d => { // 雙開門，往室內開
        const n = at === EX || at === -4.7 || at === INNER ? -1 : 1, q = n > 0 ? at + 0.24 : at - 0.04, X = axis === 'x', style = screen ? 'office' : 'steel';
        for (const s of [-1, 1]) door({ x: X ? d + s * (hw - 0.01) : q, z: X ? q : d + s * (hw - 0.01), y, w: hw - 0.02, h: 2.26, dir: X ? [-s, 0] : [0, -s], into: X ? [0, n] : [n, 0], swing: 1.62, style, pair: `${L},${at},${d}` });
      }, screen = (L === 0 && p1 - p0 > 5 && (at === 5.6 || at === -4.7 || at === 13.2 || at === 21.35) && p0 > 5) || (L === 1 && at === 24.75); // screen：辦公室隔間牆，上方是一排玻璃
      const solid = (a, b) => {
        if (screen && b - a > 1.5) {
          part('steelCream', a, b, y, y + 2.15); part('glass', a, b, y + 2.15, y + 2.72, 0.07); part('steelCream', a, b, y + 2.72, yt);
          const n = Math.round((b - a) / 1.1); for (let i = 0; i <= n; i++) { const q = a + (b - a) * i / n; part('steel', Math.max(a, q - 0.025), Math.min(b, q + 0.025), y + 2.15, y + 2.72, 0.03); }
          for (const h of [2.13, 2.7]) part('steel', a, b, y + h, y + h + 0.04, -0.005); return;
        }
        if (!outer || b - a < 1.5) return part(outer ? 'pinkTile' : 'wall', a, b, y, yt);
        part('pinkTile', a, b, y, y + 0.9); part('glass', a, b, y + 0.9, y + 2.4, 0.07); part('pinkTile', a, b, y + 2.4, yt);
        const s0 = at === EX || at === INNER ? at - 0.02 : at + 0.2;
        for (const [ya, yb] of [[y, y + 0.9], [y + 2.4, yt]]) axis === 'x' ? box('wall', a, b, ya, yb, s0, s0 + 0.02, false) : box('wall', s0, s0 + 0.02, ya, yb, a, b, false);
        const n = Math.round((b - a) / 1.1);
        for (let i = 0; i <= n; i++) { const q = a + (b - a) * i / n; part('tile', Math.max(a, q - 0.04), Math.min(b, q + 0.04), y + 0.9, y + 2.4, 0.04); }
        for (const h of [0.9, 1.3, 1.7, 2.34]) part('tile', a, b, y + h, y + h + 0.05, 0.045);
      };
      let p = p0;
      for (const d of doors) { solid(p, d - hw); part(outer ? 'pinkTile' : screen ? 'steelCream' : 'wall', d - hw, d + hw, y + (wcWall ? 2.15 : hw < 0.6 ? 2.95 : 2.3), yt); p = d + hw; if (!own(d)) leaves(d); }
      solid(p, p1);
    }
    for (const [name, x0, x1, z0, z1, side, d] of plan.rooms) {
      const [x, z, ry, sx, sz] = { n: [d, 5, Math.PI, d, 6.48], w: [-14, d, -Math.PI / 2, WX - 0.02, d], e: [14.8, d, Math.PI / 2, EX + 0.22, d], s: [d, 31, 0, d, 29.72], c: [d, 31.1, Math.PI, d, 32.47], iw: [-5.5, d, -Math.PI / 2, -4.02, d] }[side];
      rooms.push({ name, x0, x1, y, z0, z1, door: [x, z], dir: ry });
      if (!['人事室', '主計室', '資科程創教室'].includes(name)) doorSign(name, sx, y + (name === '校史室' || OFFICES.includes(name) ? 3.12 : 2.65), sz, ry);
      if (OFFICES.includes(name)) doorSign(name, sx, y + 3.12, OFFICE_DOORS[side === 'w' ? 0 : 1][name === '總務處' || name === '教務處' ? 1 : 3], ry); // 另一端的門也掛名牌
      if (CUSTOM.includes(name)) continue;
      // 門口先留出走道再擺桌椅
      side === 's' ? furnish(kindOf(name), x0, x1, z0, z1, y) : side === 'n' ? furnish(kindOf(name), x0, x1, z0 + (z1 - z0 > 8 ? 1 : 0), z1, y, 3.4) : furnish(kindOf(name), x0, x1, z0, z1, y, 3.4);
    }
  });
  { // 二樓東西向室內走廊：南牆是資科程創教室的彩繪白牆與高窗
    const y = FLOOR0 + FLOOR_H, yt = y + FLOOR_H - SLAB, Z = 32.5;
    box('vinyl', -12.3, 13.1, y, y + 0.014, 29.7, 32.5, false); box('terrazzo', 13.1, 13.4, y + 0.012, y + 0.02, 29.7, 32.5, false);
    box('maroon', 3.8, 11.9, y, y + 0.12, Z - 0.015, Z, false);
    box('tile', 11.9, 12.95, y, y + 2.05, Z - 0.03, Z, false); for (const [a, b] of [[0.12, 0.85], [0.95, 1.95]]) box('paleBlue', 12.02, 12.83, y + a, y + b, Z - 0.04, Z - 0.03, false);
    signs.push({ mural: 'itcm', x: 7.7, y: y + 1.13, z: Z - 0.02, ry: Math.PI, w: 7.8, h: 1.8 });
    box('wood', 9.4, 11.4, y + 0.42, y + 0.46, Z - 0.42, Z - 0.02); box('trunk', 9.45, 11.35, y, y + 0.42, Z - 0.38, Z - 0.02); // 鞋櫃
    for (let i = 0; i <= 5; i++) box('wood', 9.4 + i * 0.39, 9.45 + i * 0.39, y, y + 0.42, Z - 0.42, Z - 0.36, false);
    box('wood', 9.4, 11.4, y + 0.2, y + 0.23, Z - 0.42, Z - 0.36, false);
    box('green', 10.6, 12, y + 0.72, y + 0.77, 29.72, 30.4); box('white', 10.7, 11.3, y, y + 0.72, 29.75, 30.35); box('screen', 11.1, 11.7, y + 0.77, y + 1.05, 29.8, 30.25, false); // 印表機桌
    box('steel', 7.2, 9.2, y + 0.7, y + 2.1, 29.9, 29.95); box('white', 7.7, 8.7, y + 0.9, y + 1.9, 29.95, 29.96, false); for (const x of [7.25, 8.75]) box('red', x, x + 0.4, y + 0.85, y + 2, 29.95, 29.965, false); // 移動白板
    for (const x of [-9, -5, -1, 3, 7, 11]) box('line', x - 0.6, x + 0.6, y + 3.15, y + 3.22, 31, 31.25, false);
    for (const x of [-7.5, 5.1]) box('white', x - 0.2, x + 0.2, yt - 0.4, yt, 29.7, 32.5, false);
    box('steel', -12, 4, yt - 0.62, yt - 0.56, 30.2, 30.5, false);
  }
  buildToilets({ y: FLOOR0, box, rod, door, signs, rooms });
  buildRooms({ door, beams, rods, lumps, FLOOR0, FLOOR_H, SLAB, RAIL, BACK, box, beam, bar, rod, boxes, signs, polys, arcs, arcPoints });
  // 3 後棟（兩層）
  const west = [wc(-62.5, -58.5), { type: 'stair', a0: -58.5, a1: -54.1 }];
  wing({
    side: 'n', a0: -62.5, a1: -15.5, edge: BACK.edge, depth: BACK.south - BACK.edge, floors: 2, backDoor: true, endRails: [true, false],
    bays: [...west, ...classrooms(-54.1, -36.6, [['幼兒教室'], ['幼兒休息室']]), ...classrooms(-36.6, -15.5, [['105'], ['104']])], // 104 的東牆就是輔導室對面那道牆
    upper: [...west, ...classrooms(-54.1, -15.5, ['自然教室(1)', '自然教室(2)', '自然教室(3)', '積木教室'].map(n => [, n]))],
    floorC: 'terrazzo', exits: [[-45.2, -36.75]], gaps: [{ levels: [0, 1], a0: -62.5, a1: -58 }], skin: true, tray: true,
    cols: [-54.1, -49.7, -45.4, -36.6, -32.2, -27.85, -23.5, -19.1],
  });
  for (const y of [FLOOR0, FLOOR0 + FLOOR_H]) box('whiteTile', -15.9, -15.45, y, y + FLOOR_H - SLAB, BACK.edge - 0.35, BACK.edge + 0.1); // 後棟走廊口的磁磚柱

  const r3 = FLOOR0 + 3 * FLOOR_H, r2 = FLOOR0 + 2 * FLOOR_H;

  // 前棟正面：白磁磚大拱門、紅磚階梯、挑高穿堂裡的弧形陽台
  box('capGreen', -8.05, 8.05, FLOOR0 + 8.1, FLOOR0 + 8.2, -8.05, -7.45, false);
  arches.push({ color: 'facade', x: 0, z: -8, width: 16, depth: 0.5, y0: FLOOR0, y1: FLOOR0 + 8.1, rx: 7.2, ry: 6 });
  for (const s of [-1, 1]) { box('facade', Math.min(s * 8, s * 7), Math.max(s * 8, s * 7), 0, FLOOR0, -8, -7.5); boxes.push({ color: null, solid: true, x0: Math.min(s * 8, s * 7), x1: Math.max(s * 8, s * 7), y0: FLOOR0, y1: FLOOR0 + 2, z0: -8, z1: -7.5 }); } // 上面由拱門牆接手，兩者不重疊
  box('slab', -8, 8, 0, FLOOR0, -8.2, -6.5);
  for (let i = 0; i < 6; i++) box('step', -8.5, 8.5, 0, FLOOR0 - i * 0.15, -8.2 - (i + 1) * 0.36, -8.2 - i * 0.36);
  for (const s of [-1, 1]) for (let i = s < 0 ? 3 : 0; i < 5; i++) { // 階梯兩側的白色花盆
    const x = s * 8.9, z = -8.3 - i * 0.55, y = 0.75 - i * 0.15;
    box('concrete', x - 0.25, x + 0.25, 0, y, z - 0.27, z + 0.27);
    rod('white', [x, y, z], [x, y + 0.6, z], 0.13, 0.24);
  }
  // 正門右側（西側）的無障礙坡道
  box('concrete', -9.4, -8.5, 0, FLOOR0, -9.5, -8.1);
  for (let i = 0; i < 12; i++) boxes.push({ color: null, solid: true, x0: -9.4 - (i + 1) * 0.9, x1: -9.4 - i * 0.9, y0: 0, y1: FLOOR0 * (1 - (i + 1) / 13), z0: -9.5, z1: -8.1 });
  beam('concrete', [-14.8, 0.37, -8.8], [10.84, 0.12, 1.4], [0, 0, 0.083]);
  beam('facade', [-14.8, 0.33, -9.55], [10.84, 0.55, 0.12], [0, 0, 0.083]);
  beam('steel', [-14.8, 1.35, -9.55], [10.84, 0.05, 0.05], [0, 0, 0.083]);
  for (let i = 0; i <= 6; i++) { const h = FLOOR0 * i / 6; box('steel', -20.2 + i * 1.8 - 0.02, -20.2 + i * 1.8 + 0.02, h, h + 0.9, -9.57, -9.53); }
  blocker(-20.2, -9.4, -9.62, -9.5, 2);
  const y2 = FLOOR0 + FLOOR_H;
  { // 川堂二樓：走廊直接連到圓弧陽台，只有一道弧牆
    const A = Math.PI - 0.426, Z = Math.PI + 0.426; arcs.push({ color: 'whiteTile', x: 0, z: 19.8, r: 17.9, from: A, to: Z, y0: y2 - 0.5, y1: y2 + RAIL }, { color: 'whiteTile', x: 0, z: 19.8, r: 17.72, from: A, to: Z, y0: y2, y1: y2 + RAIL });
    for (let i = 0; i < 26; i++) { const q = A + (i + 0.5) * 0.852 / 26; beam('sill', [17.81 * Math.sin(q), y2 + RAIL + 0.03, 19.8 + 17.81 * Math.cos(q)], [0.852 / 26 * 17.9 + 0.02, 0.06, 0.26], [0, q, 0]); }
    polys.push({ color: 'terrazzo', points: arcPoints(0, 19.8, 17.74, A, Z), y0: y2, y1: y2 + 0.012 }); solidPoly(arcPoints(0, 19.8, 17.8, A, Z, 24), y2, y2 - 0.3); solidArc(0, 19.8, 17.81, A, Z, y2, y2 + RAIL + 0.05);
  }
  polys.push({ color: 'slab', points: arcPoints(0, 19.8, 17.86, Math.PI - 0.426, Math.PI + 0.426), y0: y2 - 0.3, y1: y2 });
  signs.push({ emblem: true, x: 0, y: y2 + 0.35, z: 1.84, ry: Math.PI, w: 1.5, h: 1.1 },
    { emblem: true, x: 0, y: r3 + 0.2, z: -7.62, ry: Math.PI, w: 1.7, h: 1.25 },
    ...[...'和仁國民小學'].map((text, i) => ({ text, x: 3.85 - i * 1.56, y: FLOOR0 + 7.12, z: -8.03, ry: Math.PI, w: 1.15, h: 1.15, fg: '#b98a2c' })),
    { text: '彰 化 縣\n和 美 鎮', x: 6.05, y: FLOOR0 + 7.12, z: -8.03, ry: Math.PI, w: 2.7, h: 1.3, fg: '#b98a2c' });

  // 中棟南端：兩側圓弧角、中央弧面
  const y1f = FLOOR0 + FLOOR_H;
  for (const [a, b] of [[-12.7, -10], [10.7, 13.5]]) box('whiteTile', a, b, 0, y1f - 0.3, 37.15, 40.2);
  buildBasement({ polys, box, arcs, top: y1f - 0.3, rod, door });
  for (const [a, b] of [[-12.7, -10], [10.7, 13.5]]) box('slab', a, b, y1f - 0.3, y1f, 37, 37.15); // 補上地下室挑高處天花板的縫
  box('slab', -10, 10.7, y1f - 0.3, y1f, 37, 40.2); box('whiteTile', -12.7, -10, y1f - 0.3, r2 - 0.3, 37.15, 40.2); box('whiteTile', 10.7, 13.5, y1f - 0.3, r2 - 0.3, 37.15, 40.2);
  // 南端（視聽教室與圖書室上方）比北邊的屋頂高出將近一層，四周白牆、灰綠壓頂（依空拍照；高度由照片比例估計）
  const HIGH = r3 + 3.5, HZ = 30.4;
  for (const [a, b, c, d] of [[-15.44, -15.19, HZ, 39.9], [15.99, 16.24, HZ, 39.9], [-15.19, 15.99, HZ, HZ + 0.25], [-12.7, 13.5, 39.95, 40.22]]) { box('whiteTile', a, b, r3, HIGH, c, d); box('capGreen', a - 0.04, b + 0.04, HIGH, HIGH + 0.08, c - 0.04, d + 0.04, false); }
  box('whiteTile', 15.99, 16.24, 0, r3, 37.2, 39.9); box('window', 16.24, 16.26, r3 + 1.6, r3 + 2.3, 32.2, 33, false); box('white', 16.235, 16.25, r3 + 1.52, r3 + 2.38, 32.12, 33.08, false); // 東側牆由屋頂直落到地面，與圓柱相切
  box('whiteTile', -15.19, -12.7, r3, r3 + 0.3, 37, 39.9);
  box('slab', -15.19, 15.99, HIGH - 0.9, HIGH - 0.65, HZ + 0.25, 39.95); box('roofDark', -15.19, 15.99, HIGH - 0.65, HIGH - 0.62, HZ + 0.25, 39.95, false);
  for (const c of [-9.2, 10]) for (let i = 0; i < 4; i++) { const x = c - 1.05 + i * 0.7; box('window', x - 0.24, x + 0.24, r3 + 1.5, r3 + 2.4, 40.22, 40.24, false); box('white', x - 0.31, x + 0.31, r3 + 1.42, r3 + 2.48, 40.215, 40.23, false); }
  rod('white', [-12.4, HIGH - 0.62, 37.4], [-12.4, HIGH + 0.5, 37.4], 0.32); rod('white', [-12.4, HIGH + 0.5, 37.4], [-12.4, HIGH + 1.05, 37.4], 0.5, 0.42); // 通風球
  for (const x of [-12.7, 13.5]) {
    rod('whiteTile', [x, 0, 39.9], [x, HIGH, 39.9], 2.7); rod('capGreen', [x, HIGH, 39.9], [x, HIGH + 0.08, 39.9], 2.74); rod('roofDark', [x, HIGH + 0.08, 39.9], [x, HIGH + 0.1, 39.9], 2.5);
    for (const h of [r3 + 1.3, r3 + 2.3]) { const q = x < 0 ? -0.5 : 0.5; beam('window', [x + 2.7 * Math.sin(q), h, 39.9 + 2.7 * Math.cos(q)], [0.6, 0.85, 0.06], [0, q, 0]); beam('white', [x + 2.69 * Math.sin(q), h, 39.9 + 2.69 * Math.cos(q)], [0.74, 1, 0.05], [0, q, 0]); } // 圓柱上的直窗
    blocker(x - 2.3, x + 2.3, 37.6, 42.2);
  }
  polys.push({ color: 'whiteTile', points: arcPoints(0.4, 25.2, 17.02, -0.475, 0.475), y0: y2 + 3.2, y1: y2 + FLOOR_H - 0.31 });
  for (const y of [y2 + FLOOR_H + 1.6]) for (const x of [-8.5, 9.3]) box('teal', x - 0.8, x + 0.8, y, y + 0.9, 40.2, 40.24, false);
  [...'和仁國小'].forEach((text, i) => signs.push({ text, x: -3 + i * 2.1, y: r3 + 1.95, z: 40.25, ry: 0, w: 1.25, h: 1.25, fg: '#b98a2c' }));
  // 前棟與中棟交接處的半圓陽台
  for (const [x, a] of [[-15.5, -Math.PI], [16.3, 0]]) for (let L = 1; L <= 3; L++) {
    const y = FLOOR0 + L * FLOOR_H;
    const h = L < 3 ? RAIL : 0.9; // 走廊在這裡直接往外凸成半圓，外白內粉的弧牆一道到底
    arcs.push({ color: L < 3 ? 'whiteTile' : 'tile', x, z: 15, r: 2.2, from: a, to: a + Math.PI, y0: y - 0.45, y1: y + h }, { color: L < 3 ? 'pinkTile' : 'tile', x, z: 15, r: 2.02, from: a, to: a + Math.PI, y0: y, y1: y + h });
    for (let i = 0; i < 18; i++) { const q = a + (i + 0.5) * Math.PI / 18; beam(L < 3 ? 'mint' : 'tile', [x + 2.11 * Math.sin(q), y + h + 0.025, 15 + 2.11 * Math.cos(q)], [Math.PI / 18 * 2.24 + 0.02, 0.05, 0.26], [0, q, 0]); }
    if (L === 1 && x > 0) arcs.push({ color: 'cyan', x, z: 15, r: 2.23, from: a, to: a + Math.PI, y0: y - 0.42, y1: y - 0.12 });
    if (L < 3) { polys.push({ color: 'epoxy', points: arcPoints(x, 15, 2.03, a, a + Math.PI, 20), y0: y, y1: y + 0.012 }); solidPoly(arcPoints(x, 15, 2.14, a, a + Math.PI, 20), y, y - 0.3); solidArc(x, 15, 2.11, a, a + Math.PI, y, y + h + 0.05); }
    polys.push({ color: 'slab', points: arcPoints(x, 15, 2.16, a, a + Math.PI), y0: y - 0.3, y1: y });
  }
  buildCourtyard({ FLOOR0, FLOOR_H, SLAB, RAIL, BACK, box, beam, bar, rod, boxes, signs, polys, arcs, lumps, trees, paint, blocker, arcPoints, solidPoly });

  // 屋頂：深灰色防水層、架高的太陽能板、樓梯間、水塔
  for (const [x0, x1, y, z0, z1] of [[-63, 61.8, r3, -7.9, 6.2], [-15.2, 16, r3, 6.5, 30.4], [-62.2, -16.2, r2, 18.7, 31.2]]) box('roofDark', x0, x1, y, y + 0.025, z0, z1, false);
  for (const [x0, x1, y, z0, z1] of [[-50, -17, r3, -7, 6], [-15, 16, r3, -7, 4.5], [16.6, 48, r3, -7, 6],
    [-15, 0.5, r3, 13.2, 28], [0.5, 13.5, r3, 13.2, 20], [-50, -20, r2, 19.4, 31.2]]) {
    const w = x1 - x0;
    beam('solar', [(x0 + x1) / 2, y + 2.3, (z0 + z1) / 2], [w, 0.1, z1 - z0], [0.05, 0, 0]);
    for (let i = 0; i <= 5; i++) for (const z of [z0 + 1.3, z1 - 1.3]) box('steel', x0 + 0.5 + i * (w - 1) / 5 - 0.06, x0 + 0.5 + i * (w - 1) / 5 + 0.06, y, y + 2.2, z - 0.06, z + 0.06, false);
  }
  for (const [x0, x1, y, z0, z1] of [[-58.6, -52.8, r3, -6, 3.2], [51.8, 57, r3, -5.8, 3.2], [-58.5, -54.1, r2, 25, 31],
    [-13, -7, r3, 8, 13], [6.5, 13.1, r3, 7, 12.5]]) { box('tile', x0, x1, y, y + 3, z0, z1); box('dark', x0, x1, y + 3, y + 3.06, z0, z1, false); }
  for (const [a, b] of [[-1.35, -1.35], [1.35, -1.35], [-1.35, 1.35], [1.35, 1.35]]) box('steel', 7.4 + a - 0.06, 7.4 + a + 0.06, r3, r3 + 1.2, 24 + b - 0.06, 24 + b + 0.06, false);
  box('steel', 5.9, 8.9, r3 + 1.2, r3 + 1.3, 22.5, 25.5, false); for (const [a, b, p, q] of [[1.3, 1.9, 0.95, 1.4], [1.9, 2.5, 1.4, 1.4], [2.5, 3.1, 1.4, 1.1]]) rod('white', [7.4, r3 + a, 24], [7.4, r3 + b, 24], p, q); rod('dark', [7.4, r3 + 3.1, 24], [7.4, r3 + 3.12, 24], 0.95); for (let i = 0; i < 4; i++) beam('white', [7.4, r3 + 3.15, 24], [2.1, 0.05, 0.12], [0, i * Math.PI / 4, 0]); // 冷卻水塔：圓鼓形、頂上有風扇
  for (const [x, z] of [[3.4, 28.4], [12.4, 25.6], [10.8, 28.6], [14.4, 18.4], [-5.4, 29.4], [5.2, 9.2], [15, 8.2]]) { box('white', x - 0.28, x + 0.28, r3, r3 + 0.95, z - 0.28, z + 0.28, false); box('white', x - 0.36, x + 0.36, r3 + 0.95, r3 + 1.02, z - 0.36, z + 0.36, false); } // 屋頂的白色通氣箱

  // 地面
  paint('asphalt', -80, 200, -56, -44); paint('asphalt', 90, 104, -44, 95); paint('asphalt', -80, 46, 139, 151);
  { // 愛華路：在東南角往西南彎
    const inner = [[90, 95], [87, 107], [80, 119], [70, 129.5], [58, 136.5], [46, 139]], outer = [[104, 95], [101.5, 112], [92, 128], [80, 140], [64, 149], [46, 151]];
    for (let i = 1; i < inner.length; i++) polys.push({ color: 'asphalt', points: [inner[i], outer[i], outer[i - 1], inner[i - 1]], y0: 0, y1: 0.03 });
  }
  paint('plaza', -13, 11, -44, -33); paint('asphalt', -72, -65, -44, -31);
  paint('plaza', -16, 13.5, -33, -6.5);
  for (const k of [-1, 1]) for (let c = -60; c < 40; c += 5) { // 廣場的灰磚斜格：x + k·z = c，裁到廣場範圍內
    const [x0, x1, z0, z1] = [-16, 13.5, -33, -9.6], a = Math.max(x0, k > 0 ? c - z1 : c + z0), b = Math.min(x1, k > 0 ? c - z0 : c + z1); if (b - a < 0.8) continue;
    const m = (a + b) / 2; beam('stepGrey', [m, 0.02, k * (c - m)], [(b - a) * Math.SQRT2 - 0.5, 0.02, 0.42], [0, k * Math.PI / 4, 0]);
  }
  for (let i = 0; i < 9; i++) paint(i % 2 ? 'green' : 'line', -25, -15, -55.6 + i * 1.25, -54.35 + i * 1.25, 2); // 綠白斑馬線
  paint('asphalt', -76, -16, -31, -24); paint('asphalt', 62, 77, 13, 47); paint('asphalt', 73, 77.5, 47, 58);
  paint('asphalt', 21, 62, 13, 17); paint('paving', 16.3, 62, 17, 46);
    paint('lawn', 23, 71, 52, 82.5); paint('lawn', 71, 74.5, 52, 62.3); paint('plaza', 19, 22, 45, 81.6, 2);
  for (const x of [18.35, 22]) for (let i = 0; i < 12; i++) if (i * 7 % 5) { // 步道兩側修剪成一叢一叢的樹籬
    const z = 49 + i * 2.6, h = 0.5 + (i * 5 % 4) * 0.08;
    box(i % 3 ? 'hedge' : 'garden', x, x + 0.65, 0, h, z, z + 2.1); box('hedge', x + 0.08, x + 0.57, h, h + 0.12, z + 0.3, z + 1.7, false);
  }
  for (const x of [18.98, 21.95]) paint('concrete', x, x + 0.07, 49, 81, 6);
  for (const [a, b] of [[32, 34.6], [35.2, 38.4]]) { box('hedge', a, b, 0, 0.6, 48.2, 49); box('garden', a + 0.2, b - 0.3, 0.6, 0.72, 48.3, 48.9, false); }
  for (const x of [33.2, 34.6]) box('steel', x, x + 0.08, 0, 2, 49.6, 49.68); // 遊具使用須知
  signs.push({ text: '遊戲場使用須知\n請依序遊玩　注意安全', x: 33.94, y: 1.5, z: 49.58, ry: Math.PI, w: 1.5, h: 1, bg: '#f2e7a8', fg: '#2b6652', fine: true });
  // 步道西側的小菜園
  paint('soil', 9.5, 17.2, 50.5, 57, 2);
  for (let i = 0; i < 6; i++) box(i % 2 ? 'navy' : 'concrete', 16.6 - i * 1.25, 17.6 - i * 1.25, 0, 0.12, 57.4, 58);
  for (let i = 0; i < 7; i++) { const x = 9.8 + i * 0.9; bar('wood', [x, 0, 51], [x + 0.2, 1.7, 51.6], 0.04); bar('wood', [x, 0, 52.2], [x + 0.2, 1.7, 51.6], 0.04); box('hedge', x - 0.1, x + 0.75, 0.9 + (i % 3) * 0.15, 1.6, 51.35, 51.85, false); }
  blocker(9.7, 15.8, 51, 52.2, 1.6);
  for (const [x, z] of [[17.6, 56], [16.6, 47.6], [17.1, 47.9]]) { rod('red', [x, 0, z], [x, 0.7, z], 0.17, 0.03); rod('white', [x, 0.36, z], [x, 0.48, z], 0.1, 0.075); }
  paint('lawn', -70, 22, 81, 128);

  // 4 羽球館：灰色砌塊矮牆、抿石子扶壁、上半部開放掛網、藍色山形屋頂
  {
    const X0 = 24.5, X1 = 60, Z0 = 20, Z1 = 39.5, bay = (X1 - X0) / 7, ridge = 29.75;
    paint('floor', 26, X1, Z0, Z1, 3);
    for (const z of [Z0, Z1]) for (let i = 0; i <= 7; i++) {
      const x = X0 + i * bay, out = z === Z0 ? -1 : 1;
      if (i) box('washed', x - 0.35, x + 0.35, 0, 4.2, Math.min(z, z + out * 0.8), Math.max(z, z + out * 0.8) + 0.05);
      box('beam', x - 0.15, x + 0.15, i ? 4.2 : 3.9, 7.1, z - 0.15, z + 0.15);
      if (i > 1 && i < 7) {
        box('block', x, x + bay, 0, 3.8, z - 0.1, z + 0.1);
        const q = z - out * 0.115; box('blockWhite', x, x + bay, 0, 3.8, q - 0.015, q + 0.015, false); box('key', x, x + bay, 2.9, 2.96, q - 0.02, q + 0.02, false); // 室內漆白、一道紅線
        box('washed', x - 0.2, x + 0.2, 0, 3.8, Math.min(z, z - out * 0.16), Math.max(z, z - out * 0.16), false);
      }
      if (i > 0 && i < 7) box('net', x, x + bay, 3.8, 7, z - 0.01, z + 0.01, false);
      if (i === 1) { box('washed', x, x + bay, 3.6, 4.2, z - 0.2, z + 0.2); box('shutter', x, x + bay, 3.1, 3.6, z - 0.08, z + 0.08); } // 鐵捲門出入口
      if (i === 3 || i === 5) { beam('white', [x + 1.2, 4.7, z], [1.4, 1.4, 0.35], [-out * 0.2, 0, 0]); rod('dark', [x + 1.2, 4.68, z - out * 0.17], [x + 1.2, 4.66, z - out * 0.2], 0.58); } // 大型排風扇
    }
    // 西側：往西凸出的舞台（A）、西南器材室（B）、西北準備室與折返坡道（C）
    const W = 22.6, A0 = 24, A1 = 36, F = 27.9, H = 3.9, T = 5.8;
    const wall = (x0, x1, y0, y1, z0, z1) => box('washed', x0, x1, y0, y1, z0, z1);
    wall(W, W + 0.2, 0, T, A0 - 0.2, A1 + 0.2);
    wall(W, 25.9, H, T, A0 - 0.2, A0); wall(W, 25.9, H, T, A1, A1 + 0.2); wall(W, X0, 0, H, A1, A1 + 0.2);
    wall(W, 25.9, T - 0.2, T, A0 - 0.2, A1 + 0.2); wall(25.7, 25.9, 4.9, T, A0, A1);
    wall(W, F, 0, 0.94, A0, A1 - 1.5); box('stage', W + 0.2, F - 0.12, 0.94, 1, A0, A1 - 1.5); wall(F - 0.12, F, 0.94, 1.08, A0 + 0.2, A1 - 1.5);
    wall(W, 26.4, 0, 0.94, A1 - 1.5, A1); box('stage', W + 0.2, 26.4, 0.94, 1, A1 - 1.5, A1);
    for (let i = 0; i < 4; i++) wall(26.4 + i * 0.36, 26.76 + i * 0.36, 0, 0.8 - i * 0.2, A1 - 1.5, A1); // 舞台南側台階
    signs.push({ mural: 'stage', x: W + 0.22, y: 2.85, z: 30, ry: Math.PI / 2, w: 8.6, h: 3.2 });
    for (const z of [27, 33]) box('line', 24, 24.6, T - 0.26, T - 0.2, z - 0.6, z + 0.6, false);
    for (let k = 0; k < 2; k++) for (let i = 0; i < 26; i++) box(i % 4 === 3 ? 'white' : 'navy', W - 0.03, W, 1.75 + k * 0.5, 2.15 + k * 0.5, 24.2 + i * 0.45, 24.58 + i * 0.45, false); // 外牆的交通標誌牌
    // B 器材室：門朝球場，往南凸出柱線外
    wall(X0, 29.5, 0, H, A1, A1 + 0.2); wall(X0, 29.5, 0, H, 41, 41.2); wall(X0, X0 + 0.2, 0, H, A1 + 0.2, 41);
    wall(29.3, 29.5, 0, H, A1 + 0.2, 37); wall(29.3, 29.5, 2.15, H, 37, 38.2); wall(29.3, 29.5, 0, H, 38.2, 41); wall(X0, 29.5, H - 0.15, H, A1, 41.2);
    door({ x: 29.55, z: 38.18, y: 0, w: 1.16, h: 2.12, dir: [0, -1], into: [1, 0], swing: 1.57, style: 'plain' });
    box('red', 29.5, 29.72, 0.5, 1.8, 38.75, 39.25); rod('key', [29.65, 1.8, 39.3], [29.65, 4, 39.3], 0.05);
    for (const [a, c] of [[25.6, 'mural'], [27.8, 'dark']]) { box(c, a, a + 0.5, 1.5, 2.8, 41.2, 41.23, false); for (let q = 0; q < 5; q++) box('steel', a + q * 0.12, a + q * 0.12 + 0.02, 1.5, 2.8, 41.23, 41.25, false); }
    box('dark', X0 - 0.03, X0, 2, 2.6, 37, 39.8, false); for (let q = 0; q < 18; q++) box('white', X0 - 0.05, X0 - 0.03, 2, 2.6, 37 + q * 0.16, 37.03 + q * 0.16, false);
    for (const z of [A1 + 1, 39.8]) rod('white', [X0 - 0.1, 0, z], [X0 - 0.1, H, z], 0.06);
    { // 體育器材室：層架、球車、跳箱、軟墊、呼拉圈、三角錐
      const name = '體育器材室', white = [0.32, 1.02, 1.72], ball = (c, x, y, z, r) => rods.push({ color: c, a: [x, y, z], ball: r });
      rooms.push({ name, x0: X0 + 0.2, x1: 29.3, y: 0, z0: A1 + 0.2, z1: 41, door: [30.6, 37.6], dir: Math.PI / 2 });
      doorSign(name, 29.53, 2.62, 37.6, Math.PI / 2);
      paint('concrete', X0 + 0.2, 29.3, A1 + 0.2, 41, 4); for (const x of [26, 28]) box('lamp', x - 0.6, x + 0.6, H - 0.21, H - 0.15, 38.5, 38.7, false);
      for (const x of [25, 26.5, 28]) for (const z of [40.35, 40.9]) box('steel', x, x + 0.05, 0, 2.1, z, z + 0.05, false); // 靠南牆的鐵架
      for (const h of [...white, 2.08]) box('steelCream', 25, 28.05, h, h + 0.03, 40.35, 40.95, false); boxes.push({ color: null, solid: true, x0: 25, x1: 28.05, y0: 0, y1: 2.1, z0: 40.35, z1: 40.95 });
      white.forEach((h, k) => { for (let i = 0; i < 11 - k; i++) { const r = [0.12, 0.105, 0.09][k]; ball([['orange', 'coneOrange'], ['white', 'flagWhite', 'yellow'], ['sofa', 'red', 'yellow']][k][i % (k ? 3 : 2)], 25.2 + i * 0.265, h + 0.03 + r, 40.6 + (i % 2) * 0.1, r); } });
      for (let i = 0; i < 5; i++) box(i ? (i % 2 ? 'wood' : 'oak') : 'cream', 24.95 + i * 0.03, 26.25 - i * 0.03, 0.9 - i * 0.22, 1.1 - i * 0.22, 36.6 + i * 0.02, 37.15 - i * 0.02, i === 0); boxes.push({ color: null, solid: true, x0: 25, x1: 26.2, y0: 0, y1: 0.9, z0: 36.6, z1: 37.15 }); // 跳箱
      for (let i = 0; i < 5; i++) box(i % 2 ? 'sofa' : 'padBlue', 24.8 + (i % 2) * 0.03, 26 + (i % 2) * 0.03, 0.015 + i * 0.16, 0.165 + i * 0.16, 37.7, 39.5, i === 4); boxes.push({ color: null, solid: true, x0: 24.8, x1: 26, y0: 0, y1: 0.8, z0: 37.7, z1: 39.5 }); // 疊起來的軟墊
      for (const z of [39.55, 40.15]) for (const x of [28.35, 29.05]) box('steel', x, x + 0.03, 0.1, 0.95, z, z + 0.03, false); for (const h of [0.15, 0.5, 0.92]) for (const z of [39.55, 40.15]) box('steel', 28.35, 29.08, h, h + 0.025, z, z + 0.03, false); // 球車
      for (const h of [0.15, 0.5, 0.92]) for (const x of [28.35, 29.05]) box('steel', x, x + 0.03, h, h + 0.025, 39.55, 40.18, false);
      box('steel', 28.35, 29.08, 0.13, 0.15, 39.55, 40.18, false); for (let i = 0; i < 18; i++) ball(['orange', 'coneOrange', 'white'][i % 3], 28.5 + (i % 3) * 0.215, 0.27 + (i / 6 | 0) * 0.22, 39.72 + ((i / 3 | 0) % 2) * 0.29, 0.115); boxes.push({ color: null, solid: true, x0: 28.35, x1: 29.08, y0: 0, y1: 0.95, z0: 39.55, z1: 40.18 });
      for (let i = 0; i < 6; i++) rod('coneOrange', [27.1, i * 0.07, 36.75], [27.1, 0.42 + i * 0.07, 36.75], 0.15, 0.03); // 三角錐
      for (const [i, c] of ['red', 'yellow', 'sofa', 'green'].entries()) for (let k = 0; k < 16; k++) { const q = k * Math.PI / 8, n = (k + 1) * Math.PI / 8, R = 0.42, at = v => [28.2 + i * 0.12 + R * Math.cos(v), 1.75 + R * Math.sin(v), 36.24 + i * 0.03]; rod(c, at(q), at(n), 0.012); } // 掛牆的呼拉圈
    }
    // C 準備室：門開在舞台上
    const R = 26.3, N = 18.6;
    wall(W + 0.3, R, 0, H, N, N + 0.2); wall(W + 0.3, W + 0.5, 0, H, N, A0); wall(R - 0.2, R, 0, H, N, A0); wall(W + 0.3, R, H - 0.15, H, N, A0); wall(W + 0.3, R, 0, 1, N, A0);
    wall(W, 24.9, 1, H, A0 - 0.2, A0); wall(25.9, R, 1, H, A0 - 0.2, A0); wall(24.9, 25.9, 3.1, H, A0 - 0.2, A0); door({ x: 25.88, z: A0 - 0.25, y: 1, w: 0.96, h: 2.08, dir: [-1, 0], into: [0, -1], swing: 1.57, style: 'plain' });
    beam('white', [25, 4.75, A0 - 0.5], [1.6, 1.6, 0.4], [0.12, 0, 0]); rod('dark', [25, 4.72, A0 - 0.29], [25, 4.71, A0 - 0.26], 0.68);
    box('concrete', 23.3, 23.9, 2, 3.2, A0, A0 + 0.2, false); box('tile', 23.6, 24.2, 1, 2.2, A0 + 0.1, A0 + 0.6); // 電箱、音響櫃
    for (let i = 0; i < 4; i++) { const x = 24.3 + i * 0.16; box('trunk', x, x + 0.05, 1, 1.75, A0 + 0.2, A0 + 0.6, false); }
    // 坡道：由球場往北上半段，平台轉彎，再往南接到舞台
    const lane = (x0, x1, y0, s) => {
      const L = A0 - 20.2;
      const hi = s > 0 ? [y0 + 0.5, y0 + 0.5, y0 + 0.005, y0 + 0.005] : [y0, y0, y0 + 0.5, y0 + 0.5]; // 整塊實心的斜坡，底下沒有空洞
      const pts = [[x0, 20.2], [x1, 20.2], [x1, A0], [x0, A0]].map((at, i) => ({ at, h: hi[i] })).reverse();
      polys.push({ color: 'washed', points: pts.map(q => q.at), y0: 0, y1: pts.map(q => q.h), stair: true });
      for (let i = 0; i < 10; i++) boxes.push({ color: null, solid: true, x0, x1, y0: 0, y1: y0 + (i + 1) * 0.05, z0: s > 0 ? A0 - (i + 1) * L / 10 : 20.2 + i * L / 10, z1: s > 0 ? A0 - i * L / 10 : 20.2 + (i + 1) * L / 10 });
    };
    lane(27.9, 29.3, 0, 1); lane(R, 27.7, 0.5, -1); wall(R, 29.4, 0, 0.5, N + 0.2, 20.2);
    wall(27.7, 27.9, 0, 1.85, 20.2, A0 + 0.2);
    for (const [x, y0, y1] of [[27.93, 0.75, 1.25], [27.66, 1.7, 1.25], [R + 0.05, 1.7, 1.25]]) for (const d of [0, 0.2]) bar('steel', [x, y0 + d, A0], [x, y1 + d, 20.3], 0.045);
    wall(R, 27.5, 0, H, N, N + 0.2); wall(28.1, 29.6, 0, H, N, N + 0.2); wall(27.5, 28.1, 0, 1.6, N, N + 0.2); wall(27.5, 28.1, 2.7, H, N, N + 0.2); box('glass', 27.5, 28.1, 1.6, 2.7, N + 0.08, N + 0.12);
    wall(29.4, 29.6, 0, H, N, Z0); wall(R, 29.6, 3.3, H, Z0 - 0.15, Z0 + 0.1); wall(29.3, 29.5, 0, 1.4, Z0, 20.6); { const pts = [[29.3, 20.6], [29.3, A0 - 0.6], [29.5, A0 - 0.6], [29.5, 20.6]]; polys.push({ color: 'washed', points: pts, y0: 0, y1: [1.4, 1, 1, 1.4], stair: true }); boxes.push({ color: null, solid: true, x0: 29.3, x1: 29.5, y0: 0, y1: 1.2, z0: 20.6, z1: A0 - 0.6 }); } // 外側矮牆從柱子一路接到坡腳

    const half = 10.75, rise = 3, tilt = Math.atan2(rise, half), len = Math.hypot(half, rise);
    for (const [z0, z1] of [[Z0, 26.5], [33.5, Z1]]) { box('block', X1 - 0.1, X1 + 0.1, 0, 3.8, z0, z1); box('blockWhite', X1 - 0.13, X1 - 0.1, 0, 3.8, z0, z1, false); box('key', X1 - 0.14, X1 - 0.13, 2.9, 2.96, z0, z1, false); }
    box('shutter', X1 - 0.06, X1 + 0.06, 0, 4, 27.2, 32.8);
    for (const z of [26.5, 32.8]) box('washed', X1 - 0.35, X1 + 0.35, 0, 4.8, z, z + 0.7);
    box('washed', X1 - 0.35, X1 + 0.35, 4, 4.8, 27.2, 32.8);
    for (const x of [X0, X1]) for (const z of [25, ridge, 34.5]) if (x === X0 || z !== ridge) box('beam', x - 0.15, x + 0.15, x === X0 ? T : 3.8, z === ridge ? 9.8 : 8.4, z - 0.15, z + 0.15);
    for (const s of [-1, 1]) for (let k = 1; k < 9; k++) { // 屋頂桁條與拉桿
      const d = half * k / 9, h = 9.98 - d * Math.tan(tilt); box('steel', 23.4, 61, h - 0.16, h - 0.06, ridge + s * d - 0.04, ridge + s * d + 0.04, false);
    }
    for (let i = 0; i <= 7; i++) { const x = X0 + i * bay; bar('steel', [x, 7, Z0], [x, 7, Z1], 0.03); bar('steel', [x, 7, ridge], [x, 9.6, ridge], 0.05); }
    for (let i = 1; i <= 7; i++) box('white', X0 + i * bay + 0.4, X0 + i * bay + 0.5, 0, 7, Z1 + 0.85, Z1 + 0.95, false); // 落水管
    for (const h of [1.35, 2.2]) { // 抿石子牆的水平溝縫
      box('concrete', W - 0.012, W, h, h + 0.03, A0 - 0.2, A1 + 0.2, false); for (const [a, b] of [[A1 - 0.012, 37], [38.2, 41.212]]) box('concrete', 29.5, 29.512, h, h + 0.03, a, b, false); for (const z of [A1 - 0.012, 41.2]) box('concrete', X0, 29.5, h, h + 0.03, z, z + 0.012, false); box('concrete', X0 - 0.012, X0, h, h + 0.03, A1 + 0.2, 41.2, false);
      box('concrete', R, R + 0.012, h, h + 0.03, N + 0.2, A0, false); box('concrete', R, 29.6, h, h + 0.03, N + 0.2, N + 0.212, false); box('concrete', W + 0.3, 29.612, h, h + 0.03, N - 0.012, N, false);
    }
    // 牆邊器材：紅墊、蓋著帆布的桌子、球車
    for (const [c, a, b, h, d] of [['key', 21, 21.9, 1.7, 0.7], ['teal', 22.2, 24.2, 1.6, 1.3], ['navy', 24.5, 25.7, 1.6, 1.1], ['orange', 25.8, 26.4, 1, 0.1], ['wood', 35.4, 36.6, 0.8, 1], ['steel', 33.8, 34.8, 0.9, 0.5], ['white', 37, 37.9, 0.75, 0.8], ['sofa', 38, 38.9, 0.85, 0.8]]) box(c, X1 - 0.2 - d, X1 - 0.2, 0, h, a, b);
    box('red', X1 - 0.35, X1 - 0.13, 0.7, 1.5, 33.7, 34.3, false); rod('orange', [58.8, 0, 33], [58.8, 0.7, 33], 0.17, 0.03);
    // 中央大吊扇
    rod('dark', [42.2, 7.2, ridge], [42.2, 9.6, ridge], 0.07); rod('dark', [42.2, 7.1, ridge], [42.2, 7.35, ridge], 0.3);
    for (let i = 0; i < 6; i++) { const q = i * Math.PI / 3 + 0.2; beam('dark', [42.2 + 1.75 * Math.cos(q), 7.2, ridge + 1.75 * Math.sin(q)], [3.4, 0.05, 0.22], [0.1, -q, 0]); }
    for (const [c, k] of [['orange', 0], ['sofa', 0.35]]) { // 排球、籃球場線
      for (const z of [25 + k, 34.5 - k]) paint(c, 33 + k, 56.5 - k, z - 0.03, z + 0.03, 4);
      for (const x of [33 + k, 44.75 - k, 56.5 - k]) paint(c, x - 0.03, x + 0.03, 25 + k, 34.5 - k, 4);
    }
    const STRIP = i => 25.4 + i * 4.74; // 採光帶的位置，每坡八道
    for (const s of [-1, 1]) {
      const zc = ridge + s * half / 2;
      beam('blueRoof', [42.25, 8.6, zc], [38, 0.12, len], [s * tilt, 0, 0]);
      for (let i = 0; i <= 7; i++) beam('beam', [X0 + i * bay, 8.3, zc], [0.2, 0.35, len - 0.6], [s * tilt, 0, 0]);
      // 依空拍照：對面那一坡越過屋脊往上延伸 2.2 公尺，再折下來貼回這一坡；南坡在第 2、4、6 道，北坡在第 3、5、7 道
      const tan = Math.tan(tilt), top = 8.66 + tan * half / 2, E2 = 2.2, F = 7.3, own = dz => top - tan * dz;
      const slab = (c, x, w, [za, ya], [zb, yb], t, up = 0) => beam(c, [x, (ya + yb) / 2 + up, ridge + s * (za + zb) / 2], [w, t, Math.hypot(zb - za, yb - ya)], [s * Math.atan2(ya - yb, zb - za), 0, 0]);
      for (let i = 0; i < 8; i++) {
        const x = STRIP(i), raised = i > 0 && i < 7 && (i % 2 === 1) === (s > 0), other = i > 0 && i < 7 && !raised;
        if (raised) {
          const hi = [E2, top + tan * E2], lo = [F, own(F) + 0.06];
          slab('blueRoof', x, 4.5, [-0.3, top - tan * 0.3 + 0.03], hi, 0.1); slab('blueRoof', x, 4.5, hi, lo, 0.1); slab('blueRoof', x, 4.54, [E2 - 0.06, hi[1]], [E2 + 0.06, hi[1]], 0.05, 0.06);
          for (const dx of [-2.2, 2.14]) for (const [a, b] of [[[0, top], hi], [hi, lo]]) polys.push({ color: 'blueRoof', points: [[x + dx, ridge + s * a[0]], [x + dx + 0.06, ridge + s * a[0]], [x + dx + 0.06, ridge + s * b[0]], [x + dx, ridge + s * b[0]]], y0: [a, a, b, b].map(p => own(p[0]) - 0.02), y1: [a, a, b, b].map(p => p[1] - 0.02) });
          const at = k => [hi[0] + (lo[0] - hi[0]) * k, hi[1] + (lo[1] - hi[1]) * k]; slab('skylight', x, 0.55, at(0.08), at(0.82), 0.05, 0.07);
          slab('skylight', x, 0.55, [0.1, top + 0.1 * tan + 0.03], [E2 - 0.3, top + (E2 - 0.3) * tan + 0.03], 0.05, 0.07);
        } else slab('skylight', x, 0.55, [other ? 0 : 0.5, own(other ? 0 : 0.5)], [8, own(8)], 0.05, 0.04);
      }
      beam('roofUnder', [42.25, 8.5, zc], [37.9, 0.04, len - 0.05], [s * tilt, 0, 0]);
      for (let i = 0; i < 8; i++) beam('line', [STRIP(i), 8.47, zc], [0.6, 0.03, len * 0.7], [s * tilt, 0, 0]);
    }
    for (let i = 0; i < 6; i++) for (const z of [25.5, 34]) rod('line', [X0 + (i + 0.5) * bay + 2, 7.6, z], [X0 + (i + 0.5) * bay + 2, 8, z], 0.35, 0.1);
    for (const x of [37.5, 45.5, 53.5]) { // 羽球場線
      for (const dx of [-3.05, -2.59, 2.59, 3.05]) paint('line', x + dx - 0.03, x + dx + 0.03, 23.05, 36.45, 4);
      for (const z of [23.05, 27.77, 29.75, 31.73, 36.45]) paint('line', x - 3.05, x + 3.05, z - 0.03, z + 0.03, 4);
    }
    for (const [z, s] of [[Z0 + 0.5, 1], [Z1 - 0.5, -1]]) { box('line', 45, 46.8, 2.9, 4, z - 0.05, z + 0.05); box('key', 45.7, 46.1, 3.05, 3.1, Math.min(z, z + s * 0.45), Math.max(z, z + s * 0.45), false); }
  }

  // 步道口的斑馬線、東側交通安全練習道的標線
  for (let i = 0; i < 4; i++) paint('line', 17, 23.2, 43.2 + i * 1.15, 43.75 + i * 1.15, 3);
  for (const [x0, x1, zb, rad] of [[62.3, 73.5, 32.4, 3.4], [63.3, 72.5, 31.4, 2.4]]) { // 開口朝北的 U 形車道
    for (const x of [x0, x1]) paint('line', x - 0.06, x + 0.06, 21, zb - rad, 3);
    paint('line', x0 + rad, x1 - rad, zb - 0.06, zb + 0.06, 3);
    for (const [cx, a0] of [[x0 + rad, -Math.PI / 2], [x1 - rad, 0]]) for (let i = 0; i < 8; i++) { const q = a0 + (i + 0.5) / 8 * Math.PI / 2; beam('line', [cx + rad * Math.sin(q), 0.035, zb - rad + rad * Math.cos(q)], [rad * Math.PI / 16 + 0.05, 0.05, 0.12], [0, q, 0]); }
  }
  for (let i = 0; i < 5; i++) { paint('line', 67.2 + i * 0.3, 67.35 + i * 0.3, 31.5, 32.3, 3); paint('line', 72.6, 73.4, 20.2 + i * 0.25, 20.32 + i * 0.25, 3); }
  // 東側圍牆邊的紅瓦小涼亭、廚房出入口旁的崗亭
  for (const [dx, dz] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]]) box('white', 82.2 + dx - 0.12, 82.2 + dx + 0.12, 0, 2.6, 13.3 + dz - 0.12, 13.3 + dz + 0.12);
  rod('step', [82.2, 2.6, 13.3], [82.2, 4, 13.3], 2.9, 0.1); rod('concrete', [82.2, 0, 13.3], [82.2, 0.45, 13.3], 0.7);
  box('white', 78, 80.4, 0, 2.6, 59.6, 62); for (const [a, b, c, d] of [[77.95, 80.45, 59.56, 59.6], [77.95, 78, 59.56, 62.04]]) for (const [y0, y1] of [[0, 0.12], [0.95, 1.03], [2.05, 2.13], [2.48, 2.6]]) box('steelBlue', a, b, y0, y1, c, d, false); box('glass2', 78.2, 80.2, 1.05, 2.03, 59.55, 59.59, false); box('blueRoof', 77.6, 80.8, 2.6, 2.8, 59.2, 62.4); box('glass2', 77.96, 78, 1, 2, 60, 61.6, false);

  // 5 AI 中心：獨立一個檔案
  buildEastEnd({ FLOOR0, FLOOR_H, RAIL, box, beam, bar, rod, rods, boxes, polys, signs, lumps, trees, paint, blocker });
  buildAiCenter({ boxes, polys, signs, trees, rod, beam, bar, door });

  // 6 中央廚房：不開放，整區圍起來
  box('white', 42.4, 69.4, 0, 3.7, 86, 119); box('block', 42.2, 69.6, 3.7, 5, 85.8, 119.2);
  for (let i = 0; i < 6; i++) { box('window', 45 + i * 3.8, 46.2 + i * 3.8, 1.6, 2.7, 85.95, 86, false); box('window', 42.35, 42.4, 1.6, 2.7, 89 + i * 4.8, 90.2 + i * 4.8, false); }
  for (const x of [47, 47.9, 50.8, 54.6]) { box('white', x, x + 0.8, 1.7, 2.3, 85.6, 86, false); box('dark', x + 0.08, x + 0.5, 1.75, 2.2, 85.58, 85.6, false); }
  for (const x of [44, 59]) { box('shutter', x, x + 1.4, 3.5, 6, 85.2, 86, false); box('shutter', x, x + 4.5, 5.2, 6, 85.4, 86.4, false); }
  for (let i = 0; i < 9; i++) box('steel', 43 + i * 3, 43.05 + i * 3, 0, 4.4, 85.3, 85.35, false);
  box('steel', 43, 67, 4.4, 4.45, 85.3, 85.35, false); box('concrete', 42.9, 68.9, 5, 5.05, 86.5, 118.5, false);
  box('solar', 52.7, 67.5, 5.5, 5.6, 87, 93, false); box('solar', 52.7, 65, 5.5, 5.6, 93.6, 100.5, false); beam('blueRoof', [59.4, 6.2, 110.4], [7.8, 0.12, 16.6], [0, 0, -0.05]); box('block', 55.7, 63.1, 5.05, 5.9, 102.4, 118.4, false);
  for (const z of [88.6, 92, 109, 112.2, 114.6]) for (const x of [44, 48.4]) { box('steel', x, x + 2.4, 5.05, 5.9, z - 0.7, z + 0.7, false); box('white', x + 0.2, x + 2.2, 5.9, 6, z - 0.5, z + 0.5, false); } // 屋頂排煙機
  for (const points of [[[40, 83.4], [71.2, 83.4], [71.2, 133.8], [40, 133.8]], [[71.2, 65], [73.5, 62.6], [82.7, 62.6], [82.2, 90], [78, 107.5], [71.2, 119.5]]]) polys.push({ color: 'asphalt', points: points.reverse(), y0: 0, y1: 0.04 }); // 廚房東側與南側的水泥空地，北端伸到草皮旁
  box('steel', 40, 71, 0, 1.8, 83.2, 83.4); box('steel', 40, 40.2, 0, 1.8, 83.4, 134); box('steel', 71, 71.2, 0, 1.8, 65, 83.4); box('steel', 71.2, 77.6, 0, 1.8, 62.4, 62.6); box('steel', 80.8, 82.7, 0, 1.8, 62.4, 62.6);
  blocker(40, 71, 83.2, 83.4); blocker(40, 40.2, 83.4, 134); blocker(71, 71.2, 62.4, 83.4); blocker(71, 83, 62.4, 62.6);
  for (let i = 0; i < 7; i++) box('line', 77.8, 82, 0.04, 0.052, 68 + i * 2.6, 68.1 + i * 2.6, false); // 停車格
  for (const z of [121.6, 125.6]) { box('steel', 42.5, 53, 0.5, 0.55, z - 0.03, z + 0.03, false); for (let i = 0; i < 14; i++) for (const dz of [-0.4, 0.4]) box('steel', 42.6 + i * 0.8, 42.64 + i * 0.8, 0, 0.8, z + dz - 0.02, z + dz + 0.02, false); } // 腳踏車架
  for (const z of [104, 107, 110]) { box('white', 69.9, 73.4, 0.75, 2.7, z - 0.95, z + 0.95); box('block', 73.5, 74.8, 0.45, 1.95, z - 0.9, z + 0.9); box('dark', 74.8, 74.83, 1.15, 1.8, z - 0.75, z + 0.75, false); for (const x of [70.7, 74.1]) for (const s of [-0.9, 0.9]) rod('screen', [x, 0.42, z + s - 0.1], [x, 0.42, z + s + 0.1], 0.38); } // 餐車

  // 8 操場與中央彩色球場
  tracks.push({ cx: -25.2, cz: 104, half: 22.8, outer: 22.4, inner: 16.5 });
  paint('track', -71, 36, 81.6, 87.5);
  for (let i = 0; i <= 6; i++) paint('line', -71, 36, 81.61 + i * 0.97, 81.67 + i * 0.97, 4);
  paint('track', 29, 31, 87.5, 116, 2); paint('concrete', 28, 32, 116, 125, 2); paint('court', 28.6, 31.4, 117, 124, 3); // 跳遠場
  // 11 遊戲場：深色安全地墊、溜滑梯組；旁邊另有攀爬架
  const mat = (x0, x1, z0, z1) => paint('dark', x0, x1, z0, z1, 3);
  box('rubber', 24.5, 31.3, -0.1, 0.1, 49, 56); for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) box((i + j) % 2 ? 'matRed' : 'matGreen', 24.55 + i * 0.96, 25.51 + i * 0.96, 0.1, 0.12, 49.05 + j * 0.985, 50.035 + j * 0.985, false);
  const playSet = (x, z) => {
    for (const dx of [0, 1.8]) for (const dz of [0, 1.8]) box('yellow', x + dx - 0.07, x + dx + 0.07, 0, 3, z + dz - 0.07, z + dz + 0.07);
    box('mural', x - 0.1, x + 1.9, 1.3, 1.42, z - 0.1, z + 1.9);
    for (const s of [-1, 1]) beam('red', [x + 0.9 + s * 0.55, 3.25, z + 0.9], [1.3, 0.08, 2.3], [0, 0, -s * 0.5]);
    beam('red', [x + 3.2, 0.75, z + 0.9], [2.9, 0.08, 0.7], [0, 0, -0.46]);
    for (const s of [-1, 1]) beam('yellow', [x + 3.2, 0.9, z + 0.9 + s * 0.38], [2.9, 0.25, 0.06], [0, 0, -0.46]);
    blocker(x + 1.9, x + 4.4, z + 0.5, z + 1.3, 1.2);
    for (let i = 0; i < 4; i++) box('mural', x - 1.3 + i * 0.32, x - 0.98 + i * 0.32, 0, 0.32 * (i + 1), z + 0.4, z + 1.4);
  };
  
  { // 繩網攀爬架：六道弧形爬梯，中間掛繩網，頂端灰藍色圓球
    const c = 27.9, d = 52.5, y0 = 0.12;
    const at = (q, k) => { const a = k * 1.15; return [c + Math.cos(q) * 3 * Math.cos(a), y0 + 2.75 * Math.sin(a), d + Math.sin(q) * 3 * Math.cos(a)]; };
    for (let i = 0; i < 6; i++) {
      const q = i * Math.PI / 3, w = 0.09;
      for (let k = 0; k < 8; k++) {
        for (const s of [-w, w]) bar('yellow', at(q + s / Math.cos(k / 8 * 1.15), k / 8), at(q + s / Math.cos((k + 1) / 8 * 1.15), (k + 1) / 8), 0.06);
        if (k) bar('yellow', at(q - w / Math.cos(k / 8 * 1.15), k / 8), at(q + w / Math.cos(k / 8 * 1.15), k / 8), 0.045);
      }
      const span = Math.PI / 3 - 2 * w;
      for (let k = 1; k < 6; k++) for (let m = 0; m < 4; m++) bar(['slideBlue', 'fireRed', 'green'][k % 3], at(q + w + span * m / 4, k / 8), at(q + w + span * (m + 1) / 4, k / 8), 0.03);
      for (let m = 1; m < 4; m++) for (let k = 0; k < 5; k++) bar(m === 2 ? 'fireRed' : 'slideBlue', at(q + w + span * m / 4, k / 8), at(q + w + span * m / 4, (k + 1) / 8), 0.03);
      const top = at(q, 1.02); rods.push({ ball: 0.24, color: 'steelBlue', a: top, b: top });
    }
    blocker(c - 2.6, c + 2.6, d - 2.6, d + 2.6, 2.6);
  }
  // 正門旁的兒童遊戲區
  mat(16, 26, -20, -12); playSet(19, -17);

  // 圍牆：紅磚面板與白色欄杆交錯。另加隱形牆，玩家不會走出校園
  const fence = (ax, az, bx, bz) => {
    const L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / 3)), ry = Math.atan2(az - bz, bx - ax), w = L / n;
    const at = (s, y) => [ax + (bx - ax) * s / L, y, az + (bz - az) * s / L];
    beam('concrete', at(L / 2, 0.15), [L, 0.3, 0.3], [0, ry, 0]); const cap = az === bz && az < 0 ? 'washed' : 'creamOut'; // 北側圍牆風化得比較灰
    for (let i = 0; i < n; i++) { // 紅磚段：上面一排小方孔再壓頂；欄杆段矮一些，五支短柱，上緣也有一排方孔
      beam(cap, at(i * w + 0.12, 0.8), [0.26, 1.6, 0.36], [0, ry, 0]); const mid = (i + 0.5) * w + 0.06;
      if (i % 2) {
        beam(cap, at(mid, 1.33), [w - 0.2, 0.12, 0.34], [0, ry, 0]); beam(cap, at(mid, 1.0), [w - 0.2, 0.05, 0.16], [0, ry, 0]);
        for (let k = 0; k < 5; k++) { const p = (i + 0.2 + k * 0.165) * w; beam(cap, at(p, 0.62), [0.24, 0.72, 0.13], [0, ry, 0]); beam(cap, at(p, 1.14), [0.13, 0.28, 0.13], [0, ry, 0]); }
      } else {
        beam('brick', at(mid, 0.72), [w - 0.2, 0.86, 0.2], [0, ry, 0]); beam(cap, at(mid, 1.18), [w - 0.2, 0.06, 0.28], [0, ry, 0]); beam(cap, at(mid, 1.45), [w - 0.2, 0.12, 0.4], [0, ry, 0]);
        beam('dark', at(mid, 1.3), [w - 0.2, 0.18, 0.06], [0, ry, 0]); for (let k = 0; k < 8; k++) beam(cap, at((i + 0.13 + k * 0.118) * w, 1.3), [0.15, 0.18, 0.24], [0, ry, 0]);
      }
    }
    const cut = ax === bx || az === bz ? 1 : Math.ceil(Math.min(Math.abs(bx - ax), Math.abs(bz - az)) / 0.3); // 斜的圍牆切成小段來擋
    for (let i = 0; i < cut; i++) { const p = at(L * i / cut, 0), q = at(L * (i + 1) / cut, 0); blocker(Math.min(p[0], q[0]) - 0.15, Math.max(p[0], q[0]) + 0.15, Math.min(p[2], q[2]) - 0.15, Math.max(p[2], q[2]) + 0.15); }
  };
  fence(-65, -37.5, -17.5, -37.5); fence(-17.5, -37.5, -14.3, -33.2); fence(-76, -37.5, -72, -37.5); fence(11.5, -33.2, 16, -38.5); fence(16, -38.5, 89.3, -38.5); fence(-76, -37.5, -76, 134); fence(-57, 134, 54.5, 134); fence(-76, 134, -64, 134);
  for (const [x0, x1, z, name, ry] of [[-72, -65, -37.5, '側門', 0], [-64, -57, 134, '南門', Math.PI]]) { // 側門、南門：關上的鐵門
    blocker(x0, x1, z - 0.2, z + 0.2);
    for (const x of [x0, x1]) box('white', x - 0.3, x + 0.3, 0, 2.3, z - 0.3, z + 0.3);
    for (let i = 1; i < 28; i++) box('steel', x0 + i * 0.25 - 0.02, x0 + i * 0.25 + 0.02, 0.1, 1.7, z - 0.03, z + 0.03, false);
    for (const y of [0.15, 1.65]) box('steel', x0, x1, y, y + 0.08, z - 0.04, z + 0.04, false);
    signs.push({ text: name, x: (x0 + x1) / 2, y: 1.2, z: z + (ry ? -0.08 : 0.08), ry, w: 1.5, h: 0.6, bg: '#2b6652', fg: '#ffffff' });
  }
  const curve = [[89.3, -38.5], [89.3, -10], [86, 12], [84.5, 48], [82.7, 65], [82.3, 90], [78.2, 107.5], [69.7, 122], [60, 131], [54.5, 134]]; // 東南角順著愛華路轉彎
  for (let i = 1; i < curve.length; i++) fence(...curve[i - 1], ...curve[i]);

  // 校門（從馬路往學校看：左邊警衛室、中間入口、右邊校名塔）
  blocker(-14.3, 11.5, -33.4, -33);
  box('concrete', 3.5, 11, 0, 3, -33.6, -29.6); box('white', 3.4, 11.1, 0.9, 1, -34, -29.5);
  box('glass', 4.2, 10.4, 1.05, 2.05, -33.68, -33.62, false); for (let i = 0; i <= 4; i++) box('white', 4.2 + i * 1.53, 4.28 + i * 1.53, 1, 2.1, -33.72, -33.6, false);
  box('orange', 3.48, 11.02, 2.35, 2.55, -33.63, -29.58, false);
  polys.push({ color: 'concrete', points: [[-1.5, -32.8], [0, -30.6], [12.6, -28.8], [12.6, -35]], y0: [3.05, 3.05, 3.4, 3.4], y1: [3.15, 3.15, 3.85, 3.85] });
  box('concrete', 1.2, 3.5, 0, 2, -33.4, -31);
  box('concrete', -13.6, -11.6, 0, 7, -33.9, -33.1); box('concrete', -13.6, -13.2, 7, 8.6, -33.9, -33.1); box('concrete', -12, -11.6, 7, 8.2, -33.9, -33.1);
  beam('concrete', [-12.6, 8.55, -33.5], [2.1, 0.35, 0.8], [0, 0, -0.18]);
  box('concrete', -11.6, -10.4, 0, 4.9, -33.8, -33.2); box('orange', -11.62, -10.38, 3, 3.25, -33.83, -33.17, false);
  box('orange', -14.3, -13.65, 1.6, 9, -33.7, -33.3); rod('steel', [-14, 0, -33.5], [-14, 1.6, -33.5], 0.4);
  box('concrete', -13.6, -8.4, 0, 1.5, -34.2, -33.9); box('orange', -13.6, -8.4, 1.1, 1.3, -34.23, -33.87, false); box('hedge', -13.2, -8.8, 0.3, 0.95, -35, -34.3);
  for (const s of [-1, 1]) signs.push({ text: '和仁國民小學', vertical: true, x: -12.6, y: 4.3, z: -33.5 + s * 0.43, ry: s < 0 ? Math.PI : 0, w: 0.95, h: 5.2, fg: '#33302b' });
  signs.push({ text: '歡迎來到和仁國小', x: 7.3, y: 2.8, z: -33.66, ry: Math.PI, w: 3.8, h: 0.42, bg: '#1b211d', fg: '#7dff6a' });
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) beam('green', [-8 + i * 0.5, 0.8, -33.2], [0.06, 1.55, 0.06], [0, 0, s * 0.35]); // 伸縮門
  for (let i = 0; i < 4; i++) rod('cone', [-3.2 + i * 1.8, 0, -34.6], [-3.2 + i * 1.8, 0.9, -34.6], 0.25, 0.05);
  for (let i = 0; i < 3; i++) box('yellow', -3.2 + i * 1.8, -1.4 + i * 1.8, 0.75, 0.81, -34.63, -34.57, false);

  // 廣場圓環：海棗樹、草地與大石頭
  rod('concrete', [-4.4, 0, -21], [-4.4, 0.25, -21], 3.4); rod('garden', [-4.4, 0.2, -21], [-4.4, 0.3, -21], 3.1);
  blocker(-6.8, -2, -23.4, -18.6, 3);
  const palm = [-4.4, 10, -21];
  rod('trunk', [-4.4, 0, -21], palm, 0.36, 0.28);
  lumps.push({ color: 'cream', at: [-3, 0.95, -22.6], size: [0.72, 1.15, 0.42], rot: 0.3 }); // 立著的大石頭，兩旁是矮灌木
  for (const [x, z, k] of [[-5.9, -22.4, 0.62], [-4.3, -23.1, 0.45], [-2.3, -20.4, 0.55]]) lumps.push({ color: 'hedge', at: [x, 0.3 + k * 0.6, z], size: [k * 1.35, k, k * 1.1], rot: x });
  for (let i = 0; i < 90; i++) { const q = i * 2.4, y = 0.55 + i * 0.034, r = 0.36 - y * 0.008; beam('trunk', [palm[0] + Math.cos(q) * r, y, palm[2] + Math.sin(q) * r], [0.07, 0.34, 0.19], [0, -q, -0.32]); } // 樹幹下段殘留的葉柄；葉子在 plants.js

  // 校外街屋：只當背景，不能走過去
  const house = (x0, x1, z0, z1, h, k, face) => {
    box(`house${k % 4 + 1}`, x0, x1, 0, h, z0, z1, false);
    for (let y = 1; y + 2 < h; y += 3.2) {
      if (face === 's') box('window', x0 + 0.6, x1 - 0.6, y, y + 1.5, z1, z1 + 0.06, false);
      if (face === 'n') box('window', x0 + 0.6, x1 - 0.6, y, y + 1.5, z0 - 0.06, z0, false);
      if (face === 'w') box('window', x0 - 0.06, x0, y, y + 1.5, z0 + 0.6, z1 - 0.6, false);
      if (face === 'e') box('window', x1, x1 + 0.06, y, y + 1.5, z0 + 0.6, z1 - 0.6, false);
    }
  };
  for (let i = 0; i < 26; i++) {
    const h = 6.6 + (i * 7 % 3) * 3.2, d = 11 + (i * 5 % 4) * 2;
    if (i < 13 || i > 17) house(-82 + i * 6.2, -76.2 + i * 6.2, -61 - d, -61, h, i, 's');
    house(-82 + i * 6.2, -76.2 + i * 6.2, 155, 155 + d, h, i + 1, 'n');
    if (i > 9 && (i < 14 || i > 17)) house(110, 110 + d, -36 + i * 7, -29.6 + i * 7, h, i + 2, 'w');
    if (i > 8 && i < 22 && (i < 10 || i > 16)) house(-84 - d, -84, -40 + i * 7, -33.6 + i * 7, h, i + 3, 'e');
  }

  for (let r = 0; r < 3; r++) for (let i = 0; i < 24; i++) { // 北邊街區後面幾排房子
    if (i > 11 && i < 15) continue;
    const x = -84 + i * 7.4 + r * 2, h = 7 + ((i * 11 + r * 5) % 4) * 3, z = -84 - r * 19;
    box(`house${(i + r * 2) % 4 + 1}`, x, x + 7, 0, h, z - 13, z, false); box(i % 3 ? 'concrete' : 'roofDark', x + 1, x + 4, h, h + 2.4, z - 6, z - 2, false);
    for (let y = 1; y + 2 < h; y += 3.2) box('window', x + 0.7, x + 6.3, y, y + 1.4, z, z + 0.05, false);
  }
  for (let k = 0; k < 3; k++) { // 東南側馬路對面的白、褐、橘三色大樓
    box(k ? 'white' : 'brown', 112, 126, k * 3.7, k * 3.7 + 3.7, 62, 84, false); box('house2', 111.9, 126, k * 3.7 + 3.4, k * 3.7 + 3.7, 61.9, 84.1, false);
    for (let i = 0; i < 5; i++) box('dark', 111.94, 112, k * 3.7 + 1, k * 3.7 + 2.7, 66.5 + i * 2.6, 68 + i * 2.6, false);
  }
  box('amber', 111.4, 114, 0, 12.4, 79.5, 82, false); box('brown', 111.6, 126, 0, 12, 62, 65.5, false);
  // 樹：固定亂數，每次載入位置都一樣
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const grove = (x0, x1, z0, z1, gap) => {
    for (let x = x0; x <= x1; x += gap) for (let z = z0; z <= z1; z += gap) {
      trees.push([x + (rnd() - 0.5) * gap * 0.4, z + (rnd() - 0.5) * gap * 0.4, 0.85 + rnd() * 0.5]);
    }
  };
  grove(-60, -20, -20, -12, 7); grove(18, 56, -33, -31, 7); grove(31, 56, -19, -18, 7);
  grove(40, 60, 47, 47, 5); trees.push([25.5, 47.3, 1.3], [17.3, 41.3, 1.5], [17.4, 48.6, 1.3], [21.2, 21.5, 0.8], [18.6, 34, 0.6]);
  grove(82.6, 82.6, -5, 54, 7); grove(-70, 20, 130, 130, 6.5); grove(25, 25, 92, 128, 7); grove(35.5, 35.5, 92, 128, 7);
  grove(20, 84, -35.4, -35.4, 6.4); grove(-60, -24, -34.4, -34.4, 7); grove(-52, -22, -41, -41, 7.5); grove(22, 82, -41.4, -41.4, 7.5); grove(79.4, 79.4, 19, 56, 5.6); // 圍牆內外的林帶
  for (const [x, z] of trees) if (x > 77.3 && x < 86 && z > 16 && z < 48) { paint('soil', x - 0.65, x + 0.65, z - 0.65, z + 0.65, 2.4); paint('lawn', x - 0.5, x + 0.55, z - 0.5, z + 0.4, 2.8); } // 磚道上的樹穴
  buildOutdoor({ FLOOR0, FLOOR_H, BACK, box, beam, bar, rod, signs, polys, arcs, lumps, trees, flags, rings, paint, blocker, arcPoints, solidPoly });
  plantCampus(trees);
  for (const t of trees) if (!t[3] && girth(t)) { const [x, z] = t, r = girth(t); blocker(x - r, x + r, z - r, z + r, r > 0.25 ? 1.1 : 2.4); }
  for (const kind of Object.keys(SPECIES).slice(1)) { // 每種植物立一面名牌
    const t = trees.find(q => q[4] == kind); if (!t || !SPECIES[kind].name) continue;
    const x = t[0] + (t[3] ? 1.9 : girth(t) + 0.45), z = t[1] + girth(t) + 0.25;
    box('steel', x - 0.02, x + 0.02, 0, 0.75, z - 0.02, z + 0.02, false); box('white', x - 0.29, x + 0.29, 0.62, 0.94, z - 0.012, z + 0.012, false);
    for (const s of [1, -1]) signs.push({ text: `${kind}\n${SPECIES[kind].name.replace(/（.*/, '')}`, x, y: 0.78, z: z + s * 0.024, ry: s > 0 ? 0 : Math.PI, w: 0.54, h: 0.28, bg: '#2f6b45', fg: '#ffffff' });
  }

  for (const o of [...boxes.filter(b => b.y1 > 0.3), ...lumps]) if (o.color === 'garden') o.color = 'leafy'; // 立體的綠籬用葉面，平鋪的才是草地
  return { pits: PITS, groundHole: groundHole(arcPoints), lift, doors, flags, rings, rooms, boxes, beams, rods, polys, arcs, lumps, arches, signs, trees, tracks };
}

// 地點：area 是平面範圍 [x0, x1, z0, z1]；spawn 是傳送點 [x, z, 朝向]，朝向 0 = 往北看。
export const PLACES = [
  { name: '校門廣場', area: [-16, 13.5, -33, -7.5], spawn: [-1, -29, Math.PI] },
  { name: '中棟電梯', area: [13.35, 16.3, 30, 34.8], floors: true, spawn: [14.9, 30.4, Math.PI] },
  { name: '前棟大樓', area: [-63, 62, -8.2, 6.5], floors: true, spawn: [0, 5, 0] },
  { name: '中棟大樓', area: [-15.5, 16.3, 6.5, 42.2], floors: true, spawn: [-14, 12, Math.PI] },
  { name: '後棟大樓', area: [-62.5, -15.5, 18.4, 32], floors: true, spawn: [-30, 19.9, Math.PI / 2] },
  { name: '中庭', area: [-62.5, -15.5, 6.5, 18.4], spawn: [-47.5, 12.4, -Math.PI / 2] },
  { name: '風雨球場（羽球館）', area: [22.5, 61, 18.5, 41.3], spawn: [56, 30, Math.PI / 2] },
  { name: 'AI 中心', area: [56, 88.9, -33, -9], spawn: [60.6, -28.9, -1.84] },
  { name: '籃球場', area: [-62, -31.5, 50, 77], spawn: [-46.7, 75, 0] },
  { name: '兒童遊戲區', area: [-20.8, 1.6, 50.4, 63], spawn: [-17.8, 53, -1.7] },
  { name: '司令台', area: [-19.7, -5.3, 72, 81.5], spawn: [-12.5, 92, 0] },
  { name: '草地', area: [31, 74, 52, 82.5], spawn: [52, 78, 0] },
  { name: '操場', area: [-69, 36, 81.5, 127], spawn: [-22, 118, 0] },
  { name: '兒童遊戲區（正門旁）', area: [16, 26, -20, -12] },
  { name: '幼兒園遊戲區', area: [-75.8, -68, 42.6, 66.2], spawn: [-66.4, 45.6, 0.9] },
  { name: '停車場', area: [-76, -64, -31, 41.7], spawn: [-68.3, 39, 0] },
  { name: '中央廚房（非開放區域）', area: [40, 89, 83.2, 134] },
];

export function placeAt(x, y, z, rooms = []) {
  const p = PLACES.find(({ area: [x0, x1, z0, z1] }) => x >= x0 && x <= x1 && z >= z0 && z <= z1);
  if (!p) return '和仁國小校園';
  const r = rooms.find(q => x >= q.x0 && x <= q.x1 && z >= q.z0 && z <= q.z1 && y > q.y - 0.3 && y < q.y + 3);
  if (!p.floors) return p.name + (r ? '｜' + r.name : '');
  if (y < -0.3 || (y < 0.5 && inHall(x, z))) return `${p.name} 地下室`;
  if (/棟/.test(p.name) && y > FLOOR0 + (p.name.startsWith('後') ? 2 : 3) * FLOOR_H - 0.3) return `${p.name} 屋頂`;
  return `${p.name} ${Math.max(1, Math.floor((y - FLOOR0 + 0.4) / FLOOR_H) + 1)} 樓${r ? '｜' + r.name : ''}`;
}
