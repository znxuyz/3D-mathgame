// 樹葉：一張卡片是一小枝葉子。葉形、葉脈、深淺在載入時畫進貼圖，再隨植物的顏色染色。
import * as THREE from 'three';

export const CARD = { oval: 2.7, whorl: 2.5, pinnate: 1.9, needle: 1.7 }; // 卡片邊長是葉片大小的幾倍
const N = 512;

// 一片葉子：從 (x, y) 往 a 方向長，長 L、寬 W；wide 是最寬處的位置（0 葉柄、1 葉尖）
function blade(g, x, y, a, L, W, rnd, wide = 0.45) {
  const v = 0.66 + rnd() * 0.34, warm = rnd(), tone = (k, d = 0) => `rgb(${[0.9 + warm * 0.1, 1, 0.74 + warm * 0.12].map(c => Math.min(255, 255 * c * v * k + d) | 0)})`;
  g.save(); g.translate(x, y); g.rotate(a);
  const side = s => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L * wide * 0.5, s * W * 0.62, L * (wide + 0.22), s * W * 0.62, L, 0); g.closePath(); };
  const shade = g.createLinearGradient(0, 0, L, 0); shade.addColorStop(0, tone(0.7)); shade.addColorStop(0.5, tone(0.95)); shade.addColorStop(1, tone(1));
  g.fillStyle = shade; side(1); g.fill(); side(-1); g.fill();
  g.globalAlpha = 0.16; g.fillStyle = '#000'; side(1); g.fill(); // 半邊稍暗，看得出沿中肋對折
  if (L > 26) { g.globalAlpha = 0.3; g.strokeStyle = tone(1.3, 20); g.lineWidth = Math.max(1, L * 0.018); g.beginPath(); g.moveTo(0, 0); g.lineTo(L * 0.94, 0); g.stroke(); g.lineWidth *= 0.5; for (let t = 0.18; t < 0.8; t += 0.12) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(L * t, 0); g.lineTo(L * (t + 0.13), s * W * 0.3 * (1 - Math.abs(t - wide))); g.stroke(); } }
  g.restore();
}
const twig = (g, w, ...p) => { g.strokeStyle = '#8a7a55'; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(...p[0]); if (p.length > 2) g.quadraticCurveTo(...p[1], ...p[2]); else g.lineTo(...p[1]); g.stroke(); };
// 生長方向是 +x：葉柄在左緣中央
const PAINT = {
  oval(g, rnd) { // 小枝互生葉
    for (const [ang, len, x0] of [[-0.75, 300, 60], [0.75, 300, 60], [-0.38, 380, 30], [0.4, 380, 30], [0, 440, 5]]) {
      const c = Math.cos(ang), s = Math.sin(ang), at = t => [x0 + c * len * t, 256 + s * len * t]; twig(g, 4, at(0), at(0.92));
      for (let i = 0; i < 9; i++) { const t = 0.2 + i * 0.09, [x, y] = at(t), side = i % 2 ? 1 : -1; blade(g, x, y, ang + side * (0.75 + rnd() * 0.35), 78 + rnd() * 26, 42, rnd); }
      const [x, y] = at(0.9); blade(g, x, y, ang, 78, 38, rnd);
    }
  },
  whorl(g, rnd) { // 枝端輪生：倒卵形葉片放射排列
    for (const [x, y, R] of [[120, 250, 118], [250, 120, 112], [255, 390, 116], [385, 215, 118], [400, 385, 96], [385, 80, 78]]) {
      twig(g, 5, [0, 256], [x * 0.6, (256 + y) / 2], [x, y]); const a0 = rnd() * 6; for (let i = 0; i < 9; i++) blade(g, x, y, a0 + i * 0.698 + rnd() * 0.2, R * (0.8 + rnd() * 0.25), R * 0.44, rnd, 0.62);
    }
  },
  pinnate(g, rnd) { // 羽狀複葉：兩排小葉
    for (const [ang, len, bend] of [[-0.98, 270, -30], [0.98, 270, 30], [-0.62, 390, -30], [0.62, 390, 30], [-0.24, 480, -16], [0.24, 480, 16]]) {
      const c = Math.cos(ang), s = Math.sin(ang), at = t => [6 + c * len * t - s * bend * t * t, 256 + s * len * t + c * bend * t * t]; twig(g, 3, at(0), at(0.5), at(1));
      for (let t = 0.16; t < 0.97; t += 0.062) { const [x, y] = at(t), L = 58 * Math.sqrt(Math.sin(Math.PI * Math.min(0.94, t * 0.86 + 0.1))); for (const k of [-1, 1]) blade(g, x, y, ang + k * (1.1 + rnd() * 0.15), L, 19, rnd); }
      const [x, y] = at(1); blade(g, x, y, ang, 36, 16, rnd);
    }
  },
  needle(g, rnd) { // 羅漢松：細長的葉密生枝上
    for (const [ang, len] of [[-0.8, 300], [0.8, 300], [-0.4, 400], [0.4, 400], [0, 450]]) {
      const c = Math.cos(ang), s = Math.sin(ang); twig(g, 4, [4, 256], [4 + c * len, 256 + s * len]);
      for (let t = 0.14; t < 1; t += 0.034) for (const k of [-1, 1]) blade(g, 4 + c * len * t, 256 + s * len * t, ang + k * (0.75 + rnd() * 0.4), 76, 11, rnd);
    }
  },
};
function texture(kind) {
  const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true });
  let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647; PAINT[kind](g, rnd);
  const { data } = g.getImageData(0, 0, N, N); let sum = [0, 0, 0], n = 0;
  for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 200) { for (let k = 0; k < 3; k++) sum[k] += data[i + k]; n++; }
  sum = sum.map(v => v / n); for (let i = 0; i < data.length; i += 4) if (data[i + 3] < 128) for (let k = 0; k < 3; k++) data[i + k] = sum[k]; // 透明處補上葉色，縮小後邊緣才不會發黑
  const t = new THREE.DataTexture(new Uint8Array(data.buffer), N, N); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}

