// 畫面質感：材質紋理與反光、小物件的圓角、室內外光線差、牆角暗影。全部即時算，不下載貼圖。
import * as THREE from 'three';

// 色調：中間調照原色，只把過亮的部分壓下來，並稍微降低彩度，接近相機拍出來的樣子
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',
  'vec3 CustomToneMapping( vec3 color ) { color *= toneMappingExposure; color = mix(vec3(dot(color, vec3(0.2126, 0.7152, 0.0722))), color, 0.96); color = mix(color, color * color * (3.0 - 2.0 * min(color, 1.0)), 0.3 * step(color, vec3(1.0))); vec3 hi = max(color - 0.62, 0.0); return min(color, vec3(0.62)) + 0.38 * (1.0 - exp(-hi / 0.38)); }');

// ---- 每種顏色的表面。[粗糙, 金屬, 斑駁, 木紋, 顆粒, 凹凸]；依名稱比對，第一個符合的生效 ----
const FINISHES = [
  [/^(screen|glass2|window|solar|marble|glassBlock|frosted|aiSky)$/, [0.18, 0, 0, 0, 0, 0]],
  [/^glass/, [0.12, 0, 0, 0, 0, 0]],
  [/^glossBlack$/, [0.08, 0, 0, 0, 0, 0]],
  [/^(chips|classGreen)$/, [0.3, 0, 0.12, 0, 0, 0.03]],
  [/^(acoustic|troffer)$/, [0.95, 0, 0.05, 0, 0, 0]],
  [/^board$/, [0.75, 0, 0.45, 0, 0, 0]],
  [/^maple$/, [0.42, 0, 0.05, 0.2, 0, 0.12]],
  [/^(floorWhite|floorTile|vinylTile|tile(Blue|Cream|Teal)|epoxy|vinyl|classFloor|terrTile)$/, [0.36, 0, 0.1, 0, 0.05, 0.1]],
  [/^(terrazzo|granite|stageFloor)$/, [0.38, 0, 0.12, 0, 0.3, 0.05]],
  [/^(tile|facade(Pink)?|pinkTile|whiteTile|lilac|pink|block(White)?|moon)$/, [0.3, 0, 0.1, 0, 0, 0.12]],
  [/wood|oak|^(desk|tableTop|trunk|avFloor|avRiser|stage|deck|vinylWood|kraft)$/i, [0.5, 0, 0.1, 0.42, 0, 0.35]],
  [/^(steel|shutter|blueMetal|blueRoof|gutter|gold|roofUnder|postGrey|rail)$/, [0.38, 0.35, 0.08, 0, 0, 0]],
  [/^(grass|lawn|garden|fieldGreen|courtGreen|courtRed|track|fieldBlue|fieldPeach)$/, [0.95, 0, 0.35, 0, 0.18, 0.5]],
  [/^(asphalt|concrete|paving|paver|plaza|washed|gravel|pebble\w*|brick\w*|stoneGrey|stoneBeige|bandBrick|orangeBrick|step\w*|rock|grassBlock|ageStone|diamond|slab|roof|house\d|bld\w+)$/, [0.88, 0, 0.28, 0, 0.16, 0.5]],
  [/^avLilac$/, [0.95, 0, 0.04, 0, 0.1, 0.2]],
  [/^(curtain|sofa\w*|libGrey\d?|plaid|cork|blind\w*|playMat|rubber)$/, [0.97, 0, 0.12, 0, 0.14, 0.3]],
  [/^(seat\w+|chair|chairTeal|slideBlue|swingBlue|basketGreen|tote|dark)$/, [0.42, 0, 0.04, 0, 0, 0]],
  [/^(lamp|flag\w+|line)$/, [0.9, 0, 0, 0, 0, 0]],
];
export const finishOf = color => FINISHES.find(([re]) => re.test(color))?.[1] ?? [0.72, 0, 0.05, 0, 0, 0.06];

