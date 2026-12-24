import { direction, average, floorPoint, wallHit, build, calibrate, drift, squareUp } from './geometry.js';

const $ = id => document.getElementById(id);
const KINDS = {
  corner: { name: '牆角', steps: ['對準牆角碰到地板的位置'] },
  ceiling: { name: '天花板', steps: ['對準牆面碰到天花板的位置'] },
  door: { name: '門', steps: ['對準門框左下角', '對準門框右上角'] },
  window: { name: '窗', steps: ['對準窗戶左下角', '對準窗戶右上角'] },
  item: { name: '物品', steps: ['對準物品底部碰到地板的位置'] },
  check: { name: '複查', steps: ['再對準一次第一個牆角'] },
  photo: { name: '拍照', steps: ['拍下牆面、桌椅或布置'] },
};
const KEY = 'room-scans';
let rooms = [];
try { rooms = JSON.parse(localStorage.getItem(KEY)) ?? []; } catch { /* 沒有可用的舊資料 */ }
if (!Array.isArray(rooms)) rooms = [];
let scan = { room: '', eye: 1.4, square: true, marks: [] }, photos = [], kind = 'corner', pending = [];
let samples = [], stream = null, unsent = false;

const fail = text => { $('error').textContent = text; $('error').hidden = false; };
const show = id => { for (const s of ['start', 'scan', 'result']) $(s).hidden = s !== id; scrollTo(0, 0); };
const save = () => { if (!rooms.includes(scan)) rooms.push(scan); try { localStorage.setItem(KEY, JSON.stringify(rooms)); } catch { /* 無痕模式不能儲存，仍可繼續掃描 */ } };

addEventListener('deviceorientation', e => {
  if (e.beta == null) return;
  const t = performance.now();
  samples.push({ t, dir: direction(e.alpha ?? 0, e.beta, e.gamma) });
  while (samples.length > 1 && t - samples[0].t > 500) samples.shift();
});
// 按按鈕會晃到手機，所以取按下之前 0.05–0.35 秒的平均
function aim() {
  const t = performance.now(), calm = samples.filter(s => t - s.t > 50 && t - s.t < 350), use = calm.length ? calm : samples.slice(-1);
  if (!use.length) return null;
  const dir = average(use.map(s => s.dir));
  const shake = Math.max(...use.map(s => Math.acos(Math.min(1, s.dir[0] * dir[0] + s.dir[1] * dir[1] + s.dir[2] * dir[2]))));
  return { dir, steady: shake < 0.02 }; // 約 1 度
}
// 準星下方即時顯示距離，方便判斷有沒有瞄對
setInterval(() => {
  if ($('scan').hidden) return;
  const a = aim(); let text = '';
  if (a) {
    const plan = build(scan), p = floorPoint(a.dir, scan.eye), hit = plan.corners.length > 2 ? wallHit(a.dir, plan.corners) : null;
    if ((kind === 'corner' || kind === 'item' || kind === 'check') && p) text = `${Math.hypot(...p).toFixed(1)} m`;
    else if (hit && kind !== 'photo') text = `離地 ${(scan.eye + hit.rise).toFixed(1)} m`;
  }
  $('far').textContent = text; $('aim').classList.toggle('steady', !!a?.steady);
}, 150);
let awake = null;
const stayAwake = async () => { try { awake = await navigator.wakeLock?.request('screen'); } catch { /* 不支援就算了 */ } };

async function openCamera() {
  stream?.getTracks().forEach(t => t.stop());
  stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } });
  $('video').srcObject = stream;
  await $('video').play();
}
const closeCamera = () => { awake?.release(); awake = null; stream?.getTracks().forEach(t => t.stop()); stream = null; };

