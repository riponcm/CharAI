// Drawing helpers: smooth curves, tapered shapes, ink. No image files anywhere.
const INK = '#14121F';
let g, L = 5.5;                                   // L = visible ink width in world px
const lerp = (a, b, t) => a + (b - a) * t, mix = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)], RAD = Math.PI / 180;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], len = v => Math.hypot(v[0], v[1]), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);
// The sums below are written out by hand, without small lists in between: they run tens of thousands of times for one picture. Every number stays the same as in the short form with cr()
const STEPS = {}, steps = n => STEPS[n] || (STEPS[n] = { a: Float64Array.from({ length: n }, (_, k) => k / n), c: Float64Array.from({ length: n }, (_, k) => (k / n) ** 3) });
function sample(pts, closed, n = 14) {          // Catmull-Rom through points of any size (x, y, r)
  const N = pts.length, M = closed ? N : N - 1, { a: T, c: T3 } = steps(n); if (M < 1) return closed ? [] : [pts[N - 1]]; const o = new Array(M * n + (closed ? 0 : 1)); let m = 0;
  for (let i = 0; i < M; i++) { const a = closed ? pts[(i - 1 + N) % N] : pts[i ? i - 1 : 0], b = pts[i], c = closed ? pts[(i + 1) % N] : pts[i + 1], d = closed ? pts[(i + 2) % N] : pts[i + 2 < N ? i + 2 : N - 1], D = b.length;
    if (D !== 2 && D !== 3) { for (let k = 0; k < n; k++) o[m++] = b.map((_, j) => cr(a[j], b[j], c[j], d[j], k / n)); continue; }
    const x0 = 2 * b[0], x1 = c[0] - a[0], x2 = 2 * a[0] - 5 * b[0] + 4 * c[0] - d[0], x3 = 3 * b[0] - a[0] - 3 * c[0] + d[0], y0 = 2 * b[1], y1 = c[1] - a[1], y2 = 2 * a[1] - 5 * b[1] + 4 * c[1] - d[1], y3 = 3 * b[1] - a[1] - 3 * c[1] + d[1];
    if (D === 2) for (let k = 0; k < n; k++) { const t = T[k], u = T3[k]; o[m++] = [.5 * (x0 + x1 * t + x2 * t * t + x3 * u), .5 * (y0 + y1 * t + y2 * t * t + y3 * u)]; }
    else { const r0 = 2 * b[2], r1 = c[2] - a[2], r2 = 2 * a[2] - 5 * b[2] + 4 * c[2] - d[2], r3 = 3 * b[2] - a[2] - 3 * c[2] + d[2]; for (let k = 0; k < n; k++) { const t = T[k], u = T3[k]; o[m++] = [.5 * (x0 + x1 * t + x2 * t * t + x3 * u), .5 * (y0 + y1 * t + y2 * t * t + y3 * u), .5 * (r0 + r1 * t + r2 * t * t + r3 * u)]; } } }
  if (!closed) o[m] = pts[N - 1]; return o;
}
function poly(p, closed = true) { const q = new Path2D(), n = p.length; if (n) q.moveTo(p[0][0], p[0][1]); for (let i = 1; i < n; i++) q.lineTo(p[i][0], p[i][1]); if (closed) q.closePath(); return q; }
// DET = how many pixels one unit has on the picture, set only while somebody with the new body is drawn. Then a curve gets as many points as the eye can see:
// the corners stay within a tenth of a pixel of the true curve. 0 = always the same number of points, as in every older picture
let DET = 0; const TOL = .1, segs = (x2, x3, y2, y3, max) => { const a = x2 + 3 * x3, b = y2 + 3 * y3, n = Math.ceil(Math.sqrt(Math.sqrt(Math.max(x2 * x2 + y2 * y2, a * a + b * b)) * DET / (8 * TOL))); return n < 1 ? 1 : n < max ? n : max; };
const arcs = r => { r *= DET; return r < .3 ? 1.6 : Math.acos(1 - TOL / Math.max(r, .11)) * 2; };      // the largest step on a round end, in radians
function trace(pts, closed, max) { const q = new Path2D(), N = pts.length, M = closed ? N : N - 1; if (!N) return q; q.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < M; i++) { const a = closed ? pts[(i - 1 + N) % N] : pts[i ? i - 1 : 0], b = pts[i], c = closed ? pts[(i + 1) % N] : pts[i + 1], d = closed ? pts[(i + 2) % N] : pts[i + 2 < N ? i + 2 : N - 1];
    const x0 = 2 * b[0], x1 = c[0] - a[0], x2 = 2 * a[0] - 5 * b[0] + 4 * c[0] - d[0], x3 = 3 * b[0] - a[0] - 3 * c[0] + d[0], y0 = 2 * b[1], y1 = c[1] - a[1], y2 = 2 * a[1] - 5 * b[1] + 4 * c[1] - d[1], y3 = 3 * b[1] - a[1] - 3 * c[1] + d[1], n = segs(x2, x3, y2, y3, max);
    for (let k = 1; k < n; k++) { const t = k / n; q.lineTo(.5 * (x0 + t * (x1 + t * (x2 + t * x3))), .5 * (y0 + t * (y1 + t * (y2 + t * y3)))); } if (!closed || i < M - 1) q.lineTo(c[0], c[1]); }
  if (closed) q.closePath(); return q; }
