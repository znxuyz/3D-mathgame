import * as THREE from 'three';
import { buildWorld, COLORS, PLACES, placeAt } from './world.js';
import { createPhysics, createPlayer, EYE } from './physics.js';

const $ = id => document.getElementById(id);
const canvas = $('view');
const world = buildWorld();
const physics = createPhysics(world.boxes);

// ---- 場景 ----
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.shadowMap.enabled = true;
renderer.shadowMap.autoUpdate = false; // 場景是靜止的，陰影只算一次
renderer.shadowMap.needsUpdate = true;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xa9d3ea);
const fog = scene.fog = new THREE.Fog(0xa9d3ea, 120, 330);
const camera = new THREE.PerspectiveCamera(72, 1, 0.08, 700);
camera.rotation.order = 'YXZ';

scene.add(new THREE.HemisphereLight(0xf2f6ff, 0xb5ab95, 2.7));
const sun = new THREE.DirectionalLight(0xfff1d6, 2.1);
sun.position.set(-65, 130, 125);
sun.target.position.set(5, 0, 50);
sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096);
Object.assign(sun.shadow.camera, { left: -125, right: 125, top: 125, bottom: -125, near: 1, far: 380 });
sun.shadow.normalBias = 0.12;
scene.add(sun, sun.target);

const material = (color, extra) => new THREE.MeshLambertMaterial({ color: COLORS[color] ?? color, ...extra });
const add = (geometry, mat, cast = true) => {
  const m = new THREE.Mesh(geometry, mat);
  m.castShadow = cast; m.receiveShadow = true;
  scene.add(m);
  return m;
};

const ground = add(new THREE.PlaneGeometry(900, 900), material(0x8fa568), false);
ground.rotation.x = -Math.PI / 2;
ground.position.set(0, -0.03, 50);

// 同色方塊合併成一次繪製
const groups = Map.groupBy ? Map.groupBy(world.boxes.filter(b => b.color), b => b.color)
  : world.boxes.filter(b => b.color).reduce((m, b) => m.set(b.color, [...(m.get(b.color) ?? []), b]), new Map());
const unit = new THREE.BoxGeometry(1, 1, 1), matrix = new THREE.Matrix4();
for (const [color, list] of groups) {
  const glass = color === 'glass';
  const mesh = new THREE.InstancedMesh(unit, material(color, glass ? { transparent: true, opacity: 0.45 } : {}), list.length);
  list.forEach((b, i) => {
    matrix.makeScale(b.x1 - b.x0, b.y1 - b.y0, b.z1 - b.z0);
    matrix.setPosition((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2);
    mesh.setMatrixAt(i, matrix);
  });
  mesh.castShadow = !glass; mesh.receiveShadow = true;
  scene.add(mesh);
}

const crowns = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(2.3, 1), material(0xffffff, { flatShading: true }), world.trees.length);
world.trees.forEach(([x, z, s], i) => {
  matrix.makeScale(s, s * 0.95, s).setPosition(x, 4.1 * s, z);
  crowns.setMatrixAt(i, matrix);
  crowns.setColorAt(i, new THREE.Color().setHSL(0.27 + (i % 7) * 0.008, 0.38, 0.29 + (i % 5) * 0.022));
});
crowns.castShadow = crowns.receiveShadow = true;
scene.add(crowns);

for (const { points, h, color, roof } of world.prisms) {
  const shape = new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x, -z)));
  const mesh = add(new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false }), [material(roof), material(color)]);
  mesh.rotation.x = -Math.PI / 2;
}

const oval = (Path, { cx, cz, half }, r) => new Path()
  .absarc(cx + half, -cz, r, -Math.PI / 2, Math.PI / 2).absarc(cx - half, -cz, r, Math.PI / 2, Math.PI * 1.5);
for (const t of world.tracks) {
  const ring = (outer, inner, color, y) => {
    const shape = oval(THREE.Shape, t, outer);
    shape.holes.push(oval(THREE.Path, t, inner));
    const mesh = add(new THREE.ShapeGeometry(shape, 40), material(color), false);
    mesh.rotation.x = -Math.PI / 2; mesh.position.y = y;
  };
  ring(t.outer, t.inner, 'track', 0.05);
  const lanes = 6, w = (t.outer - t.inner) / lanes;
  for (let i = 0; i <= lanes; i++) ring(t.inner + i * w + 0.06, t.inner + i * w - 0.06, 'line', 0.09);
}

for (const s of world.signs) {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = Math.round(1024 * s.h / s.w);
  const g = c.getContext('2d');
  g.fillStyle = s.bg; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = s.fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  let size = c.height * 0.72;
  const font = () => { g.font = `700 ${size}px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif`; };
  font(); size *= Math.min(1, 940 / g.measureText(s.text).width); font();
  g.fillText(s.text, c.width / 2, c.height * 0.53);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h), new THREE.MeshLambertMaterial({ map }));
  mesh.position.set(s.x, s.y, s.z); mesh.rotation.y = s.ry;
  scene.add(mesh);
}

// ---- 玩家與操作 ----
const player = createPlayer(0, 0);
let yaw = 0, pitch = 0, bird = false, playing = false;
const keys = new Set(), stick = { x: 0, y: 0 };
let jump = false;

function goTo(place) {
  const [x, z, dir] = place.spawn;
  Object.assign(player, createPlayer(x, z));
  yaw = dir; pitch = 0;
  setBird(false);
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
const openList = on => { $('list').hidden = !on; $('go').setAttribute('aria-expanded', on); };
$('go').onclick = () => openList($('list').hidden);
for (const place of PLACES.filter(p => p.spawn)) {
  const b = document.createElement('button');
  b.textContent = place.name;
  b.onclick = () => { if (!playing) $('play').click(); goTo(place); openList(false); canvas.focus(); };
  $('list').append(b);
}

addEventListener('keydown', e => {
  if (!playing || e.target.closest?.('button')) return;
  keys.add(e.code);
  if (/^(Space|Arrow)/.test(e.code)) e.preventDefault();
  if (e.code === 'KeyB' && !e.repeat) setBird(!bird);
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
  openList(false);
  drags.set(e.pointerId, [e.clientX, e.clientY]);
  if (e.pointerType === 'mouse' && !bird) lock();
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
  rect('steel', 42.4, 68, 86, 119);
  g.fillStyle = hex('wall');
  for (const { points } of world.prisms) { g.beginPath(); points.forEach(([x, z]) => g.lineTo(mx(x), mz(z))); g.fill(); }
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
function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);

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

let last = performance.now(), eyeY = 0, wasBird = null;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (playing && !bird) update(dt);
  const over = bird || !playing;
  if (over !== wasBird) { eyeY = player.y; fog.near = over ? 400 : 120; fog.far = over ? 900 : 330; wasBird = over; }
  if (over) { // 俯瞰：從操場上空往北看全校；直式畫面拉遠一點
    const far = Math.max(1, 1.25 / camera.aspect);
    camera.position.set(6, 112 * far, 56 + 92 * far);
    camera.lookAt(6, 0, 56);
  } else {
    eyeY += (player.y - eyeY) * Math.min(1, dt * 14); // 上下樓梯時視線平順
    camera.position.set(player.x, eyeY + EYE, player.z);
    camera.rotation.set(pitch, yaw, 0);
  }
  $('place').textContent = over ? '和仁國小校園' : placeAt(player.x, player.y, player.z);
  drawMap();
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

goTo(PLACES[0]);
resize();
window.campus = { player, goTo, look: (y, p) => { yaw = y; pitch = p; }, PLACES, renderer }; // 測試與除錯用
requestAnimationFrame(frame);