// 可無縫重複的雜訊：RG = 高低起伏的斜率、B = 起伏、A = 顆粒
function grainTexture(N = 256) {
  let seed = 5; const rnd = () => (seed = seed * 48271 % 2147483647) / 2147483647, h = new Float32Array(N * N), data = new Uint8Array(N * N * 4);
  for (const [cells, amp] of [[4, 0.4], [8, 0.27], [16, 0.17], [32, 0.1], [64, 0.06]]) {
    const v = Float32Array.from({ length: cells * cells }, rnd), size = N / cells;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = x / size | 0, j = y / size | 0, i1 = (i + 1) % cells, j1 = (j + 1) % cells; let u = x / size - i, w = y / size - j; u = u * u * (3 - 2 * u); w = w * w * (3 - 2 * w);
      const a = v[j * cells + i], b = v[j * cells + i1], c = v[j1 * cells + i], d = v[j1 * cells + i1];
      h[y * N + x] += amp * (a + (b - a) * u + (c - a) * w + (a - b - c + d) * u * w);
    }
  }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const k = y * N + x, dx = h[y * N + (x + 1) % N] - h[k], dy = h[((y + 1) % N) * N + x] - h[k], o = k * 4;
    data[o] = 128 + dx * 1400; data[o + 1] = 128 + dy * 1400; data[o + 2] = Math.max(0, Math.min(255, (h[k] - 0.5) * 420 + 128)); data[o + 3] = rnd() * 255;
  }
  const t = new THREE.DataTexture(data, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
  return t;
}

// 天光分布：每一格是否露天，再往水平方向暈開。教室深處暗、走廊與窗邊亮
export const SKY = { x0: -84, z0: -44, y0: 0, cell: 0.5, up: 0.5, nx: 372, nz: 352, ny: 27 };
export function skyVolume(world) {
  const { x0, z0, y0, cell, up, nx, nz, ny } = SKY, top = new Float32Array(nx * nz), clamp = (v, n) => Math.max(0, Math.min(n, v));
  const cover = (a, b, c, d, h, inside) => { for (let k = clamp(Math.ceil((c - z0) / cell - 0.5), nz); k < clamp(Math.ceil((d - z0) / cell - 0.5), nz); k++) for (let i = clamp(Math.ceil((a - x0) / cell - 0.5), nx); i < clamp(Math.ceil((b - x0) / cell - 0.5), nx); i++) if (h > top[k * nx + i] && (!inside || inside(x0 + (i + 0.5) * cell, z0 + (k + 0.5) * cell))) top[k * nx + i] = h; };
  for (const b of world.boxes) if (b.color && !/^(glass|net|chain)/.test(b.color) && b.y0 > 1.9 && Math.min(b.x1 - b.x0, b.z1 - b.z0) > 0.9) cover(b.x0, b.x1, b.z0, b.z1, b.y1);
  for (const { color, at, size, rot } of world.beams) if (size[0] > 1.5 && size[2] > 1.5 && size[1] < 0.6 && at[1] > 2 && !/^(glass|net|chain)/.test(color)) { const c = Math.abs(Math.cos(rot[1])), s = Math.abs(Math.sin(rot[1])), w = (size[0] * c + size[2] * s) / 2, d = (size[0] * s + size[2] * c) / 2; cover(at[0] - w, at[0] + w, at[2] - d, at[2] + d, at[1]); }
  for (const { points: P, y0: a, y1 } of world.polys) {
    const lo = Math.min(...[a].flat()), hi = Math.max(...[y1].flat()); if (lo < 1.9) continue;
    const xs = P.map(p => p[0]), zs = P.map(p => p[1]); if (Math.min(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs)) < 0.9) continue;
    cover(Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs), hi, (x, z) => { let on = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) on = !on; return on; });
  }
  const data = new Uint8Array(nx * nz * ny), R = 4, line = new Float32Array(Math.max(nx, nz));
  let layer = new Float32Array(nx * nz);
  const blur = (n, m, step, next) => { for (let q = 0; q < m; q++) { const o = q * next; let s = 0; for (let i = -R; i <= R; i++) s += layer[o + clamp(i, n - 1) * step]; for (let i = 0; i < n; i++) { line[i] = s / (2 * R + 1); s += layer[o + Math.min(n - 1, i + R + 1) * step] - layer[o + Math.max(0, i - R) * step]; } for (let i = 0; i < n; i++) layer[o + i * step] = line[i]; } };
  for (let j = 0; j < ny; j++) {
    const y = y0 + (j + 0.5) * up; for (let k = 0; k < layer.length; k++) layer[k] = y > top[k] - 0.05 ? 1 : 0;
    for (let p = 0; p < 2; p++) { blur(nx, nz, 1, nx); blur(nz, nx, nx, 1); }
    for (let k = 0; k < layer.length; k++) data[j * nx * nz + k] = layer[k] * 255 + 0.5;
  }
  return data;
}

