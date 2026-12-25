// 依實際出圖速度決定解析度比例。純計算，方便測試。
// 原則：變動越少越好。降了沒變快（例如裝置本來就鎖在 30 格）就還原並停手；升回去又變慢，也不再嘗試。
export const LOW = 0.55;
export const createPace = () => ({ scale: 1, before: 0, from: 1, wasted: 0, calm: 0, raised: false, done: false, slow: 0 });

// 每秒呼叫一次，fps 是這一秒的平均。回傳 'size'（解析度變了）、'plain'（改用流暢畫質）或 null
export function pace(p, fps, canPlain) {
  if (p.done) return canPlain && fps < 24 && ++p.slow > 3 ? (p.slow = 0, 'plain') : null;
  if (p.before) { // 上一次剛降過：看有沒有用
    const gain = fps / p.before; p.before = 0;
    if (gain < 1.06) { if (++p.wasted > 1) { p.done = true; p.scale = p.from; return 'size'; } } else { p.wasted = 0; p.from = p.scale; }
  }
  if (fps < 45) {
    p.calm = 0;
    if (p.raised) { p.done = true; p.scale = Math.max(LOW, p.scale / 1.12); return 'size'; }
    if (p.scale > LOW) { p.before = fps; p.scale = Math.max(LOW, p.scale * (fps < 28 ? 0.72 : 0.85)); return 'size'; }
    p.done = true; return null;
  }
  if (fps > 57 && p.scale < 1 && !p.raised && ++p.calm > 10) { p.calm = 0; p.raised = true; p.scale = Math.min(1, p.scale * 1.12); return 'size'; }
  return null;
}