async function begin() {
  $('error').hidden = true;
  if (!isSecureContext || !navigator.mediaDevices) return fail('需要用 https 網址開啟，才能使用相機。');
  try { // iPhone 必須在點擊當下要求角度感測器權限
    if (await globalThis.DeviceOrientationEvent?.requestPermission?.() === 'denied') return fail('沒有動作與方向的權限。請關掉這個分頁重新開啟，再按「允許」。');
  } catch { return fail('無法取得動作與方向的權限，請重新整理後再試一次。'); }
  try { await openCamera(); } catch { return fail('無法開啟相機。請在瀏覽器設定允許這個網站使用相機。'); }
  show('scan'); pick('corner'); stayAwake();
  setTimeout(() => { if (!samples.length && !$('scan').hidden) { closeCamera(); show('start'); fail('讀不到角度感測器。請改用手機或平板，並直接用 Safari 或 Chrome 開啟，不要從 LINE 裡面開。'); } }, 2500);
}
$('begin').onclick = () => {
  const cm = Number($('eye').value), room = $('room').value.trim();
  if (!room) { fail('請先輸入教室名稱。'); return $('room').focus(); }
  if (!(cm >= 60 && cm <= 220)) { fail('手機離地高度請輸入 60 到 220 公分。'); return $('eye').focus(); }
  if (rooms.some(s => s.room === room) && !confirm(`已經有「${room}」的紀錄，要重新掃描並取代嗎？`)) return;
  rooms = rooms.filter(s => s.room !== room);
  scan = { room, eye: cm / 100, square: true, marks: [] }; photos = []; unsent = false; $('back').hidden = $('stay').hidden = false;
  begin();
};

for (const [id, k] of Object.entries(KINDS)) {
  const b = document.createElement('button');
  b.textContent = k.name; b.dataset.kind = id; b.onclick = () => pick(id);
  $('kinds').append(b);
}
function pick(id) { kind = id; pending = []; refresh(); }
const count = id => id === 'photo' ? photos.length : scan.marks.filter(m => m.kind === id).length;
function refresh(message) {
  for (const b of $('kinds').children) { b.setAttribute('aria-pressed', b.dataset.kind === kind); const n = count(b.dataset.kind); b.textContent = KINDS[b.dataset.kind].name + (n ? ` ${n}` : ''); }
  const small = document.createElement('small');
  small.textContent = message ?? (kind === 'corner' ? `已標記 ${count('corner')} 個牆角` : `已完成 ${count(kind)} 個`);
  $('say').replaceChildren(KINDS[kind].steps[pending.length], small);
  $('mark').textContent = kind === 'photo' ? '拍照' : '標記';
  drawPlan($('mini'), true);
}

$('mark').onclick = async () => {
  if (kind === 'photo') return takePhoto();
  const a = aim();
  if (!a) return refresh('還沒讀到手機角度，請稍等一下');
  if (!a.steady) return refresh('手機在晃動，請拿穩再按一次');
  const { dir } = a;
  if (kind === 'check' && !count('corner')) return refresh('請先標記牆角');
  if (['corner', 'item', 'check'].includes(kind) && !floorPoint(dir, scan.eye)) return refresh('請把準星往下，對準地板');
  if (kind === 'ceiling' && dir[2] < 0) return refresh('請把準星往上，對準天花板');
  if (['ceiling', 'door', 'window'].includes(kind) && count('corner') < 3) return refresh('請先標記至少 3 個牆角');
  pending.push(dir.map(v => Math.round(v * 1e5) / 1e5));
  if (pending.length < KINDS[kind].steps.length) return refresh();
  const m = { kind, dirs: pending, t: Date.now() }; pending = [];
  if (kind === 'check') scan.marks = scan.marks.filter(q => q.kind !== 'check');
  if (kind === 'item') { m.label = prompt('這是什麼？例如：講桌、書櫃')?.trim(); if (!m.label) return refresh('沒有輸入名稱，未標記'); }
  scan.marks.push(m); unsent = true; navigator.vibrate?.(30);
  const last = build(scan).openings.at(-1);
  if ((kind === 'door' || kind === 'window') && last?.error) { scan.marks.pop(); return refresh(`${last.error}，請重新標記`); }
  save();
  if (kind === 'check') { const deg = Math.abs(drift(scan.marks)?.angle ?? 0) * 180 / Math.PI; return refresh(deg > 8 ? `差了 ${deg.toFixed(0)} 度，太多了。請確認是第一個牆角，或重新掃描` : `誤差 ${deg.toFixed(1)} 度，已自動修正`); }
  refresh();
};
$('undo').onclick = () => {
  if (pending.length) { pending = []; return refresh(); }
  if (kind === 'photo') { const p = photos.pop(); if (p) URL.revokeObjectURL(p.url); return refresh(); }
  const i = scan.marks.findLastIndex(m => m.kind === kind);
  if (i >= 0) scan.marks.splice(i, 1);
  save(); refresh();
};
async function takePhoto() {
  const v = $('video'), c = document.createElement('canvas');
  c.width = v.videoWidth; c.height = v.videoHeight;
  c.getContext('2d').drawImage(v, 0, 0);
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.86));
  if (!blob) return refresh('拍照失敗，請再按一次');
  photos.push({ blob, url: URL.createObjectURL(blob) }); unsent = true;
  refresh('已拍下');
}
$('done').onclick = () => {
  if (count('corner') < 3) { pick('corner'); return refresh('至少要標記 3 個牆角才能完成'); }
  closeCamera(); result();
};

