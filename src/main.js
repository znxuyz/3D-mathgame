import { cabin, FLOORS, LIFT, ride, tick } from './lift.js';
import { doorAhead, leaf, pose, toggle } from './doors.js';
import * as THREE from 'three';
import { buildWorld, COLORS, PLACES, placeAt } from './world.js';
import { separate, seatSigns } from './skin.js';
import { SPECIES, SHAPES, grow, plantView } from './plants.js';
import { createLook, createPost, finishOf } from './look.js';
import { createFoliage, createGrass } from './foliage.js';
import { TURFS } from './turf.js';
import { createCuller, roomOf } from './cull.js';
import { createPace, pace } from './pace.js';
import { createPhysics, createPlayer, EYE } from './physics.js';

const $ = id => document.getElementById(id);
const canvas = $('view');
const world = buildWorld();
const physics = createPhysics(world.boxes, world.pits);
const skin = separate(world.boxes);
seatSigns(world.signs, skin);

// ---- 場景 ----
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.toneMapping = THREE.CustomToneMapping; renderer.info.autoReset = false;
const look3d = createLook(world, renderer);
renderer.shadowMap.enabled = true;
renderer.shadowMap.autoUpdate = false; // 場景是靜止的，陰影只算一次
renderer.shadowMap.needsUpdate = true;

// 不透明的東西由近畫到遠，被擋住的像素就不必算；樹葉邊緣要鏤空、最費工，排在牆面之後
const center = new THREE.Vector3(), nearOf = o => { const s = o.boundingSphere ?? o.geometry.boundingSphere; return s ? center.copy(s.center).applyMatrix4(o.matrixWorld).distanceTo(camera.position) - s.radius : 0; };
const dist = new Map(); let sortTick = 0;
const byNear = o => { let d = dist.get(o); if (!d || d.t !== sortTick) dist.set(o, d = { t: sortTick, v: nearOf(o) }); return d.v; };
renderer.setOpaqueSort((a, b) => a.renderOrder - b.renderOrder || byNear(a.object) - byNear(b.object) || a.id - b.id);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xa9d3ea);
const fog = scene.fog = new THREE.Fog(0xc2e0f2, 120, 330);
const camera = new THREE.PerspectiveCamera(72, 1, 0.14, 700);
camera.rotation.order = 'YXZ';

scene.add(new THREE.HemisphereLight(0xe6efff, 0xe2dfda, 2.05));
const sun = new THREE.DirectionalLight(0xffecc8, 3.5);
sun.position.set(-65, 130, 125);
sun.target.position.set(5, 0, 50);
sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096);
Object.assign(sun.shadow.camera, { left: -125, right: 125, top: 125, bottom: -125, near: 1, far: 380 });
sun.shadow.normalBias = 0.12;
scene.add(sun, sun.target);

// 天空：由地平線往上漸深，加上淡淡的雲
const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: 'varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `varying vec3 d;
    float h(vec2 p) { return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5); }
    float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.0), f.x), f.y); }
    void main() {
      vec3 v = normalize(d); float y = max(v.y, 0.0);
      vec3 c = mix(vec3(0.76, 0.88, 0.95), vec3(0.24, 0.5, 0.82), pow(y, 0.55)); if (v.y < -0.2) c = vec3(0.6, 0.6, 0.55);
      vec2 p = v.xz / (y + 0.18) * 1.6;
      float cloud = n(p) * 0.5 + n(p * 2.1) * 0.28 + n(p * 4.3) * 0.15 + n(p * 9.0) * 0.07;
      gl_FragColor = vec4(mix(c, vec3(1.0), smoothstep(0.55, 0.85, cloud) * smoothstep(0.02, 0.25, y) * 0.75), 1.0);
      gl_FragColor.rgb = pow(gl_FragColor.rgb, vec3(2.2));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
}));
sky.renderOrder = -1;
{ const s = new THREE.Scene(), gen = new THREE.PMREMGenerator(renderer); s.add(sky); scene.environment = gen.fromScene(s, 0, 0.1, 1000).texture; gen.dispose(); } // 反光用的天空
scene.add(sky);

const material = (color, extra) => look3d.lit(new THREE.MeshLambertMaterial({ color: COLORS[color] ?? color, ...extra }));
const add = (geometry, mat, cast = true) => {
  const m = new THREE.Mesh(geometry, mat);
  m.castShadow = cast; m.receiveShadow = true;
  scene.add(m);
  return m;
};

// 磁磚、磚塊、鐵捲門的線條直接在著色器裡依世界座標畫，不用貼圖。[寬, 高, 錯縫, 深淺, 每塊色差]
const PATTERNS = {
  asphalt: [0.05, 0.05, 0, 0, 0.16], garden: [0.03, 0.03, 0, 0, 0.3], lawn: [0.02, 0.035, 1, 0, 0.34], grass: [0.02, 0.035, 1, 0, 0.34], concrete: [0.04, 0.04, 0, 0, 0.08],
  tile: [0.13, 0.13, 0, 0.15, 0.03], facade: [0.13, 0.13, 0, 0.62, 0.05], facadePink: [0.13, 0.13, 0, 0.5, 0.12], pink: [0.2, 0.06, 1, 0.14, 0.07], brick: [0.24, 0.08, 1, 0.35, 0.2],
  step: [0.3, 0.15, 1, 0.3, 0.15], plaza: [0.225, 0.1125, 7, 0.5, 0.14], stoneGrey: [0.011, 0.011, 0, 0, 0.5], stoneBeige: [0.011, 0.011, 0, 0, 0.45], bandBrick: [0.065, 1e4, 0, 0.45, 0.42], paving: [0.6, 0.6, 0, 0.18, 0.08],
  pinkTile: [0.115, 0.1, 0, 0.3, 0.12], whiteTile: [0.115, 0.1, 0, 0.48, 0.06], lilac: [0.115, 0.1, 0, 0.2, 0.03], floorTile: [0.11, 0.11, 0, 0.35, 0.1],
  glassBlock: [0.19, 0.19, 0, -0.9, 0.5], granite: [0.02, 0.02, 0, 0, 0.4], terrazzo: [0.02, 0.02, 0, 0, 0.35],
  pebble: [0.03, 0.03, 0, 0, 0.25], vinylWood: [1.2, 1.2, 0, 0.16, 0.08], floorWhite: [1, 1, 0, 0.12, 0.02], greyWood: [1e4, 0.03, 0, 0.12, 0.06], terrTile: [0.4, 0.4, 0, 0.3, 0.1], desk: [1e4, 0.03, 0, 0.12, 0.08], tableTop: [1e4, 0.04, 0, 0.1, 0.08], curtain: [0.1, 0.1, 4, 0, 0], troffer: [0.1, 0.2, 3, 0, 0], chips: [0.45, 0.45, 5, 0, 0], acoustic: [0.6, 0.6, 6, 0, 0], maple: [1e4, 0.05, 0, 0.05, 0.05], ceiling: [0.6, 0.6, 0, 0.22, 0.03], roofUnder: [0.28, 1e4, 0, 0.35, 0], washed: [0.025, 0.025, 0, 0, 0.3], blockWhite: [0.4, 0.2, 1, 0.12, 0.05], vinyl: [0.6, 1.2, 0, 0.3, 0.05], rubber: [0.5, 0.5, 0, 0.15, 0.06], stage: [2.4, 0.15, 1, 0.15, 0.15],
  paver: [0.22, 0.11, 1, 0.4, 0.4], pebbleWhite: [0.11, 0.09, 1, 0.6, 0.15], pebbleDark: [0.1, 0.08, 1, 0.6, 0.4], darkWood: [0.09, 1e4, 0, 0.15, 0.1], deck: [1e4, 0.15, 0, 0.45, 0.06], moon: [0.05, 0.05, 0, 0.2, 0.02], rock: [0.07, 0.03, 1, 0, 0.45], blueMetal: [1e4, 0.22, 0, 0.45, 0.04], grassBlock: [0.24, 0.12, 1, 0.5, 0.3], louvre: [0.11, 1e4, 0, 0.75, 0.1], gridTile: [0.15, 0.15, 0, 0.82, 0.05], stepDark: [0.02, 0.02, 0, 0, 0.45], ageStone: [0.02, 0.02, 0, 0, 0.3],
  zebra: [1e4, 0.16, 0, 0.5, 0.12], brickPath: [0.22, 0.11, 1, 0.38, 0.3], brickGrey: [0.22, 0.11, 1, 0.38, 0.16], brickGreen: [0.22, 0.11, 1, 0.38, 0.12], playMat: [0.5, 0.5, 0, 0.25, 0.1], orangeBrick: [0.24, 0.07, 1, 0.35, 0.18], stageFloor: [0.02, 0.02, 0, 0, 0.3], gravel: [0.05, 0.05, 0, 0, 0.45], diamond: [0.3, 0.3, 0, 0.3, 0.3], track: [0.03, 0.03, 0, 0, 0.18], courtGreen: [3, 3, 0, 0, 0.05], fieldGreen: [3, 3, 0, 0, 0.06], hedge: [0.055, 0.055, 2, 0, 0], leafy: [0.055, 0.055, 2, 0, 0], hedgeDark: [0.06, 0.06, 2, 0, 0], bush: [0.055, 0.055, 2, 0, 0], hedgeTop: [0.05, 0.05, 2, 0, 0], chain: [0.08, 0.08, 0, 0.5, 0.05],
  avFloor: [1.2, 0.16, 1, 0.12, 0.2], libWood: [1.2, 0.12, 1, 0.16, 0.18], oakFloor: [1.2, 0.15, 1, 0.14, 0.14], vinylTile: [0.45, 0.45, 0, 0.18, 0.08], tileBlue: [0.45, 0.45, 0, 0.18, 0.08], tileCream: [0.45, 0.45, 0, 0.18, 0.08], tileTeal: [0.45, 0.45, 0, 0.18, 0.08], marble: [0.03, 0.03, 0, 0, 0.5], glassLight: [0.19, 0.19, 0, 0.3, 0.12], ceilPanel: [0.6, 0.6, 0, 0.25, 0.03], plaid: [0.09, 0.09, 0, 0.3, 0.25],
  block: [0.4, 0.2, 1, 0.3, 0.08], shutter: [1e4, 0.11, 0, 0.45, 0], blueRoof: [0.45, 1e4, 0, 0.18, 0], solar: [1, 1.7, 0, -1.3, 0.06],
};
const surfaces = new Map();
function surface(color, side = THREE.FrontSide) {
  const key = color + side;
  if (!surfaces.has(key)) {
    surfaces.set(key, look3d.surface(color, COLORS[color] ?? color, PATTERNS[color], { side, ...(color === 'lamp' || color === 'troffer' ? { emissive: 0xffffff, emissiveIntensity: 0.6 } : /^glass(Cream|Lime|Teal|BlueB|Lilac|Purple)$/.test(color) ? { emissive: COLORS[color], emissiveIntensity: 0.55 } : {}), ...(color === 'glass' || color === 'net' || color === 'chain' ? { transparent: true, depthWrite: false, opacity: color === 'glass' ? 0.38 : color === 'net' ? 0.22 : 0.3 } : {}) }));
  }
  return surfaces.get(key);
}

const land = new THREE.Shape([[-450, -450], [450, -450], [450, 450], [-450, 450]].map(p => new THREE.Vector2(...p)));
land.holes.push(new THREE.Path(world.groundHole.map(([x, z]) => new THREE.Vector2(x, 50 - z)))); // 地下室上方不鋪草地
const ground = add(new THREE.ShapeGeometry(land), surface('grass'), false);
ground.rotation.x = -Math.PI / 2;
ground.position.set(0, -0.03, 50);

// 不透明的東西全部共用一支材質：顏色與質感逐件給，一個區域只送一次
const CLEAR = /^(glass|net|chain)$/, GLOW = color => /^(lamp|troffer)$/.test(color) ? 0.6 : /^glass(Cream|Lime|Teal|BlueB|Lilac|Purple)$/.test(color) ? 0.55 : 0, tone = new THREE.Color();
const uber = [THREE.FrontSide, THREE.DoubleSide].reduce((o, side) => ({ ...o, [side]: look3d.uber(side) }), {}), cheap = new Map(), swaps = [], // 流暢畫質改用不算反光的材質
  plainOf = m => { if (!cheap.has(m)) { const q = look3d.uber(m.side, true); q.vertexColors = m.vertexColors; cheap.set(m, q); } return cheap.get(m); },
  rowOf = color => look3d.finish(color, PATTERNS[color], GLOW(color));