export function createLook(world, renderer) {
  const vol = new THREE.Data3DTexture(skyVolume(world), SKY.nx, SKY.nz, SKY.ny);
  vol.format = THREE.RedFormat; vol.minFilter = vol.magFilter = THREE.LinearFilter; vol.unpackAlignment = 1; vol.needsUpdate = true;
  const shared = { tGrain: { value: grainTexture() }, tSky: { value: vol }, uFine: { value: 1 }, uTime: { value: 0 } };
  const size = new THREE.Vector3(SKY.nx * SKY.cell, SKY.nz * SKY.cell, SKY.ny * SKY.up), v3 = (a, b, c) => `vec3(${[a, b, c].map(n => n.toFixed(4)).join()})`;

  const VERT = `varying vec3 vPos; varying vec3 vNor;`, VERT_AT = `
    vec4 wp = vec4(transformed, 1.0); vec3 wn = normal;
    #ifdef USE_INSTANCING
      wp = instanceMatrix * wp; wn = mat3(instanceMatrix) * (wn / vec3(dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz), dot(instanceMatrix[1].xyz, instanceMatrix[1].xyz), dot(instanceMatrix[2].xyz, instanceMatrix[2].xyz)));
    #endif
    vPos = (modelMatrix * wp).xyz; vNor = mat3(modelMatrix) * wn;`;
  const FRAG = `varying vec3 vPos; varying vec3 vNor; uniform highp sampler3D tSky;
    float skyAt(vec3 n) { vec3 p = (vPos + n * 0.4 - ${v3(SKY.x0, SKY.y0, SKY.z0)}).xzy / ${v3(size.x, size.y, size.z)}; return texture(tSky, p).r; }`;
  // 室內：天光減弱，改由天花板的燈照亮（朝上的面亮、朝下的面靠地板反光）
  const LIGHT = `
    { vec3 gn = normalize(vNor) * (gl_FrontFacing ? 1.0 : -1.0); float sk = smoothstep(0.0, 0.95, skyAt(gn));
      vec3 room = vec3(1.0, 0.975, 0.935) * (1.3 + 0.04 * gn.y + 0.07 * gn.x);
      irradiance = baseLight * mix(room, vec3(1.0), sk);
      #ifdef RE_IndirectSpecular
        radiance *= mix(vec3(0.3, 0.29, 0.27), vec3(0.8), sk);
      #endif
    }`;
  const chunk = (src, name, after) => src.replace(`#include <${name}>`, `#include <${name}>\n${after}`);
  const relight = f => chunk(chunk(f, 'lights_fragment_begin', 'vec3 baseLight = irradiance;'), 'lights_fragment_maps', LIGHT); // 漫射只用天光，天空貼圖只負責反光
  // 只套用室內外光線（植物、牌子）
  function lit(mat) {
    mat.onBeforeCompile = s => {
      Object.assign(s.uniforms, { tSky: shared.tSky });
      s.vertexShader = chunk(chunk(s.vertexShader, 'common', VERT), 'begin_vertex', VERT_AT);
      s.fragmentShader = relight(chunk(s.fragmentShader, 'common', FRAG));
    };
    mat.customProgramCacheKey = () => 'lit';
    return mat;
  }
  // 樹葉：受光看樹冠的圓弧、逆光時透光、隨風輕晃
  function leaf(map) {
    const mat = new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide, alphaTest: 0.42, alphaToCoverage: true });
    mat.onBeforeCompile = s => {
      Object.assign(s.uniforms, { tSky: shared.tSky, uTime: shared.uTime });
      s.vertexShader = chunk(chunk(chunk(s.vertexShader, 'common', `${VERT} attribute vec3 aOut; uniform float uTime;`), 'begin_vertex', `
        { vec3 o = instanceMatrix[3].xyz; float t = uTime * 1.5 + o.x * 0.55 + o.z * 0.4; transformed.y += (sin(t) * 0.05 + sin(t * 2.3 + o.y * 2.0) * 0.022) * position.x; }
        ${VERT_AT} vNor = aOut;`), 'defaultnormal_vertex', 'transformedNormal = normalize(normalMatrix * aOut);');
      let f = chunk(s.fragmentShader, 'common', FRAG);
      f = chunk(f, 'map_fragment', `{ vec2 t = vMapUv * 512.0; float m = 0.5 * log2(max(dot(dFdx(t), dFdx(t)), dot(dFdy(t), dFdy(t))) + 1e-6); diffuseColor.a *= 1.0 + 0.22 * clamp(m, 0.0, 6.0); }`); // 遠看縮小後葉子不會變稀疏
      f = chunk(f, 'normal_fragment_begin', 'normal = normalize(normalize(vNormal) + 0.35 * directionalLights[0].direction);');
      f = relight(f); f = chunk(f, 'lights_fragment_end', `
        reflectedLight.directDiffuse += directLight.color * diffuseColor.rgb * vec3(1.15, 1.1, 0.45) * pow(max(-dot(geometryViewDir, directionalLights[0].direction), 0.0), 2.0) * 0.28;`);
      s.fragmentShader = f;
    };
    mat.customProgramCacheKey = () => 'leaf';
    return mat;
  }
  // 立體草：每叢固定在一個會跟著玩家循環鋪開的格子裡，位置、長短、顏色都在顯示卡上算
  function turf(map, { x0, z0, cell, nx, nz }, L, eye, tints) {
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    mat.onBeforeCompile = s => {
      Object.assign(s.uniforms, { tSky: shared.tSky, uTime: shared.uTime, tTurf: { value: map }, uEye: { value: eye }, uTint: { value: tints } });
      s.vertexShader = chunk(chunk(s.vertexShader, 'common', `${VERT} attribute vec3 aAt; uniform float uTime; uniform sampler2D tTurf; uniform vec2 uEye; uniform vec3 uTint[3];`), 'begin_vertex', `
        { float L = ${L.toFixed(1)}; vec2 o = aAt.xy + L * floor((uEye - aAt.xy) / L + 0.5), uv = (o - vec2(${x0.toFixed(2)}, ${z0.toFixed(2)})) / vec2(${(nx * cell).toFixed(2)}, ${(nz * cell).toFixed(2)});
          int k = int(texture2D(tTurf, uv).r * 255.0 + 0.5); float far = distance(o, uEye), tall = (k == 0 ? 0.0 : 0.045 + 0.05 * aAt.z) * (1.0 - smoothstep(L * 0.28, L * 0.49, far));
          float a = aAt.z * 40.0; vec2 q = mat2(cos(a), sin(a), -sin(a), cos(a)) * position.xz; q += position.y * vec2(sin(uTime * 1.6 + o.x * 0.8 + o.y * 0.5), cos(uTime * 1.3 + o.y)) * 0.012;
          transformed = tall > 0.004 ? vec3(o.x + q.x, 0.015 + position.y * tall, o.y + q.y) : vec3(0.0, -50.0, 0.0);
          vColor.rgb *= uTint[max(k - 1, 0)] * (0.82 + 0.36 * fract(aAt.z * 17.0)); }
        ${VERT_AT}`);
      s.fragmentShader = chunk(relight(chunk(s.fragmentShader, 'common', FRAG)), 'normal_fragment_begin', 'normal = normalize(vNormal);');
    };
    mat.customProgramCacheKey = () => 'turf';
    return mat;
  }
  // 完整表面：磁磚縫、木紋、斑駁、圓角。所有顏色共用同一支著色器，差別只在參數，載入時不必重複編譯
  // 所有不透明顏色的參數排成一張小表（每色三格），同一支材質就能畫全部的方塊，不必一種顏色送一次
  const rows = [], rowOf = new Map(), table = new THREE.DataTexture(new Float32Array(512 * 3 * 4), 3, 512, THREE.RGBAFormat, THREE.FloatType);
  function finish(color, pattern, glow = 0) { // 回傳這個顏色在表裡的第幾列
    if (rowOf.has(color)) return rowOf.get(color);
    const [rough, metal, mottle, grain, speck, bump] = finishOf(color), i = rows.push(color) - 1; rowOf.set(color, i); if (i >= 512) throw new Error('顏色太多');
    table.image.data.set([...(pattern ? pattern.slice(0, 4) : [1e4, 1e4, 0, 0]), mottle, grain, speck, bump, pattern?.[4] ?? 0, rough, metal, glow + (pattern ? 0 : 10)], i * 12); table.needsUpdate = true;
    return i;
  }
  const uber = (side, plain) => { const m = surface('white', 0xffffff, undefined, { side }, true, plain); m.userData.uber = true; return m; };
  function surface(color, hex, pattern, extra, many = false, plain = false) {
    const [rough, metal, mottle, grain, speck, bump] = finishOf(color), [w, h, bond, depth, vary] = pattern ?? [1e4, 1e4, 0, 0, 0];
    const mat = plain ? new THREE.MeshLambertMaterial({ color: hex, ...extra }) : new THREE.MeshStandardMaterial({ color: hex, roughness: rough, metalness: metal, ...extra });
    mat.onBeforeCompile = s => {
      Object.assign(s.uniforms, shared, many ? { tFin: { value: table } } : { uTile: { value: new THREE.Vector4(w, h, bond, depth) }, uMix: { value: new THREE.Vector4(mottle, grain, speck, bump) }, uVary: { value: new THREE.Vector2(vary, pattern ? 0 : 1) } });
      s.vertexShader = chunk(chunk(s.vertexShader, 'common', `${VERT} varying vec3 vLoc; flat varying vec3 vSize; flat varying mat3 vRot; ${many ? 'attribute float aFin, aBend; flat varying float vFin; varying float vBend;' : ''}`), 'begin_vertex', `${VERT_AT} ${many ? 'vFin = aFin; vBend = aBend;' : ''}
        vSize = vec3(0.0); vLoc = vec3(0.0); vRot = mat3(1.0);
        #ifdef USE_INSTANCING
          vSize = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vLoc = transformed * vSize;
          vRot = mat3(instanceMatrix[0].xyz / vSize.x, instanceMatrix[1].xyz / vSize.y, instanceMatrix[2].xyz / vSize.z);
        #endif`);
      let f = chunk(s.fragmentShader, 'common', `${FRAG} varying vec3 vLoc; flat varying vec3 vSize; flat varying mat3 vRot;
        uniform sampler2D tGrain; uniform float uFine; ${many ? 'uniform highp sampler2D tFin; flat varying float vFin; varying float vBend; vec4 uTile, uMix; vec2 uVary; vec4 gFin; vec3 gBase;' : 'uniform vec4 uTile, uMix; uniform vec2 uVary;'}
        vec3 gBump = vec3(0.0); float gGrout = 0.0, gWear = 0.0, gGlow = 1.0;`);
      f = chunk(f, 'color_fragment', `${many ? `
        { int row = int(vFin + 0.5); uTile = texelFetch(tFin, ivec2(0, row), 0); uMix = texelFetch(tFin, ivec2(1, row), 0); gFin = texelFetch(tFin, ivec2(2, row), 0); uVary = vec2(gFin.x, step(5.0, gFin.w)); gBase = diffuseColor.rgb; }` : ''}
        vec3 an = abs(normalize(vNor)); bool flatY = an.y > 0.6, sideX = !flatY && an.x > an.z;
        vec2 m = flatY ? vPos.xz : sideX ? vPos.zy : vPos.xy; ${many ? 'if (vBend > 500.0 && !flatY) m.x = vBend - 1000.0;' : ''} vec2 uvw = m / uTile.xy, fw = max(fwidth(uvw), 1e-5);
        uvw.x += 0.5 * mod(floor(uvw.y), 2.0) * (uTile.z < 2.5 ? uTile.z : 0.0);
        float row_ = 0.0; if (uTile.z > 6.5) { // 波浪邊的連鎖磚：每排錯半塊，紅、灰一帶一帶相間，中間夾幾塊深紅
          uvw.x += 0.5 * mod(floor(uvw.y), 2.0); float wav = abs(fract(uvw.x) - 0.5) * 4.0 - 1.0; uvw.y += 0.15 * clamp(wav * 2.2, -1.0, 1.0) * sign(fract(uvw.x * 0.5) - 0.5) * (1.0 - smoothstep(0.3, 0.75, fw.y)); row_ = floor(uvw.y);
        }
        vec2 cell = fract(uvw) - 0.5, edge = 0.5 - abs(cell), ln = 1.0 - smoothstep(vec2(0.03), vec2(0.03) + fw * 1.2, edge);
        ln *= min(vec2(1.0), 0.06 / (0.03 + 0.6 * fw)); // 縫在遠處會被畫寬，按比例減淡，整面牆的深淺才不會隨距離改變
        float fade = 1.0 - smoothstep(0.3, 0.75, max(fw.x, fw.y)), rnd = fract(sin(dot(floor(uvw), vec2(12.99, 78.23))) * 43758.5) - 0.5;
        gGrout = max(ln.x, ln.y) * fade * step(0.05, abs(uTile.w));
        diffuseColor.rgb *= (1.0 - gGrout * uTile.w) * (1.0 - 0.2 * max(uTile.w, 0.0) * (1.0 - fade)) * (1.0 + rnd * uVary.x * fade);
        vec2 nudge = vec2(0.0);
        if (uTile.z > 1.5 && uTile.z < 2.5) { // 樹籬與灌木：一片片大小、方向、深淺不一的葉子，葉間留暗縫
          float best = 9.0; vec2 pick = vec2(0.0), base = floor(uvw);
          for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) {
            vec2 g = base + vec2(i, j), r = fract(sin(vec2(dot(g, vec2(12.99, 78.23)), dot(g, vec2(39.35, 11.14)))) * 43758.5), o = g + r - uvw; float a = r.x * 6.2832, c = cos(a), s_ = sin(a);
            o = vec2(o.x * c + o.y * s_, (o.y * c - o.x * s_) * 1.6); float d = dot(o, o); if (d < best) { best = d; pick = r; }
          }
          float near_ = 1.0 - smoothstep(0.3, 1.1, max(fw.x, fw.y));
          diffuseColor.rgb *= mix(0.86, (0.72 + 0.62 * pick.y) * (1.0 - 0.6 * smoothstep(0.3, 0.95, sqrt(best))), near_); nudge = (pick.yx - 0.5) * 0.9 * near_;
        }
        if (uTile.z > 6.5) {
          float k = mod(row_, 5.0), far = smoothstep(0.7, 1.7, fw.y), pick = fract(sin(dot(floor(uvw), vec2(41.3, 17.9))) * 9631.7), band = step(2.5, k);
          vec3 tone = mix(mix(vec3(1.0), vec3(0.4, 0.42, 0.44), step(0.68, pick) * fade), mix(vec3(0.78, 2.3, 2.0), vec3(0.56, 1.7, 1.46), step(0.7, pick) * fade), band);
          diffuseColor.rgb *= mix(tone, vec3(0.77, 1.32, 1.22), far);
        } else if (uTile.z > 2.5) {
          float mm = max(fwidth(m.x), fwidth(m.y)), clear = 1.0 - smoothstep(0.004, 0.016, mm); vec2 thin = 1.0 - smoothstep(vec2(0.007 / uTile.xy), vec2(0.007 / uTile.xy) + fw, edge); float seam = max(thin.x, thin.y);
          if (uTile.z < 3.5) { // 格柵燈：三排燈管，前面是一格一格的反光片
            bool lay = vSize.x >= vSize.z; vec2 g = (lay ? vLoc.xz + vSize.xz * 0.5 : vLoc.zx + vSize.zx * 0.5), n = g / vec2(0.1, 0.2), f = abs(fract(n) - 0.5), w2 = max(fwidth(n), 1e-5);
            float fin = max(smoothstep(0.42 - w2.x, 0.42 + w2.x, f.x), smoothstep(0.45 - w2.y, 0.45 + w2.y, f.y)) * (1.0 - smoothstep(0.3, 0.9, max(w2.x, w2.y))), tube = 1.0 - smoothstep(0.06, 0.24, f.y);
            gGlow = mix(0.62, 1.5, tube) * (1.0 - 0.5 * fin); diffuseColor.rgb *= mix(0.8, 1.0, tube) * (1.0 - 0.35 * fin);
          } else if (uTile.z < 4.5) { // 格紋窗簾：直橫交織的深淺條，加上布的皺褶
            vec2 b = fract(uvw), dark = smoothstep(0.0, 0.03, b) * (1.0 - smoothstep(0.34, 0.37, b)), pale = smoothstep(0.62, 0.65, b) * (1.0 - smoothstep(0.7, 0.73, b));
            diffuseColor.rgb *= mix(vec3(0.95), (1.0 - 0.3 * dark.x) * (1.0 - 0.26 * dark.y) * (1.0 + 0.4 * pale.x) * (1.0 + 0.4 * pale.y) * vec3(1.12, 1.08, 1.06), fade);
            diffuseColor.rgb *= 0.84 + 0.16 * sin(m.x * 88.0 + sin(m.y * 2.0));
          } else if (uTile.z < 5.5) { // 磨石子：深淺石粒
            float a = texture2D(tGrain, m * 0.62).a, b = texture2D(tGrain, m.yx * 0.47 + 0.4).a;
            diffuseColor.rgb *= mix(1.0, (1.0 + 0.42 * smoothstep(0.6, 0.78, a)) * (1.0 - 0.45 * smoothstep(0.58, 0.74, b)), clear) * (1.0 - 0.35 * seam * fade) * (1.0 + rnd * 0.06);
          } else { // 礦纖天花板：細小的蟲蛀紋、輕鋼架細線
            diffuseColor.rgb *= 1.0 - 0.17 * clear * smoothstep(0.66, 0.8, texture2D(tGrain, m * vec2(0.4, 0.75)).a); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62), 0.75 * seam * fade);
          }
        }
        if (uFine > 0.5) {
          vec2 q = m * 0.9; bool turn = false;
          if (uMix.y > 0.0) { // 木紋沿著長邊走；一片一片錯開
            vec2 L = flatY ? vSize.xz : sideX ? vSize.zy : vSize.xy; turn = uVary.y > 0.5 ? L.y > L.x : uTile.y > uTile.x;
            q = (turn ? m.yx : m) * vec2(0.22, 2.6) + (uVary.y > 0.5 ? vec2(0.0) : vec2(rnd * 7.0, rnd * 3.0));
          }
          vec4 t = texture2D(tGrain, q), big = texture2D(tGrain, m * 0.11 + 0.37);
          float near = (1.0 - smoothstep(14.0, 40.0, vViewPosition.z)) * smoothstep(0.08, 0.4, abs(dot(normalize(vNormal), normalize(vViewPosition)))); // 遠處與斜看時淡出，避免拉成條紋
          diffuseColor.rgb *= 1.0 + (t.b - 0.5) * (uMix.x * 0.7 + uMix.y) * near + (big.b - 0.5) * uMix.x * (1.0 - smoothstep(35.0, 110.0, vViewPosition.z)) + (texture2D(tGrain, m * 3.7).a - 0.5) * uMix.z * near;
          gWear = (t.b - 0.5) * 0.25;
          vec2 slope = (t.rg - 0.5) * uMix.w * near; if (uMix.y > 0.0) slope = turn ? vec2(slope.g, slope.r * 0.1) : vec2(slope.r * 0.1, slope.g);
          nudge = -slope;
          vec2 lip = smoothstep(vec2(0.09), vec2(0.02), edge) * sign(cell) * fade * step(0.05, uTile.w) * step(uTile.xy, vec2(50.0)); nudge += lip * 0.32; // 磚縫旁的倒角
        }
        gBump = flatY ? vec3(nudge.x, 0.0, nudge.y) : sideX ? vec3(0.0, nudge.y, nudge.x) : vec3(nudge, 0.0);${many ? ' if (vBend > 500.0 && !flatY) { vec3 bn = normalize(vNor); gBump = vec3(bn.z * nudge.x, nudge.y, -bn.x * nudge.x); }' : ''}`);
      f = chunk(f, 'emissivemap_fragment', many ? 'totalEmissiveRadiance = gBase * (gFin.w - 10.0 * uVary.y) * gGlow;' : 'totalEmissiveRadiance *= gGlow;');
      if (many) f = chunk(f, 'metalnessmap_fragment', 'metalnessFactor = gFin.z;');
      f = chunk(f, 'roughnessmap_fragment', `${many ? 'roughnessFactor = gFin.y;' : ''} roughnessFactor = clamp(roughnessFactor + gWear + gGrout * 0.5, 0.05, 1.0);`);
      f = chunk(f, 'normal_fragment_maps', `
        if (uFine > 0.5) {
          vec3 add = gBump;
          if (uVary.y > 0.5 && vSize.x > 0.0 && max(vSize.x, max(vSize.y, vSize.z)) < 2.6) { // 小物件的邊緣磨圓，反光才會亮一條邊
            float r = min(0.014, 0.3 * min(vSize.x, min(vSize.y, vSize.z)));
            vec3 d = vSize * 0.5 - abs(vLoc), px = fwidth(vLoc); float pix = max(px.x, max(px.y, px.z));
            vec3 round_ = clamp(1.0 - d / max(r, pix), 0.0, 1.0) * sign(vLoc) * clamp(r / max(pix, 1e-5), 0.0, 1.0); vec3 face = step(d, vec3(1e-4));
            add += vRot * (round_ * (1.0 - face)) * 0.8;
          }
          normal = normalize(normal + (viewMatrix * vec4(add, 0.0)).xyz);
        }`);
      s.fragmentShader = relight(f);
    };
    mat.customProgramCacheKey = () => plain ? 'plain' : many ? 'uber' : 'surface';
    return mat;
  }
  return { lit, leaf, turf, surface, uber, finish, tick: t => { shared.uTime.value = t; }, setFine: on => { shared.uFine.value = on ? 1 : 0; } };
}