// 平面圖：掃描者在中間，單位公尺
function drawPlan(canvas, mini) {
  const g = canvas.getContext('2d'), W = canvas.width, plan = build(scan), pts = plan.corners;
  g.fillStyle = mini ? '#f3eee2' : '#ffffff'; g.fillRect(0, 0, W, W);
  const all = [...pts, ...plan.items.map(i => [i.x, i.y]), [0, 0]], xs = all.map(p => p[0]), ys = all.map(p => p[1]);
  const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 2), k = W * (mini ? 0.78 : 0.64) / span;
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2;
  const at = ([x, y]) => [W / 2 + (x - cx) * k, W / 2 - (y - cy) * k], unit = W / 100;
  const text = (t, x, y, size, color) => { g.font = `700 ${size * unit}px "PingFang TC","Noto Sans TC",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(t, x, y); };
  if (pts.length) {
    g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...at(p))); if (pts.length > 2) g.closePath();
    g.fillStyle = '#e9e1cf'; if (pts.length > 2) g.fill();
    g.strokeStyle = '#26302e'; g.lineWidth = unit * (mini ? 2 : 1); g.lineJoin = 'round'; g.stroke();
  }
  for (const o of plan.openings) if (!o.error) {
    const a = pts[o.wall], b = pts[(o.wall + 1) % pts.length], L = plan.walls[o.wall], on = d => at([a[0] + (b[0] - a[0]) * d / L, a[1] + (b[1] - a[1]) * d / L]);
    g.beginPath(); g.moveTo(...on(o.from)); g.lineTo(...on(o.to)); g.strokeStyle = o.kind === 'door' ? '#e2902f' : '#3f8fd0'; g.lineWidth = unit * (mini ? 4 : 2.2); g.stroke();
  }
  for (const p of pts) { g.beginPath(); g.arc(...at(p), unit * (mini ? 3 : 1.3), 0, 7); g.fillStyle = '#a5452f'; g.fill(); }
  g.beginPath(); g.arc(...at([0, 0]), unit * (mini ? 3 : 1), 0, 7); g.strokeStyle = '#a5452f'; g.lineWidth = unit * 0.6; g.stroke();
  if (mini) return plan;
  for (const i of plan.items) { const [x, y] = at([i.x, i.y]); g.fillStyle = '#3f8f73'; g.fillRect(x - unit, y - unit, unit * 2, unit * 2); text(i.label, x, y + unit * 3, 2.6, '#26302e'); }
  pts.forEach((a, i) => { // 牆長寫在牆的外側
    const b = pts[(i + 1) % pts.length], [ax, ay] = at(a), [bx, by] = at(b), mx = (ax + bx) / 2, my = (ay + by) / 2;
    const mid = pts.reduce((s, p) => { const q = at(p); return [s[0] + q[0] / pts.length, s[1] + q[1] / pts.length]; }, [0, 0]);
    const L = Math.hypot(bx - ax, by - ay) || 1; let nx = (by - ay) / L, ny = -(bx - ax) / L; if ((mx - mid[0]) * nx + (my - mid[1]) * ny < 0) { nx = -nx; ny = -ny; }
    text(`${'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[i] ?? i + 1}  ${plan.walls[i].toFixed(2)} m`, mx + nx * unit * 8.5, my + ny * unit * 4.5, 3, '#a5452f');
  });
  text(`${scan.room}　約 ${plan.area} m²${plan.height ? `　高 ${plan.height} m` : ''}`, W / 2, unit * 5, 4, '#26302e');
  text('橘色：門　藍色：窗　圓圈：掃描位置', W / 2, W - unit * 4, 2.6, '#55605c');
  return plan;
}