function bulk(geometry, items, side = THREE.FrontSide) { // items：[矩陣, 顏色]
  const g = new THREE.BufferGeometry(); g.index = geometry.index; for (const k of ['position', 'normal']) g.setAttribute(k, geometry.attributes[k]);
  const fin = new Float32Array(items.length), mesh = new THREE.InstancedMesh(g, uber[side], items.length);
  items.forEach(([m, c], i) => { mesh.setMatrixAt(i, m); mesh.setColorAt(i, tone.set(COLORS[c] ?? c)); fin[i] = rowOf(c); });
  g.setAttribute('aFin', new THREE.InstancedBufferAttribute(fin, 1)); mesh.castShadow = mesh.receiveShadow = true; mesh.computeBoundingSphere(); return mesh;
}
// 同色方塊合併成一次繪製
const unit = new THREE.BoxGeometry(1, 1, 1), matrix = new THREE.Matrix4();
const shell = new Map(), furniture = world.rooms.map(() => new Map()), unitBox = new THREE.Box3(new THREE.Vector3(-0.5, -0.5, -0.5), new THREE.Vector3(0.5, 0.5, 0.5)), reachBox = new THREE.Box3();
const culler = createCuller(THREE, renderer, scene, camera);
const put = (color, m) => { // 房間裡的陳設各自成組，其餘（含透明的）歸外殼
  const { min, max } = reachBox.copy(unitBox).applyMatrix4(m), k = ['glass', 'net', 'chain'].includes(color) ? -1 : roomOf(world.rooms, [min.x, max.x, min.y, max.y, min.z, max.z]);
  const groups = k < 0 ? shell : furniture[k]; groups.has(color) ? groups.get(color).push(m) : groups.set(color, [m]);
};
for (const b of skin) {
  put(b.color, new THREE.Matrix4().makeScale(b.x1 - b.x0, b.y1 - b.y0, b.z1 - b.z0)
    .setPosition((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2));
}
for (const { color, at, size, rot } of world.beams) {
  put(color, new THREE.Matrix4().compose(new THREE.Vector3(...at),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rot[0], rot[1], rot[2], 'YXZ')), new THREE.Vector3(...size)));
}
const cellsOf = new Map(), WIDE = 20, side3 = new THREE.Vector3();
function ranked(items) { // 由大到小排：遠處只送前面看得清楚的（見 cull.js 的 enough）
  const list = items.map(it => { side3.setFromMatrixScale(it[0]); const [, mid, long] = side3.toArray().sort((p, q) => p - q); return [Math.sqrt(mid * long), it]; }).sort((a, b) => b[0] - a[0]);
  const mesh = bulk(unit, list.map(v => v[1])); mesh.userData.sizes = Float32Array.from(list, v => v[0]); return mesh;
}
for (const [color, list] of shell) { // 外殼：透明的照顏色分；其餘按 24 公尺方格分區，看不到的區不送；細小的零件另外成組，遠了就不畫
  if (CLEAR.test(color)) {
    const mesh = new THREE.InstancedMesh(unit, surface(color), list.length); list.forEach((m, i) => mesh.setMatrixAt(i, m)); mesh.receiveShadow = true;
    mesh.renderOrder = color === 'glass' ? 2 : 1; scene.add(mesh); continue; // 固定透明物件的先後，才不會隨視角跳動
  }
  for (const m of list) {
    side3.setFromMatrixScale(m); const [, mid, long] = side3.toArray().sort((p, q) => p - q), e = m.elements;
    const key = long > WIDE ? 'wide' : [Math.floor(e[12] / 24), Math.floor(e[14] / 24), mid < 0.07 || long < 0.3 ? `fine${e[13] < 0.6 ? 0 : Math.round((e[13] - 0.9) / 3.6 - 0.4) + 1}` : ''].join();
    cellsOf.has(key) ? cellsOf.get(key).push([m, color]) : cellsOf.set(key, [[m, color]]);
  }
}
for (const [key, items] of cellsOf) { const mesh = key === 'wide' ? bulk(unit, items) : ranked(items); if (key.includes('fine')) culler.add([mesh], 0.1, false, { far: 42 }); else if (key === 'wide') scene.add(mesh); else culler.add([mesh], 1.5, false, { safe: 30 }); }
for (const g of furniture) if (g.size) culler.add([ranked([...g].flatMap(([c, list]) => list.map(m => [m, c])))], 0.1, true, { far: 55 });
// 門：同色零件合併成一次繪製，開關時只更新那扇門的位置
const doorParts = new Map(), moving = new Set(), hinge = new THREE.Matrix4();
{
  const sets = { glass: [], solid: [] };
  for (const d of world.doors) { d.show = d.t; doorParts.set(d, leaf(d).map(([color, ...v]) => { const list = sets[color === 'glass' ? 'glass' : 'solid']; list.push([hinge, color]); return { glass: color === 'glass', index: list.length - 1, v }; })); }
  const solid = bulk(unit, sets.solid), glass = new THREE.InstancedMesh(unit, surface('glass'), sets.glass.length); glass.receiveShadow = true; glass.renderOrder = 2;
  for (const mesh of [solid, glass]) { mesh.frustumCulled = false; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(mesh); }
  for (const parts of doorParts.values()) for (const p of parts) p.mesh = p.glass ? glass : solid;
}
const part = new THREE.Matrix4();
function hang(d) {
  const [x, z, r] = pose(d, d.show); hinge.makeRotationY(r).setPosition(x, d.y, z);
  for (const { mesh, index, v: [a0, a1, h0, h1, b0, b1] } of doorParts.get(d)) {
    mesh.setMatrixAt(index, part.makeScale(a1 - a0, h1 - h0, b1 - b0).setPosition((a0 + a1) / 2, (h0 + h1) / 2, (b0 + b1) / 2).premultiply(hinge)); mesh.instanceMatrix.needsUpdate = true;
  }
}
world.doors.forEach(hang);
function swingDoors(dt) {
  if (!moving.size) return;
  for (const d of moving) {
    const goal = d.open ? 1 : 0; d.t += Math.sign(goal - d.t) * Math.min(Math.abs(goal - d.t), dt / 0.7);
    d.show = d.t * d.t * (3 - 2 * d.t); hang(d); if (d.t === goal) moving.delete(d);
  }
  // 門開關後不重算整個校園的陰影：那一下會頓，而門的影子幾乎看不出來
}
// 電梯的樓層顯示：門外、車廂裡共用同一張畫面
const lift = world.lift, liftDots = document.createElement('canvas').getContext('2d'); let liftShown = '';
liftDots.canvas.width = 128; liftDots.canvas.height = 64;
const liftTexture = new THREE.CanvasTexture(liftDots.canvas); liftTexture.colorSpace = THREE.SRGBColorSpace;
for (const y of lift.levels) for (const [h, z, ry, k] of [[2.44, 32.665, Math.PI, 0.46], [2.275, LIFT.z0 + 0.026, 0, 0.4]]) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(k, k / 2), new THREE.MeshBasicMaterial({ map: liftTexture })); m.position.set(15.375, y + h, z); m.rotation.y = ry; scene.add(m);
}
function showLift() {
  const text = `${lift.phase === 'move' ? lift.goal > lift.from ? '▲' : '▼' : ''}${FLOORS[Math.round(lift.at)]}`; if (text === liftShown) return; liftShown = text;
  liftDots.fillStyle = '#120d0c'; liftDots.fillRect(0, 0, 128, 64); liftDots.fillStyle = '#ff6a3c'; liftDots.font = 'bold 50px sans-serif'; liftDots.textAlign = 'center'; liftDots.textBaseline = 'middle'; liftDots.fillText(text, 64, 35); liftTexture.needsUpdate = true;
}
{ // 石頭、小盆栽：大顆的才用細緻的形狀；依 30 公尺方格與樓層分組，看不到就不畫
  const shape = detail => {
    const g = new THREE.IcosahedronGeometry(1, detail), at = g.attributes.position;
    for (let i = 0; i < at.count; i++) { const [a, b, c] = [at.getX(i), at.getY(i), at.getZ(i)], k = 0.95 + 0.07 * Math.sin(a * 5 + b * 3) + 0.05 * Math.cos(c * 7 - b * 5); at.setXYZ(i, a * k, b * k, c * k); }
    const n = new THREE.Vector3(); g.computeVertexNormals(); for (let i = 0, m = g.attributes.normal; i < at.count; i++) { n.fromBufferAttribute(at, i).normalize().lerp(new THREE.Vector3().fromBufferAttribute(m, i), 0.35).normalize(); m.setXYZ(i, n.x, n.y, n.z); } // 面數少也看起來圓
    return g;
  };
  const fineShape = shape(3), coarse = shape(1), cells = new Map(), up = new THREE.Vector3(0, 1, 0);
  for (const l of world.lumps) { const key = [Math.floor(l.at[0] / 30), Math.floor(l.at[2] / 30), Math.floor(l.at[1] / 3.6)].join(), sets = cells.get(key) ?? cells.set(key, [[], []]).get(key); sets[Math.max(...l.size) > 0.45 ? 0 : 1].push([new THREE.Matrix4().compose(new THREE.Vector3(...l.at), new THREE.Quaternion().setFromAxisAngle(up, l.rot), new THREE.Vector3(...l.size)), l.color]); }
  for (const [big, small] of cells.values()) { const near = big.length ? [bulk(fineShape, big)] : [], far = big.length ? [bulk(coarse, big)] : []; culler.add([...near, ...(small.length ? [bulk(coarse, small)] : [])], 0.1, false, { far: near.length ? Infinity : 70, lod: near.length ? { near, far, at: 25 } : null }); }
}
{ // 三角旗：白旗印校名與太陽；圓環：輪胎、籃框。同色合併繪製
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-0.19, 0, 0, 0, -0.52, 0, 0.19, 0, 0], 3)); tri.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 0.5, 0, 1, 1], 2)); tri.computeVertexNormals();
  const c = document.createElement('canvas'); c.width = 128; c.height = 176; const g = c.getContext('2d'); g.fillStyle = '#f6f4ee'; g.fillRect(0, 0, 128, 176); g.fillStyle = '#eda13c'; g.beginPath(); g.arc(50, 34, 24, 0, 7); g.fill(); g.fillStyle = '#26234a'; g.font = '700 27px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif'; g.textAlign = 'center'; g.fillText('和仁', 66, 52); g.fillText('國小', 66, 80);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
  const by = (list, key) => { const m = new Map(); for (const v of list) { const k = key(v); m.has(k) ? m.get(k).push(v) : m.set(k, [v]); } return m; };
  for (const [color, list] of by(world.flags, f => f.color)) {
    const mesh = new THREE.InstancedMesh(tri, color === 'flagWhite' ? look3d.lit(new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide })) : surface(color, THREE.DoubleSide), list.length);
    list.forEach((f, i) => mesh.setMatrixAt(i, new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(((i * 7) % 5 - 2) * 0.09, f.ry, 0, 'YXZ')).setPosition(...f.at))); scene.add(mesh);
  }
  for (const list of by(world.rings, r => r.color + r.R).values()) {
    const { color, R, r } = list[0], mesh = new THREE.InstancedMesh(new THREE.TorusGeometry(R, r, 8, 18), surface(color), list.length);
    list.forEach((o, i) => mesh.setMatrixAt(i, new THREE.Matrix4().makeRotationFromEuler(o.axis === 'x' ? new THREE.Euler(0, Math.PI / 2, 0) : new THREE.Euler(Math.PI / 2, 0, 0)).setPosition(...o.at))); mesh.castShadow = true; scene.add(mesh);
  }
}
// 圓柱、弧面、多邊形：同色而且在同一塊 45 公尺區域的合併成一次繪製
const lots = new Map(), merged = [THREE.FrontSide, THREE.DoubleSide].reduce((o, side) => { const m = look3d.uber(side); m.vertexColors = true; return { ...o, [side]: m }; }, {});
const piece = (geometry, color, side = THREE.FrontSide) => ({ place(m) {
  const round = geometry.type === 'CylinderGeometry' ? geometry.parameters : null, g = geometry.index ? geometry.toNonIndexed() : geometry; if (round?.radiusTop > 0.5) g.userData.girth = round.radiusTop * round.thetaLength; if (m) g.applyMatrix4(m);
  g.computeBoundingBox(); const c = g.boundingBox.getCenter(new THREE.Vector3()), key = [CLEAR.test(color) ? color : '', side, Math.round(c.x / 45), Math.round(c.z / 45)].join();
  if (!lots.has(key)) lots.set(key, { color, side, list: [] }); lots.get(key).list.push([g, color]);
} });
for (const { color, a, b, ra, rb, ball } of world.rods) {
  if (ball) { piece(new THREE.SphereGeometry(ball, 16, 12), color).place(new THREE.Matrix4().setPosition(...a)); continue; }
  const from = new THREE.Vector3(...a), dir = new THREE.Vector3(...b).sub(from), len = dir.length();
  piece(new THREE.CylinderGeometry(rb, ra, len, ra > 0.5 ? 40 : 12), color).place(new THREE.Matrix4().compose(from.addScaledVector(dir, 0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()), new THREE.Vector3(1, 1, 1)));
}
for (const { color, x, z, r, from, to, y0, y1 } of world.arcs) {
  piece(new THREE.CylinderGeometry(r, r, y1 - y0, 32, 1, true, from, to - from), color, THREE.DoubleSide).place(new THREE.Matrix4().setPosition(x, (y0 + y1) / 2, z));
}
for (const { color, points, y0, y1, flat, seam } of world.polys) { // 凸多邊形：上下兩面加側面
  const n = points.length, h = (v, i) => Array.isArray(v) ? v[i] : v, pos = [];
  const lo = i => [points[i % n][0], h(y0, i % n), points[i % n][1]], hi = i => [points[i % n][0], h(y1, i % n), points[i % n][1]];
  for (let i = 0; i < n; i++) {
    if (flat) { if (i > 0 && i < n - 1) pos.push(...hi(0), ...hi(i), ...hi(i + 1)); continue; }
    if (seam && i % 2) { if (i < n - 1) pos.push(...hi(0), ...hi(i), ...hi(i + 1), ...lo(0), ...lo(i + 1), ...lo(i)); continue; } // 同一面牆接續的兩端不畫，才不會有接縫線
    if (i > 0 && i < n - 1) pos.push(...hi(0), ...hi(i), ...hi(i + 1), ...lo(0), ...lo(i + 1), ...lo(i));
    pos.push(...lo(i), ...lo(i + 1), ...hi(i + 1), ...lo(i), ...hi(i + 1), ...hi(i));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  piece(g, color, THREE.DoubleSide).place();
}
for (const { color, side, list } of lots.values()) {
  const g = new THREE.BufferGeometry(), n = list.reduce((t, [q]) => t + q.attributes.position.count, 0), many = !CLEAR.test(color);
  for (const name of ['position', 'normal']) { const out = new Float32Array(n * 3); let at = 0; for (const [q] of list) { out.set(q.attributes[name].array, at); at += q.attributes[name].array.length; } g.setAttribute(name, new THREE.BufferAttribute(out, 3)); }
  if (many) {
    const tint = new Float32Array(n * 3), fin = new Float32Array(n), bend = new Float32Array(n); let at = 0; for (const [q, c] of list) { tone.set(COLORS[c] ?? c); const row = rowOf(c); for (let i = 0; i < q.attributes.position.count; i++, at++) { tone.toArray(tint, at * 3); fin[at] = row; if (q.userData.girth) bend[at] = 1000 + q.attributes.uv.getX(i) * q.userData.girth; } }
    g.setAttribute('color', new THREE.BufferAttribute(tint, 3)); g.setAttribute('aFin', new THREE.BufferAttribute(fin, 1)); g.setAttribute('aBend', new THREE.BufferAttribute(bend, 1)); // 圓弧面沿著弧長貼磚
  }
  const mesh = add(g, many ? merged[side] : surface(color, side)); if (many) culler.add([mesh], 1.5, false, { safe: 30 });
}
for (const { color, x, z, width, depth, y0, y1, rx, ry } of world.arches) {
  const w = width / 2, shape = new THREE.Shape();
  shape.moveTo(-w, y0).lineTo(-w, y1).lineTo(w, y1).lineTo(w, y0).lineTo(rx, y0).absellipse(0, y0, rx, ry, 0, Math.PI, false);
  add(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 48 }), surface(color, THREE.DoubleSide)).position.set(x, 0, z);
}

