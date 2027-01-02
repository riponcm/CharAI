// The paint box: hand-cut edges, tapering lines, dry brush, folds. X is the canvas context being painted on.
// Every skin tone goes through PAL while a hand is painted. The hook sits on our own contexts only, never on the page's.
let PAL = null; const own = c => { if (c && !c._painted) { for (const p of ['fillStyle', 'strokeStyle']) { const d = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(c), p); if (!d || !d.set) continue; Object.defineProperty(c, p, { configurable: true, get() { return d.get.call(this); }, set(v) { d.set.call(this, PAL && typeof v === 'string' ? PAL(v) : v); } }); } Object.defineProperty(c, '_painted', { value: 1 }); } return c; };
let X; const TAU = Math.PI * 2;
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const lerp = (a, b, u) => a + (b - a) * u, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const n1 = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u) * 2 - 1; };
const hex = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const mix = (a, b, u) => { a = hex(a); b = hex(b); return '#' + a.map((v, i) => Math.round(lerp(v, b[i], u)).toString(16).padStart(2, '0')).join(''); };
const rgba = (c, a) => { const h = hex(c); return `rgba(${h[0]},${h[1]},${h[2]},${a})`; };
// points [x, y] are smooth, [x, y, 1] are corners -> a dense polyline
function trace(p, closed = true, step = 3) {
  const n = p.length, at = i => closed ? p[(i + n) % n] : p[clamp(i, 0, n - 1)], out = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), k = 1 / 5.2;
    const t1 = b[2] ? [(c[0] - b[0]) * .3, (c[1] - b[1]) * .3] : [(c[0] - a[0]) * k, (c[1] - a[1]) * k], t2 = c[2] ? [(c[0] - b[0]) * .3, (c[1] - b[1]) * .3] : [(d[0] - b[0]) * k, (d[1] - b[1]) * k];
    const m = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let j = 0; j < m; j++) { const u = j / m, v = 1 - u, x = q => v * v * v * b[q] + 3 * v * v * u * (b[q] + t1[q]) + 3 * v * u * u * (c[q] - t2[q]) + u * u * u * c[q]; out.push([x(0), x(1)]); }
  }
  if (!closed) out.push(p[n - 1].slice(0, 2));
  return out;
}
const area = q => q.reduce((s, a, i) => { const b = q[(i + 1) % q.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
function rough(q, amp, closed = true, s0 = 0) {   // hand-cut edge
  return q.map((a, i) => { const b = q[(i + 1) % q.length], c = q[(i - 1 + q.length) % q.length], dx = b[0] - c[0], dy = b[1] - c[1], d = Math.hypot(dx, dy) || 1, k = amp * (n1(i * .23 + s0) * .7 + n1(i * .9 + s0 * 3) * .3); return [a[0] - dy / d * k, a[1] + dx / d * k]; });
}
const path = q => { const P = new Path2D(); q.forEach((a, i) => i ? P.lineTo(a[0], a[1]) : P.moveTo(a[0], a[1])); P.closePath(); return P; };
let ids = 0;
function patch(p, col, amp = 2.2, a = 1) { X.save(); X.globalAlpha *= a; X.fillStyle = col; X.fill(path(rough(trace(p), amp, true, ++ids * 9.7))); X.restore(); }
// one swelling line: w = widest width; ends taper
function ink(p, w, col, o = {}) {
  const q = rough(trace(p, false, 2.5), o.wob === undefined ? .7 : o.wob, false, ++ids * 5.3), n = q.length, L = [], R = [];
  q.forEach((a, i) => { const b = q[Math.min(n - 1, i + 1)], c = q[Math.max(0, i - 1)], dx = b[0] - c[0], dy = b[1] - c[1], d = Math.hypot(dx, dy) || 1, u = i / (n - 1);
    const tp = (o.t0 === undefined ? .1 : o.t0), te = (o.t1 === undefined ? .1 : o.t1), pk = o.peak || .45, s = u < pk ? lerp(tp, 1, Math.pow(u / pk, .8)) : lerp(1, te, Math.pow((u - pk) / (1 - pk), 1.3)), k = w / 2 * s * (1 + .28 * n1(i * .17 + ids));
    L.push([a[0] - dy / d * k, a[1] + dx / d * k]); R.unshift([a[0] + dy / d * k, a[1] - dx / d * k]); });
  X.save(); X.globalAlpha *= o.a || 1; X.fillStyle = col; X.fill(path([...L, ...R])); X.restore();
}
// dry brush: many thin bristles with gaps along a path
function dry(p, w, col, a = .35, o = {}) {
  const q = trace(p, false, 4), n = q.length, N = Math.ceil(w / (o.gap || 2.1)); X.save(); X.strokeStyle = col; X.lineCap = 'round';
  for (let j = 0; j < N; j++) { const off = (j / (N - 1 || 1) - .5) * w, s = rnd() * 99; X.lineWidth = lerp(.7, 2.4, rnd()); X.globalAlpha = a * lerp(.35, 1, rnd()); let on = false; X.beginPath();
    for (let i = 0; i < n; i++) { const u = i / (n - 1), b = q[Math.min(n - 1, i + 1)], c = q[Math.max(0, i - 1)], d = Math.hypot(b[0] - c[0], b[1] - c[1]) || 1, nx = -(b[1] - c[1]) / d, ny = (b[0] - c[0]) / d;
      const show = n1(i * .16 + s) > lerp(-.75, .55, Math.pow(u, 1.5)) - (o.wet || 0) && u > hash(s) * .12, x = q[i][0] + nx * off, y = q[i][1] + ny * off; if (show) { on ? X.lineTo(x, y) : X.moveTo(x, y); } on = show; }
    X.stroke(); }
  X.restore();
}
// a painted form: base, patches clipped to it, brush grain, then a line that is heavy on the shadow side and breaks in the light
const LIGHT = [.62, -.78];
function form(p, o) {
  const q = rough(o.raw ? p : trace(p), o.amp === undefined ? 1.3 : o.amp, true, ++ids * 3.1), P = path(q), sg = Math.sign(area(q));
  X.save(); X.fillStyle = o.c; X.fill(P); X.clip(P);
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of q) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const dark = o.s || mix(o.c, '#2a1d3a', .42), lite = o.l || mix(o.c, '#fff0c8', .3);
  if (o.grain !== 0) { const A = (o.dir === undefined ? 80 : o.dir) * Math.PI / 180, W = Math.hypot(x1 - x0, y1 - y0), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, k = Math.max(2, Math.round((x1 - x0) * (y1 - y0) / 5200));
    for (let i = 0; i < Math.min(k, 26); i++) { const mx = lerp(x0, x1, rnd()), my = lerp(y0, y1, rnd()), l = W * lerp(.12, .3, rnd()), b = lerp(-14, 14, rnd()); dry([[mx - Math.cos(A) * l, my - Math.sin(A) * l], [mx + b, my], [mx + Math.cos(A) * l, my + Math.sin(A) * l]], lerp(12, 34, rnd()), rnd() < .5 ? mix(o.c, dark, .5) : mix(o.c, lite, .6), .2 * (o.grain || 1)); } }
  if (o.in) o.in(dark, lite);
  X.restore();
  if (o.w !== 0) { const w = o.w || 3.4, n = q.length, col = o.ink || mix(dark, '#17101f', .6), s = ++ids, K = [];
    for (let i = 0; i < n; i++) { const a = q[i], b = q[(i + 2) % n], c = q[(i - 2 + n) % n], dx = b[0] - c[0], dy = b[1] - c[1], d = Math.hypot(dx, dy) || 1, li = (dy * LIGHT[0] - dx * LIGHT[1]) / d * sg;
      K.push(o.skip && o.skip(a[0], a[1]) ? 0 : w * clamp(.66 - .6 * li + .3 * n1(i * .045 + s * 7), 0, 1.25)); }
    X.save(); X.strokeStyle = col; X.lineCap = 'round'; const m = i => { let t = 0; for (let j = -4; j < 5; j++) t += K[(i + j + n) % n]; return t / 9; };
    for (let i = 0; i < n; i++) { const k = m(i); if (k < .34) continue; const a = q[i], b = q[(i + 1) % n]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 14 && o.raw) continue; X.lineWidth = k * 1.3; X.beginPath(); X.moveTo(a[0], a[1]); X.lineTo(b[0], b[1]); X.stroke(); } X.restore(); }
  return P;
}
const at = (x, y, deg, s, f) => { X.save(); X.translate(x, y); X.rotate(deg * Math.PI / 180); X.scale(s, s); f(); X.restore(); };
// a tapering limb from centre points [x, y, radius]; round = rounded end
function limb(c, round = true, step = 3) {
  const q = trace(c.map(a => [a[0], a[1]]), false, step), n = q.length, m = c.length - 1, L = [], R = [], per = [];
  let k = 0; for (let i = 0; i < m; i++) { const cnt = Math.max(2, Math.ceil(Math.hypot(c[i + 1][0] - c[i][0], c[i + 1][1] - c[i][1]) / step)); for (let j = 0; j < cnt; j++) { const u = j / cnt, s = u * u * (3 - 2 * u); per[k++] = lerp(c[i][2], c[i + 1][2], s); } } per[k] = c[m][2];
  let ex, ey; q.forEach((a, i) => { const b = q[Math.min(n - 1, i + 1)], d0 = q[Math.max(0, i - 1)], dx = b[0] - d0[0], dy = b[1] - d0[1], d = Math.hypot(dx, dy) || 1, r = per[i]; L.push([a[0] - dy / d * r, a[1] + dx / d * r]); R.unshift([a[0] + dy / d * r, a[1] - dx / d * r]); ex = dx / d; ey = dy / d; });
  const cap = []; if (round) { const e = q[n - 1], r = per[k], a0 = Math.atan2(ex, -ey); const s = Math.atan2(L[n - 1][1] - e[1], L[n - 1][0] - e[0]); for (let j = 1; j < 9; j++) { const t = s - Math.PI * j / 9; cap.push([e[0] + Math.cos(t) * r, e[1] + Math.sin(t) * r]); } }
  return [...L, ...cap, ...R];
}
const glow = (x, y, r, c, a) => { const gr = X.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(c, a)); gr.addColorStop(1, rgba(c, 0)); X.fillStyle = gr; X.fillRect(x - r, y - r, 2 * r, 2 * r); };

// a cloth fold: a dark wedge that starts wide at a pinch and dies out, with a light edge beside it
const fold = (p, w, dark, lite) => { ink(p, w, dark, { t0: .75, t1: .02, peak: .12, wob: 1 }); if (lite) ink(p.map(a => [a[0] + w * .42, a[1] - w * .5]), w * .5, lite, { t0: .3, t1: .02, peak: .25, a: .75, wob: .8 }); };