function result() {
  show('result');
  const plan = drawPlan($('plan'));
  $('title').textContent = scan.room;
  $('summary').textContent = `約 ${plan.area} 平方公尺${plan.height ? `，天花板高約 ${plan.height} 公尺` : ''}，${plan.openings.filter(o => o.kind === 'door').length} 個門、${plan.openings.filter(o => o.kind === 'window').length} 扇窗。`;
  $('wall').replaceChildren(...plan.walls.map((w, i) => new Option(`${'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[i] ?? i + 1} 牆（量到 ${w.toFixed(2)}）`, i)));
  $('photoTitle').textContent = `照片（${photos.length} 張）`;
  $('photos').replaceChildren(...photos.map((p, i) => {
    const d = document.createElement('div'), img = new Image(), b = document.createElement('button');
    img.src = p.url; img.alt = `第 ${i + 1} 張照片`; b.textContent = '刪除'; b.setAttribute('aria-label', `刪除第 ${i + 1} 張照片`);
    b.onclick = () => { URL.revokeObjectURL(p.url); photos.splice(i, 1); result(); };
    d.append(img, b); return d;
  }));
  $('square').checked = scan.square;
  $('square').disabled = !squareUp(build({ ...scan, square: false }).corners);
  $('told').textContent = '';
}
$('square').onchange = e => { scan.square = e.target.checked; save(); result(); };
$('fix').onclick = () => {
  const real = Number($('actual').value), was = build(scan).walls[$('wall').value];
  if (!(real > 0.3 && real < 200)) { $('told').textContent = '請輸入實際長度，單位是公尺。'; return $('actual').focus(); }
  scan.eye = calibrate(scan.eye, was, real); $('actual').value = ''; unsent = true; save(); result(); $('told').textContent = '已校正。';
};
const data = s => JSON.stringify({ tool: 'room-scan/1', room: s.room, eye: Math.round(s.eye * 1000) / 1000, ...build(s) });
const copy = async (text, told) => { try { await navigator.clipboard.writeText(text); told.textContent = '已複製，可以直接貼到對話裡。'; } catch { prompt('請長按全選後複製', text); } };
$('copy').onclick = () => copy(data(scan), $('told'));
$('copyAll').onclick = () => copy(rooms.map(data).join('\n'), $('toldAll'));
$('share').onclick = async () => {
  const name = scan.room.replace(/[^\p{L}\p{N}]+/gu, '-');
  const png = await new Promise(r => $('plan').toBlob(r, 'image/png'));
  const files = [new File([png], `${name}-平面圖.png`, { type: 'image/png' }), ...photos.map((p, i) => new File([p.blob], `${name}-${i + 1}.jpg`, { type: 'image/jpeg' }))];
  if (navigator.canShare?.({ files })) {
    try { await navigator.share({ files, title: scan.room }); unsent = false; $('told').textContent = '已分享。'; return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  for (const f of files) { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); await new Promise(r => setTimeout(r, 250)); }
  unsent = false; $('told').textContent = '已下載。';
};
$('back').onclick = begin;
$('next').onclick = () => {
  if (unsent && !confirm('這一間還沒分享，要直接掃描下一間嗎？照片會被清除。')) return;
  photos.forEach(p => URL.revokeObjectURL(p.url)); photos = []; unsent = false; $('room').value = ''; listRooms(); show('start');
};
addEventListener('beforeunload', e => { if (unsent) e.preventDefault(); });

// 掃過的教室（只存尺寸，照片不會保留）
function listRooms() {
  $('saved').hidden = !rooms.length; $('toldAll').textContent = '';
  $('rooms').replaceChildren(...rooms.map(s => {
    const li = document.createElement('div'), open = document.createElement('button'), del = document.createElement('button');
    li.className = 'item'; open.textContent = s.room; del.textContent = '刪除'; del.setAttribute('aria-label', `刪除「${s.room}」`);
    open.onclick = () => { scan = s; photos = []; $('back').hidden = $('stay').hidden = true; result(); }; // 人已移動，不能接著標記
    del.onclick = () => { if (!confirm(`要刪除「${s.room}」的尺寸資料嗎？`)) return; rooms = rooms.filter(q => q !== s); localStorage.setItem(KEY, JSON.stringify(rooms)); listRooms(); };
    li.append(open, del); return li;
  }));
}
rooms = rooms.filter(s => s?.room && Array.isArray(s.marks) && s.marks.filter(m => m.kind === 'corner').length > 2);
listRooms();