// 植物：深色葉團墊底，表面撒上每種植物自己的葉、花、果
{
  const plants = world.trees.map(grow), cells = new Map(), color = new THREE.Color(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), basis = new THREE.Matrix4();
  plants.forEach((p, i) => { const [x, z, , y = 0] = world.trees[i]; p.cell = [Math.floor(x / 30), Math.floor(z / 30), y > 0.5 ? Math.round(y / 3.6) + 1 : 0].join(); if (!cells.has(p.cell)) cells.set(p.cell, { plants: [], meshes: [], near: [], far: [] }); cells.get(p.cell).plants.push(p); }); // 30 公尺一區，走廊上的盆栽另外按樓層分
  const foliage = createFoliage(look3d), instanced = (geometry, mat, list, cast, bin, order) => {
    if (!list.length) return;
    const mesh = new THREE.InstancedMesh(geometry, mat, list.length);
    list.forEach(([m, hex, shade], i) => { mesh.setMatrixAt(i, m); mesh.setColorAt(i, color.setHex(hex).multiplyScalar(shade)); });
    mesh.castShadow = cast; mesh.receiveShadow = true; if (order) mesh.renderOrder = 0.5; bin.push(mesh);
  };
  const lump = new THREE.IcosahedronGeometry(1, 1); // 稍微凹凸，不要像顆球
  { const at = lump.attributes.position; for (let i = 0; i < at.count; i++) { const [a, b, c] = [at.getX(i), at.getY(i), at.getZ(i)], k = 0.93 + 0.09 * Math.sin(a * 7 + b * 5) * Math.cos(c * 6 - b * 3); at.setXYZ(i, a * k, b * k, c * k); } lump.computeVertexNormals(); }
  const lumpMat = foliage.inner, limb = new THREE.CylinderGeometry(0.7, 1, 1, 9), limbMat = look3d.surface('trunk', 0xffffff);
  const plainLump = new THREE.IcosahedronGeometry(1, 0), stick = new THREE.CylinderGeometry(0.7, 1, 1, 5, 1, true);
  for (const cell of cells.values()) for (const [ball, pole, bin, cast] of [[lump, limb, cell.near, true], [plainLump, stick, cell.far, false]]) { // 遠處用面數少的形狀
    instanced(ball, lumpMat, cell.plants.flatMap(({ cores, coreColor, fill }) => cores.map(({ p, r }, i) =>
      [new THREE.Matrix4().compose(new THREE.Vector3(...p), q.setFromAxisAngle(up, i * 2 + p[0]), new THREE.Vector3(...r).multiplyScalar(fill)), coreColor, 0.92 + (i % 3) * 0.07])), cast, bin);
    instanced(pole, limbMat, cell.plants.flatMap(({ limbs }) => limbs.map(({ a, b, r, color: hex }) => {
      const from = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(from), L = d.length();
      return [new THREE.Matrix4().compose(from.addScaledVector(d, 0.5), new THREE.Quaternion().setFromUnitVectors(up, d.divideScalar(L)), new THREE.Vector3(r, L, r)), hex, 1];
    })), cast, bin);
  }
  const groups = {}, X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3();
  for (const { bits, cell } of plants) for (const { shape, p, dir, up: u, size, color: hex, shade, out } of bits) {
    X.set(...dir).normalize(); Z.crossVectors(X, Y.set(...u)).normalize(); Y.crossVectors(Z, X);
    (groups[`${shape}|${cell}|${out ? 'card' : ''}`] ??= []).push([new THREE.Matrix4().multiplyMatrices(basis.makeTranslation(...p), new THREE.Matrix4().makeBasis(X, Y, Z)).scale(new THREE.Vector3(size, size, size)), hex, out ? shade * 1.25 : shade, out]);
  }
  const mat = material(0xffffff, { side: THREE.DoubleSide });
  const shapes = Object.fromEntries(Object.entries(SHAPES).map(([k, list]) => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(list.flat(), 3)); g.computeVertexNormals();
    if (k === 'ball') g.setAttribute('normal', g.attributes.position); // 果實是圓的
    return [k, g];
  }));
  const sparse = (list, share, grow_) => { let seed = 3; const some = []; for (const v of list) { seed = seed * 16807 % 2147483647; if (seed / 2147483647 < share) some.push([v[0].clone().scale(new THREE.Vector3(grow_, grow_, grow_)), ...v.slice(1)]); } return some; }; // 遠處的樹：葉子少一些、大一些，遠看的疏密不變
  for (const [key, list] of Object.entries(groups)) {
    const [shape, id, leafy] = key.split('|'), cell = cells.get(id);
    if (leafy) { const few = sparse(list, 0.36, 1.6); instanced(...foliage(shape, list.flatMap(v => v[3])), list, true, cell.near, true); if (few.length) instanced(...foliage(shape, few.flatMap(v => v[3])), few, false, cell.far, true); }
    else { const small = /^(ball|flower|burst|froth|pod|raceme)$/.test(shape), few = small ? sparse(list, 0.4, 1.45) : list; instanced(shapes[shape], mat, list, false, small ? cell.near : cell.meshes); if (small && few.length) instanced(shapes[shape], mat, few, false, cell.far); }
  }
  for (const { meshes, near, far } of cells.values()) culler.add([...meshes, ...near], 1, false, { lod: { near, far, at: 32 } });
}

const grass = createGrass(look3d, world, TURFS.map(k => new THREE.Color(COLORS[k]))); scene.add(grass.mesh);

const oval = (Path, { cx, cz, half }, r) => new Path()
  .absarc(cx + half, -cz, r, -Math.PI / 2, Math.PI / 2).absarc(cx - half, -cz, r, Math.PI / 2, Math.PI * 1.5);
for (const t of world.tracks) {
  const ring = (outer, inner, color, y) => {
    const shape = oval(THREE.Shape, t, outer);
    shape.holes.push(oval(THREE.Path, t, inner));
    const mesh = add(new THREE.ShapeGeometry(shape, 40), material(color), false);
    mesh.rotation.x = -Math.PI / 2; mesh.position.y = y;
  };
  ring(t.outer, t.inner, 'track', 0.05); ring(t.inner, t.inner - 0.75, 'fieldGreen', 0.045); // 內圈一道綠色邊帶
  const lanes = 6, w = (t.outer - t.inner) / lanes;
  for (let i = 0; i <= lanes; i++) ring(t.inner + i * w + 0.03, t.inner + i * w - 0.03, 'line', 0.09);
}