// 卡片沿葉柄微微對折，側面看也有厚度
function card(kind) {
  const k = CARD[kind], g = new THREE.BufferGeometry(), P = [], U = [], y = [0.1, 0, 0.1];
  for (const x of [0, 1]) for (let j = 0; j < 3; j++) { P.push((x - 0.12) * k, (y[j] - x * 0.1) * k, (j / 2 - 0.5) * k); U.push(x, j / 2); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(Array(6).fill([0, 1, 0]).flat(), 3)); g.setIndex([0, 1, 3, 1, 4, 3, 1, 2, 4, 2, 5, 4]);
  return g;
}

export function createFoliage(look) {
  const made = new Map();
  const inner = texture('oval'); inner.wrapS = inner.wrapT = THREE.RepeatWrapping; inner.repeat.set(5, 3); // 葉團深處：同一種葉子鋪滿，補住縫隙
  const make = (kind, out) => { // out：每張卡片朝樹冠外的方向，受光用它算，整棵樹才有圓潤的明暗
    if (!made.has(kind)) made.set(kind, { base: card(kind), mat: look.leaf(texture(kind)) });
    const { base, mat } = made.get(kind), g = new THREE.BufferGeometry(); g.setIndex(base.index); for (const k of ['position', 'uv', 'normal']) g.setAttribute(k, base.attributes[k]);
    g.setAttribute('aOut', new THREE.InstancedBufferAttribute(new Float32Array(out), 3));
    return [g, mat];
  };
  make.inner = look.lit(new THREE.MeshLambertMaterial({ map: inner }));
  return make;
}

// ---- 玩家腳邊的立體草 ----
// 草地分布圖：每 25 公分一格，0 不長草，其餘是草色的編號
export const TURF = { x0: -84, z0: -58, cell: 0.25, nx: 744, nz: 768 }, TURFS = ['garden', 'lawn', 'grass'];
export function turfMap({ boxes, polys, tracks }) {
  const { x0, z0, cell, nx, nz } = TURF, map = new Uint8Array(nx * nz).fill(3), put = (a, b, c, d, v, inside) => {
    for (let k = Math.max(0, Math.floor((c - z0) / cell)); k < Math.min(nz, Math.ceil((d - z0) / cell)); k++) for (let i = Math.max(0, Math.floor((a - x0) / cell)); i < Math.min(nx, Math.ceil((b - x0) / cell)); i++) if (!inside || inside(x0 + (i + 0.5) * cell, z0 + (k + 0.5) * cell)) map[k * nx + i] = v;
  };
  const flat = boxes.filter(b => b.color && b.y0 < 0.15 && b.y1 > -0.05).map(b => ({ y: b.y1, color: b.color, run: v => put(b.x0, b.x1, b.z0, b.z1, v) }));
  for (const { points: P, color, y0, y1 } of polys) { const y = Math.max(...[y1].flat()); if (Math.min(...[y0].flat()) > 0.15 || y < -0.05) continue;
    const xs = P.map(p => p[0]), zs = P.map(p => p[1]); flat.push({ y, color, run: v => put(Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs), v, (x, z) => { let on = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) on = !on; return on; }) }); }
  for (const f of flat.sort((a, b) => a.y - b.y)) f.run(f.y < 0.12 ? TURFS.indexOf(f.color) + 1 : 0); // 由低往高蓋
  for (const { cx, cz, half, outer, inner } of tracks) put(cx - half - outer, cx + half + outer, cz - outer, cz + outer, 0, (x, z) => { const r = Math.hypot(Math.max(0, Math.abs(x - cx) - half), z - cz); return r < outer && r > inner - 0.8; });
  return map;
}
export function createGrass(look, world, tints) {
  const L = 17, COUNT = 9000, P = [], C = [], at = new Float32Array(COUNT * 3); let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + rnd(), h = 0.6 + rnd() * 0.4, r = 0.05 + rnd() * 0.03, x = Math.cos(a) * r, z = Math.sin(a) * r, w = 0.006, lean = 0.025 + rnd() * 0.03; // 一叢六片：頂點 y 是 0（根）或葉高比例
    P.push(x - z / r * w, 0, z + x / r * w, x + z / r * w, 0, z - x / r * w, x + Math.cos(a) * lean, h, z + Math.sin(a) * lean); C.push(...Array(6).fill(0.85), 1.5, 1.45, 1.2); }
  for (let i = 0; i < COUNT; i++) at.set([rnd() * L, rnd() * L, rnd()], i * 3);
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('aAt', new THREE.InstancedBufferAttribute(at, 3)); g.instanceCount = COUNT;
  const map = new THREE.DataTexture(turfMap(world), TURF.nx, TURF.nz, THREE.RedFormat); map.unpackAlignment = 1; map.needsUpdate = true;
  const eye = new THREE.Vector2(), mesh = new THREE.Mesh(g, look.turf(map, TURF, L, eye, tints)); mesh.frustumCulled = false; mesh.receiveShadow = true;
  const data = map.image.data, near = (x, z) => { for (let a = -8; a <= 8; a += 2) for (let b = -8; b <= 8; b += 2) if (data[Math.floor((z + b - TURF.z0) / TURF.cell) * TURF.nx + Math.floor((x + a - TURF.x0) / TURF.cell)]) return true; return false; };
  return { mesh, follow(x, y, z, on, fine) { mesh.visible = on && y < 2 && near(x, z); eye.set(x, z); g.instanceCount = fine ? COUNT : COUNT * 0.45 | 0; } };
}
