// 全校的柏油路面：每片路用一條封閉的外框描出來，直線接圓弧，整片同一個高度。
// 不要再用方塊拼路；要加寬或轉彎就改外框的點。點是 [x, z, 轉角半徑]。
export const ROAD_Y = 0.03;

// 前棟東側的轉彎線，路和旁邊的水泥走道共用
export const EAST_BEND = [[67.75, -7.9], [70.4, -4.88, 6]];

export const ROADS = {
  // 仁愛路、愛華路，以及從側門進來的西側車道與停車場
  outer: [[-80, -56], [200, -56], [200, -44], [104, -44, 8], [104, 95, 99], [101.5, 112, 99], [92, 128, 99], [80, 140, 99], [64, 149, 99], [46, 151, 99], [-80, 151], [-80, 139],
    [46, 139, 99], [58, 136.5, 99], [70, 129.5, 99], [80, 119, 99], [87, 107, 99], [90, 95, 99], [90, -44, 8], [13, -44, 3], [13, -35.8], [11.4, -34], [-14, -34], [-14, -44, 3],
    [-65, -44, 3], [-65, -31, 4], [-16, -31], [-16, -24], [-65.4, -24, 5], [-65.4, 41], [-71.2, 41], [-71.2, -26, 99], [-72, -36, 99], [-72, -44, 3], [-80, -44]],
  // 正門廣場往東，彎過 AI 中心到前棟東側，接羽球館旁的練習場，再往南到廚房
  inner: [[13.5, -28.6], [57.42, -28.9, 9], [77.1, -9.92, 5], [77.1, 47, 30], [77.6, 62.5], [82.4, 62.5], [82.1, 90, 99], [77.8, 107.3, 99], [69.3, 121.7, 99], [59.6, 130.7, 20], [54, 133.8], [40, 133.8], [40, 83.4], [71.2, 83.4], [71.2, 62.5], [73.4, 62.5],
    [73.4, 47, 4], [60.5, 47], [60.5, 20], [21, 20], [21, 13.18], [70.4, 13.18], EAST_BEND[1], [54.3, -23.2, 12], [13.5, -22.9]],
};

// 把轉角換成圓弧；半徑太大時縮到兩邊放得下
export function rounded(points) {
  const n = points.length, out = [];
  points.forEach(([x, z, r = 0], i) => {
    const a = points[(i + n - 1) % n], b = points[(i + 1) % n], la = Math.hypot(a[0] - x, a[1] - z), lb = Math.hypot(b[0] - x, b[1] - z);
    const u = [(a[0] - x) / la, (a[1] - z) / la], v = [(b[0] - x) / lb, (b[1] - z) / lb], half = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1]))) / 2;
    if (!r || half > 1.569) return out.push([x, z]);
    const cut = Math.min(r / Math.tan(half), la * 0.49, lb * 0.49), R = cut * Math.tan(half), m = Math.hypot(u[0] + v[0], u[1] + v[1]), far = R / Math.sin(half);
    const c = [x + (u[0] + v[0]) / m * far, z + (u[1] + v[1]) / m * far], p = [x + u[0] * cut, z + u[1] * cut], q = [x + v[0] * cut, z + v[1] * cut];
    const s = Math.atan2(p[1] - c[1], p[0] - c[0]); let turn = Math.atan2(q[1] - c[1], q[0] - c[0]) - s; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    const k = Math.max(2, Math.ceil(Math.abs(turn) / 0.07)); for (let j = 0; j <= k; j++) out.push([c[0] + R * Math.cos(s + turn * j / k), c[1] + R * Math.sin(s + turn * j / k)]);
  });
  return out;
}

const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
export const area = P => P.reduce((t, p, i) => { const q = P[(i + 1) % P.length]; return t + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;

// 切成三角形（剪耳法），三角形之間共用頂點，不會有縫
export function triangles(outline) {
  const P = area(outline) > 0 ? outline.slice() : outline.slice().reverse(), out = [];
  while (P.length > 3) {
    let best = -1, score = -1;
    for (let i = 0; i < P.length; i++) {
      const a = P[(i + P.length - 1) % P.length], b = P[i], c = P[(i + 1) % P.length], w = cross(a, b, c);
      if (w < -1e-9) continue;
      if (w > 1e-9 && P.some(p => p !== a && p !== b && p !== c && cross(a, b, p) >= -1e-9 && cross(b, c, p) >= -1e-9 && cross(c, a, p) >= -1e-9)) continue;
      const fit = w <= 1e-9 ? 9 : w / (Math.hypot(a[0] - b[0], a[1] - b[1]) ** 2 + Math.hypot(b[0] - c[0], b[1] - c[1]) ** 2 + Math.hypot(a[0] - c[0], a[1] - c[1]) ** 2); // 先剪比較胖的，避免細長三角形
      if (fit > score) { score = fit; best = i; }
    }
    if (best < 0) throw new Error('外框自己交叉了');
    const n = P.length, t = [P[(best + n - 1) % n], P[best], P[(best + 1) % n]]; if (cross(...t) > 1e-9) out.push(t);
    P.splice(best, 1);
  }
  out.push(P); return out;
}

// 一片平整的地面；flat：只有上面，沒有側面
export const sheet = (polys, color, points, y) => { for (const t of triangles(rounded(points))) polys.push({ color, points: t.reverse(), y0: y - 0.1, y1: y, flat: true }); };
export const buildRoads = polys => { for (const outline of Object.values(ROADS)) sheet(polys, 'asphalt', outline, ROAD_Y); };