const FONT = '"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
const circle = (g, x, y, r, fill) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = fill; g.fill(); };
// 羽球館舞台背板：藍天、彩虹、布幕、熱氣球（依照片重畫）
function paintStage(g, w, h) {
  const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#6cbbe8'); bg.addColorStop(1, '#cfeaf6');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  ['#e2574c', '#f08a3c', '#f5cf4a', '#6cb35a', '#3f8f8a'].forEach((c, i) => { g.beginPath(); g.arc(w / 2, h * 1.02, h * (0.86 - i * 0.05), Math.PI, 0); g.strokeStyle = c; g.lineWidth = h * 0.052; g.stroke(); });
  g.save(); g.beginPath(); g.arc(w / 2, h * 1.02, h * 0.6, Math.PI, 0); g.clip();
  for (let x = 0; x < w; x += h * 0.09) { const c = g.createLinearGradient(x, 0, x + h * 0.09, 0); c.addColorStop(0, '#5b2230'); c.addColorStop(0.5, '#a4584f'); c.addColorStop(1, '#5b2230'); g.fillStyle = c; g.fillRect(x, 0, h * 0.09 + 1, h); }
  g.restore();
  const cloud = (x, y, r) => [[-1, 0.2, 0.6], [0, 0, 0.85], [0.95, 0.2, 0.62], [0, 0.35, 0.7]].forEach(([dx, dy, k]) => circle(g, x + dx * r, y + dy * r, r * k, '#ffffff'));
  cloud(w * 0.12, h * 0.34, h * 0.09); cloud(w * 0.88, h * 0.36, h * 0.09);
  circle(g, w * 0.24, h * 0.22, h * 0.07, '#f7c83c'); circle(g, w * 0.225, h * 0.21, h * 0.008, '#7a4a10'); circle(g, w * 0.255, h * 0.21, h * 0.008, '#7a4a10');
  for (const [x, y, r, a, b] of [[0.8, 0.27, 0.1, '#a8325e', '#f0c64a'], [0.93, 0.6, 0.11, '#f0c64a', '#d99a2e'], [0.17, 0.52, 0.06, '#d8433c', '#ffffff']]) { // 熱氣球
    for (let i = 3; i > -4; i--) { g.beginPath(); g.ellipse(w * x + i * r * h * 0.22, h * y, r * h * 0.5, r * h, 0, 0, 7); g.fillStyle = i % 2 ? a : b; g.fill(); }
    g.fillStyle = '#8a5a34'; g.fillRect(w * x - r * h * 0.22, h * (y + r * 1.25), r * h * 0.44, r * h * 0.35);
  }
  for (const [x, y, c] of [[0.07, 0.7, '#f0c64a'], [0.1, 0.76, '#a45ab4'], [0.73, 0.62, '#4fae72'], [0.78, 0.74, '#e8804a'], [0.83, 0.78, '#3f8fd0']]) { circle(g, w * x, h * y, h * 0.05, c); g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.beginPath(); g.moveTo(w * x, h * (y + 0.05)); g.lineTo(w * x, h * (y + 0.18)); g.stroke(); }
  for (let i = 0; i < 22; i++) { const x = w * i / 22, s = w / 24, y = h * (0.03 + 0.05 * Math.abs(Math.sin(i / 22 * Math.PI * 2))); g.beginPath(); g.moveTo(x, y); g.lineTo(x + s, y); g.lineTo(x + s / 2, y + s * 1.1); g.fillStyle = ['#d8433c', '#f08a3c', '#f5cf4a', '#8cc04a', '#3f8fd0', '#6a56b0'][i % 6]; g.fill(); }
  for (let i = 0; i < 17; i++) circle(g, w * i / 16, h * (1 - (i % 2) * 0.03), h * 0.1, '#ffffff');
  g.fillStyle = '#b58a3c'; g.beginPath(); g.roundRect(w * 0.33, h * 0.12, w * 0.34, h * 0.2, h * 0.05); g.fill();
  g.font = `900 ${h * 0.15}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = h * 0.025; g.strokeStyle = '#ffffff'; g.strokeText('和仁國小', w / 2, h * 0.225); g.fillStyle = '#c2308a'; g.fillText('和仁國小', w / 2, h * 0.225);
}
// 二樓資科程創教室外牆：左到右是 ITCM 標語、機冠王、機器人、小朋友與電腦（簡化重畫）
function paintItcm(g, w, h) {
  g.fillStyle = '#f0efea'; g.fillRect(0, 0, w, h);
  const s = h / 100, text = (t, x, y, size, fill, weight = 700) => { g.font = `${weight} ${size * s}px ${FONT}`; g.fillStyle = fill; g.fillText(t, x * s, y * s); };
  g.textBaseline = 'middle'; g.textAlign = 'left';
  [['資', 'I', 'Information', '#2e9a58'], ['科', 'T', 'Technology', '#e0a82e'], ['程', 'C', 'Coding', '#c23458'], ['創', 'M', 'Maker', '#2f5fb0']].forEach(([a, b, c, col], i) => {
    const y = 9 + i * 13; text(a, 14, y, 11, '#1c1c24', 900);
    g.fillStyle = col; g.fillRect(27 * s, (y - 5) * s, 10 * s, 10.5 * s); g.fillRect(30 * s, (y - 7) * s, 4 * s, 3 * s); text(b, 30.2, y, 8, '#ffffff'); text(c, 40, y, 7.5, '#23262e');
  });
  text('機冠王', 14, 61, 9, '#1c1c24', 900);
  g.fillStyle = '#5b9bd8'; g.fillRect(46 * s, 53 * s, 17 * s, 12 * s); g.fillStyle = '#2e9a58'; g.fillRect(50 * s, 55 * s, 2 * s, 8 * s); g.fillRect(57 * s, 55 * s, 2 * s, 8 * s); circle(g, 54.5 * s, 57 * s, 1.6 * s, '#d8433c');
  g.strokeStyle = '#1c1c24'; g.lineWidth = 1.2 * s; g.beginPath(); g.moveTo(46 * s, 53 * s); g.lineTo(43 * s, 90 * s); g.stroke();
  g.fillStyle = '#b03a5a'; g.beginPath(); g.moveTo(30 * s, 73 * s); g.lineTo(20 * s, 92 * s); g.lineTo(32 * s, 88 * s); g.fill();
  circle(g, 32 * s, 69 * s, 3 * s, '#1c1c24'); g.fillStyle = '#1c1c24'; g.fillRect(29.5 * s, 72 * s, 5 * s, 12 * s); g.fillRect(34 * s, 73 * s, 10 * s, 2 * s); g.fillRect(29.5 * s, 83 * s, 2 * s, 11 * s); g.fillRect(33 * s, 83 * s, 2 * s, 9 * s); g.beginPath(); g.moveTo(22 * s, 99 * s); g.lineTo(34 * s, 90 * s); g.lineTo(46 * s, 99 * s); g.fill();
  g.fillStyle = '#f0c030'; g.beginPath(); g.moveTo(29 * s, 66 * s); g.lineTo(28.5 * s, 62 * s); g.lineTo(31 * s, 64 * s); g.lineTo(32 * s, 61 * s); g.lineTo(33 * s, 64 * s); g.lineTo(35.5 * s, 62 * s); g.lineTo(35 * s, 66 * s); g.fill();
  text('HRES', 52, 72, 7, '#7a5ab0', 900); g.fillStyle = '#e08a3a'; g.fillRect(56 * s, 77 * s, 10 * s, 7 * s); g.fillRect(57 * s, 85 * s, 8 * s, 8 * s); circle(g, 59 * s, 80 * s, 1.2 * s, '#ffffff'); circle(g, 63 * s, 80 * s, 1.2 * s, '#ffffff');
  for (const [x, shirt, pants] of [[84, '#3f78c0', '#26344e'], [106, '#e6b03a', '#b03a6a']]) { circle(g, x * s, 72 * s, 5.4 * s, '#26222a'); circle(g, x * s, 73.5 * s, 4.4 * s, '#f0c8a0'); g.fillStyle = shirt; g.fillRect((x - 3.5) * s, 78 * s, 7 * s, 9 * s); g.fillStyle = pants; g.fillRect((x - 3) * s, 87 * s, 6 * s, 9 * s); }
  g.fillStyle = '#f0c030'; g.fillRect(90 * s, 80 * s, 6 * s, 6 * s); g.fillStyle = '#5b9bd8'; g.fillRect(93 * s, 88 * s, 6 * s, 6 * s); g.fillStyle = '#2e9a88'; g.fillRect(97 * s, 74 * s, 6 * s, 6 * s);
  for (const [dx, dy] of [[0, -8], [-7, 1], [7, 1]]) circle(g, (138 + dx) * s, (78 + dy) * s, 7.5 * s, '#2a7f78');
  g.fillStyle = '#23262e'; g.fillRect(166 * s, 68 * s, 22 * s, 15 * s); g.fillStyle = '#d8ecf4'; g.fillRect(167.5 * s, 69.5 * s, 19 * s, 12 * s); g.fillStyle = '#4a9ad0'; g.fillRect(172 * s, 85 * s, 14 * s, 3 * s);
  [['#3f78c0', 212], ['#d8553c', 226], ['#e0a82e', 250], ['#5bb070', 280], ['#c25a90', 310], ['#3f78c0', 340], ['#e08a3a', 370]].forEach(([c, x], i) => { if (i < 2) { g.fillStyle = c; g.fillRect(x * s, 70 * s, 9 * s, 18 * s); } else { circle(g, x * s, 74 * s, 4 * s, '#f0c8a0'); g.fillStyle = c; g.fillRect((x - 3) * s, 78 * s, 6 * s, 14 * s); } });
}
// 川堂的彩繪：依照片的配色與題材重新畫（星球、雲浪、燈塔般的屋頂、花），不是原圖
// 連廊北端廁所旁的機器人門板
function paintRobot(g, w, h) {
  const s = w / 100, H = h / s; g.fillStyle = '#f4f4ef'; g.fillRect(0, 0, w, h);
  const tri = (c, ...p) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y]) => g.lineTo(x * s, y * s)); g.fill(); }, C = ['#e0605a', '#3f9ad0', '#5fb8a0', '#f0b03c', '#2f5a8c'];
  for (let i = 0; i < 9; i++) { const y = i * H / 11; tri(C[i % 5], [0, y], [30 - i, y + 10], [0, y + 24]); tri(C[(i + 2) % 5], [100, y + 4], [66 + i * 2, y + 14], [100, y + 28]); }
  const R = (c, x, y, a, b, r) => { g.fillStyle = c; g.beginPath(); g.roundRect(x * s, y * s, a * s, b * s, r * s); g.fill(); g.strokeStyle = '#3a4a5c'; g.lineWidth = 1.2 * s; g.stroke(); }, y = H * 0.48;
  R('#e0605a', 47, y - 10, 5, 10, 2); R('#eef2f5', 28, y, 44, 32, 13); R('#2f4a68', 34, y + 8, 32, 16, 7); R('#eef2f5', 33, y + 36, 34, 32, 8); R('#e0605a', 42, y + 44, 16, 12, 4);
  for (const x of [22, 67]) R('#3f9ad0', x, y + 38, 11, 24, 5); for (const x of [34, 54]) { R('#eef2f5', x, y + 68, 12, 18, 4); R('#e0605a', x - 2, y + 84, 16, 9, 4); }
  g.fillStyle = '#8fe0ff'; for (const x of [43, 57]) { g.beginPath(); g.arc(x * s, (y + 16) * s, 3 * s, 0, 7); g.fill(); }
}
// 資科布幕與積木教室的「機冠王巢」：依照片的版面與配色重新畫
function paintLab(g, w, h, kind) {
  const s = h / 100, W = w / s, sea = kind === 'steam', font = '"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
  const bg = g.createLinearGradient(0, 0, 0, h); (sea ? [[0, '#1f5fa8'], [0.45, '#3f9ad0'], [0.7, '#5fb4d8'], [0.72, '#e2a64a'], [1, '#d08a34']] : [[0, '#3a93c8'], [0.5, '#2a78b4'], [1, '#1b4f8c']]).forEach(([p, c]) => bg.addColorStop(p, c));
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  const text = (t, x, y, size, color, stroke) => { g.font = `900 ${size * s}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; if (stroke) { g.strokeStyle = stroke; g.lineWidth = size * s * 0.18; g.lineJoin = 'round'; g.strokeText(t, x * s, y * s); } g.fillStyle = color; g.fillText(t, x * s, y * s); };
  const disc = (x, y, r, c) => { g.beginPath(); g.arc(x * s, y * s, r * s, 0, 7); g.fillStyle = c; g.fill(); };
  if (kind === 'pegs') { // 黑色洞洞板上的滾珠軌道、摩天輪、齒輪
    g.fillStyle = '#14181b'; g.fillRect(0, 0, w, h); for (let x = 2; x < W; x += 3) for (let y = 2; y < 100; y += 3) disc(x, y, 0.5, '#2a3136');
    const line = (c, k, ...p) => { g.strokeStyle = c; g.lineWidth = k * s; g.lineCap = 'round'; g.beginPath(); p.forEach(([x, y]) => g.lineTo(x * s, y * s)); g.stroke(); }, wheel = (x, y, r, c) => { g.strokeStyle = c; g.lineWidth = 2.4 * s; g.beginPath(); g.arc(x * s, y * s, r * s, 0, 7); g.stroke(); for (let i = 0; i < 4; i++) line(c, 1, [x - r * Math.cos(i * 0.785), y - r * Math.sin(i * 0.785)], [x + r * Math.cos(i * 0.785), y + r * Math.sin(i * 0.785)]); };
    [...'生日快樂'].forEach((t, i) => text(t, 16, 16 + i * 23, 17, ['#f29aa8', '#3fa06a', '#f0b030', '#3f56a8'][i])); text('和', W - 28, 18, 17, '#ea5a40'); text('仁', W - 28, 42, 17, '#ea5a40'); text('Hres', W - 24, 82, 14, '#f0c040'); line('#eef0ee', 2, [W - 44, 72], [W - 24, 60], [W - 4, 72]);
    line('#8fd04a', 5, [58, 46], [58, 92]); wheel(58, 42, 19, '#e8ecec'); line('#d9367f', 4, [47, 94], [69, 94]);
    line('#e8ecec', 2.4, [74, 17], [W - 56, 21]); line('#b8dc4a', 3, [140, 54], [W * 0.62, 46]); line('#b8dc4a', 3, [W * 0.5, 67], [W * 0.62, 72]); line('#b8dc4a', 3, [W * 0.49, 86], [W * 0.68, 76]); line('#8fd04a', 3, [W * 0.74, 80], [W - 48, 64]); line('#8fd04a', 3, [70, 97], [94, 88]);
    line('#3f9ad0', 4, [W * 0.49, 58], [W * 0.5, 82]); line('#3fa06a', 4, [W * 0.63, 46], [W * 0.61, 64]); wheel(W * 0.7, 78, 11, '#d9367f'); line('#8fd04a', 4, [W * 0.7, 78], [W * 0.7, 96]);
    for (const [x, y] of [[136, 40], [134, 62], [128, 76], [118, 90]]) { for (let i = 0; i < 8; i++) disc(x + Math.cos(i * 0.785) * 5, y + Math.sin(i * 0.785) * 5, 1.4, '#f0962e'); disc(x, y, 4.8, '#f0962e'); disc(x, y, 1.8, '#3f6fb0'); }
    line('#d8433c', 3, [100, 44], [122, 44]); line('#d8433c', 2, [102, 44], [102, 54]); line('#d8433c', 2, [120, 44], [120, 60]); ['#f6e04a', '#f29a3c', '#ea5a40', '#f29aa8'].forEach((c, i) => line(c, 5, [W - 70 - i * 3, 48 + i * 5], [W - 62 + i * 3, 48 + i * 5]));
    for (const [x, c] of [[112, '#3f9ad0'], [122, '#f0c040'], [132, '#ea5a40'], [W - 92, '#f4f4f0'], [W - 82, '#f4f4f0']]) { line('#7ac050', 3, [x - 5, 12], [x + 5, 12]); disc(x, 9, 3, c); }
    return;
  }
  const gear = (x, y, r, c) => { for (let i = 0; i < 8; i++) disc(x + Math.cos(i * 0.785) * r, y + Math.sin(i * 0.785) * r, r * 0.24, c); disc(x, y, r * 0.95, c); disc(x, y, r * 0.4, '#2a6ea8'); };
  if (sea) {
    for (let i = 0; i < 14; i++) { g.strokeStyle = '#d8f0fa88'; g.lineWidth = 0.6 * s; g.beginPath(); g.arc((i * 37 % W) * s, (8 + i * 13 % 34) * s, (1.5 + i % 4) * s, 0, 7); g.stroke(); }
    g.fillStyle = '#17336e'; g.fillRect((W - 46) * s, 3 * s, 43 * s, 9 * s); text('LEARNING LAB', W - 24.5, 7.8, 5, '#ffffff');
    [['機', '#5b6fc0'], ['冠', '#2f8f5b'], ['王', '#ee7a4a'], ['巢', '#d9367f']].forEach(([t, c], i) => text(t, W / 2 - 30 + i * 24, 15, 18, c, '#ffffff'));
    { // 校徽：墨綠色 H、紅太陽、水波
      const x = W / 2 - 58; for (const [c, k] of [['#ffffff', 1.4], ['#23463a', 0]]) { g.fillStyle = c; for (const dx of [-9, 4]) g.fillRect((x + dx - k) * s, (6 - k) * s, (5 + k * 2) * s, (18 + k * 2) * s); g.strokeStyle = c; g.lineWidth = (3 + k * 2) * s; g.beginPath(); g.moveTo((x - 13) * s, 19 * s); g.quadraticCurveTo((x - 4) * s, 12 * s, x * s, 17 * s); g.quadraticCurveTo((x + 5) * s, 21 * s, (x + 14) * s, 17 * s); g.stroke(); }
      disc(x, 8.5, 3.2, '#ee5a4a');
    }
    text('智高樹', W - 30, 27, 6, '#ffffff', '#1f5fa8'); g.strokeStyle = '#d8dde0'; g.lineWidth = 3 * s; g.beginPath(); g.moveTo((W - 38) * s, 72 * s); g.lineTo((W - 38) * s, 36 * s); g.stroke();
    [['#d8433c', -12, 48], ['#3fa85a', -8, 58], ['#f0c030', 8, 44], ['#7a5ab0', 10, 56], ['#e8e8ea', 0, 36]].forEach(([c, dx, y]) => gear(W - 38 + dx, y, 5, c));
    [...'STEAM'].forEach((t, i) => text(t, W / 2 - 24 + i * 12, 82, 12, ['#e0559a', '#f08a2a', '#7a5ab0', '#3f9ad0', '#d8433c'][i], '#ffffff'));
    ['A 4公分積木系統', 'B 2公分積木系統', 'C 1公分積木系統'].forEach((t, i) => text(t, W - 26, 79 + i * 7, 4.2, '#4a2a12')); ['基礎課程', '創意機構', '綠色能源', '競賽培訓'].forEach((t, i) => { g.fillStyle = i % 2 ? '#2f8a5a' : '#e0a030'; g.fillRect(8 * s, (30 + i * 9) * s, 24 * s, 6 * s); text(t, 20, 33.3 + i * 9, 4, '#ffffff'); });
    for (const [x, y, c] of [[W - 62, 18, '#f0a030'], [44, 24, '#f6d84a'], [36, 14, '#f0803a']]) { g.fillStyle = c; g.beginPath(); g.ellipse(x * s, y * s, 6 * s, 3.4 * s, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo((x + 5) * s, y * s); g.lineTo((x + 10) * s, (y - 4) * s); g.lineTo((x + 10) * s, (y + 4) * s); g.fill(); disc(x - 3, y - 1, 0.8, '#17202c'); }
    return;
  }
  for (let i = 0; i < 40; i++) disc(i * 61 % W, i * 37 % 100, 0.5 + i % 3 * 0.3, '#ffffff66');
  if (kind === 'think') {
    text('運算思維 科學創意 科技創新', W / 2, 17, 9.4, '#ffffff'); ['Information', 'Technology', 'Coding', 'Maker'].forEach((t, i) => text(t, W * (0.17 + i * 0.22), 29, 5, i % 2 ? '#d8f0ff' : '#ffffff'));
    for (const [x, y, r, c] of [[16, 50, 6, '#e0b84a'], [W * 0.38, 62, 9, '#5fb0dc'], [W - 20, 48, 7, '#e0b84a'], [W * 0.7, 76, 6, '#8fd0ea']]) gear(x, y, r, c);
    g.fillStyle = '#26303c'; g.fillRect(14 * s, 74 * s, 24 * s, 8 * s); disc(18, 84, 4, '#e0843a'); disc(34, 84, 4, '#e0843a');
  } else {
    ['Information 資', 'Technology 科', 'Coding 程', 'Maker 創'].forEach((t, i) => text(t, W * 0.36, 12 + i * 8, 5.4, '#d8f0ff')); text('資科創想園地', W * 0.55, 50, 12, '#ffffff');
    g.strokeStyle = '#8fd0ea'; g.lineWidth = 0.7 * s;
    for (let i = 0; i < 9; i++) { const x = 12 + (i % 5) * 22 + (i > 4 ? 11 : 0), y = i > 4 ? 84 : 67; g.beginPath(); for (let k = 0; k <= 6; k++) g.lineTo((x + 10 * Math.sin(k * 1.047)) * s, (y + 10 * Math.cos(k * 1.047)) * s); g.stroke(); if (i % 2) gear(x, y, 4, '#e8f4fa'); else { g.fillStyle = ['#e0843a', '#5bb070', '#e0c04a'][i % 3]; g.fillRect((x - 4) * s, (y - 3) * s, 8 * s, 6 * s); } }
    disc(W * 0.8, 20, 6, '#e8edf2'); g.fillStyle = '#e8edf2'; g.fillRect(W * 0.76 * s, 26 * s, 9 * s, 9 * s); disc(W * 0.78, 19, 1.4, '#26303c'); disc(W * 0.82, 19, 1.4, '#26303c');
  }
}
const PICTURES = (() => { // 大辦公室牆上的畫（照著樣子重畫的示意）與行事曆白板
  const fill = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const dot = (g, c, x, y, rx, ry = rx, q = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, q, 0, 7); g.fill(); };
  const hills = (g, w, h, c, base, amp, k) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let i = 0; i <= 40; i++) g.lineTo(w * i / 40, h * (base - amp * Math.abs(Math.sin(i * 0.21 * k + k)) - amp * 0.3 * Math.sin(i * 0.9))); g.lineTo(w, h); g.fill(); };
  return {
    stageBanner(g, w, h) { // 司令台橫幅：夜空、月亮、星星、太空人
      fill(g, '#23222f', 0, 0, w, h); for (let i = 0; i < 40; i++) dot(g, '#e9e6f2', w * (i * 37 % 100) / 100, h * (i * 61 % 100) / 100, 1 + i % 2); dot(g, '#aebbdc', w * 0.02, h * 0.62, w * 0.062, w * 0.062); dot(g, '#8b98c2', w * 0.03, h * 0.7, w * 0.02); dot(g, '#dfe6f4', w * 0.045, h * 0.45, w * 0.01);
      const star = (x, y, r) => { g.fillStyle = '#f0a95a'; g.beginPath(); for (let i = 0; i < 10; i++) { const q = i * Math.PI / 5 - 1.4, k = i % 2 ? r * 0.5 : r; g.lineTo(x + k * Math.cos(q), y + k * Math.sin(q)); } g.fill(); }; star(w * 0.115, h * 0.28, h * 0.17); star(w * 0.78, h * 0.42, h * 0.16); star(w * 0.86, h * 0.8, h * 0.08);
      const X = w * 0.94, Y = h * 0.5; dot(g, '#f0b56a', X, Y - h * 0.18, h * 0.17); dot(g, '#3a3350', X - h * 0.03, Y - h * 0.18, h * 0.1); dot(g, '#f0b56a', X, Y + h * 0.12, h * 0.17, h * 0.2); for (const [a, b, q] of [[-0.24, 0.06, 0.5], [0.24, 0.02, -0.6], [-0.2, 0.36, -0.6], [0.16, 0.38, 0.3]]) dot(g, '#e09a4a', X + h * a, Y + h * b, h * 0.15, h * 0.06, q); dot(g, '#e8efe6', w * 0.2, h * 0.98, h * 0.16); dot(g, '#4c93a8', w * 0.2, h * 0.98, h * 0.1);
      g.fillStyle = '#f4ead6'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = `700 ${h * 0.37}px Verdana, "DejaVu Sans", sans-serif`; g.fillText('He-ren Elementary School', w * 0.155, h * 0.3, w * 0.56); g.font = `700 ${h * 0.33}px Verdana, "DejaVu Sans", sans-serif`; g.fillText('Hemei Township Changhua', w * 0.3, h * 0.74, w * 0.5);
    },
    galaxy(g, w, h) { // 圖書館天花板：紫藍星空與漩渦
      const k = g.createLinearGradient(0, 0, w, 0); k.addColorStop(0, '#6f5aa8'); k.addColorStop(0.5, '#3a3f92'); k.addColorStop(1, '#5a4f9e'); g.fillStyle = k; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 9; i++) { const x = w * (0.06 + i * 0.115), y = h * (0.25 + (i * 7 % 5) * 0.13), r = h * (0.16 + (i % 3) * 0.07); dot(g, ['#d9b48a', '#8f86c8', '#c98fb4'][i % 3], x, y, r); dot(g, ['#4a4a98', '#5a539e', '#443f8a'][i % 3], x + r * 0.25, y + r * 0.1, r * 0.72); dot(g, ['#e5cda0', '#a79fd8', '#d8a8c4'][i % 3], x + r * 0.2, y, r * 0.35); }
      for (let i = 0; i < 160; i++) dot(g, '#f4f0ff', w * (i * 61.8 % 100) / 100, h * (i * 37.7 % 100) / 100, 0.8 + i % 3 * 0.5);
    },
    galaxy2(g, w, h) { // 書牆上方的弧面：粉紫色波浪雲
      fill(g, '#4d4da6', 0, 0, w, h); ['#d9a3b4', '#8a72ba', '#efc6b4', '#5a4a9a', '#c58ab4'].forEach((c, n) => { g.strokeStyle = c; g.lineWidth = h * (0.24 - n * 0.03); g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 120; i++) { const t = i / 120; g.lineTo(w * t, h * (0.25 + n * 0.14 + 0.26 * Math.sin(t * 19 + n * 0.7) * Math.sin(t * 3 + n))); } g.stroke(); });
      for (let i = 0; i < 70; i++) dot(g, '#fff6ea', w * (i * 61.8 % 100) / 100, h * (i * 43 % 100) / 100, 1 + i % 2);
    },
    planet(g, w, h) { // 書牆中段：有光環的行星
      fill(g, '#3c469c', 0, 0, w, h); dot(g, '#5a5fb4', w * 0.1, h * 0.95, w * 0.35, h * 0.4); dot(g, '#e4e2f2', w * 0.46, h * 0.5, h * 0.4); dot(g, '#4aa7b8', w * 0.46, h * 0.5, h * 0.35); dot(g, '#a8c86a', w * 0.42, h * 0.4, h * 0.15, h * 0.09, 0.5); dot(g, '#e8c46a', w * 0.52, h * 0.62, h * 0.13, h * 0.08, -0.4); dot(g, '#f0dfb0', w * 0.86, h * 0.24, h * 0.1); dot(g, '#c9b27c', w * 0.88, h * 0.26, h * 0.05);
      g.strokeStyle = '#d8cfee'; g.lineWidth = h * 0.03; g.beginPath(); g.ellipse(w * 0.46, h * 0.5, h * 0.6, h * 0.14, -0.3, 0, 7); g.stroke(); for (let i = 0; i < 60; i++) dot(g, '#ffffff', w * (i * 61.8 % 100) / 100, h * (i * 29 % 100) / 100, 1.2 + i % 2);
    },
    bopomofo(g, w, h) { // 白板上直行的注音符號，由右往左
      fill(g, '#fbfcfb', 0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${h * 0.085}px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif`;
      [['#3aa35a', 'ㄅㄆㄇㄈㄉㄊㄋㄌ'], ['#3aa35a', 'ㄍㄎㄏㄐㄑㄒ'], ['#3aa35a', 'ㄓㄔㄕㄖㄗㄘㄙ'], ['#d8a72a', 'ㄧㄨㄩ'], ['#c8344a', 'ㄚㄛㄜㄝㄞㄟㄠㄡ'], ['#c8344a', 'ㄢㄣㄤㄥㄦ']].forEach(([c, s], i) => { g.fillStyle = c; [...s].forEach((q, k) => g.fillText(q, w * (0.95 - i * 0.045), h * (0.1 + k * 0.105 + (i % 3 ? 0.04 : 0)))); });
      fill(g, '#f1f1ec', w * 0.6, h * 0.05, w * 0.08, h * 0.22); fill(g, '#b9433f', w * 0.6, h * 0.05, w * 0.08, h * 0.03); fill(g, '#eef3f8', w * 0.32, h * 0.42, w * 0.1, h * 0.2);
    },
    sunflower(g, w, h) {
      fill(g, '#2f66b5', 0, 0, w, h); hills(g, w, h, '#28406f', 0.3, 0.14, 1); hills(g, w, h, '#dfe7ef', 0.36, 0.04, 2); hills(g, w, h, '#2e5796', 0.4, 0.06, 1.6); fill(g, '#2f6b33', 0, h * 0.42, w, h);
      for (let i = 0; i < 40; i++) dot(g, i % 2 ? '#3d8440' : '#4f9a45', w * i / 39, h * 0.44, w * 0.012, h * (0.06 + (i % 5) * 0.012)); fill(g, '#255a2b', 0, h * 0.72, w, h);
      for (let r = 0; r < 6; r++) for (let i = 0; i < 9; i++) { const s = w * (0.017 + r * 0.004), x = w * ((i + (r % 2) / 2 + 0.2) / 9), y = h * (0.52 + r * 0.082); dot(g, '#f1c92d', x, y, s); dot(g, '#6b451c', x, y, s * 0.45); }
    },
    grove(g, w, h) {
      fill(g, '#4f9a3f', 0, 0, w, h); fill(g, '#2f6d35', 0, 0, w, h * 0.35); for (let i = 0; i < 26; i++) fill(g, '#5b4a35', w * (0.45 + i * 0.022), h * 0.05, w * 0.006, h * 0.42);
      for (let i = 0; i < 40; i++) dot(g, i % 3 ? '#3f8a3b' : '#86b84a', w * (0.42 + (i * 37 % 58) / 100), h * (0.05 + (i * 13 % 28) / 100), w * 0.04, h * 0.05); for (let i = 0; i < 30; i++) dot(g, i % 2 ? '#d86f93' : '#e79ab2', w * (0.08 + (i * 17 % 26) / 100), h * (0.12 + (i * 11 % 28) / 100), w * 0.035, h * 0.06);
      fill(g, '#6a4b38', w * 0.2, h * 0.4, w * 0.015, h * 0.2); fill(g, '#7cc05a', 0, h * 0.58, w, h * 0.12); for (let i = 0; i < 13; i++) { const x = w * (0.1 + (i * 29 % 80) / 100), y = h * (0.66 + (i * 7 % 26) / 100); dot(g, '#f6f7f3', x, y, w * 0.018, h * 0.018, -0.3); dot(g, '#f6f7f3', x + w * 0.017, y - h * 0.03, w * 0.004, h * 0.026); }
    },
    lotus(g, w, h) {
      fill(g, '#2f5038', 0, 0, w, h); for (const [x, y, r, c] of [[0.2, 0.25, 0.24, '#4d7a50'], [0.62, 0.2, 0.3, '#5f8b5c'], [0.86, 0.7, 0.22, '#46704a'], [0.25, 0.85, 0.26, '#3f6845'], [0.7, 0.55, 0.16, '#7ba06c']]) { dot(g, c, w * x, h * y, w * r, h * r * 0.9, 0.3); g.strokeStyle = '#8fb083'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(w * x, h * y); g.lineTo(w * (x + r * 0.9 * Math.cos(i * 0.7)), h * (y + r * 0.8 * Math.sin(i * 0.7))); g.stroke(); } }
      for (const [x, y, c] of [[0.4, 0.5, '#d95775'], [0.47, 0.8, '#f1ece2']]) for (let i = 0; i < 7; i++) dot(g, c, w * (x + 0.05 * Math.cos(-0.3 - i * 0.42)), h * (y + 0.07 * Math.sin(-0.3 - i * 0.42)), w * 0.06, h * 0.032, -0.3 - i * 0.42);
    },
    lake(g, w, h) {
      fill(g, '#8fc7dc', 0, 0, w, h); fill(g, '#3a8f74', 0, h * 0.55, w, h * 0.45); for (let i = 0; i < 60; i++) { const s = i % 2, x = w * (s ? 0.62 + (i * 13 % 40) / 100 : (i * 11 % 34) / 100), y = h * (0.02 + (i * 17 % 52) / 100); dot(g, s ? (i % 4 === 1 ? '#a8332f' : '#c5533c') : (i % 4 ? '#2f7a3b' : '#6aa84a'), x, y, w * 0.06, h * 0.06); }
      for (const x of [0.12, 0.26, 0.72, 0.88]) fill(g, '#5a4431', w * x, h * 0.35, w * 0.025, h * 0.25); fill(g, '#f4f1e6', w * 0.44, h * 0.38, w * 0.1, h * 0.17); g.fillStyle = '#c0533f'; g.beginPath(); g.moveTo(w * 0.42, h * 0.38); g.lineTo(w * 0.49, h * 0.24); g.lineTo(w * 0.56, h * 0.38); g.fill();
      for (let i = 0; i < 24; i++) dot(g, i % 3 ? '#5fb08d' : '#d8e9d2', w * (i * 23 % 100) / 100, h * (0.62 + (i * 7 % 34) / 100), w * 0.06, h * 0.007);
    },
    dancers(g, w, h) {
      fill(g, '#54432c', 0, 0, w, h); const line = (c, t, ...p) => { g.strokeStyle = c; g.lineWidth = w * t; g.lineCap = g.lineJoin = 'round'; g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](w * x, h * y)); g.stroke(); };
      for (const [o, d] of [[0.36, 0.03], [0.58, 0.07]]) { line('#d6b48a', 0.045, [o - 0.03, 0.34 + d], [o - 0.12, 0.2 + d], [o - 0.02, 0.09 + d]); line('#d6b48a', 0.045, [o + 0.03, 0.34 + d], [o + 0.14, 0.24 + d], [o + 0.2, 0.12 + d]); line('#d6b48a', 0.055, [o - 0.02, 0.62 + d], [o - 0.1, 0.75 + d], [o - 0.03, 0.88 + d]); line('#d6b48a', 0.055, [o + 0.03, 0.62 + d], [o + 0.08, 0.77 + d], [o + 0.05, 0.9 + d]); g.fillStyle = '#e9dfc8'; g.beginPath(); g.moveTo(w * (o - 0.05), h * (0.32 + d)); g.lineTo(w * (o + 0.06), h * (0.32 + d)); g.lineTo(w * (o + 0.12), h * (0.66 + d)); g.lineTo(w * (o - 0.1), h * (0.66 + d)); g.fill(); dot(g, '#d6b48a', w * o, h * (0.25 + d), w * 0.05, h * 0.045); dot(g, '#3a2a1c', w * (o + 0.01), h * (0.225 + d), w * 0.052, h * 0.03); }
    },
    bouquet(g, w, h) { fill(g, '#b89a66', 0, 0, w, h); for (let i = 0; i < 40; i++) dot(g, ['#7d5a2d', '#d8b65a', '#8e3f35', '#5f6f3a'][i % 4], w * (0.25 + (i * 17 % 50) / 100), h * (0.2 + (i * 11 % 45) / 100), w * 0.06); fill(g, '#5a3f28', w * 0.4, h * 0.65, w * 0.2, h * 0.2); },
    calendar(g, w, h) {
      fill(g, '#eef1f0', 0, 0, w, h); const L = w * 0.17, R = w * 0.93, n = 31; g.strokeStyle = '#7d878c'; g.lineWidth = 1.5; g.fillStyle = '#28357a'; g.textAlign = 'center'; g.textBaseline = 'middle';
      const line = (a, b, c, d) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }; for (const y of [0.09, 0.17, 0.72, 0.86]) line(0, h * y, R, h * y); for (let i = 0; i <= n; i++) line(L + (R - L) * i / n, 0, L + (R - L) * i / n, h); for (let i = 1; i < 8; i++) line(L * i / 8, h * 0.09, L * i / 8, h);
      g.font = `700 ${h * 0.045}px sans-serif`; for (let i = 0; i < n; i++) g.fillText(n - i, L + (R - L) * (i + 0.5) / n, h * 0.045); g.fillText('差假一覽表', L / 2, h * 0.045);
      g.font = `700 ${h * 0.075}px sans-serif`; [...'和仁國小月份行事曆'].forEach((c, i) => g.fillText(c, w * 0.965, h * (0.1 + i * 0.1)));
      fill(g, '#5fa79d', w * 0.2, h * 0.2, w * 0.12, h * 0.6); fill(g, '#f2e9cf', w * 0.215, h * 0.25, w * 0.09, h * 0.18); fill(g, '#6b66ad', w * 0.56, h * 0.25, w * 0.09, h * 0.5); fill(g, '#f0c04a', w * 0.575, h * 0.3, w * 0.06, h * 0.12); fill(g, '#3f7f66', w * 0.86, h * 0.5, w * 0.045, h * 0.24);
    },
  };
})();
function paintMural(g, w, h, kind) {
  if (kind === 'stage') return paintStage(g, w, h);
  if (kind === 'itcm') return paintItcm(g, w, h);
  if (kind === 'robot') return paintRobot(g, w, h);
  if (PICTURES[kind]) return PICTURES[kind](g, w, h);
  if (kind === 'think' || kind === 'maker' || kind === 'steam' || kind === 'pegs') return paintLab(g, w, h, kind);
  let seed = kind === 'sky' ? 7 : kind * 31;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const sky = kind === 'sky', base = sky ? ['#b9b8c4', '#a9a8b6'] : [['#6f86c9', '#c79ad6'], ['#3f5f55', '#d79aa8'], ['#4f9ac0', '#e6c06a'], ['#7a4a35', '#e39a4a']][kind - 1];
  const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, base[0]); bg.addColorStop(1, base[1]);
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  const line = sky ? null : '#d9b45a';
  const disc = (x, y, r, fill) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = fill; g.fill(); if (line) { g.strokeStyle = line; g.lineWidth = h / 130; g.stroke(); } };
  const swirl = (x, y, r, fill) => { // 捲雲
    for (const [dx, dy, k] of [[-1.1, 0.35, 0.7], [1.1, 0.4, 0.75], [0, 0, 1]]) disc(x + dx * r, y + dy * r, r * k, fill);
    g.beginPath(); for (let a = 0; a < 11; a += 0.25) g.lineTo(x + Math.cos(a) * r * 0.075 * a, y + Math.sin(a) * r * 0.075 * a);
    g.strokeStyle = sky ? '#d8d7de' : '#ffffffcc'; g.lineWidth = r * 0.1; g.stroke();
  };
  const clouds = sky ? ['#c9c8d2', '#8e8da2', '#b7bfca', '#d3d1d8'] : ['#f3e6c4', '#8fc4e6', '#5d74c4', '#e6a5c4', '#7fc2b4'];
  for (let i = 0; i < (sky ? 26 : 16); i++) swirl(rnd() * w, sky ? rnd() * h : h * (0.05 + rnd() * 0.5), h * (0.05 + rnd() * 0.08), clouds[i % clouds.length]);
  if (sky) return;
  const px = w * 0.72, py = h * 0.36, pr = h * 0.24;
  if (kind % 2) { // 有環的星球
    disc(px, py, pr, '#5a69b4');
    g.save(); g.translate(px, py); g.rotate(-0.45); g.beginPath(); g.ellipse(0, 0, pr * 1.6, pr * 0.3, 0, 0, 7); g.strokeStyle = '#e9cf86'; g.lineWidth = pr * 0.14; g.stroke(); g.restore();
  } else { // 光芒四射的太陽
    for (let a = 0; a < 6.28; a += 0.35) { g.beginPath(); g.moveTo(px, py); g.arc(px, py, pr * 1.5, a, a + 0.17); g.fillStyle = '#f2d27a'; g.fill(); }
    disc(px, py, pr * 0.7, '#e88a4a');
  }
  const tx = w * 0.24, ty = h * 0.62, u = h * 0.16; // 傳統屋頂的小樓
  g.fillStyle = '#8f3d6e'; g.fillRect(tx - u, ty, u * 2, u * 1.3);
  g.beginPath(); g.moveTo(tx - u * 1.7, ty + u * 0.1); g.quadraticCurveTo(tx - u * 0.5, ty - u * 0.1, tx, ty - u); g.quadraticCurveTo(tx + u * 0.5, ty - u * 0.1, tx + u * 1.7, ty + u * 0.1); g.closePath(); g.fillStyle = '#4b4a58'; g.fill(); g.strokeStyle = line; g.lineWidth = h / 100; g.stroke();
  disc(tx, ty - u * 1.05, u * 0.16, '#4b4a58');
  for (const dx of [-0.6, 0.1]) { g.fillStyle = '#f4d9a0'; g.fillRect(tx + dx * u, ty + u * 0.45, u * 0.5, u * 0.45); }
  for (let i = 0; i < 9; i++) { // 花
    const x = w * (0.38 + rnd() * 0.6), y = h * (0.62 + rnd() * 0.18), r = h * 0.03;
    for (let k = 0; k < 5; k++) disc(x + Math.cos(k * 1.257) * r, y + Math.sin(k * 1.257) * r, r * 0.75, i % 2 ? '#e0558f' : '#f09a4a');
    disc(x, y, r * 0.5, '#f6e08a');
  }
  for (let k = 0; k < 3; k++) { // 海浪
    g.beginPath(); g.moveTo(0, h);
    for (let x = 0; x <= w; x += 6) g.lineTo(x, h * (0.84 + k * 0.06) - Math.abs(Math.sin(x / h * 3.2 + k)) * h * 0.06);
    g.lineTo(w, h); g.fillStyle = ['#5fa8d8', '#3b78b8', '#bfe2f0'][k]; g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = h / 110; g.stroke();
  }
}

const painted = new Map(), labels = []; // 小牌子離遠了、或人在牌子背面時就不畫
for (const s of world.signs) {
  if (s.image) {
    const map = new THREE.TextureLoader().load(s.image);
    map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h), look3d.lit(new THREE.MeshLambertMaterial({ map })));
    mesh.position.set(s.x, s.y, s.z); mesh.rotation.y = s.ry; scene.add(mesh);
    continue;
  }
  const same = s.text && !s.mural && !s.emblem && !s.access ? [s.text, s.w, s.h, s.bg, s.fg, s.fine, s.vertical].join('|') : null; let mat = same && painted.get(same);
  if (!mat) {
    const c = document.createElement('canvas');
    const tall = s.h > s.w;
    const long = s.w < 3 && !tall ? (s.fine ? 768 : 256) : 1024; // 門牌用小貼圖，省記憶體
    c.width = tall ? Math.round(1024 * s.w / s.h) : long; c.height = tall ? 1024 : Math.round(long * s.h / s.w);
    const g = c.getContext('2d');
    if (s.bg) { g.fillStyle = s.bg; g.fillRect(0, 0, c.width, c.height); }
    if (s.mural) paintMural(g, c.width, c.height, s.mural);
    else if (s.access) { // 無障礙標誌
      const u = c.width / 100, dot = (x, y, r) => { g.beginPath(); g.arc(x * u, y * u, r * u, 0, 7); g.fill(); }; g.fillStyle = g.strokeStyle = '#ffffff'; g.lineWidth = 7 * u; g.lineCap = g.lineJoin = 'round'; dot(44, 17, 7);
      g.beginPath(); [[45, 30], [47, 54], [66, 54], [74, 76], [82, 73]].forEach(([x, y]) => g.lineTo(x * u, y * u)); g.stroke(); g.beginPath(); g.moveTo(46 * u, 40 * u); g.lineTo(63 * u, 40 * u); g.stroke(); g.beginPath(); g.arc(46 * u, 64 * u, 21 * u, 0.35, 4.2); g.stroke();
    } else if (s.emblem) { // 校徽示意：綠色 H、紅太陽、水波
      const u = c.width / 100;
      g.fillStyle = '#2b6652'; g.fillRect(8 * u, 4 * u, 14 * u, 62 * u); g.fillRect(78 * u, 4 * u, 14 * u, 62 * u);
      if (s.emblem === 'tree') { g.fillStyle = '#aebcb6'; for (const [x, y, r] of [[50, 12, 9], [40, 20, 8], [60, 20, 8], [50, 25, 9], [34, 29, 5], [66, 29, 5]]) { g.beginPath(); g.arc(x * u, y * u, r * u, 0, 7); g.fill(); } g.fillRect(48 * u, 28 * u, 4 * u, 14 * u); } else { g.fillStyle = '#d2402f'; g.beginPath(); g.arc(50 * u, 20 * u, 10 * u, 0, 7); g.fill(); }
      g.strokeStyle = '#2b6652'; g.lineWidth = 8 * u; g.beginPath(); g.moveTo(8 * u, 50 * u); g.bezierCurveTo(35 * u, 28 * u, 62 * u, 62 * u, 92 * u, 42 * u); g.stroke();
    } else {
      const lines = s.vertical ? [...s.text] : s.text.split('\n');
      g.fillStyle = s.fg; g.textAlign = 'center'; g.textBaseline = 'middle';
      let size = c.height / lines.length * 0.76;
      const font = () => { g.font = `700 ${size}px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif`; };
      font(); size *= Math.min(1, c.width * 0.92 / Math.max(...lines.map(l => g.measureText(l).width))); font();
      lines.forEach((l, i) => g.fillText(l, c.width / 2, c.height * (i + 0.53) / lines.length));
    }
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
    mat = look3d.lit(new THREE.MeshLambertMaterial({ map, transparent: !s.bg && !s.mural })); if (same) painted.set(same, mat);
  }
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h), mat);
  mesh.position.set(s.x, s.y, s.z); mesh.rotation.set(s.rx ?? 0, s.ry, 0);
  scene.add(mesh); if (!s.rx) labels.push({ mesh, reach: s.reach ?? (s.w * s.h < 0.4 ? 28 : s.w * s.h < 1.5 ? 60 : 1e4), nx: Math.sin(s.ry), nz: Math.cos(s.ry) });
}

// ---- 玩家與操作 ----
const player = createPlayer(0, 0);
let yaw = 0, pitch = 0, bird = false, playing = false;
const keys = new Set(), stick = { x: 0, y: 0 };
let jump = false, eyeY = 0;

function goTo(place) {
  const [x, z, dir, y = 1] = place.spawn;
  Object.assign(player, createPlayer(x, z, y));
  eyeY = y;
  yaw = dir; pitch = 0;
  setBird(false); culler.reset();
}
function setBird(on) {
  bird = on;
  document.body.classList.toggle('over', on || !playing);
  $('bird').textContent = on ? '回到地面' : '俯瞰全校';
  if (on) document.exitPointerLock?.();
}
function look(dx, dy) {
  if (bird) return;
  yaw -= dx; pitch = Math.max(-1.5, Math.min(1.5, pitch - dy));
}
function lock() { // 有些環境不允許鎖定滑鼠，那就改用拖曳轉視角
  try { canvas.requestPointerLock?.()?.catch?.(() => {}); } catch { /* 拖曳仍可用 */ }
}
function useTouch() { document.body.classList.add('touch'); }

$('play').onclick = () => {
  playing = true; $('start').hidden = true; setBird(false); canvas.focus();
  if (!document.body.classList.contains('touch')) lock();
};
$('bird').onclick = () => { setBird(!bird); canvas.focus(); };
const openList = on => { if (on) openPlants(false); $('list').hidden = !on; $('go').setAttribute('aria-expanded', on); };
$('go').onclick = () => openList($('list').hidden);
for (const place of PLACES.filter(p => p.spawn)) {
  const b = document.createElement('button');
  b.textContent = place.name;
  b.onclick = () => { if (!playing) $('play').click(); goTo(place); openList(false); canvas.focus(); };
  $('list').append(b);
}

{ // 直接前往某間教室門口
  const select = $('room');
  const named = world.rooms.map((r, i) => ({ ...r, i })).filter(r => r.door && (!r.wc || r.solo));
  for (const floor of [1, 2, 3]) {
    const g = document.createElement('optgroup');
    g.label = `${floor} 樓`;
    for (const r of named.filter(r => Math.round((r.y - 0.9) / 3.6) + 1 === floor)) g.append(new Option(r.name, r.i));
    select.append(g);
  }
  select.onchange = () => {
    const r = world.rooms[select.value];
    select.value = '';
    if (!playing) $('play').click();
    goTo({ spawn: [r.door[0], r.door[1], r.dir, r.y + 0.05] }); openList(false); canvas.focus();
  };
}

// ---- 植物尋寶圖：照地圖編號列出植物，點一下就站到那棵植物前面。電腦上列表留著，可以一種一種看下去 ----
const plantList = $('plants');
function openPlants(on) {
  plantList.hidden = !on; document.body.classList.toggle('listing', on); $('herb').setAttribute('aria-expanded', on);
  if (!on) return;
  openList(false);
  if (document.pointerLockElement) document.exitPointerLock(); // 放開滑鼠才點得到列表
}
$('herb').onclick = () => { openPlants(plantList.hidden); canvas.focus(); };
for (const [k, { name }] of Object.entries(SPECIES)) if (name) {
  const b = document.createElement('button'), n = document.createElement('b');
  n.textContent = k; b.append(n, name);
  b.onclick = () => {
    const view = plantView(world.trees, Number(k), physics);
    goTo({ spawn: [view.x, view.z, view.yaw, 0.05] }); pitch = view.pitch;
    for (const o of plantList.children) o.setAttribute('aria-current', o === b);
    if (document.body.classList.contains('touch')) openPlants(false); // 手機上列表會蓋住搖桿
    canvas.focus();
  };
  plantList.append(b);
}

// ---- 開關門：E 鍵、點一下、或按畫面上的按鈕 ----
let facing = null, refuse = 0;
const act = $('act');
function useDoor() {
  if (!playing || bird || !facing) return;
  if ('lift' in facing) { ride(lift, facing.lift); return; }
  if (!toggle(world.doors, facing, player)) { refuse = performance.now() + 1500; return; }
  for (const d of world.doors) if (d.t !== (d.open ? 1 : 0)) moving.add(d);
}
function lookForDoor(now) {
  const inside = playing && !bird ? cabin(lift, player) : null, moved = lift.phase === 'move';
  facing = playing && !bird && inside === null ? doorAhead(world.doors, player, yaw) : null;
  if ($('lift').hidden !== (inside === null)) $('lift').hidden = inside === null;
  if (inside !== null) {
    const say = moved ? `往 ${storey(lift.goal)}…` : lift.phase === 'closing' || lift.goal !== null ? '電梯門要關了' : `${storey(lift.floor)}到了，要去幾樓？${document.body.classList.contains("touch") ? "" : "（按 0～3，0 是地下一樓）"}`; if ($('liftsay').textContent !== say) $('liftsay').textContent = say;
    floorButtons.forEach((b, i) => { b.disabled = moved; b.setAttribute('aria-current', i === (lift.goal ?? lift.floor)); });
  }
  act.hidden = !facing;
  const text = !facing ? '' : 'lift' in facing ? facing.open ? '電梯到了，請進' : lift.goal === facing.lift || (moved && lift.goal !== null) ? '電梯移動中…' : `叫電梯${document.body.classList.contains('touch') ? '' : '（E）'}` : now < refuse ? '站在門口，關不起來' : `${facing.open ? '關門' : '開門'}${document.body.classList.contains('touch') ? '' : '（E）'}`;
  if (act.textContent !== text) act.textContent = text;
}
const storey = L => L ? `${FLOORS[L]} 樓` : '地下一樓';
const floorButtons = [...$('lift').querySelectorAll('button')];
floorButtons.forEach((b, i) => { b.onclick = () => { ride(lift, i); canvas.focus(); }; });
act.onclick = () => { useDoor(); canvas.focus(); };

addEventListener('keydown', e => {
  if (!playing || e.target.closest?.('button, select')) return;
  keys.add(e.code);
  if (/^(Space|Arrow)/.test(e.code)) e.preventDefault();
  if (e.code === 'KeyB' && !e.repeat) setBird(!bird);
  if (e.code === 'KeyE' && !e.repeat) useDoor();
  if (e.code === 'KeyP' && !e.repeat) openPlants(plantList.hidden);
  const floor = /^(?:Digit|Numpad)([0-3])$/.exec(e.code); if (floor && cabin(lift, player) !== null) ride(lift, +floor[1]);
});
addEventListener('keyup', e => keys.delete(e.code));
addEventListener('blur', () => keys.clear());

document.addEventListener('mousemove', e => {
  if (document.pointerLockElement === canvas) look(e.movementX * 0.0022, e.movementY * 0.0022);
});
const drags = new Map();
canvas.addEventListener('pointerdown', e => {
  if (e.pointerType === 'touch') useTouch();
  if (!playing) return;
  openList(false); if (e.pointerType === 'touch') openPlants(false);
  drags.set(e.pointerId, [e.clientX, e.clientY]);
  if (document.pointerLockElement === canvas) useDoor(); else if (e.pointerType === 'mouse' && !bird) lock();
  try { canvas.setPointerCapture(e.pointerId); } catch { /* 指標已鎖定 */ }
});
canvas.addEventListener('pointermove', e => {
  const last = drags.get(e.pointerId);
  if (!last || document.pointerLockElement === canvas) return;
  look((e.clientX - last[0]) * 0.005, (e.clientY - last[1]) * 0.005);
  drags.set(e.pointerId, [e.clientX, e.clientY]);
});
for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, e => drags.delete(e.pointerId));

const pad = $('stick');
const moveStick = e => {
  const r = pad.getBoundingClientRect();
  const x = (e.clientX - r.left - r.width / 2) / 44, y = (e.clientY - r.top - r.height / 2) / 44, k = Math.max(1, Math.hypot(x, y));
  stick.x = x / k; stick.y = y / k;
  $('knob').style.transform = `translate(${stick.x * 36}px, ${stick.y * 36}px)`;
};
pad.addEventListener('pointerdown', e => { pad.setPointerCapture(e.pointerId); moveStick(e); });
pad.addEventListener('pointermove', e => { if (pad.hasPointerCapture(e.pointerId)) moveStick(e); });
for (const type of ['pointerup', 'pointercancel']) pad.addEventListener(type, () => {
  stick.x = stick.y = 0; $('knob').style.transform = '';
});
$('jump').addEventListener('pointerdown', () => { jump = true; });

if (matchMedia('(pointer: coarse)').matches) {
  useTouch();
  $('how').append('左下搖桿移動，滑動畫面轉視角。');
}

// ---- 小地圖 ----
const mapCanvas = $('map'), mg = mapCanvas.getContext('2d');
const M = 280 / 172, mx = x => (x + 79) * M, mz = z => (z + 37) * M;
const base = document.createElement('canvas');
base.width = mapCanvas.width; base.height = mapCanvas.height;
{
  const g = base.getContext('2d');
  const hex = c => '#' + COLORS[c].toString(16).padStart(6, '0');
  const rect = (c, x0, x1, z0, z1) => { g.fillStyle = hex(c); g.fillRect(mx(x0), mz(z0), (x1 - x0) * M, (z1 - z0) * M); };
  g.fillStyle = '#8fa568'; g.fillRect(0, 0, 280, 284);
  for (const b of world.boxes) if (b.color && !b.solid && b.y0 < 0) rect(b.color, b.x0, b.x1, b.z0, b.z1);
  for (const t of world.tracks) {
    g.strokeStyle = hex('track'); g.lineWidth = (t.outer - t.inner) * M;
    const r = (t.outer + t.inner) / 2 * M;
    g.beginPath();
    g.arc(mx(t.cx + t.half), mz(t.cz), r, -Math.PI / 2, Math.PI / 2);
    g.arc(mx(t.cx - t.half), mz(t.cz), r, Math.PI / 2, Math.PI * 1.5);
    g.closePath(); g.stroke();
  }
  for (const b of world.boxes) if (['slab', 'roof'].includes(b.color)) rect('wall', b.x0, b.x1, b.z0, b.z1);
  rect('blueRoof', 23.5, 61, 19, 40.5); rect('steel', 42.4, 68, 86, 119);
  for (const { points, color } of world.polys) {
    g.fillStyle = hex(color); g.beginPath(); points.forEach(([x, z]) => g.lineTo(mx(x), mz(z))); g.fill();
  }
}
// 走近植物、或在十公尺內看著它時，在地點後面加上植物名稱
function plantNear() {
  if (player.y > 0.5) return '';
  let best = Infinity, name = '';
  for (const [x, z, , y = 0, k] of world.trees) if (k && y < 1) {
    const dx = x - player.x, dz = z - player.z, d = Math.hypot(dx, dz), facing = -(dx * Math.sin(yaw) + dz * Math.cos(yaw)) / d;
    const score = (1 - facing) * 60 + d * 0.3;
    if (SPECIES[k].name && d < 10 && (facing > 0.96 || (d < 3.2 && facing > 0.3)) && score < best) { best = score; name = `｜${k} ${SPECIES[k].name}`; }
  }
  return name;
}
function drawMap() {
  mg.drawImage(base, 0, 0);
  mg.save();
  mg.translate(mx(player.x), mz(player.z)); mg.rotate(-yaw);
  mg.beginPath(); mg.moveTo(0, -13); mg.lineTo(9, 9); mg.lineTo(0, 4); mg.lineTo(-9, 9); mg.closePath();
  mg.fillStyle = '#e02d1b'; mg.strokeStyle = '#fff'; mg.lineWidth = 3; mg.stroke(); mg.fill();
  mg.restore();
}

// ---- 主迴圈 ----
const post = createPost(renderer, camera);
let fine = true, chosen = false;
function setFine(on) { // 精細：木紋、倒角、牆角暗影；流暢：只留基本材質與光線
  fine = on; look3d.setFine(on); for (const [mesh, rich, plain] of swaps) mesh.material = on ? rich : plain; $('fine').textContent = `畫質：${on ? '精細' : '流暢'}`; resized = true;
}
$('rights').onclick = () => $('notice').showModal(); $('close').onclick = () => $('notice').close();
$('fine').onclick = () => { chosen = true; setFine(!fine); canvas.focus(); };
// 依實際出圖速度調整解析度（規則見 pace.js）
let speed = createPace(), resized = false, count = 0, since = 0;
const auto = !new URLSearchParams(location.search).has('q'); // 測試用的 ?q= 固定不變
function watchSpeed(now) {
  if (!auto || !playing || document.hidden || now - since > 1e4) { count = 0; since = now; return; }
  if (!count++) { since = now; return; }
  if (now - since < 1000) return;
  const fps = (count - 1) * 1000 / (now - since), act_ = pace(speed, fps, fine && !chosen); count = 0;
  if (act_ === 'size') resized = true; // 改尺寸會清空畫布，所以只記下來，等下一格開始畫之前才改
  if (act_ === 'plain') { speed = createPace(); setFine(false); }
}
function draw() {
  if (resized) { resized = false; resize(); } // 改完尺寸馬上在同一格畫滿，不會露出底色
  renderer.info.reset(); sortTick++;
  const run = () => { if (fine) post.draw(scene); else renderer.render(scene, camera); };
  renderer.shadowMap.needsUpdate ? culler.all(run) : run();
}
function resize() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, fine ? 1.5 : 1.25) * speed.scale);
  renderer.setSize(innerWidth, innerHeight, false);
  post.size(canvas.width, canvas.height);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
addEventListener('resize', () => { resized = true; });

const down = (...codes) => codes.some(c => keys.has(c)) ? 1 : 0;
function update(dt) {
  let x = down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft') + stick.x;
  let z = down('KeyS', 'ArrowDown') - down('KeyW', 'ArrowUp') + stick.y;
  const k = Math.max(1, Math.hypot(x, z)), speed = (down('ShiftLeft', 'ShiftRight') ? 9 : 5) / k;
  x *= speed; z *= speed;
  const s = Math.sin(yaw), c = Math.cos(yaw);
  physics.step(player, x * c + z * s, z * c - x * s, jump || keys.has('Space'), dt);
  jump = false;
}

let shown = 0, last = performance.now(), wasBird = null, told = 0, toldOver = null;
function frame(now) {
  if (!playing && now - shown < 48) { requestAnimationFrame(frame); return; } // 還沒開始走動時，每秒畫二十格就夠
  shown = now;
  const real = Math.min(0.5, (now - last) / 1000), dt = Math.min(0.05, real); // 電梯照真實時間走，裝置慢也不會等更久
  last = now;
  if (playing && !bird) update(dt);
  eyeY += tick(lift, player, real); showLift(); for (const d of world.doors) if ('lift' in d && d.t !== (d.open ? 1 : 0)) moving.add(d);
  const over = bird || !playing;
  if (over !== wasBird) { camera.near = over ? 20 : 0.14; camera.updateProjectionMatrix(); eyeY = player.y; fog.near = over ? 400 : 120; fog.far = over ? 900 : 330; wasBird = over; culler.reset(); }
  if (over) { // 俯瞰：從操場上空往北看全校；直式畫面拉遠一點
    const far = Math.max(1, 1.25 / camera.aspect);
    camera.position.set(6, 112 * far, 56 + 92 * far);
    camera.lookAt(6, 0, 56);
  } else {
    eyeY += (player.y - eyeY) * Math.min(1, dt * 14); // 上下樓梯時視線平順
    camera.position.set(player.x, eyeY + EYE, player.z);
    if (lift.phase === 'move' && cabin(lift, player) !== null) { const t = 1 - lift.clock / lift.time; camera.position.y += 0.03 * Math.sin(t * Math.PI * 2) * Math.sign(lift.from - lift.goal) + 0.0015 * Math.sin(now / 22); } // 起步、停下時的微微晃動
    camera.rotation.set(pitch, yaw, 0);
  }
  if (now - told > 120 || over !== toldOver) { told = now; toldOver = over; const text = over ? '和仁國小校園' : placeAt(player.x, player.y, player.z, world.rooms) + plantNear(); if ($('place').textContent !== text) $('place').textContent = text; drawMap(); } // 文字與小地圖每秒更新八次就夠
  for (const { mesh, reach, nx, nz } of labels) { const dx = camera.position.x - mesh.position.x, dz = camera.position.z - mesh.position.z; mesh.visible = dx * nx + dz * nz > 0 && Math.hypot(dx, dz) < (over ? 1e4 : reach); }
  grass.follow(player.x, player.y, player.z, !over, fine);
  sky.position.copy(camera.position); look3d.tick(now / 1000 % 1000);
  swingDoors(dt); lookForDoor(now);
  if (culling) culler.update(over);
  draw(); watchSpeed(now);
  requestAnimationFrame(frame);
}

scene.traverse(o => { if (o.material?.userData.uber) swaps.push([o, o.material, plainOf(o.material)]); });
scene.updateMatrixWorld(true); scene.traverse(o => { if (o !== sky && o !== scene) o.matrixAutoUpdate = false; }); // 靜止的東西不必每格重算位置
goTo(PLACES[0]);
const culling = new URLSearchParams(location.search).get('cull') !== '0'; // ?cull=0：關掉遮擋剔除，對照用
{ const q = new URLSearchParams(location.search).get('q'); chosen = !!q; setFine(q !== 'low'); }
window.campus = { culler, lift, doors: world.doors, useDoor, player, goTo, look: (y, p) => { yaw = y; pitch = p; eyeY = player.y; }, PLACES, renderer, camera, draw }; // 測試與除錯用
requestAnimationFrame(frame);