const blob = pts => DET ? trace(pts, true, 14) : poly(sample(pts, true)), curve = pts => DET ? trace(pts, false, 14) : poly(sample(pts, false), false);
const ell = (x, y, rx, ry = rx, a = 0) => { const p = new Path2D(); p.ellipse(x, y, Math.abs(rx), Math.abs(ry), a, 0, 7); return p; };
// tapered limb through [x, y, r]; flat ends for sleeves and trouser hems
// the same skin with as many points as needed: radius(t) gives another width along the line (t = 0..1), otherwise the third number of the points is the width
function tubeD(pts, o, radius, least = 1) {
  const N = pts.length, A = [], B = [], path = new Path2D(); let t = 0, t0 = 0;
  const put = (x, y, r, dx, dy) => { r = Math.max(r, .01); const l = Math.sqrt(dx * dx + dy * dy); let nx, ny; if (l > 1e-9) { nx = dy / l * r; ny = dx / l * r; t = Math.atan2(dy, dx); } else { nx = Math.sin(t) * r; ny = Math.cos(t) * r; } if (!A.length) { t0 = t; path.moveTo(x + nx, y - ny); } else path.lineTo(x + nx, y - ny); A.push([x + nx, y - ny]); B.push([x - nx, y + ny]); };
  for (let i = 0; i < N - 1; i++) { const a = pts[i ? i - 1 : 0], b = pts[i], c = pts[i + 1], d = pts[i + 2 < N ? i + 2 : N - 1];
    const x0 = 2 * b[0], x1 = c[0] - a[0], x2 = 2 * a[0] - 5 * b[0] + 4 * c[0] - d[0], x3 = 3 * b[0] - a[0] - 3 * c[0] + d[0], y0 = 2 * b[1], y1 = c[1] - a[1], y2 = 2 * a[1] - 5 * b[1] + 4 * c[1] - d[1], y3 = 3 * b[1] - a[1] - 3 * c[1] + d[1]; let n = segs(x2, x3, y2, y3, 16), r0 = 0, r1 = 0, r2 = 0, r3 = 0;
    if (radius) n = Math.max(n, least); else { r0 = 2 * b[2]; r1 = c[2] - a[2]; r2 = 2 * a[2] - 5 * b[2] + 4 * c[2] - d[2]; r3 = 3 * b[2] - a[2] - 3 * c[2] + d[2]; const ux = x1, uy = y1, vx = x1 + 2 * x2 + 3 * x3, vy = y1 + 2 * y2 + 3 * y3, turn = Math.abs(Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy)); n = Math.max(n, segs(r2, r3, 0, 0, 16), Math.min(16, Math.ceil(turn / arcs(Math.max(b[2], c[2]))))); }
    for (let k = i ? 1 : 0; k <= n; k++) { const u = k / n; put(.5 * (x0 + u * (x1 + u * (x2 + u * x3))), .5 * (y0 + u * (y1 + u * (y2 + u * y3))), radius ? radius((i + u) / (N - 1)) : .5 * (r0 + u * (r1 + u * (r2 + u * r3))), x1 + u * (2 * x2 + u * 3 * x3), y1 + u * (2 * y2 + u * 3 * y3)); } }
  const e = A.length - 1, cap = (p, q, s) => { const r = Math.max(.01, Math.hypot(p[0] - q[0], p[1] - q[1]) / 2), x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2, n = Math.min(12, Math.ceil(Math.PI / arcs(r))); for (let k = 1; k < n; k++) { const a = s + Math.PI * k / n; path.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } };
  if (!o.flat1) cap(A[e], B[e], t - Math.PI / 2); for (let i = e; i >= 0; i--) path.lineTo(B[i][0], B[i][1]); if (!o.flat0) cap(A[0], B[0], t0 + Math.PI / 2); path.closePath();
  path.hem = [A[e], B[e]]; path.dir = t; path.A = A; path.B = B; return path;
}
function tube(pts, o = {}) { if (DET && pts.length > 1) return tubeD(pts, o);
  const c = sample(pts, false, 16), e = c.length - 1, A = new Array(e + 1), B = new Array(e + 1), path = new Path2D(); let t0 = 0, t = 0;
  for (let i = 0; i <= e; i++) { const p = c[i], a = c[i ? i - 1 : 0], b = c[i < e ? i + 1 : e], r = Math.max(p[2], .01); t = Math.atan2(b[1] - a[1], b[0] - a[0]); if (!i) t0 = t; const x = Math.sin(t) * r, y = Math.cos(t) * r, u = p[0] + x, v = p[1] - y; A[i] = [u, v]; B[i] = [p[0] - x, p[1] + y]; if (i) path.lineTo(u, v); else path.moveTo(u, v); }
  const cap = (p, s) => { for (let k = 1; k < 12; k++) { const a = s + Math.PI * k / 12; path.lineTo(p[0] + Math.cos(a) * p[2], p[1] + Math.sin(a) * p[2]); } };
  if (!o.flat1) cap(c[e], t - Math.PI / 2); for (let i = e; i >= 0; i--) path.lineTo(B[i][0], B[i][1]); if (!o.flat0) cap(c[0], t0 + Math.PI / 2); path.closePath();
  path.hem = [A[e], B[e]]; path.dir = t; path.A = A; path.B = B; return path;
}
// the skin stretched round the first n points of HX, HY goes into the path as one closed piece
const HX = new Float64Array(1024), HY = new Float64Array(1024), HO = new Int32Array(1024), HS = new Int32Array(1024);
function hullTo(path, n) {
  for (let i = 0; i < n; i++) { const x = HX[i], y = HY[i]; let j = i; while (j > 0) { const k = HO[j - 1]; if (HX[k] > x || HX[k] === x && HY[k] > y) { HO[j] = k; j--; } else break; } HO[j] = i; }
  let first = true; for (let way = 0; way < 2; way++) { let h = 0; for (let i = 0; i < n; i++) { const v = HO[way ? n - 1 - i : i], x = HX[v], y = HY[v]; while (h > 1) { const a = HS[h - 2], b = HS[h - 1]; if ((HX[b] - HX[a]) * (y - HY[a]) - (HY[b] - HY[a]) * (x - HX[a]) <= 0) h--; else break; } HS[h++] = v; }
    for (let i = 0; i < h - 1; i++) { const v = HS[i]; if (first) { path.moveTo(HX[v], HY[v]); first = false; } else path.lineTo(HX[v], HY[v]); } }
  path.closePath(); return path;
}
const line = (p, w = L, c = INK) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(p); };
const fill = (p, c) => { g.fillStyle = c; g.fill(p); };
const under = (ps, w = L) => ps.forEach(p => line(p, 2 * w));                      // ink outside a merged form
const shape = (p, c, w = L) => { under([].concat(p), w);[].concat(p).forEach(q => fill(q, c)); };
// brush line that starts and ends thin
const ink = (pts, w = L, c = INK, a = .15, b = .15) => { if (DET && pts.length > 1) { fill(tubeD(pts, {}, t => w / 2 * ((t < .5 ? a : b) + (1 - (t < .5 ? a : b)) * Math.sin(Math.PI * Math.min(t, 1)) ** .6), Math.ceil(Math.max(4, Math.min(14, 2.6 * Math.sqrt(w * DET) + 2)) / (pts.length - 1))), c); return; } const s = sample(pts, false, 10), n = s.length - 1, q = []; for (let i = 0; i <= n; i++) if (i % 3 === 0 || i === n) q.push(s[i]); const m = q.length - 1; for (let i = 0; i <= m; i++) { const t = i / m, p = q[i]; q[i] = [p[0], p[1], w / 2 * lerp(t < .5 ? a : b, 1, Math.sin(Math.PI * t) ** .6)]; } fill(tube(q), c); };
const inside = (clip, no, f) => { g.save(); if (clip) g.clip(clip); if (no) { const p = new Path2D(); p.rect(-9999, -9999, 29999, 29999); [].concat(no).forEach(n => p.addPath(n)); g.clip(p, 'evenodd'); } f(); g.restore(); };
const place = (x, y, a, sx, sy, f) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(sx, sy); const k = L; L = k / Math.abs(Math.sqrt(Math.abs(sx * sy))); f(); L = k; g.restore(); };
