// 遮擋剔除：把室內陳設按房間、植物按區塊分組，被牆擋住的整組不畫。
// 每組有一個看不見的外框，畫完不透明的東西後問顯示卡「外框有沒有任何一點露出來」。
// 答案會晚一兩格才回來，所以一律偏向「先畫」：剛進畫面、很靠近、剛換位置的組都先顯示，連續幾次確定被擋住才關掉。
export const NEAR = 4, MISSES = 4, EVERY = 10, SLACK = 0.05;

// 房間分組：整個落在某個房間裡才算那一間的陳設；牆、門窗、走廊等留在外殼，永遠會畫
export function roomOf(rooms, [x0, x1, y0, y1, z0, z1]) {
  return rooms.findIndex(r => x0 > r.x0 - SLACK && x1 < r.x1 + SLACK && z0 > r.z0 - SLACK && z1 < r.z1 + SLACK && y0 > r.y - SLACK && y1 < r.y + 3.35);
}
export const zone = box => ({ box, show: true, miss: 0, age: 0, want: false, pending: null });
export const gap = ([x0, x1, y0, y1, z0, z1], p) => Math.hypot(Math.max(x0 - p.x, 0, p.x - x1), Math.max(y0 - p.y, 0, p.y - y1), Math.max(z0 - p.z, 0, p.z - z1));

// 一格的判斷。seen：這一格拿到的答案（true 露出來、false 被擋住、null 還沒有答案）；inView：外框在畫面範圍內
export function decide(z, { seen, inView, dist, tick }) {
  if (!inView || dist < (z.safe ?? NEAR)) { z.show = true; z.miss = 0; z.age = 0; z.want = false; return z; }
  z.age++;
  if (seen === true) { z.show = true; z.miss = 0; }
  else if (seen === false && ++z.miss >= MISSES) z.show = false;
  z.want = !z.pending && (!z.show || z.miss > 0 || z.age <= MISSES || tick % EVERY === 0); // 看得到的組隔幾格才問一次
  return z;
}

// 遠處換成簡單的版本；在界線附近留 4 公尺緩衝，來回走動時才不會一直切換
export function detail(lod, dist, force = false) {
  const on = force ? false : lod.on ? dist > lod.at - 4 : dist > lod.at; if (on === !!lod.on) return on;
  lod.on = on; for (const m of lod.near) m.visible = !on; for (const m of lod.far) m.visible = on; return on;
}

// 一組零件由大到小排好，遠了就只送前面夠大的：sizes 由大到小，回傳要送幾個。0.0045 約是 1080p 畫面上的三、四個像素
export const TINY = 0.0045;
export function enough(sizes, dist) {
  const least = dist * TINY; let a = 0, b = sizes.length;
  while (a < b) { const m = (a + b) >> 1; sizes[m] >= least ? a = m + 1 : b = m; }
  return a;
}
function trim(z, dist) { // 走了超過 1.5 公尺才重算
  if (Math.abs(dist - z.cut) < 1.5) return;
  z.cut = dist; for (const m of z.sorted) m.count = enough(m.userData.sizes, Math.max(0, dist - 1.5));
}

export function createCuller(THREE, renderer, scene, camera) {
  const gl = renderer.getContext(), zones = [], frustum = new THREE.Frustum(), view = new THREE.Matrix4(), aabb = new THREE.Box3();
  const mat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide, transparent: true, forceSinglePass: true }), unit = new THREE.BoxGeometry(1, 1, 1);
  let tick = 0;
  const drop = z => { if (z.pending) { gl.deleteQuery(z.pending); z.pending = null; } };
  return {
    zones,
    // far：離鏡頭多遠就不畫；safe：這個距離內一律畫（牆面晚一格出現很明顯，所以外殼留得遠一點）；lod：{ near, far, at } 兩組細節，超過 at 公尺換成 far
    add(meshes, pad = 0.1, indoor = false, { far = Infinity, lod = null, safe = NEAR } = {}) { // 外框取這一組所有東西的實際範圍，再放大一點：轉角快要看到時就先打開
      const b = new THREE.Box3(), group = new THREE.Group(); for (const m of meshes) { const has = m.isInstancedMesh ? m : m.geometry; has.computeBoundingBox(); b.union(has.boundingBox); group.add(m); }
      const z = zone([b.min.x - pad, b.max.x + pad, b.min.y, b.max.y, b.min.z - pad, b.max.z + pad]), [x0, x1, y0, y1, z0, z1] = z.box, probe = new THREE.Mesh(unit, mat);
      probe.scale.set(x1 - x0, y1 - y0, z1 - z0); probe.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); probe.renderOrder = -1; // 透明物件裡最先畫：不透明的都畫完了
      probe.visible = false; let open = false;
      probe.onBeforeRender = () => { if (!z.want) return; z.want = false; open = true; z.pending = gl.createQuery(); gl.beginQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE, z.pending); };
      probe.onAfterRender = () => { if (open) { gl.endQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE); open = false; } };
      if (lod) for (const m of lod.far) { m.visible = false; group.add(m); }
      Object.assign(z, { group, probe, indoor, far, lod, safe, cut: 0, sorted: meshes.filter(m => m.userData.sizes) }); zones.push(z); scene.add(group, probe);
    },
    reset() { for (const z of zones) { drop(z); Object.assign(z, { show: true, miss: 0, age: 0, want: false }); z.group.visible = true; } }, // 瞬間移動、切換俯瞰
    update(bird) { // 俯瞰時離校舍一百多公尺，室內陳設不畫
      camera.updateMatrixWorld(); frustum.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); tick++;
      zones.forEach((z, i) => {
        let seen = null;
        if (z.pending && gl.getQueryParameter(z.pending, gl.QUERY_RESULT_AVAILABLE)) { seen = !!gl.getQueryParameter(z.pending, gl.QUERY_RESULT); drop(z); }
        const [x0, x1, y0, y1, z0, z1] = z.box; aabb.min.set(x0, y0, z0); aabb.max.set(x1, y1, z1);
        const dist = gap(z.box, camera.position); if (z.lod) detail(z.lod, dist); if (z.sorted.length) trim(z, dist);
        decide(z, { seen, inView: frustum.intersectsBox(aabb), dist, tick: tick + i });
        if (!z.want && z.age === 0) drop(z);
        if (bird) { z.want = false; z.show = !z.indoor && dist <= z.far; } else if (dist > z.far) z.want = z.show = false; // 俯瞰時幾乎沒有東西被擋住，不必問
        z.group.visible = z.show; z.probe.visible = z.want;
      });
    },
    all(run) { for (const z of zones) { z.group.visible = true; if (z.lod) detail(z.lod, 0, true); z.cut = 0; for (const m of z.sorted) m.count = m.userData.sizes.length; } run(); for (const z of zones) z.group.visible = z.show; }, // 重算陰影的那一格要全部都在
  };
}