// ---- 後製：牆角與家具底下的暗影，再做色調壓縮 ----
export function createPost(renderer, camera) {
  const quad = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)));
  quad.frustumCulled = false; const stage = new THREE.Scene(), cam = new THREE.Camera(); stage.add(quad);
  const depth = new THREE.DepthTexture(1, 1, THREE.UnsignedIntType), target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4, depthTexture: depth });
  const shade = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  const vertexShader = 'varying vec2 uvS; void main() { uvS = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  const soft = shade.clone(), uniforms = { tSoft: { value: soft.texture }, lens: { value: new THREE.Vector2() }, tDepth: { value: depth }, tColor: { value: target.texture }, tAO: { value: shade.texture }, inv: { value: camera.projectionMatrixInverse }, px: { value: new THREE.Vector2() }, proj: { value: 1 } };
  const VIEW = 'varying vec2 uvS; uniform highp sampler2D tDepth; uniform mat4 inv; uniform vec2 px; vec3 at(vec2 p) { p = (floor(p / px) + 0.5) * px; vec4 q = inv * vec4(vec3(p, texture2D(tDepth, p).r) * 2.0 - 1.0, 1.0); return q.xyz / q.w; }', DEEP = 'uniform vec2 lens; float deep(vec2 p) { return lens.y / (texture2D(tDepth, (floor(p / px) + 0.5) * px).r * 2.0 - 1.0 + lens.x); }'; // deep：直接由深度換算距離，不必整個矩陣乘一次
  const ao = new THREE.ShaderMaterial({ uniforms, vertexShader, depthTest: false, depthWrite: false, fragmentShader: `${VIEW} uniform float proj;
    void main() {
      vec2 o0 = uvS + px * 0.25; vec3 p = at(o0); if (-p.z > 120.0) { gl_FragColor = vec4(1.0); return; }
      vec3 l = p - at(o0 - vec2(px.x, 0.0)), r = at(o0 + vec2(px.x, 0.0)) - p, d = p - at(o0 - vec2(0.0, px.y)), u = at(o0 + vec2(0.0, px.y)) - p; // 取樣一律對齊像素中心，牆面才不會有條紋
      vec3 n = normalize(cross(abs(l.z) < abs(r.z) ? l : r, abs(d.z) < abs(u.z) ? d : u));
      float R = max(0.55, -p.z * 0.035), turn = 6.2832 * fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.00584)))), sum = 0.0;
      float reach = min(0.5 * R * proj / -p.z, 0.16);
      for (int i = 0; i < 12; i++) {
        float k = (float(i) + 0.5) / 12.0, a = turn + float(i) * 2.39996; vec2 o = vec2(cos(a), sin(a)) * k * reach; o.x *= px.x / px.y;
        vec3 v = at(o0 + o) - p; float dd = dot(v, v), c = dot(v, n) - 0.012 - 0.002 * -p.z;
        sum += max(c, 0.0) / (sqrt(dd) + 0.02) * max(0.0, 1.0 - dd / (R * R));
      }
      gl_FragColor = vec4(vec3(clamp(1.0 - sum / 12.0 * 2.5, 0.0, 1.0)), 1.0);
    }` });
  // 暗影先在半解析度抹勻，最後放大時每個像素只要取四點
  const smooth = new THREE.ShaderMaterial({ uniforms, vertexShader, depthTest: false, depthWrite: false, fragmentShader: `${VIEW} ${DEEP} uniform sampler2D tAO;
    void main() {
      vec2 s = px * 2.0, o = uvS + px * 0.25; float z = deep(o), sum = 0.0, w = 0.0; if (z > 110.0) { gl_FragColor = vec4(1.0); return; }
      for (int i = -2; i <= 1; i++) for (int j = -2; j <= 1; j++) { vec2 q = uvS + vec2(i, j) * s; float k = 1e-3 + max(0.0, 1.0 - abs(deep(q + px * 0.25) - z) / (0.06 + z * 0.02)); sum += texture2D(tAO, q).r * k; w += k; }
      gl_FragColor = vec4(vec3(sum / w), 1.0);
    }` });
  const final = new THREE.ShaderMaterial({ uniforms, vertexShader, depthTest: false, depthWrite: false, fragmentShader: `${VIEW} ${DEEP} uniform sampler2D tColor, tSoft;
    void main() {
      vec4 c = texture2D(tColor, uvS); float z = deep(uvS), a = 1.0;
      if (z < 110.0) {
        vec2 s = px * 2.0, g = uvS / s - 0.5, b = floor(g), f = fract(g); float sum = 0.0, w = 0.0;
        for (int i = 0; i < 4; i++) { vec2 o = vec2(i & 1, i >> 1), q = (b + o + 0.5) * s, m = mix(1.0 - f, f, o); float k = (m.x * m.y + 0.02) * (1e-3 + max(0.0, 1.0 - abs(deep(q + px * 0.25) - z) / (0.06 + z * 0.02))); sum += texture2D(tSoft, q).r * k; w += k; }
        a = mix(sum / w, 1.0, smoothstep(50.0, 110.0, z));
      }
      gl_FragColor = vec4(c.rgb * mix(vec3(a), vec3(1.0), 0.08 * (1.0 - a)), 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  const pass = (mat, out) => { quad.material = mat; renderer.setRenderTarget(out); renderer.render(stage, cam); };
  return {
    size(w, h) { target.samples = w * h > 2.2e6 ? 2 : 4; target.setSize(w, h); // 解析度夠高時，邊緣平滑少取樣一點看不出差別
      for (const t of [shade, soft]) t.setSize(Math.ceil(w / 2), Math.ceil(h / 2)); uniforms.px.value.set(1 / w, 1 / h); },
    draw(scene) {
      renderer.setRenderTarget(target); renderer.render(scene, camera);
      uniforms.proj.value = camera.projectionMatrix.elements[5]; { const e = camera.projectionMatrix.elements; uniforms.lens.value.set(e[10], e[14]); } pass(ao, shade); pass(smooth, soft); pass(final, null);
    },
  };
}
