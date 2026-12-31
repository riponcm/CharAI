// Drawing helpers: smooth curves, tapered shapes, ink. No image files anywhere.
const INK = '#14121F';
let g, L = 5.5;                                   // L = visible ink width in world px
const lerp = (a, b, t) => a + (b - a) * t, mix = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)], RAD = Math.PI / 180;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], len = v => Math.hypot(v[0], v[1]), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);
function sample(pts, closed, n = 14) {          // Catmull-Rom through points of any size (x, y, r)
  const N = pts.length, at = i => closed ? pts[(i + N) % N] : pts[clamp(i, 0, N - 1)], o = [];
  for (let i = 0; i < (closed ? N : N - 1); i++) for (let k = 0; k < n; k++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; o.push(b.map((_, j) => cr(a[j], b[j], c[j], d[j], k / n))); }
  if (!closed) o.push(pts[N - 1]); return o;
}
function poly(p, closed = true) { const q = new Path2D(); p.forEach((v, i) => i ? q.lineTo(v[0], v[1]) : q.moveTo(v[0], v[1])); if (closed) q.closePath(); return q; }
const blob = pts => poly(sample(pts, true)), curve = pts => poly(sample(pts, false), false);
const ell = (x, y, rx, ry = rx, a = 0) => { const p = new Path2D(); p.ellipse(x, y, Math.abs(rx), Math.abs(ry), a, 0, 7); return p; };
// tapered limb through [x, y, r]; flat ends for sleeves and trouser hems
function tube(pts, o = {}) {
  const c = sample(pts, false, 16), A = [], B = [], ang = [];
  c.forEach((p, i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], t = Math.atan2(b[1] - a[1], b[0] - a[0]); ang.push(t); const r = Math.max(p[2], .01); A.push([p[0] + Math.sin(t) * r, p[1] - Math.cos(t) * r]); B.push([p[0] - Math.sin(t) * r, p[1] + Math.cos(t) * r]); });
  const cap = (p, t0, d) => { const o = []; for (let k = 1; k < 12; k++) { const a = t0 + d * Math.PI * k / 12; o.push([p[0] + Math.cos(a) * p[2], p[1] + Math.sin(a) * p[2]]); } return o; };
  const e = c.length - 1, end = o.flat1 ? [] : cap(c[e], ang[e] - Math.PI / 2, 1), start = o.flat0 ? [] : cap(c[0], ang[0] + Math.PI / 2, 1);
  const path = poly([...A, ...end, ...B.slice().reverse(), ...start]); path.hem = [A[e], B[e]]; path.dir = ang[e]; path.A = A; path.B = B; return path;
}
const line = (p, w = L, c = INK) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(p); };
const fill = (p, c) => { g.fillStyle = c; g.fill(p); };
const under = (ps, w = L) => ps.forEach(p => line(p, 2 * w));                      // ink outside a merged form
const shape = (p, c, w = L) => { under([].concat(p), w);[].concat(p).forEach(q => fill(q, c)); };
// brush line that starts and ends thin
const ink = (pts, w = L, c = INK, a = .15, b = .15) => { const s = sample(pts, false, 10), n = s.length - 1; fill(tube(s.filter((_, i) => i % 3 === 0 || i === n).map((p, i, q) => { const t = i / (q.length - 1); return [p[0], p[1], w / 2 * lerp(t < .5 ? a : b, 1, Math.sin(Math.PI * t) ** .6)]; })), c); };
const inside = (clip, no, f) => { g.save(); if (clip) g.clip(clip); if (no) { const p = new Path2D(); p.rect(-9999, -9999, 29999, 29999); [].concat(no).forEach(n => p.addPath(n)); g.clip(p, 'evenodd'); } f(); g.restore(); };
const place = (x, y, a, sx, sy, f) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(sx, sy); const k = L; L = k / Math.abs(Math.sqrt(Math.abs(sx * sy))); f(); L = k; g.restore(); };
