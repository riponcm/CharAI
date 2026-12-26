// Built by tools/human.cjs from src-human/. Edit those files, not this one.
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(() => require('./rig.js')); else root.CharBody = factory(() => root.CharRig); })(typeof self !== 'undefined' ? self : this, function (CharRigRef) {
'use strict';
// ===== 1-svg.js =====
// Writes SVG text through the few canvas calls the drawing code uses.
const F1 = v => { const r = Math.round(v * 10) / 10; return Object.is(r, -0) ? 0 : r; };
class SvgPath {
  constructor() { this.d = ''; this.bb = null; }
  moveTo(x, y) { this.d += 'M' + F1(x) + ' ' + F1(y); } lineTo(x, y) { this.d += 'L' + F1(x) + ' ' + F1(y); } closePath() { this.d += 'Z'; }
  bezierCurveTo(a, b, c, e, x, y) { this.d += 'C' + F1(a) + ' ' + F1(b) + ' ' + F1(c) + ' ' + F1(e) + ' ' + F1(x) + ' ' + F1(y); }
  rect(x, y, w, h) { this.d += `M${F1(x)} ${F1(y)}h${F1(w)}v${F1(h)}h${F1(-w)}Z`; }
  arc(x, y, r) { this.ellipse(x, y, r, r, 0); }
  ellipse(x, y, a, b, r) { const c = Math.cos(r) * a, s = Math.sin(r) * a, R = F1(r * 180 / Math.PI), e = `A${F1(a)} ${F1(b)} ${R} 1 1 `; this.d += `M${F1(x + c)} ${F1(y + s)}${e}${F1(x - c)} ${F1(y - s)}${e}${F1(x + c)} ${F1(y + s)}Z`; }
  addPath(p) { this.d += p.d; }
}
class SvgCtx {
  constructor(prefix = 'c') { this.pre = prefix; this.n = 0; this.reset(); }
  reset() { this.o = []; this.n = 0; this.st = []; this.s = { fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, globalAlpha: 1, globalCompositeOperation: 'source-over', open: 0 }; }
  id() { return this.pre + (this.n++); }
  save() { this.st.push(this.s); this.s = { ...this.s, open: 0 }; }
  restore() { if (this.s.open) this.o.push('</g>'.repeat(this.s.open)); this.s = this.st.pop(); }
  grp(a) { this.o.push('<g ' + a + '>'); this.s.open++; }
  translate(x, y) { this.grp(`transform="translate(${F1(x)} ${F1(y)})"`); } scale(x, y) { this.grp(`transform="scale(${x.toFixed(4)} ${y.toFixed(4)})"`); } rotate(a) { this.grp(`transform="rotate(${(a * 180 / Math.PI).toFixed(2)})"`); }
  clip(p, rule) { const i = this.id(); this.o.push(`<clipPath id="${i}"><path d="${p.d}"${rule === 'evenodd' ? ' clip-rule="evenodd"' : ''}/></clipPath>`); this.grp(`clip-path="url(#${i})"`); }
  op() { return (this.s.globalAlpha < 1 ? ` opacity="${this.s.globalAlpha.toFixed(2)}"` : '') + (this.s.globalCompositeOperation === 'multiply' ? ' style="mix-blend-mode:multiply"' : ''); }
  paint(v) { if (typeof v === 'string') return v; const i = this.id(); this.o.push(v.kind === 'l' ? `<linearGradient id="${i}" gradientUnits="userSpaceOnUse" x1="${F1(v.a[0])}" y1="${F1(v.a[1])}" x2="${F1(v.a[2])}" y2="${F1(v.a[3])}">` : `<radialGradient id="${i}" gradientUnits="userSpaceOnUse" cx="${F1(v.a[3])}" cy="${F1(v.a[4])}" r="${F1(v.a[5])}">`, ...v.stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`), v.kind === 'l' ? '</linearGradient>' : '</radialGradient>'); return `url(#${i})`; }
  createLinearGradient(...a) { return { kind: 'l', a, stops: [], addColorStop(o, c) { this.stops.push([o, c]); } }; } createRadialGradient(...a) { return { kind: 'r', a, stops: [], addColorStop(o, c) { this.stops.push([o, c]); } }; }
  fill(p) { const f = this.paint(this.s.fillStyle); this.o.push(`<path d="${p.d}" fill="${f}"${this.op()}/>`); }
  fillRect(x, y, w, h) { const f = this.paint(this.s.fillStyle); this.o.push(`<rect x="${F1(x)}" y="${F1(y)}" width="${F1(w)}" height="${F1(h)}" fill="${f}"${this.op()}/>`); }
  stroke(p) { this.o.push(`<path d="${p.d}" fill="none" stroke="${this.s.strokeStyle}" stroke-width="${F1(this.s.lineWidth)}" stroke-linejoin="round" stroke-linecap="round"${this.op()}/>`); }
  toString() { return this.o.join(''); }
}
for (const k of ['fillStyle', 'strokeStyle', 'lineWidth', 'globalAlpha', 'globalCompositeOperation', 'lineJoin', 'lineCap', 'filter']) Object.defineProperty(SvgCtx.prototype, k, { get() { return this.s[k]; }, set(v) { this.s[k] = v; } });
const clear = c => /rgba\([^)]*,\s*0\)$/.test(c || '');
// same result as kit.js form(): merged ink, fill, then shade and rim as "the form minus itself moved"
function svgForm(paths, o) {
  const lw = o.lw === undefined ? 3.4 : o.lw, s = o.sh === undefined ? 16 : o.sh, d = paths.map(p => `<path d="${p.d}"/>`).join(''), id = g.id(), P = [], q = LX;
  if (o.shade && s) P.push([o.shade, s * q, -s * 0.55, s * 0.12, 1]); if (o.shade2 && s) P.push([o.shade2, s * 0.42 * q, -s * 0.3, s * 0.3, 0.75]); if (o.rim) P.push([o.rim, -(o.rw || 3.4) * q, (o.rw || 3.4) * 0.55, 0.5, 1]);
  const ghost = clear(o.fill); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of paths) if (p.bb) { x0 = Math.min(x0, p.bb[0]); y0 = Math.min(y0, p.bb[1]); x1 = Math.max(x1, p.bb[2]); y1 = Math.max(y1, p.bb[3]); }
  let f = ''; if (P.length) f = `<filter id="${id}f" filterUnits="userSpaceOnUse" x="${F1(x0 - 2)}" y="${F1(y0 - 2)}" width="${F1(x1 - x0 + 4)}" height="${F1(y1 - y0 + 4)}" color-interpolation-filters="sRGB">` + P.map(([c, dx, dy, b, a], i) => `<feOffset in="SourceAlpha" dx="${F1(dx)}" dy="${F1(dy)}" result="o${i}"/>` + (b >= 0.3 ? `<feGaussianBlur in="o${i}" stdDeviation="${F1(b)}" result="o${i}"/>` : '') + `<feComposite in="SourceAlpha" in2="o${i}" operator="out" result="m${i}"/><feFlood flood-color="${c}" flood-opacity="${a}"/><feComposite in2="m${i}" operator="in" result="p${i}"/>`).join('') + `<feMerge>${ghost ? '' : '<feMergeNode in="SourceGraphic"/>'}${P.map((_, i) => `<feMergeNode in="p${i}"/>`).join('')}</feMerge></filter>`;
  g.o.push(`<defs>${f}<g id="${id}">${d}</g></defs>`);
  if (lw) g.o.push(`<g fill="none" stroke="${o.ink || INK}" stroke-linejoin="round" stroke-linecap="round"${g.op()}><use href="#${id}" stroke-width="${F1(lw * 1.25)}"/><use href="#${id}" x="${F1(-lw * 0.42 * q)}" y="${F1(lw * 0.42)}" stroke-width="${F1(lw * 1.5)}"/></g>`);
  g.o.push(`<use href="#${id}" fill="${ghost ? '#000' : o.fill}"${P.length ? ` filter="url(#${id}f)"` : ''}${g.op()}/>`);
}
const Path2D = SvgPath, form = svgForm;
// ===== 2-kit.js =====
// Curves, tapering lines, a head on a ball and the eye.
// ---------- maths
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, D = Math.PI / 180;
const smooth = u => { u = clamp(u); return u * u * (3 - 2 * u); };
// ---------- drawing kit
// smooth closed (or open) curve through points; a third value of 1 makes a sharp corner
const box = (P, x, y, q = 0) => { const b = P.bb || (P.bb = [1e9, 1e9, -1e9, -1e9]); b[0] = Math.min(b[0], x - q); b[1] = Math.min(b[1], y - q); b[2] = Math.max(b[2], x + q); b[3] = Math.max(b[3], y + q); };
function curve(p, closed = true) {
  const P = new Path2D(), n = p.length, at = i => closed ? p[(i + n) % n] : p[clamp(i, 0, n - 1)];
  P.moveTo(p[0][0], p[0][1]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), k = 1 / 6;
    const t1 = b[2] ? [0, 0] : [(c[0] - a[0]) * k, (c[1] - a[1]) * k], t2 = c[2] ? [0, 0] : [(d[0] - b[0]) * k, (d[1] - b[1]) * k];
    box(P, b[0], b[1]); box(P, c[0], c[1]); box(P, b[0] + t1[0], b[1] + t1[1]); box(P, c[0] - t2[0], c[1] - t2[1]);
    P.bezierCurveTo(b[0] + t1[0], b[1] + t1[1], c[0] - t2[0], c[1] - t2[1], c[0], c[1]);
  }
  if (closed) P.closePath();
  return P;
}
function sample(p, n) {   // points on an open Catmull-Rom curve; carries any number of values per point (x, y, radius)
  const r = [], m = p.length - 1;
  for (let i = 0; i <= n; i++) {
    const s = i / n * m, j = Math.min(m - 1, Math.floor(s)), u = s - j, a = p[Math.max(0, j - 1)], b = p[j], c = p[j + 1], d = p[Math.min(m, j + 2)];
    r.push(b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3)));
  }
  return r;
}
function tube(p, n = 46) { const P = new Path2D(); for (const [x, y, r] of sample(p, n)) { box(P, x, y, Math.abs(r)); P.moveTo(x + Math.abs(r), y); P.arc(x, y, Math.max(0.1, Math.abs(r)), 0, 7); } return P; }
const ell = (x, y, a, b, r = 0) => { const P = new Path2D(); P.ellipse(x, y, a, b, r, 0, 7); box(P, x, y, Math.max(a, b)); return P; };

// a single drawn line that swells in the middle and tapers at both ends
function stroke(p, w, col, taper = 0) {
  const s = sample(p, 26), n = s.length - 1, L = [], R = [];
  s.forEach((q, i) => { const a = s[Math.max(0, i - 1)], b = s[Math.min(n, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = i / n;
    const k = w / 2 * (taper + (1 - taper) * Math.sin(Math.PI * clamp(u, 0.02, 0.98)) ** 0.7), nx = -(b[1] - a[1]) / d * k, ny = (b[0] - a[0]) / d * k; L.push([q[0] + nx, q[1] + ny]); R.unshift([q[0] - nx, q[1] - ny]); });
  g.fillStyle = col; const P = new Path2D(); [...L, ...R].forEach((q, i) => i ? P.lineTo(q[0], q[1]) : P.moveTo(q[0], q[1])); P.closePath(); g.fill(P);
}

const INK = '#1b1a30';
// ---------- a head you can turn: features sit on a ball and are projected, so yaw and pitch move them in depth
function ball(yaw, pitch, R) {
  const s = Math.sin(pitch * D), c = Math.cos(pitch * D);
  return (lon, lat, r = 1) => { const a = (lon + yaw) * D, b = lat * D, y0 = r * Math.sin(b), z = r * Math.cos(b) * Math.cos(a);
    return [R * r * Math.cos(b) * Math.sin(a), -R * (y0 * c + z * s), z * c - y0 * s]; };
}

function eye(c, w, h, o) {   // o: blink 0..1, happy 0..1 (closing arc direction), look [x,y], wide, side (-1 left, 1 right)
  const [x, y] = c, b = clamp(o.blink), hp = o.happy || 0, H1 = h * (1 + 0.16 * (o.wide || 0));
  const shutM = lerp(0.42, -0.34, hp) * h, shutE = lerp(0.12, 0.30, hp) * h;
  const top = lerp(-H1, shutM, b), bot = lerp(h * 0.86, shutM + 0.5, b), end = lerp(0.1 * h, shutE, b);
  const oy = o.side * o.dir > 0 ? 1 : 1;
  const L = [x - w, y + end], R = [x + w, y + end];
  const up = [L, [x - w * 0.62, y + lerp(top * 0.8, lerp(end, top, 0.72), b)], [x, y + top], [x + w * 0.62, y + lerp(top * 0.8, lerp(end, top, 0.72), b)], R];
  if (b < 0.93) {
    const shape = curve([[L[0], L[1], 0], up[1], up[2], up[3], R, [x + w * 0.6, y + bot * 0.86], [x, y + bot], [x - w * 0.6, y + bot * 0.86]]);
    g.save(); g.fillStyle = '#fff6ea'; g.fill(shape); g.clip(shape);
    const ix = x + o.look[0] * w * 0.5, iy = y + o.look[1] * h * 0.34 - h * 0.02, iw = Math.max(w * 0.66, h * 0.44) * (o.iris || 1), ih = h * 0.8 * (o.iris || 1);
    const gr = g.createLinearGradient(0, iy - ih, 0, iy + ih); gr.addColorStop(0, o.c1 || '#1d2440'); gr.addColorStop(0.5, o.c2 || '#7a4526'); gr.addColorStop(1, o.c3 || '#e79a45');
    g.fillStyle = gr; g.fill(ell(ix, iy, iw, ih)); g.lineWidth = h * 0.07; g.strokeStyle = '#1a1730'; g.stroke(ell(ix, iy, iw * 0.97, ih * 0.97));
    const pu = o.pupil || 0.5; g.fillStyle = '#15122a'; g.fill(ell(ix, iy + ih * 0.02, iw * pu * (o.slit || 1), ih * pu * 1.05));
    g.fillStyle = 'rgba(60,40,90,.30)'; g.fill(curve([[x - w * 1.2, y - H1 * 1.3], [x + w * 1.2, y - H1 * 1.3], [x + w * 1.1, y + top * 0.42], [x, y + top * 0.62], [x - w * 1.1, y + top * 0.42]]));
    g.fillStyle = '#fffdf6'; g.fill(ell(ix + iw * 0.36, iy - ih * 0.42, iw * 0.27, ih * 0.24, -0.4)); g.globalAlpha = 0.8; g.fill(ell(ix - iw * 0.34, iy + ih * 0.42, iw * 0.13, ih * 0.12));
    g.restore();
    stroke([[x - w * 0.5, y + bot * 0.93], [x, y + bot * 1.03], [x + w * 0.55, y + bot * 0.92]], h * 0.05, 'rgba(110,50,70,.55)');
  }
  // upper lash line: heavy, tapering, with a flick at the outer end
  const s = o.side, tip = [x + s * w * 1.16, y + end - h * 0.10 * (1 - hp * b)];
  const pts = s > 0 ? [up[0], up[1], up[2], up[3], tip] : [tip, up[1], up[2], up[3], up[4]];
  stroke(pts, h * lerp(0.27, 0.17, b), INK, 0.12);
  if (b < 0.6 && !o.plain) stroke([[x - w * 0.7, y + top * 1.02 - h * 0.12], [x, y + top - h * 0.24], [x + w * 0.7, y + top * 1.02 - h * 0.12]], h * 0.05, 'rgba(120,60,80,.6)');
}

function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
// ===== 3-space.js =====
// Drawing in space: limbs, hulls, lines on the body.
function limb(p, n) {   // one smooth outline down both sides, plus a ball at every joint
  const P = new Path2D(), S = sample(p, n), A = [], B = [];
  S.forEach((q, i) => { const r = Math.max(0.1, Math.abs(q[2])), u = S[Math.max(0, i - 1)], v = S[Math.min(S.length - 1, i + 1)], dx = v[0] - u[0], dy = v[1] - u[1], d = Math.hypot(dx, dy); if (d < 0.05) return; const m = Math.atan2(dy, dx), k = Math.acos(clamp((Math.abs(u[2]) - Math.abs(v[2])) / d, -0.95, 0.95)); A.push([q[0] + r * Math.cos(m - k), q[1] + r * Math.sin(m - k)]); B.push([q[0] + r * Math.cos(m + k), q[1] + r * Math.sin(m + k)]); box(P, q[0], q[1], r); });
  if (A.length > 1) { [...A, ...B.reverse()].forEach((v, i) => i ? P.lineTo(v[0], v[1]) : P.moveTo(v[0], v[1])); P.closePath(); }
  for (const q of p) { const r = Math.max(0.1, Math.abs(q[2])); P.moveTo(q[0] + r, q[1]); P.arc(q[0], q[1], r, 0, 7); box(P, q[0], q[1], r); }
  return P;
}
const sw = (pts, n = 24) => limb(pts.map(p => { const q = pj(p); return [q[0], q[1], p[3] * cam.s]; }), Math.max(8, Math.round(n * 0.8)));      // a limb: balls swept along a curve in space
const at3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u)), add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), sub = (a, b) => a.map((v, i) => v - b[i]), len = a => Math.hypot(...a), nrm = a => { const l = len(a) || 1; return a.map(v => v / l); };
const pt = p => { const q = pj(p); return [q[0], q[1]]; }, ln = (pts, w, c, tp = 0.1) => stroke(pts.map(pt), w * LW() / 2.7, c, tp);
const arcm = (p, r, a0, a1, w, c) => { const q = pj(p), R = r * cam.s; stroke([0, 0.33, 0.66, 1].map(u => { const a = lerp(a0, a1, u) * D; return [q[0] + R * Math.cos(a), q[1] + R * Math.sin(a)]; }), w * LW() / 2.7, c, 0.05); };
// outline of many balls pulled tight, for the chest and the shorts
function wrap(balls) {
  const P = []; for (const b of balls) { const q = pj(b), r = b[3] * cam.s, N = r > 60 ? 44 : 24; for (let i = 0; i < N; i++) P.push([q[0] + r * Math.cos(i * 2 * Math.PI / N), q[1] + r * Math.sin(i * 2 * Math.PI / N)]); }
  P.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const x = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = A => { const h = []; for (const p of A) { while (h.length > 1 && x(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; };
  const hull = [...half(P), ...half(P.slice().reverse())], R = new Path2D(); hull.forEach((p, i) => { box(R, p[0], p[1]); i ? R.lineTo(p[0], p[1]) : R.moveTo(p[0], p[1]); }); R.closePath(); return R;
}
// ===== 4-gait.js =====
// The natural walk and run (concept/stride.js) as a function of step phase, for any leg length. Same answer shape as CharGait.pose.
const Stride = { ANK: 0.08, HEEL: 0.05, BALL: 0.125 };
const G2 = (() => {
  const TAU = 2 * Math.PI, LEG = 0.84, cl = clamp;
  function pc(k, u) {   // smooth curve through keys that never overshoots one
    const n = k.length; if (u <= k[0][0]) return k[0][1]; if (u >= k[n - 1][0]) return k[n - 1][1];
    let i = 0; while (u > k[i + 1][0]) i++;
    const sl = j => (k[j + 1][1] - k[j][1]) / (k[j + 1][0] - k[j][0]), m = j => { if (j === 0) return sl(0); if (j === n - 1) return sl(n - 2); const a = sl(j - 1), b = sl(j); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
    const h = k[i + 1][0] - k[i][0], s = (u - k[i][0]) / h, s2 = s * s, s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * k[i][1] + (s3 - 2 * s2 + s) * h * m(i) + (3 * s2 - 2 * s3) * k[i + 1][1] + (s3 - s2) * h * m(i + 1);
  }
  const STANCE = [[[0, -21], [0.13, 0], [0.5, 0], [0.67, 7], [0.85, 28], [1, 57]], [[0, -7], [0.12, 0], [0.38, 0], [0.62, 14], [0.82, 34], [1, 60]]];
  const SWING = [[[0, 57], [0.1, 62], [0.28, 36], [0.5, 2], [0.75, -15], [1, -21]], [[0, 60], [0.14, 78], [0.36, 98], [0.58, 62], [0.82, 6], [1, -7]]];
  const two = (A, u, r) => lerp(pc(A[0], u), pc(A[1], u), r);
  // stride in leg lengths and cycles per second measured from the approved clip
  const presets = {
    walk: { stride: 1.60, cadence: 0.926, duty: 0.61, bounce: 0.045, lean: 0.044, armSwing: 0.5, elbowBend: 0.3, run: 0 },
    jog: { stride: 2.25, cadence: 1.24, duty: 0.43, bounce: 0.06, lean: 0.12, armSwing: 0.7, elbowBend: 1.35, run: 0.62 },
    run: { stride: 2.92, cadence: 1.43, duty: 0.32, bounce: 0.045, lean: 0.175, armSwing: 1, elbowBend: 1.05, run: 1 },
    sneak: { stride: 1.25, cadence: 0.55, duty: 0.66, run: 0.0, crouch: 0.07, lean: 0.30 },
  };
  const cache = new Map();
  function build(p, k) {
    const { L, hx, by, bx } = k, S = p.stride * L * Math.sqrt(p.speed), r = p.run || 0, d = p.duty, U = L / LEG, n0 = presets[p.kind] || presets.walk;
    const soft = p.toeOff / k.base.toeOff, up = p.toeUp / k.base.toeUp, bob = p.bounce / k.base.bounce, lift = Math.sqrt(Math.max(0.35, p.clear * (0.5 + 0.5 * p.kneeLift / k.base.kneeLift)));
    const F0 = S * d * lerp(0.375, 0.33, r) + p.stanceShift2 * L;               // where the flat ankle lands ahead of the hips
    const st = u => { let th = two(STANCE, u, r); th *= th > 0 ? cl(soft, 0.3, 1.25) : cl(up, 0, 1.6); const a = Math.abs(th) * D, c = Math.cos(a), n = Math.sin(a), h = -hx, A = by;
      return th <= 0 ? { x: F0 - h + h * c - A * n, y: h * n + A * c, th } : { x: F0 + bx - bx * c + A * n, y: bx * n + A * c, th }; };
    const T = 1 - d, e = 0.02, a = st(1), a1 = st(1 - e), b = st(0), b1 = st(e), H = (q0, v, q1, w, u) => { const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * q0 + (u3 - 2 * u2 + u) * v * T + (3 * u2 - 2 * u3) * q1 + (u3 - u2) * w * T; };
    const vx = (a.x - a1.x) / (e * d), vy = (a.y - a1.y) / (e * d), wx = (b1.x - b.x) / (e * d), wy = (b1.y - b.y) / (e * d);
    const world = s => { if (s < d) return st(s / d); const u = (s - d) / T; return { x: H(a.x, vx, b.x + S, wx, u) + lerp(0.045, 0, r) * U * Math.sin(Math.PI * Math.pow(u, 1.5)) ** 2, y: Math.max(by * 0.8, H(a.y, vy, b.y, wy, u) + lerp(0.05, 0.21, r) * U * lift * Math.sin(Math.PI * Math.pow(u, lerp(0.62, 0.8, r))) ** 2), th: (q => q < 0 ? q * cl(up, 0, 1.6) : q * (u < 0.5 ? cl(soft, 0.4, 1.2) : 1))(two(SWING, u, r)) }; };
    const leg = s => { const w = world(s); return { x: w.x - s * S, y: w.y, th: w.th }; };   // relative to the hips
    const hipAt = q => { const w = TAU * q; return k.ah + (lerp(0.815 + 0.018 * bob * Math.cos(2 * (w - 0.31 * TAU)), 0.777 - 0.028 * bob * Math.cos(2 * (w - 0.16 * TAU)), r)) * U - p.crouch * L; };
    // where a leg would run out of reach the hips sink a little, smoothly
    const N = 96, need = []; for (let i = 0; i < N; i++) { const q = i / N; let m = 0; for (const o of [0, 0.5]) { const s = (q - o + 1) % 1, f = leg(s), M = L * 0.998, dx = f.x; m = Math.max(m, hipAt(q) - f.y - Math.sqrt(Math.max(0, M * M - dx * dx))); } need.push(m); }
    const W = 6, mx = need.map((_, i) => { let v = 0; for (let j = -W; j <= W; j++) v = Math.max(v, need[(i + j + N) % N]); return v; }), low = mx.map((_, i) => { let v = 0, c = 0; for (let j = -W; j <= W; j++) { const w = 1 + Math.cos(Math.PI * j / (W + 1)); v += w * mx[(i + j + N) % N]; c += w; } return v / c; });
    const sink = q => { const f = (((q % 1) + 1) % 1) * N, i = Math.floor(f); return lerp(low[i % N], low[(i + 1) % N], f - i); };
    return { S, r, leg, root: q => hipAt(q) - sink(q) };
  }
  function pose(params, phase, ch, base) {
    const p = Object.assign({ toeUp: 0.38, toeOff: 0.55, clear: 1, kneeLift: 0.3, crouch: 0, stanceShift2: 0, twist: 1, speed: 1 }, params), pr = ch.proportions, L = pr.thigh + pr.shin;
    const k = { L, ah: pr.ankleHeight, by: pr.ankleHeight, hx: pr.heel[0], bx: pr.toe[0], base: params._base || { toeUp: p.toeUp, toeOff: p.toeOff, bounce: p.bounce || 0.045, kneeLift: p.kneeLift, armSwing: p.armSwing || 0.5, elbowBend: p.elbowBend || 0, lean: p.lean || 0 } };
    const key = [L, k.ah, k.hx, k.bx, p.stride, p.speed, p.run, p.duty, p.toeOff, p.toeUp, p.bounce, p.clear, p.kneeLift, p.crouch].map(v => Math.round((v || 0) * 1e5)).join(); let M = cache.get(key); if (!M) { if (cache.size > 300) cache.clear(); cache.set(key, M = build(p, k)); }
    const ph = phase - Math.floor(phase), w = TAU * ph, r = M.r, rx = ph * M.S, sw = cl(p.armSwing / k.base.armSwing, 0, 1.8), eb = p.elbowBend - k.base.elbowBend, legs = {}, arms = {};
    const lean = p.lean + lerp(0.8, 1.6, r) * D * Math.cos(2 * w);
    for (const [side, o, s] of [['near', 0, 1], ['far', 0.5, -1]]) { const f = M.leg((ph - o + 1) % 1), c = -Math.cos(w - 0.12) * s;
      legs[side] = { foot: [rx + f.x, f.y], footAngle: -f.th * D };
      arms[side] = { shoulder: (lerp(-3, -14, r) + lerp(21, 40, r) * sw * c) * D + lean + (p.armBias2 || 0), elbow: Math.max(0.05, (lerp(17, 94, r) + lerp(9, 12, r) * sw * c) * D + eb), wrist: 0.06 - 0.10 * c * (1 - r) }; }
    return { root: [rx, M.root(ph)], pelvisTilt: 0, spineLean: lean, chestTwist: lerp(6, 11, r) * D * p.twist * -Math.cos(w - 0.15) * 1.0, neck: -0.45 * lean, headTilt: -0.35 * lean + 1.2 * D * Math.cos(2 * w), legs, arms,
      face: { blink: 0, mouth: 'smile', eye: [0.3, 0], brow: 0.2 }, secondary: { hair: 0.1, hair2: 0.1, cloth: 0.05 }, meta: { stride: M.S, phase: ph, rate: p.cadence * Math.sqrt(p.speed), speed: M.S * p.cadence * Math.sqrt(p.speed) } };
  }
  return { presets, pose };
})();
// ===== hand3.js =====
// A hand built in space, in metres, on real proportions. Nothing here is mirrored by eye: the arm decides where
// the thumb and the palm go, so a right arm always carries a right hand.
// Local axes: x from the wrist to the fingers, y toward the thumb, z out of the palm.
// Needs from the page: pj, cam, sw, wrap, ln, form, stroke, curve, LW, C, D, g, lerp, add, sub, nrm, clamp
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// right side of the body is i = 0. With the arm hanging, the thumb points forward and the palm faces the thigh;
// with the elbow bent, the same rule puts the thumb on top. turn = degrees the thumb rolls in toward the body.
function handFrame(el, wr, i, o) {
  const f = nrm(sub(wr, el)), t = (o.dev || 0) * D, x0 = nrm([f[0] * Math.cos(t) - f[1] * Math.sin(t), f[0] * Math.sin(t) + f[1] * Math.cos(t), f[2]]), inward = [0, 0, i ? 1 : -1];
  let y = nrm([-x0[1], x0[0], 0]), z = cross(x0, y); if (dot(z, inward) < 0) z = z.map(v => -v);
  const a = (o.turn || 0) * D, y2 = y.map((v, k) => v * Math.cos(a) + z[k] * Math.sin(a)), z2 = z.map((v, k) => v * Math.cos(a) - y[k] * Math.sin(a)), b = (o.flex || 0) * D;
  const x = x0.map((v, k) => v * Math.cos(b) + z2[k] * Math.sin(b)), zz = z2.map((v, k) => v * Math.cos(b) - x0[k] * Math.sin(b));
  return { o: wr, x, y: y2, z: zz };
}
// knuckle x, y; three bone lengths; radius; how far it fans out
const FG = [[0.090, 0.027, 0.043, 0.026, 0.020, 0.0092, 5], [0.094, 0.008, 0.047, 0.030, 0.021, 0.0094, 1], [0.089, -0.011, 0.043, 0.028, 0.021, 0.0089, -3], [0.079, -0.028, 0.034, 0.021, 0.019, 0.0079, -8]];
const H3 = { // finger joints in degrees (knuckle, middle, tip), then the thumb's four joints
  relax: { f: [[10, 22, 10], [15, 27, 13], [20, 32, 15], [23, 34, 16]], fan: 0.8, th: [[0.018, 0.022, 0.006], [0.049, 0.049, 0.010], [0.076, 0.066, 0.014], [0.099, 0.073, 0.018]], turn: 8, flex: 3 },
  fist: { f: [[64, 88, 44], [70, 92, 48], [74, 94, 50], [77, 92, 50]], fan: 0.1, th: [[0.020, 0.024, 0.008], [0.050, 0.044, 0.034], [0.078, 0.033, 0.061], [0.085, 0.009, 0.068]], turn: 4, flex: -4 } };
const mixH = (a, b, u) => Array.isArray(a) ? a.map((v, k) => mixH(v, b[k], u)) : typeof a === 'object' ? Object.fromEntries(Object.keys(a).map(k => [k, mixH(a[k], b[k], u)])) : lerp(a, b, u);
const nearer = (a, b) => { let m = 1e9, v = 0; for (const p of a) for (const q of b) { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < m - 0.5) { m = d; v = p[2] - q[2]; } } return v; };
const layer = L => { const o = []; for (const p of L) { let i = o.length; while (i > 0 && nearer(p.ax, o[i - 1].ax) < 0) i--; o.splice(i, 0, p); } return o; };
function hand3(F, h, size = 1.05) {
  const P = (x, y, z) => F.o.map((v, k) => v + size * (x * F.x[k] + y * F.y[k] + z * F.z[k])), R = (q, r) => [...q, r * size], dep = q => pj(q)[2];
  const view = [sP * cT, sT, cP * cT], palmUp = dot(F.z, view), kk = cam.s / 1000, line = 'rgba(112,48,52,.9)';                              // palmUp > 0: the palm is what we see
  const palm = [wrap([R(P(0.004, 0.013, 0), 0.0165), R(P(0.004, -0.013, 0), 0.0165), R(P(0.040, 0.020, 0.004), 0.0175), R(P(0.036, -0.022, 0.004), 0.0165), ...FG.map(([x, y]) => R(P(x - 0.004, y * 0.96, 0.001), 0.0112))]), sw([R(P(-0.030, 0, 0), 0.0235), R(P(-0.008, 0, 0), 0.0215), R(P(0.018, 0, 0.001), 0.020)], 10)];
  const digits = FG.map(([kx, ky, a, b, c, r, fan], i) => { const s = fan * h.fan * D, J = [[kx, ky, 0]]; let q = 0, x = kx, y = ky, z = 0, dir; [a, b, c].forEach((l, j) => { q += h.f[i][j] * D; dir = [Math.cos(q) * Math.cos(s), Math.cos(q) * Math.sin(s), Math.sin(q)]; x += l * dir[0]; y += l * dir[1]; z += l * dir[2]; J.push([x, y, z]); });
    return { i, r, J, W: J.map(v => P(...v)), up: [-Math.sin(q), 0, Math.cos(q)].map(v => -v), dir, side: [-Math.sin(s), Math.cos(s), 0] }; });
  const T = h.th, td = nrm(sub(T[3], T[2])); digits.push({ i: 4, r: 0.0108, J: T, W: T.map(v => P(...v)), dir: td, up: nrm(cross(td, cross([0, 0.75, -0.66], td))), side: nrm(cross(td, [0, 0.75, -0.66])) });
  { const T1 = at3(T[0], T[1], 0.8), T2 = at3(T[1], T[2], 0.25); palm.push(wrap([R(P(0.030, 0.012, 0.002), 0.014), R(P(...T1), 0.0105), R(P(...T2), 0.008), R(P(0.078, 0.022, 0.003), 0.0095)])); }                    // the web of skin between thumb and index
  const parts = []; for (const d of digits) { const r = d.r, th = d.i === 4, rad = th ? [0.0165, 0.0122, 0.0108, 0.0092] : [r * 1.10, r * 1.02, r * 0.95, r * 0.86], pt4 = d.W.map((q, j) => R(q, rad[j])); d.whole = sw(pt4, 20);
    const folded = !th && h.f[d.i][1] > 62; if (folded) { parts.push({ d, path: sw(pt4.slice(0, 2), 10), z: (dep(d.W[0]) + dep(d.W[1])) / 2, root: 1 }, { d, path: sw(pt4.slice(1), 16), z: (dep(d.W[1]) + 2 * dep(d.W[2]) + dep(d.W[3])) / 4, fold: 1 }); }
    else parts.push({ d, path: d.whole, z: (dep(d.W[1]) + dep(d.W[2]) + dep(d.W[3])) / 3, root: 1 }); }
  const axis = (W, a, b) => { const o = []; for (let j = a; j < b; j++) for (let n = 0; n < 6; n++) o.push(pj(at3(W[j], W[j + 1], n / 5))); return o; }; for (const p of parts) p.ax = p.fold ? axis(p.d.W, 1, 3) : p.path === p.d.whole ? axis(p.d.W, p.d.i === 4 ? 1 : 0, 3) : axis(p.d.W, 0, 1);
  const mid = dep(P(0.055, 0, 0)), isFront = p => p.d.i === 4 ? palmUp > -0.1 : p.z > mid, all = [...palm, ...digits.map(d => d.whole)], w = LW() * 0.72;
  return { all, digits, palmUp, details() {
    g.save(); g.lineJoin = g.lineCap = 'round'; const put = p => { g.strokeStyle = line; g.lineWidth = w * (p.fold ? 1.0 : 1.4); g.stroke(p.path); g.fillStyle = C.skin; g.fill(p.path);
      const d = p.d, face = dot(d.up.map((_, k) => d.up[0] * F.x[k] + d.up[1] * F.y[k] + d.up[2] * F.z[k]), view), e = d.J[3], rr = d.r * 0.86;                     // a nail is a plate on the back of the last bone: seen only from that side
      if ((d.i === 4 || !p.root || p.path === d.whole) && face > 0.12) { const n = (u, v) => pt(P(...e.map((q, k) => q + d.dir[k] * u + d.side[k] * v + d.up[k] * rr * (0.80 - 0.25 * Math.abs(v) / rr)))), k = rr; g.globalAlpha = clamp((face - 0.12) * 4); g.fillStyle = C.nail; g.fill(curve([n(-k * 1.0, -k * 0.55), n(-k * 1.15, 0), n(-k * 1.0, k * 0.55), n(k * 0.15, k * 0.55), n(k * 0.45, 0), n(k * 0.15, -k * 0.55)])); g.globalAlpha = 1; } };
    const thumb = parts.find(p => p.d.i === 4), back = layer(parts.filter(p => !isFront(p)).sort((a, b) => a.z - b.z)), front = [...layer(parts.filter(p => isFront(p) && p !== thumb).sort((a, b) => a.z - b.z)), ...(isFront(thumb) ? [thumb] : [])], L = (q, a, c) => ln(q.map(v => P(...v)), a, c);
    back.forEach(put); g.fillStyle = C.skin; for (const p of palm) g.fill(p);
    // fingers that lie behind still grow out of the knuckles: melt their roots into the hand
    for (const p of back) if (p.root && p.d.i < 4) g.fill(sw([R(P(p.d.J[0][0] - 0.012, p.d.J[0][1], 0), 0.0098), R(at3(p.d.W[0], p.d.W[1], 0.28), p.d.r * 0.98)], 6));
    if (palmUp > 0.15) { const c = `rgba(124,58,58,${0.6 * clamp((palmUp - 0.15) * 3)})`; L([[0.020, 0.004, 0.012], [0.045, 0.004, 0.015], [0.066, 0.018, 0.013], [0.072, 0.032, 0.010]], 2.2, c); if (h.f[1][1] < 60) L([[0.074, -0.032, 0.009], [0.070, -0.012, 0.011], [0.078, 0.010, 0.011]], 2, c); }
    for (const p of front) { if (p === thumb && h.f[0][1] > 60) { g.fillStyle = C.skin; g.fill(sw([R(P(0.012, 0.012, 0.006), 0.017), R(at3(p.d.W[0], p.d.W[1], 0.5), 0.0145)], 8)); put({ ...p, path: sw([R(at3(p.d.W[0], p.d.W[1], 0.55), 0.0138), R(p.d.W[1], 0.0124), R(p.d.W[2], 0.0108), R(p.d.W[3], 0.0092)], 16), root: 0 }); g.fillStyle = C.skin; g.fill(sw([R(at3(p.d.W[0], p.d.W[1], 0.40), 0.0135), R(at3(p.d.W[0], p.d.W[1], 0.62), 0.0122)], 4)); continue; }
      put(p); g.fillStyle = C.skin; if (p.root) g.fill(p.d.i === 4 ? sw([R(P(0.012, 0.012, 0.006), 0.017), R(p.d.W[0], 0.0163), R(at3(p.d.W[0], p.d.W[1], h.f[0][1] > 60 ? 0.15 : 0.45), 0.0142)], 8) : sw([R(P(p.d.J[0][0] - 0.016, p.d.J[0][1] * 0.95, 0.001), 0.0102), R(at3(p.d.W[0], p.d.W[1], 0.22), p.d.r * 1.03)], 6)); }
    if (palmUp < -0.15) { const a = clamp((-palmUp - 0.15) * 3), c = `rgba(124,58,58,${0.42 * a})`; for (const d of digits.slice(0, 4)) { const [x, y] = d.J[0]; L([[x + 0.003, y + 0.006, -0.0105], [x + 0.007, y, -0.0115], [x + 0.003, y - 0.006, -0.0105]], 1.9, c); L([[x - 0.012, y * 0.95, -0.0115], [x - 0.034, y * 0.72, -0.014]], 1.7, `rgba(124,58,58,${0.22 * a})`); } }
    g.restore(); } };
}
// ===== foot3.js =====
// The human foot, in metres: heel, arch, ankle bone, tendons and five toes that bend. LOCKED style, see STYLE-LOCK.md.
// Needs from the page: Stride, D, pj, cam, sw, ln, ell, form, C, g, LW, arcm, add, sub, nrm, lerp
// ---------- the foot. Local axes: f toward the toes, u up, s toward the big toe side
function footFrame(l, i) {
  const q = l.foot, a = q.th * D, side = i ? 1 : -1, out = 5 * D * (i ? -1 : 1), c = Math.cos(a), n = Math.sin(a), co = Math.cos(out), so = Math.sin(out);      // toes point slightly outward
  const put = (f, u, s) => { const x = f * c + u * n, y = -f * n + u * c, z = s * side; return [q.x + x * co - z * so, q.y + y, q.z + x * so + z * co]; };
  const B = Stride.BALL, bend = (q.toe - q.th) * D, tc = Math.cos(a - q.toe * D);                                        // past the ball the toes bend on their own
  const toe = (f, u, s) => { const d = f - B, b = q.toe * D, f2 = B + d * Math.cos(b) - (u + Stride.ANK) * Math.sin(b) * 1, u2 = -Stride.ANK + (u + Stride.ANK) * Math.cos(b) + d * Math.sin(b); return put(f2, u2, s); };
  return { put, toe, a };
}
const TOES = [[0.112, 0.021, 0.192, 0.0150], [0.119, 0.002, 0.199, 0.0098], [0.114, -0.013, 0.190, 0.0092], [0.106, -0.026, 0.177, 0.0086], [0.096, -0.037, 0.160, 0.0080]];   // root f, s, tip f, radius
function foot(l, i, shade) {
  const F = footFrame(l, i), K = -Stride.ANK, R = (p, r) => [...p, r], s = cam.s, close = cam.s > 480;
  const sh = nrm(sub(l.knee, l.ank)), up = k => add(l.ank, sh, k);
  const core = [sw([R(up(0.10), 0.033), R(up(0.03), 0.0345), R(F.put(0.004, 0.0, 0), 0.0355), R(F.put(0.045, -0.024, 0.002), 0.0345), R(F.put(0.085, -0.043, 0.004), 0.0305), R(F.put(0.118, -0.056, 0.004), 0.022)], 22),
    sw([R(up(0.08), 0.026), R(F.put(-0.022, 0.012, 0), 0.028), R(F.put(-0.030, -0.030, 0), 0.0335), R(F.put(-0.022, K + 0.031, 0), 0.031)], 14),
    sw([R(F.put(-0.022, K + 0.031, -0.004), 0.031), R(F.put(0.03, K + 0.025, -0.014), 0.025), R(F.put(0.085, K + 0.020, -0.024), 0.020), R(F.put(0.108, K + 0.017, -0.030), 0.017)], 18),
    sw([R(F.put(0.02, K + 0.044, 0.008), 0.028), R(F.put(0.07, K + 0.034, 0.016), 0.023), R(F.put(0.115, K + 0.021, 0.024), 0.021)], 16),
    sw([R(F.put(0.115, K + 0.021, 0.024), 0.021), R(F.put(0.122, K + 0.020, 0.003), 0.020), R(F.put(0.108, K + 0.017, -0.030), 0.017)], 12)];
  const toes = TOES.map(([f, w, tip, r], j) => { const m = lerp(f, tip, 0.62), P = [F.put(f, K + 0.021, w), F.toe(m, K + r * 1.45, w * 1.05), F.toe(tip - r, K + r, w * 1.08)]; return { P, r, j, path: sw([R(P[0], r * 1.06), R(P[1], r * 0.98), R(P[2], r * 1.05)], 12), z: pj(P[2])[2] }; });
  return { F, core, toes, all: [...core, ...toes.map(t => t.path)], details(whole) {
    // toes: far ones first; each keeps its own thin outline, then the top of the foot covers their roots
    const line = 'rgba(112,48,52,.9)', w = LW(); g.save(); g.lineJoin = 'round';
    for (const t of toes.slice().sort((a, b) => a.z - b.z)) { g.strokeStyle = line; g.lineWidth = w * 0.85; g.stroke(t.path); g.fillStyle = C.skin; g.fill(t.path); }
    g.fillStyle = C.skin; g.fill(core[4]); g.fill(core[3]); g.fill(core[2]); g.fill(core[0]);
    g.globalCompositeOperation = 'multiply'; form(whole, { fill: 'rgba(255,255,255,0)', lw: 0, shade: i ? '#bf8a90' : '#cd9698', shade2: '#d8a8a4', sh: 0.032 * s }); g.globalCompositeOperation = 'source-over';
    form(whole, { fill: 'rgba(0,0,0,0)', lw: 0, sh: 0, rim: C.rim, rw: 2.8 * w / 2.7 });
    if (close) { const k = 'rgba(124,58,58,.8)';
      for (const t of toes) { const a = pj(t.P[1]), b = pj(t.P[2]), n = pj(add(t.P[2], [0, t.r * 0.62, 0])), an = Math.atan2(b[1] - a[1], b[0] - a[0]); g.fillStyle = C.nail; g.fill(ell(n[0], n[1], t.r * 0.62 * s, t.r * 0.36 * s, an)); }
      // ankle bone, the tendon above the heel, the tendons that fan out to the toes, the arch
      const o = i ? 1 : -1, q = F.put(0.002, 0.004, 0.034 * o * -1 * (i ? -1 : 1)), v = i ? 0.034 : -0.034;
      { const m = F.put(-0.004, 0.006, v), z = F.a / D; g.fillStyle = 'rgba(255,214,170,.35)'; const c = pj(m); g.fill(ell(c[0] + 0.004 * s, c[1] - 0.004 * s, 0.010 * s, 0.012 * s, F.a)); arcm(m, 0.0135, z + 35, z + 165, 2.8, k); } ln([add(F.put(-0.022, 0.03, 0), sh, 0.06), F.put(-0.020, 0.022, v * 0.5), F.put(-0.024, -0.004, v * 0.6)], 2.6, 'rgba(124,58,58,.6)');
      for (const j of [0, 1, 2, 3]) { const [f, w2] = TOES[j]; ln([F.put(f - 0.004, K + 0.043, w2 * 0.95), F.put(f - 0.030, K + 0.056, w2 * 0.75), F.put(f - 0.052, K + 0.068, w2 * 0.5)], 1.8, 'rgba(124,58,58,.30)'); }
      if (i) ln([F.put(0.012, K + 0.020, 0.030), F.put(0.045, K + 0.031, 0.031), F.put(0.085, K + 0.020, 0.036)], 3, 'rgba(124,58,58,.55)');
    }
    g.restore(); } };
}
// ===== 5-wear.js =====
// Colours, cloth, arms, legs and shoes.
let LX = 1, g = new SvgCtx(), C = {}, cam = { s: 560, x: 0, y: 0 }, sP = 0.58, cP = 0.8146, WEIGHT = 1;
const sT = Math.sin(6 * D), cT = Math.cos(6 * D);
// The body is turned toward the viewer by sliding depth sideways, so steps keep their full length and planted feet stay put.
// kF is how much of the forward direction still runs across the screen: 1 in the usual view, 0 when the person faces the camera.
let kF = 1, VW = 0;
const pj = p => [cam.x + (p[0] * kF - p[2] * sP) * cam.s, cam.y + (-p[1] * cT + p[2] * cP * sT) * cam.s, p[0] * sP + p[2] * cP];
const LW = () => 3.4 * WEIGHT;
const hex = c => { let h = c.replace('#', ''); if (h.length === 3) h = [...h].map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); }, toHex = v => '#' + v.map(x => Math.round(clamp(x, 0, 255)).toString(16).padStart(2, '0')).join(''), mixC = (a, b, u) => { const p = hex(a), q = hex(b); return toHex(p.map((v, i) => lerp(v, q[i], u))); }, mulC = (a, k) => toHex(hex(a).map(v => v * k)), rgba = (c, a) => `rgba(${hex(c).join(',')},${a})`;
const lum = c => { const [r, q, b] = hex(c); return (0.3 * r + 0.59 * q + 0.11 * b) / 255; };
// one colour in, four out: fill, shade (cooler and darker), deep shade, warm rim
const fabric = c => Array.isArray(c) ? c : [c, mixC(mulC(c, 0.66), '#4a2a62', 0.26), mixC(mulC(c, 0.52), '#3a2060', 0.30), mixC(c, '#ffe6b4', 0.62)];
const skinOf = c => { const l = lum(c); return { skin: c, skinS: mixC(mulC(c, 0.72), '#8a3a56', 0.30), skinD: mixC(mulC(c, 0.55), '#5a2448', 0.30), rim: mixC(c, '#ffe2ab', l > 0.55 ? 0.72 : 0.55), nail: rgba(mixC(c, '#fff0e4', l > 0.5 ? 0.62 : 0.45), 0.85) }; };
const FOLD = 'rgba(40,24,60,.42)';
const cloth = (paths, c, o = {}) => form(paths, { fill: c[0], shade: c[1], shade2: c[2], sh: (o.sh || 0.045) * cam.s, rim: c[3] || '#ffe2ab', rw: (o.rw || 4.6) * WEIGHT, lw: LW(), ...o.x });
const R4 = (q, r) => [...q, r];
const ik3 = (a, b, l1, l2, pole) => { const d = sub(b, a), L0 = len(d), k = L0 > (l1 + l2) * 0.9995 ? L0 / ((l1 + l2) * 0.9995) : 1; l1 *= k; l2 *= k; const L = Math.max(L0, Math.abs(l1 - l2) + 1e-4), u = nrm(d), x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), p = nrm(sub(pole, u.map(v => v * dot(pole, u)))); return a.map((v, i) => v + u[i] * x + p[i] * h); };
const hullOf = P => { P.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const x = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = A => { const h = []; for (const p of A) { while (h.length > 1 && x(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; }, u = [...half(P), ...half(P.slice().reverse())], R = new Path2D(); u.forEach((p, i) => { box(R, p[0], p[1]); i ? R.lineTo(p[0], p[1]) : R.moveTo(p[0], p[1]); }); R.closePath(); return R; };
const disc = (p, d, r, n = 20) => { const u = nrm(d), a = nrm(cross(u, Math.abs(u[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), b = cross(u, a), o = []; for (let i = 0; i < n; i++) { const t = i * 2 * Math.PI / n; o.push(pt(p.map((v, k) => v + r * (Math.cos(t) * a[k] + Math.sin(t) * b[k])))); } return o; };
const rod = (p, q, r0, r1) => { const c = pj(p), R = r0 * cam.s, o = disc(q, sub(q, p), r1); for (let i = 0; i < 24; i++) o.push([c[0] + R * Math.cos(i * Math.PI / 12), c[1] + R * Math.sin(i * Math.PI / 12)]); return hullOf(o); };   // round at the joint, flat at the hem
const cyl = (p, q, r0, r1) => hullOf([...disc(p, sub(q, p), r0), ...disc(q, sub(q, p), r1)]);
const band = (p, d, hw, r, c, o = {}) => cloth([cyl(add(p, nrm(d), -hw), add(p, nrm(d), hw), r, r * (o.flare || 1.03))], c, { sh: 0.016, rw: 3, ...o });
const puff = (list, o) => form(list.map(([x, y, r]) => { const e = ell(x, y, r, r); e.bb = [x - r, y - r, x + r, y + r]; return e; }), o);
const clipTo = paths => { const c = new Path2D(); paths.forEach(p => c.addPath(p)); g.clip(c); };

// ---------- hands: the engine's finger curls become a pose of the locked hand
const HOPEN = { f: [[2, 8, 5], [3, 8, 5], [5, 10, 6], [8, 12, 8]], fan: 1.8, th: [[0.018, 0.022, 0.006], [0.044, 0.053, 0.010], [0.066, 0.077, 0.015], [0.086, 0.092, 0.018]], turn: 8, flex: 0 };
function handPose(v) {
  if (!v) return H3.relax;
  const mixF = (i, c) => c < 0.33 ? mixH(HOPEN.f[i], H3.relax.f[i], c / 0.33) : mixH(H3.relax.f[i], H3.fist.f[i], clamp((c - 0.33) / 1.3)), t = (v[1] + v[2]) / 2, th = t < 0.18 ? mixH(HOPEN.th, H3.relax.th, t / 0.18) : mixH(H3.relax.th, H3.fist.th, clamp((t - 0.18) / 0.58));
  return { f: [0, 1, 2, 3].map(i => mixF(i, (v[3 + 2 * i] + v[4 + 2 * i]) / 2)), fan: clamp(0.5 + v[11] * 9, 0.1, 2.6), th, turn: 8, flex: 2 };
}
function drawArm(a, i, B, o = {}) {   // bare arm and hand in one form
  if (B.mech) return gearArm(a, i, B, o);
  if (B.bare && !o.from) return bareArm(a, i, B);
  if (B.hole && !o.from) { let F; B.hole(i, () => { F = drawArm(a, i, Object.assign({}, B, { hole: null }), o); }); return F; }
  const t = B.arm, z = Math.sqrt(t), F = handFrame(a.hel || a.el, a.wr, i, { turn: a.hand.turn + (a.turn || 0), flex: a.hand.flex, dev: a.dev || 0 }), hd = hand3(F, a.hand, B.hand);
  const from = o.from || 0, all = [...(from >= 1 ? [] : from > 0 ? [sw([R4(at3(a.sh, a.el, from), 0.043 * t), R4(at3(a.sh, a.el, lerp(from, 1, 0.6)), 0.038 * t), R4(a.el, 0.037 * t)], 8)] : [sw([R4(a.sh, 0.050 * t), R4(at3(a.sh, a.el, 0.45), 0.045 * t), R4(at3(a.sh, a.el, 0.85), 0.038 * t), R4(a.el, 0.037 * t)], 14)]), from > 1 ? sw([R4(at3(a.el, a.wr, from - 1), 0.033 * t), R4(at3(a.el, a.wr, lerp(from - 1, 1, 0.5)), 0.029 * z), R4(a.wr, 0.0245 * z)], 8) : sw([R4(a.el, 0.037 * t), R4(at3(a.el, a.wr, 0.3), 0.039 * t), R4(at3(a.el, a.wr, 0.7), 0.030 * z), R4(a.wr, 0.0245 * z)], 14), ...hd.all];
  form(all, { fill: C.skin, lw: LW(), sh: 0 }); hd.details(); tint(all, 0.020); form(all, { fill: 'rgba(0,0,0,0)', lw: 0, sh: 0, rim: C.rim, rw: 3.4 * WEIGHT });
  if (B.glove) { const c = fabric(B.glove), old = C, d = nrm(sub(a.wr, a.el)); C = Object.assign({}, C, { skin: c[0], skinS: c[1], skinD: c[2], rim: c[3], nail: 'rgba(0,0,0,0)' }); form(hd.all, { fill: c[0], shade: c[1], sh: 0.012 * cam.s, rim: c[3], rw: 3, lw: LW() }); hd.details(); band(a.wr, d, 0.014 * B.hand, 0.0245 * z + 0.010, c, { sh: 0.01 }); C = old; }
  return F;
}
const VIEWD = [sP * cT, sT, cP * cT], TH0 = Math.asin(0.58), setView = v => { const a = lerp(TH0, Math.PI / 2, v); VW = v; sP = v ? Math.sin(a) : 0.58; cP = v ? Math.cos(a) : 0.8146; kF = v ? Math.cos(a) / Math.cos(TH0) : 1; VIEWD[0] = sP * cT; VIEWD[2] = cP * cT; }, opens = d => dot(nrm(d), VIEWD) > 0.06;
const HUGE = 'M-3000 -3000H3000V3000H-3000Z', poly = P => P.map((v, i) => (i ? 'L' : 'M') + F1(v[0]) + ' ' + F1(v[1])).join('') + 'Z';
const mouthClip = (p, d, r) => {   // hide what is still inside the tube: a box behind the opening, minus the opening itself
  const c = pj(p), e = pj(add(p, nrm(d), 0.1)), L = Math.hypot(e[0] - c[0], e[1] - c[1]) || 1, x = (e[0] - c[0]) / L, y = (e[1] - c[1]) / L, h = r * cam.s * 1.12, along = q => (q[0] - c[0]) * x + (q[1] - c[1]) * y, side = q => (q[1] - c[1]) * x - (q[0] - c[0]) * y;
  const back = disc(p, d, r, 28).filter(q => along(q) <= 0).sort((m, n) => side(m) - side(n)), at2 = (u, v) => [c[0] + x * u - y * v, c[1] + y * u + x * v];
  g.clip({ d: HUGE + poly([at2(0, h), at2(-h * 2.6, h), at2(-h * 2.6, -h), at2(0, -h), ...back]) }, 'evenodd'); };
const tint = (all, sh) => { g.save(); g.globalCompositeOperation = 'multiply'; form(all, { fill: 'rgba(255,255,255,0)', lw: 0, shade: '#cd9698', shade2: '#d8a8a4', sh: sh * cam.s }); g.restore(); };
// sleeve length: 0..1 = part of the upper arm, 1..2 = past the elbow toward the wrist
const sleeveP = (a, r, to) => { if (to > 1) { const e = at3(a.el, a.wr, to - 1); return [sw([R4(a.sh, r[0]), R4(at3(a.sh, a.el, 0.5), r[1]), R4(a.el, r[2])], 16), rod(a.el, e, r[2], r[3])]; } const e = at3(a.sh, a.el, to), d = nrm(sub(a.el, a.sh)); return [sw([R4(a.sh, r[0]), R4(add(a.sh, d, 0.02), r[0])], 4), rod(add(a.sh, d, 0.01), e, r[1], r[1] * 1.08)]; };

// ---------- legs. Feet are drawn at foot size k: the same shape, only larger or smaller
const sized = (k, fn) => { const o = cam; cam = { s: cam.s * k, x: cam.x, y: cam.y, k: 1 }; try { return fn(p => p.map(v => v / k)); } finally { cam = o; } };
const legIn = (l, q, k) => ({ hip: q(l.hip), knee: q(l.knee), ank: q(l.ank), foot: { ...l.foot, x: l.foot.x / k, y: l.foot.y / k, z: l.foot.z / k } });
function bareLeg(l0, i, t, k, from = 0) {   // thigh, shin and calf down into the locked foot
  // The foot's ankle-bone mark is made for the pure side view; this body is turned, so close marks are left out and the nails are set here.
  sized(k, q => { const l = legIn(l0, q, k), u = t / k, old = cam, z = cam.s > 480 ? cam.s / 480 : 1; if (z > 1) { g.save(); g.translate(cam.x, cam.y); g.scale(z, z); cam = { s: 480, x: 0, y: 0 }; }
    const K = l.knee, A = l.ank, S = v => at3(K, A, v), T = v => at3(l.hip, K, v), F = foot(l, i), all = [from > 1 ? sw([R4(S(from - 1), 0.040 * u), R4(S(lerp(from - 1, 1, 0.5)), lerp(0.036, 0.036 * u, 0.4)), R4(A, 0.033)], 10) : sw([R4(T(Math.max(0.25, from)), 0.082 * u), R4(T(0.7), 0.062 * u), R4(K, 0.054 * u), R4(S(0.4), 0.046 * u), R4(S(0.75), lerp(0.036, 0.036 * u, 0.4)), R4(A, 0.033)], 24), ...(from > 1.1 ? [] : [sw([R4(add(S(0.1), [-0.012, 0, 0]), 0.045 * u), R4(add(S(0.32), [-0.022, 0, 0]), 0.047 * u), R4(add(S(0.62), [-0.010, 0, 0]), 0.034)], 12)]), ...F.all];
    form(all, { fill: C.skin, lw: LW() / Math.max(1, z), sh: 0 }); F.details(all);
    for (const w of F.toes) { const n = pj(add(w.P[2], [w.r * 0.55, w.r * 0.45, 0])); g.fillStyle = C.nail; g.fill(ell(n[0], n[1], w.r * 0.46 * cam.s, w.r * 0.40 * cam.s)); }
    if (z > 1) { g.restore(); cam = old; } });
}
// an open sandal: the locked bare foot, a sole under it, a band over the instep and a strap to the toes
function chappal(l0, i, w, k) {
  sized(k, q => { const l = legIn(l0, q, k), P = footFrame(l, i), n = -Stride.ANK, c = fabric(w.color || '#7a4a2b'), strap = (L, b) => { const Q = L.map(pt); stroke(Q, b + 6, INK, 0.9); stroke(Q, b, c[0], 0.9); };
    flatSole(l, P, fabric(w.sole || mulC(c[0], 0.6)), 1.02, 0.014);
    strap([P.put(0.088, n + 0.052, 0), P.toe(0.120, n + 0.046, -0.006), P.toe(0.150, n + 0.030, -0.010)], 8);
    strap([P.put(0.070, n + 0.014, 0.043), P.put(0.078, n + 0.046, 0.027), P.put(0.082, n + 0.060, 0), P.put(0.078, n + 0.046, -0.029), P.put(0.070, n + 0.014, -0.045)], 15); });
}
function flatSole(l, P, c, w, hh) { const o = [], bend = (l.foot.toe || 0); for (const u of [0.001, hh]) for (const [f, q, r] of [[-0.022, 0, 0.037], [0.09, -0.004, 0.044]]) for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; o.push(pt(P.put(f + r * w * Math.cos(a), -Stride.ANK + u, q + r * w * Math.sin(a)))); }
  const t = []; for (const u of [0.001, hh]) for (const [f, q, r] of [[0.115, -0.004, 0.046], [0.165, 0.004, 0.041]]) for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; t.push(pt(P.toe(f + r * w * Math.cos(a), -Stride.ANK + u, q + r * w * Math.sin(a)))); }
  cloth([hullOf(o), hullOf(t)], c, { sh: 0.010, rw: 3 }); }
const SHOES = { sneaker: { high: 0.05, laces: 1, cap: 1 }, shoe: { high: 0.02 }, slipper: { high: 0 }, boot: { high: 0.14, wide: 1.12 }, sandal: { high: 0 }, chappal: { high: 0 } };
function shoe(l0, i, w, k) {   // fitted over the locked foot, so it bends where the foot bends
  const st = Object.assign({}, SHOES[w.style] || SHOES.shoe, w), openTop = dot(nrm(sub(l0.knee, l0.ank)), [sP * cT, sT, cP * cT]) > 0.06, c = fabric(w.color || st.color || '#5a4668');
  sized(k, q => { const l = legIn(l0, q, k), P = footFrame(l, i), n = -Stride.ANK, up = nrm(sub(l.knee, l.ank)), W = st.wide || 1, h = st.up && w.high === undefined ? len(sub(l.knee, l.ank)) * st.up : st.high;
    const U = [sw([R4(P.put(-0.024, n + 0.042, 0), 0.037 * W), R4(P.put(0.05, n + 0.045, -0.006), 0.037 * W), R4(P.put(0.11, n + 0.042, -0.004), 0.043 * W)], 14), sw([R4(P.put(0.10, n + 0.042, -0.004), 0.043 * W), R4(P.toe(0.13, n + 0.040, -0.002), 0.042 * W), R4(P.toe(0.165, n + 0.036, 0.004), 0.036 * W)], 8), cyl(P.put(0, -0.01, 0), add(l.ank, up, h + 0.012), 0.044 * W, (h > 0.08 ? 0.058 : 0.043) * W), sw([R4(P.put(0, 0, 0), 0.042 * W), R4(P.put(0.05, -0.020, 0), 0.036 * W), R4(P.put(0.10, -0.034, 0), 0.030 * W)], 10)];
    shoeShape(st, U, P, l, up, h, k); cloth(U, c, { sh: 0.026 });
    if (st.cap) { g.save(); clipTo(U); const z = pj(P.toe(0.178, n + 0.02, 0.004)); g.fillStyle = typeof st.toe === 'string' ? st.toe : '#fbeedb'; g.fill(ell(z[0], z[1], 0.050 * cam.s, 0.034 * cam.s)); g.restore(); }
    flatSole(l, P, fabric(w.sole || (st === null || w.style === 'sneaker' ? '#f4ead8' : mulC(c[0], 0.5))), W, 0.026);
    if (st.laces) for (const f of [0.055, 0.078, 0.100]) { const y = 0.016 - (f - 0.055) * 0.5; ln([P.put(f, y, -0.022), P.put(f + 0.004, y + 0.008, 0), P.put(f, y, 0.022)], 3, w.laceColor || '#fff6e6', 0.4); }
    shoeDetail(st, U, P, l, up, h, c, w, k); if (w.cuff) band(add(l.ank, up, h - 0.002), up, 0.022, 0.062 * W, fabric(w.cuff)); });
}
// ===== 6-head.js =====
// Faces and hair. Drawn round 0,0 with radius 100; every feature sits on a ball, so the head can turn.
const HAIRC = c => ({ fill: c, shade: mixC(mulC(c, 0.55), '#20123a', 0.35), shade2: mixC(mulC(c, 0.62), '#2a1840', 0.30), rim: mixC(c, '#ffb877', lum(c) > 0.7 ? 0.35 : 0.75), line: mixC(mulC(c, 0.5), '#1a1030', 0.4), glint: rgba(mixC(c, '#bfe0f0', 0.5), 0.5) });
const HX = (x, y) => [x * 100, y * 100];
function hairKit(h, st) {
  const B = ball(h.yaw, h.pitch || 0, 100), s = Math.sin(h.yaw * D), sway = h.sway || 0, H = HAIRC(st.color || '#4a2c22'), cl = l => clamp(l, -88 - h.yaw, 88 - h.yaw), q = (l, a, r = 1.08) => { const p = B(cl(l), a, r); return [p[0], p[1]]; };
  const lock = (r, tip, lat, w, k = 0.45, rr = 1.08) => { const S = sway * k, t = q(tip, lat, rr); return curve([q(r - w, 64, 1.1), q(lerp(r - w, tip - w * 0.55, 0.62), lerp(62, lat, 0.62), rr + 0.03), [t[0] + S * 0.5, t[1], 1], q(lerp(r + w, tip + w * 0.75, 0.6), lerp(62, lat, 0.6), rr + 0.03), q(r + w, 64, 1.1)]); };
  const cap = (lat = 40, side = -0.02) => curve([HX(-1.10, side), HX(-1.06, -0.52), HX(-0.66, -1.02), HX(0.02, -1.19), HX(0.68, -1.0), HX(1.05 - 0.03 * s, -0.5), HX(1.05 - 0.07 * s, -0.12), ...[70, 46, 20, -8, -36, -62].map(l => q(l, lat, 1.05))]);
  const side = (l, d, w, len = 93) => { const a = B(cl(l), 34, 1.09), b = B(cl(l + d), -8, 1.11), x = b[0] + sway * 0.35, S = sway * 0.8; len = Math.max(len, b[1] + w * 0.9); return curve([[a[0] - w, a[1]], [x - w * 0.95, b[1]], [x - w * 0.6 + S * 0.6, len * 0.67], [x + w * 0.15 + S, len, 1], [x + w * 0.62 + S * 0.5, len * 0.54], [x + w * 0.7, b[1]], [a[0] + w, a[1] - 4]]); };
  const put = (P, o = {}) => form(P, { fill: H.fill, shade: H.shade, shade2: H.shade2, sh: 18, rim: H.rim, rw: 4.4, lw: h.lw, ...o });
  const glints = P => { g.save(); clipTo(P); for (let i = -5; i <= 5; i++) { const l = i * 13 + 4, a = B(cl(l), 63, 1.12), b = B(cl(l + 2), 50 - (i & 1) * 7, 1.12); stroke([[a[0], a[1]], [(a[0] + b[0]) / 2 + 1, (a[1] + b[1]) / 2], [b[0], b[1]]], 11, H.glint, 0.05); } g.restore(); };
  const part = list => { for (const [r, t, la] of list) stroke([q(r, 56, 1.1), q((r + t) / 2, 38, 1.11), q(t, la, 1.09)], 3, H.line, 0.05); };
  const curls = (list, seed, n, box4) => { const r = rnd(seed); for (let i = 0; i < n; i++) { const x = lerp(box4[0], box4[1], r()), y = lerp(box4[2], box4[3], r()), k = 5 + r() * 5; stroke([[x - k, y], [x - k * 0.3, y - k], [x + k * 0.8, y - k * 0.4], [x + k * 0.5, y + k * 0.6]], 3.2, x * LX > 10 && y < -40 ? rgba(H.rim, 0.55) : rgba(mixC(H.fill, '#c08a90', 0.4), 0.5), 0.1); } };
  const backMass = (len, wide = 1.17) => { const e = len; return curve([HX(-0.4 - 0.1 * s, -1.15), HX(-1.0, -0.72), HX(-wide - 0.05 * s, 0), HX(-wide - 0.1 * s + sway * 0.004, e * 0.58), [(-1.12 - 0.1 * s) * 100 + sway * 0.95, e * 100, 1], [(-0.72 - 0.1 * s) * 100 + sway * 0.7, e * 88], [-42 + sway * 0.6, e * 102, 1], [10 + sway * 0.4, e * 86], [(0.62 - 0.12 * s) * 100 + sway * 0.6, e * 102, 1], [(0.82 - 0.1 * s) * 100 + sway * 0.7, e * 88], [(1.1 - 0.14 * s) * 100 + sway * 0.95, e * 97, 1], HX(1.13 - 0.12 * s, 0.4), HX(1.13 - 0.05 * s, -0.2), HX(0.92, -0.8), HX(0.35, -1.15)]); };
  return { B, s, H, q, cl, lock, cap, side, put, glints, part, curls, backMass, sway, h, st };
}
const fringeOf = (k, f) => f === 'none' ? [] : f === 'side' ? [k.lock(30, 58, 16, 16), k.lock(16, 40, 22, 17), k.lock(4, 18, 28, 15), k.lock(-14, -38, 20, 16), k.lock(-30, -58, 10, 14)] : f === 'short' ? [k.lock(44, 52, 30, 10), k.lock(26, 34, 26, 11), k.lock(8, 14, 30, 11), k.lock(-10, -8, 26, 11), k.lock(-28, -30, 28, 11), k.lock(-46, -50, 26, 11)] : [k.lock(52, 62, 2, 12), k.lock(34, 47, 13, 13), k.lock(12, 27, 8, 18), k.lock(-10, 2, 18, 11), k.lock(-30, -17, 5, 19), k.lock(-54, -46, 12, 13)];
const PARTL = [[42, 52, 22], [20, 32, 20], [-2, 10, 24], [-22, -9, 20], [-42, -33, 20]];
const cowlick = k => curve([HX(-0.02, -1.12), [-4 + k.sway * 0.5, -140], [18 + k.sway * 1.5, -156, 1], [16 + k.sway * 0.6, -134], HX(0.2, -1.12)]);
const HAIR = {
  bald: {},
  balding: { back(k) { puff([[-92, -34, 22], [-103, -8, 24], [-98, 20, 22], [-80, 40, 18]].map(([x, y, r]) => [x + k.sway * 0.1, y, r]), { fill: k.H.shade, shade: k.H.line, sh: 12, rim: k.H.rim, rw: 4, lw: k.h.lw }); }, front(k) { puff([[-88, -46, 15], [-92, -24, 19], [-94, 0, 18]].map(([x, y, r]) => [x + k.sway * 0.05, y, r]), { fill: k.H.fill, shade: k.H.shade, sh: 10, rim: k.H.rim, rw: 4, lw: k.h.lw }); puff([[97, -34, 9], [99, -20, 10]], { fill: k.H.fill, shade: k.H.shade, sh: 6, rim: k.H.rim, rw: 3, lw: k.h.lw }); } },
  bob: { back(k) { k.put([k.backMass(1.08)], { fill: k.H.shade, shade: k.H.line, shade2: null }); }, front(k) { const P = [k.cap(), k.side(-72, -6, 22), k.side(74, 4, 15), ...fringeOf(k, k.st.fringe)]; if (k.st.cowlick) P.push(cowlick(k)); k.put(P); k.glints(P); k.part(PARTL); } },
  long: { back(k) { k.put([k.backMass(k.st.length || 1.9, 1.2)], { fill: k.H.shade, shade: k.H.line, shade2: null }); }, front(k) { const P = [k.cap(), k.side(-72, -6, 22, 150), k.side(74, 4, 14, 140), ...fringeOf(k, k.st.fringe || 'side')]; k.put(P); k.glints(P); k.part(PARTL); } },
  ponytail: { back(k) { const S = k.sway; g.save(); g.translate(118 * VW, -58 * VW); const P = curve([[-78, -78], [-128, -92], [-168 + S * 0.4, -40], [-172 + S, 30], [-146 + S * 1.6, 92, 1], [-132 + S, 40], [-118 + S * 0.4, -10], [-84, -44]]); k.put([P]); k.put([curve([[-92, -84], [-74, -88], [-70, -52], [-90, -46]])], { fill: k.st.tie || '#e8623f', shade: '#8a2f4a', sh: 7 }); g.restore(); k.put([curve([HX(-0.2, -1.12), HX(-0.98, -0.8), HX(-1.1, -0.1), HX(-0.92, 0.34), HX(-0.3, 0.2)])], { fill: k.H.shade }); }, front(k) { const P = [k.cap(44), k.side(-76, -4, 13, 34), ...fringeOf(k, k.st.fringe || 'side')]; k.put(P); k.glints(P); k.part(PARTL); } },
  bun: { back(k) { g.save(); g.translate(50 * VW, -10 * VW); k.put([[-52, -112, 46], [-74, -98, 34], [-34, -132, 30]].map(([x, y, r]) => { const e = ell(x, y, r, r); e.bb = [x - r, y - r, x + r, y + r]; return e; })); stroke([[-84, -112], [-58, -128], [-30, -112], [-46, -92]], 4, rgba(k.H.line, 0.5), 0.1); g.restore(); k.put([curve([[-100, 24], [-116, -28], [-88, -88], [-10, -112], [70, -92], [104, -30], [92, 20], [0, 30]])], { fill: k.H.shade2, rim: null }); },
    front(k) { const q = k.q; k.put([curve([[-102, 6], [-112, -50], [-70, -104], [2, -120], [72, -100], [104, -46], q(68, 6, 1.04), q(58, 30, 1.04), q(34, 50, 1.06), q(6, 60, 1.06), q(-22, 52, 1.06), q(-50, 32, 1.05), q(-66, 8, 1.04)])]); for (const [a, b] of [[-10, -52], [-2, -34], [6, 14], [14, 40], [20, 58]]) stroke([q(a, 80, 1.14), q(lerp(a, b, 0.5), 70, 1.15), q(b, 60, 1.1)], 4, rgba(k.H.line, 0.5), 0.05); } },
  short: { back(k) { k.put([curve([HX(-0.2, -1.12), HX(-0.95, -0.82), HX(-1.12, -0.2), [-104, 30, 1], [-88, 22], [-80, 50, 1], HX(-0.5, 0.40), HX(0.2, -0.4)])], { fill: k.H.shade, shade2: null }); }, front(k) { const S = k.sway, tuft = (x, y, d, w = 22) => curve([[x - w, y + 22], [x - w * 0.5 + d * 0.3, y - 4], [x + d + S * 0.5, y - 24, 1], [x + w * 0.5, y + 2], [x + w, y + 22]]), P = [k.cap(46, -0.05), ...fringeOf(k, k.st.fringe || 'short'), ...(k.st.cowlick ? [tuft(-60, -96, -30, 30), tuft(-24, -114, -34, 36), tuft(20, -116, 20, 38), tuft(58, -100, 30, 30), curve([[-30, -108], [-26, -140], [-2 + S * 0.5, -160], [34 + S, -158, 1], [16 + S * 0.5, -142], [18, -112]])] : [tuft(-46, -104, -24), tuft(-10, -120, -14), tuft(30, -116, 14), tuft(64, -98, 26)]), k.side(-78, 0, 11, 14)]; k.put(P); k.glints(P); k.part(PARTL.slice(1)); } },
  spiky: { back(k) { HAIR.short.back(k); }, front(k) { const S = k.sway, sp = (a, l, w) => { const c = Math.cos(a * D), n = -Math.sin(a * D); return curve([[c * 92 - n * w, n * 92 + c * w], [c * (96 + l) + S, n * (96 + l), 1], [c * 92 + n * w, n * 92 - c * w]]); }, P = [k.cap(46, -0.05), ...fringeOf(k, k.st.fringe || 'short'), sp(160, 34, 20), sp(138, 44, 22), sp(114, 48, 22), sp(90, 52, 22), sp(66, 48, 22), sp(42, 38, 20)]; k.put(P); k.glints(P); } },
  curly: { back(k) { const P = []; for (let i = 0; i < 9; i++) P.push([-104 + Math.sin(i * 1.7) * 12 + k.sway * i * 0.06, -70 + i * 17, 26 + 4 * Math.sin(i * 2.3)], [92 + Math.sin(i * 2.1) * 8 + k.sway * i * 0.06, -70 + i * 16, 22 + 3 * Math.sin(i * 2.9)]); P.push([0, 0, 96]); puff(P, { fill: k.H.shade, shade: k.H.line, sh: 16, rim: k.H.rim, rw: 4, lw: k.h.lw }); }, front(k) { const P = [[-88, -62, 30], [-62, -96, 32], [-22, -112, 32], [22, -114, 32], [60, -98, 30], [90, -66, 27], [-104, -24, 24], [102, -30, 21], ...[-46, -20, 6, 32, 56].map((l, i) => { const p = k.q(l, 44 + (i & 1) * 5, 1.04); return [p[0], p[1] - 6, 23]; }), [0, -72, 60]]; puff(P, { fill: k.H.fill, shade: k.H.shade, sh: 16, rim: k.H.rim, rw: 5, lw: k.h.lw }); k.curls(0, 7, 24, [-90, 90, -118, -60]); } },
  afro: { back(k) { const P = []; for (let i = 0; i < 17; i++) { const a = (150 + i * 15) * D; P.push([Math.cos(a) * 104 - 6 + k.sway * 0.3, -58 + Math.sin(a) * 96, 44 + 7 * Math.sin(i * 2.4)]); } P.push([-6, -58, 112]); puff(P, { fill: k.H.fill, shade: k.H.shade, shade2: k.H.shade2, sh: 40, rim: k.H.rim, rw: 6, lw: k.h.lw }); const r = rnd(11); for (let i = 0; i < 60; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 128, X = -6 + Math.cos(a) * d, Y = -62 + Math.sin(a) * d * 0.92, n = 5 + r() * 5; stroke([[X - n, Y], [X - n * 0.3, Y - n], [X + n * 0.8, Y - n * 0.4], [X + n * 0.5, Y + n * 0.6]], 3.2, X * LX > 10 && Y < -40 ? rgba(k.H.rim, 0.5) : rgba(mixC(k.H.fill, '#c08a90', 0.4), 0.5), 0.1); } },
    front(k) { const q = k.q; k.put([curve([[-103, 2], [-112, -60], [-70, -112], [0, -128], [72, -110], [104, -50], ...[62, 40, 16, -10, -36, -60].map((l, i) => q(l, 46 + (i % 2) * 4, 1.04)), [-88, -26]])], { rim: null }); } },
};
const HATS = {
  headband(k, w) { const c = fabric(w.color || '#f2b63c'), sm = k.st.style !== 'afro' && k.st.style !== 'curly'; if (sm) { g.save(); g.translate(0, 8); g.scale(0.94, 0.98); } form([curve([[-110, -62], [-106, -84], [-50, -112], [8, -121], [64, -110], [106, -80], [110, -58], [64, -84], [8, -95], [-50, -87]])], { fill: c[0], shade: c[1], sh: 9, rim: c[3], rw: 3, lw: k.h.lw }); if (w.bow !== false) form([curve([[-74, -88], [-100, -110], [-110, -92], [-88, -84], [-108, -68], [-90, -62]].map(p => [LX < 0 && VW > 0.5 ? -p[0] : p[0], p[1]]))], { fill: c[0], shade: c[1], sh: 6, lw: k.h.lw }); if (sm) g.restore(); if (k.st.style === 'afro') puff([[108, -66, 21], [117, -38, 19], [98, -88, 17]], { fill: k.H.fill, shade: k.H.shade, sh: 12, rim: k.H.rim, rw: 5, lw: k.h.lw }); },
  beanie(k, w) { const c = fabric(w.color || '#e86a3a'), b = fabric(w.band || mixC(c[0], '#ffb060', 0.25)); g.save(); g.translate(0, -9); form([curve([[-108, -34], [-110, -84], [-74, -134], [-6, -156], [64, -138], [106, -86], [106, -34], [0, -46]])], { fill: c[0], shade: c[1], shade2: c[2], sh: 24, rim: c[3], rw: 5, lw: k.h.lw }); for (const x of [-66, -36, -4, 30, 62]) stroke([[x * 0.55 - 4, -146 + Math.abs(x) * 0.16], [x * 0.95, -110], [x * 1.08, -68]], 4.4, rgba(c[2], 0.55), 0.1); form([curve([[-114, -26], [-116, -56], [-60, -78], [0, -84], [62, -78], [114, -54], [112, -26], [58, -46], [0, -52], [-58, -46]])], { fill: b[0], shade: b[1], sh: 11, rim: b[3], rw: 4, lw: k.h.lw }); for (let i = -5; i <= 5; i++) stroke([[i * 20, -78 + i * i * 0.9], [i * 20.6, -52 + i * i * 0.85]], 3.4, rgba(b[2], 0.55), 0.2); g.restore(); },
  cap(k, w) { const c = fabric(w.color || '#3f6ea8'), p = fabric(w.peak || w.color || '#3f6ea8'), a = k.q(-46, 36, 1.12), b = k.q(52, 36, 1.12), m = k.q(6, 22, 1.5); form([curve([[-108, -36], [-110, -84], [-72, -128], [-4, -142], [66, -126], [106, -82], [108, -38], [0, -52]])], { fill: c[0], shade: c[1], shade2: c[2], sh: 24, rim: c[3], rw: 5, lw: k.h.lw }); stroke([[-4, -142], [m[0] * 0.5, -100], [m[0] * 0.7, -56]], 4, rgba(c[2], 0.6), 0.2); form([curve([[a[0], a[1] - 8, 1], [(a[0] + b[0]) / 2, a[1] - 24], [b[0], b[1] - 8, 1], [m[0] + 34, m[1] + 6], [m[0], m[1] + 14], [m[0] - 44, m[1] + 4]])], { fill: p[0], shade: p[1], sh: 9, rim: p[3], rw: 4, lw: k.h.lw }); },
  sunhat(k, w) { const c = fabric(w.color || '#e8c27a'), b = fabric(w.band || '#d8433f'); form([curve([[-196, -40], [-120, -84], [0, -98], [120, -86], [190, -44], [120, -34], [0, -46], [-120, -30]])], { fill: c[0], shade: c[1], sh: 14, rim: c[3], rw: 4, lw: k.h.lw }); const d = curve([[-92, -62], [-86, -126], [-40, -156], [30, -158], [80, -128], [92, -66], [0, -84]]); form([d], { fill: c[0], shade: c[1], shade2: c[2], sh: 20, rim: c[3], rw: 4, lw: k.h.lw }); form([curve([[-94, -58], [-92, -84], [0, -104], [90, -88], [94, -62], [0, -80]])], { fill: b[0], shade: b[1], sh: 8, lw: k.h.lw }); },
};
const BEARDS = {
  full(k, H, h) { const s = k.s, a = -100 - 18, q = (l, t, r) => { const p = k.B(clamp(l, a, 92 - h.yaw), t, r); return [p[0], p[1]]; }, sx = 34 * s, o = (h.open || 0) * 12; form([curve([q(-86, 12, 1.03), q(-84, -14, 1.10), [-100, 58], [-106, 84, 1], [-80, 92], [-66, 122, 1], [-40, 120 + o], [sx - 14, 150 + o, 1], [sx + 14, 132 + o], [sx + 40, 146 + o, 1], [68, 116], [92, 112, 1], [96, 78], [108 - 14 * s, 62, 1], q(76, -12, 1.06), q(72, 12, 1.0), q(58, -18, 1.0), q(32, -28, 1.02), q(0, -26, 1.04), q(-32, -28, 1.02), q(-62, -18, 1.0)])], { fill: H.fill, shade: H.shade, shade2: H.shade2, sh: 22, rim: H.rim, rw: 4.4, lw: h.lw }); for (const [x, y, e] of [[-70, 70, 1], [-46, 92, 1], [-8, 108, 0], [26, 104, 0], [58, 88, -1], [78, 62, -1]]) stroke([[x + e * 6, y - 16], [x, y], [x - e * 2, y + 16]], 4.4, rgba(H.line, 0.55), 0.05); },
  stubble(k, H, h, face) { g.save(); g.clip(face); g.fillStyle = rgba(H.fill, 0.28); const q = (l, t) => { const p = k.B(k.cl(l), t, 1); return [p[0], p[1]]; }; g.fill(curve([q(-80, -8), q(-52, -22), q(-22, -27), q(0, -24), q(22, -27), q(52, -22), q(80, -8), [140, 140], [-140, 140]])); g.restore(); },
};
function moustache(k, H, h, big = 1) { const p = k.B(0, -31, 1.12), n = [p[0], p[1]], W = sd => { const z = big * Math.max(0.55, 1 - Math.max(0, sd * k.s) * 0.55); return curve([[n[0], n[1] - 8], [n[0] + sd * 26 * z, n[1] - 9], [n[0] + sd * 50 * z, n[1] + 6], [n[0] + sd * 66 * z, n[1] - 4, 1], [n[0] + sd * 56 * z, n[1] + 21], [n[0] + sd * 28 * z, n[1] + 24], [n[0] + sd * 2, n[1] + 12]]); }; form([W(-1), W(1)], { fill: mixC(H.fill, '#ffc080', 0.15), shade: H.shade, sh: 9, rim: H.rim, rw: 3, lw: h.lw }); }

function mouthOn(m, h, st, lw) {   // smile -1..1, open 0..1, wide, round, teeth
  const rd = h.round || 0, wd = h.wide2 || 0, op = h.open || 0, sm = (h.smile || 0) * 10 * (1 - 0.7 * rd), mw = 100 * (0.17 + 0.09 * Math.max(0, h.smile || 0)) * Math.cos(h.yaw * D * 0.9) * (st.mouth || 1) * (1 + 0.28 * wd - 0.5 * rd), lc = st.lips, ho = op * (1 + 0.35 * rd);
  if (op > 0.05) { const mo = curve([[m[0] - mw, m[1] - sm * 0.6, rd > 0.4 ? 0 : 1], [m[0], m[1] + 1 - 8 * rd * op], [m[0] + mw, m[1] - sm * 0.6, rd > 0.4 ? 0 : 1], [m[0] + mw * 0.66, m[1] + ho * 20], [m[0], m[1] + ho * 30], [m[0] - mw * 0.66, m[1] + ho * 20]]); g.fillStyle = '#7a2540'; g.fill(mo); g.save(); g.clip(mo); g.fillStyle = '#ee7a78'; g.fill(ell(m[0], m[1] + ho * 32, mw * 0.62, ho * 15)); if (op > 0.25 || h.teeth) { g.fillStyle = '#fff4e6'; g.fill(curve([[m[0] - mw, m[1] - 14], [m[0] + mw, m[1] - 14], [m[0] + mw * 0.7, m[1] + 5 * ho + 2 * (h.teeth || 0)], [m[0], m[1] + 9 * ho + 3 * (h.teeth || 0)], [m[0] - mw * 0.7, m[1] + 5 * ho + 2 * (h.teeth || 0)]])); } g.restore(); g.lineJoin = 'round'; g.lineWidth = lc ? 5.5 : 3; g.strokeStyle = lc || INK; g.stroke(mo); if (lc) { g.lineWidth = 2; g.strokeStyle = INK; g.stroke(mo); } }
  else { if (lc) { g.fillStyle = lc; g.fill(curve([[m[0] - mw * 0.8, m[1] - sm * 0.3], [m[0] - 5, m[1] - 5], [m[0], m[1] - 3], [m[0] + 5, m[1] - 5], [m[0] + mw * 0.8, m[1] - sm * 0.3], [m[0], m[1] + 10]])); } stroke([[m[0] - mw, m[1] - sm * 0.55], [m[0] - mw * 0.4, m[1] + sm * 0.18], [m[0] + mw * 0.4, m[1] + sm * 0.18], [m[0] + mw, m[1] - sm * 0.55]], 4.4, INK, 0.2); }
}
// st = skin.face, hr = skin.hair, hat = skin.hat
function drawHead(h, st, hr, hat, part) {
  if (hat) hr = dvPress(hatHair(hr, hat), hat);   // costume hats (6-costume.js) may cover or press the hair
  if (hat && TUCKED[hat.type] && !hr.fringe && !['bob', 'long', 'wavy', 'braid'].includes(hr.style)) hr = Object.assign({}, hr, { fringe: 'none' }); const k = hairKit(h, hr), Hs = HAIR[hr.style] || HAIR.short, B = k.B, s = k.s, P2 = (l, a, r = 1) => { const v = B(l, a, r); return [v[0], v[1]]; }, line = rgba(mixC(C.skinD, '#40101e', 0.3), 0.8);
  // a hat slides down with a bowed head: hair above its band stays inside it
  const hatY = 80 * (Math.sin(42 * D) - Math.sin((42 + clamp(h.pitch || 0, -40, 20 - 14 * VW)) * D)), tuck = fn => { if (hat && hat.type === 'bubble') return hatClip(hat, k, fn); if (!hat || !TUCKED[hat.type] || hat.type !== 'mukut' && !['short', 'curly', 'spiky', 'quiff', 'bob', 'long', 'wavy', 'buzz', 'locs', 'braid', 'ponytail', 'bun', 'chignon', 'bowl', 'topknot', 'sidecut', 'flame', 'drill', 'heroic', 'twintails', 'odango', 'mohawk', 'snakes'].includes(hr.style)) return fn(); g.save(); g.clip(curve([[-260, -84 + hatY, 1], [260, -84 + hatY, 1], [260, 520, 1], [-260, 520, 1]])); fn(); g.restore(); };
  if (part === 'back' && st.heads) dvHeads(h, st, hr, hat);   // more faces beside this one (6-divine.js)
  if (st.kind || st.beast) return fxOther(k, h, st, hat, hatY, part);
  if (part === 'back') { if (Hs.back && (!fxCowl(st) || FX_BEHIND.includes(hr.style))) tuck(() => Hs.back(k)); dvHairBack(k, hr); fxBack(k, h, st); if (hat && HATBACK[hat.type]) { g.save(); g.translate(0, hatY * hatSlide(hat)); HATBACK[hat.type](k, hat, st); g.restore(); } return; }
  const jw = st.jaw, jy = 0.76, ch = st.chin, cw = st.cheek, drop = (h.open || 0) * 4;
  const face = curve([HX(0, -1), HX(-0.72, -0.72), HX(-0.98, -0.08), HX(-cw + 0.05 * s, 0.34), HX(-jw + 0.26 * s, jy - 0.05 * s), [0.34 * s * 100, ch * 100 + drop], HX(jw + 0.24 * s, jy + 0.05 * s), HX(cw + 0.03 * s, 0.36), HX(0.95 - 0.065 * s, 0.02), HX(0.97 - 0.02 * s, -0.28), HX(0.72, -0.72)]);
  const ears = FX_NOEARS.includes(hr.style) || FX_EARS[st.ears] || fxCowl(st) ? [] : [-1, 1].map(sd => ({ v: B(sd * 92, -6, 1.02), sd })).filter(e => e.v[2] > -0.62).map(({ v, sd }) => { const x = clamp(v[0], -90, 90); return { v: [x, v[1]], sd, p: curve([[x - 4 * sd, v[1] - 22], [x + 12 * sd, v[1] - 24], [x + 17 * sd, v[1] - 6], [x + 9 * sd, v[1] + 14], [x + 1 * sd, v[1] + 23], [x - 8 * sd, v[1] + 8]]) }; });
  form([...ears.map(e => e.p), face], { fill: C.skin, shade: C.skinS, sh: 20 + 10 * (1 - Math.abs(s)), rim: C.rim, rw: 4, lw: h.lw });
  for (const { v, sd } of ears) stroke([[v[0] + 10 * sd, v[1] - 14], [v[0] + 2 * sd, v[1] - 9], [v[0] + 5 * sd, v[1] + 3], [v[0] + 1 * sd, v[1] + 11]], 3.4, line, 0.1);
  g.save(); g.clip(face); if (!['bald', 'balding', 'buzz', 'wisp', 'mohawk'].includes(hr.style) || (hat && !HATLIGHT[hat.type])) { g.fillStyle = 'rgba(120,50,80,.28)'; const y = hat && TUCKED[hat.type] ? 34 : ['bun', 'topknot', 'odango'].includes(hr.style) ? 44 : ['afro', 'curly'].includes(hr.style) ? 36 : 20, q = l => { const p = B(l, y); return [p[0] - 5 * LX, p[1] + 8]; }; g.fill(curve([[-140, -140], [150, -140], [130, q(60)[1]], q(40), q(18), q(0), q(-20), q(-42), [-130, q(-60)[1]]])); }
  for (const l of [-41, 41]) { const p = B(l, -24); if (p[2] > 0.1) { const c = st.blushColor || (lum(C.skin) > 0.45 ? '#ec605c' : '#e2543c'), gr = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], 30); gr.addColorStop(0, rgba(c, 0.45 * (st.blush === undefined ? 1 : st.blush))); gr.addColorStop(1, rgba(c, 0)); g.fillStyle = gr; g.fillRect(p[0] - 34, p[1] - 34, 68, 68); if (st.freckles) { g.fillStyle = rgba(C.skinD, 0.6); for (const [x, y] of [[-14, -6], [-4, 2], [6, -5], [15, 3], [0, -12]]) g.fill(ell(p[0] + x, p[1] + y, 2.3, 2.1)); } else if (st.cheekLines) for (const d of [-7, 1, 9]) stroke([[p[0] + d + 3, p[1] - 5], [p[0] + d, p[1] + 5]], 2, rgba('#be3e50', 0.4), 0.3); } }
  if (st.vanara) dvMuzzle(k, st); g.restore();
  if (st.wrinkles) { const c = rgba(C.skinD, 0.5); for (const sd of [-1, 1]) { stroke([P2(sd * 46, -10), P2(sd * 52, -14), P2(sd * 56, -20)], 3, c, 0.05); stroke([P2(sd * 20, -30), P2(sd * 25, -38), P2(sd * 23, -45)], 3.6, c, 0.05); } stroke([P2(-14, 34), P2(0, 36), P2(14, 34)], 3, c, 0.05); }
  const BH = st.beard && HAIRC(st.beardColor || hr.color || '#5a3420'); if (st.beard && BEARDS[st.beard]) hatClip(hat, k, () => BEARDS[st.beard](k, BH, h, face));
  fxUnder(k, h, st, face);
  const e = st.eyes, lat = e.y, up = (h.brow || 0) * 8, tl = h.browTilt || 0;
  for (const sd of [-1, 1]) { const L = e.gap * sd, p = B(L, lat, 0.98), z = Math.cos((L + h.yaw) * D); if (p[2] < 0.12) continue;
    g.save(); g.clip(face); fxEye(e, [p[0], p[1]], 100 * e.w * z ** 0.85, 100 * e.h, { side: sd, blink: h.blink || 0, happy: h.happy || 0, wide: h.wide || 0, look: h.look || [0, 0], pupil: 0.5, c1: e.c[0], c2: e.c[1], c3: e.c[2] }); g.restore();
    if (st.lashes) for (const dy of [-4, -11]) { const x = p[0] + sd * 100 * e.w * z * (1.02 - (dy < -5 ? 0.1 : 0)), y = p[1] - 3 + dy + (h.blink || 0) * 14; stroke([[x - sd * 4, y + 2], [x + sd * 6, y - 3], [x + sd * 11, y - 9]], 4.4, INK, 0.05); }
    const b = st.brow, bl = b.y + up, d = b.w; stroke([P2(L - d * sd, bl - 1 + 6 * tl, 1.03), P2(L, bl + 3, 1.04), P2(L + d * sd, bl - 3 - 5 * tl, 1.03)], b.t, b.c, 0.3); }
  fxMarks(k, h, st);
  const n = st.nose, nr = n.size, np = B(0, n.y, 1.1 + nr * 0.006);
  if (FX_BEARD[st.beard] || st.moustache) { if (FX_BEARD[st.beard]) { const m = P2(0, -49, 1.06); mouthOn(m, { ...h, open: Math.max(h.open || 0, 0.16) }, { ...st, lips: null, mouth: 0.9 }, h.lw); } (typeof st.moustache === 'string' ? fxMoustache : moustache)(k, BH || HAIRC(st.beardColor || hr.color || '#5a3420'), h, typeof st.moustache === 'string' ? st.moustache : FX_BEARD[st.beard] ? 1 : 0.8); }
  if (nr) { const x = np[0], y = np[1], c = n.color || mixC(C.skin, '#e2705c', 0.22); form([curve([[x - nr, y - nr * 0.16], [x - nr * 0.5, y - nr * 0.86], [x + nr * 0.6, y - nr * 0.8], [x + nr * 1.05, y + nr * 0.04], [x + nr * 0.6, y + nr * 0.78], [x - nr * 0.6, y + nr * 0.78]])], { fill: c, shade: C.skinS, sh: nr * 0.4, rim: C.rim, rw: 3, lw: nr > 18 ? h.lw * 0.85 : 0 }); if (nr <= 18) stroke([[x - nr * 0.95, y - nr * 0.25], [x - nr * 1.08, y + nr * 0.35], [x - nr * 0.45, y + nr * 0.88], [x + nr * 0.45, y + nr * 0.88], [x + nr * 1.1, y + nr * 0.3], [x + nr * 0.95, y - nr * 0.3]], 4, line, 0.15); g.fillStyle = 'rgba(255,246,230,.8)'; g.fill(ell(x + nr * 0.32 * LX, y - nr * 0.44, nr * 0.24, nr * 0.16, -0.4 * LX)); }
  else { stroke([[np[0] - 7 + 3 * s, np[1] + 6], [np[0] + 1 + 3 * s, np[1] + 9], [np[0] + 7 + 2 * s, np[1] + 4]], 4.4, line); if (n.bridge) stroke([[np[0] - 5 + 9 * s, np[1] - 26], [np[0] + 2 + 9 * s, np[1] - 14]], 3, line, 0.05); g.fillStyle = 'rgba(255,240,214,.8)'; g.fill(ell(np[0] + 2 * LX, np[1] - 2, 3.4, 2.4, -0.4 * LX)); }
  if (!FX_BEARD[st.beard]) mouthOn(P2(0, st.moustache ? -46 : -39 - nr * 0.2), h, st, h.lw);
  fxAtMouth(k, h, st, FX_BEARD[st.beard] ? P2(0, -49, 1.06) : P2(0, st.moustache ? -46 : -39 - nr * 0.2));
  fxUnderHair(k, st);
  if (Hs.front && !fxCowl(st)) tuck(() => Hs.front(k)); if (hr.moon || hr.stream || hr.feather || hr.flowers) dvHair(k, hr, hat); if (st.earrings) for (const sd of Math.abs(h.yaw) < 9 ? [-92, 92] : [-92]) { const v = B(sd, -20, 1.02), x = clamp(v[0], -88, 88) + (sd > 0 ? 2 : 0); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(ell(x - 1, v[1] + 17, 13, 15)); g.lineWidth = 4.6; g.strokeStyle = typeof st.earrings === 'string' ? st.earrings : '#ffcf6b'; g.stroke(ell(x - 1, v[1] + 17, 13, 15)); }
  if (st.glasses) { const c = st.glasses === true ? '#2fb3a4' : st.glasses, w = 37, zz = sd => Math.max(0.35, Math.cos((e.gap * sd + h.yaw) * D)) ** 0.8, a = B(-e.gap, lat, 1.08), b = B(e.gap, lat, 1.08), ka = w * zz(-1), kb = w * zz(1), two = (p, W) => { stroke(p, W + 4.5, INK, 0.9); stroke(p, W, c, 0.9); };
    for (const [p, x] of [[a, ka], [b, kb]]) { const q = ell(p[0], p[1], x, w); g.fillStyle = 'rgba(210,244,250,.18)'; g.fill(q); g.lineWidth = 10.5; g.strokeStyle = INK; g.stroke(q); g.lineWidth = 6; g.strokeStyle = c; g.stroke(q); stroke([[p[0] - x * 0.55, p[1] - 4], [p[0] - x * 0.4, p[1] - 20], [p[0] - x * 0.05, p[1] - 27]], 5, 'rgba(255,255,255,.85)', 0.1); }
    two([[a[0] + ka, a[1] - 5], [(a[0] + ka + b[0] - kb) / 2, a[1] - 11], [b[0] - kb, b[1] - 5]], 5.5); two([[a[0] - ka, a[1] - 5], [(a[0] - ka - 92) / 2, -7], [-92, -8]], 5); }
  fxTop(k, h, st);
  if (hat && HATS[hat.type]) { g.save(); g.translate(0, hatY * hatSlide(hat)); HATS[hat.type](k, hat, st); g.restore(); }
  fxLast(k, h, st, hat);
}
// ===== 6-wardrobe.js =====
// More hair and hats. Same drawing space as 6-head.js: head radius 100 round 0,0, the face looks toward +x.
const blobs = (list, o) => puff(list, o), rope = (k, pts, r0, r1, c, o = {}) => k.put([tube(sample(pts, 12).map((p, i) => [p[0], p[1], lerp(r0, r1, i / 12)]), 30)], { fill: c || k.H.fill, sh: r0 * 0.7, ...o });
const plait = (k, pts, r, tie) => { const P = sample(pts, 9), n = P.length; for (let i = n - 1; i >= 0; i--) { const p = P[i], a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], t = Math.atan2(b[1] - a[1], b[0] - a[0]), z = r * (1 - 0.35 * i / n); k.put([ell(p[0] + Math.cos(t + 1.57) * z * 0.28 * (i & 1 ? 1 : -1), p[1] + Math.sin(t + 1.57) * z * 0.28 * (i & 1 ? 1 : -1), z * 1.05, z * 0.78, t + (i & 1 ? 0.6 : -0.6))].map((e, _, l) => (e.bb = [p[0] - z * 1.4, p[1] - z * 1.4, p[0] + z * 1.4, p[1] + z * 1.4], e)), { sh: 7, rw: 2.6 }); }
  const e = P[n - 1], z = r * 0.62; k.put([curve([[e[0] - z * 0.7, e[1] + 2], [e[0] - z * 1.1, e[1] + z * 1.6], [e[0] + k.sway * 0.1, e[1] + z * 2.6, 1], [e[0] + z * 1.1, e[1] + z * 1.6], [e[0] + z * 0.7, e[1] + 2]])], { sh: 6 }); const c = fabric(tie || '#e8623f'); form([ell(e[0], e[1] + 3, z * 0.95, z * 0.55)], { fill: c[0], shade: c[1], sh: 4, lw: k.h.lw }); };
const headBack = (k, low = 0.34) => k.put([curve([HX(-0.2, -1.12), HX(-0.98, -0.8), HX(-1.1, -0.1), HX(-0.92, low), HX(-0.3, low - 0.14)])], { fill: k.H.shade });
Object.assign(HAIR, {
  pigtails: { tail(k, sd) { const b = k.B(sd * 96, 4, 1.08), x = clamp(b[0], -108, 104), y = b[1] + 14, S = k.sway, o = sd < 0 ? -1 : 1, P = curve([[x, y - 16], [x + o * 34 + S * 0.3, y - 6], [x + o * 48 + S * 0.7, y + 46], [x + o * 30 + S * 1.2, y + 104, 1], [x + o * 4 + S * 0.8, y + 58], [x - o * 8 + S * 0.2, y + 14]]); k.put([P]); const c = fabric(k.st.tie || '#e8623f'); form([ell(x + o * 5, y - 6, 13, 17, o * 0.5)], { fill: c[0], shade: c[1], sh: 5, lw: k.h.lw }); },
    back(k) { headBack(k); HAIR.pigtails.tail(k, 1); if (VW > 0.5) HAIR.pigtails.tail(k, -1); }, front(k) { const P = [k.cap(44), k.side(-76, -4, 11, 22), ...fringeOf(k, k.st.fringe || 'full')]; k.put(P); k.glints(P); k.part(PARTL); if (VW <= 0.5) HAIR.pigtails.tail(k, -1); } },
  highpony: { back(k) { const S = k.sway, side = [[-62, -112], [-88, -164], [-150 + S * 0.3, -172], [-186 + S * 0.7, -112], [-176 + S * 1.1, -34, 1], [-146 + S * 0.8, -66], [-124 + S * 0.4, -104], [-92, -96]], top = [[24, -110], [44, -158], [70 + S * 0.3, -186], [30 + S * 0.4, -208], [-24 + S * 0.4, -214], [-66 + S * 0.3, -188], [-42, -158], [-20, -110]]; k.put([curve(side.map((p, i) => [lerp(p[0], top[i][0], VW), lerp(p[1], top[i][1], VW), VW > 0.5 ? 0 : p[2] || 0]))]); headBack(k); },
    front(k) { const P = [k.cap(44), k.side(-76, -4, 11, 18), ...fringeOf(k, k.st.fringe || 'full')]; k.put(P); k.glints(P); k.part(PARTL); const c = fabric(k.st.tie || '#e8623f'), v = VW * 71; form([ell(-70 + v, lerp(-112, -120, VW), 24, 15, -0.75 + VW * 0.75)], { fill: c[0], shade: c[1], sh: 7, lw: k.h.lw }); } },
  braid: { back(k) { k.put([k.backMass(0.72, 1.12)], { fill: k.H.shade, shade: k.H.line, shade2: null }); }, front(k) { const P = [k.cap(), k.side(-74, -6, 17, 30), k.side(74, 4, 12, 26), ...fringeOf(k, k.st.fringe || 'side')], S = k.sway, v = VW * 6, L = (k.st.length || 1.9) * 100; k.put(P); k.glints(P); k.part(PARTL); plait(k, [[-88 + v, 40], [-100 + v + S * 0.25, 86], [-86 + v + S * 0.6, 86 + (L - 60) * 0.5], [-74 + v + S, L + 20]], 25, k.st.tie); } },
  wavy: { back(k) { const L = (k.st.length || 1.8) * 100, S = k.sway, P = [HX(-0.35, -1.16), HX(-1.02, -0.78)], n = 5; for (let i = 0; i <= n; i++) P.push([-124 - (i & 1 ? 0 : 20) + S * i / n, lerp(-20, L * 0.92, i / n)]); P.push([-92 + S, L + 14, 1], [-58 + S * 0.9, L * 0.9], [-24 + S * 0.8, L + 6, 1], [8 + S * 0.7, L * 0.88], [44 + S * 0.7, L + 2, 1], [78 + S * 0.8, L * 0.86]); for (let i = n - 1; i >= 0; i--) P.push([100 + (i & 1 ? 0 : 15) + S * i / n * 0.9, lerp(-20, L * 0.86, i / n)]); P.push(HX(0.9, -0.8), HX(0.35, -1.16)); k.put([curve(P)], { fill: k.H.shade, shade: k.H.line, shade2: null }); },
    front(k) { const L = Math.min(170, (k.st.length || 1.8) * 88), S = k.sway * 0.7, w = (l, d) => { const a = k.B(k.cl(l), 34, 1.09), x = a[0]; return curve([[x - 20, a[1]], [x - 34 * d, -6], [x - 16 * d + S * 0.4, 44], [x - 38 * d + S * 0.7, 94], [x - 18 * d + S, L, 1], [x + 4 * d + S * 0.8, 92], [x + 14 * d + S * 0.4, 48], [x + 2, 2], [x + 20, a[1] - 4]]); }, P = [k.cap(), w(-70, 1), w(76, -0.6), ...fringeOf(k, k.st.fringe || 'side')]; k.put(P); k.glints(P); k.part(PARTL); } },
  locs: { back(k) { const L = (k.st.length || 1.5) * 100, S = k.sway; k.put([k.backMass(0.5, 1.1)], { fill: k.H.shade2, shade2: null }); for (let i = 0; i < 9; i++) { const x = lerp(-112, 92, i / 8), l = L * (0.92 + 0.10 * Math.sin(i * 2.3)); rope(k, [[x * 0.92, -20], [x * 1.04 + S * 0.3, l * 0.45], [x + S, l]], 12, 9, i & 1 ? k.H.shade : k.H.shade2); if (i % 3 === 0) { const c = fabric(k.st.tie || '#f2b63c'); form([ell(x + S * 0.85, l * 0.86, 12, 7)], { fill: c[0], shade: c[1], sh: 3, lw: k.h.lw * 0.8 }); } } },
    front(k) { const S = k.sway, L = (k.st.length || 1.5) * 92; k.put([k.cap(48)]); for (const [l, e] of [[-34, -70], [-14, -76], [8, 74], [28, 78]]) { const a = k.q(l * 0.3 - 2, 84, 1.12), m = k.q(l * 1.5, 52, 1.14), z = k.B(k.cl(e), 18, 1.10); rope(k, [[a[0], a[1]], [m[0], m[1]], [z[0], z[1]]], 13, 12); } for (const [l, d] of [[-70, 0], [-80, -12]]) { const a = k.B(k.cl(l), 22, 1.09); rope(k, [[a[0], a[1] - 10], [a[0] - 6 + d + S * 0.35, 40], [a[0] - 2 + d + S * 0.9, L - d]], 13, 10); const c = fabric(k.st.tie || '#f2b63c'); form([ell(a[0] - 2 + d + S * 0.75, L * 0.80, 13, 8)], { fill: c[0], shade: c[1], sh: 3, lw: k.h.lw * 0.8 }); } } },
  buzz: { front(k) { const q = k.q; k.put([curve([[-103, 6], [-109, -48], [-70, -102], [0, -115], [70, -100], [102, -48], ...[[68, 14], [58, 36], [36, 46], [8, 50], [-22, 47], [-46, 38], [-60, 14], [-70, -6]].map(([l, a]) => { const p = q(l, a, 1.025); return [p[0], p[1]]; })])], { sh: 14 }); } },
  wisp: { front(k) { const S = k.sway, P = curve([[-104, -30], [-92, -72], [-50, -104], [6, -113], [58, -98], [92, -66], [60, -84], [6, -97], [-48, -88]]); g.save(); g.globalAlpha = 0.75; g.fillStyle = k.H.fill; g.fill(P); g.restore(); k.put([curve([[-12, -106], [-22, -136], [2 + S * 0.6, -164], [36 + S, -156], [38 + S, -132, 1], [20 + S * 0.6, -142], [8 + S * 0.3, -128], [16, -106]])], { sh: 6 }); } },
  quiff: { back(k) { HAIR.short.back(k); }, front(k) { const S = k.sway, q = k.q, P = [k.cap(56, -0.05), k.side(-78, 0, 11, 8), curve([q(-52, 40, 1.05), [-96, -62], [-66, -120], [-8, -150], [58 + S * 0.4, -172], [122 + S, -158], [138 + S * 1.2, -122, 1], [112 + S * 0.5, -104], q(58, 40, 1.08), q(34, 50, 1.10), q(8, 54, 1.10), q(-22, 50, 1.08)])]; k.put(P); for (const u of [0, 1, 2, 3]) stroke([[-52 + u * 22, -84 + u * 2], [-6 + u * 22 + S * 0.3, -122 + u * 6], [62 + u * 16 + S * 0.7, -146 + u * 10]], 4.4, u & 1 ? k.H.glint : rgba(k.H.line, 0.45), 0.05); } },
  chignon: { back(k) { const v = VW * 96; blobs([[-112 + v, 26, 40], [-90 + v, 46, 30], [-116 + v, -4, 28]].map(([x, y, r]) => [x + k.sway * 0.05, y, r]), { fill: k.H.fill, shade: k.H.shade, sh: 14, rim: k.H.rim, rw: 4, lw: k.h.lw }); if (VW < 0.7) stroke([[-138 + v, 24], [-114 + v, 6], [-92 + v, 26], [-108 + v, 42]], 4, rgba(k.H.line, 0.5), 0.1); headBack(k, 0.3); },
    front(k) { HAIR.bun.front(k); const S = k.sway * 0.1; k.put([curve([[-60, -100], [-20, -134], [44 + S, -130], [92, -92], [98, -58, 1], [56, -88], [6, -98], [-44, -88]])], { sh: 12 }); } },
});
// a knitted or cloth cap that hides the hairline; everything here is drawn over the hair
const part2 = (P, c, k, o = {}) => form([curve(P)], { fill: c[0], shade: c[1], shade2: c[2], sh: 18, rim: c[3], rw: 4.4, lw: k.h.lw, ...o });
Object.assign(HATS, {
  chef(k, w) { const c = fabric(w.color || '#fbf6ea'), b = fabric(w.band || c[0]); puff([[-66, -176, 40], [-24, -204, 46], [30, -204, 46], [74, -178, 40], [4, -168, 62], [-46, -146, 34], [56, -146, 34]], { fill: c[0], shade: c[1], shade2: c[2], sh: 26, rim: c[3], rw: 5, lw: k.h.lw }); for (const x of [-40, 2, 44]) stroke([[x * 1.2, -178], [x * 1.05, -150], [x, -126]], 4, rgba(c[2], 0.5), 0.05); part2([[-104, -40, 1], [-98, -84], [-90, -132, 1], [0, -146], [90, -130, 1], [100, -82], [106, -40, 1], [56, -56], [0, -62], [-56, -56]], b, k); },
  peaked(k, w) { const c = fabric(w.color || '#22355c'), b = fabric(w.band || '#f2c14e'), p = fabric(w.peak || '#151a2c'), a = k.q(-48, 34, 1.12), z = k.q(54, 34, 1.12), m = k.q(6, 18, 1.42); m[1] = Math.min(m[1], lerp(-14, -40, VW)); part2([[-112, -84], [-138, -122], [-92, -158], [0, -172], [92, -158], [136, -120], [110, -82], [0, -98]], c, k); part2([[-108, -34, 1], [-112, -88, 1], [0, -106], [112, -86, 1], [108, -34, 1], [0, -56]], c, k); part2([[-108, -44, 1], [-110, -66, 1], [0, -84], [110, -64, 1], [108, -42, 1], [0, -62]], b, k, { sh: 7 }); part2([[a[0], a[1] - 8, 1], [(a[0] + z[0]) / 2, a[1] - 24], [z[0], z[1] - 8, 1], [m[0] + 40, m[1] + 6], [m[0], m[1] + 15], [m[0] - 50, m[1] + 4]], p, k, { sh: 12, rim: '#8fb0d8' }); const e = k.q(4, 62, 1.24); form([ell(e[0], e[1] - 4, 15, 17)], { fill: '#ffcf6b', shade: '#c07a2c', sh: 6, lw: k.h.lw }); },
  beret(k, w) { const c = fabric(w.color || '#7a2f52'), v = LX < 0 && VW > 0.5 ? -1 : 1; g.save(); g.scale(v, 1); part2([[-108, -48], [-152, -92], [-118, -146], [-24, -166], [66, -148], [112, -92], [106, -54], [40, -78], [-40, -80]], c, k, { sh: 24 }); part2([[-110, -36], [-112, -62], [-40, -92], [40, -92], [108, -66], [108, -44], [40, -72], [-40, -72]], fabric(w.band || mulC(c[0], 0.8)), k, { sh: 8 }); stroke([[-24, -164], [-28, -178], [-20, -188]], 9, INK, 0.7); g.restore(); },
  flatcap(k, w) { const c = fabric(w.color || '#8a6a48'), a = k.q(-44, 34, 1.12), z = k.q(50, 34, 1.12), m = k.q(6, 26, 1.38); part2([[-112, -40], [-122, -86], [-76, -130], [10, -138], [88, -112], [122, -66], [104, -52], [40, -74], [-44, -70]], c, k, { sh: 24 }); stroke([[-92, -112], [-20, -106], [60, -92], [108, -66]], 4, rgba(c[2], 0.55), 0.05); part2([[a[0], a[1] - 8, 1], [(a[0] + z[0]) / 2, a[1] - 22], [z[0], z[1] - 8, 1], [m[0] + 34, m[1] + 4], [m[0], m[1] + 10], [m[0] - 44, m[1] + 2]], fabric(mulC(c[0], 0.9)), k, { sh: 10 }); },
  widehat(k, w) { const c = fabric(w.color || '#b99ad6'), b = fabric(w.band || '#5a2a5c'); part2([[-214, -28], [-150, -84], [0, -104], [150, -88], [212, -38], [150, -26], [0, -44], [-150, -16]], c, k, { sh: 16 }); part2([[-88, -66], [-84, -118], [-50, -138], [0, -132], [50, -140], [84, -120], [88, -68], [0, -86]], c, k, { sh: 20 }); part2([[-90, -60], [-88, -88], [0, -108], [88, -90], [90, -62], [0, -82]], b, k, { sh: 8 }); if (w.feather) { const f = fabric(w.feather), S = k.sway * 0.4, v = LX < 0 && VW > 0.5 ? -1 : 1; g.save(); g.scale(v, 1); part2([[-52, -84, 1], [-70, -140], [-110 + S, -186], [-168 + S * 1.6, -196, 1], [-150 + S * 1.4, -158], [-112 + S, -122], [-72, -86]], f, k, { sh: 10 }); stroke([[-56, -86], [-88 + S * 0.5, -136], [-150 + S * 1.4, -184]], 3.6, rgba(f[2], 0.7), 0.1); g.restore(); } },
  headphones(k, w) { const c = fabric(w.color || '#e8623f'), b = fabric(w.band || '#2a2438'), big = k.st.style === 'afro' || k.st.style === 'curly' ? 1.25 : 1, P = [[-88, -20], [-100 * big, -78 * big], [-50, -128 * big], [8, -138 * big], [66, -124 * big], [104 * big, -74 * big], [96, -20]]; stroke(P, 25, INK, 0.96); stroke(P, 17, b[0], 0.96); for (const sd of [1, -1]) { const e = k.B(sd * 94, -4, 1.06); if (sd > 0 && VW < 0.4) continue; const x = clamp(e[0], -96, 96); form([ell(x, e[1], 22, 33)], { fill: c[0], shade: c[1], sh: 9, rim: c[3], rw: 4, lw: k.h.lw }); form([ell(x - 5 * sd * -1, e[1], 11, 21)], { fill: b[0], lw: 0, sh: 0 }); } },
  bow(k, w) { const c = fabric(w.color || '#e8623f'), v = LX < 0 ? -1 : 1; g.save(); g.scale(v, 1); g.translate(-62, -112); g.rotate(-0.45); part2([[-4, 0], [-30, -30], [-56, -22], [-52, 20], [-28, 24]], c, k, { sh: 8 }); part2([[4, 0], [30, -30], [56, -22], [52, 20], [28, 24]], c, k, { sh: 8 }); form([ell(0, 0, 12, 13)], { fill: c[0], shade: c[1], sh: 5, lw: k.h.lw }); g.restore(); },
});
BEARDS.goatee = (k, H, h) => { const o = (h.open || 0) * 12, q = (l, t, r) => { const p = k.B(l, t, r); return [p[0], p[1]]; }, m = q(0, -58, 1.04); form([curve([q(-17, -50, 1.02), [m[0] - 24, 92 + o], [m[0] + 2, 126 + o, 1], [m[0] + 26, 92 + o], q(17, -50, 1.02), q(0, -55, 1.04)])], { fill: H.fill, shade: H.shade, sh: 10, rim: H.rim, rw: 3, lw: h.lw }); };
// hats that sit on the hairline: loose fringes are tucked away unless the skin asks for one
const TUCKED = { beanie: 1, chef: 1, peaked: 1, beret: 1, cap: 1, flatcap: 1, widehat: 1 };
// ===== 6-costume.js =====
// Costume hats: every special hat, helmet and crown.
// Hats listed here stand taller than usual, so raised hands pass beside them (7-body.js).
const TALLHATS = { wizard: 1, horned: 1, knight: 1, kabuto: 1, galea: 1, cowboy: 1, tophat: 1, tricorn: 1, santa: 1, gnome: 1, fire: 1, crown: 1, nemes: 1, bubble: 1 };
// Same drawing space as 6-head.js: head radius 100 round 0,0, the face looks toward +x. VW is 1 facing the camera.
const HATBACK = {};   // what a hat shows behind the head and body
// hats that hide all the hair, and hats that keep the hair but press it under their edge
const HATCOVERS = { hood: 1, knight: 1, kabuto: 1, galea: 1, nemes: 1, turban: 1, jet: 1 };
const HATPRESS = { wizard: 1, horned: 1, cowboy: 1, fedora: 1, tophat: 1, tricorn: 1, robin: 1, deerstalker: 1, santa: 1, gnome: 1, fire: 1, police: 1 };
const HATLIGHT = { crown: 1, tiara: 1, circlet: 1, laurel: 1, goggles: 1, visor: 1, bubble: 1 };   // no shadow on the forehead
Object.assign(TUCKED, HATPRESS);
const hatHair = (hr, hat) => HATCOVERS[hat.type] ? Object.assign({}, hr, { style: 'bald', was: hr.style }) : HATPRESS[hat.type] && (hr.style === 'afro' || hr.style === 'highpony') ? Object.assign({}, hr, { style: hr.style === 'afro' ? 'curly' : 'ponytail' }) : hr;
// how far a hat follows a bowed head: things that sit on the face stay with the face
const hatSlide = w => w.type === 'hood' || w.type === 'visor' || w.type === 'bubble' || (w.type === 'goggles' && w.on) ? 0 : 1;

const hatPart = (k, pts, c, o) => part2(pts, fabric(c), k, o);
const hatForm = (k, paths, c, o = {}) => { const f = fabric(c); form(paths, { fill: f[0], shade: f[1], shade2: f[2], sh: 8, rim: f[3], rw: 3.4, lw: k.h.lw, ...o }); };
const hatSpot = (x, y, a, b, col, r = 0) => { g.fillStyle = col; g.fill(ell(x, y, a, b, r)); };
const hatGem = (k, x, y, r, c) => { hatForm(k, [ell(x, y, r, r * 1.15)], c, { sh: r * 0.45, lw: k.h.lw * 0.8 }); hatSpot(x + r * 0.3, y - r * 0.45, r * 0.28, r * 0.24, '#fffdf6'); };
const hatStar = (x, y, r, col, a = 0, ink = 0) => { const P = []; for (let i = 0; i < 10; i++) { const t = a + i * Math.PI / 5 - Math.PI / 2, z = i & 1 ? r * 0.48 : r; P.push([x + Math.cos(t) * z, y + Math.sin(t) * z, 1]); } const p = curve(P); if (ink) { g.lineJoin = 'round'; g.lineWidth = ink; g.strokeStyle = INK; g.stroke(p); } g.fillStyle = col; g.fill(p); };
// a row of points on the head ball: a band that wraps round with the head
const hatRow = (k, lat, a, b, r = 1.08, n = 6) => Array.from({ length: n + 1 }, (_, i) => k.q(lerp(a, b, i / n), lat, r));
const hatBand = (k, lat, half, c, o = {}, r = 1.08) => { const lo = hatRow(k, lat - half, -100, 100, r), hi = hatRow(k, lat + half, -100, 100, r).reverse(); lo[0] = [...lo[0], 1]; lo[lo.length - 1] = [...lo[lo.length - 1], 1]; hi[0] = [...hi[0], 1]; hi[hi.length - 1] = [...hi[hi.length - 1], 1]; hatPart(k, [...lo, ...hi], c, { sh: 5, ...o }); };
// two shapes for the two views, blended
const hatMix = (side, front) => side.map((p, i) => [lerp(p[0], front[i][0], VW), lerp(p[1], front[i][1], VW), p[2] || 0]);
// the face opening of anything that wraps the head
const hatOpening = (top, bottom, L = lerp(-60, -86, VW), R = lerp(101, 86, VW)) => { const c = (L + R) / 2, w = (R - L) / 2; return curve([[c, top], [c + w * 0.74, top + 20], [R, 4], [c + w * 0.9, bottom * 0.64], [c + w * 0.42, bottom * 0.95], [c, bottom], [c - w * 0.42, bottom * 0.95], [c - w * 0.9, bottom * 0.64], [L, 4], [c - w * 0.74, top + 20]]); };
const hatAround = (open, fn) => { g.save(); g.clip({ d: HUGE + open.d }, 'evenodd'); fn(); g.restore(); };
const hatEdge = (open, w, col = INK) => { g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = col; g.stroke(open); };
const hatBig = k => k.st.style === 'afro' || k.st.style === 'curly' ? 1 : 0;
// a brim: one flat lens, a little lower at the front
const hatBrim = (k, c, w, y, up = 0, thick = 20) => hatPart(k, [[-w, y - up], [-w * 0.6, y - thick - 4], [0, y - thick - 12], [w * 0.62, y - thick - 4], [w + 8, y - up - 2], [w * 0.66, y + thick * 0.35], [0, y + thick * 0.55], [-w * 0.66, y + thick * 0.3]], c, { sh: 12 });

HATBACK.hood = (k, w) => { const c = fabric(w.color || '#4a3a5e'), p = clamp(w.point || 0); part2(hatMix([[-70, -124], [-124 - p * 36, -92 - p * 30, p > 0.5 ? 1 : 0], [-146, -20], [-138, 80], [-150 + k.sway * 0.5, 162], [-60, 178], [60, 172], [128, 146], [108, 80], [116, -40], [56, -116]], [[-48, -124], [-108, -96], [-128, -20], [-130, 80], [-144, 164], [-56, 178], [56, 178], [144, 164], [130, 80], [128, -20], [66, -114]]), [c[1], c[2], c[2], c[1]], k, { sh: 16 }); };
// the hood's short cape and anything that hangs out over it; painted with the head and again over the near shoulder
const hoodDrape = (k, w, st) => { const c = fabric(w.color || '#4a3a5e'), S = k.sway * 0.4, fold = rgba(c[2], 0.8);
  hatPart(k, hatMix([[-104, 100], [-40, 132], [20, 138], [74, 104], [118, 136], [140 + S, 180], [84, 196], [34, 180], [-22, 212], [-84, 188], [-152 + S, 190], [-130, 144]], [[-96, 102], [-42, 130], [42, 130], [96, 102], [132, 146], [154 + S, 184], [92, 198], [34, 182], [-32, 204], [-92, 188], [-154 + S, 184], [-132, 146]]), c, { sh: 18 });
  stroke([[lerp(-84, -86, VW), 128], [lerp(-108, -112, VW), 176]], 6, fold, 0.05); stroke([[lerp(84, 88, VW), 130], [lerp(104, 114, VW), 176]], 5, fold, 0.05); stroke([[-14, 150], [-28, 192]], 5, fold, 0.05);
  if (st && st.beard && st.beard !== 'stubble' && BEARDS[st.beard]) { const x = lerp(16, 0, VW), L = lerp(-64, -88, VW), R = lerp(104, 88, VW); g.save(); g.clip(curve([[L + 20, 70], [x - 26, 58], [x + 26, 58], [R - 18, 70], [R - 4, 112], [x + 62, 250], [x - 62, 250], [L + 4, 112]])); BEARDS[st.beard](k, HAIRC(st.beardColor || k.st.color || '#5a3420'), k.h); g.restore(); } };
// for 7-body.js, after the near arm: what a hat lays over the shoulder
const hatOver = (h, st, hr, hat) => { if (hat && hat.type === 'hood') hoodDrape(hairKit(h, hatHair(hr, hat)), hat, st); };
// the hair inside a glass helmet stays inside the glass
const hatGlass = k => { const r = hatBig(k) || k.st.was === 'afro' ? 184 : 158; return [lerp(6, 0, VW), -12, r]; };
const hatClip = (hat, k, fn) => { if (!hat || hat.type !== 'bubble') return fn(); const [x, y, r] = hatGlass(k); g.save(); g.clip(ell(x, y, r - 2, r - 2)); fn(); g.restore(); };
HATBACK.nemes = (k, w) => { const c = w.color || '#f2c14e', P = hatMix([[-30, -132], [-126, -80], [-160, 40], [-196 + k.sway * 0.4, 138, 1], [-110, 150], [-40, 132], [80, 122], [128, 116, 1], [112, 20], [98, -80], [50, -128]], [[0, -136], [-112, -92], [-148, 20], [-184, 134, 1], [-118, 146], [-50, 130], [50, 130], [118, 146], [184, 134, 1], [148, 20], [112, -92]]); hatPart(k, P, c, { sh: 18 }); g.save(); clipTo([curve(P)]); const s = fabric(w.stripe || '#24508f'); for (let y = -70; y < 160; y += 40) stroke([[-220, y + 30], [-60, y], [60, y], [220, y + 30]], 17, s[1], 1); g.restore(); };
HATBACK.kabuto = (k, w) => { const c = w.color || '#3a2f48', t = w.trim || '#f2b63c'; for (let i = 2; i >= 0; i--) { const e = 126 + i * 17, y = 6 + i * 31; hatPart(k, [[-e * 0.6, y - 34], [-e - 4, y + 16, 1], [-e * 0.55, y + 30], [0, y + 22], [e * 0.55, y + 30], [e - lerp(22, 0, VW), y + 16, 1], [e * 0.55, y - 34]], c, { sh: 8 }); stroke([[-e + 6, y + 15], [-e * 0.55, y + 25], [0, y + 18]], 5, t, 0.4); stroke([[0, y + 18], [e * 0.5, y + 25], [e - lerp(28, 6, VW), y + 15]], 5, t, 0.4); } };
HATBACK.knight = (k, w) => { const f = fabric(w.plume || '#d8433f'), S = k.sway, v = lerp(0, 1, VW); hatPart(k, hatMix([[-10, -136], [-30, -208], [-96, -232], [-166 + S, -196], [-196 + S * 1.6, -112, 1], [-158 + S, -140], [-140 + S, -96, 1], [-112, -138], [-62, -148]], [[-18, -132], [-46, -188], [-78, -232], [-42, -266], [0 + S * v, -274], [42, -266], [78, -232], [46, -188], [18, -132]]), f, { sh: 16 }); };

Object.assign(HATS, {
  wizard(k, w) { const col = w.color || '#3d3a8c', c = fabric(col), S = k.sway * 0.6;
    hatBrim(k, c, 188, -58, -6, 24);
    const cone = [[-96, -72, 1], [-70, -150], [-46, -228], [-58, -286], [-108 + S, -306], [-166 + S * 1.6, -268, 1], [-122 + S, -340], [-44 + S * 0.5, -352], [18, -296], [50, -190], [98, -72, 1], [0, -90]];
    hatPart(k, cone, c, { sh: 24 });
    stroke([[-48, -228], [-24, -252], [6, -250]], 5, rgba(c[2], 0.75), 0.05); stroke([[-56, -148], [-30, -160], [-4, -154]], 4, rgba(c[2], 0.6), 0.05);
    if (w.stars) { const s = typeof w.stars === 'string' ? w.stars : '#f2c14e'; for (const [x, y, r, a] of [[30, -150, 20, 0.2], [-42, -190, 13, -0.3], [-14, -298, 16, 0.4], [-48, -124, 10, 0]]) hatStar(x, y, r, s, a); }
    hatPart(k, [[-100, -66, 1], [-90, -108, 1], [0, -122], [88, -108, 1], [101, -66, 1], [0, -84]], w.band || '#8a5a34', { sh: 7 });
    const b = k.q(6, 44, 1.2); hatForm(k, [curve([[b[0] - 16, -110, 1], [b[0] + 16, -110, 1], [b[0] + 16, -78, 1], [b[0] - 16, -78, 1]])], w.trim || '#f2c14e', { sh: 4 }); hatSpot(b[0], -94, 6, 8, fabric(w.band || '#8a5a34')[2]); },

  hood(k, w, st) { const col = w.color || '#4a3a5e', c = fabric(col), p = clamp(w.point || 0), L = lerp(-64, -88, VW), R = lerp(104, 88, VW), m = (L + R) / 2, half = (R - L) / 2, x = lerp(16, 0, VW);
    // a teardrop: pointed at the top, wide at the brow, loose beside the cheeks, a small V under the chin
    const left = [[m, -108], [m - half * 0.62, -88], [L - 3, -44], [L + 7, 14], [L + 17, 66], [x - 30, 104]], right = [[m, -108], [m + half * 0.62, -88], [R + 3, -44], [R - 5, 14], [R - 17, 66], [x + 30, 104]];
    const open = curve([[m, -108, 1], ...right.slice(1), [x, 122, 1], ...left.slice(1).reverse()]);
    if (w.shadow) { g.save(); g.clip(open); g.fillStyle = 'rgba(24,12,48,.42)'; g.fillRect(-160, -130, 320, 320); g.fillStyle = 'rgba(24,12,48,.34)'; g.fill(curve([[-170, -160], [170, -160], [150, -2], [m, -30], [-150, -2]])); g.restore(); }
    else { const was = k.st.was; if (was && !['bald', 'balding', 'buzz', 'wisp'].includes(was)) { g.save(); g.clip(open); if (was === 'curly' || was === 'afro' || was === 'locs') puff([-62, -40, -18, 4, 26, 48, 68].map((l, i) => { const q = k.q(l, 45 + (i & 1) * 5, 1.04); return [q[0], q[1] - 7, 19]; }), { fill: k.H.fill, shade: k.H.shade, sh: 9, rim: k.H.rim, rw: 4, lw: k.h.lw }); else k.put([k.cap(), ...fringeOf(k, k.st.fringe || (was === 'short' || was === 'spiky' ? 'short' : 'side'))]); g.restore(); } }
    // the cloth's shadow just inside the edge
    g.save(); g.clip(open); g.lineJoin = 'round'; g.strokeStyle = 'rgba(28,12,48,.34)'; g.lineWidth = 24; g.stroke(open); g.translate(0, 9); g.lineWidth = 15; g.stroke(open); g.restore();
    const side = [[-42, -146], [36, -136], [100, -96], [124, -28], [116, 62], [102, 122], [40, 150], [-48, 150], [-110, 126], [-134, 56], [-140, -24], [-124 - p * 62, -94 - p * 50, p > 0.3 ? 1 : 0], [-100 - p * 10, -130 - p * 12]],
      front = [[44, -134], [98, -100], [120, -36], [116, 50], [106, 122], [44, 150], [-44, 150], [-106, 122], [-116, 50], [-120, -36], [-92, -104], [-20, -144 - p * 50], [18, -142]];
    hatAround(open, () => { hatPart(k, hatMix(side, front), c, { sh: 24 }); const fold = rgba(c[2], 0.85);
      stroke([[L, -46], [lerp(-96, -106, VW), -34], [lerp(-118, -114, VW), 6], [lerp(-120, -108, VW), 52]], 7.5, fold, 0.05); stroke([[-46, -130], [lerp(-88, -62, VW), -112], [lerp(-112, -92, VW), -80]], 4.4, rgba(c[2], 0.55), 0.05); });
    // one soft lip of cloth, thick beside the cheeks and thin at its ends, crossing under the chin
    const lip = w.trim || mixC(c[0], '#ffe6b4', 0.14);
    for (const pts of [[...left, [x + 12, 126]], [...right, [x - 14, 130]]]) { stroke(pts, 23, INK, 0.3); stroke(pts, 14, lip, 0.22); }
    hoodDrape(k, w, st); },

  horned(k, w) { const c = w.color || '#8d9bb0', band = w.band || '#8a5a34', horn = w.trim || '#f4e6c4';
    for (const sd of [-1, 1]) { const x = sd * lerp(sd < 0 ? 84 : 100, 96, VW), P = [[x, -76, 27], [x + sd * 50, -92, 22], [x + sd * 80, -134, 14], [x + sd * 74, -196, 3]]; hatForm(k, [tube(P, 30)], horn, { sh: 9 }); for (const u of [0.2, 0.4]) { const a = sample(P, 20)[Math.round(u * 20)]; stroke([[a[0] - sd * 8, a[1] - a[2] * 0.85], [a[0] + sd * 8, a[1] + a[2] * 0.75]], 4, rgba('#8a6a4a', 0.7), 0.1); } }
    hatPart(k, [[-112, -46, 1], [-108, -104], [-64, -146], [0, -160], [64, -146], [108, -100], [112, -46, 1], [0, -62]], c, { sh: 26 });
    stroke([[0, -158], [lerp(16, 0, VW), -112], [lerp(30, 0, VW), -70]], 17, INK, 0.9); stroke([[0, -156], [lerp(16, 0, VW), -112], [lerp(30, 0, VW), -72]], 10, fabric(band)[0], 0.9);
    hatPart(k, [[-116, -36, 1], [-116, -70, 1], [-56, -86], [4, -92], [62, -86], [116, -68, 1], [116, -36, 1], [60, -56], [0, -62], [-56, -56]], band, { sh: 8 });
    for (const x of [-92, -48, 4, 54, 96]) hatSpot(x, -76 + x * x * 0.0026, 6, 6, '#ffd98a'); },

  knight(k, w) { const c = w.color || '#9fb0c6', f = fabric(c), open = hatOpening(-58, 90, lerp(-56, -80, VW), lerp(100, 80, VW));
    hatAround(open, () => hatPart(k, [[0, -146], [76, -126], [116, -62], [116, 34], [96, 104], [44, 134], [-20, 138], [-84, 114], [-118, 46], [-120, -56], [-76, -126]], c, { sh: 26 }));
    hatEdge(open, k.h.lw * 2.4);
    const x = lerp(20, 0, VW); stroke([[x - lerp(34, 0, VW), -144], [x, -112], [x + 6 * (1 - VW), -70]], 6, rgba(f[2], 0.8), 0.1);
    // the raised visor
    hatPart(k, hatMix([[-70, -62, 1], [-44, -124], [30, -154], [100, -126], [140, -84, 1], [88, -74], [16, -68]], [[-108, -62, 1], [-84, -122], [0, -148], [84, -122], [108, -62, 1], [46, -70], [-46, -70]]), mixC(f[0], '#ffffff', 0.12), { sh: 14 });
    for (let i = 0; i < 3; i++) stroke(hatMix([[2 + i * 30, -116 + i * 5], [22 + i * 30, -112 + i * 7]], [[-60 + i * 46, -100 - (i === 1 ? 8 : 0)], [-32 + i * 46, -100 - (i === 1 ? 8 : 0)]]), 8, INK, 0.5);
    const rv = hatMix([[-62, -70]], [[-96, -70]])[0]; hatGem(k, rv[0], rv[1], 11, w.trim || '#f2c14e'); if (VW > 0.5) hatGem(k, 96, -70, 11, w.trim || '#f2c14e');
    for (const [a, b] of [[-84, 70], [-60, 108], [-20, 124]]) hatSpot(lerp(a, a, VW), b, 5, 5, f[2]); },

  kabuto(k, w) { const c = w.color || '#3a2f48', t = w.trim || '#f2b63c', f = fabric(c);
    hatPart(k, [[-112, -50, 1], [-106, -108], [-60, -148], [0, -160], [62, -148], [106, -108], [112, -50, 1], [0, -68]], c, { sh: 28 });
    const m = k.q(0, 60, 1.1)[0];
    for (const x of [-70, -36, 34, 70]) stroke([[x * 0.2 + m * 0.3, -157], [x * 0.85 + m * 0.3, -124], [x + m * 0.2, -76]], 4.4, rgba(f[3], 0.55), 0.1);
    for (const sd of [-1, 1]) { const x = sd * lerp(sd < 0 ? 100 : 108, 110, VW); hatPart(k, [[x - sd * 14, -62, 1], [x + sd * 30, -90, 1], [x + sd * 46, -44], [x + sd * 8, -22, 1]], c, { sh: 7 }); hatSpot(x + sd * 20, -55, 9, 11, fabric(t)[0]); }
    hatPart(k, [[-112, -46, 1], [-112, -70, 1], [-50, -90], [m * 0.6, -94], [70, -88], [116, -66, 1], [114, -42, 1], [56, -58], [m * 0.6, -62], [-56, -60]], mulC(f[0], 0.82), { sh: 7 });
    for (const sd of [-1, 1]) hatPart(k, [[m + sd * 10, -86, 1], [m + sd * 50, -112], [m + sd * 76, -160], [m + sd * 80, -226, 1], [m + sd * 96, -168], [m + sd * 76, -106], [m + sd * 30, -74, 1]], t, { sh: 9 });
    hatForm(k, [ell(m, -86, 22, 22)], t, { sh: 8 }); hatSpot(m, -86, 10, 10, '#d8433f'); },

  galea(k, w) { const c = w.color || '#d8a24a', f = fabric(c), crest = w.plume || w.band || '#d8433f', S = k.sway * 0.5;
    // brush crest: along the top from the side, a tall fan from the front
    const P = hatMix([[90, -128], [96, -186], [44, -232], [-32, -238], [-104 + S, -206], [-156 + S, -140], [-164 + S, -72, 1], [-118, -84], [-86, -128], [-30, -156], [40, -154]], [[40, -138], [104, -180], [94, -236], [0, -262], [-94, -236], [-104, -180], [-40, -138], [-20, -144], [-10, -150], [10, -150], [20, -144]]);
    hatPart(k, P, crest, { sh: 18 });
    const o = hatMix([[10, -150]], [[0, -140]])[0]; for (let i = 0; i < 9; i++) { const a = P[0], t = i / 8, e = lerp(-1, 1, t); const tip = hatMix([[[86, -176], [62, -212], [26, -228], [-14, -230], [-54, -224], [-90, -210], [-120, -184], [-142, -150], [-150, -108]][i]], [[[82, -172], [86, -206], [68, -230], [36, -246], [0, -252], [-36, -246], [-68, -230], [-86, -206], [-82, -172]][i]])[0]; stroke([[lerp(o[0], tip[0], 0.55), lerp(o[1], tip[1], 0.55)], [tip[0], tip[1]]], 4, rgba(fabric(crest)[2], 0.7), 0.1); }
    stroke(hatMix([[80, -132], [30, -158], [-40, -156], [-100, -120]], [[-28, -146], [-10, -154], [10, -154], [28, -146]]), 22, INK, 0.8); stroke(hatMix([[78, -132], [30, -156], [-40, -154], [-98, -120]], [[-26, -146], [-10, -152], [10, -152], [26, -146]]), 13, f[0], 0.8);
    // neck guard and dome
    hatPart(k, hatMix([[-100, -60], [-124, 0], [-150, 50, 1], [-108, 52], [-76, 30], [-70, -40]], [[-106, -60], [-116, 0], [-132, 46, 1], [-112, 48], [-94, 30], [-90, -40]]), c, { sh: 8 });
    hatPart(k, [[-112, -44, 1], [-106, -108], [-58, -146], [6, -156], [68, -142], [108, -100], [112, -48, 1], [0, -66]], c, { sh: 26 });
    for (const sd of [-1, 1]) { const top = k.q(sd * 72, 30, 1.1), x = sd < 0 ? lerp(-78, -94, VW) : lerp(102, 94, VW), n = sd < 0 ? lerp(1.15, 1, VW) : lerp(0.6, 1, VW); hatPart(k, [[x - 24 * n, -56, 1], [x + 22 * n, -58, 1], [x + 14 * n - sd * 3, -6], [x - sd * 14 * n, 34], [x - sd * 12 * n, 78, 1], [x + sd * 16 * n, 58], [x + sd * 22 * n, 6]], c, { sh: 9 }); hatSpot(x + sd * 4, -34, 7 * n, 7, f[2]); }
    hatPart(k, [[-116, -38, 1], [-116, -64, 1], [-56, -86], [8, -92], [66, -84], [118, -62, 1], [116, -36, 1], [60, -60], [4, -66], [-58, -58]], mixC(f[0], '#fff2c0', 0.25), { sh: 7 }); },

  cowboy(k, w) { const col = w.color || '#a8703c', c = fabric(col);
    hatPart(k, [[-196, -106], [-168, -68], [-98, -62], [0, -68], [98, -64], [170, -70], [200, -110], [204, -76], [172, -38], [94, -30], [0, -40], [-94, -30], [-170, -38], [-200, -74]], c, { sh: 14 });
    hatPart(k, [[-92, -54, 1], [-96, -110], [-76, -158], [-42, -168], [2, -146], [46, -168], [80, -156], [98, -108], [94, -54, 1], [0, -70]], c, { sh: 24 });
    stroke([[-30, -156], [2, -141], [34, -156]], 5, rgba(c[2], 0.8), 0.05);
    hatPart(k, [[-94, -54, 1], [-95, -86, 1], [0, -102], [97, -86, 1], [96, -54, 1], [0, -70]], w.band || mulC(c[0], 0.6), { sh: 6 });
    const b = k.q(4, 40, 1.15); hatStar(b[0], -82, 14, fabric(w.trim || '#f2c14e')[0], 0, 7); },

  fedora(k, w) { const col = w.color || '#5a5468', c = fabric(col);
    hatBrim(k, c, 156, -56, 4, 20);
    hatPart(k, [[-92, -62, 1], [-88, -122], [-62, -164], [-24, -168], [6, -148], [36, -168], [70, -158], [88, -122], [94, -62, 1], [0, -80]], c, { sh: 24 });
    stroke([[-30, -156], [4, -138], [42, -156]], 5, rgba(c[2], 0.8), 0.05); stroke([[58, -140], [66, -116]], 4, rgba(c[2], 0.6), 0.1);
    hatPart(k, [[-94, -60, 1], [-91, -100, 1], [0, -116], [91, -100, 1], [95, -60, 1], [0, -78]], w.band || '#2a2438', { sh: 7 }); },

  tophat(k, w) { const col = w.color || '#2e2942', c = fabric(col);
    hatBrim(k, c, 146, -60, 8, 18);
    hatPart(k, [[-82, -70, 1], [-84, -150], [-96, -232, 1], [-50, -248], [0, -252], [50, -248], [96, -232, 1], [84, -150], [84, -70, 1], [0, -86]], c, { sh: 28 });
    stroke([[-86, -229], [0, -218], [88, -229]], 4, rgba(c[3], 0.7), 0.1);
    hatPart(k, [[-84, -68, 1], [-85, -112, 1], [0, -126], [86, -112, 1], [86, -68, 1], [0, -84]], w.band || '#c23b4a', { sh: 7 }); },

  tricorn(k, w) { const col = w.color || '#33283e', c = fabric(col), t = fabric(w.trim || '#f2b63c'), m = lerp(30, 0, VW);
    hatPart(k, [[-100, -70], [-92, -136], [-40, -172], [20, -174], [78, -148], [104, -76], [0, -90]], c, { sh: 22 });
    const P = [[-184, -112, 1], [-112, -110], [-62, -152], [m, -184], [66 + m * 0.6, -148], [118, -108], [186, -116, 1], [150, -64], [96, -44], [m + 6, -54], [-70, -42], [-146, -60]];
    hatPart(k, P, c, { sh: 18 });
    stroke([[-178, -110], [-112, -107], [-60, -149], [m, -180]], 9, t[0], 0.5); stroke([[m, -180], [66 + m * 0.6, -145], [118, -105], [180, -114]], 9, t[0], 0.5);
    if (w.badge) { const x = m, y = -116, bone = '#fbf4e4';
      for (const d of [-1, 1]) { const Q = [[x - 36, y + 12 - d * 4 + d * 22], [x + 36, y + 12 - d * 4 - d * 22]]; stroke(Q, 17, INK, 1); stroke(Q, 8.5, bone, 1); for (const [a, b] of Q) { hatSpot(a, b - 4, 7, 7, INK); hatSpot(a, b + 4, 7, 7, INK); hatSpot(a, b - 4, 4.4, 4.4, bone); hatSpot(a, b + 4, 4.4, 4.4, bone); } }
      form([curve([[x - 23, y - 6], [x - 14, y - 24], [x + 14, y - 24], [x + 23, y - 6], [x + 13, y + 6], [x + 11, y + 17, 1], [x - 11, y + 17, 1], [x - 13, y + 6]])], { fill: bone, shade: '#c9b8b0', sh: 5, lw: k.h.lw * 0.8 }); hatSpot(x - 9, y - 6, 6.4, 7, INK); hatSpot(x + 9, y - 6, 6.4, 7, INK); hatSpot(x, y + 5, 2.6, 3.4, INK); } },

  robin(k, w) { const col = w.color || '#3f8a4c', c = fabric(col), f = fabric(w.feather || '#e8483a'), S = k.sway * 0.5, x = lerp(-48, -70, VW);
    hatPart(k, [[x, -100, 1], [x - 24, -168], [x - 76 + S, -222], [x - 148 + S * 1.6, -236, 1], [x - 130 + S, -200], [x - 90 + S, -158], [x - 26, -108]], f, { sh: 12 }); stroke([[x - 6, -108], [x - 56 + S * 0.6, -182], [x - 138 + S * 1.4, -230]], 4.4, rgba(f[2], 0.75), 0.1);
    hatPart(k, hatMix([[-124, -60, 1], [-110, -120], [-58, -168], [10, -180], [66, -146], [106, -104], [172, -66, 1], [96, -52], [0, -64]], [[-118, -60, 1], [-104, -120], [-56, -172], [0, -198, 1], [56, -172], [104, -120], [118, -60, 1], [50, -58], [-50, -58]]), c, { sh: 24 });
    hatPart(k, hatMix([[-124, -58, 1], [-112, -96, 1], [-30, -102], [56, -96], [120, -84], [174, -66, 1], [100, -46], [20, -60], [-60, -58]], [[-120, -58, 1], [-116, -98, 1], [-60, -100], [-14, -84], [0, -68, 1], [14, -84], [60, -100], [116, -98, 1], [120, -58, 1]]), mixC(c[0], '#dfe8a0', 0.16), { sh: 9 }); },

  deerstalker(k, w) { const col = w.color || '#9a7750', c = fabric(col), line = rgba(w.band || mulC(c[0], 0.55), 0.75);
    hatPart(k, hatMix([[-88, -74], [-132, -62], [-174, -28, 1], [-124, -30], [-84, -48]], [[-60, -74], [-80, -62], [-100, -50, 1], [-76, -50], [-50, -56]]), c, { sh: 8 });
    const dome = [[-108, -48, 1], [-106, -110], [-58, -152], [4, -162], [66, -148], [106, -104], [110, -50, 1], [0, -68]];
    hatPart(k, dome, c, { sh: 26 });
    g.save(); clipTo([curve(dome)]); for (const x of [-72, -24, 26, 76]) stroke([[x * 0.4, -170], [x * 0.9, -112], [x * 1.06, -40]], 5, line, 1); for (const y of [-128, -88]) stroke([[-130, y + 16], [0, y - 10], [130, y + 16]], 5, line, 1); g.restore();
    hatPart(k, hatMix([[62, -82, 1], [120, -74], [176, -40, 1], [118, -42], [66, -58]], [[-72, -68, 1], [-54, -42], [0, -34], [54, -42], [72, -68, 1]]), mulC(c[0], 0.9), { sh: 8 });
    // ear flaps tied up on top
    for (const sd of [-1, 1]) { const x = sd * lerp(sd < 0 ? 100 : 106, 110, VW); hatPart(k, [[x - sd * 14, -44, 1], [x - sd * 30, -96], [x - sd * 58, -140], [x - sd * 82, -158], [x - sd * 46, -156], [x - sd * 6, -118], [x + sd * 14, -54, 1]], mulC(c[0], 0.82), { sh: 7 }); }
    const bow = w.trim || '#e8623f'; for (const d of [-1, 1]) hatPart(k, [[0, -163], [d * 26, -186], [d * 36, -160], [d * 14, -154]], bow, { sh: 5 }); hatForm(k, [ell(0, -163, 9, 9)], bow, { sh: 3 }); },

  santa(k, w) { const col = w.color || '#d23a3a', c = fabric(col), fur = w.band || w.trim || '#fbf4ea', S = k.sway, tip = [-168 + S * 1.2, -46];
    hatPart(k, [[-102, -68, 1], [-108, -108], [-134, -124], [-146 + S * 0.8, -96], [tip[0] + 22, tip[1] - 2, 1], [tip[0] - 18, tip[1] + 2, 1], [-180 + S, -122], [-134 + S * 0.6, -180], [-62, -204], [14, -198], [70, -164], [100, -112], [104, -68, 1], [0, -84]], c, { sh: 20 });
    stroke([[-128, -128], [-96, -164], [-44, -176]], 5.5, rgba(c[2], 0.75), 0.05);
    const o = { fill: fabric(fur)[0], shade: '#cdbfd0', sh: 9, rim: '#fffaf0', rw: 3, lw: k.h.lw };
    const list = []; for (let i = 0; i <= 8; i++) { const x = lerp(-100, 104, i / 8); list.push([x, -68 - 20 * Math.sin(Math.PI * i / 8), 25]); } puff(list, o);
    puff([[tip[0], tip[1] + 18, 30], [tip[0] - 14, tip[1] + 8, 18], [tip[0] + 14, tip[1] + 28, 18]], o); },

  gnome(k, w) { const col = w.color || '#d8433f', c = fabric(col), S = k.sway * 0.7;
    hatPart(k, [[-116, -44, 1], [-104, -116], [-74, -200], [-54, -286], [-70 + S * 0.6, -340], [-106 + S, -362, 1], [-40 + S * 0.7, -364], [6, -312], [46, -210], [94, -126], [118, -46, 1], [56, -66], [0, -72], [-56, -66]], c, { sh: 34 });
    stroke([[-56, -284], [-34, -266], [-6, -270]], 5, rgba(c[2], 0.7), 0.05); stroke([[-84, -150], [-58, -134], [-24, -134]], 4.4, rgba(c[2], 0.55), 0.05);
    if (w.band) hatPart(k, [[-118, -42, 1], [-113, -82, 1], [-56, -102], [0, -108], [58, -102], [114, -82, 1], [119, -44, 1], [56, -66], [0, -72], [-56, -66]], w.band, { sh: 7 }); },

  fire(k, w) { const col = w.color || '#d8382f', c = fabric(col), t = w.trim || '#f2c14e';
    hatPart(k, hatMix([[-96, -78], [-154, -52], [-196, -2, 1], [-132, -16], [-90, -36], [0, -68], [96, -48], [140, -52, 1], [108, -80]], [[-100, -78], [-134, -50], [-154, -16, 1], [-118, -30], [-80, -44], [0, -68], [80, -44], [154, -16, 1], [116, -76]]), c, { sh: 12 });
    hatPart(k, [[-110, -54, 1], [-104, -116], [-58, -158], [2, -170], [62, -158], [104, -112], [112, -54, 1], [0, -72]], c, { sh: 28 });
    stroke(hatMix([[78, -142], [30, -172], [-30, -170], [-96, -130]], [[0, -176], [0, -160], [0, -130], [0, -100]]), 24, INK, 0.75); stroke(hatMix([[78, -142], [30, -172], [-30, -170], [-94, -130]], [[0, -174], [0, -160], [0, -130], [0, -100]]), 15, c[0], 0.75);
    hatPart(k, [[-116, -48, 1], [-112, -70, 1], [-50, -88], [10, -92], [66, -86], [118, -64, 1], [118, -44, 1], [60, -60], [0, -66], [-56, -60]], mulC(c[0], 0.86), { sh: 7 });
    const x = k.q(2, 50, 1.14)[0]; hatForm(k, [curve([[x - 36, -138, 1], [x - 14, -134], [x, -148, 1], [x + 14, -134], [x + 36, -138, 1], [x + 32, -96], [x, -68, 1], [x - 32, -96]])], t, { sh: 9 }); hatStar(x, -108, 19, fabric(col)[0], 0, 5); },

  police(k, w) { const col = w.color || '#2a4170', c = fabric(col), t = fabric(w.trim || '#f2c14e'), a = k.q(-50, 33, 1.12), z = k.q(56, 33, 1.12), m = k.q(6, 18, 1.42); m[1] = Math.min(m[1], lerp(-18, -40, VW));
    hatPart(k, [[-104, -86], [-134, -126], [-86, -152], [-34, -156], [2, -166], [38, -156], [90, -152], [136, -126], [106, -86], [0, -102]], c, { sh: 22 });
    hatPart(k, [[-108, -38, 1], [-112, -90, 1], [0, -108], [112, -88, 1], [108, -38, 1], [0, -58]], w.band || mulC(c[0], 0.62), { sh: 8 });
    stroke([[-108, -52], [-56, -68], [0, -72], [56, -68], [108, -50]], 9, t[0], 0.9);
    hatPart(k, [[a[0], a[1] - 8, 1], [(a[0] + z[0]) / 2, a[1] - 24], [z[0], z[1] - 8, 1], [m[0] + 40, m[1] + 6], [m[0], m[1] + 15], [m[0] - 50, m[1] + 4]], '#1c1e32', { sh: 12, rim: '#8fb0d8' });
    const e = k.q(4, 56, 1.22); hatStar(e[0], -104, 27, t[0], 0, 8); hatSpot(e[0], -104, 7, 7, t[1]); },

  crown(k, w) { const col = w.color || '#ffc53d', c = fabric(col), gem = w.gem || '#e0405a', x = lerp(4, 0, VW);
    if (hatBig(k)) g.translate(0, -32);
    const P = [[x - 80, -88, 1], [x - 98, -176, 1], [x - 55, -132, 1], [x - 42, -188, 1], [x - 17, -138, 1], [x + 2, -204, 1], [x + 21, -138, 1], [x + 46, -188, 1], [x + 59, -132, 1], [x + 100, -176, 1], [x + 82, -88, 1], [x + 42, -78], [x, -74], [x - 42, -78]];
    hatPart(k, P, c, { sh: 18 });
    for (const [a, b] of [[-98, -178], [-42, -190], [2, -206], [46, -190], [100, -178]]) hatForm(k, [ell(x + a, b, 10, 10)], col, { sh: 4, lw: k.h.lw * 0.8 });
    stroke([[x - 80, -104], [x - 40, -93], [x, -90], [x + 42, -93], [x + 82, -104]], 4, rgba(c[2], 0.75), 0.4);
    hatGem(k, x + lerp(12, 0, VW), -109, 15, gem); hatSpot(x - 46, -105, 8, 9, fabric(w.trim || '#4a9ad8')[0]); hatSpot(x + lerp(62, 48, VW), -105, 8, 9, fabric(w.trim || '#4a9ad8')[0]); },

  tiara(k, w) { const col = w.color || '#e8eef8', c = fabric(col), m = k.q(0, 56, 1.14), x = m[0];
    if (hatBig(k)) g.translate(0, -30);
    hatPart(k, [[x - 84, -74, 1], [x - 52, -108], [x - 38, -130, 1], [x - 20, -112], [x, -162, 1], [x + 20, -112], [x + 38, -130, 1], [x + 52, -108], [x + lerp(66, 84, VW), -76, 1], [x + 42, -92], [x, -101], [x - 42, -92]], c, { sh: 7 });
    hatGem(k, x, -119, 13, w.gem || '#ff6fa0'); for (const d of [-1, 1]) hatSpot(x + d * 37, -110, 5.5, 6, fabric(w.gem || '#ff6fa0')[0]); },

  circlet(k, w) { const col = w.color || '#f2c14e';
    hatBand(k, 37, 4.6, col, { sh: 4, lw: k.h.lw * 0.9 });
    const e = k.q(0, 36, 1.11); hatForm(k, [curve([[e[0], e[1] - 27, 1], [e[0] + 20, e[1]], [e[0], e[1] + 23, 1], [e[0] - 20, e[1]]])], col, { sh: 6 }); hatGem(k, e[0], e[1] - 1, 10.5, w.gem || '#3fb8c8'); },

  laurel(k, w) { const c = fabric(w.color || '#5f9a3e');
    for (const sd of [-1, 1]) { const at = t => k.q(sd * lerp(108, 9, t), lerp(10, 54, smooth(t * 1.15)), 1.13);
      stroke([at(0), at(0.3), at(0.6), at(0.95)], 8, mulC(c[0], 0.7), 0.5);
      for (let i = 0; i < 6; i++) { const t = i / 6 + 0.04, p = at(t), q = at(t + 0.13), a = Math.atan2(q[1] - p[1], q[0] - p[0]); for (const d of [-1, 1]) { const b = a + d * 0.62, l = 36, m = [p[0] + Math.cos(b) * l * 0.55, p[1] + Math.sin(b) * l * 0.55], nx = -Math.sin(b) * 11, ny = Math.cos(b) * 11; hatForm(k, [curve([[p[0], p[1], 1], [m[0] + nx, m[1] + ny], [p[0] + Math.cos(b) * l, p[1] + Math.sin(b) * l, 1], [m[0] - nx, m[1] - ny]])], c[0], { sh: 4, rw: 2.4, lw: k.h.lw * 0.75 }); } } }
    if (w.gem) { const e = k.q(0, 55, 1.14); hatGem(k, e[0], e[1], 10, w.gem); } },

  nemes(k, w) { const col = w.color || '#f2c14e', s = fabric(w.stripe || '#24508f'), S = k.sway * 0.4, open = hatOpening(-60, 128, lerp(-62, -87, VW), lerp(101, 87, VW));
    const stripes = P => { g.save(); clipTo([P]); for (let y = -118; y < 220; y += 36) stroke([[-200, y + 22], [-60, y - 2], [40, y - 6], [200, y + 22]], 15, s[0], 1); g.restore(); };
    hatAround(open, () => { const cap = hatMix([[-112, 30, 1], [-124, -54], [-84, -120], [-4, -142], [72, -126], [116, -68], [112, -20, 1], [80, -50], [20, -64], [-60, -40]], [[-124, 30, 1], [-126, -54], [-80, -120], [0, -140], [80, -120], [126, -54], [124, 30, 1], [80, -50], [0, -64], [-80, -50]]); hatPart(k, cap, col, { sh: 24 }); stripes(curve(cap)); });
    const lap = (side, front) => { const P = hatMix(side, front); hatPart(k, P, col, { sh: 9 }); stripes(curve(P)); };
    lap([[94, -46], [118, -10], [120, 80], [122, 170, 1], [86, 172, 1], [92, 80], [100, 10]], [[88, -40], [124, -10], [126, 80], [116, 178, 1], [66, 178, 1], [82, 80], [88, 0]]);
    lap([[-66, -52], [-114, -30], [-112 + S, 60], [-92 + S, 172, 1], [-30 + S, 178, 1], [-46, 82], [-54, 10]], [[-88, -40], [-124, -10], [-126, 80], [-116, 178, 1], [-66, 178, 1], [-82, 80], [-88, 0]]);
    hatEdge(open, 0);
    hatBand(k, 39, 5.5, w.trim || w.stripe || '#24508f', { sh: 4 });
    if (w.cobra) { const e = k.q(0, 43, 1.14), x = e[0], y = e[1], t = w.trim ? col : '#ffc53d';
      hatForm(k, [curve([[x - 8, y + 12, 1], [x - 12, y - 8], [x - 34, y - 36], [x - 24, y - 64], [x, y - 74], [x + 24, y - 64], [x + 34, y - 36], [x + 12, y - 8], [x + 8, y + 12, 1]])], t, { sh: 9 });
      hatForm(k, [ell(x + 3, y - 66, 13, 16)], t, { sh: 5 }); hatSpot(x - 1, y - 68, 3.2, 3.8, INK); hatSpot(x + 10, y - 68, 3, 3.6, INK); for (const d of [0, 1, 2]) stroke([[x - 15 + d * 3, y - 40 + d * 14], [x, y - 36 + d * 14], [x + 15 - d * 3, y - 40 + d * 14]], 4, '#c23b4a', 0.3); } },

  turban(k, w) { const col = w.color || '#f4ead6', c = fabric(col), x = k.q(0, 50, 1.14)[0];
    hatPart(k, [[-116, -18, 1], [-132, -90], [-100, -156], [-34, -196], [40, -196], [104, -154], [130, -90], [112, -34, 1], [68, -62], [x, -70], [-60, -52]], c, { sh: 30 });
    const fold = rgba(c[2], 0.75);
    for (const [a, b, e] of [[[-124, -66], [-40, -132], [x + 4, -124]], [[-122, -110], [-56, -168], [x - 4, -152]], [[126, -70], [80, -126], [x + 8, -110]], [[116, -122], [62, -166], [x, -150]], [[-86, -172], [0, -190], [70, -176]], [[-118, -34], [-60, -88], [x - 14, -88]]]) stroke([a, b, e], 6, fold, 0.05);
    hatPart(k, [[-118, -20, 1], [-124, -54], [-66, -80], [x - 6, -96], [x + 14, -96], [70, -84], [122, -60], [112, -34, 1], [68, -62], [x, -72], [-60, -52]], w.band || col, { sh: 8 });
    if (!w.plain) { hatForm(k, [ell(x, -102, 20, 24)], w.trim || '#f2c14e', { sh: 7 }); hatGem(k, x, -102, 12.5, w.gem || '#e0405a'); }
    if (w.feather) { const f = fabric(w.feather); hatPart(k, [[x, -126, 1], [x - 24, -186], [x - 8 + k.sway * 0.5, -236, 1], [x + 20, -190], [x + 8, -128, 1]], f, { sh: 9 }); stroke([[x + 2, -128], [x - 2, -180], [x - 8 + k.sway * 0.5, -228]], 4, rgba(f[2], 0.7), 0.1); } },

  goggles(k, w, st) { const col = w.color || '#b9803c', on = !!w.on, e = (st && st.eyes) || { gap: 26, y: -4 }, lat = on ? e.y : 40, gap = on ? e.gap : 23, r = on ? 1.12 : hatBig(k) ? 1.3 : 1.18, W = on ? 33 : 30;
    const strap = hatRow(k, on ? lat + 2 : lat - 2, -112, 112, on ? 1.05 : r - 0.05, 8); stroke(strap, 25, INK, 0.92); stroke(strap, 16, fabric(w.band || '#4a3028')[0], 0.92);
    const L = [-1, 1].map(sd => { const p = k.B(sd * gap, lat, r), z = Math.max(0.45, Math.cos((sd * gap + k.h.yaw) * D)) ** 0.8; return [p[0], p[1], W * z, W * (on ? 1.04 : 0.94)]; });
    stroke([[L[0][0], L[0][1]], [(L[0][0] + L[1][0]) / 2, (L[0][1] + L[1][1]) / 2 - 8], [L[1][0], L[1][1]]], 15, INK, 1);
    for (const [x, y, a, b] of L) { const q = ell(x, y, a + 1, b + 1); if (on) { g.fillStyle = rgba(w.lens || '#7fd4e8', 0.22); g.fill(q); g.lineWidth = 18; g.strokeStyle = INK; g.stroke(q); g.lineWidth = 11; g.strokeStyle = fabric(col)[0]; g.stroke(q); } else { hatForm(k, [ell(x, y, a + 9, b + 9)], col, { sh: 7 }); g.fillStyle = fabric(w.lens || '#7fd4e8')[0]; g.fill(q); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(q); } stroke([[x - a * 0.6, y - 2], [x - a * 0.4, y - b * 0.55], [x + a * 0.1, y - b * 0.66]], 7, 'rgba(255,255,255,.85)', 0.1); } },

  visor(k, w) { const col = w.color || '#35e0ff', e = -3, l = [-74, -52, -28, 0, 28, 52, 74];
    const top = l.map(a => k.q(a, e + 14 - Math.abs(a) * 0.04, 1.11)), bot = l.map(a => k.q(a, e - 13 + Math.abs(a) * 0.04 + (a === 0 ? 5 : 0), 1.11)).reverse();
    top[0] = [...top[0], 1]; top[6] = [...top[6], 1]; bot[0] = [...bot[0], 1]; bot[6] = [...bot[6], 1];
    const P = curve([...top, ...bot]), strap = hatRow(k, e, -112, 112, 1.07, 8); stroke(strap, 20, INK, 0.92); stroke(strap, 11, fabric(w.band || '#3a3450')[0], 0.92);
    g.lineJoin = 'round'; g.lineWidth = 34; g.strokeStyle = rgba(col, 0.2); g.stroke(P); g.lineWidth = 20; g.strokeStyle = rgba(col, 0.3); g.stroke(P); g.lineWidth = 11; g.strokeStyle = INK; g.stroke(P); g.fillStyle = col; g.fill(P);
    g.save(); g.clip(P); stroke(l.map(a => k.q(a, e, 1.11)), 13, mixC(col, '#ffffff', 0.6), 0.2); g.restore();
    stroke([k.q(-58, e + 8, 1.11), k.q(-40, e + 10, 1.11), k.q(-22, e + 10, 1.11)], 5.5, '#ffffff', 0.1); },

  bubble(k, w) { const col = w.color || '#dfe6f0', [x, y, r] = hatGlass(k), glass = ell(x, y, r, r);
    const gr = g.createRadialGradient(x, y, r * 0.5, x, y, r); gr.addColorStop(0, 'rgba(190,232,255,.04)'); gr.addColorStop(1, 'rgba(160,215,255,.34)'); g.fillStyle = gr; g.fill(glass);
    g.lineWidth = k.h.lw * 2.8; g.strokeStyle = INK; g.stroke(glass); g.lineWidth = k.h.lw * 1.2; g.strokeStyle = '#cdeeff'; g.stroke(glass);
    const at = (a, f) => [x + Math.cos(a * D) * r * f, y + Math.sin(a * D) * r * f];
    stroke([at(196, 0.85), at(218, 0.87), at(244, 0.86)], 17, 'rgba(255,255,255,.8)', 0.1); stroke([at(177, 0.86), at(184, 0.86)], 12, 'rgba(255,255,255,.75)', 0.4); stroke([at(16, 0.89), at(32, 0.9), at(48, 0.89)], 7, 'rgba(255,255,255,.5)', 0.1);
    const b = y + r, W = r * 0.72;
    hatPart(k, [[x - W, b - 46, 1], [x - W * 0.55, b - 22], [x, b - 14], [x + W * 0.55, b - 22], [x + W, b - 46, 1], [x + W * 0.96, b - 8], [x + W * 0.55, b + 18], [x, b + 26], [x - W * 0.55, b + 18], [x - W * 0.96, b - 8]], col, { sh: 12 });
    stroke([[x - W * 0.94, b - 24], [x - W * 0.5, b + 1], [x, b + 8], [x + W * 0.5, b + 1], [x + W * 0.94, b - 24]], 8, fabric(w.band || '#e8623f')[0], 0.8); },

  jet(k, w) { const col = w.color || '#e4e8ee', c = fabric(col), open = hatOpening(-62, 118, lerp(-54, -88, VW), lerp(102, 88, VW));
    hatAround(open, () => { const P = hatMix([[-4, -158], [72, -138], [118, -76], [114, 8], [100, 52, 1], [60, 30], [-30, 70], [-78, 74, 1], [-122, 24], [-128, -60], [-86, -130]], [[0, -156], [76, -136], [118, -72], [120, 6], [108, 62, 1], [80, 36], [-80, 36], [-108, 62, 1], [-120, 6], [-118, -72], [-76, -136]]); hatPart(k, P, col, { sh: 26 }); g.save(); clipTo([curve(P)]); stroke(hatMix([[-150, -40], [-80, -116], [10, -146], [110, -140]], [[0, -180], [0, -140], [0, -100], [0, -40]]), 24, fabric(w.band || '#e8623f')[0], 1); g.restore(); });
    hatEdge(open, k.h.lw * 2.2);
    // visor pushed up over the forehead
    hatPart(k, hatMix([[-48, -74], [-20, -122], [50, -142], [112, -100], [128, -52, 1], [66, -68], [10, -66]], [[-106, -62], [-80, -114], [0, -134], [80, -114], [106, -62, 1], [44, -70], [-44, -70]]), w.lens || '#35507e', { sh: 14, rim: '#a8d8ff' });
    stroke(hatMix([[-14, -102], [24, -122], [62, -124]], [[-72, -90], [-40, -112], [-4, -118]]), 9, 'rgba(255,255,255,.75)', 0.1);
    for (const sd of VW > 0.5 ? [-1, 1] : [-1]) { const x = sd * lerp(82, 106, VW); hatForm(k, [ell(x, lerp(8, 4, VW), lerp(26, 18, VW), 34)], col, { sh: 9 }); hatForm(k, [ell(x, lerp(8, 4, VW), lerp(13, 8, VW), 19)], w.trim || '#3a3450', { sh: 4 }); }
    const mic = [[lerp(-66, -100, VW), 30], [lerp(-40, -84, VW), 86], [lerp(14, -40, VW), 92]]; stroke(mic, 11, INK, 0.9); hatForm(k, [ell(mic[2][0] + 6, mic[2][1], 14, 10)], w.trim || '#3a3450', { sh: 4 }); },
});
// ===== 6-faces.js =====
// Costume faces: masks, ears, horns, marks, more hair, and whole other heads (robot, skull, pumpkin, beast).
// Same drawing space as 6-head.js: head radius 100 round 0,0, the face looks toward +x. drawHead calls the fx* hooks; all do
// nothing unless a new field is present.
const FX_BEARD = { full: 1, long: 1, braided: 1 };                                   // beards the mouth is drawn over
const FX_EARS = { elf: 1, long: 1, goblin: 1 }, FX_TOPEARS = { cat: 1, wolf: 1, fox: 1, bunny: 1 };
const FX_BEHIND = ['long', 'wavy', 'ponytail', 'braid', 'locs', 'twintails'];        // back hair that still shows out of a cowl
const FX_NOEARS = ['bob', 'long', 'wavy', 'locs', 'bowl', 'drill', 'snakes'];
const fxCowl = st => !!(st.mask && st.mask.type === 'cowl');
const fxToned = (c, o = {}) => ({ fill: c, shade: mixC(mulC(c, 0.68), '#4a2a62', 0.24), shade2: mixC(mulC(c, 0.84), '#5a3a72', 0.16), rim: mixC(c, '#ffe6b4', 0.62), ...o });
const fxForm = (k, paths, c, o = {}) => form(paths, { ...fxToned(c), sh: 12, rw: 3.6, lw: k.h.lw, ...o });
const fxAt = (k, l, a, r = 1) => { const v = k.B(l, a, r); return [v[0], v[1]]; };
const fxQ = (k, list, r = 1.05) => list.map(([l, a, c]) => [...k.q(l, a, r), c || 0]);
const fxFill = (c, P) => { g.fillStyle = c; g.fill(P); };
const fxDot = (c, x, y, a, b = a, r = 0) => fxFill(c, ell(x, y, a, b, r));
const fxLine = (P, w, c) => { g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = c; g.stroke(P); };
const fxShape = (k, pts, fill, w = 0.75) => { const P = curve(pts); fxLine(P, k.h.lw * w * 2, INK); fxFill(fill, P); return P; };   // small flat thing with an ink edge

// ---------- eyes: a coloured white, a narrow pupil, or a lamp with no pupil at all
function fxGlowEye(c, w, h, o) {
  const [x, y] = c, col = o.glow, open = 1 - clamp(o.blink || 0), H = h * (1 + 0.14 * (o.wide || 0)) * 0.86, X = x + o.look[0] * w * 0.28, Y = y + o.look[1] * h * 0.2;
  if (open < 0.16 || (o.happy || 0) > 0.3) { const up = (o.happy || 0) > 0.3 ? -1 : 0.35, P = [[X - w, Y + 4], [X, Y + 4 + h * 0.34 * up], [X + w, Y + 4]]; stroke(P, h * 0.36, INK, 0.45); stroke(P, h * 0.17, col, 0.35); return; }
  g.save(); g.globalAlpha = 0.3; fxDot(col, X, Y, w * 1.34, H * open * 1.3); g.restore();
  const E = ell(X, Y, w * 0.96, Math.max(3, H * open)); fxLine(E, h * 0.2, INK); fxFill(col, E);
  g.save(); g.clip(E); fxDot(mixC(col, '#ffffff', 0.6), X + w * 0.12, Y - H * open * 0.12, w * 0.6, H * open * 0.58); g.restore();
  fxDot('#ffffff', X + w * 0.34, Y - H * open * 0.42, w * 0.2, H * open * 0.17, -0.4);
}
function fxEye(e, c, w, h, o) {
  if (e.glow) return fxGlowEye(c, w, h, { ...o, glow: typeof e.glow === 'string' ? e.glow : e.c[2] });
  if (e.slit) Object.assign(o, { pupil: 0.76, slit: e.slit * 0.64 });
  const n = g.o.length; eye(c, w, h, o);
  if (e.white) for (let i = n; i < g.o.length; i++) g.o[i] = g.o[i].replace('fill="#fff6ea"', `fill="${e.white}"`);
}

// ---------- ears and horns
function fxPointEar(k, st, v, sd) {   // elf, long, goblin: a skin ear with a point, in place of the round one
  const t = st.ears, x = clamp(v[0], -90, 90), y = v[1], q = (a, b, c) => [x + a * sd, y + b, c || 0];
  const P = t === 'goblin' ? [q(-6, -18), q(20, -28), q(48, -36), q(86, -34, 1), q(62, -12), q(34, 6), q(14, 22), q(-4, 20), q(-10, 6)] : t === 'long' ? [q(-6, -18), q(14, -30), q(36, -48), q(68, -76, 1), q(46, -34), q(24, 4), q(6, 24), q(-8, 8)] : [q(-6, -19), q(12, -30), q(40, -52, 1), q(29, -20), q(17, 8), q(3, 24), q(-9, 8)];
  form([curve(P)], { fill: C.skin, shade: C.skinS, sh: 10, rim: C.rim, rw: 3.4, lw: k.h.lw });
  const tip = t === 'goblin' ? [66, -29] : t === 'long' ? [46, -52] : [28, -35];
  stroke([[x + 4 * sd, y + 8], [x + 6 * sd, y - 9], [x + tip[0] * sd * 0.6, y + tip[1] * 0.6], [x + tip[0] * sd, y + tip[1]]], 4.2, rgba(mixC(C.skinD, '#40101e', 0.3), 0.8), 0.05);
}
function fxSideEars(k, st, pass) {   // pass 'back' draws the ear round the far side, 'front' those in view
  if (!FX_EARS[st.ears]) return;
  for (const sd of [1, -1]) { const v = k.B(sd * 92, -6, 1.02), behind = v[2] < -0.2; if (behind === (pass === 'back') && v[2] > -0.62) fxPointEar(k, st, v, sd); }
}
function fxTopEar(k, st, sd) {
  const t = st.ears, c = st.earColor || k.H.fill, bunny = t === 'bunny', v = bunny ? k.B(sd * lerp(sd > 0 ? 38 : 50, 68, VW), 70, 1.04) : k.B(sd * lerp(sd > 0 ? 62 : 74, 68, VW), 52, 0.98), x = v[0], y = v[1] + 6;
  const L = bunny ? 122 : t === 'fox' ? 104 : t === 'wolf' ? 98 : 88, W = bunny ? 21 : t === 'fox' ? 38 : 33, lean = bunny ? Math.atan2(x, 130) - (sd < 0 ? 0.18 : -0.04) + k.sway * 0.003 : Math.atan2(x, -y) * 0.95;
  const d = [Math.sin(lean), -Math.cos(lean)], n = [-d[1], d[0]], at = (u, a, q) => [x + n[0] * u + d[0] * a, y + n[1] * u + d[1] * a, q || 0];
  const out = bunny ? [at(-W * 0.7, -6), at(-W, L * 0.5), at(-W * 0.78, L * 0.9), at(0, L + 4), at(W * 0.78, L * 0.9), at(W, L * 0.5), at(W * 0.7, -6)] : [at(-W, -10), at(-W * 0.88, L * 0.42), at(0, L, 1), at(W * 0.88, L * 0.42), at(W, -10), at(0, -20)];
  const P = curve(out); fxForm(k, [P], c, { sh: 10 });
  g.save(); g.clip(P);
  fxFill(st.earInner || mixC(c, '#ffb4a8', 0.62), curve(bunny ? [at(-W * 0.4, 14), at(-W * 0.52, L * 0.55), at(0, L * 0.9), at(W * 0.52, L * 0.55), at(W * 0.4, 14)] : [at(-W * 0.54, 2), at(-W * 0.42, L * 0.4), at(0, L * 0.74, 1), at(W * 0.42, L * 0.4), at(W * 0.54, 2)]));
  if (t === 'fox') fxFill(mulC(c, 0.42), curve([at(-W, L * 0.64), at(0, L * 0.74), at(W, L * 0.64), at(W, L * 1.3), at(-W, L * 1.3)]));
  g.restore();
  if (!bunny) for (const u of [-0.3, 0.14]) stroke([at(W * u, 0), at(W * (u + 0.08), L * 0.14), at(W * (u + 0.26), L * 0.24)], 5, mixC(c, '#fff2de', 0.55), 0.05);
}
function fxHorn(k, st, sd) {
  const t = st.horns, c = st.hornColor || (t === 'antennae' ? '#5a4668' : '#efe2c2'), S = k.sway;
  const rings = (P, list) => { const s = sample(P, 20); for (const i of list) { const a = s[i - 1], b = s[i + 1], p = s[i], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, r = p[2] * 0.8, n = [-dy / d * r, dx / d * r]; stroke([[p[0] - n[0], p[1] - n[1]], [p[0] + dx / d * 4, p[1] + dy / d * 4], [p[0] + n[0], p[1] + n[1]]], 3.4, rgba(mixC(c, '#5a2a40', 0.6), 0.6), 0.05); } };
  if (t === 'antennae') { const v = k.B(sd * 26, 66, 1.02), o = v[0] < 0 ? -1 : 1, e = [v[0] + o * 34 + S * 0.7, v[1] - 66], P = [[v[0], v[1] + 8], [v[0] + o * 6, v[1] - 40], [e[0], e[1]]]; stroke(P, 13, INK, 0.75); stroke(P, 6.5, c, 0.7); fxForm(k, [ell(e[0], e[1], 15, 15)], st.hornColor || '#f2b63c', { sh: 6 }); fxDot('rgba(255,255,255,.8)', e[0] + 5 * LX, e[1] - 6, 4, 3); return; }
  if (t === 'oni') { const v = k.B(sd * 25, 46, 1.07), x = v[0], y = v[1]; if (v[2] < 0.15) return; fxForm(k, [curve([[x - 17, y + 8], [x - 10, y - 24], [x + sd * 5, y - 54, 1], [x + 12, y - 22], [x + 17, y + 8], [x, y + 15]])], c, { sh: 8 }); stroke([[x - 13, y - 6], [x, y - 2], [x + 13, y - 7]], 3.4, rgba(mixC(c, '#5a2a40', 0.6), 0.6), 0.05); return; }
  if (t === 'ram') { const v = k.B(sd * 56, 48, 1.06), back = sd < 0 ? -1 : 1, cx = clamp(v[0], -84, 84) + back * 14, cy = v[1] + 34, P = [];
    for (let i = 0; i <= 10; i++) { const u = i / 10, a = -Math.PI / 2 + back * (-0.7 + u * 5.1), r = 56 * (1 - 0.62 * u); P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, lerp(23, 5, u)]); }
    fxForm(k, [tube(P, 56)], c, { sh: 9 }); rings(P, [3, 6, 9, 12, 15]); return; }
  const big = t === 'curved', v = k.B(sd * (big ? 46 : 30), big ? 55 : 52, 1.07), o = v[0] < 0 ? -1 : 1, x = v[0], y = v[1] + 8;
  const P = big ? [[x, y + 6, 20], [x + o * 24, y - 22, 17], [x + o * 36, y - 54, 11], [x + o * 24, y - 82, 2.5]] : [[x, y + 4, 14], [x + o * 8, y - 18, 10], [x + o * 8, y - 36, 2.5]];
  fxForm(k, [tube(P, 40)], c, { sh: 7 }); rings(P, big ? [5, 8, 11] : [7, 11]);
}
const fxOnTop = (st, sd) => st.horns === 'oni' || st.horns === 'small' || sd < 0 || VW > 0.5;
// ---------- what hangs behind the head
function fxBack(k, h, st) {
  if (st.horns && !fxOnTop(st, 1)) fxHorn(k, st, 1);
  fxSideEars(k, st, 'back');
  if (st.mask) { const t = st.mask.type, c = st.mask.color || '#2c2a48', S = k.sway, p = k.q(-92, t === 'ninja' ? 26 : -2, 1.02);
    if (t === 'domino' || t === 'ninja' || t === 'bandana') for (const [dx, dy] of t === 'bandana' ? [[-44, 6], [-36, 30]] : [[-52, 10], [-40, 36]]) fxForm(k, [curve([[p[0] + 8, p[1] - 6], [p[0] + dx * 0.5 + S * 0.4, p[1] + dy * 0.2], [p[0] + dx + S, p[1] + dy - 6], [p[0] + dx + S * 1.1 + 8, p[1] + dy + 12], [p[0] + dx * 0.45, p[1] + dy * 0.5 + 8], [p[0] + 6, p[1] + 8]])], mulC(c, 0.88), { sh: 6 }); }
}
// ---------- under the eyes: paint and the masks the eyes look out of
function fxUnder(k, h, st, face) {
  const e = st.eyes, G = e.gap, Y = e.y;
  if (st.paint) { const t = st.paint.type || 'stripes', c = st.paint.color || '#d8433f'; g.save(); g.clip(face);
    if (t === 'tilak' || t === 'naam') indiaMark(k, st); else if (t === 'bar') fxFill(c, curve(fxQ(k, [[-92, Y + 10], [-40, Y + 15], [0, Y + 9], [40, Y + 15], [92, Y + 10], [92, Y - 14], [40, Y - 17], [0, Y - 9], [-40, Y - 17], [-92, Y - 14]], 1.02)));
    else if (t === 'star') { const p = k.B(-G, Y, 1), z = Math.cos((h.yaw - G) * D), P = []; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i & 1 ? 23 : 52; P.push([p[0] + Math.cos(a) * r * z, p[1] + Math.sin(a) * r, 1]); } fxFill(c, curve(P)); }
    else for (const sd of [-1, 1]) { const p = k.B(sd * 36, -24, 1); if (p[2] < 0.12) continue; const z = Math.max(0.55, p[2]); if (t === 'dots') for (const [a, b, r] of [[-18, -3, 6.6], [0, 4, 8], [18, -2, 6]]) fxDot(c, p[0] + a * z, p[1] + b, r * z, r); else for (const dy of [-6, 11]) stroke([[p[0] - sd * 20 * z, p[1] + dy + 3], [p[0] + sd * 8 * z, p[1] + dy], [p[0] + sd * 38 * z, p[1] + dy - 8]], 12, c, 0.3); }
    g.restore(); }
  if (!st.mask) return; const m = st.mask, t = m.type, c = m.color || (t === 'half' ? '#f4efe4' : '#2c2a48');
  if (t === 'domino') { const P = curve(fxQ(k, [[-G - 42, Y + 20, 1], [-G - 12, Y + 21], [-G + 12, Y + 18], [0, Y + 9], [G - 12, Y + 18], [G + 12, Y + 21], [G + 42, Y + 20, 1], [G + 24, Y - 8], [G + 5, Y - 20], [9, Y - 9], [0, Y - 5], [-9, Y - 9], [-G - 5, Y - 20], [-G - 24, Y - 8]], 1.04)); fxForm(k, [P], c, { sh: 8, rw: 3 }); }
  if (t === 'half') { const P = curve([...fxQ(k, [[4, 62], [-30, 58], [-62, 42], [-82, 16], [-72, -10], [-50, -30], [-28, -30], [-14, -20], [-7, -4], [0, Y + 4], [3, 30]], 1.02)]); fxForm(k, [P], c, { sh: 9, shade: mixC(c, '#8a6aa0', 0.3), shade2: null, rw: 3 }); }
  if (t === 'cowl') { const pts = [HX(-0.72, 0.8), HX(-1.06, 0.3), HX(-1.17, -0.4), HX(-0.88, -0.98), HX(-0.02, -1.22), HX(0.76, -1.0), HX(1.07, -0.5), HX(1.04 - 0.06 * k.s, -0.02), ...fxQ(k, [[68, -8], [G + 12, -20], [11, -11], [0, Y + 6], [-11, -11], [-G - 6, -21], [-54, -15], [-70, -28], [-70, -48]], 1.02), HX(-0.44, 0.7)];
    fxForm(k, [curve(pts)], c, { sh: 18, rw: 4.4 });
    fxForm(k, [curve(fxQ(k, [[-70, 26, 1], [-48, 50], [-20, 62], [0, 65], [20, 62], [48, 50], [70, 26, 1], [40, 41], [16, 46], [0, 45], [-16, 46], [-40, 41]], 1.1))], m.trim || '#f2c14e', { sh: 6, rw: 3 });
    stroke(fxQ(k, [[-86, 12], [-78, -18], [-66, -38]], 1.05), 4, rgba(mixC(c, '#100820', 0.5), 0.6), 0.1); }
}
// ---------- on the skin, over the eyes
function fxMarks(k, h, st) {
  const e = st.eyes, G = e.gap, Y = e.y;
  if (st.bags) for (const sd of [-1, 1]) { const p = k.B(sd * G, Y - 17, 1); if (p[2] < 0.15) continue; const w = 100 * e.w * p[2] ** 0.6; for (const [d, a] of [[0, 0.75], [8, 0.35]]) stroke([[p[0] - w, p[1] + d - 2], [p[0], p[1] + d + 6], [p[0] + w, p[1] + d - 2]], 4.6, rgba(mixC(C.skinD, '#4a2a72', 0.5), a), 0.1); }
  if (st.scar) { const c = mixC(C.skin, '#8a1c3a', 0.66); for (const P of [[[-G - 15, Y + 30], [-G - 11, Y + 23], [-G - 9, Y + 16]], [[-G - 6, Y - 17], [-G - 1, Y - 28], [-G + 8, Y - 40]]]) stroke(P.map(([l, a]) => fxAt(k, l, a, 1.04)), 9, c, 0.2);
    for (const [l, a] of [[-G - 12, Y + 23], [-G - 3, Y - 23], [-G + 2, Y - 32]]) stroke([fxAt(k, l - 8, a - 3, 1.05), fxAt(k, l + 8, a + 3, 1.05)], 4.4, c, 0.15); }
  if (st.stitches) for (const [a, b, n] of [[[-64, -10], [-32, -33], 4], [[14, 46], [46, 34], 3]]) { const P = [0, 0.5, 1].map(u => fxAt(k, lerp(a[0], b[0], u), lerp(a[1], b[1], u) - 3 * Math.sin(Math.PI * u), 1.03)); stroke(P, 4.4, INK, 0.4);
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, l = lerp(a[0], b[0], u), q = lerp(a[1], b[1], u) - 3 * Math.sin(Math.PI * u); stroke([fxAt(k, l - 3, q - 5, 1.03), fxAt(k, l + 3, q + 5, 1.03)], 4, INK, 0.35); } }
}
// ---------- moustaches by name
function fxMoustache(k, H, h, type) {
  const n = fxAt(k, 0, -31, 1.12), z = sd => Math.max(0.6, 1 - Math.max(0, sd * k.s) * 0.55), c = mixC(H.fill, '#ffc080', 0.15), o = { fill: c, shade: H.shade, sh: 8, rim: H.rim, rw: 3, lw: h.lw };
  if (type === 'curl') { const half = sd => { const w = z(sd), P = [[0, 0, 7], [26, 5, 8], [52, 3, 6], [68, -10, 4.5], [64, -24, 3.5], [52, -20, 2.5]].map(([x, y, r]) => [n[0] + sd * x * w, n[1] + y, r]); return tube(P, 44); }; form([half(-1), half(1)], o); return; }
  n[1] -= 4; const half = sd => { const w = z(sd) * 1.08; return curve([[n[0], n[1] - 13], [n[0] + sd * 30 * w, n[1] - 14], [n[0] + sd * 54 * w, n[1] + 2], [n[0] + sd * 72 * w, n[1] + 34, 1], [n[0] + sd * 54 * w, n[1] + 25], [n[0] + sd * 48 * w, n[1] + 40, 1], [n[0] + sd * 30 * w, n[1] + 17], [n[0] + sd * 2, n[1] + 9]]); };
  form([half(-1), half(1)], o); for (const sd of [-1, 1]) stroke([[n[0] + sd * 8, n[1] - 3], [n[0] + sd * 30 * z(sd), n[1]], [n[0] + sd * 52 * z(sd), n[1] + 20]], 4, rgba(H.line, 0.5), 0.05);
}
// ---------- at the mouth: teeth that poke out, and cloth that covers it
function fxAtMouth(k, h, st, m) {
  const mw = 100 * (0.17 + 0.09 * Math.max(0, h.smile || 0)) * Math.cos(h.yaw * D * 0.9) * (st.mouth || 1), sm = (h.smile || 0) * 10, op = h.open || 0;
  if (st.fangs) for (const sd of [-1, 1]) { const x = m[0] + sd * mw * 0.5, y = m[1] - sm * 0.05 + 1; fxShape(k, [[x - 6.5, y - 1], [x + 6.5, y - 1], [x + sd * 0.5, y + 17, 1]], '#fffaf0', 0.5); }
  if (st.tusks) for (const sd of [-1, 1]) { const x = m[0] + sd * mw * 0.82, y = m[1] - sm * 0.4 + 7 + op * 22; fxShape(k, [[x - 6 * sd, y + 2], [x - 1 * sd, y - 9], [x + 8 * sd, y - 18, 1], [x + 8 * sd, y - 5], [x + 6 * sd, y + 4], [x, y + 6]], '#fff4dc', 0.6); }
  const mt = st.mask && st.mask.type; if (mt !== 'ninja' && mt !== 'bandana') return;
  const c = st.mask.color || (mt === 'ninja' ? '#2c2a48' : '#d8433f'), jy = 76, ch = st.chin * 100 + op * 12, s = k.s;
  const top = fxQ(k, [[-92, -6], [-48, -15], [-14, -12], [0, -9], [14, -12], [48, -15], [92, -6]], 1.07);
  const low = mt === 'ninja' ? [HX(0.99 - 0.04 * s, 0.34), [(st.jaw + 0.28 * s) * 100, jy + 9 + 5 * s], [34 * s, ch + 9], [(-st.jaw + 0.23 * s) * 100, jy + 9 - 5 * s], HX(-st.cheek - 0.04 + 0.05 * s, 0.38)]
    : [HX(0.96 - 0.05 * s, 0.3), [(0.6 + 0.3 * s) * 100, jy + 8], [44 * s + 14, ch + 14], [36 * s, ch + 44, 1], [34 * s - 18, ch + 14], [(-0.6 + 0.3 * s) * 100, jy + 6], HX(-0.98, 0.26)];
  const P = curve([...top, ...low]); fxForm(k, [P], c, { sh: 14 });
  g.save(); g.clip(P);
  if (mt === 'bandana') { const r = rnd(5); for (let i = 0; i < 16; i++) fxDot(mixC(c, '#fff6e6', 0.7), -90 + (i % 6) * 36 + r() * 12, 26 + Math.floor(i / 6) * 36 + r() * 10, 4.4); }
  stroke([[top[0][0], top[0][1] + 13], [top[3][0], top[3][1] + 13], [top[6][0], top[6][1] + 13]], 3.6, rgba(mixC(c, '#100820', 0.55), 0.55), 0.1);
  g.restore();
  const y = m[1] + 4, dk = mixC(c, '#100820', 0.6);   // the mouth shows through the cloth as a fold that opens when talking
  if (op > 0.08) fxFill(dk, curve([[m[0] - mw * 0.9, y - sm * 0.4, 1], [m[0], y - 2], [m[0] + mw * 0.9, y - sm * 0.4, 1], [m[0], y + 5 + op * 20]]));
  else stroke([[m[0] - mw * 0.9, y - sm * 0.5], [m[0], y + sm * 0.25], [m[0] + mw * 0.9, y - sm * 0.5]], 4.6, dk, 0.1);
}
// cat, wolf and fox ears grow out from under the hair
function fxUnderHair(k, st) { if (FX_TOPEARS[st.ears] && st.ears !== 'bunny') for (const sd of [1, -1]) fxTopEar(k, st, sd); }
// ---------- over the hair
function fxTop(k, h, st) {
  const e = st.eyes, G = e.gap, Y = e.y, m = st.mask;
  if (m && m.type === 'ninja') { const c = m.color || '#2c2a48', P = curve(fxQ(k, [[-92, 40], [-45, 42], [0, 43], [45, 42], [92, 40], [92, 24], [45, 26], [0, 27], [-45, 26], [-92, 23]], 1.13)); fxForm(k, [P], c, { sh: 7 }); const p = k.q(-92, 31, 1.13); fxForm(k, [ell(p[0] + 3, p[1], 12, 14, -0.3)], c, { sh: 4 }); }
  if (m && m.type === 'visorband') { const c = m.color || '#3fd0e8', P = curve(fxQ(k, [[-92, Y + 14], [-40, Y + 18], [0, Y + 17], [40, Y + 18], [92, Y + 14], [92, Y - 14], [40, Y - 18], [10, Y - 16], [0, Y - 12], [-10, Y - 16], [-40, Y - 18], [-92, Y - 14]], 1.09));
    g.save(); g.globalAlpha = 0.38; fxFill(c, P); g.restore(); fxLine(P, k.h.lw * 2.2, INK); fxLine(P, k.h.lw * 0.9, c); stroke(fxQ(k, [[-52, Y + 4], [-40, Y + 11], [-14, Y + 12]], 1.1), 6, 'rgba(255,255,255,.8)', 0.1); }
  if (st.horns) for (const sd of [1, -1]) if (fxOnTop(st, sd)) fxHorn(k, st, sd);
  if (st.ears === 'bunny') for (const sd of [1, -1]) fxTopEar(k, st, sd);
  fxSideEars(k, st, 'front');
  if (st.sunglasses) { const c = st.sunglasses === true ? '#1b1a30' : st.sunglasses, lens = sd => { const p = k.B(sd * G, Y, 1.1), w = 37 * Math.max(0.4, Math.cos((sd * G + h.yaw) * D)) ** 0.8; return { p, w, P: curve([[p[0] - w, p[1] - 22], [p[0], p[1] - 26], [p[0] + w, p[1] - 22], [p[0] + w * 0.9, p[1] + 12], [p[0] + w * 0.3, p[1] + 27], [p[0] - w * 0.6, p[1] + 24], [p[0] - w * 0.98, p[1] + 4]]) }; }, a = lens(-1), b = lens(1);
    const bar = [[a.p[0] + a.w, a.p[1] - 15], [(a.p[0] + a.w + b.p[0] - b.w) / 2, a.p[1] - 21], [b.p[0] - b.w, b.p[1] - 15]]; stroke(bar, 11, INK, 0.9); stroke([[a.p[0] - a.w, a.p[1] - 16], [(a.p[0] - a.w - 92) / 2, -13], [-94, -12]], 10, INK, 0.8);
    for (const L of [a, b]) { fxFill(c, L.P); g.save(); g.clip(L.P); fxFill('rgba(150,190,255,.28)', curve([[L.p[0] - L.w * 1.2, L.p[1] + 8], [L.p[0] + L.w * 1.2, L.p[1] - 14], [L.p[0] + L.w, L.p[1] + 34], [L.p[0] - L.w, L.p[1] + 34]])); g.restore(); fxLine(L.P, 6.5, INK); stroke([[L.p[0] - L.w * 0.6, L.p[1] - 4], [L.p[0] - L.w * 0.46, L.p[1] - 16], [L.p[0] - L.w * 0.08, L.p[1] - 19]], 5.5, 'rgba(255,255,255,.9)', 0.1); } }
  if (st.eyepatch) { const c = typeof st.eyepatch === 'string' ? st.eyepatch : '#222038', p = k.B(G, Y, 1.08), w = 30 * Math.max(0.55, Math.cos((G + h.yaw) * D));
    for (const P of [[[G, Y + 12], [-6, Y + 34], [-48, Y + 38], [-92, Y + 26]], [[G + 8, Y - 6], [G + 30, Y - 12], [92, Y - 14]]]) stroke(fxQ(k, P, 1.1), 9, c, 0.85);
    fxForm(k, [curve([[p[0] - w, p[1] - 18], [p[0], p[1] - 25], [p[0] + w, p[1] - 16], [p[0] + w * 0.86, p[1] + 14], [p[0], p[1] + 28], [p[0] - w * 0.9, p[1] + 12]])], c, { sh: 8 }); }
  if (st.monocle) { const c = typeof st.monocle === 'string' ? st.monocle : '#f2c14e', p = k.B(-G, Y, 1.1), w = 33 * Math.max(0.4, Math.cos((h.yaw - G) * D)) ** 0.6, E = ell(p[0], p[1], w, 34), ch = [[p[0] - w * 0.8, p[1] + 24], [p[0] - w - 16, p[1] + 66], [p[0] - w - 8, p[1] + 104], [p[0] - w - 22, p[1] + 132]];
    stroke(ch, 7, INK, 0.9); stroke(ch, 3.6, c, 0.9); fxFill('rgba(200,240,255,.16)', E); fxLine(E, 12, INK); fxLine(E, 6, c); stroke([[p[0] - w * 0.55, p[1] - 5], [p[0] - w * 0.38, p[1] - 20], [p[0] - w * 0.02, p[1] - 25]], 5, 'rgba(255,255,255,.85)', 0.1); }
  if (st.bindi || st.tikka || st.nosering) indiaFace(k, h, st); if (st.thirdeye) dvThirdEye(k);
  if (st.gem) { const c = typeof st.gem === 'string' ? st.gem : '#8fd0ff', p = fxAt(k, 0, 37, 1.14), z = Math.max(0.6, Math.cos(h.yaw * D)), [x, y] = p;
    fxShape(k, [[x, y - 23, 1], [x + 17 * z, y, 1], [x, y + 23, 1], [x - 17 * z, y, 1]], '#f2c14e', 0.7); fxFill(c, curve([[x, y - 16, 1], [x + 11 * z, y, 1], [x, y + 16, 1], [x - 11 * z, y, 1]])); fxFill(mixC(c, '#ffffff', 0.55), curve([[x, y - 16, 1], [x + 11 * z, y, 1], [x, y, 1]])); fxDot('#ffffff', x + 3 * LX, y - 6, 3, 3.6); }
}
function fxPipe(k, h, st) {
  const m = fxAt(k, 0, st.moustache ? -46 : -40, 1.04), x = m[0] + 14 * Math.cos(h.yaw * D), y = m[1] + 3, S = [[x - 3, y], [x + 24, y + 10], [x + 42, y + 36], [x + 66, y + 34]], wood = typeof st.pipe === 'string' ? st.pipe : '#8a4a28';
  stroke(S, 15, INK, 0.85); stroke(S, 8.5, '#3a2430', 0.85);
  fxForm(k, [curve([[x + 52, y + 4], [x + 92, y + 4], [x + 90, y + 30], [x + 78, y + 46], [x + 58, y + 46], [x + 50, y + 30]])], wood, { sh: 9 });
  fxForm(k, [ell(x + 72, y + 5, 22, 7.5)], '#efd9a8', { sh: 4 }); fxDot('#4a2a30', x + 72, y + 5, 13, 3.8);
}
function fxLast(k, h, st, hat) {
  if (st.pipe) fxPipe(k, h, st);
  if (st.halo) { const c = typeof st.halo === 'string' ? st.halo : '#ffe08a', y = hat ? -186 : -160, E = ell(-4, y, 68, 19, -0.06); g.save(); g.globalAlpha = 0.28; fxLine(E, 30, c); g.restore(); fxLine(E, 17, INK); fxLine(E, 10, c); stroke([[-46, y - 9], [-6, y - 17], [34, y - 14]], 4, '#fffdf2', 0.05); }
}

// what hangs stays near upright when the head rolls (h.roll, radians, as the head is rotated): p turns about o by w
const fxHang = (k, p, o, w = 1) => { const a = -0.7 * (k.h.roll || 0) * clamp(w), c = Math.cos(a), s = Math.sin(a), x = p[0] - o[0], y = p[1] - o[1]; return [o[0] + x * c - y * s, o[1] + x * s + y * c, ...p.slice(2)]; };
// ---------- long beards
const fxBeardTop = (k, h) => { const q = (l, t, r) => { const p = k.B(clamp(l, -118, 92 - h.yaw), t, r); return [p[0], p[1]]; }; return [q(-86, 12, 1.03), q(-84, -14, 1.10)]; };
const fxBeardRim = (k, h) => { const q = (l, t, r) => { const p = k.B(clamp(l, -118, 92 - h.yaw), t, r); return [p[0], p[1]]; }; return [q(76, -12, 1.06), q(72, 12, 1.0), q(58, -18, 1.0), q(32, -28, 1.02), q(0, -26, 1.04), q(-32, -28, 1.02), q(-62, -18, 1.0)]; };
BEARDS.long = (k, H, h) => { const s = k.s, x = 36 * s, o = (h.open || 0) * 14, S = k.sway;
  const hg = p => fxHang(k, p, [x, 80], (p[1] - 80) / 90);
  form([curve([...fxBeardTop(k, h), [-102, 62], ...[[-96, 110 + o], [x - 70 + S * 0.3, 158 + o], [x - 46 + S * 0.6, 206 + o], [x - 14 + S * 0.8, 214 + o], [x + 6 + S, 252 + o, 1], [x + 24 + S * 0.8, 210 + o], [x + 52 + S * 0.6, 194 + o], [x + 64 + S * 0.3, 148 + o], [100, 108 + o]].map(hg), [106 - 10 * s, 58], ...fxBeardRim(k, h)])], { fill: H.fill, shade: H.shade, shade2: H.shade2, sh: 24, rim: H.rim, rw: 4.4, lw: h.lw });
  for (const [a, b, e] of [[-66, 64, -1], [-36, 110, -1], [14, 126, 1], [52, 92, 1], [-6, 164, 1], [24, 176, 0]]) stroke([[a + x * 0.4 - e * 4, b - 24 + o * 0.5], [a + x * 0.5 + e * 9, b + o * 0.5], [a + x * 0.6 + S * 0.4, b + 30 + o]].map(hg), 4.6, rgba(H.line, 0.55), 0.05); };
BEARDS.braided = (k, H, h) => { const s = k.s, x = 34 * s, o = (h.open || 0) * 12, S = k.sway;
  form([curve([...fxBeardTop(k, h), [-106, 66], [-98, 104 + o], [x - 52, 132 + o], [x - 12, 130 + o], [x, 146 + o, 1], [x + 12, 130 + o], [x + 54, 128 + o], [101, 100 + o], [108 - 12 * s, 58], ...fxBeardRim(k, h)])], { fill: H.fill, shade: H.shade, shade2: H.shade2, sh: 22, rim: H.rim, rw: 4.4, lw: h.lw });
  for (const [a, b, e] of [[-64, 68, -1], [-28, 102, -1], [30, 102, 1], [66, 70, 1]]) stroke([[a - e * 5, b - 22], [a + e * 8, b], [a, b + 20]], 4.4, rgba(H.line, 0.55), 0.05);
  const fk = { put: (P, p = {}) => form(P, { fill: H.fill, shade: H.shade, sh: 8, rim: H.rim, rw: 3, lw: h.lw, ...p }), sway: S, h };
  for (const sd of [-1, 1]) plait(fk, [[x + sd * 34, 116 + o], [x + sd * 46 + S * 0.4, 158 + o], [x + sd * 46 + S * 0.8, 194 + o]].map(p => fxHang(k, p, [x + sd * 34, 116 + o])), 19, '#f2b63c'); };
// 7-body.js calls this in the head frame after the near arm, so a long beard lies over it. Nothing for any other face.
function beardOver(h, st, hr) {
  if ((st.beard !== 'long' && st.beard !== 'braided') || st.kind || st.beast) return;
  const k = hairKit(h, hr), H = HAIRC(st.beardColor || hr.color || '#5a3420'), m = fxAt(k, 0, -49, 1.06), a = h.roll || 0, c = Math.cos(a), s = Math.sin(a);
  g.save(); g.clip(curve([[-400, 46], [400, 46], [400, 500], [-400, 500]].map(([x, y]) => [x * c + y * s, y * c - x * s, 1])));   // below the nose only
  // hair that hangs in front of the beard stays in front: its outlines are collected (the drawing is thrown away) and cut out
  const low = [], n = g.o.length, front = (HAIR[hr.style] || HAIR.short).front; if (front) front({ ...k, put: P => low.push(...P), glints() {}, part() {} }); g.o.length = n;
  for (const P of low) if (P.bb && P.bb[3] > 46) g.clip({ d: HUGE + P.d }, 'evenodd');
  BEARDS[st.beard](k, H, h);
  (typeof st.moustache === 'string' ? fxMoustache : moustache)(k, H, h, typeof st.moustache === 'string' ? st.moustache : 1);
  mouthOn(m, { ...h, open: Math.max(h.open || 0, 0.16) }, { ...st, lips: null, mouth: 0.9 }, h.lw); fxAtMouth(k, h, st, m); if (st.pipe) fxPipe(k, h, st);
  g.restore();
}

// ---------- more hair
const fxScalp = () => curve([HX(0, -1.01), HX(-0.73, -0.73), HX(-0.99, -0.08), HX(-0.8, 0.34), HX(0, 0.5), HX(0.97, -0.02), HX(0.98, -0.3), HX(0.73, -0.73)]);   // a shaved head shows no hair outside the skull
const fxTail = (k, pts) => { k.put([curve(pts)]); };
Object.assign(HAIR, {
  bowl: { back(k) { headBack(k, 0.4); }, front(k) { const q = k.q, P = [curve([HX(-0.98, 0.5), HX(-1.19, 0.1), HX(-1.14, -0.55), HX(-0.72, -1.08), HX(0.02, -1.25), HX(0.74, -1.06), HX(1.13, -0.52), [...q(70, 12, 1.09), 1], q(46, 28, 1.11), q(16, 30, 1.12), q(-14, 30, 1.12), q(-44, 26, 1.11), q(-62, 12, 1.1), q(-72, -20, 1.09), HX(-0.78, 0.5)])]; k.put(P); k.glints(P); k.part([[30, 24, 34], [-4, -8, 34], [-38, -46, 30]]); } },
  topknot: { back(k) { headBack(k, 0.2); }, front(k) { const q = k.q, S = k.sway * 0.5, v = VW * 26, P = [curve([HX(-1.07, 0.18), HX(-1.1, -0.45), HX(-0.72, -0.98), HX(0, -1.14), HX(0.7, -0.96), HX(1.03, -0.45), q(64, 22, 1.04), q(36, 46, 1.05), q(8, 50, 1.06), q(-20, 47, 1.05), q(-46, 38, 1.05), q(-64, 14, 1.04), q(-76, -18, 1.04), HX(-0.84, 0.3)])];
      k.put(P); for (const l of [-46, -16, 16, 44]) stroke([q(l, 48, 1.08), q(l * 0.6 - 16, 68, 1.1), [-26 + v, -108]], 3.4, rgba(k.H.line, 0.55), 0.05);
      k.put([curve([[-40 + v, -120], [-74 + v, -138], [-86 + v + S, -168], [-58 + v + S, -178], [-26 + v, -162], [-12 + v, -134], [-18 + v, -114]])]);
      const c = fabric(k.st.tie || '#e8623f'); form([ell(-30 + v, -116, 25, 11, -0.16)], { fill: c[0], shade: c[1], sh: 5, lw: k.h.lw }); stroke([[-58 + v, -150], [-46 + v, -146], [-34 + v, -130]], 4, rgba(k.H.line, 0.6), 0.1); } },
  sidecut: { back(k) { k.put([k.backMass(0.55, 1.08)], { fill: k.H.shade, shade: k.H.line, shade2: null }); }, front(k) { const q = k.q, S = k.sway;
      const sh = curve([HX(-1.04, 0.05), HX(-1.06, -0.52), HX(-0.66, -1.0), HX(0, -1.12), q(10, 66, 1.05), q(-14, 50, 1.02), q(-48, 40, 1.02), q(-66, 14, 1.02), q(-78, -14, 1.02), HX(-0.88, 0.22)]); g.save(); g.clip(fxScalp()); g.globalAlpha = 0.5; fxFill(k.H.fill, sh); g.restore();
      const r = rnd(3); g.save(); g.clip(fxScalp()); g.clip(sh); for (let i = 0; i < 44; i++) { const x = -108 + r() * 96, y = -104 + r() * 112; stroke([[x, y], [x + 4, y - 5]], 2.6, rgba(k.H.line, 0.55), 0.3); } g.restore();
      const P = [curve([[-62, -104], [-10, -134], [52, -128], [98, -96], [116, -42], [110 + S * 0.3, 14], [120 + S, 66, 1], [88 + S * 0.5, 40], [76, 2], q(46, 22, 1.1), q(12, 34, 1.11), q(-20, 48, 1.11), q(-30, 66, 1.08)])]; k.put(P);
      for (const [a, b, c] of [[[-46, -106], [30, -112], [98, -44]], [[-34, -88], [28, -78], [80, -30]], [[0, -126], [74, -108], [108, -20]]]) stroke([a, b, c], 3.4, rgba(k.H.line, 0.55), 0.05); stroke([[0, -117], [42, -106], [68, -84]], 9, k.H.glint, 0.05); } },
  flame: { tongue(x, y, tx, ty, w, lean = 0) { const dx = tx - x, dy = ty - y, L = Math.hypot(dx, dy) || 1, nx = -dy / L * w, ny = dx / L * w; return curve([[x + nx, y + ny], [x + dx * 0.4 + nx * (1 + lean), y + dy * 0.4 + ny * (1 + lean)], [tx, ty, 1], [x + dx * 0.5 - nx * (0.55 - lean), y + dy * 0.5 - ny * (0.55 - lean)], [x - nx, y - ny]]); },
    cols(k) { const a = k.st.color && k.st.color !== '#4a2c22' ? k.st.color : '#f2622a'; return [a, k.st.tie || '#ffd04a']; },
    back(k) { const [a] = HAIR.flame.cols(k), T = HAIR.flame.tongue, S = k.sway; fxForm(k, [T(-70, -30, -168 + S, -86, 40, 0.5), T(-80, 6, -158 + S, -4, 32, 0.4), T(-30, -80, -112 + S * 0.8, -178, 42, 0.4), T(20, -90, -10 + S * 0.6, -206, 44, -0.4), T(60, -70, 112 + S * 0.4, -150, 32, -0.3)], a, { shade: mixC(mulC(a, 0.82), '#a02060', 0.3), shade2: null }); },
    front(k) { const [a, b] = HAIR.flame.cols(k), T = HAIR.flame.tongue, S = k.sway, q = k.q;
      fxForm(k, [k.cap(46, -0.06), T(-62, -80, -112 + S * 0.7, -152, 34, 0.4), T(-14, -96, -38 + S * 0.8, -196, 40, 0.45), T(36, -94, 52 + S * 0.6, -178, 36, -0.4), T(70, -74, 108 + S * 0.4, -126, 24, -0.3)], a, { shade: mixC(mulC(a, 0.84), '#a02060', 0.25), shade2: null, rim: mixC(a, '#ffe070', 0.7) });
      fxFill(b, curve([q(50, 56, 1.1), [52 + S * 0.4, -130, 1], q(24, 60, 1.1), [0 + S * 0.6, -162, 1], [-16, -108], [-46 + S * 0.6, -146, 1], q(-34, 54, 1.1), [-86 + S * 0.4, -112, 1], q(-62, 40, 1.08), q(-30, 50, 1.09), q(0, 46, 1.09), q(30, 52, 1.09)])); } },
  drill: { curl(k, x, y, z) { const S = k.sway, P = []; for (let i = 0; i < 5; i++) { const u = i / 4, w = (34 - 17 * u) * z, cx = x + S * u * 0.9, cy = y + i * 33 * z; P.push(curve([[cx - w, cy - 14], [cx - w * 0.2, cy - 17], [cx + w * 0.9, cy - 2], [cx + w, cy + 16], [cx + w * 0.2, cy + 26], [cx - w * 0.85, cy + 12]])); } for (let i = 4; i >= 0; i--) k.put([P[i]], { sh: 10 }); const e = [x + S * 0.9, y + 148 * z]; k.put([curve([[e[0] - 11, e[1]], [e[0] + 12, e[1]], [e[0] + 3 + S * 0.2, e[1] + 30 * z, 1]])], { sh: 5 }); },
    place(k, sd) { const b = k.B(sd * 94, 10, 1.1); HAIR.drill.curl(k, clamp(b[0], -106, 106) + (sd < 0 ? -10 : 10), b[1] + 12, 1); },
    back(k) { headBack(k, 0.3); HAIR.drill.place(k, 1); if (VW > 0.5) HAIR.drill.place(k, -1); }, front(k) { const P = [k.cap(44), k.side(-76, -4, 13, 20), ...fringeOf(k, k.st.fringe || 'full')]; k.put(P); k.glints(P); k.part(PARTL); if (VW <= 0.5) HAIR.drill.place(k, -1); const c = fabric(k.st.tie || '#e8623f'); for (const sd of VW > 0.5 ? [-1, 1] : [-1]) { const b = k.B(sd * 94, 10, 1.1); form([ell(clamp(b[0], -106, 106) + sd * 8, b[1] + 6, 19, 11, sd * 0.4)], { fill: c[0], shade: c[1], sh: 5, lw: k.h.lw }); } } },
  heroic: { back(k) { const S = k.sway; k.put([curve([[-20, -112], [-92, -150], [-196 + S, -146, 1], [-138, -96], [-214 + S, -52, 1], [-134, -40], [-184 + S * 1.2, 40, 1], [-104, 8], [-118 + S * 0.8, 88, 1], [-66, 30], [-30, -30]])], { fill: k.H.shade, shade: k.H.line, shade2: null }); },
    front(k) { const S = k.sway * 0.7, q = k.q, P = [curve([HX(-0.9, 0.28), HX(-1.1, -0.1), [-158 + S, -40, 1], [-112, -68], [-190 + S, -112, 1], [-104, -112], [-140 + S, -182, 1], [-52, -142], [-34 + S, -214, 1], [18, -146], [96 + S, -184, 1], [82, -118], [128 + S * 0.5, -96, 1], [98, -66], HX(1.02, -0.3), q(66, 26, 1.08), [...q(46, 52, 1.1), 1], q(30, 40, 1.1), [...q(8, 20, 1.13), 1], q(-4, 46, 1.11), [...q(-34, 34, 1.11), 1], q(-42, 52, 1.09), q(-62, 26, 1.06), q(-70, -6, 1.06), q(-82, -26, 1.04)])];
      k.put(P); k.glints(P); for (const L of [[[28, -116], [-30, -126], [-88, -156]], [[0, -84], [-60, -92], [-136, -108]], [[-30, -54], [-82, -54], [-134, -46]], [[52, -112], [52, -138], [76, -156]]]) stroke(L, 4, rgba(k.H.line, 0.6), 0.05); } },
  twintails: { tail(k, sd) { const b = k.B(sd * 88, 34, 1.08), o = sd < 0 ? -1 : 1, x = clamp(b[0], -104, 104), y = b[1], S = k.sway, L = (k.st.length || 2.5) * 100;
      fxTail(k, [[x - o * 12, y - 22], [x + o * 34, y - 26], [x + o * 72 + S * 0.3, y + 24], [x + o * 68 + S * 0.7, y + L * 0.45], [x + o * 86 + S * 1.1, y + L * 0.78], [x + o * 74 + S * 1.5, y + L, 1], [x + o * 48 + S, y + L * 0.74], [x + o * 30 + S * 0.6, y + L * 0.4], [x + o * 20 + S * 0.2, y + 34], [x - o * 8, y + 16]].map(p => fxHang(k, p, [x, y], (p[1] - y) / 70)));
      stroke([[x + o * 34, y], [x + o * 52 + S * 0.5, y + L * 0.3], [x + o * 56 + S, y + L * 0.62]].map(p => fxHang(k, p, [x, y], (p[1] - y) / 70)), 4.4, rgba(k.H.line, 0.55), 0.05); const c = fabric(k.st.tie || '#e8623f'); form([ell(x + o * 8, y - 6, 14, 20, o * 0.6)], { fill: c[0], shade: c[1], sh: 6, lw: k.h.lw }); },
    back(k) { headBack(k); HAIR.twintails.tail(k, 1); if (VW > 0.5) HAIR.twintails.tail(k, -1); }, front(k) { const P = [k.cap(44), k.side(-76, -4, 11, 30), k.side(74, 4, 9, 40), ...fringeOf(k, k.st.fringe || 'full')]; k.put(P); k.glints(P); k.part(PARTL); if (VW <= 0.5) HAIR.twintails.tail(k, -1); } },
  odango: { bun(k, sd) { const v = k.B(sd * lerp(56, 62, VW), 58, 1.2), x = v[0], y = v[1] - 6, e = ell(x, y, 39, 37); k.put([e], { sh: 12 }); stroke([[x - 24, y - 6], [x - 4, y - 24], [x + 20, y - 12], [x + 16, y + 12], [x - 4, y + 12], [x - 8, y - 2]], 4.4, rgba(k.H.line, 0.55), 0.1); const c = fabric(k.st.tie || '#e8623f'), a = Math.atan2(y, x); form([ell(x - Math.cos(a) * 30, y - Math.sin(a) * 30, 9, 27, a)], { fill: c[0], shade: c[1], sh: 5, lw: k.h.lw }); },
    back(k) { headBack(k, 0.2); if (VW <= 0.5) HAIR.odango.bun(k, 1); }, front(k) { const P = [k.cap(44), k.side(-76, -4, 10, 34), k.side(74, 4, 8, 34), ...fringeOf(k, k.st.fringe || 'full')]; k.put(P); k.glints(P); k.part(PARTL); if (VW > 0.5) HAIR.odango.bun(k, 1); HAIR.odango.bun(k, -1); } },
  mohawk: { back(k) { }, front(k) { const q = k.q, S = k.sway * 0.6;
      const sh = curve([HX(-1.03, 0.02), HX(-1.04, -0.5), HX(-0.64, -0.96), HX(0.02, -1.08), HX(0.66, -0.92), HX(0.98, -0.46), q(56, 34, 1.01), q(14, 50, 1.01), q(-30, 46, 1.01), q(-62, 18, 1.01), q(-78, -16, 1.01), HX(-0.86, 0.18)]); g.save(); g.clip(fxScalp()); g.globalAlpha = 0.34; fxFill(k.H.fill, sh); g.restore();
      const side = [[...q(2, 46, 1.04), 0], [76 + S * 0.3, -150, 1], [38, -116], [32 + S, -196, 1], [-4, -124], [-44 + S, -204, 1], [-52, -118], [-118 + S, -168, 1], [-88, -92], [-160 + S, -84, 1], [-100, -48], [-138 + S, -4, 1], [-90, -6], [-84, -44], [-62, -82], [-20, -100], q(-6, 58, 1.06)];
      const front = [[...q(-13, 46, 1.04), 0], [-44 + S, -130, 1], [-22, -128], [-36 + S, -178, 1], [-10, -152], [0 + S, -212, 1], [12, -152], [36 + S, -178, 1], [22, -128], [44 + S, -130, 1], q(13, 46, 1.04), q(6, 52, 1.05), q(0, 50, 1.05), q(-6, 52, 1.05), q(-8, 50, 1.05), q(-10, 48, 1.05), q(-12, 46, 1.05)];
      const P = [curve(side.map((p, i) => [lerp(p[0], front[i][0], VW), lerp(p[1], front[i][1], VW), p[2] || 0]))]; k.put(P, { sh: 12 }); for (const i of [3, 5, 7]) stroke([[side[i][0] * (1 - VW) * 0.9 + front[i][0] * VW * 0.8, lerp(side[i][1], front[i][1], VW) * 0.92], [lerp(side[i + 1][0] * 0.8, 0, VW), lerp(side[i + 1][1], -110, VW) * 0.95]], 4, k.H.glint, 0.05); } },
  snakes: { col(k) { return k.st.color && k.st.color !== '#4a2c22' ? k.st.color : '#5cb466'; },
    snake(k, pts, c, look) { const P = pts.map((p, i) => [p[0] + k.sway * 0.12 * i, p[1], lerp(16, 10.5, i / (pts.length - 1))]); fxForm(k, [tube(P, 40)], c, { sh: 7 });
      const e = P[P.length - 1], a = P[P.length - 2], d = Math.atan2(e[1] - a[1], e[0] - a[0]) * 0.4 + (e[0] < a[0] ? (Math.atan2(e[1] - a[1], e[0] - a[0]) > 0 ? 1 : -1) * Math.PI * 0.6 : 0), hx = e[0] + Math.cos(d) * 9, hy = e[1] + Math.sin(d) * 9, f = Math.cos(d) < 0 ? -1 : 1;
      if (look) { stroke([[hx + f * 16, hy + 5], [hx + f * 29, hy + 8], [hx + f * 36, hy + 5]], 4.4, '#e8485a', 0.3); }
      fxForm(k, [ell(hx, hy, 19, 15, d * 0.3)], c, { sh: 6 }); if (!look) return; for (const [dx, r] of [[-4, 6.4], [10, 5.8]]) { fxDot(INK, hx + f * dx, hy - 5, r + 1.6); fxDot('#fff6ea', hx + f * dx, hy - 5, r); fxDot(INK, hx + f * (dx + 1.6), hy - 4.4, r * 0.55); fxDot('#ffffff', hx + f * (dx + 2.6), hy - 6, 1.7); } stroke([[hx + f * 2, hy + 7], [hx + f * 10, hy + 10], [hx + f * 17, hy + 5]], 2.6, INK, 0.1); },
    back(k) { const c = HAIR.snakes.col(k), d = mixC(mulC(c, 0.8), '#20506a', 0.2), N = HAIR.snakes.snake; k.put([curve([HX(-0.3, -1.1), HX(-1.1, -0.6), HX(-1.16, 0.2), HX(-0.6, 0.6), HX(0.2, -0.2)])], { fill: mulC(c, 0.66), shade: mulC(c, 0.5), shade2: null });
      N(k, [[-80, 10], [-134, 34], [-132, 80], [-166, 100]], d, 1); N(k, [[-90, -30], [-148, -34], [-156, 10], [-192, 16]], d, 1); N(k, [[-70, -70], [-104, -122], [-150, -108], [-176, -136]], d, 1); N(k, [[60, -70], [110, -96], [112, -144], [148, -156]], d, 1); N(k, [[86, -20], [128, 0], [120, 48], [150, 66]], d, 1); },
    front(k) { const c = HAIR.snakes.col(k), N = HAIR.snakes.snake, P = [k.cap(46, -0.04)]; fxForm(k, P, c, { sh: 16 });
      N(k, [[20, -104], [24, -150], [62, -160], [66, -190]], c, 1); N(k, [[-34, -104], [-60, -146], [-30, -176], [-52, -206]], c, 1); N(k, [[64, -84], [104, -96], [112, -68], [130, -74]], c, 1); N(k, [[-70, -74], [-112, -90], [-112, -52], [-138, -54]], c, 1);
      for (const [l, a] of [[-44, 62], [-12, 70], [22, 62], [-62, 44], [46, 50], [4, 56]]) { const p = k.q(l, a, 1.12); stroke([[p[0] - 9, p[1] - 3], [p[0], p[1] + 5], [p[0] + 9, p[1] - 3]], 3.4, rgba(mulC(c, 0.45), 0.7), 0.1); }
      N(k, [[-72, -12], [-100, 16], [-88, 52], [-106, 80]], c, 1); } },
});

// ---------- whole other heads. All keep eyes that blink and look, brows and a mouth that talks
const fxEyes = (k, h, e, fn, gap = e.gap, lat = e.y) => { for (const sd of [1, -1]) { const L = gap * sd, p = k.B(L, lat, 0.98), z = Math.cos((L + h.yaw) * D); if (p[2] < 0.12) continue; fn(p, sd, z, { side: sd, blink: h.blink || 0, happy: h.happy || 0, wide: h.wide || 0, look: h.look || [0, 0], pupil: 0.5, c1: e.c[0], c2: e.c[1], c3: e.c[2] }); } };
const fxBrows = (k, h, st, c, o = {}) => { const up = (h.brow || 0) * 8, tl = h.browTilt || 0, b = st.brow, lift = o.lift || 0; for (const sd of o.sides || [-1, 1]) { const L = st.eyes.gap * sd, p = k.B(L, st.eyes.y, 0.98); if (p[2] < 0.12) continue; const bl = b.y + up + lift, d = o.w || b.w; stroke([fxAt(k, L - d * sd, bl - 1 + 6 * tl, o.r || 1.04), fxAt(k, L, bl + 3, (o.r || 1.04) + 0.01), fxAt(k, L + d * sd, bl - 3 - 5 * tl, o.r || 1.04)], o.t || b.t, c, 0.3); } };
const fxSkew = k => curve([HX(0, -1), HX(-0.74, -0.74), HX(-1.02, -0.06), HX(-0.92 + 0.05 * k.s, 0.4), HX(-0.54 + 0.26 * k.s, 0.78), [34 * k.s, 100], HX(0.56 + 0.24 * k.s, 0.8), HX(0.92 + 0.03 * k.s, 0.38), HX(0.98 - 0.05 * k.s, -0.05), HX(0.74, -0.74)]);
const fxBlush = (k, c, a) => { for (const l of [-44, 44]) { const p = k.B(l, -22); if (p[2] < 0.1) continue; const gr = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], 26); gr.addColorStop(0, rgba(c, a)); gr.addColorStop(1, rgba(c, 0)); g.fillStyle = gr; g.fillRect(p[0] - 30, p[1] - 30, 60, 60); } };
const HEADS = {
  skull(k, h, st) {
    const c = st.color || '#f4ebd8', T = fxToned(c, { shade: mixC(c, '#8a5a86', 0.34), shade2: mixC(c, '#a87898', 0.18) }), s = k.s, op = h.open || 0, drop = op * 24, e = st.eyes, glow = typeof e.glow === 'string' ? e.glow : st.glow || '#8ff0ff', mx = 40 * s;
    const jaw = curve([[mx - 58, 62 + drop * 0.4], [mx - 52, 98 + drop], [mx - 26, 116 + drop], [mx + 26, 116 + drop], [mx + 52, 98 + drop], [mx + 58, 62 + drop * 0.4], [mx, 78 + drop * 0.5]]);
    fxForm(k, [jaw], c, { ...T, sh: 10 });
    if (op > 0.05) fxFill('#3a1c3c', curve([[mx - 44, 66], [mx, 62], [mx + 44, 66], [mx + 38, 84 + drop], [mx, 90 + drop], [mx - 38, 84 + drop]]));
    fxForm(k, [curve([HX(0, -1.12), HX(-0.76, -0.86), HX(-1.08, -0.2), HX(-0.98, 0.3), [(-0.7 + 0.3 * s) * 100, 46], [mx - 54, 62], [mx - 46, 78], [mx, 80], [mx + 46, 78], [mx + 54, 62], [(0.78 + 0.22 * s) * 100, 46], HX(1.02 - 0.03 * s, 0.14), HX(1.04 - 0.02 * s, -0.3), HX(0.76, -0.86)])], c, { ...T, sh: 24, rw: 4.4 });
    const teeth = (y, hh, dy) => { const sm = (h.smile || 0) * 7; for (let i = -2; i <= 2; i++) { const x = mx + i * 17, yy = y - sm * (i * i) / 4 + dy; fxShape(k, [[x - 7.6, yy, 1], [x + 7.6, yy, 1], [x + 7, yy + hh], [x, yy + hh + 3], [x - 7, yy + hh]], '#fffaf0', 0.45); } };
    teeth(66, 13, 0); teeth(96, -13, drop * 0.92 - 2);
    const n = k.B(0, -19, 1.04); fxFill('#3a2448', curve([[n[0], n[1] - 7], [n[0] + 6, n[1] - 12], [n[0] + 13, n[1] - 3], [n[0], n[1] + 14, 1], [n[0] - 13, n[1] - 3], [n[0] - 6, n[1] - 12]]));
    fxEyes(k, h, e, (p, sd, z, o) => { const w = 31 * z ** 0.7, H = 34 * (1 + 0.1 * o.wide), x = p[0], y = p[1], E = ell(x, y, w, H, sd * -0.08); fxFill('#2a1a3e', E); fxLine(E, k.h.lw * 1.1, INK);
      g.save(); g.clip(E);
      const ix = x + o.look[0] * w * 0.4, iy = y + o.look[1] * H * 0.3 + 3;
      if (o.happy > 0.3) stroke([[ix - w * 0.6, iy + 6], [ix, iy - 10], [ix + w * 0.6, iy + 6]], 9, glow, 0.3);
      else { g.globalAlpha = 0.34; fxDot(glow, ix, iy, w * 0.62, H * 0.56); g.globalAlpha = 1; fxDot(glow, ix, iy, w * 0.37, H * 0.34); fxDot('#ffffff', ix + w * 0.12, iy - H * 0.11, w * 0.13, H * 0.11); }
      if (o.blink > 0.04) { const yy = y - H - 4 + o.blink * H * 1.45; fxFill(c, curve([[x - w - 8, y - H - 12, 1], [x + w + 8, y - H - 12, 1], [x + w + 8, yy - 6], [x, yy + 6], [x - w - 8, yy - 6]])); stroke([[x - w - 4, yy - 6], [x, yy + 6], [x + w + 4, yy - 6]], 6, INK, 0.5); }
      g.restore(); });
    fxBrows(k, h, st, mixC(c, '#3a1c4a', 0.62), { t: 7.5, lift: 6, w: 14 });
    stroke([fxAt(k, -20, 66, 1.08), fxAt(k, -12, 54, 1.08), fxAt(k, -18, 48, 1.08), fxAt(k, -11, 38, 1.08)], 3.6, rgba('#6a4a6a', 0.7), 0.1);
    for (const sd of [-1, 1]) { const p = k.B(sd * 56, -26, 1.02); if (p[2] > 0.1) stroke([[p[0] - 9 * sd, p[1] + 7], [p[0] + 2 * sd, p[1] + 3], [p[0] + 9 * sd, p[1] - 6]], 3.6, rgba('#7a5a7a', 0.6), 0.1); }
  },
  pumpkin(k, h, st) {
    const c = st.color || '#f08a2a', T = fxToned(c, { shade: mixC(mulC(c, 0.8), '#a02a50', 0.3), shade2: mixC(mulC(c, 0.92), '#c04a40', 0.2), rim: mixC(c, '#ffe27a', 0.75) }), s = k.s, lit = st.glow || '#ffe27a', op = h.open || 0, mx = 46 * s, dark = '#8a3418';
    fxForm(k, [curve([[-14, -100], [-20, -136], [-6 + k.sway * 0.2, -158], [14 + k.sway * 0.2, -152], [8, -132], [16, -100]])], st.stem || '#6f8f3a', { sh: 7 });
    fxForm(k, [curve([[10, -110], [40, -134], [74, -126], [60, -112], [72, -98], [40, -100]])], '#5fa04a', { sh: 6 });
    fxForm(k, [curve([[0, -100], [-48, -113], [-96, -86], [-120, -22], [-112, 50], [-72, 96], [-28, 104], [0, 97], [28, 104], [72, 96], [112, 50], [120, -22], [96, -86], [48, -113]])], c, { ...T, sh: 26, rw: 4.6 });
    for (const [a, b] of [[-48, -88], [48, -88], [-4, -22], [-2, 24]]) { const x = a + 14 * s; stroke(Math.abs(a) > 20 ? [[x * 0.8, -103], [x * 1.6, -46], [x * 1.75, 24], [x, 92]] : [[b * 0.5 + 10 * s, -98], [b * 0.8 + 12 * s, -74], [b * 0.7 + 14 * s, -56]], 4.6, rgba(dark, 0.45), 0.05); }
    for (const a of [-1, 1]) stroke([[a * 4 + mx * 0.5, 82], [a * 8 + mx * 0.4, 96]], 4, rgba(dark, 0.45), 0.1);
    const carve = (pts, fill) => { const P = curve(pts); fxLine(P, 12, dark); fxLine(P, 3.4, INK); fxFill(fill, P); return P; };
    fxEyes(k, h, st.eyes, (p, sd, z, o) => { const w = 27 * z ** 0.7, x = p[0], y = p[1] + 2, open = 1 - o.blink, H = 30 * (1 + 0.12 * o.wide) * Math.max(0.08, open);
      if (open < 0.18 || o.happy > 0.3) { const P = [[x - w, y + 8], [x, y + (o.happy > 0.3 ? -10 : 14)], [x + w, y + 8]]; stroke(P, 15, dark, 0.5); stroke(P, 7, lit, 0.4); return; }
      const P = carve([[x - w, y + H * 0.66, 1], [x - w * 0.62, y - H * 0.38], [x, y - H, 1], [x + w * 0.62, y - H * 0.38], [x + w, y + H * 0.66, 1], [x, y + H * 0.86]], lit);
      g.save(); g.clip(P); const ix = x + o.look[0] * w * 0.45, iy = y + o.look[1] * H * 0.3 + H * 0.14; fxDot('#fff6c0', ix, iy, w * 0.66, H * 0.62); fxDot('#4a1c28', ix, iy, w * 0.34, H * 0.4); fxDot('#ffffff', ix + w * 0.14, iy - H * 0.14, w * 0.12, H * 0.12); g.restore(); });
    const n = k.B(0, -17, 1.08); carve([[n[0], n[1] - 10, 1], [n[0] + 11, n[1] + 9, 1], [n[0] - 11, n[1] + 9, 1]], lit);
    const sm = (h.smile || 0) * 14, mw = 56 * Math.cos(h.yaw * D * 0.8), y = 56, o2 = op * 30, M = carve([[mx - mw - 8, y - sm, 1], [mx - mw * 0.5, y + 2 - sm * 0.2], [mx - mw * 0.3, y + 4, 1], [mx - mw * 0.18, y + 13, 1], [mx - mw * 0.02, y + 5, 1], [mx + mw * 0.4, y + 2 - sm * 0.2], [mx + mw + 8, y - sm, 1], [mx + mw * 0.62, y + 17 + o2 * 0.7], [mx + mw * 0.3, y + 22 + o2, 1], [mx + mw * 0.18, y + 13 + o2, 1], [mx + mw * 0.02, y + 24 + o2, 1], [mx - mw * 0.62, y + 17 + o2 * 0.7]], lit);
    g.save(); g.clip(M); fxDot('#fff6c0', mx, y + 20 + o2 * 0.6, mw * 0.7, 10 + o2 * 0.4); g.restore();
    fxBrows(k, h, st, dark, { t: 9, lift: 4, r: 1.08 });
    fxDot('rgba(255,250,210,.55)', 58 + 14 * s, -76, 16, 8, 0.6);
  },
  robot(k, h, st) {
    const c = st.color || '#a8bcd0', scr = st.screen || '#20264a', lit = st.glow || (typeof st.eyes.glow === 'string' ? st.eyes.glow : '#6ff5e0'), dome = st.shape === 'dome', s = k.s, T = { shade: mixC(mulC(c, 0.68), '#3a2a72', 0.3), shade2: mixC(mulC(c, 0.84), '#4a3a82', 0.2), rim: mixC(c, '#fff0c8', 0.7) };
    const ant = [[0, -100], [-2 + k.sway * 0.35, -128], [-6 + k.sway * 0.8, -150]]; stroke(ant, 13, INK, 0.9); stroke(ant, 6.5, mixC(c, '#3a2a62', 0.3), 0.9); fxForm(k, [ell(ant[2][0], ant[2][1] - 6, 15, 15)], st.antenna || '#ff6a5a', { sh: 6 }); fxDot('rgba(255,255,255,.85)', ant[2][0] + 5 * LX, ant[2][1] - 11, 4, 3);
    const ear = sd => { const v = k.B(sd * 98, -4, 1.07), x = clamp(v[0], -112, 112); return ell(x, v[1], 17, 29); };
    for (const sd of [-1, 1]) { const v = k.B(sd * 98, -4, 1); if (v[2] < -0.05 || VW > 0.5) fxForm(k, [ear(sd)], mixC(c, '#3a2a62', 0.18), { ...{}, sh: 7 }); }
    const shell = dome ? [[-100, 62, 1], [-105, -2], [-90, -68], [-52, -104], [0, -116], [52, -104], [90, -68], [105, -2], [100, 62, 1], [60, 88], [0, 94], [-60, 88]] : [[-104, -60], [-90, -96], [-50, -108], [0, -110], [50, -108], [90, -96], [104, -60], [106, 20], [100, 68], [78, 92], [0, 96], [-78, 92], [-100, 68], [-106, 20]];
    const S = curve(shell); form([S], { fill: c, ...T, sh: 22, rw: 4.6, lw: k.h.lw });
    for (const sd of [-1, 1]) { const v = k.B(sd * 98, -4, 1); if (v[2] >= -0.05 && VW <= 0.5 && sd < 0) { fxForm(k, [ear(sd)], mixC(c, '#3a2a62', 0.18), { sh: 7 }); const x = clamp(k.B(sd * 98, -4, 1.07)[0], -112, 112); fxDot(rgba(lit, 0.9), x, k.B(sd * 98, -4, 1.07)[1], 6, 9); } }
    stroke([[-64, -92], [-20, -100], [28, -99]], 6, 'rgba(255,252,236,.65)', 0.05);
    const F = curve(fxQ(k, [[-62, 30], [-30, 37], [0, 38], [30, 37], [62, 30], [66, 2], [62, -34], [34, -45], [0, -47], [-34, -45], [-62, -34], [-66, 2]], 1.06));
    fxLine(F, 16, INK); fxLine(F, 8, mixC(c, '#3a2a62', 0.35)); fxFill(scr, F);
    g.save(); g.clip(F); fxFill('rgba(255,255,255,.08)', curve(fxQ(k, [[10, 44], [44, 40], [-14, -52], [-40, -50]], 1.07)));
    fxEyes(k, h, st.eyes, (p, sd, z, o) => { const w = 16 * z ** 0.6, open = 1 - o.blink, H = 23 * (1 + 0.16 * o.wide) * open, x = p[0] + o.look[0] * 11, y = p[1] + o.look[1] * 8;
      if (open < 0.18 || o.happy > 0.3) { const P = [[x - w - 3, y + 4], [x, y + (o.happy > 0.3 ? -13 : 7)], [x + w + 3, y + 4]]; stroke(P, 9, lit, 0.45); return; }
      g.save(); g.globalAlpha = 0.28; fxDot(lit, x, y, w * 1.5, H * 1.35 + 2); g.restore(); const E = curve([[x - w, y - H * 0.5], [x, y - H], [x + w, y - H * 0.5], [x + w, y + H * 0.5], [x, y + H], [x - w, y + H * 0.5]]); fxFill(lit, E); fxDot('#ffffff', x + w * 0.32, y - H * 0.44, w * 0.28, H * 0.2); }, st.eyes.gap, 0);
    const m = fxAt(k, 0, -28, 1.08), mw = 25 * Math.cos(h.yaw * D), sm = (h.smile || 0) * 9, op = h.open || 0;
    if (op > 0.05) { const M = curve([[m[0] - mw, m[1] - sm * 0.5, 1], [m[0], m[1] - 2], [m[0] + mw, m[1] - sm * 0.5, 1], [m[0] + mw * 0.6, m[1] + 4 + op * 17], [m[0], m[1] + 6 + op * 22], [m[0] - mw * 0.6, m[1] + 4 + op * 17]]); g.globalAlpha = 0.35; fxFill(lit, M); g.globalAlpha = 1; fxLine(M, 6, lit); }
    else stroke([[m[0] - mw, m[1] - sm * 0.5], [m[0] - mw * 0.4, m[1] + sm * 0.3], [m[0] + mw * 0.4, m[1] + sm * 0.3], [m[0] + mw, m[1] - sm * 0.5]], 7.5, lit, 0.45);
    for (const sd of [-1, 1]) { const tl = h.browTilt || 0, up = (h.brow || 0) * 5, L = st.eyes.gap * sd; stroke([fxAt(k, L - 11 * sd, 20 + up + 7 * tl, 1.09), fxAt(k, L, 22 + up, 1.1), fxAt(k, L + 11 * sd, 20 + up - 5 * tl, 1.09)], 6.5, lit, 0.45); }
    g.restore();
    for (const sd of [-1, 1]) { const p = k.B(sd * 40, -55, 1.04); if (p[2] > 0.15) { fxDot(INK, p[0], p[1], 7.6 * p[2], 7.6); fxDot(sd < 0 ? '#ffcf4a' : '#ff6a5a', p[0], p[1], 4.8 * p[2], 4.8); } }
  },
  sack(k, h, st) {
    const c = st.color || '#d3a868', s = k.s, rope = st.rope || '#8a5a34', dk = mixC(mulC(c, 0.45), '#3a1c3c', 0.4);
    const P = curve([HX(-0.1, -1.04), [-70, -100], [-96, -118, 1], [-96, -68], HX(-1.06, -0.1), HX(-0.94, 0.46), [-64 + 20 * s, 86], [-34 + 26 * s, 94], [34 + 26 * s, 94], [64 + 20 * s, 86], HX(0.98, 0.42), HX(1.02 - 0.05 * s, -0.12), [94, -66], [100, -116, 1], [68, -98]]);
    fxForm(k, [P], c, { sh: 24, rw: 4.4 });
    g.save(); g.clip(P); const r = rnd(9); for (let i = 0; i < 46; i++) { const x = -105 + r() * 210, y = -105 + r() * 195; stroke(i & 1 ? [[x - 7, y], [x + 7, y + 1]] : [[x, y - 7], [x + 1, y + 7]], 2.6, rgba(dk, 0.34), 0.3); }
    const q = k.q, pc = [q(-30, 70, 1.05), q(8, 66, 1.05), q(4, 40, 1.05), q(-34, 44, 1.05)].map(p => [p[0], p[1], 1]); fxFill(mixC(c, '#8a5a34', 0.38), curve(pc)); for (let i = 0; i < 4; i++) { const a = pc[i], b = pc[(i + 1) % 4]; for (const u of [0.25, 0.7]) { const x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u), nx = i & 1 ? 8 : 0, ny = i & 1 ? 0 : 8; stroke([[x - nx, y - ny], [x + nx, y + ny]], 3.6, dk, 0.3); } } g.restore();
    fxBlush(k, '#e8603c', 0.5);
    fxEyes(k, h, st.eyes, (p, sd, z, o) => { const ring = ell(p[0], p[1] - 1, 100 * st.eyes.w * z ** 0.85 * 1.26, 100 * st.eyes.h * 1.16); fxFill(mixC(c, '#fff0c8', 0.45), ring); fxEye(st.eyes, [p[0], p[1]], 100 * st.eyes.w * z ** 0.85, 100 * st.eyes.h, o); });
    fxBrows(k, h, st, dk, { t: 6.5, lift: 3 });
    const n = k.B(0, -17, 1.1); fxShape(k, [[n[0] - 12, n[1] - 7, 1], [n[0] + 12, n[1] - 7, 1], [n[0] + 1, n[1] + 12, 1]], '#e8732f', 0.6);
    const m = fxAt(k, 0, -40, 1.02); if ((h.open || 0) > 0.05) mouthOn(m, h, { ...st, lips: null }, h.lw);
    else { const mw = 32 * Math.cos(h.yaw * D * 0.9), sm = (h.smile || 0) * 13, pts = [[m[0] - mw, m[1] - sm * 0.6], [m[0] - mw * 0.4, m[1] + sm * 0.2], [m[0] + mw * 0.4, m[1] + sm * 0.2], [m[0] + mw, m[1] - sm * 0.6]]; stroke(pts, 5.4, INK, 0.5); for (const q2 of sample(pts, 5)) stroke([[q2[0] - 1.5, q2[1] - 8], [q2[0] + 1.5, q2[1] + 8]], 3.6, INK, 0.4); }
    const rp = [[-62 + 22 * s, 84], [-20 + 30 * s, 98], [30 + 30 * s, 98], [66 + 20 * s, 83]]; stroke(rp, 21, INK, 0.85); stroke(rp, 13, rope, 0.85);
    for (const d of [-1, 1]) { const x = 28 * s - 8, t = [[x, 98], [x + d * 16 + k.sway * 0.3, 118], [x + d * 20 + k.sway * 0.5, 136]]; stroke(t, 14, INK, 0.7); stroke(t, 7.5, rope, 0.7); } fxForm(k, [ell(28 * s - 8, 98, 11, 9)], rope, { sh: 4 });
  },
  alien(k, h, st) {
    const c = st.color || '#8fd86a', s = k.s, e = st.eyes, dk = mixC(mulC(c, 0.45), '#104050', 0.3), sk = curve([HX(0, -1.3), HX(-0.84, -1.08), HX(-1.19, -0.45), HX(-1.02, 0.14), [(-0.62 + 0.22 * s) * 100, 58], [(-0.24 + 0.34 * s) * 100, 94], [34 * s, 102], [(0.24 + 0.34 * s) * 100, 94], [(0.66 + 0.22 * s) * 100, 58], HX(1.05 - 0.04 * s, 0.1), HX(1.18 - 0.06 * s, -0.46), HX(0.84, -1.08)]);
    fxForm(k, [sk], c, { sh: 26, rw: 4.6, shade: mixC(mulC(c, 0.72), '#205a6a', 0.3), shade2: mixC(mulC(c, 0.86), '#2a6a70', 0.2), rim: mixC(c, '#ffffd0', 0.7) });
    fxDot('rgba(255,255,240,.5)', 36 + 20 * s, -96, 22, 11, 0.45);
    for (const [x, y, r] of [[-58, -92, 9], [-78, -66, 6], [-38, -108, 5]]) fxDot(rgba(dk, 0.3), x, y, r);
    fxBlush(k, '#e87a8a', 0.4);
    fxEyes(k, h, e, (p, sd, z, o) => { const w = 35 * z ** 0.8, H = 33 * (1 + 0.1 * o.wide), x = p[0], y = p[1] + 3, a = -sd * 0.3, rot = (u, v) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)];
      const E = curve([rot(-w, -2), rot(-w * 0.55, -H * 0.86), rot(w * 0.55, -H * 0.86), rot(w, -2), rot(w * 0.5, H * 0.8), rot(-w * 0.5, H * 0.8)]);
      if (o.blink > 0.85 || o.happy > 0.3) { const P = [rot(-w, 2), rot(0, o.happy > 0.3 ? -12 : 13), rot(w, 2)]; stroke(P, 8, INK, 0.4); return; }
      fxFill(e.white || '#1c1838', E); g.save(); g.clip(E); const ix = x + o.look[0] * w * 0.4, iy = y + o.look[1] * H * 0.3;
      fxDot(e.c[1], ix, iy + H * 0.14, w * 0.62, H * 0.62); fxDot('#14102a', ix, iy + H * 0.06, w * 0.44, H * 0.46); fxDot('#ffffff', ix + w * 0.28, iy - H * 0.32, w * 0.25, H * 0.2, -0.4); fxDot('rgba(255,255,255,.8)', ix - w * 0.3, iy + H * 0.34, w * 0.11, H * 0.09);
      if (o.blink > 0.04) { const yy = -H - 2 + o.blink * H * 1.7; fxFill(c, curve([rot(-w - 8, -H - 14), rot(w + 8, -H - 14), rot(w + 8, yy - 6), rot(0, yy + 5), rot(-w - 8, yy - 6)])); stroke([rot(-w - 4, yy - 6), rot(0, yy + 5), rot(w + 4, yy - 6)], 5, INK, 0.5); }
      g.restore(); fxLine(E, k.h.lw * 1.4, INK); }, 30, e.y - 3);
    fxBrows(k, h, st, dk, { t: 5.5, lift: 9, w: 11 });
    for (const sd of [-1, 1]) { const n = fxAt(k, sd * 4, -25, 1.1); fxDot(dk, n[0], n[1], 2.6, 3.4); }
    mouthOn(fxAt(k, 0, -45, 1.01), h, { ...st, lips: null, mouth: 0.62 }, h.lw);
  },
  mummy(k, h, st) {
    const c = st.color || '#ece2c6', s = k.s, e = st.eyes, G = e.gap, Y = e.y, ln = mixC(mulC(c, 0.62), '#5a2a5a', 0.3), P = fxSkew(k), q = (l, a) => k.q(l, a, 1.1);
    const tail = [[-86, -20], [-132 + k.sway * 0.5, 6], [-146 + k.sway, 56], [-168 + k.sway * 1.3, 72]].map(p => fxHang(k, p, [-86, -20])); stroke(tail, 30, INK, 0.95); stroke(tail, 21, mulC(c, 0.9), 0.95);
    fxForm(k, [P], c, { sh: 22, rw: 4.4, shade: mixC(mulC(c, 0.72), '#6a3a72', 0.25), shade2: mixC(mulC(c, 0.86), '#7a5a82', 0.18) });
    g.save(); g.clip(P);
    [[[-100, 66], [-30, 56], [40, 60], [100, 74]], [[-100, 34], [-30, 40], [40, 40], [100, 44]], [[-100, -24], [-40, -16], [30, -18], [100, -6]], [[-100, -30], [-30, -48], [40, -50], [100, -34]], [[-100, -52], [-20, -66], [50, -60], [100, -54]]].forEach((L, i) => { const pts = L.map(([l, a]) => q(l, a)); stroke(pts.map(p => [p[0], p[1] + 5]), 9, rgba(ln, 0.45), 0.55); stroke(pts, 4.6, ln, 0.4); });
    stroke([q(-60, 78), q(-10, 56), q(50, 46)], 4.4, ln, 0.3); stroke([q(-86, 10), q(-60, -34), q(-30, -74)], 4.4, ln, 0.3);
    const slot = curve(fxQ(k, [[-100, Y + 18], [-G - 14, Y + 21], [-G + 12, Y + 16], [-2, Y + 2], [-G + 14, Y - 17], [-G - 14, Y - 18], [-100, Y - 10]], 1.06)); fxFill('#3a2448', slot); fxLine(slot, 5, ln);
    g.restore();
    fxEyes(k, h, e, (p, sd, z, o) => { if (sd < 0) { const gl = e.glow || '#ffd24a'; const o2 = { ...o, c1: '#7a3a10', c2: '#e0921c', c3: '#ffe27a' }; fxEye(e.glow ? e : { ...e, white: e.white || '#fff6c8' }, [p[0], p[1]], 100 * e.w * z ** 0.85 * 1.04, 100 * e.h * 0.98, o2); if (o.blink > 0.85) stroke([[p[0] - 100 * e.w * z, p[1] + 6], [p[0], p[1] + 13], [p[0] + 100 * e.w * z, p[1] + 6]], 6, '#ffd24a', 0.3); }
      else { const x = p[0], y = p[1] + 2, w = 16 * z ** 0.5, open = 1 - o.blink; if (open < 0.3 || o.happy > 0.3) stroke([[x - w, y + 3], [x, y + (o.happy > 0.3 ? -7 : 8)], [x + w, y + 3]], 6, INK, 0.4); else { const E = ell(x, y, w, 9 * open + 2); fxFill('#3a2448', E); fxDot('#ffd24a', x + o.look[0] * 5, y + o.look[1] * 3, 5.6, 5.6 * open); fxDot('#fffdf0', x + o.look[0] * 5 + 2, y - 2, 1.8, 1.8 * open); fxLine(E, 3.6, ln); } } });
    fxBrows(k, h, st, mixC(c, '#3a1c4a', 0.7), { t: 7, lift: 2 });
    const m = fxAt(k, 0, -40, 1.02), mw = 33 * Math.cos(h.yaw * D); if ((h.open || 0) > 0.05) mouthOn(m, h, { ...st, lips: null }, h.lw); else { fxFill('#3a2448', curve([[m[0] - mw, m[1] - 3 - (h.smile || 0) * 5, 1], [m[0], m[1] - 1], [m[0] + mw, m[1] - 3 - (h.smile || 0) * 5, 1], [m[0], m[1] + 6 + (h.smile || 0) * 7]])); }
    g.save(); g.clip(P); const over = [q(-104, 46), q(-44, 52), q(20, 57), q(100, 56)]; stroke(over, 20, ln, 0.8); stroke(over, 15, mixC(c, '#fff8e0', 0.35), 0.8); g.restore();
  },
  ghost(k, h, st) {
    const c = st.color || '#eaf2ff', s = k.s, S = k.sway, x = 22 * s;
    const P = curve([HX(0, -1.14), HX(-0.78, -0.92), HX(-1.1, -0.24), HX(-1.07, 0.4), [-112 + S * 0.3, 96], [-146 + S, 146], [-108 + S * 0.8, 150], [-90 + S * 0.7, 172, 1], [-54 + S * 0.4, 146], [x - 20 + S * 0.4, 176, 1], [x + 14, 144], [70 + S * 0.3, 164, 1], [92, 138], [132 + S * 0.4, 134], [106, 90], HX(1.05 - 0.04 * s, 0.36), HX(1.07 - 0.03 * s, -0.26), HX(0.78, -0.92)]);
    fxForm(k, [P], c, { sh: 30, rw: 5, shade: mixC(c, '#7a7ad8', 0.34), shade2: mixC(c, '#8a9ae0', 0.18), rim: '#fff6dc' });
    fxDot('rgba(255,255,255,.8)', 50 + 14 * s, -82, 18, 9, 0.6);
    fxBlush(k, st.blushColor || '#f0749a', 0.6 * (st.blush === undefined ? 1 : st.blush));
    fxEyes(k, h, st.eyes, (p, sd, z, o) => fxEye(st.eyes, [p[0], p[1]], 100 * st.eyes.w * z ** 0.85, 100 * st.eyes.h, { ...o, c1: '#1c1a40', c2: '#3a4a9a', c3: '#8fc0ff' }));
    fxBrows(k, h, st, mixC(c, '#2a2a6a', 0.66), { t: 6, lift: 3 });
    mouthOn(fxAt(k, 0, -38, 1.03), h, { ...st, lips: null }, h.lw);
  },
};
// an animal's head on a person, drawn by the animals' own head code (8-beast.js)
function fxBeast(k, h, st) { if (st.beast && (st.beast.trunk || (st.beast.ears || {}).type === 'fan')) return dvElephant(k, h, st);
  const V = st.beast || {}, pal = Object.assign({ coat: C.skin, inner: '#f0b9a6', mark: '#3a2430' }, V.palette), E = Object.assign({}, V.eyes), br = Object.assign({ up: 24, color: pal.mark }, E.brow), z = V.size || 1.07;
  E.brow = Object.assign(br, { up: br.up + ((h.brow || 0) - 0.25) * 7 });
  const HP = Object.assign({}, V, { pal, eyes: Object.assign(E, { c: E.c || st.eyes.c }) }), blink = h.blink || 0;
  // animals are never seen head-on, so facing the camera the muzzle drops and narrows and the eyes move apart, to keep both clear
  if (VW) { const m = Object.assign({ w0: 0.46, w1: 0.34, u0: -0.28, u1: -0.30 }, HP.muzzle); HP.muzzle = Object.assign(m, { w0: m.w0 * (1 - 0.16 * VW), w1: m.w1 * (1 - 0.1 * VW), u0: m.u0 - 0.12 * VW, u1: m.u1 - 0.12 * VW }); Object.assign(E, { lat: (E.lat === undefined ? 8 : E.lat) + 9 * VW, lon: (E.lon === undefined ? 31 : E.lon) + 5 * VW }); br.up -= 3 * VW; }
  const yaw = h.yaw + (V.yaw === undefined ? 10 : V.yaw) * (1 - VW), pitch = h.pitch || 0;
  g.save(); g.scale(z, z);
  beastHead(HP, { yaw, pitch, lw: h.lw / z, blink, squint: (h.happy || 0) * 0.8, jaw: clamp((h.open || 0) * 0.85), tongue: 0, ear: 0, earFar: 0, wide: h.wide || 0, brow: -(h.browTilt || 0), look: h.look || [0.15, 0], sway: (h.sway || 0) * 0.05, happy: 0, t: 0, smile: h.smile, floor: 1e9 });
  if (blink > 0.85 && lum(pal.coat) < 0.34) { const H = headFrame(yaw, pitch), lon = E.lon === undefined ? 31 : E.lon, lat = E.lat === undefined ? 8 : E.lat, w = E.w || 21; for (const sd of [1, -1]) { const d = H.dep(lon * sd, lat); if (d < 0.35) continue; const p = H.q(H.surf(lon * sd, lat, 0.99)), x = w * Math.min(1, d * 1.1) ** 0.8; stroke([[p[0] - x, p[1] + 4], [p[0], p[1] + 12], [p[0] + x, p[1] + 4]], 6, mixC(pal.coat, '#ffe6b4', 0.7), 0.2); } }   // closed eyes still show on a dark coat
  g.restore();
}
// drawHead hands a special head over to this
function fxOther(k, h, st, hat, hatY, part) {
  if (part === 'back') { fxBack(k, h, { ...st, mask: null }); return; }
  if (st.beast || st.kind === 'beast') fxBeast(k, h, st); else (HEADS[st.kind] || HEADS.skull)(k, h, st);
  fxUnderHair(k, st);
  fxTop(k, h, { ...st, mask: st.mask && st.mask.type === 'visorband' ? st.mask : null });
  if (hat && HATS[hat.type]) { g.save(); g.translate(0, hatY); HATS[hat.type](k, hat); g.restore(); }
  fxLast(k, h, st, hat);
}
// ===== 6-sage.js =====
// South Asian dress: a high bun with loose hair behind, a forehead mark, a cloth over one shoulder, a pleated dhoti, prayer beads.
Object.assign(HAIR, {
  sage: { back(k) { HAIR.wavy.back({ ...k, H: { ...k.H, shade: mixC(k.H.fill, k.H.shade, 0.42), line: k.H.shade } }); },
    front(k) { const q = k.q, S = k.sway * 0.35, x = VW * 20 - 20, P = [curve([HX(-1.04, 0.42), HX(-1.13, 0.02), HX(-1.09, -0.5), HX(-0.7, -1.0), HX(0, -1.16), HX(0.7, -0.98), HX(1.03, -0.46), HX(1.03, -0.12), q(72, 12, 1.05), q(62, 38, 1.05), q(38, 55, 1.05), q(8, 60, 1.05), q(-24, 57, 1.05), q(-50, 44, 1.05), q(-66, 18, 1.04), q(-76, -14, 1.04), HX(-0.84, 0.36)])];
      k.put(P); g.save(); clipTo(P); for (const l of [-62, -40, -18, 6, 28, 50]) stroke([q(l, l < -50 ? 26 : 50, 1.08), q(l * 0.72, 68, 1.12), [x + l * 0.35, -112]], 3.6, rgba(k.H.line, 0.5), 0.05); g.restore();
      const b = curve([[x - 34, -112], [x - 50 + S * 0.4, -142], [x - 38 + S, -176], [x + S, -190], [x + 38 + S, -176], [x + 50 + S * 0.4, -142], [x + 34, -112]]); k.put([b], { sh: 14 });
      g.save(); g.clip(b); for (const [a, c, d] of [[[-40, -136], [-6, -166], [40, -160]], [[-30, -120], [4, -146], [46, -138]], [[-26, -170], [2, -183], [28, -178]]]) stroke([a, c, d].map(([u, v]) => [x + u + S * 0.7, v]), 3.8, rgba(k.H.line, 0.55), 0.05); g.restore();
      const c = k.st.tie || '#7a3b22'; for (let i = -4; i <= 4; i++) { const u = i / 4, X0 = x + u * 41, Y0 = -114 + 9 * (1 - u * u); fxDot(INK, X0, Y0, 8.6); fxDot(c, X0, Y0, 6.2); fxDot('rgba(255,235,205,.75)', X0 + 1.8 * LX, Y0 - 2, 1.7); } } },
});
// three lines across the forehead (a tilak), with a round mark between the brows if asked for
function sagePaint(k, st) { const c = st.paint.color || '#c8352b'; for (const v of [35.5, 43, 50.5]) stroke(fxQ(k, [[-17, v], [-6, v + 0.8], [6, v + 0.8], [17, v]], 1.02), 6.4, c, 0.75); }

// d = what outfit() knows about the body
function sageWear(X, wear, d) {
  const { S, T, legs } = X, { q, pt, px, ring, E, inflate, onLeg, onArm, armD, armR, dot_, flow, trousers } = d, o = v => typeof v === 'string' ? { color: v } : v === true ? {} : v;
  const dr = o(wear.drape), bd = o(wear.beads), dh = wear.legs && wear.legs.type === 'dhoti' ? wear.legs : null, dc = dr && fabric(dr.color || '#e8722a'), hc = dh && fabric(dh.color || '#e8722a');
  const bead = (p, r) => { const c = bd.color || '#7a3b22'; dot_(p, r, c, 2.2); g.fillStyle = 'rgba(255,235,205,.7)'; g.fill(ell(p[0] + 1.6 * LX, p[1] - 1.8, 1.5, 1.5)); };
  const lim = 152 - 56 * VW, R = (u, a, pad = 0.02) => { const v = X.ring(u, Math.min(a, lim) * D, pad); return pt(v || T(u, 0, S.waist.w + S.waist.r)); };
  const out = {};
  // beads round a limb, seen from the front half
  out.limb = (i, a) => { if (!bd) return; const G0 = (u, r, n) => { const p = onArm(a, u), dv = nrm(armD(a, u)), side = nrm(cross(dv, VIEWD)), f = nrm(cross(side, dv)), rr = armR(u) + 0.004; for (let j = 0; j <= n; j++) { const t = lerp(-1.12, 1.12, j / n); bead(pt(add(add(add(p, side, rr * Math.sin(t)), f, rr * Math.cos(t)), dv, 0.012 * Math.cos(t))), r); } };
    if (Math.abs(dot(nrm(armD(a, 0.5)), VIEWD)) < 0.8 && bd.arms !== false && !(i && dr)) G0(0.52, 4.6, 8);
    if (Math.abs(dot(nrm(armD(a, 1.5)), VIEWD)) < 0.8 && bd.wrists !== false) { G0(1.74, 4.2, 6); G0(1.82, 4.2, 6); } };
  out.neck = () => { if (!bd || bd.neck === false) return; g.save(); clipTo(inflate(0.030)); for (const [low, w] of [[0.50, 0.105]]) for (let j = -11; j <= 11; j++) { const t = j / 11; if (VW < 0.5 && t < -0.28) continue; const p = pj(X.front(low + (1.0 - low) * Math.pow(Math.abs(t), 1.9), Math.sin(t * 1.45) * w * q * (1 + 0.5 * S.w) , 0.022)); if (p[2] > -0.03) bead(p, 5.4); } g.restore(); };
  // the shoulder cloth: over the far shoulder, across the chest, knotted at the near hip
  const cloth2 = () => {
    const w = S.rib.w, up = [pt(T(1.17, -0.01, -S.shW * 0.34)), pt(T(1.03, 0.055, -S.shW * 0.30)), E(0.86, -S.shW * 0.10, 0.02), E(0.66, w * 0.55, 0.02), R(0.47, 58), R(0.38, 84), R(0.42, 112), R(0.55, 152)],
      lo = [R(0.24, 152), R(0.14, 112), R(0.12, 84), R(0.17, 54), E(0.30, -w * 0.15, 0.02), E(0.52, -w * 1.05, 0.02), pt(T(0.68, 0.02, -S.shW * 1.6)), pt(T(1.25, 0, -S.shW * 1.45))], zone = curve([...up.map((p, i) => i === 0 || i === 7 ? [...p, 1] : p), ...lo.map((p, i) => i === 0 || i === 7 ? [...p, 1] : p)]);
    g.save(); g.clip(zone); cloth(inflate(0.008), dc, { sh: 0.05, rw: 5 }); clipTo(inflate(0.008)); if (dr.pattern) pelt(inflate(0.008), dr.pattern, dr.trim);
    for (const v of [0.24, 0.46, 0.66, 0.84]) stroke([1, 2, 3, 4, 5].map(i => { const a = up[i], b = lo[7 - i - (i > 4 ? 0 : 0)] || lo[0]; return [lerp(a[0], b[0], v), lerp(a[1], b[1], v)]; }), 3.8 * q, rgba(dc[2], 0.7), 0.05);
    stroke([1, 2, 3, 4].map(i => [lerp(up[i][0], lo[7 - i][0], 0.35), lerp(up[i][1], lo[7 - i][1], 0.35)]), 6 * q, rgba(dc[3], 0.55), 0.05); g.restore();
    g.save(); clipTo(inflate(0.010)); stroke(up, LW() * 1.05, INK, 0.7); stroke(lo.slice(0, 7), LW() * 1.05, INK, 0.7); g.restore();
    const k = R(0.25, 74, 0.03), z = px(0.034 * q); for (const [dx, L] of [[-0.028, 0.15], [0.022, 0.11]]) { const e = [k[0] + px(dx - flow * 0.08), k[1] + px(L * q)]; cloth([curve([[k[0] - z * 0.4, k[1], 1], [k[0] + z * 0.4, k[1], 1], [e[0] + z * 0.75, e[1], 1], [e[0] - z * 0.75, e[1] + 6 * q, 1]])], dc, { sh: 0.012 }); }
    cloth([ell(k[0], k[1], z * 0.95, z * 0.85, -0.2)], dc, { sh: 0.014 }); stroke([[k[0] - z * 0.4, k[1] - z * 0.3], [k[0], k[1]], [k[0] + z * 0.45, k[1] - z * 0.1]], 3 * q, rgba(dc[2], 0.8), 0.1); };
  out.shoulder = (i, a) => { if (!dr || i !== 1) return; const c = VW < 0.5 ? fabric(mulC(dc[0], 0.9)) : dc; const CS = clothShoulder(X, S, T, a, i, dc, 0.34, [0.058 * S.armT, 0.054 * S.armT]); if (dr.pattern) pelt(CS, dr.pattern, dr.trim); for (const u of [0.35, 0.75]) stroke([pt(T(1.08, 0.03, -S.shW * lerp(0.6, 0.95, u))), pt(add(at3(a.sh, a.el, 0.06), [0.03 * u, 0, 0])), pt(at3(a.sh, a.el, 0.14 * u + 0.10))], 3.2 * q, rgba(c[2], 0.7), 0.05); };
  // the dhoti: soft hanging folds, a rolled waist and the pleats that fall between the legs
  const pleats = () => { const c0 = T(0.10, S.rH * 0.95, 0), m = at3(onLeg(legs[0], 1.35), onLeg(legs[1], 1.35), 0.5), f = S.rH * 0.95 * (1 - 0.6 * VW), a = pt(X.front(0.06, 0, 0.02)), b = pt([lerp(m[0], c0[0], 0.35) + f * 0.55 - flow * 0.10, Math.max(m[1], 0.10), 0]), w0 = px(0.045 * q), w1 = px(0.074 * q), mid = [lerp(a[0], b[0], 0.5) + px(0.02), lerp(a[1], b[1], 0.5)];
    const PP = [curve([[a[0] - w0, a[1], 1], [a[0] + w0, a[1], 1], [mid[0] + w1 * 0.9, mid[1]], [b[0] + w1, b[1] - w1 * 0.5], [b[0] + w1 * 0.4, b[1] + w1 * 0.35], [b[0] - w1 * 0.4, b[1] + w1 * 0.30], [b[0] - w1, b[1] - w1 * 0.5], [mid[0] - w1 * 0.9, mid[1]]])]; cloth(PP, hc, { sh: 0.022 }); if (PELT[wear.legs.pattern]) pelt(PP, wear.legs.pattern, wear.legs.trim);
    for (const v of [-0.42, 0.02, 0.45]) stroke([[a[0] + w0 * v, a[1] + 4], [mid[0] + w1 * v * 0.95, mid[1]], [b[0] + w1 * v, b[1] - w1 * 0.1]], 3.4 * q, rgba(hc[2], 0.75), 0.05); };
  out.folds = i => { if (!dh) return; const l = legs[i], s = i ? -1 : 1, col = rgba((i && VW < 0.5 ? fabric(mulC(hc[0], 0.88)) : hc)[2], 0.62), A = trousers(i), v = (x, y) => [x * (1 - VW), y, -s * x * VW]; g.save(); clipTo(A);
    // each fold hangs from the outer side and curves down toward the pleats
    for (const [u, y0, y1, w] of [[0.30, 0.075, -0.06, 0.6], [0.62, 0.070, -0.055, 0.8], [0.92, 0.060, -0.045, 0.9], [1.20, 0.055, -0.030, 0.8], [1.46, 0.045, -0.020, 0.6]]) { const p = onLeg(l, u), r = S.rH * 0.95; stroke([pt(add(p, v(-r * 1.05, y0 * q))), pt(add(p, v(-r * 0.35, (y0 * 0.15 + y1 * 0.6) * q))), pt(add(p, v(r * w * 0.6, y1 * 0.7 * q)))], 3.8 * q, col, 0.04); }
    g.restore(); };
  // everything of the dhoti above its rolled waist is hidden: the body starts there
  // under a long shirt only the part below the shirt's hem shows
  const shirt = dh && wear.top && wear.top.length > 0.2 ? wear.top : null;
  out.body = draw => { if (!dh) return draw(); if (shirt) { draw(); g.save(); { const y = pt(at3(onLeg(legs[0], shirt.length), onLeg(legs[1], shirt.length), 0.5))[1] - 40 * q; g.clip({ d: `M-2000 ${F1(y)}H2000V2000H-2000Z` }); } outside(d.hull(0, 0.035 * (1 + (shirt.flare || 0)) * S.h, shirt.length, 0.012)); out.folds(0); if (VW >= 0.5) out.folds(1); pleats(); g.restore(); return; } const HP = [].concat(X.hips()); g.save(); X.torso().forEach(outside); form(HP, { fill: C.skin, lw: LW(), sh: 0 }); g.restore(); g.fillStyle = C.skin; for (const P of HP) g.fill(P); const W = ring(0.10, 0.03), n = W.length - 1, u0 = pt(T(0.10, 0, 0)), u1 = pt(T(0.80, 0, 0)), U = [u1[0] - u0[0], u1[1] - u0[1]], ul = Math.hypot(...U) || 1, m = W[0][0] < W[n][0] ? 1 : -1, sd = [-U[1] / ul * 50 * m, U[0] / ul * 50 * m]; g.save(); g.clip({ d: HUGE + d.poly([...W, [W[n][0] + sd[0], W[n][1] + sd[1]], [W[n][0] + sd[0] + U[0], W[n][1] + sd[1] + U[1]], [W[0][0] - sd[0] + U[0], W[0][1] - sd[1] + U[1]], [W[0][0] - sd[0], W[0][1] - sd[1]]]) }, 'evenodd'); if (VW < 0.5) pleats(); draw(); g.restore(); };
  out.waist = () => { if (!dh || shirt) return; out.folds(0); if (VW >= 0.5) { out.folds(1); pleats(); } const out2 = P => { const n = P.length - 1, m = P[0][0] < P[n][0] ? 1 : -1; return [[P[0][0] - 60 * m, P[0][1]], ...P, [P[n][0] + 60 * m, P[n][1]]]; }, hi = out2(ring(0.150, 0.012)), lo = out2(ring(0.062, 0.012)); g.save(); g.clip({ d: d.poly([...hi, ...lo.slice().reverse()]) }); const W = inflate(0.016); cloth(W, hc, { sh: 0.05, rw: 5 }); clipTo(W);
    stroke(hi.map((p, i) => [lerp(p[0], lo[i][0], 0.55), lerp(p[1], lo[i][1], 0.55)]), 4 * q, rgba(hc[2], 0.6), 0.9); g.restore(); g.save(); clipTo(inflate(0.020)); for (const P of [hi, lo]) stroke(P, LW() * 1.15, INK, 0.95); g.restore(); };
  out.over = () => { if (dr) cloth2(); out.neck(); };
  return out;
}
// ===== 6-india.js =====
// More South Asian dress: matted hair, face jewels, forehead marks, the sari's shoulder cloth, a long scarf (dupatta), bangles, a tea kettle.
Object.assign(HAIR, {
  // matted hair: ropes down the back, more of them swept up into a coiled knot with beads
  jata: { back(k) { HAIR.locs.back(k); },
    front(k) { const q = k.q, S = k.sway * 0.35, x = VW * 14 - 14, st = k.st, lw = { lw: k.h.lw * 0.85 };
      k.put([curve([HX(-1.04, 0.36), HX(-1.13, 0), HX(-1.09, -0.5), HX(-0.7, -1.0), HX(0, -1.16), HX(0.7, -0.98), HX(1.03, -0.46), HX(1.03, -0.10), q(72, 14, 1.05), q(60, 40, 1.05), q(34, 54, 1.05), q(4, 58, 1.05), q(-28, 55, 1.05), q(-52, 42, 1.05), q(-68, 16, 1.04), HX(-0.84, 0.30)])]);
      const ends = [[-70, 14], [-52, 40], [-32, 53], [-10, 58], [14, 58], [36, 53], [56, 41], [70, 16]];
      ends.map(([l, a], i) => [l, a, i]).sort((u, v) => Math.abs(v[0]) - Math.abs(u[0])).forEach(([l, a, i]) => { const p = q(l, a, 1.07), m = q(l * 0.80, Math.max(a + 14, 66), 1.17); rope(k, [p, m, [x + l * 0.30, -118]], 13, 11, i & 1 ? k.H.shade : k.H.fill, lw); });
      const coil = (y, w, h, d) => { const P = ell(x + S * d, y, w, h); k.put([P], { sh: 12, ...lw }); g.save(); g.clip(P); for (let i = -3; i <= 3; i++) stroke([[x + S * d + i * w * 0.34 - 9, y - h], [x + S * d + i * w * 0.34 + 3, y], [x + S * d + i * w * 0.34 + 13, y + h]], 4, rgba(k.H.line, 0.6), 0.1); g.restore(); };
      coil(-132, 60, 25, 0.3); coil(-166, 48, 23, 0.7); coil(-195, 33, 19, 1.1);
      const c = st.tie || '#7a3b22'; for (let i = -5; i <= 5; i++) { const u = i / 5, X0 = x + u * 56, Y0 = -116 + 9 * (1 - u * u); fxDot(INK, X0, Y0, 8.8); fxDot(c, X0, Y0, 6.4); fxDot('rgba(255,235,205,.75)', X0 + 1.8 * LX, Y0 - 2, 1.7); } } },
});
// on the forehead and nose: a bindi, a jewel hung in the parting, a nose ring
function indiaFace(k, h, st) {
  const z = Math.max(0.6, Math.cos(h.yaw * D));
  if (st.bindi) { const [x, y] = fxAt(k, 0, 31, 1.05); fxDot(typeof st.bindi === 'string' ? st.bindi : '#c8242f', x, y, 7.6 * z, 7.8); fxDot('rgba(255,255,255,.55)', x + 2 * LX, y - 2.4, 1.8); }
  if (st.tikka) { const c = typeof st.tikka === 'string' ? st.tikka : '#e0405a', P = [84, 70, 56, 47].map(a => fxAt(k, 0, a, 1.15)), [x, y] = fxAt(k, 0, 42, 1.13); stroke(P, 9, INK, 0.95); stroke(P, 5, '#f2c14e', 0.95); fxShape(k, [[x, y - 17, 1], [x + 14 * z, y - 2], [x, y + 17], [x - 14 * z, y - 2]], '#f2c14e', 0.7); fxDot(c, x, y, 7 * z, 7.4); fxDot('#ffffff', x + 2.4 * LX, y - 3, 2.2); }
  if (st.nosering) { const [x, y] = fxAt(k, 8.5, -18, 1.10); g.lineWidth = 7; g.strokeStyle = INK; const e = ell(x, y + 5, 7.5, 8.5); g.stroke(e); g.lineWidth = 3.6; g.strokeStyle = typeof st.nosering === 'string' ? st.nosering : '#ffcf5a'; g.stroke(e); }
}
// forehead marks: three lines (tilak) with an optional dot, or a tall U with a line in it (naam)
function indiaMark(k, st) {
  const p = st.paint, c = p.color || '#c8352b';
  if (p.type === 'naam') { stroke(fxQ(k, [[-9, 58], [-8.5, 36], [-4, 26], [0, 24], [4, 26], [8.5, 36], [9, 58]], 1.02), 6.6, c, 0.85); stroke(fxQ(k, [[0, 57], [0, 45], [0, 33]], 1.02), 6, p.dot || '#c8242f', 0.7); return; }
  sagePaint(k, st); if (p.dot) { const [x, y] = fxAt(k, 0, 43, 1.02); fxDot(p.dot, x, y, 8.6 * Math.max(0.6, Math.cos(k.h.yaw * D)), 9.4); }
}
function indiaWear(X, wear, d) {
  const { S, T, legs, arms, flow } = X, { q, pt, px, ring, E, inflate, onLeg, onArm, armD, armR, len2, bodyLen } = d, o = v => typeof v === 'string' ? { color: v } : v === true ? {} : v, out = {};
  const sa = o(wear.sari), du = o(wear.dupatta), ba = o(wear.bangles), sc = sa && fabric(sa.color || '#c8324a'), st = sa && fabric(sa.trim || '#f2b63c'), dc = du && fabric(du.color || '#f2b63c'), dt = du && fabric(du.trim || mixC(dc[0], '#fff2dc', 0.6));
  const lim = 152 - 56 * VW, R = (u, a, pad = 0.02) => pt(X.ring(u, Math.min(a, lim) * D, pad) || T(u, 0, S.waist.w + S.waist.r)), w = S.rib.w;
  // cloth over a shoulder that hangs down behind: m = 1 near side, -1 far side
  const tail = (m, c, t, long, z0, z1) => { const b = T(1.04, -0.02, 0), H = S.sh * 0.84 * long, row = (k, z) => pt([b[0] - S.rib.r * (0.35 + 0.8 * Math.sin(Math.min(1, k * 1.6) * Math.PI / 2)) - 0.05 * S.h * k - flow * 0.55 * Math.pow(k, 1.6) + 0.014 * Math.cos(z * 9 + k * 3) * k, Math.max(0.04, b[1] - H * k + 0.10 * Math.abs(flow) * k * k), m * S.shW * lerp(z0, z1, z) * lerp(0.9, 1.12, k)]), K = [0, 0.25, 0.5, 0.75, 1];
    const P = curve([...K.map((k, i) => [...row(k, 1), i % 4 ? 0 : 1]), row(1.012, 0.5), ...K.slice().reverse().map((k, i) => [...row(k, 0), i % 4 ? 0 : 1])]); cloth([P], c, { sh: 0.03 }); g.save(); g.clip(P); for (const z of [0.3, 0.65]) stroke([0.1, 0.4, 0.7, 0.9].map(k => row(k, z)), 3.4 * q, rgba(c[2], 0.65), 0.2); for (const [k, v] of [[0.95, 15], [0.875, 5]]) stroke([row(k, -0.1), row(k + 0.008, 0.5), row(k, 1.1)], v * q, t[0], 1); stroke([row(0.915, -0.1), row(0.922, 0.5), row(0.915, 1.1)], 2.4 * q, rgba(t[2], 0.8), 1); g.restore(); };
  // a zone of cloth lying on the trunk: up and lo are its edges, both left to right along the cloth
  const lay = (up, lo, c, t, folds, pad = 0.008) => { const n = up.length - 1, cor = (P, i) => i === 0 || i === P.length - 1 ? [...P[i], 1] : P[i], zone = curve([...up.map((_, i) => cor(up, i)), ...lo.map((_, i) => cor(lo, i)).reverse()]); g.save(); g.clip(zone); const B = inflate(pad); cloth(B, c, { sh: 0.05, rw: 5 }); clipTo(B);
    for (const v of folds) stroke(up.map((p, i) => [lerp(p[0], lo[i][0], v), lerp(p[1], lo[i][1], v)]), 3.4 * q, rgba(c[2], 0.65), 0.05); for (const e of [up, lo]) stroke(e, 26 * q, t[0], 0.9); for (const [a, b] of [[up, lo], [lo, up]]) stroke(a.map((p, i) => { const l = Math.hypot(b[i][0] - p[0], b[i][1] - p[1]) || 1, v = Math.min(0.4, 17 * q / l); return [lerp(p[0], b[i][0], v), lerp(p[1], b[i][1], v)]; }), 3 * q, rgba(t[2], 0.9), 0.4); g.restore();
    g.save(); clipTo(inflate(pad + 0.002)); stroke(up, LW() * 1.05, INK, 0.8); stroke(lo, LW() * 1.05, INK, 0.8); g.restore(); };
  const sari = () => { const f = S.shW, up = [pt(T(1.20, -0.01, -f * 0.36)), pt(T(1.04, 0.05, -f * 0.30)), E(0.90, -f * 0.02, 0.02), E(0.76, w * 0.60, 0.02), R(0.62, 58), R(0.55, 84), R(0.53, 112), R(0.55, 152)], lo = [pt(T(1.25, 0, -f * 1.45)), pt(T(0.78, 0.02, -f * 1.5)), E(0.50, -w * 1.15, 0.02), E(0.24, -w * 0.45, 0.02), R(0.10, 48), R(0.06, 84), R(0.06, 112), R(0.08, 152)]; lay(up, lo, sc, st, [0.22, 0.40, 0.58, 0.76]); };
  const scarf2 = () => { const f = S.shW, z = [1, 0.96, 0.5, 0, -0.5, -0.96, -1], hi = [1.24, 1.03, 0.84, 0.74, 0.84, 1.03, 1.24], lw = [1.24, 0.92, 0.66, 0.54, 0.66, 0.92, 1.24], up = z.map((m, i) => i % 6 === 0 ? pt(T(hi[i], -0.02, m * f * 0.52)) : i === 1 || i === 5 ? pt(T(hi[i], 0.05, m * f * 0.52)) : E(hi[i], m * f * 0.62, 0.02)), lo = z.map((m, i) => i % 6 === 0 ? pt(T(lw[i], -0.02, m * f * 1.35)) : i === 1 || i === 5 ? E(lw[i], m * f * 0.98, 0.02) : E(lw[i], m * f * 1.05, 0.02)); lay(up, lo, dc, dt, [0.35, 0.65], 0.012); };
  out.back = () => { if (sa) tail(-1, sc, st, 0.62, 0.30, 1.42); if (du) for (const m of [-1, 1]) tail(m, dc, dt, 0.60, 0.42, 1.25); };
  // where the sari goes over the far shoulder it covers the top of the sleeve
  out.shoulder = (i, a) => { if (!sa || i !== 1) return; const c = VW < 0.5 ? fabric(mulC(sc[0], 0.9)) : sc, far = VW < 0.5 ? fabric(mulC(st[0], 0.9)) : st, P = clothShoulder(X, S, T, a, i, sc, 0.40, [0.066 * S.armT, 0.066 * S.armT]), dv = sub(a.el, a.sh), n = nrm(cross(dv, VIEWD)), rim = u => { const e = at3(a.sh, a.el, u); return [pt(add(e, n, 0.1 * S.armT)), pt(add(add(e, VIEWD, 0.06), nrm(dv), 0.016)), pt(add(e, n, -0.1 * S.armT))]; };
    g.save(); clipTo(P); stroke(rim(0.375), 16 * q, far[0], 0.9); stroke(rim(0.315), 2.6 * q, rgba(far[2], 0.9), 0.9); g.restore(); stroke([pt(T(1.07, 0.03, -S.shW * 0.74)), pt(add(at3(a.sh, a.el, 0.05), [0.02, 0, 0])), pt(at3(a.sh, a.el, 0.20))], 3.2 * q, rgba(c[2], 0.7), 0.05); };
  out.wrist = (i, a) => { if (!ba || Math.abs(dot(nrm(armD(a, 1.5)), VIEWD)) > 0.52) return; const C1 = fabric(ba.color || '#f2b63c'), C2 = fabric(ba.trim || '#c8242f'); [1.86, 1.79, 1.72, 1.65].forEach((u, j) => band(onArm(a, u), armD(a, 1.5), 0.0058 * q, armR(u) + 0.007, j & 1 ? C2 : C1, { sh: 0.005, rw: 2 })); };
  // the pleats of a sari, tucked in at the waist
  out.pleats = () => { if (!sa || !wear.legs || wear.legs.type !== 'skirt' || wear.legs.seat) return; const e = Math.min(len2, 1.9) - 0.13, m = at3(onLeg(legs[0], e), onLeg(legs[1], e), 0.5), a = pt(X.front(0.04, 0.01, 0.01)), f = S.rH * 0.95 * (1 - 0.75 * VW), b = pt([m[0] + f - flow * 0.12, m[1], 0]); g.save(); clipTo([d.hull(0, 0.05 * (1 + (wear.legs.wide || 0)) * S.h, Math.min(len2, 1.9) - (wear.legs.hem ? 0.13 : 0))]); for (const v of [-1.5, -0.5, 0.5, 1.5]) stroke([[a[0] + v * 7 * q, a[1] + 8], [lerp(a[0], b[0], 0.5) + v * 15 * q, lerp(a[1], b[1], 0.5)], [b[0] + v * 24 * q, b[1]]], 3.6 * q, rgba(sc[2], 0.75), 0.05); g.restore(); };
  out.over = () => { if (sa) { out.pleats(); sari(); } if (du) scarf2(); };
  if (du) X.ontop = scarf2;
  return out;
}
// ===== 6-joint.js =====
// Shoulders. The arm grows out of the trunk: no outline runs round its top, only a crease comes up from the armpit and fades.
// Two cases: skin on skin or cloth on the same cloth (joined), and an arm that comes out of an armhole of another colour (hole).
// clip to what lies outside a shape, one closed piece at a time (pieces that overlap would open holes in a single even-odd clip)
const outside = P => P.d.split('Z').forEach(s => { if (s) g.clip({ d: HUGE + s + 'Z' }, 'evenodd'); });
const jointHang = a => { const s = pt(a.sh), e = pt(a.el), L = Math.hypot(e[0] - s[0], e[1] - s[1]) || 1; return clamp((e[1] - s[1]) / L * 1.6); };
// the slope from the side of the neck to the round of each shoulder; r = radius there
const shoulderSlope = (S, T, arms, r) => arms.map((a, i) => { const s = i ? -1 : 1, z = clamp(S.h / 1.7, 0.5, 1.15); return sw([R4(T(1.075, -0.012, s * S.shW * 0.18), 0.036 * z), R4(T(1.035, -0.008, s * S.shW * 0.58), lerp(0.036 * z, r, 0.66)), R4(at3(a.sh, T(0.97, 0, s * S.shW), 0.5), r * 0.98)], 12); });
// Draws a sleeve or a bare arm as part of the trunk. all = its shapes, low = the same without the shoulder, r = [radius at shoulder, at mid arm],
// trunk = shapes it joins, paint = { fill, shade(paths), rim }
function joined(a, i, all, low, r, trunk, paint, to = 2) {
  const s0 = pt(a.sh), e0 = pt(a.el), L = Math.hypot(e0[0] - s0[0], e0[1] - s0[1]) || 1, dx = (e0[0] - s0[0]) / L, dy = (e0[1] - s0[1]) / L, R = r[0] * 1.75 * cam.s, hang = jointHang(a), U = Math.min(lerp(0.24, 0.40, hang), to * 0.6), end = [lerp(s0[0], e0[0], U), lerp(s0[1], e0[1], U)];
  const J = poly([[s0[0] - dx * R - dy * R, s0[1] - dy * R + dx * R], [s0[0] - dx * R + dy * R, s0[1] - dy * R - dx * R], [end[0] + dy * R, end[1] - dx * R], [end[0] - dy * R, end[1] + dx * R]]), line = { fill: paint.fill, lw: LW(), sh: 0 };
  g.save(); g.clip({ d: HUGE + J }, 'evenodd'); form(all, line); g.restore();
  g.save(); trunk.forEach(outside); form(all, line); g.restore();
  form(all, { fill: paint.fill, lw: 0, sh: 0 }); if (paint.details) paint.details();
  const inner = (i === 1) !== (LX < 0), rim = () => form(all, { fill: 'rgba(0,0,0,0)', lw: 0, sh: 0, rim: paint.rim, rw: (paint.rw || 3.4) * WEIGHT });   // inner: the side toward the trunk is the shaded one
  const taper = inner || hang < 0.45;   // a raised arm is shaded underneath, where it meets the trunk
  g.save(); if (taper) clipTo(all); else { const o = LX < 0 ? -1 : 1, x0 = s0[0] + o * r[0] * 0.2 * cam.s, x1 = s0[0] + o * R * 1.6; g.clip({ d: HUGE + poly([[x0, s0[1] - R * 1.6], [x1, s0[1] - R * 1.6], [x1, Math.max(end[1], s0[1] + R)], [x0, Math.max(end[1], s0[1] + R)]]) }, 'evenodd'); }
  if (paint.details) { form(all, { fill: paint.fill, lw: 0, sh: 0 }); paint.details(); }   // skin shade multiplies, so it needs the skin inside the same clip
  paint.shade(taper ? low : all); g.restore(); if (inner) rim(); else { g.save(); g.clip({ d: HUGE + J }, 'evenodd'); rim(); g.restore(); }
  const edge = armEdge(a, r);
  if (hang > 0.25) { g.save(); clipTo(trunk); stroke([edge(U + 0.10, 1.0), edge(U, 1.0), edge(0.26, 0.95), edge(0.10, 0.72)], LW() * 1.5, INK, 0); g.restore(); }
}
let JOINT_MID = [0, 0, 0];
// which side of the arm faces the trunk on screen, and a point on that edge (k = share of the radius)
const armEdge = (a, r) => { const s0 = pt(a.sh), e0 = pt(a.el), L = Math.hypot(e0[0] - s0[0], e0[1] - s0[1]) || 1, dx = (e0[0] - s0[0]) / L, dy = (e0[1] - s0[1]) / L, c = pt(JOINT_MID), sd = (c[0] - s0[0]) * -dy + (c[1] - s0[1]) * dx > 0 ? 1 : -1; return (u, k) => { const q = lerp(r[0], r[1], clamp(u / 0.5)) * k * cam.s * sd; return [lerp(s0[0], e0[0], u) - dy * q, lerp(s0[1], e0[1], u) + dx * q]; }; };
// the shaded part of a joined arm starts as a point at the crease and widens down the arm. R(u) = the arm's radius at u
function shadeTop(a, R) { const d = sub(a.el, a.sh), n = nrm(cross(d, VIEWD)), m = pt(JOINT_MID), p = pj(a.sh), q = pj(add(a.sh, n, 0.1)), s = (q[0] - p[0]) * (m[0] - p[0]) + (q[1] - p[1]) * (m[1] - p[1]) > 0 ? 1 : -1;
  return sw([[0.06, 0.04], [0.24, 0.16], [0.42, 0.42], [0.60, 0.80], [0.78, 1], [1, 1]].map(([u, k]) => { const v = u, r = R(v); return R4(add(at3(a.sh, a.el, v), n, s * r * (1 - k)), r * k); }), 22); }
// The armhole seen from the front: whatever fn draws is hidden behind the edge of the garment, and the edge is drawn as a seam.
function armhole(X, S, T, i, a, r, fn) {
  if (VW < 0.5) return fn(); JOINT_MID = T(0.55, 0, 0);
  const s = i ? -1 : 1, w = S.shW, h = jointHang(a), E = armEdge(a, r)(lerp(0.02, 0.40, h), 1.02), IN = pt(T(0.9, 0, 0)), o = p => [lerp(p[0], IN[0], 0.62), p[1]], top = pt(T(1.13, 0, s * w * 0.90));
  const hung = [pt(T(1.02, 0.02, s * w * 0.86)), pt(X.front(0.92, s * w * 0.83, 0.004))]; hung.push([lerp(hung[1][0], E[0], 0.35), lerp(hung[1][1], E[1], 0.6)]);
  const P = [top, ...hung.map((p, j) => { const u = (j + 1) / 4, k = Math.sin(u * Math.PI) * 0.010 * cam.s * Math.sign(IN[0] - top[0]), q = [lerp(top[0], E[0], u) + k, lerp(top[1], E[1], u)]; return [lerp(q[0], p[0], h), lerp(q[1], p[1], h)]; }), E], low = E[1] + 0.05 * cam.s * (1 - h);
  g.save(); g.clip({ d: HUGE + curve([...P.map((p, j) => j === 0 || j === 4 ? [...p, 1] : p), [E[0], low, 1], [o(E)[0], low, 1], [...o(top), 1]]).d }, 'evenodd'); fn(); g.restore();
  const c = pt(a.wr), e = pt(a.el), sx = Math.sign(IN[0] - top[0]); if ((c[0] - E[0]) * sx > -0.10 * S.h * cam.s || (e[0] - E[0]) * sx > 0) { g.save(); clipTo([foreArm(S, a, 0.75, 0.02 * S.h)]); fn(); g.restore(); }   // a forearm or hand in front of the chest
  g.save(); clipTo(X.torso(true)); stroke(P, LW() * 1.3, INK, 0.6); g.restore();
}
// ---------- skin
function bareTorso(X, S, T, arms) { JOINT_MID = T(0.55, 0, 0); return [...X.torso(), ...shoulderSlope(S, T, arms, 0.050 * S.armT)]; }
// collar bones and the lower edge of the chest, in soft lines
function bareChestLines(X, S, T) { const c = rgba(C.skinD, 0.55), w = S.rib.w, q = Math.pow(S.h, 0.8), k = LW() * 0.95; g.save(); clipTo(X.torso());
  for (const s of [1, -1]) { stroke([pt(X.front(1.0, s * 0.022 * q, 0.004)), pt(X.front(0.985, s * S.shW * 0.42, 0.004)), pt(X.front(1.01, s * S.shW * 0.80, 0.004))], k, c, 0.05);
    stroke([pt(X.front(0.70, s * w * 1.55, 0.004)), pt(X.front(0.61, s * w * 1.05, 0.004)), pt(X.front(0.60, s * w * 0.55, 0.004)), pt(X.front(0.635, s * w * 0.12, 0.004))], k * 1.1, c, 0.05); }
  g.restore(); }
function bareArm(a, i, B) {
  const t = B.arm, z = Math.sqrt(t), F = handFrame(a.hel || a.el, a.wr, i, { turn: a.hand.turn + (a.turn || 0), flex: a.hand.flex, dev: a.dev || 0 }), hd = hand3(F, a.hand, B.hand), at = L => sw(L.map(([u, r]) => R4(at3(a.sh, a.el, u), r * t)), 18);
  const fore = sw([R4(a.el, 0.037 * t), R4(at3(a.el, a.wr, 0.26), 0.041 * t), R4(at3(a.el, a.wr, 0.7), 0.030 * z), R4(a.wr, 0.0245 * z)], 16), up = [[0.46, 0.0455], [0.66, 0.0455], [0.88, 0.038], [1, 0.037]];
  joined(a, i, [at([[0, 0.050], [0.24, 0.0535], ...up]), fore, ...hd.all], [shadeTop(a, u => (u < 0.24 ? 0.0535 : u < 0.66 ? 0.0455 : 0.038) * t), fore, ...hd.all], [0.0535 * t, 0.0455 * t], B.bare, { fill: C.skin, details: () => hd.details(), shade: P => tint(P, 0.020), rim: C.rim });
  return F;
}
// ---------- sleeves: r = the sleeve's radii, to = its length, c = its cloth, trunk = the garment it is sewn to
function joinedSleeve(a, i, P, r, to, c, trunk) {
  const low = [shadeTop(a, u => lerp(r[0], r[1], clamp(u * 2)) * (to > 1 ? 1 - Math.max(0, u - 0.5) * 2 * (1 - r[2] / r[1]) : 1.05)), ...(to > 1 ? P.slice(1) : [])];
  joined(a, i, P, low, r, trunk, { fill: c[0], shade: Q => form(Q, { fill: 'rgba(0,0,0,0)', shade: c[1], shade2: c[2], sh: 0.04 * cam.s, lw: 0 }), rim: c[3], rw: 4.6 }, to);
}
// cloth thrown over the far shoulder (a sari, a sage's wrap): it lies on the arm down to `to` and runs into the cloth on the chest without a line
function clothShoulder(X, S, T, a, i, c, to, r0) {
  const r = [r0[0], r0[1], r0[1], r0[1]], z = clamp(S.h / 1.7, 0.5, 1.15), on = sw([R4(T(1.062, -0.008, -S.shW * 0.40), 0.036 * z), R4(T(1.035, -0.008, -S.shW * 0.62), lerp(0.036 * z, r[0], 0.7)), R4(at3(a.sh, T(0.97, 0, -S.shW), 0.5), r[0])], 12), P = [...sleeveP(a, r, to), on];
  if (VW < 0.5) cloth(P, fabric(mulC(c[0], 0.9)), { sh: 0.03 }); else { JOINT_MID = T(0.55, 0, 0); joinedSleeve(a, i, P, r, to, c, [...X.torso(true), ...shoulderSlope(S, T, X.arms, r[0])]); }
  return P;
}
// the arm from u of the upper arm to the finger tips, with m to spare
const foreArm = (S, a, u, m) => { const t = 0.045 * S.armT + m; return sw([R4(at3(a.sh, a.el, u), t), R4(a.el, t), R4(a.wr, t), R4(add(a.wr, nrm(sub(a.wr, a.el)), 0.09 * S.h), 0.06 * S.h)], 14); };
// Things that lie on top of the shoulders (a fur collar, the short cape of a hood) are painted again after the arms, so the arms come out from under them.
// near: only where they cross the top of an arm ('wide': over shoulder armour). A hand or forearm that is held up in front stays in front.
function overShoulders(S, arms, near, fn) {
  g.save(); const m = 0.012 * S.h;
  if (near) { const r = near === 'wide' ? 0.17 * S.h : 0.054 * S.armT + 2 * m; clipTo(arms.map(a => sw([R4(a.sh, r), R4(at3(a.sh, a.el, 0.6), r)], 8))); }
  for (const a of arms) if (a.wr[1] > a.sh[1] - 0.10 * S.h) outside(foreArm(S, a, 0.62, m));
  for (const a of arms) if (a.hel && !a.laid) outside(sw([R4(a.wr, 0.045 * S.h), R4(add(a.wr, [0.01, 0.19 * S.h, 0]), 0.045 * S.h)], 10));   // pressed palms
  fn(); g.restore();
}
// ===== 6-divine.js =====
// Gods, goddesses and epic heroes: tall crown, peacock feather, elephant head, extra faces, aura, third eye, crescent,
// garland, snake, stole, waist cloth, anklets and animal-skin cloth. Runs only when one of its fields is present.
// Head parts use the drawing space of 6-head.js (head radius 100 round 0,0, the face looks toward +x); clothes use metres.
const DV_GOLD = '#f2b632';
TALLHATS.mukut = 1; HATPRESS.mukut = 1; TUCKED.mukut = 1; HATLIGHT.mukut = 1; FX_NOEARS.push('curls'); FX_BEHIND.push('curls');
const dvColor = (v, d) => typeof v === 'string' ? v : d, dvObj = v => typeof v === 'string' ? { color: v } : v === true ? {} : v;

// ---------- a peacock feather: grows from (x, y), leans a degrees from upright, l long
function dvFeather(k, x, y, a, l = 150) {
  const S = k.sway * 0.35, t = a * D, u = [Math.sin(t), -Math.cos(t)], n = [Math.cos(t), Math.sin(t)], P = (v, w) => { const b = 16 * Math.sin(v * Math.PI * 0.6); return [x + u[0] * l * v + n[0] * (w + b) + S * v * v, y + u[1] * l * v + n[1] * (w + b)]; }, W = l / 150;
  const eye_ = (c, w, lo, hi) => curve([[...P(lo, 0), 1], P(lerp(lo, hi, 0.30), -w * 0.80), P(lerp(lo, hi, 0.68), -w), P(hi, -w * 0.16), P(hi, w * 0.16), P(lerp(lo, hi, 0.68), w), P(lerp(lo, hi, 0.30), w * 0.80)]);
  stroke([P(-0.02, 0), P(0.25, 0), P(0.6, 0)], 10 * W, INK, 0.8); stroke([P(-0.02, 0), P(0.25, 0), P(0.6, 0)], 5 * W, '#d8c06a', 0.8);
  // the vane: a round leaf with soft notched barbs along both sides, then the eye
  const side = m => { const row = [], prof = [[0.24, 7], [0.36, 19], [0.50, 30], [0.65, 38], [0.80, 41], [0.94, 35], [1.05, 21]]; for (let i = 0; i < prof.length; i++) { const [v, w] = prof[i]; row.push([...P(v + 0.045, m * (w + 4) * W), 1], P(v + 0.055, m * (w - 2) * W)); } return row; };
  fxForm(k, [curve([[...P(0.16, 0), 1], ...side(-1), P(1.15, 0), ...side(1).reverse()])], '#2f8f5b', { sh: 7, rw: 3 });
  for (const m of [-1, 1]) for (const v of [0.36, 0.50, 0.64]) stroke([P(v, 0), P(v + 0.06, m * 14 * W), P(v + 0.13, m * 27 * W)], 3, 'rgba(16,64,52,.5)', 0.1);
  fxFill('#d9a83a', eye_(0, 29 * W, 0.46, 1.03)); fxFill('#2bb3c0', eye_(0, 21 * W, 0.55, 0.98)); const c = P(0.80, 0), r = 13 * W, h = (a0, b0) => [c[0] + n[0] * a0 * r + u[0] * b0 * r, c[1] + n[1] * a0 * r + u[1] * b0 * r];
  fxFill('#22307c', curve([[...h(0, -1.25), 0], h(-0.95, -0.35), h(-0.75, 0.75), [...h(0, 0.42), 1], h(0.75, 0.75), h(0.95, -0.35)])); fxDot('rgba(255,255,255,.8)', c[0] + 5 * W * LX, c[1] - 5 * W, 2.6 * W);
}

// ---------- the tall crown
HATS.mukut = (k, w) => {
  const col = w.color || DV_GOLD, c = fabric(col), gem = w.gem || '#d8304a', gem2 = w.trim || '#2f9e8f', t = clamp(w.tall === undefined ? 1 : w.tall, 0.6, 1.6), yaw = k.h.yaw, line = rgba(c[2], 0.7), lw = k.h.lw;
  // where something on the front of the band sits: lon round the head, e = height above the band's lower edge
  const at = (lon, e, r = 97) => { const a = (lon + yaw) * D; return { x: r * Math.sin(a), y: -51 - 25 * Math.max(0, Math.cos(a)) - e, z: Math.cos(a) }; };
  const Y = v => -96 - v * (60 + 106 * t);   // 0 the top of the band, 1 the tip
  if (w.rays) { const rc = w.rays === true ? mixC(col, '#fff0b0', 0.25) : w.rays, R0 = 84, cy = Y(0.36), sy = lerp(0.92, 1.22, (t - 0.6)), P = []; for (let i = 0; i <= 24; i++) { const a = lerp(194, -14, i / 24) * D, r = i & 1 ? R0 * 1.02 : (i % 4 ? 126 : 152); P.push([Math.cos(a) * r, cy - Math.sin(a) * r * sy, 1]); } hatPart(k, [...P, [40, -84, 1], [-40, -84, 1]], rc, { sh: 6, rw: 3 }); }
  // side fans, behind the crown and over the ears
  for (const sd of [1, -1]) { const z = sd > 0 ? lerp(0.8, 1, VW) : 1, x = sd * 98, y = -66, lf = (deg, l, wd) => { const b = (90 - sd * deg) * D, u = [Math.cos(b), -Math.sin(b)], n = [-u[1], u[0]], q = (v, m) => [x + (u[0] * l * v + n[0] * wd * m) * z, y + u[1] * l * v + n[1] * wd * m]; return curve([[...q(-0.05, -0.55), 0], q(0.45, -1.05), q(0.82, -0.72), [...q(1.06, 0), 1], q(0.82, 0.72), q(0.45, 1.05), q(-0.05, 0.55)]); };
    for (const [d, l, wd] of [[86, 46, 12], [18, 58, 13], [52, 64, 15]]) hatForm(k, [lf(d, l, wd)], col, { sh: 5, rw: 3 });
    for (const [d, l] of [[86, 34], [18, 46], [52, 50]]) { const b = (90 - sd * d) * D; stroke([[x + Math.cos(b) * l * 0.3 * z, y - Math.sin(b) * l * 0.3], [x + Math.cos(b) * l * z, y - Math.sin(b) * l]], 4, line, 0.1); } }
  // the tower: one tall bud that swells over the band and draws in to a point, with two raised rings and a ball on top
  const wAt = v => { const W = [[-0.06, 84], [0.10, 91], [0.24, 87], [0.42, 69], [0.58, 47], [0.72, 31], [0.86, 19], [0.95, 9]]; let i = 0; while (i < W.length - 2 && v > W[i + 1][0]) i++; return lerp(W[i][1], W[i + 1][1], clamp((v - W[i][0]) / (W[i + 1][0] - W[i][0]))); }, V_ = [-0.06, 0.10, 0.24, 0.42, 0.58, 0.72, 0.86, 0.95];
  if (w.feather) dvFeather(k, 56, -120, 34, 132 + 26 * t);
  hatPart(k, [...V_.map((v, i) => [-wAt(v), Y(v), i ? 0 : 1]), ...V_.slice().reverse().map((v, i) => [wAt(v), Y(v), i === 7 ? 1 : 0])], col, { sh: 18 });
  for (const lon of [-62, -31, 0, 31, 62]) { const a = Math.sin((lon + yaw * 0.7) * D), z = Math.cos((lon + yaw * 0.7) * D); if (z < 0.15) continue; for (const [a0, b0] of [[0.02, 0.33], [0.42, 0.62]]) stroke([0, 0.5, 1].map(u => { const v = lerp(a0, b0, u); return [a * wAt(v) * 0.97, Y(v) - 6 * z]; }), 4.4, line, 0.15); }
  for (const [v, h] of [[0.36, 11 * Math.sqrt(t)], [0.66, 8.5 * Math.sqrt(t)]]) { const W = wAt(v) - 0.5, y = Y(v); hatPart(k, [[-W, y + h * 0.5], [-W - 3, y - h * 0.2], [-W * 0.9, y - h * 0.75], [0, y - h - 5], [W * 0.9, y - h * 0.75], [W + 3, y - h * 0.2], [W, y + h * 0.5], [W * 0.6, y + h * 0.15], [0, y - 2], [-W * 0.6, y + h * 0.15]], mixC(col, '#fff0b8', 0.25), { sh: 4, rw: 2.6 }); }
  hatPart(k, [[-13, Y(0.90)], [-19, Y(0.945) - 2], [-9, Y(1)], [0, Y(1) - 6], [9, Y(1)], [19, Y(0.945) - 2], [13, Y(0.90)], [0, Y(0.90) + 3]], col, { sh: 5 }); hatForm(k, [ell(0, Y(1) - 11, 9.5, 11)], w.gem || '#d8304a', { sh: 4 }); hatSpot(3, Y(1) - 15, 2.6, 2.6, '#fffdf6');
  // three pointed leaves stand on the band, the middle one with the great jewel
  const leaf = (lon, h, wd, big) => { const a = at(lon, 20, 94), z = clamp(a.z * 1.15, 0, 1); if (a.z < 0.22) return; const x = a.x * 0.96, y = a.y, W = wd * z ** 0.7; hatPart(k, [[x - W * 0.72, y + 8, 1], [x - W * 1.04, y - h * 0.26], [x - W * 0.66, y - h * 0.62], [x, y - h, 1], [x + W * 0.66, y - h * 0.62], [x + W * 1.04, y - h * 0.26], [x + W * 0.72, y + 8, 1]], mixC(col, '#fff0b8', 0.22), { sh: 7 });
    stroke([[x - W * 0.62, y - h * 0.20], [x - W * 0.42, y - h * 0.56], [x, y - h * 0.80], [x + W * 0.42, y - h * 0.56], [x + W * 0.62, y - h * 0.20]], 4.2, line, 0.25); if (big) hatGem(k, x, y - h * 0.36, 14.5, gem); else hatGem(k, x, y - h * 0.32, 7.5 * z ** 0.5, gem2); };
  const H = lerp(62, 100, clamp((t - 0.6) / 1)); leaf(62, H * 0.66, 23); leaf(-62, H * 0.66, 23); leaf(0, H * 1.12, 35, 1);
  // the band: arched over the brow, with a row of stones
  const lo = [[-101, -46, 1], [-84, -57], [-46, -72], [0, -78], [46, -72], [84, -57], [101, -46, 1]], hi = lo.map(([x, y, q]) => [x * 1.005, y - 31, q]); hatPart(k, [...lo, ...hi.reverse()], col, { sh: 7 });
  for (const e of [6.5, 24.5]) stroke(lo.map(([x, y]) => [x * 0.985, y - e]), 3.6, line, 0.7);
  for (const lon of [-50, -25, 0, 25, 50]) { const a = at(lon, 16.5, 100), i = Math.abs(lon); if (a.z < 0.2) continue; const x = a.x * 0.98, r = i === 0 ? 10 : i === 25 ? 5 : 7.5; if (i === 25) { fxDot(INK, x, a.y, (r + 2.2) * a.z ** 0.4, r + 2.2); fxDot('#fff6e0', x, a.y, r * a.z ** 0.4, r); } else hatGem(k, x, a.y, r * a.z ** 0.25, i ? gem2 : gem); }
  for (const sd of [-1, 1]) { hatForm(k, [ell(sd * 101, -61, 17, 21)], mixC(col, '#fff0b8', 0.18), { sh: 6 }); hatGem(k, sd * 101, -61, 7.5, gem2); }   // round clasps close the band
};

// ---------- hair ornaments. The knot of each style: [x, y of its middle, its half width, y of its foot]
const dvKnot = k => ({ jata: [VW * 14 - 14 + k.sway * 0.25, -160, 46, -116], sage: [VW * 20 - 20 + k.sway * 0.3, -152, 48, -114], topknot: [VW * 26 - 50, -146, 34, -120], bun: [VW * 50 - 46, -118, 46, -104], odango: null })[k.st.style] || [lerp(-14, 0, VW), -108, 0, -108];
function dvHairBack(k, hr) {   // flowers round a low knot lie behind the head
  if (!hr.flowers || hr.style !== 'chignon') return; const x = lerp(-108, -84, VW), P = []; for (let i = 0; i < 11; i++) { const a = i / 11 * 2 * Math.PI + 0.2; P.push([x + Math.cos(a) * 47, 26 + Math.sin(a) * 47, 13]); } dvBlooms(k, P, dvColor(hr.flowers, '#c22f3a'));
}
// little round flowers in a row, for the hair
function dvBlooms(k, P, c) { const f = fabric(c), pet = ([x, y, r], s = 1) => { let d = ''; for (let j = 0; j < 6; j++) d += ell(x + Math.cos(j * 1.047) * r * 0.56, y + Math.sin(j * 1.047) * r * 0.56, r * 0.52 * s, r * 0.52 * s).d; return d; };
  for (const p of P) { fxFill(INK, { d: pet(p, 1.42) + ell(p[0], p[1], p[2] * 0.8, p[2] * 0.8).d }); fxFill(f[0], { d: pet(p) }); fxFill(rgba(f[1], 0.8), ell(p[0], p[1], p[2] * 0.46, p[2] * 0.46)); fxDot('#ffd66a', p[0], p[1], p[2] * 0.27); } }
function dvHair(k, hr, hat) {
  const crown = hat && hat.type === 'mukut', [x, y, w, foot] = dvKnot(k);
  if (hr.stream) { const S = k.sway * 0.6, c = dvColor(hr.stream, '#8fd3ea'), top = y - (w ? 44 : 6), P = [[x + 4, top + 12, 4], [x - 2, top - 12, 7], [x - 26, top - 25, 9], [x - 58 + S * 0.3, top - 4, 10], [x - 76 + S * 0.5, top + 44, 9.5], [x - 92 + S * 0.8, top + 92, 9], [x - 90 + S, top + 132, 6], [x - 98 + S, top + 158, 1]], P2 = P.map(([u, v, r], i) => [u + [0, 1, 5, 11, 14, 17, 9, 15][i], v + [2, 7, 13, 13, 8, 2, -6, -16][i], r * 0.55]); fxForm(k, [tube(P, 70), tube(P2, 70)], c, { sh: 4, rim: '#ffffff', rw: 3, shade: mixC(c, '#3a78b8', 0.42), shade2: null, lw: k.h.lw * 0.85 });
    for (const [d, w1] of [[-2, 3.4], [6, 2.8]]) stroke(P.slice(1, 7).map((p, i) => [p[0] + d * (i > 1 ? 1 : 0.3), p[1] + (i < 2 ? d : 0)]), w1, 'rgba(255,255,255,.8)', 0.05); const e = P[7]; for (const [dx, dy, r] of [[-14, 2, 5.4], [11, 6, 6], [-3, 22, 6.6]]) fxForm(k, [curve([[e[0] + dx, e[1] + dy - r * 1.9, 1], [e[0] + dx + r, e[1] + dy + r * 0.2], [e[0] + dx, e[1] + dy + r], [e[0] + dx - r, e[1] + dy + r * 0.2]])], c, { sh: 2, lw: k.h.lw * 0.7, rw: 2, shade2: null }); }
  if (hr.moon) { const c = dvColor(hr.moon, '#fbf3d2'), a = crown ? [lerp(48, 40, VW), -214, 27] : [x + (w ? w * 0.62 : 40), y - (w ? 14 : 12), 31], R = a[2], n = -62 * D, q = (r, d, o = 0) => [a[0] + R * (Math.cos(n) * (o + r * Math.cos(d * D)) - Math.sin(n) * r * Math.sin(d * D)), a[1] + R * (Math.sin(n) * (o + r * Math.cos(d * D)) + Math.cos(n) * r * Math.sin(d * D))], P = []; for (let i = 0; i <= 10; i++) P.push([...q(1, lerp(50.3, 309.7, i / 10)), i % 10 ? 0 : 1]); for (let i = 1; i < 8; i++) P.push(q(0.8, lerp(285.9, 74.1, i / 8), 0.42));
    g.save(); g.globalAlpha = 0.35; g.lineJoin = 'round'; g.lineWidth = 17; g.strokeStyle = '#fff2b8'; g.stroke(curve(P)); g.restore(); fxForm(k, [curve(P)], c, { sh: 4, rim: '#ffffff', rw: 2.6, shade: mixC(c, '#b9a0d8', 0.45), shade2: null }); }
  if (hr.flowers && hr.style !== 'chignon') { const P = [], n = w ? 7 : 9; if (w) for (let i = 0; i < n; i++) { const u = lerp(-1, 1, i / (n - 1)); P.push([x + u * (w + 3), foot + 8 * (1 - u * u) - 2, 12.5]); } else for (let i = 0; i < n; i++) { const p = k.q(lerp(-84, 84, i / (n - 1)), lerp(40, 66, Math.sin(i / (n - 1) * Math.PI)), 1.14); P.push([p[0], p[1], 12.5]); } dvBlooms(k, P, dvColor(hr.flowers, '#c22f3a')); }
  if (hr.feather && !crown) { const p = w ? [x + w * 0.4, foot + 2] : k.q(lerp(18, 30, VW), 62, 1.10); dvFeather(k, p[0], p[1], 24, 150); for (const [dx, c] of [[-13, '#fff6e0'], [13, '#fff6e0'], [0, '#d8304a']]) { fxDot(INK, p[0] + dx, p[1] + 3 + Math.abs(dx) * 0.15, 9.6); fxDot(c, p[0] + dx, p[1] + 3 + Math.abs(dx) * 0.15, 7); } }
}
// a round curly head is pressed down by the tall crown: soft curls to the chin show below it
const dvPress = (hr, hat) => hat.type === 'mukut' && hr.style === 'curly' ? Object.assign({}, hr, { style: 'curls', length: 1.05, crop: 1, fringe: 'none' }) : hr;
// soft curls to the shoulder
HAIR.curls = {
  back(k) { const S = k.sway, L = (k.st.length || 1.45) * 100, P = [[0, -30, 100]], n = 6; for (let i = 0; i <= n; i++) { const u = i / n, y = lerp(-46, L - 24, u), b = 1 + 0.10 * Math.sin(u * Math.PI); P.push([-98 * b + 8 * u + S * 0.9 * u, y, 27 + 3 * Math.sin(i * 2.3)], [(96 - 7 * k.s) * b - 10 * u + S * 0.8 * u, y - 4, 25 + 3 * Math.sin(i * 2.9)]); if (u > 0.55) for (const x of [-56, -14, 30, 64]) P.push([x + S * 0.85 * u, y + 8 * Math.sin(x), 27]); } puff(P, { fill: k.H.shade, shade: k.H.line, sh: 14, rim: k.H.rim, rw: 3.6, lw: k.h.lw });
    for (let i = 0; i < 7; i++) { const u = 0.2 + i * 0.12, y = lerp(-40, L - 20, u), sd = i & 1 ? 1 : -1, x = sd * 100 + S * u; stroke([[x - 12, y - 8], [x - 1, y + 10], [x + 12, y + 2], [x + 6, y - 8]], 4, rgba(k.H.line, 0.7), 0.1); } },
  front(k) { const S = k.sway, q = k.q, rows = [], tuck = k.st.fringe === 'none';
    for (const sd of [-1, 1]) { const a = k.B(sd * (sd < 0 ? 78 : 80), 30, 1.08); if (sd > 0 && a[2] < -0.45) continue; for (let i = 0; i < 6; i++) { const u = i / 5; rows.push([clamp(a[0], -101, 99) + sd * (9 * Math.sin(u * 3.0) + (i & 1 ? 8 : -4)) + (sd > 0 ? 15 * (1 - VW) : 0) + S * 0.8 * u, lerp(-46, k.st.crop ? 62 : 112, u), [23, 20, 24, 20, 23, 18][i] * (sd > 0 ? lerp(0.82, 1, VW) : 1)]); } }
    const top = [[-90, -58, 27], [-64, -90, 30], [-26, -108, 30], [18, -110, 30], [56, -96, 28], [86, -66, 25], [-40, -96, 30], [4, -100, 32], [44, -92, 30]], fr = (tuck ? [[-62, 40], [-40, 48], [-16, 52], [10, 52], [34, 49], [58, 42]] : [[-64, 26], [-44, 36], [-20, 41], [4, 37], [26, 43], [48, 38], [66, 28]]).map(([l, a], i) => { const p = q(l, a, 1.05); return [p[0], p[1] - 4, tuck ? 15 : 19 + (i & 1) * 2]; });
    puff([...rows, ...top, ...fr], { fill: k.H.fill, shade: k.H.shade, shade2: k.H.shade2, sh: 13, rim: k.H.rim, rw: 4.4, lw: k.h.lw });
    const swirl = (x, y, r, c = lum(k.H.fill) < 0.3 ? rgba(mixC(k.H.fill, '#d8a8a0', 0.45), 0.6) : rgba(k.H.line, 0.6)) => stroke([[x - r, y + r * 0.7], [x - r * 0.8, y - r * 0.5], [x + r * 0.2, y - r], [x + r, y - r * 0.2]], 4.4, c, 0.05);
    for (const p of [...fr, ...rows]) swirl(p[0], p[1], p[2] * 0.5); for (const [x, y, r] of [[-62, -84, 15], [-18, -96, 15], [28, -94, 15], [66, -76, 13]]) { swirl(x, y, r); stroke([[x - r * 0.9, y - r * 0.9], [x, y - r * 1.35], [x + r * 0.8, y - r]], 6, k.H.glint, 0.05); } },
};

// ---------- on the face: a calm eye that stands upright on the forehead
function dvThirdEye(k) { const [x, y] = fxAt(k, 0, 37, 1.03), z = Math.max(0.6, Math.cos(k.h.yaw * D)), W = 12 * z, H = 20, P = curve([[x, y - H, 1], [x + W * 0.8, y - 8], [x + W, y], [x + W * 0.8, y + 8], [x, y + H, 1], [x - W * 0.8, y + 8], [x - W, y], [x - W * 0.8, y - 8]]);
  fxLine(P, 7.6, INK); fxFill('#fff4e2', P); g.save(); g.clip(P); fxFill('#7a4520', ell(x, y + 0.5, 8.4 * z, 10)); fxFill(INK, ell(x, y + 0.5, 4.4 * z, 6)); fxFill('#fffdf8', ell(x + 2.6 * z * LX, y - 4, 2.6, 3)); fxFill('rgba(120,50,80,.20)', ell(x, y - H, W * 1.2, H * 0.62)); g.restore(); }

// ---------- behind everything: the aura, then the extra faces
// a vanara face (Hanuman): a human face with a pale, softly raised mouth area and a small broad nose. face.vanara: true or a colour
function dvMuzzle(k, st) {
  const c = typeof st.vanara === 'string' ? st.vanara : mixC(C.skin, '#fff0d4', 0.62), P = curve(fxQ(k, [[0, -9], [13, -11], [27, -22], [36, -40], [33, -60], [18, -76], [0, -80], [-18, -76], [-33, -60], [-36, -40], [-27, -22], [-13, -11]], 1.03));
  form([P], { fill: c, shade: mixC(c, C.skinS, 0.5), sh: 9, rim: 'rgba(255,250,236,.7)', rw: 3, lw: 0 });
  for (const s of [-1, 1]) stroke(fxQ(k, [[s * 13, -12], [s * 26, -22], [s * 34.5, -38], [s * 33, -54]], 1.03), 3.4, rgba(mixC(C.skinD, '#40101e', 0.3), 0.6), 0.1);
}
function dvAura(h, st, hat) { const o = dvObj(st.aura), c = o.color || '#f7c94a', y = hat && hat.type === 'mukut' ? -52 : -22, R = 178, edge = mixC(c, '#c06a1c', 0.45), rays = o.rays;
  if (rays) { const rc = dvColor(rays, mixC(c, '#fff0b8', 0.12)), P = [], n = 32; for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI - Math.PI / 2, r = i & 1 ? R + 4 : (i % 4 ? R + 34 : R + 62); P.push([Math.cos(a) * r, y + Math.sin(a) * r, 1]); } const Q = curve(P); fxLine(Q, 8, edge); fxFill(rc, Q); }
  const d = ell(0, y, R, R); fxLine(d, 9, edge); fxFill(c, d); fxFill(mixC(c, '#fff4cc', 0.5), ell(0, y, R - 17, R - 17)); fxFill(mixC(c, '#fff8e0', 0.72), ell(0, y, R - 46, R - 46)); }
function dvHeads(h, st, hr, hat) {
  const V0 = VW, L0 = LX; for (const sd of [1, -1]) { const x = sd * lerp(112, 122, VW), m = sd, yaw = sd > 0 ? 60 : clamp(60 - h.yaw * 0.5, 40, 60);
    const h2 = { ...h, yaw, sway: (h.sway || 0) * m, roll: (h.roll || 0) * m, blink: Math.max(h.blink || 0, 0.30), open: 0, wide: 0, look: [0.2, 0.1], smile: clamp((st.smile || 0) * 0.6 + 0.2, -1, 1), brow: 0.2, browTilt: st.brow && st.brow.tilt || 0 }, s2 = { ...st, heads: 0, aura: null, blush: 0.6 };
    g.save(); g.translate(x, 6); g.scale(m * 0.84, 0.84); LX = L0 * m; VW = 0; try { drawHead(h2, s2, hr, hat, 'back'); drawHead(h2, s2, hr, hat, 'front'); } finally { VW = V0; LX = L0; } g.restore(); }
}

// ---------- the elephant's head on a person
function dvElephant(k, h, st) {
  const V = st.beast, pal = Object.assign({ coat: C.skin, inner: '#efb0a0', mark: null }, V.palette), z = V.size || 1.04, yaw = h.yaw + (V.yaw === undefined ? 9 : V.yaw) * (1 - VW), pitch = (h.pitch || 0), H = headFrame(yaw, pitch, 4), X = p => H.xy(p), lw = h.lw / z, coat = coatOf(pal.coat), line = inkOf(pal.coat), open = clamp(h.open || 0), S = k.sway;
  const tr = Object.assign({ side: 'far', len: 1 }, V.trunk === true ? {} : V.trunk), sg = tr.side === 'near' || tr.side === 'right' ? -1 : 1, tl = clamp(tr.len || 1, 0.5, 1.6), ts = V.tusks === false ? null : Object.assign({ color: '#fff3dc' }, dvObj(V.tusks)), er = Object.assign({ len: 1 }, V.ears), eC = er.color || pal.coat;
  Object.assign(k, hairKit({ ...h, yaw }, k.st));   // marks and crown follow the turned head
  g.save(); g.scale(z, z);
  // fan ears. t = how far they stand out from the skull; neither is ever seen edge-on
  const ear = side => { const E = 1.18 * er.len, flap = Math.sin((h.roll || 0) * 4) * 4 + S * 0.10 * side, t = ((side < 0 ? Math.max(lerp(34, 66, VW), 38 - yaw) : Math.max(66, yaw + 34)) + flap) * D, P = (x, y) => X([0.02 - Math.cos(t) * x * E, 0.50 - y * E * 0.98 + 0.06 * x, side * (0.80 + Math.sin(t) * x * E)]);
    const out = [[-0.04, 0.02], [0.14, -0.22], [0.46, -0.30], [0.80, -0.14], [0.99, 0.20], [0.95, 0.56], [0.76, 0.86], [0.50, 1.10], [0.30, 1.04], [0.12, 0.84], [-0.02, 0.62]], inn = [[0.08, 0.10], [0.24, -0.08], [0.50, -0.14], [0.74, 0.02], [0.86, 0.26], [0.81, 0.53], [0.64, 0.76], [0.47, 0.92], [0.32, 0.84], [0.14, 0.62]], O = curve(out.map(p => P(...p))), c = coatOf(side > 0 && yaw > 12 ? mulC(eC, 0.92) : eC);
    form([O], { ...c, sh: 11, rw: 3.8, lw }); g.save(); g.clip(O); fxFill(er.inner || pal.inner, curve(inn.map(p => P(...p)))); for (const [a, b, e, f] of [[0.20, 0.16, 0.62, 0.10], [0.20, 0.30, 0.68, 0.36], [0.22, 0.44, 0.56, 0.62]]) stroke([P(a, b), P((a + e) / 2, (b + f) / 2 + 0.03), P(e, f)], 4, rgba(mixC(mulC(er.inner || pal.inner, 0.7), '#7a2a5a', 0.3), 0.6), 0.1); g.restore(); form([O], { fill: 'rgba(0,0,0,0)', lw: 0, sh: 0, rim: c.rim, rw: 3.8 }); };
  const front = yaw > 12; ear(1); if (!front) ear(-1);
  // skull with its two domes and full cheeks
  const skull = [[0, 0, 0, 1], [0.04, 0.34, -0.27, 0.70], [0.04, 0.34, 0.27, 0.70], [0.20, -0.36, -0.34, 0.58], [0.20, -0.36, 0.34, 0.58]].map(b => H.tb([b, [b[0] + 0.001, b[1], b[2], b[3]]], 2));
  // the lower lip shows under the cheeks and drops when talking
  const jy = -0.80 - 0.24 * open, jaw = H.tb([[0.36, -0.60, 0, 0.42], [0.62, jy, 0, 0.27]], 10); form([jaw], { ...coatOf(mixC(pal.coat, pal.inner, 0.30)), sh: 7, rw: 3, lw });
  form(skull, { ...coat, sh: 20, rw: 4.4, lw });
  for (const l of [-50, 50]) { const p = H.q(H.surf(l, -22)); if (p[2] < 0.1) continue; const gr = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], 27); gr.addColorStop(0, rgba('#ee6a66', 0.42 * (st.blush === undefined ? 1 : st.blush))); gr.addColorStop(1, rgba('#ee6a66', 0)); g.fillStyle = gr; g.fillRect(p[0] - 30, p[1] - 30, 60, 60); }
  // the mouth runs out from under the trunk on both sides
  const sm = h.smile === undefined ? 0.4 : h.smile, mp = (s, u) => { const c = H.surf(s * 40, 0, 1.0); return X([c[0] * 1.02 + 0.02, u, c[2] * 0.98]); };
  { const L = X([0.62, -0.62 + 0.13 * sm, -0.70]), R = X([0.62, -0.62 + 0.13 * sm, 0.70]), M = X([0.86, -0.86, 0]), dn = 34 * open; if (open > 0.05) { const Q = curve([[...L, 1], [lerp(L[0], M[0], 0.5), lerp(L[1], M[1], 0.75)], M, [lerp(R[0], M[0], 0.5), lerp(R[1], M[1], 0.75)], [...R, 1], [lerp(R[0], M[0], 0.45), M[1] + dn * 0.75], [M[0], M[1] + dn], [lerp(L[0], M[0], 0.45), M[1] + dn * 0.75]]); fxLine(Q, lw * 1.5, INK); fxFill('#7a2540', Q); g.save(); g.clip(Q); fxFill('#ee7a78', ell(M[0], M[1] + dn + 4, 46, 15)); g.restore(); }
    else stroke([[L[0], L[1]], [lerp(L[0], M[0], 0.4), lerp(L[1], M[1], 0.72)], M, [lerp(R[0], M[0], 0.4), lerp(R[1], M[1], 0.72)], [R[0], R[1]]], 5, INK, 0.12); for (const [p, s] of [[L, -1], [R, 1]]) stroke([[p[0] - 5 * s, p[1] - 8], [p[0] + 3 * s, p[1]], [p[0] - 1 * s, p[1] + 7]], 4, line, 0.1); }
  // tusks
  const tusk = side => { if (!ts || H.q([0.9, -0.6, 0.55 * side])[2] < -0.05) return; const cut = ts.broken === (side < 0 ? 'near' : 'far'), q = tr.tusk || 1, P = [[0.70, -0.34, 0.42, 0.105], [0.94, -0.50, 0.53, 0.100], [1.14, -0.64, 0.66, 0.078], [1.28, -0.66, 0.80, 0.026]].map(([f, u, s, r]) => [f, u, s * side, r]), c = coatOf(ts.color, { shade: '#c9a5a0' });
    if (cut) { const Q = [P[0], at3(P[0], P[1], 0.6), at3(P[1], P[2], 0.12)], e = H.q(Q[2]), r = Q[2][3] * 100, b = X(Q[0]), a = Math.atan2(e[1] - b[1], e[0] - b[0]); form([H.tb(Q, 12)], { ...c, sh: 6, rw: 3, lw }); hatForm(k, [ell(e[0] + Math.cos(a) * r * 0.55, e[1] + Math.sin(a) * r * 0.55, r * 0.45, r * 0.92, a)], mixC(ts.color, '#e0b98a', 0.45), { sh: 0, lw: lw * 0.8 }); }
    else form([H.tb(P, 20)], { ...c, sh: 7, rw: 3, lw }); };
  tusk(1); tusk(-1);
  // the trunk: grows out of the brow without a line, hangs down the chest and curls to one side
  const root = X([0.96, -0.30, 0]), pts = [[0.40, 0.06, 0, 0.44], [0.78, -0.14, 0, 0.43], [0.98, -0.48, 0, 0.385], [1.08, -0.92, 0, 0.325], [1.07, -1.36, -0.05 * sg, 0.275], [1.02, -1.74, 0.10 * sg, 0.235], [1.04, -1.98, 0.42 * sg, 0.205], [1.12, -1.90, 0.76 * sg, 0.175], [1.18, -1.62, 0.88 * sg, 0.15], [1.18, -1.42, 0.74 * sg, 0.135]].map(([f, u, s, r], i) => { const v = X([f, u < -0.48 ? -0.48 + (u + 0.48) * tl : u, (s * lerp(1, 0.80, VW) - sg * 0.13 * VW * smooth((-u - 0.5) / 0.8)) * (0.6 + 0.4 * tl)]), w = clamp((v[1] - root[1]) / 170), p = fxHang(k, v, root, w); return [p[0] + S * 0.55 * w * w, p[1], r * 100]; });
  const T = sample(pts, 60), N = T.length - 1, nrmAt = i => { const a = T[Math.max(0, i - 1)], b = T[Math.min(N, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; }, side2 = (i, m) => { const n = nrmAt(i); return [T[i][0] + n[0] * T[i][2] * m, T[i][1] + n[1] * T[i][2] * m]; };
  const trunk = limb(pts, 60), i0 = 19, cutY = T[i0][1], J = `M-600 -600H600V${F1(cutY)}H-600Z`, low = limb(T.filter((_, i) => i >= 9 && !(i % 2)).map((p, j, A) => { const i = 9 + j * 2 + 1, kk = smooth((i - 9) / 18), n = nrmAt(Math.min(N, i)), m = n[0] * LX < 0 ? 1 : -1, r = p[2]; return [p[0] + n[0] * m * r * (1 - kk), p[1] + n[1] * m * r * (1 - kk), Math.max(0.5, r * kk)]; }), 50), flat_ = { fill: coat.fill, sh: 0, lw };
  if (DV_H) { const [cx, cy, an, sc] = DV_H(), ca = Math.cos(an) * sc * z, sa = Math.sin(an) * sc * z; const F = sample(pts.map(([x, y, r]) => [cx + x * ca - y * sa, cy + x * sa + y * ca, (r + 7) * sc * z]), 13).slice(2), ro = ([x, y, r]) => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => [x + r * Math.cos(i * Math.PI / 6), y + r * Math.sin(i * Math.PI / 6)]); DV_TRUNK = F.slice(1).map((p, i) => hullOf([...ro(F[i]), ...ro(p)])); }
  g.save(); g.clip({ d: HUGE + J }, 'evenodd'); form([trunk], flat_); g.restore(); g.save(); skull.forEach(outside); form([trunk], flat_); g.restore(); form([trunk], { ...flat_, lw: 0 });
  g.save(); clipTo([low]); form([low], { fill: 'rgba(0,0,0,0)', shade: coat.shade, shade2: coat.shade2, sh: 15, lw: 0 }); g.restore(); g.save(); g.clip({ d: HUGE + J }, 'evenodd'); form([trunk], { fill: 'rgba(0,0,0,0)', lw: 0, sh: 0, rim: coat.rim, rw: 4 }); g.restore();
  for (const m of [-1, 1]) stroke([side2(i0 + 3, m), side2(i0, m), side2(i0 - 4, m * 0.99), side2(i0 - 9, m * 0.95)], lw * 1.7, INK, 0);
  g.save(); clipTo([trunk]); for (let i = 16; i < N - 3; i += 4) { const b = side2(i, 0.98), a = side2(i, -0.98), q = nrmAt(i), d = [q[1], -q[0]], r = T[i][2] * 0.26, w = i < 20 ? 0.45 : 0.72, mid = [T[i][0] + d[0] * r, T[i][1] + d[1] * r]; for (const [e, z1] of [[b, 1], [a, 1]]) stroke([e, [lerp(e[0], mid[0], 0.5) + d[0] * r * 0.45, lerp(e[1], mid[1], 0.5) + d[1] * r * 0.45], [lerp(e[0], mid[0], w), lerp(e[1], mid[1], w)]], 3.6, line, 0.05); } g.restore();
  { const e = T[N], n = nrmAt(N), d = [n[1], -n[0]], r = e[2]; for (const y of [-0.34, 0.34]) fxFill('rgba(74,22,52,.8)', ell(e[0] + d[0] * r * 0.55 + n[0] * r * y, e[1] + d[1] * r * 0.55 + n[1] * r * y, r * 0.26, r * 0.19, Math.atan2(n[1], n[0]))); }
  // kind eyes with a crease above and below, and soft brows
  const e = st.eyes, eyeAt = V.eyes || {}, lon = eyeAt.lon || 40, lat = eyeAt.lat || 4, EW = eyeAt.w || 18, EH = eyeAt.h || 21, ec = eyeAt.c || e.c, up = (h.brow || 0) * 6;
  for (const sd of [1, -1]) { const lo = lon * sd, d = H.dep(lo, lat); if (d < 0.16) continue; const p = H.q(H.surf(lo, lat, 0.99)), kk = clamp(d * 1.14); g.save(); clipTo(skull); eye([p[0], p[1]], EW * kk ** 0.8, EH, { side: sd, dir: 1, plain: 1, blink: h.blink || 0, happy: h.happy || 0, wide: h.wide || 0, look: h.look || [0, 0], iris: 1.12, pupil: 0.52, c1: ec[0], c2: ec[1], c3: ec[2] }); g.restore();
    stroke([H.on(lo - sd * 15, lat - 15, 1.02), H.on(lo, lat - 19, 1.02), H.on(lo + sd * 14, lat - 15, 1.02)], 3.6, line, 0.05); const tl2 = (h.browTilt || 0) * 5 + clamp(Math.abs(h.pitch || 0) / 30, 0, 1) * 9; stroke([H.on(lo - sd * 14, lat + 20 + up + tl2, 1.03), H.on(lo, lat + 25 + up, 1.03), H.on(lo + sd * 15, lat + 19 + up - tl2, 1.03)], 7.5, pal.mark || mixC(mulC(pal.coat, 0.5), '#40142e', 0.45), 0.2); }
  if (st.paint && (st.paint.type === 'tilak' || st.paint.type === 'naam')) indiaMark({ ...k, q: (l, a, r_) => k.q(l, a - 11, r_), B: (l, a, r_) => k.B(l, a - 11, r_) }, st);
  if (front) ear(-1);
  g.restore();
}

// ---------- animal-skin cloth, drawn on any painted garment: 'tiger' stripes or 'leopard' rosettes
const PELT = { tiger: '#3a2420', leopard: '#4a2c20' };
function pelt(paths, kind, col) {
  const c = col || PELT[kind], q = Math.pow(cam.s / S0, 1), o = pt(JOINT_MID0()), r = rnd(9); g.save(); clipTo(paths);
  if (kind === 'tiger') for (let i = -13; i < 26; i++) for (let j = -4; j <= 4; j++) { const x = o[0] + (j + (i & 1) * 0.5) * 92 * q + (r() - 0.5) * 22, y = o[1] + i * 25 * q + (r() - 0.5) * 7, L = (50 + r() * 34) * q * (i + j & 1 ? 1 : -1), h = (7 + r() * 8) * q; stroke([[x, y], [x + L * 0.5, y + h], [x + L, y + h * 0.3]], (10 + r() * 5) * q, c, 0.02); if (r() > 0.55) stroke([[x + L * 0.45, y + h], [x + L * 0.75, y + h * 2.1], [x + L * 1.05, y + h * 2]], 7 * q, c, 0.02); }
  else for (let i = -15; i < 30; i++) for (let j = -7; j <= 7; j++) { const x = o[0] + (j + (i & 1) * 0.5) * 46 * q + (r() - 0.5) * 10, y = o[1] + i * 29 * q + (r() - 0.5) * 9, R = (10 + r() * 3) * q, a0 = r() * 6; fxFill(rgba('#a8602c', 0.75), ell(x, y, R * 0.8, R * 0.7)); for (let n = 0; n < 4; n++) if (n !== 2 || r() > 0.4) { const a = a0 + n * 1.57; fxFill(c, ell(x + Math.cos(a) * R, y + Math.sin(a) * R * 0.9, 6 * q, 4 * q, a + 1.57)); } }
  g.restore();
}
let DV_T = null, DV_H = null, DV_TRUNK = null; const JOINT_MID0 = () => DV_T ? DV_T(0.9, 0, 0) : [0, 1, 0];

// ---------- clothes and ornaments on the body. G = the hooks of outfit(), d = what it knows about the body
const DV_WEAR = ['garland', 'snake', 'waistcloth', 'stole', 'anklets'];
function divineWear(X, wear, G, d) {
  const { S, T, legs, flow, up } = X, { q, px, E, onLeg, onArm, inflate, ring } = d, on = n => wear[n] && dvObj(wear[n]), base = Object.assign({}, G);
  const ga = on('garland'), sn = on('snake'), wc = on('waistcloth'), so = on('stole'), an = on('anklets'), lay = 0.012 + (wear.top || wear.drape || wear.sari ? 0.012 : 0), fat = 1 + 0.5 * S.w;
  // a point that hangs in front of the body, e metres under the hips; when the body bows it hangs from the neck instead
  const bow = smooth((0.88 - up[1]) / 0.35) * (1 - smooth((0.62 - (legs[0].hip[1] - Math.min(legs[0].knee[1], legs[1].knee[1])) / S.thigh) / 0.2)), sit = smooth((0.62 - (legs[0].hip[1] - Math.min(legs[0].knee[1], legs[1].knee[1])) / S.thigh) / 0.25), hipY = T(0, 0, 0)[1], neck = T(1.0, 0.06, 0);
  const chest = (m, z, pad) => { const TL = len(sub(T(1, 0, 0), T(0, 0, 0))), u = 1 - m / TL; let p; if (u > 0.04) p = X.front(Math.min(u, 1.0), z, pad); else { const b = X.front(0.04, z, pad), e = -u * TL + 0.04 * TL, y = b[1] - e, xs = legs.map(l => { const f = y > l.knee[1] ? (l.hip[1] - y) / ((l.hip[1] - l.knee[1]) || 1) : 1 + (l.knee[1] - y) / ((l.knee[1] - l.ank[1]) || 1); return onLeg(l, clamp(f, 0, 1.9))[0] + S.rH * lerp(0.98, 0.62, clamp(f / 1.6)); }), x = lerp(b[0], Math.max(b[0] - 0.02, ...xs), smooth(e / (0.35 * S.h))) + pad * 0.5; p = [x - flow * 0.55 * e, y + 0.06 * Math.abs(flow) * e, z * (1 - 0.05 * e)]; if (sit) { const e2 = 0.15 * S.h * Math.tanh(e / (0.15 * S.h)); p = at3(p, [b[0] + e2 * 0.9 + 0.02, Math.max(b[1] - e2 * 0.42, 0.05), z * (1 - 0.8 * e2)], sit); } }
    return bow ? at3(p, [neck[0] + pad + 0.02 - flow * 0.3 * m, Math.max(0.05, neck[1] - m), z], bow * smooth(m / 0.25)) : p; };

  // ---- a thick garland of round flowers
  const garland = () => {
    const c = fabric(ga.color || '#f29a1f'), c2 = fabric(ga.second || '#c22f3a'), L = ga.length === undefined ? 1 : ga.length, TL = len(sub(T(1, 0, 0), T(0, 0, 0))), knee = TL + S.thigh * 0.98, Dp = L <= 1 ? TL * 0.86 * lerp(0.6, 1, clamp((L - 0.5) / 0.5)) : lerp(TL * 0.86, knee, clamp(L - 1)), W = 0.108 * q * fat, r = 0.030 * q * (1 + 0.12 * S.w), pad = lay + 0.012;
    const half = [[0.10, 0.92, 0.00], [0.55, 0.985, 0.00], [0.86, 0.90, 0], [1.0, 0.66, 0], [0.98, 0.36, 0], [0.86, 0.13, 0]].map(([z, m]) => chest(Dp * m, z * W, pad)), top = [T(1.02, 0.045 * fat, 0.082 * q * fat), T(1.09, -0.02, 0.080 * q * fat)], one = m => [...half, ...top].map((p, i) => { if (m > 0) return p; const zz = i < 6 ? [0.10, 0.55, 0.86, 1.0, 0.98, 0.86][i] * W : 0; return i < 6 ? chest(Dp * [0.92, 0.985, 0.90, 0.66, 0.36, 0.13][i], -zz, pad) : i === 6 ? T(1.02, 0.045 * fat, -0.082 * q * fat) : T(1.09, -0.02, -0.080 * q * fat); });
    // walk both strands at an even step, from the shoulders down
    const strand = m => { const P = [...one(m).reverse(), chest(Dp, 0, pad)], F = sample(P, 90), o = []; let s = 0, want = 0; for (let i = 0; i < F.length; i++) { if (i) s += len(sub(F[i], F[i - 1])); if (s >= want) { o.push(F[i]); want += r * 1.36; } } return o; };
    const seen_ = p => pj(p)[2] - pj(T(0.6, 0, 0))[2] > -0.02 || VW > 0.4, list = [...strand(-1).filter(seen_).map((p, i) => [p, i]), ...strand(1).map((p, i) => [p, i])], R = px(r) , mk = ([p, i]) => { const v = pt(p); return [v[0], v[1], i]; }, F2 = list.map(mk);
    const scal = (x, y, a, rr, n = 9) => { let s = ''; for (let j = 0; j < n; j++) s += ell(x + Math.cos(a + j * 2 * Math.PI / n) * rr * 0.72, y + Math.sin(a + j * 2 * Math.PI / n) * rr * 0.72, rr * 0.36, rr * 0.36).d; return s + ell(x, y, rr * 0.8, rr * 0.8).d; };
    const bloom = (x, y, i, k, col) => { const a = i * 0.7; g.fillStyle = INK; g.fill({ d: scal(x, y, a, k + 3.6 * WEIGHT) }); g.fillStyle = col[1]; g.fill({ d: scal(x, y, a, k) }); g.fillStyle = col[0]; g.fill({ d: scal(x + k * 0.10 * LX, y - k * 0.09, a, k * 0.90) }); g.fillStyle = rgba(col[1], 0.75); g.fill({ d: scal(x, y, a + 0.4, k * 0.56, 7) }); g.fillStyle = mixC(col[0], '#fff0b0', 0.28); g.fill({ d: scal(x + k * 0.05 * LX, y - k * 0.05, a + 0.4, k * 0.46, 7) }); };
    for (const [x, y, i] of F2) bloom(x, y, i, R, i % 4 === 3 ? c2 : c);
    const b = pt(chest(Dp + 0.012, 0, pad + 0.012)), e = pt(chest(Dp + 0.10 * q, 0, pad)), t0 = [e[0] - b[0], e[1] - b[1]], tl = Math.hypot(...t0) || 1, tk = clamp(tl, R * 2.2, R * 2.8) / tl, t = [t0[0] * tk, t0[1] * tk]; for (const m of [-1, 0, 1]) cloth([curve([[b[0], b[1], 1], [b[0] + t[0] * 0.6 + m * R * 0.75 - R * 0.32, b[1] + t[1] * 0.6], [b[0] + t[0] + m * R * 0.95, b[1] + t[1] * (m ? 0.88 : 1.1), 1], [b[0] + t[0] * 0.6 + m * R * 0.75 + R * 0.32, b[1] + t[1] * 0.6]])], fabric(ga.leaf || '#4f9a4a'), { sh: 0.008, rw: 2.4 }); bloom(b[0], b[1], 2, R * 1.45, c2); };

  // ---- a cloth laid over both shoulders, its ends hanging in front
  const stole = () => { const c = fabric(so.color || '#f2b632'), t = fabric(so.trim || mixC(c[0], '#fff0c8', 0.6)), TL = len(sub(T(1, 0, 0), T(0, 0, 0))), Dp = TL * 1.0 + 0.16 * S.h, Z = S.shW;
    for (const m of [-1, 1]) { const rows = [[1.10, -0.035, 0.34, 0.66], [1.045, 0.035, 0.34, 0.92]].map(([u, f, a, b]) => [T(u, f, m * Z * a), T(u - 0.03 * (b - a), f - 0.012, m * Z * b)]); for (const [k, a, b] of [[0.13, 0.36, 0.98], [0.32, 0.36, 0.90], [0.55, 0.36, 0.84], [0.78, 0.38, 0.84], [1, 0.38, 0.88]]) rows.push([chest(Dp * k, m * Z * a, lay), chest(Dp * k, m * Z * b, lay)]);
      if (VW < 0.5 && m < 0) rows.shift(); const A = rows.map(r => pt(r[0])), B = rows.map(r => pt(r[1])), n = rows.length - 1, on_ = (k, v) => { const s = k * n, i = Math.min(n - 1, Math.floor(s)), w = s - i, a = [lerp(A[i][0], A[i + 1][0], w), lerp(A[i][1], A[i + 1][1], w)], b = [lerp(B[i][0], B[i + 1][0], w), lerp(B[i][1], B[i + 1][1], w)]; return [lerp(a[0], b[0], v), lerp(a[1], b[1], v)]; };
      const P = curve([...A.map((p, i) => i === 0 || i === n ? [...p, 1] : p), ...B.slice().reverse().map((p, i) => i === 0 || i === n ? [...p, 1] : p)]); const e0 = on_(1, 0), e1 = on_(1, 1); for (let i = 0; i < 6; i++) { const x = lerp(e0[0], e1[0], (i + 0.5) / 6), y = lerp(e0[1], e1[1], (i + 0.5) / 6); stroke([[x, y - 3], [x - px(flow * 0.02), y + 17 * q]], 8.6 * q, INK, 0.7); stroke([[x, y - 3], [x - px(flow * 0.02), y + 15 * q]], 4.4 * q, t[0], 0.7); }
      cloth([P], c, { sh: 0.022, rw: 4 }); g.save(); g.clip(P); for (const v of [0.36, 0.66]) stroke([0.12, 0.35, 0.6, 0.82].map(k => on_(k, v + 0.05 * Math.sin(k * 9))), 3.6 * q, rgba(c[2], 0.6), 0.05); for (const v of [0.05, 0.95]) stroke([0, 0.2, 0.4, 0.6, 0.8, 1].map(k => on_(k, v)), 9 * q, t[0], 0.95); for (const [k, w] of [[0.945, 20], [0.875, 5]]) stroke([on_(k, -0.2), on_(k, 0.5), on_(k, 1.2)], w * q, t[0], 1); stroke([on_(0.945, -0.2), on_(0.945, 0.5), on_(0.945, 1.2)], 4 * q, c[1], 1); g.restore(); } };

  // ---- a cloth tied round the hips, knotted at the near side with two hanging ends
  const waist = () => { const c = fabric(wc.color || '#c8322f'), t = fabric(wc.trim || DV_GOLD), hem = 0.022, big = b => R4(b, b[3] + hem), W = [wrap([...X.mid, ...X.hipB].map(big)), wrap([...(X.belB || X.hipB), ...X.hipB].map(big))], R = (u, a) => pt(X.ring(u, a * D, hem) || T(u, S.rH, 0)), hi = [], lo = [], A = lerp(-64, -108, VW), Bq = lerp(154, 108, VW);
    for (let i = 0; i <= 8; i++) { const a = lerp(A, Bq, i / 8), sag = Math.exp(-Math.pow((a - lerp(8, 0, VW)) / 48, 2)); hi.push(R(0.150 - 0.025 * sag, a)); lo.push(R(0.035 - 0.085 * sag, a)); } const ext = P => { const n = P.length - 1, m = P[0][0] < P[n][0] ? 1 : -1; return [[P[0][0] - 60 * m, P[0][1]], ...P, [P[n][0] + 60 * m, P[n][1]]]; }, H = ext(hi), Lo = ext(lo), mid = v => H.map((p, i) => [lerp(p[0], Lo[i][0], v), lerp(p[1], Lo[i][1], v)]), zone = { d: poly([...sample(H, 40), ...sample(Lo, 40).reverse()]) };
    g.save(); g.clip(zone); cloth(W, c, { sh: 0.05, rw: 5 }); clipTo(W); for (const v of [0.34, 0.58]) stroke(mid(v), 4 * q, rgba(c[2], 0.65), 0.6); stroke(mid(0.90), 13 * q, t[0], 1); stroke(mid(0.80), 3 * q, rgba(t[2], 0.8), 1); g.restore(); g.save(); clipTo(W); for (const P of [H, Lo]) stroke(P, LW() * 1.15, INK, 0.95); g.restore();
    const a0 = lerp(46, 40, VW), k0 = X.ring(0.075, a0 * D, 0.034) || T(0.075, S.rH, 0.06), k = pt(k0), tail = (dz, len_, w, lag) => { const pr = v => { const y = k0[1] - len_ * v, f = clamp(-(T(0, 0, 0)[1] - y) / S.thigh * -1, 0, 1), l = legs[0], out = Math.max(0, onLeg(l, f)[0] - l.hip[0]); const yy = y + 0.05 * Math.abs(flow) * v, over = Math.max(0, 0.03 - yy); return [k0[0] + out * 0.7 * v * (1 - sit) - flow * lag * v * v + over * 0.5, yy + over, k0[2] + dz * v]; }, C1 = [0, 0.35, 0.7, 1].map(v => pt(pr(v))), wd = v => px(w * lerp(0.30, 1, Math.pow(v, 0.7))), L_ = C1.map((p, i) => [p[0] - wd(i / 3), p[1]]), R_ = C1.map((p, i) => [p[0] + wd(i / 3), p[1] + (i === 3 ? 7 * q : 0)]);
      const P = curve([[...L_[0], 1], L_[1], L_[2], [...L_[3], 1], [C1[3][0] - wd(1) * 0.35, C1[3][1] + 10 * q], [C1[3][0] + wd(1) * 0.3, C1[3][1] + 1 * q], [...R_[3], 1], R_[2], R_[1], [...R_[0], 1]]); cloth([P], c, { sh: 0.014 }); g.save(); g.clip(P); for (const m of [-0.35, 0.3]) stroke([0, 1, 2, 3].map(i => [C1[i][0] + wd(i / 3) * m, C1[i][1]]), 3.4 * q, rgba(c[2], 0.65), 0.05); const y = lerp(C1[2][1], C1[3][1], 0.62), x = lerp(C1[2][0], C1[3][0], 0.62); stroke([[x - 90, y], [x, y + 5], [x + 90, y + 2]], 13 * q, t[0], 1); g.restore(); };
    tail(-0.020, 0.30 * S.h, 0.040 * q, 0.30); tail(0.026, 0.22 * S.h, 0.036 * q, 0.42); const z = px(0.036 * q); cloth([ell(k[0], k[1], z, z * 0.84, -0.25)], c, { sh: 0.014 }); stroke([[k[0] - z * 0.5, k[1] - z * 0.3], [k[0], k[1] + z * 0.05], [k[0] + z * 0.5, k[1] - z * 0.15]], 3.4 * q, rgba(c[2], 0.8), 0.1); };

  // ---- a cobra round the neck: the tail lies on the far side of the chest, the hood stands up beside the near shoulder
  const snake = () => { const c = fabric(sn.color || '#5d8a4e'), pale = mixC(c[0], '#fff0c0', 0.62), r = 0.0235 * q, sh = S.shW, sw_ = -flow * 0.06, ringP = a => T(1.030 - 0.055 * Math.cos(a * D), 0.088 * q * fat * Math.cos(a * D) + 0.006, 0.108 * q * fat * Math.sin(a * D)), z = sh * lerp(1.02, 1.0, VW), lift = 0.17 * S.h, b0 = T(1.055, -0.015, z * 0.82), Hd = [b0[0] - 0.050 + sw_, b0[1] + lift, z + 0.035];
    const body = [[X.front(0.47, -sh * 0.10, 0.016), 0.16], [X.front(0.46, -sh * 0.26, 0.018), 0.36], [X.front(0.54, -sh * 0.42, 0.022), 0.58], [X.front(0.68, -sh * 0.50, 0.026), 0.78], [X.front(0.82, -sh * 0.50, 0.028), 0.90], [X.front(0.94, -sh * 0.38, 0.030), 1], [ringP(-20), 1.05], [ringP(18), 1.08], [ringP(54), 1.08], [T(1.070, -0.012, z * 0.74), 1.06], [T(1.085, -0.035, z * 0.98), 1.0], [[lerp(b0[0], Hd[0], 0.45) - 0.012, b0[1] + lift * 0.36, z + 0.050], 0.92], [[Hd[0], Hd[1] - lift * 0.30, Hd[2]], 0.86], [Hd, 0.8]].map(([p, k]) => R4(p, r * k));
    const P = sample(body, 80), TB = p => { const v = pj(p); return [v[0], v[1], p[3] * cam.s]; }, F = P.map(TB), tb = limb(body.map(TB), 80), h = pt(Hd), k = px(0.050 * q), M = (x, y) => [h[0] + x * k, h[1] + y * k];
    // the hood opens behind the head, wide in the middle and closing into the neck
    const hood = curve([[...M(-0.30, 1.75)], M(-0.72, 1.05), M(-1.02, 0.30), M(-0.78, -0.42), M(-0.10, -0.72), M(0.62, -0.46), M(0.92, 0.26), M(0.66, 1.05), M(0.30, 1.75)]); cloth([tb, hood], c, { sh: 0.012, rw: 3.6 });
    g.save(); g.clip(tb); let sp = 99; for (let i = 5; i < 66; i++) { sp += Math.hypot(F[i][0] - F[i - 1][0], F[i][1] - F[i - 1][1]); if (sp < 21 * q) continue; sp = 0; const a = F[i], b = F[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, n = [-dy / l, dx / l], w = a[2]; fxFill(rgba(pale, 0.75), ell(a[0], a[1], w * 0.42, w * 0.62, Math.atan2(dy, dx))); } g.restore();
    // paler belly scales on the inside of the hood, and its mark
    const bel = curve([M(-0.20, 1.7), M(-0.40, 1.0), M(-0.50, 0.35), M(-0.02, 0.10), M(0.46, 0.35), M(0.36, 1.0), M(0.20, 1.7)]); fxFill(pale, bel); g.save(); g.clip(bel); for (const y of [0.55, 0.85, 1.15, 1.45]) stroke([M(-0.6, y), M(0, y + 0.10), M(0.6, y)], 3 * q, rgba(c[1], 0.7), 0.2); g.restore(); for (const x of [-0.70, 0.62]) fxFill(rgba(c[2], 0.7), ell(...M(x, 0.30), k * 0.12, k * 0.20, x > 0 ? -0.2 : 0.2));
    const hd = curve([M(-0.46, -0.32), M(-0.36, -0.78), M(0.05, -0.96), M(0.46, -0.76), M(0.58, -0.30), M(0.40, 0.10), M(0.10, 0.22), M(-0.26, 0.08)]); const tg = M(0.16, 0.22); stroke([tg, M(0.20, 0.44), M(0.10, 0.62)], 4.6 * q, '#d8405a', 0.4); stroke([M(0.19, 0.40), M(0.30, 0.50), M(0.34, 0.62)], 3.6 * q, '#d8405a', 0.2); cloth([hd], c, { sh: 0.010, rw: 3 });
    for (const x of [-0.16, 0.36]) { const e = M(x, -0.42); fxFill(INK, ell(e[0], e[1], k * 0.155, k * 0.185)); fxFill('#ffe9a8', ell(e[0], e[1], k * 0.115, k * 0.145)); fxFill(INK, ell(e[0] + k * 0.02, e[1], k * 0.060, k * 0.105)); fxFill('#fff', ell(e[0] + k * 0.045 * LX, e[1] - k * 0.05, k * 0.030, k * 0.034)); } stroke([M(-0.14, -0.02), M(0.12, 0.08), M(0.38, -0.03)], 3 * q, INK, 0.15); };

  const face_ = () => { if (VW < 0.5 || !DV_H) return; const [cx, cy, an, sc] = DV_H(); if (cy + 96 * sc > pt(T(1.0, 0.04, 0))[1]) outside(ell(cx, cy, 90 * sc, 94 * sc, an)); };
  const layers = () => { if (so) stole(); if (ga) garland(); };
  G.over = () => { base.over(); if (wc) waist(); layers(); if (sn) snake(); };
  if (so || ga || sn) { const old = X.ontop; X.ontop = () => { if (old) old(); g.save(); face_(); if (DV_TRUNK) { DV_TRUNK.forEach(outside); } layers(); g.restore(); }; }
  // a sari or a wrap comes over the far shoulder after the body: the garland and the stole go on top of it again
  const over2 = VW >= 0.5 && (so || ga) && (wear.sari || wear.drape), a1 = X.arms[1];
  if (sn || over2) X.crest = () => { if (over2) { g.save(); face_(); clipTo([sw([R4(T(1.0, 0.02, -S.shW * 0.40), 0.075 * S.h), R4(at3(a1.sh, a1.el, 0.1), 0.085 * S.h)], 8)]); layers(); g.restore(); } if (sn) { g.save(); face_(); snake(); g.restore(); } };
  // ---- anklets with little bells
  if (an) X.ankle = i => { const l = legs[i], c = fabric(i && VW < 0.5 ? mulC(an.color || DV_GOLD, 0.9) : an.color || DV_GOLD), dir = sub(l.ank, l.knee), r = 0.036 * S.foot * (1 + 0.3 * S.w) + 0.004; if (dot(nrm(dir), VIEWD) > 0.8) return; for (const u of [1.80, 1.865]) band(onLeg(l, u), dir, 0.0085 * q, r + (u - 1.8) * 0.02, c, { sh: 0.005, rw: 2.4 }); const s = nrm(cross(nrm(dir), VIEWD)), f = nrm(cross(s, nrm(dir))), p = onLeg(l, 1.90), sg = dot(f, VIEWD) < 0 ? -1 : 1; for (let j = -2; j <= 2; j++) { const t = j * 0.52, b = pt(add(add(p, s, r * Math.sin(t)), f, sg * r * Math.cos(t))); fxDot(INK, b[0], b[1], 6.6 * q); fxDot(c[0], b[0], b[1], 4.6 * q); fxDot('rgba(255,255,255,.75)', b[0] + 1.3 * LX, b[1] - 1.5, 1.4); } };
  return G;
}
// ===== 7-outfit.js =====
// Costume clothes: armour, robes, suits, emblems, collars, shoes.
// Everything here runs only when its field is present. outfit() wraps the hooks of garments() (7-body.js) so each piece is drawn at the right depth.
Object.assign(SHOES, { cowboy: { high: 0.15, wide: 1.04 }, tall: { high: 0.14, wide: 1.1, up: 0.76, over: 1 }, curl: { high: 0.03 }, plated: { high: 0.14, wide: 1.14, up: 0.45, over: 1, color: '#9aa6bd' }, wrap: { high: 0.14, wide: 1.02, up: 0.55, over: 1, color: '#3a3550' } });
const BOOTY = s => !!s && (s.style === 'boot' || !!(SHOES[s.style] || {}).over);   // worn over the trouser leg
const bootHigh = (s, S) => { const st = SHOES[s.style] || {}; return s.high === undefined && st.up ? S.shin * st.up / S.foot : s.high || st.high || 0.14; };
let SHOELEG = 1;
// the parts of the new shoe styles that join the outline of the shoe (inside shoe(), in foot space)
function shoeShape(st, U, P, l, up, h, k) {
  const n = -Stride.ANK, W = st.wide || 1;
  if (st.up) { const d = sub(l.knee, l.ank), L = len(d), t = clamp(h / L), r = v => (lerp(0.040, 0.058, clamp(v * 2)) * SHOELEG + 0.006) / k; U.push(sw([R4(l.ank, 0.046 * W), R4(at3(l.ank, l.knee, t * 0.5), r(t * 0.5)), R4(at3(l.ank, l.knee, t), r(t))], 12)); }
  if (st.style === 'cowboy') U.push(sw([R4(P.toe(0.14, n + 0.040, 0), 0.036), R4(P.toe(0.198, n + 0.022, 0.002), 0.021), R4(P.toe(0.248, n + 0.036, 0.003), 0.004)], 10), cyl(add(l.ank, up, h - 0.01), add(l.ank, up, h + 0.035), 0.052, 0.062));
  if (st.style === 'curl') U.push(sw([R4(P.toe(0.13, n + 0.036, 0), 0.036), R4(P.toe(0.20, n + 0.030, 0.002), 0.026), R4(P.toe(0.238, n + 0.070, 0.002), 0.016), R4(P.toe(0.222, n + 0.112, 0.002), 0.010), R4(P.toe(0.192, n + 0.108, 0.002), 0.006)], 24));
}
function shoeDetail(st, U, P, l, up, h, c, w, k) {
  const n = -Stride.ANK, W = st.wide || 1, L = len(sub(l.knee, l.ank)), at = t => at3(l.ank, l.knee, clamp(t / L)), rr = t => (lerp(0.040, 0.058, clamp(t / L * 2)) * SHOELEG + 0.006) / k;
  const across = (t, r, col, wd, tilt = 0) => { const p = at(t), side = nrm(cross(up, VIEWD)), front = nrm(cross(side, up)), o = []; for (let i = 0; i <= 8; i++) { const a = (i / 8 - 0.5) * Math.PI; o.push(add(add(add(p, side, Math.sin(a) * r), front, Math.cos(a) * r * 0.45 * (dot(front, VIEWD) < 0 ? -1 : 1)), up, tilt * Math.sin(a))); } ln(o, wd, col, 0.6); };
  if (st.style === 'cowboy') { flatHeel(P, fabric(mulC(c[0], 0.45))); const st2 = w.stitch || mixC(c[0], '#ffe2ab', 0.7); g.save(); clipTo(U); ln([add(l.ank, up, h + 0.025), add(l.ank, up, h * 0.45), P.put(0.035, 0.005, 0), add(l.ank, up, h * 0.6)], 2.4, st2, 0.5); ln([P.put(0.055, n + 0.085, -0.02), P.toe(0.12, n + 0.06, 0), P.put(0.055, n + 0.03, 0.02)], 2.4, st2, 0.5); g.restore(); }
  if (st.style === 'curl') { const p = pj(P.toe(0.188, n + 0.106, 0.002)), r = 0.016 * cam.s; cloth([ell(p[0], p[1], r, r)], fabric(w.bell || '#f2c14e'), { sh: 0.006, rw: 2 }); }
  if (st.style === 'plated') { g.save(); clipTo(U); for (const t of [h * 0.28, h * 0.62, h * 0.9]) across(t, rr(t) * 1.2, INK, 2.4, -0.008); for (const f of [0.055, 0.105]) ln([P.put(f, n + 0.11, -0.035), P.put(f + 0.014, n + 0.085, 0), P.put(f + 0.004, n + 0.02, 0.04)], 2.4, INK, 0.5); g.restore(); const p = pj(add(at(h), up, 0.006)), r = 0.030 * cam.s; cloth([ell(p[0], p[1], r, r * 0.9)], c, { sh: 0.008, rw: 2.4 }); }
  if (st.style === 'wrap') { const lite = mixC(c[0], '#f4ead8', 0.4); g.save(); clipTo(U); for (let t = 0.02, i = 0; t < h; t += 0.052, i++) across(t, rr(t) * 1.25, lite, 3.4, i & 1 ? 0.022 : -0.022); ln([P.put(0.03, n + 0.10, -0.03), P.put(0.075, n + 0.06, 0.02), P.put(0.06, n + 0.01, 0.045)], 3.4, lite, 0.6); g.restore(); across(h, rr(h) * 1.02, INK, 3); }
}
function flatHeel(P, c) { const o = [], n = -Stride.ANK; for (const [f, u] of [[-0.012, 0.038], [-0.016, -0.004]]) for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; o.push(pt(P.put(f + 0.030 * Math.cos(a), n + u, 0.034 * Math.sin(a)))); } cloth([hullOf(o)], c, { sh: 0.008, rw: 2 }); }

// ---------- little flat shapes (x right, y down, about -1..1; a third value 1 is a sharp corner)
const spikes = (n, a, b, t = 0) => Array.from({ length: n * 2 }, (_, i) => { const r = i & 1 ? b : a, q = (i / (n * 2)) * Math.PI * 2 + t - Math.PI / 2; return [r * Math.cos(q), r * Math.sin(q), 1]; });
const round = (x, y, a, b = a) => Array.from({ length: 8 }, (_, i) => [x + a * Math.cos(i * Math.PI / 4), y + b * Math.sin(i * Math.PI / 4)]);
const SHIELD = [[-0.85, -0.85, 1], [0, -0.98], [0.85, -0.85, 1], [0.76, 0.2], [0, 1.02, 1], [-0.76, 0.2]];
const EMBLEMS = {   // each: the shapes, then holes (drawn in the colour behind)
  star: [[spikes(5, 1.08, 0.47)]], bolt: [[[[0.22, -1.1, 1], [-0.62, 0.16, 1], [-0.08, 0.14, 1], [-0.3, 1.1, 1], [0.66, -0.22, 1], [0.1, -0.2, 1], [0.56, -1.1, 1]]]],
  heart: [[[[0, -0.45, 1], [0.5, -0.9], [1, -0.42], [0.66, 0.3], [0, 0.95, 1], [-0.66, 0.3], [-1, -0.42], [-0.5, -0.9]]]],
  moon: [[[[0.42, -0.98, 1], [-0.5, -0.82], [-0.98, 0], [-0.5, 0.82], [0.42, 0.98, 1], [-0.04, 0.5], [-0.22, 0], [-0.04, -0.5]]]],
  sun: [[spikes(8, 1.12, 0.68), round(0, 0, 0.6)]], flame: [[[[0.05, -1.15, 1], [0.3, -0.5], [0.8, 0.12], [0.62, 0.74], [0, 1], [-0.62, 0.74], [-0.8, 0.05], [-0.55, -0.55, 1], [-0.26, -0.1, 1], [-0.3, -0.55]]]],
  paw: [[round(0, 0.42, 0.62, 0.52), round(-0.82, -0.14, 0.24, 0.32), round(-0.31, -0.62, 0.25, 0.34), round(0.31, -0.62, 0.25, 0.34), round(0.82, -0.14, 0.24, 0.32)]],
  gear: [[Array.from({ length: 32 }, (_, i) => { const r = (i >> 1) & 1 ? 0.76 : 1.08, q = (i - 0.5) / 32 * Math.PI * 2; return [r * Math.cos(q), r * Math.sin(q), 1]; })], [round(0, 0, 0.32)]],
  cross: [[[[-0.34, -1, 1], [0.34, -1, 1], [0.34, -0.34, 1], [1, -0.34, 1], [1, 0.34, 1], [0.34, 0.34, 1], [0.34, 1, 1], [-0.34, 1, 1], [-0.34, 0.34, 1], [-1, 0.34, 1], [-1, -0.34, 1], [-0.34, -0.34, 1]]]],
  shield: [[SHIELD]], diamond: [[[[0, -1.1, 1], [0.82, 0, 1], [0, 1.1, 1], [-0.82, 0, 1]]]],
  skull: [[round(0, -0.22, 0.88, 0.78), [[-0.5, 0.25, 1], [0.5, 0.25, 1], [0.42, 0.95], [-0.42, 0.95]]], [round(-0.36, -0.18, 0.24, 0.27), round(0.36, -0.18, 0.24, 0.27), [[0, 0.14, 1], [0.13, 0.4, 1], [-0.13, 0.4, 1]]]],
  ankh: [[round(0, -0.56, 0.5, 0.6), [[-0.85, -0.02, 1], [0.85, -0.02, 1], [0.85, 0.34, 1], [-0.85, 0.34, 1]], [[-0.2, -0.05, 1], [0.2, -0.05, 1], [0.24, 1.15, 1], [-0.24, 1.15, 1]]], [round(0, -0.56, 0.2, 0.3)]],
};
const flat = (pts, x, y, rx, ry = rx) => curve(pts.map(p => [x + p[0] * rx, y + p[1] * ry, p[2] || 0]));
function symbol(type, x, y, rx, ry, col, behind) {
  const [on, holes] = EMBLEMS[type] || EMBLEMS.star, c = fabric(col);
  cloth(on.map(s => flat(s, x, y, rx, ry)), c, { sh: 0.006, rw: 2.4 });
  if (holes) for (const s of holes) { g.fillStyle = behind; g.fill(flat(s, x, y, rx, ry)); }
}

// a strip of teeth hanging from the lower edge of a hull (torn hems)
function raggedTeeth(path, deep, flow) { const px = v => v * cam.s; const v = path.d.match(/-?[\d.]+/g).map(Number), P = []; for (let i = 0; i < v.length; i += 2) P.push([v[i], v[i + 1]]);
    let a = 0, b = 0; P.forEach((p, i) => { if (p[0] < P[a][0]) a = i; if (p[0] > P[b][0]) b = i; });
    const walk = d => { const o = [P[a]]; for (let i = a; i !== b;) { i = (i + d + P.length) % P.length; o.push(P[i]); } return o; }, A = walk(1), B = walk(-1), mean = o => o.reduce((s, p) => s + p[1], 0) / o.length, low = mean(A) > mean(B) ? A : B;
    const yAt = x => { for (let i = 1; i < low.length; i++) if (low[i][0] >= x) { const p = low[i - 1], n = low[i]; return lerp(p[1], n[1], clamp((x - p[0]) / (n[0] - p[0] || 1))); } return low[low.length - 1][1]; };
    const x0 = low[0][0], x1 = low[low.length - 1][0], n = Math.max(5, Math.round((x1 - x0) / px(0.055))), Q = new Path2D(), pts = [];
    for (let i = 0; i <= n; i++) { const x = lerp(x0 + 5, x1 - 5, i / n); pts.push([x, yAt(x) - 6]); if (i < n) { const m = x + (x1 - x0 - 10) / n * (0.35 + 0.3 * ((i * 7) % 3) / 2); pts.push([m - flow * 20, Math.min(3, yAt(m) + px(deep) * (0.55 + 0.45 * ((i * 5 + 2) % 4) / 3))]); } }
    pts.push([x1 - 5, yAt(x1 - 5) - 26], [x0 + 5, yAt(x0 + 5) - 26]); pts.forEach((p, i) => { box(Q, p[0], p[1]); i ? Q.lineTo(p[0], p[1]) : Q.moveTo(p[0], p[1]); }); Q.closePath(); return Q; }

const ARMOUR = { plate: ['#aab6cc', '#e8b64a'], lamellar: ['#a8323c', '#e8b64a'], leather: ['#8a5634', '#d9b36a'], scifi: ['#e4eaf4', '#38d0e0'], gold: ['#eab540', '#b8332f'] };
const PARTS = ['chest', 'shoulders', 'bracers', 'belt', 'tassets', 'greaves'];

// ---------- the clothes with their extra pieces
function outfit(X, wear) {
  SHOELEG = X.S.legT;
  const kim = wear.kimono && (typeof wear.kimono === 'string' ? { color: wear.kimono } : wear.kimono);
  const worn = kim ? Object.assign({}, wear, { top: { color: kim.color || '#5a4a9a', sleeves: 1.72, bell: 1.6, length: kim.length === undefined ? 1.5 : kim.length, flare: 0.2, loose: 0.3, collar: 'none' } }) : wear;
  const G = garments(X, worn);
  if (!['armor', 'suit', 'robe', 'sash', 'bandolier', 'toga', 'kimono', 'ruff', 'highcollar', 'furcollar', 'pendant', 'medal', 'badge', 'stethoscope', 'lanyard', 'bones', 'wraps', 'patches', 'fur', 'drape', 'beads', 'sari', 'dupatta', 'bangles', ...DV_WEAR].some(k => wear[k]) && !(wear.legs && wear.legs.type === 'dhoti') && !(wear.top && (wear.top.emblem || wear.top.bell))) return G;
  const { S, T, legs, arms, flow } = X, q = Math.pow(S.h, 0.8), top = worn.top, lg = wear.legs;
  const obj = (v, d) => v && (typeof v === 'string' ? { color: v } : v === true ? d || {} : v);
  const am = obj(wear.armor), st = am && (am.style || 'plate'), has = p => !!am && (am.parts || PARTS).includes(p), ac = am && fabric(am.color || ARMOUR[st][0]), at_ = am && fabric(am.trim || ARMOUR[st][1]);
  const su = obj(wear.suit), sc = su && fabric(su.color || (top && top.color) || '#eef0f6'), stc = su && fabric(su.trim || '#e8623f');
  const ro = obj(wear.robe), rc = ro && fabric(ro.color || '#4a3a7a'), rt = ro && ro.trim && fabric(ro.trim), rl = ro ? (ro.length === undefined ? 1.65 : ro.length) : 0, open = ro && ro.open !== false;
  const toga = obj(wear.toga, { color: '#f4f0e6' });
  const Gs = ro ? garments(X, { top: { color: ro.color || '#4a3a7a', sleeves: 1.76, bell: ro.bell === undefined ? (rl > 1.2 ? 1 : 0) : ro.bell, cuff: ro.trim || false, loose: 0.7, collar: 'none' } }) : G;
  const slv = Gs.sleeve, hemAt = Math.max(top && top.length > 0.5 ? top.length : 0, rl, toga ? 1.45 : 0, lg && lg.type === 'skirt' ? lg.length || 1.85 : 0);
  // radii of a limb as dressed (u as for sleeves and trousers: 0..2)
  const trou = lg && lg.type !== 'skirt' ? (lg.length === undefined ? 1.85 : lg.length) : 0, wd = lg && lg.wide || 0, rk = 0.054 * S.legT + 0.014 + wd * 0.03, rm = lg && lg.type === 'dhoti' ? 0.036 * S.legT + 0.016 : 0.036 * S.legT + 0.024 + wd * 0.045;
  const legR = u => u <= trou ? (u <= 1 ? lerp(S.rH * 0.9, rk, u) : lerp(rk, rm, clamp((u - 1) / 0.9))) : (u <= 1 ? lerp(0.082, 0.054, u) : u < 1.4 ? 0.050 : lerp(0.050, 0.033, clamp((u - 1.4) / 0.6))) * S.legT;
  const onLeg = (l, u) => u <= 1 ? at3(l.hip, l.knee, u) : at3(l.knee, l.ank, u - 1), legD = (l, u) => u <= 1 ? sub(l.knee, l.hip) : sub(l.ank, l.knee);
  const sleeveR = () => [0.063 * S.armT, 0.062 * S.armT, 0.051 * S.armT, 0.0245 * S.armT + 0.018];
  const armR = u => { const r = sleeveR(); return u <= slv ? (u <= 1 ? lerp(r[0], r[1], u) : lerp(r[2], r[3], clamp((u - 1) / 0.8))) : (u <= 1 ? lerp(0.050, 0.037, u) : lerp(0.040, 0.0245, clamp(u - 1))) * S.armT; };
  const onArm = (a, u) => u <= 1 ? at3(a.sh, a.el, u) : at3(a.el, a.wr, u - 1), armD = (a, u) => u <= 1 ? sub(a.el, a.sh) : sub(a.wr, a.el);
  // ---- drawing on the body
  const E = (u, z, pad) => pt(X.front(u, z, pad === undefined ? PAD : pad)), PAD = 0.010 + (ro ? 0.016 : 0) + (has('chest') ? 0.020 : 0);
  if (ro) X.trunk = () => inflate(0.014); else if (has('chest')) X.hole = true;
  const zc = k => lerp(S.rib.w * k, 0, VW), px = v => v * cam.s;
  const inflate = e => { const l = (top && top.loose || 0) * 0.03 + e, at = (u, z, r, f) => [R4(T(u, f, z), r + l), R4(T(u, f, -z), r + l)], rib = at(0.64, S.rib.w, S.rib.r, S.rib.f), mid = at(lerp(0.32, 0.50, S.belly), S.waist.w, S.waist.r, S.waist.f), bel = S.belly > 0.05 ? at(lerp(0.26, 0.37, S.belly), S.waist.w * 0.9, S.waist.r * (1 + 0.16 * S.belly), S.waist.f + 0.05 * S.belly) : mid, P = [wrap([...at(0.93, S.shW - S.rS * 0.95, S.rS, 0), ...rib]), wrap([...rib, ...bel]), wrap([...bel, ...mid])]; if (S.belly < 0.3) P.push(wrap([...mid, ...at(-0.01, S.hipW * 0.82, S.rH * 0.96, -0.01)])); if (S.bust) P.push(wrap([...at(0.70, S.rib.w * 0.95, S.rib.r * 0.72, S.rib.f + S.rib.r * 0.34 * S.bust + 0.01), ...rib])); return P; };
  const ring = (u, pad, a0 = -62, a1 = 152, n = 9) => { const o = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n) - 54.5 * VW, p = X.ring(u, a * D, pad); if (p) o.push(pt(p)); } return o; };
  const strap = (P, w, col, taper = 0.93) => { if (P.length < 2) return; stroke(P, (w + 7) * q, INK, taper); stroke(P, w * q, col, taper); };
  const dot_ = (p, r, col, edge = 2.6) => { g.fillStyle = INK; g.fill(ell(p[0], p[1], (r + edge) * q, (r + edge) * q)); g.fillStyle = col; g.fill(ell(p[0], p[1], r * q, r * q)); };
  const clipBody = (e, fn) => { g.save(); clipTo(inflate(e)); fn(); g.restore(); };   // nothing strapped round the trunk sticks out past it
  // shaggy fur round a limb or the neck: pointed locks that lie along the direction d
  const tuft = (p, d, r, c, long = 1) => { const m = pj(p), e = pj(add(p, nrm(d), 0.1)), L = Math.hypot(e[0] - m[0], e[1] - m[1]) || 1, x = (e[0] - m[0]) / L, y = (e[1] - m[1]) / L, W = px(r) * 1.12, H = px(r) * long, o = [];
    const at2 = (u, v, sharp) => o.push([m[0] + x * u - y * v, m[1] + y * u + x * v, sharp]);
    for (const [v, u, s] of [[-1, -0.55, 0], [-0.5, -1.0, 1], [-0.15, -0.6, 0], [0.3, -1.05, 1], [0.65, -0.62, 0], [1.12, -0.7, 1], [1.02, 0.1, 0], [1.2, 0.95, 1], [0.62, 0.45, 1], [0.36, 1.35, 1], [0.02, 0.55, 1], [-0.34, 1.3, 1], [-0.66, 0.5, 1], [-1.18, 0.9, 1], [-1.04, 0.05, 0]]) at2(u * H, v * W, s);
    cloth([curve(o)], c, { sh: 0.012, rw: 3 }); };
  const fur = wear.fur && fabric(wear.fur), wraps = wear.wraps && fabric(wear.wraps), bone = wear.bones && (wear.bones === true ? '#f4f0e4' : wear.bones), patch = wear.patches && fabric(wear.patches);
  const bandage = (P, w) => { stroke(P, w + 5 * q, INK, 0.9); stroke(P, w, wraps[0], 0.9); };
  // short strips wound round a limb from u0 to u1
  const wind = (on, dirOf, rad, u0, u1, seed) => { for (let u = u0, i = seed; u < u1; u += 0.19, i++) { const p = on(u), d = nrm(dirOf(u)), n = nrm(cross(d, VIEWD)), r = rad(u) + 0.001, t = (i % 3 ? 0.35 : -0.55) * r; bandage([pt(add(add(p, n, r), d, t)), pt(add(add(p, VIEWD, r), d, 0.008)), pt(add(add(p, n, -r), d, -t))], (i & 1 ? 12 : 15) * q); } };
  const boneLine = (a, b) => { const p = pt(a), z = pt(b); stroke([p, z], 17 * q, INK, 0.95); for (const m of [p, z]) dot_(m, 9, bone, 3); stroke([p, z], 10 * q, bone, 0.95); };
  const patchAt = (m, r, a) => { const sq = [[-1, -0.8], [0.9, -1], [1, 0.8], [-0.85, 1]].map(([x, y]) => [m[0] + (x * Math.cos(a) - y * Math.sin(a)) * r, m[1] + (x * Math.sin(a) + y * Math.cos(a)) * r, 1]); cloth([curve(sq)], patch, { sh: 0.006, rw: 2 }); for (let i = 0; i < 4; i++) { const p = sq[i], n = sq[(i + 1) % 4]; for (const u of [0.3, 0.7]) { const x = lerp(p[0], n[0], u), y = lerp(p[1], n[1], u), l = Math.hypot(n[0] - p[0], n[1] - p[1]) || 1, dx = -(n[1] - p[1]) / l * 6 * q, dy = (n[0] - p[0]) / l * 6 * q; stroke([[x - dx, y - dy], [x + dx, y + dy]], 3 * q, INK, 0.8); } } };
  const sparks = (P) => { for (const p of P) { dot_(p, 3.2, at_[0], 2); } };

  // ---- the long coat or robe
  const robeShapes = L => { const hem = G.hull(0, 0.045 * S.h * (1 + (ro.flare === undefined ? 0.4 : ro.flare)), L, 0.028), P = [...inflate(0.014), ...shoulderSlope(S, T, arms, sleeveR()[0] * 1.18), hem]; if (ro.ragged) P.push(raggedTeeth(hem, 0.08, flow)); return P; };
  const robe = () => {
    const wedge = () => { const us = [1.10, 0.90, 0.66, 0.42, 0.18, 0.0], w = u => q * lerp(0.085, 0.030, clamp(u)), side = m => { const o = us.map(u => pt(X.front(u, m * w(u) + zc(0.25), 0.03))); const e = rl > 0.4 ? add(at3(onLeg(legs[0], rl), onLeg(legs[1], rl), 0.5), [S.rH * 0.55 - flow * 0.1, 0, m * S.rH * 0.45 + zc(0.25)]) : T(-0.3, S.rH, m * w(0)); const b = pt(e); o.push(b, [b[0] - m * 4, b[1] + 600]); return o; }; return [side(1), side(-1)]; };
    const W = open && wedge(), hole = () => { if (W) g.clip({ d: HUGE + poly([[W[0][0][0], W[0][0][1] - 200], ...W[0], ...W[1].slice().reverse(), [W[1][0][0], W[1][0][1] - 200]]) }, 'evenodd'); };
    g.save(); hole();
    if (rt) { cloth(robeShapes(rl), rt, { sh: 0.05, rw: 5 }); cloth(robeShapes(Math.max(0.1, rl - (rl > 1 ? 0.13 : 0.08))), rc, { sh: 0.055, rw: 5 }); } else cloth(robeShapes(rl), rc, { sh: 0.055, rw: 5 });
    for (const [u, z] of [[0.36, 0.9], [0.62, -0.7]]) ln([X.front(u, z * S.waist.r, 0.03), X.front(u - 0.3, z * S.waist.r * 1.25, 0.03)], 3.2, FOLD, 0.05);
    g.restore();
    if (W) { g.save(); clipTo(robeShapes(rl)); for (const s of W) { const P = s.slice(0, -1); stroke(P, (rt ? 24 : 9) * q, INK, 0.95); if (rt) stroke(P, 16 * q, rt[0], 0.95); } g.restore();
      if (ro.lapel === undefined ? rl <= 1.2 : ro.lapel) { X.lapel = () => { for (const m of [-1, 1]) cloth([curve([[...pt(T(1.08, 0, m * 0.09 * q + zc(0.25))), 1], [...pt(X.front(0.92, m * 0.15 * q + zc(0.25), 0.034)), 1], [...pt(X.front(0.82, m * 0.10 * q + zc(0.25), 0.034)), 1], [...pt(X.front(0.56, m * 0.055 * q + zc(0.25), 0.034)), 1], pt(X.front(0.84, m * 0.05 * q + zc(0.25), 0.034))])], rt || fabric(mixC(rc[0], '#ffffff', 0.22)), { sh: 0.012 }); }; X.lapel(); } }
    else { ln([X.front(0.96, zc(0.25), 0.03), X.front(0.6, zc(0.25), 0.03), X.front(0.2, zc(0.25), 0.03)], 4, rt ? rt[0] : FOLD, 0.6); }
  };
  const togaDraw = () => {
    const tc = fabric(toga.color || '#f4f0e6'), A = pt(T(1.16, -0.02, S.shW * 1.1)), B = pt(T(1.10, 0.04, S.shW * 0.35)), M = E(0.86, zc(0.25)), C = E(0.66, -S.shW * 0.85), R = pt(T(0.66, S.rib.r + 0.2, -S.shW));
    const P = [...inflate(0.012), G.hull(0, 0.05 * S.h, 1.45, 0.022)];
    g.save(); g.clip({ d: poly([[A[0] - 500, A[1] - 30], A, B, M, C, [R[0] + 120, R[1] - 10], [R[0] + 500, R[1]], [R[0] + 500, R[1] + 900], [A[0] - 500, R[1] + 900]]) });
    cloth(P, tc, { sh: 0.05, rw: 5 });
    for (const [z, u] of [[0.4, 0.34], [-0.3, 0.14], [-0.8, -0.1]]) stroke([A, E(u + 0.28, zc(0.25) + z * 0.5 * S.rib.w), E(u, z * S.rib.w)], 3.6 * q, rgba(tc[2], 0.75), 0.1);
    for (const x of [-0.6, 0.5]) { const l = legs[x < 0 ? 0 : 1]; ln([T(-0.05, S.rH * 0.6, x * S.hipW), add(onLeg(l, 0.8), [S.rH * 0.3, 0, 0]), add(onLeg(l, 1.35), [S.rH * 0.2 - flow * 0.05, 0, 0])], 3.2, rgba(tc[2], 0.75), 0.05); }
    g.restore();
    const edge = [A, B, M, C]; strap(edge, toga.trim ? 13 : 8, toga.trim || mixC(tc[0], '#ffffff', 0.5), 0.9);
    dot_(pt(T(1.10, 0.04, S.shW * 0.62)), 9, '#ffcf6b', 3);
  };
  // ---- kimono front and its wide belt
  const kimono = () => {
    const trim = fabric(kim.trim || '#f4f0e4'), bc = fabric(kim.belt || '#e8623f');
    g.save(); clipTo(inflate(0.012));
    for (const m of [-1, 1]) strap([pt(T(1.09, -0.01, m * 0.085 * q)), E(0.86, zc(0.3) + m * 0.050 * q, 0.014), E(0.58, zc(0.3) - m * 0.005, 0.014), E(0.24, zc(0.3) - m * 0.095 * q, 0.014)], 17, trim[0], 0.96);
    g.restore();
    clipBody(0.020, () => { strap(ring(0.22, 0.016), 46, bc[0], 0.96); strap(ring(0.22, 0.024), 7, kim.cord || mixC(bc[0], '#ffe2ab', 0.6), 0.96); });
  };
  // ---- armour
  const chestPlate = () => {
    const low = 0.30, line = ring(low, 0.03, -80, 170, 12).sort((p, q) => p[0] - q[0]); if (line.length < 3) return;
    const a = line[0], z = line[line.length - 1], upv = pt(T(1, 0, 0)), dn = pt(T(0, 0, 0)), ux = (upv[0] - dn[0]) * 2, uy = (upv[1] - dn[1]) * 2;
    const shell = inflate(0.018); g.save(); g.clip({ d: poly([[a[0] - 60, a[1]], ...line, [z[0] + 60, z[1]], [z[0] + 60 + ux, z[1] + uy], [a[0] - 60 + ux, a[1] + uy]]) });
    cloth(shell, ac, { sh: 0.05, rw: 6 });
    g.save(); clipTo(shell); const c = zc(0.35);
    if (st === 'plate' || st === 'gold') { ln([X.front(0.96, c, 0.03), X.front(0.62, c, 0.035), X.front(0.34, c, 0.03)], 4.4, ac[2], 0.3); ln([X.front(0.88, c + 0.02, 0.03), X.front(0.66, c + 0.02, 0.035)], 4, ac[3], 0.1);
      strap(ring(0.62, 0.028, -80, 170), 2.4, ac[2]);
      strap(ring(0.40, 0.026, -80, 170), 5, ac[1]);
      if (st === 'gold') for (const m of [-1, 1]) strap([E(0.97, c + m * S.rib.w * 1.3, 0.03), E(0.86, c + m * S.rib.w * 0.4, 0.034), E(0.80, c, 0.036)], 7, at_[0], 0.6); }
    if (st === 'lamellar') for (let u = 0.86, i = 0; u > 0.3; u -= 0.135, i++) { const R = ring(u, 0.03, -80, 170, 12); strap(R, 6, at_[0], 0.97); for (let j = 1; j < R.length - 1; j++) { const x = (R[j][0] + R[j + (i & 1 ? 1 : -1)][0]) / 2, y = (R[j][1] + R[j + (i & 1 ? 1 : -1)][1]) / 2; stroke([[x, y + 5 * q], [x + 1, y + 26 * q]], 3.6 * q, INK, 0.7); } }
    if (st === 'leather') { for (const m of [-1, 1]) strap([pt(T(1.12, 0, m * S.shW * 0.7)), E(0.86, c + m * S.rib.w * 0.8, 0.03), E(0.56, c + m * S.rib.w * 0.3, 0.034), E(0.32, c - m * S.rib.w * 0.1, 0.03)], 12, ac[1], 0.9); dot_(E(0.60, c, 0.036), 11, at_[0]); for (const m of [-1, 1]) for (const u of [0.84, 0.66, 0.46]) dot_(E(u, c + m * S.rib.w * 1.15, 0.026), 3, at_[0], 2); }
    if (st === 'scifi') { const P = [[0.86, -0.9], [0.86, 0.9], [0.66, 0.7], [0.52, 0], [0.66, -0.7]].map(([u, m]) => [...E(u, c + m * S.rib.w, 0.032), 1]); cloth([curve(P)], fabric(mulC(ac[0], 0.78)), { sh: 0.012 }); const m = E(0.69, c, 0.04); dot_(m, 13, at_[0]); g.fillStyle = '#ffffff'; g.fill(ell(m[0] - 3 * q, m[1] - 4 * q, 4 * q, 4 * q)); ln([X.front(0.45, c - S.rib.w * 0.8, 0.03), X.front(0.40, c, 0.034), X.front(0.45, c + S.rib.w * 0.8, 0.03)], 4, at_[0], 0.3); ln([X.front(0.52, c, 0.035), X.front(0.34, c, 0.03)], 3, ac[2], 0.3); }
    g.restore(); g.restore();
    g.save(); clipTo(shell); strap(ring(low + 0.01, 0.03, -80, 170, 12), 9, at_[0]); g.restore();
    const nk = ring(1.0, 0.026, -45, 135, 8); if (st !== 'leather' && nk.length > 2) strap([-30, 0, 30, 60, 90, 120].map(v => { const t = (v - 54.5 * VW) * D; return pt(T(1.09 - 0.06 * Math.cos(t), 0.082 * q * (1 + 0.5 * S.w) * Math.cos(t), 0.090 * q * (1 + 0.5 * S.w) * Math.sin(t))); }), 15, at_[0], 0.75);
  };
  const beltArmour = () => { const P = ring(0.17, has('chest') ? 0.028 : 0.016); g.save(); clipTo(inflate(has('chest') ? 0.028 : 0.016)); strap(P, 22, st === 'leather' ? ac[1] : at_[0]); g.restore(); const m = X.ring(0.17, -54.5 * VW * D * 0.3 + 0.35 * (1 - VW), 0.036); if (m) { const p = pt(m); if (st === 'scifi') { dot_(p, 9, at_[0]); } else { cloth([curve([[p[0] - 15 * q, p[1] - 17 * q, 1], [p[0] + 15 * q, p[1] - 17 * q, 1], [p[0] + 12 * q, p[1] + 8 * q], [p[0], p[1] + 18 * q, 1], [p[0] - 12 * q, p[1] + 8 * q]])], st === 'leather' ? at_ : ac, { sh: 0.006, rw: 2 }); } } };
  const tasset = i => { const l = legs[i], e = 0.50; if (hemAt > 1) return; const a = onLeg(l, 0.10), b = onLeg(l, e), side = [0, 0, (i ? -1 : 1) * 0.012], c = i && VW < 0.5 ? fabric(mulC(ac[0], 0.85)) : ac;
    if (st === 'gold') { const n = nrm(cross(sub(b, a), VIEWD)), R = legR(0.3) + 0.012; for (const m of [-0.7, 0, 0.7]) cloth([cyl(add(add(a, n, m * R), VIEWD, R), add(add(b, n, m * R * 1.25), VIEWD, R), 0.026 * q, 0.030 * q)], at_, { sh: 0.01, rw: 2.4 }); return; }
    const P = [rod(add(a, side), add(b, side), legR(0.12) + 0.018, legR(e) + 0.028)]; cloth(P, c, { sh: 0.025 });
    g.save(); clipTo(P); const across = u => { const p = onLeg(l, u), n = nrm(cross(legD(l, u), VIEWD)), R = legR(u) + 0.04; return [pt(add(p, n, R)), pt(add(add(p, VIEWD, R), nrm(legD(l, u)), 0.014)), pt(add(p, n, -R))]; };
    if (st === 'lamellar') for (const u of [0.22, 0.34, 0.46]) strap(across(u), 5, at_[0], 0.9); else { strap(across(e - 0.035), 8, at_[0], 0.9); if (st !== 'scifi') stroke(across(0.28), 3 * q, INK, 0.6); } g.restore(); };
  const greave = i => { const l = legs[i], u0 = Math.max(1.06, hemAt + 0.06), u1 = X.boot ? Math.min(1.82, X.boot + 0.06) : 1.82; if (u0 > u1 - 0.15) return; const c = i && VW < 0.5 ? fabric(mulC(ac[0], 0.85)) : ac, d = sub(l.ank, l.knee);
    const gr = u => Math.min(legR(u), lerp(0.054, 0.034, clamp(u - 1)) * S.legT + 0.016 * q), P = [sw([R4(onLeg(l, u0), gr(u0) + 0.008 * q), R4(onLeg(l, lerp(u0, u1, 0.35)), gr(lerp(u0, u1, 0.35)) + 0.010 * q), R4(onLeg(l, u1), gr(u1) + 0.006 * q)], 14)]; cloth(P, c, { sh: 0.03 });
    g.save(); clipTo(P); if (st === 'lamellar') for (const m of [-0.022, 0.022]) ln([add(add(onLeg(l, u0), VIEWD, 0.07), [m, 0, 0]), add(add(onLeg(l, u1), VIEWD, 0.05), [m, 0, 0])], 6, at_[0], 0.6); else ln([add(onLeg(l, u0), VIEWD, gr(u0)), add(onLeg(l, u1), VIEWD, gr(u1))], 3.4, st === 'scifi' ? at_[0] : c[2], 0.3); g.restore();
    { const p = onLeg(l, u1 - 0.03), n = nrm(cross(d, VIEWD)), R = gr(u1) + 0.006; strap([pt(add(p, n, R)), pt(add(add(p, VIEWD, R), nrm(d), 0.014)), pt(add(p, n, -R))], 8, at_[0], 0.9); } if (hemAt < 0.95) { const p = pj(add(onLeg(l, u0 - 0.04), VIEWD, legR(1) * 0.55)), r = px(0.040 * q * Math.sqrt(S.legT)); cloth([ell(p[0], p[1], r, r * 1.08)], c, { sh: 0.01, rw: 2.6 }); dot_(p, 3.6, at_[0], 2); } };
  const pauldron = (i, a) => { const c = i && VW < 0.5 ? fabric(mulC(ac[0], 0.85)) : ac, r = armR(0) * (1 + 0.1 * S.w), d = nrm(sub(a.el, a.sh)), big = st === 'leather' ? 1.2 : 1.42, top0 = add(a.sh, d, -0.012);
    const P = [rod(top0, add(a.sh, d, S.up * 0.34), r * big, r * big * 1.02)]; cloth(P, c, { sh: 0.028, rw: 4 });
    g.save(); clipTo(P); const across = (u, w, col) => { const p = at3(a.sh, a.el, u), n = nrm(cross(d, VIEWD)), R = r * big * 1.2; strap([pt(add(p, n, R)), pt(add(add(p, VIEWD, R), d, 0.022)), pt(add(p, n, -R))], w, col, 0.9); };
    if (st === 'lamellar') for (const u of [0.06, 0.18, 0.30]) across(u, 6, at_[0]); else { across(0.28, 11, at_[0]); if (st === 'plate' || st === 'gold') across(0.13, 3, c[2]); if (st === 'scifi') { dot_(pt(add(at3(a.sh, a.el, 0.08), VIEWD, r * big)), 7, at_[0]); } } g.restore(); };
  const bracer = (i, a) => { const c = i && VW < 0.5 ? fabric(mulC(ac[0], 0.85)) : ac, d = sub(a.wr, a.el); if (dot(nrm(d), VIEWD) > 0.8) return; const u0 = 1.34, u1 = 1.88, r0 = armR(u0) + 0.010, r1 = armR(u1) + 0.012;
    const P = [cyl(onArm(a, u0), onArm(a, u1), r0, r1)]; cloth(P, c, { sh: 0.016, rw: 3 });
    for (const u of [1.42, 1.80]) band(onArm(a, u), d, 0.006 * q, lerp(r0, r1, (u - u0) / (u1 - u0)) + 0.002, at_, { sh: 0.004 });
    if (st === 'scifi') dot_(pt(add(onArm(a, 1.6), VIEWD, r0)), 5, at_[0]); };
  // ---- space suit
  const suitRing = (i, p, d, r) => { const far = i && VW < 0.5; band(p, d, 0.030 * q, r + 0.010, far ? fabric(mulC(sc[0], 0.86)) : sc, { sh: 0.014, rw: 3 }); band(p, d, 0.009 * q, r + 0.013, far ? fabric(mulC(stc[0], 0.86)) : stc, { sh: 0.006, rw: 2 }); };
  const suitBox = () => { const c = zc(0.4), box_ = [[0.78, -0.075], [0.78, 0.075], [0.50, 0.07], [0.50, -0.07]].map(([u, m]) => [...E(u, c + m * q * (1 + 0.5 * S.w), PAD + 0.018), 1]); cloth([curve(box_)], fabric(mulC(sc[0], 0.8)), { sh: 0.012 }); [['#e8433f', -0.04], ['#f2c14e', 0], ['#38c070', 0.04]].forEach(([col, m]) => dot_(E(0.70, c + m * q, PAD + 0.026), 5.4, col, 2)); ln([X.front(0.57, c - 0.04 * q, PAD + 0.026), X.front(0.57, c + 0.04 * q, PAD + 0.026)], 5, stc[0], 0.8);
    strap([E(0.55, c - 0.07 * q, PAD + 0.008), E(0.30, c - S.rib.w * 0.6), E(0.22, -S.waist.w)], 8, sc[1]); clipBody(0.018, () => strap(ring(0.14, 0.02), 14, stc[0])); };

  // ---- collars, straps, things hung round the neck
  const ruff = () => { const c = fabric(wear.ruff === true ? '#fbf6ea' : wear.ruff), n = 15, R = 0.108 * q * (1 + 0.35 * S.w), o = []; for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, p = T(1.07 - 0.05 * Math.cos(t), R * 0.95 * Math.cos(t) + 0.012, R * Math.sin(t)); o.push([p, t]); }
    o.sort((a, b) => pj(a[0])[2] - pj(b[0])[2]); const P = o.map(([p]) => { const m = pj(p), r = px(0.040 * q); return ell(m[0], m[1], r, r * 0.82); }); cloth(P, c, { sh: 0.022, rw: 3.4 });
    for (const [p] of o.slice(6)) { const m = pt(p), a = pt(T(1.10, 0, 0)); stroke([[lerp(m[0], a[0], 0.55), lerp(m[1], a[1], 0.55)], [lerp(m[0], a[0], -0.15), lerp(m[1], a[1], -0.15)]], 3 * q, rgba(c[2], 0.75), 0.1); } };
  const furCollar = () => { const c = fabric(wear.furcollar === true ? '#c9b194' : wear.furcollar), w = S.shW * 1.05, o = [];
    for (let i = 0; i < 14; i++) { const t = i / 14 * Math.PI * 2, cs = Math.cos(t), sn = Math.sin(t), p = T(1.04 - 0.14 * Math.max(0, cs) - 0.04 * Math.abs(sn), cs * (S.rib.r + 0.02) * (cs > 0 ? 1 : 0.85) + 0.01, sn * w * 0.95); o.push([p, t]); }
    const P = o.map(([p]) => { const m = pj(p), r = px(0.058 * q * (1 + 0.3 * S.w)); return curve(spikes(9, 1.18, 0.92, m[0] % 7).map(([x, y], i) => [m[0] + x * r, m[1] + y * r, i & 1 ? 1 : 0])); }); cloth(P, c, { sh: 0.035, rw: 4 }); };
  const highCollar = () => { const c = fabric(wear.highcollar === true ? '#8a2036' : wear.highcollar), R = Math.max(S.shW * 1.15, S.R * 1.02), lift = 0.55 * S.R, V3 = (dy, f, z) => add(T(1.0, f, z), [0, dy, 0]), f = -0.075 * q;
    const P = [[...pt(V3(-0.06, f, R * 0.72)), 1], pt(V3(lift * 0.7, f - 0.05, R * 1.12)), [...pt(V3(lift * 1.55, f - 0.06, R * 1.22)), 1], pt(V3(lift * 0.95, f - 0.075, R * 0.5)), pt(V3(lift * 0.72, f - 0.08, 0)), pt(V3(lift * 0.95, f - 0.075, -R * 0.5)), [...pt(V3(lift * 1.55, f - 0.06, -R * 1.22)), 1], pt(V3(lift * 0.7, f - 0.05, -R * 1.12)), [...pt(V3(-0.06, f, -R * 0.72)), 1]];
    cloth([curve(P)], c, { sh: 0.04, rw: 4.6 });
    g.save(); clipTo([curve(P)]); const inner = fabric(wear.highcollarLining || mulC(c[0], 0.55)); g.fillStyle = inner[0]; g.fill(curve(P.map(([x, y]) => { const m = pt(V3(0, f - 0.05, 0)); return [lerp(m[0], x, 0.76), lerp(m[1], y, 0.76)]; }))); g.restore(); };
  const sash = () => { const c = fabric(wear.sash), P = ring(0.17, 0.014 + (ro ? 0.02 : 0) + (has('chest') ? 0.012 : 0)), k = X.ring(0.17, (lerp(52, 30, VW)) * D, 0.03 + (ro ? 0.02 : 0)) || T(0.17, 0.1, 0.05);
    const a = pt(k); for (const [dx, long] of [[-0.03, 0.34], [0.045, 0.27]]) { const m = [a[0] + px(dx * 0.5 - flow * 0.07), a[1] + px(long * S.h * 0.5)], e = [a[0] + px(dx - flow * 0.19), Math.min(-12 * q, a[1] + px(long * S.h * (1 - 0.12 * Math.abs(flow))))], w = px(0.030 * q); cloth([curve([[a[0] - w * 0.5, a[1], 1], [a[0] + w * 0.5, a[1], 1], [m[0] + w, m[1]], [e[0] + w * 1.15, e[1], 1], [e[0] - w * 1.15, e[1] + 10 * q, 1], [m[0] - w, m[1]]])], c, { sh: 0.012 }); }
    clipBody(0.018 + (ro ? 0.02 : 0) + (has('chest') ? 0.012 : 0), () => { strap(P, 34, c[0], 0.96); stroke(P, 4 * q, rgba(c[2], 0.6), 0.2); }); cloth([ell(a[0], a[1], px(0.034 * q), px(0.030 * q))], c, { sh: 0.01 }); };
  const bandolier = () => { const c = fabric(wear.bandolier), m = zc(0.3), P = [pt(T(1.22, -0.02, S.shW * 0.62)), pt(T(1.04, 0.03, S.shW * 0.55)), E(0.84, m + S.rib.w * 0.7), E(0.56, m), E(0.34, m - S.rib.w * 0.9), E(0.20, -S.waist.w - S.waist.r * 0.5)];
    g.save(); clipTo(inflate(0.02 + (has('chest') ? 0.012 : 0))); strap(P, 34, c[0], 0.97); for (const u of [1.6, 2.5, 3.4, 4.3]) { const j = Math.floor(u), t = u - j, x = lerp(P[j][0], P[j + 1][0], t), y = lerp(P[j][1], P[j + 1][1], t), a = Math.atan2(P[j + 1][1] - P[j][1], P[j + 1][0] - P[j][0]) - Math.PI / 2, co = Math.cos(a), si = Math.sin(a), Q = [[-13, -18], [13, -18], [14, 17], [-14, 17]].map(([dx, dy]) => [x + (dx * co - dy * si) * q, y + (dx * si + dy * co) * q]); cloth([curve(Q.map(v => [...v, 0]))], fabric(mixC(c[0], '#ffd890', 0.25)), { sh: 0.006, rw: 2 }); dot_([x, y], 3, '#ffcf6b', 2); } g.restore(); };
  const chain = (col, low, spread) => { const P = [pt(T(1.08, 0.03, spread)), E(0.90, zc(0.4) + spread * 0.62), E(low, zc(0.4)), E(0.90, zc(0.4) - spread * 0.62), pt(T(1.08, 0.03, -spread))]; strap(P, 6, col, 0.96); return P[2]; };
  const pendant = () => { const p = wear.pendant === true ? {} : typeof wear.pendant === 'string' ? { color: wear.pendant } : wear.pendant, m = chain(p.chain || '#d8a038', 0.66, 0.085 * q), r = px(0.042 * q * (1 + 0.2 * S.w)); if (p.shape && EMBLEMS[p.shape]) symbol(p.shape, m[0], m[1] + r * 0.6, r * lerp(0.85, 1, VW), r, p.color || '#38c0d0', '#2a2438'); else { dot_([m[0], m[1] + r * 0.4], 17, p.color || '#38c0d0', 3.4); g.fillStyle = 'rgba(255,255,255,.75)'; g.fill(ell(m[0] - 5 * q, m[1] + r * 0.4 - 6 * q, 4.6 * q, 4.6 * q)); } };
  const lanyard = () => { const col = wear.lanyard, m = chain(col, 0.52, 0.085 * q), w = px(0.040 * q), h = px(0.056 * q); cloth([curve([[m[0] - w, m[1], 1], [m[0] + w, m[1], 1], [m[0] + w, m[1] + h * 1.8, 1], [m[0] - w, m[1] + h * 1.8, 1]])], fabric('#fbf6ea'), { sh: 0.008, rw: 2 }); g.fillStyle = col; g.fill(ell(m[0], m[1] + h * 0.6, w * 0.42, w * 0.42)); for (const y of [1.15, 1.45]) stroke([[m[0] - w * 0.65, m[1] + h * y], [m[0] + w * 0.65, m[1] + h * y]], 3.4 * q, '#8a86a0', 0.8); };
  const stetho = () => { const c = '#3a4060', n = 0.082 * q, L = [pt(T(1.10, -0.02, n)), E(0.96, zc(0.4) + 0.085 * q), E(0.74, zc(0.4) + 0.075 * q), E(0.58, zc(0.4) + 0.04 * q)], R = [pt(T(1.10, -0.02, -n)), E(0.96, zc(0.4) - 0.075 * q), E(0.82, zc(0.4) - 0.065 * q)]; strap(R, 8, c, 0.95); strap(L, 8, c, 0.95); dot_(R[2], 8, '#c8d0e0', 3); dot_(L[3], 17, '#c8d0e0', 3.6); dot_(L[3], 7, '#8c98b0', 2); };
  const medal = () => { const m = E(top && top.emblem ? 0.90 : 0.76, zc(0.75) + 0.02 * q), w = 19 * q; cloth([curve([[m[0] - w, m[1] - w, 1], [m[0] + w, m[1] - w, 1], [m[0] + w * 0.55, m[1] + w * 1.2, 1], [m[0] - w * 0.55, m[1] + w * 1.2, 1]])], fabric('#c8324a'), { sh: 0.006, rw: 2 }); stroke([[m[0], m[1] - w * 0.8], [m[0], m[1] + w]], 8 * q, '#fbf6ea', 0.95); cloth([ell(m[0], m[1] + w * 2.1, w * 1.15, w * 1.15)], fabric('#f2c14e'), { sh: 0.006, rw: 2 }); g.fillStyle = '#b87a24'; g.fill(flat(spikes(5, 1, 0.45), m[0], m[1] + w * 2.1, w * 0.72)); };
  const badge = () => { const m = E(top && top.emblem ? 0.88 : 0.74, zc(wear.medal ? 0.05 : 0.8) - (wear.medal ? 0.05 * q : 0)), r = px(0.040 * q); if (wear.badge === 'shield') { symbol('shield', m[0], m[1], r * lerp(0.85, 1, VW), r * 1.1, '#f2c14e', INK); g.fillStyle = '#8a5a24'; g.fill(flat(spikes(5, 1, 0.45), m[0], m[1] - r * 0.1, r * 0.5)); } else symbol('star', m[0], m[1], r * 1.15 * lerp(0.85, 1, VW), r * 1.15, '#f2c14e', INK); };
  const emblem = () => { const e = typeof top.emblem === 'string' ? { type: top.emblem } : top.emblem, m = E(0.67, zc(0.62), PAD), r = px(0.060 * q * (1 + 0.4 * S.w) * (e.size || 1)), sx = lerp(0.80, 1, VW), back = e.back === true ? 'disc' : e.back, bc = e.backColor || (back ? '#fbf6ea' : (top.color || '#e8e0d0'));
    g.save(); clipTo(inflate(0.008 + (has('chest') ? 0.022 : 0) + (ro ? 0.016 : 0))); if (back) cloth([back === 'shield' ? flat(SHIELD, m[0], m[1] + r * 0.1, r * 1.5 * sx, r * 1.55) : ell(m[0], m[1], r * 1.45 * sx, r * 1.45)], fabric(bc), { sh: 0.008, rw: 3 });
    const z = back === 'shield' ? 0.85 : 0.98; symbol(e.type, m[0], m[1], r * z * sx, r * z, e.color || '#f2c14e', bc); g.restore(); };
  // ---- ribs, bandages and patches on the trunk
  const ribs = () => { const c = zc(0.3); g.save(); X.clip(); const line = (P, w) => { stroke(P, (w + 5) * q, INK, 0.7); stroke(P, w * q, bone, 0.7); };
    line([E(0.98, c, 0.006), E(0.66, c, 0.006), E(0.34, c * 0.7, 0.006), E(0.12, c * 0.5, 0.006)], 11);
    for (const [u, w] of [[0.84, 1.15], [0.68, 1.2], [0.52, 0.95]]) for (const m of [-1, 1]) line([E(u, c, 0.006), E(u + 0.015, c + m * S.rib.w * w * 0.6, 0.006), E(u - 0.085, c + m * S.rib.w * w * 1.35, 0.006)], 10);
    line([E(0.17, c * 0.5 - S.hipW, 0.006), E(0.08, c * 0.5 - S.hipW * 0.5, 0.006), E(0.06, c * 0.5, 0.006), E(0.08, c * 0.5 + S.hipW * 0.5, 0.006), E(0.17, c * 0.5 + S.hipW, 0.006)], 13); g.restore(); };
  const wrapBody = () => { g.save(); X.clip(); [0.95, 0.77, 0.6, 0.43, 0.26, 0.08].forEach((u, i) => { const t = i & 1 ? 0.05 : -0.05, L = [], R = ring(u, 0.012, -90, 170, 10); R.forEach((p, j) => L.push([p[0], p[1] + px(t * (j / (R.length - 1) - 0.5))])); if (L.length > 2) bandage(L, (i % 3 ? 13 : 9) * q); }); bandage([E(0.98, zc(0.3) + S.rib.w), E(0.7, zc(0.3)), E(0.48, -S.rib.w)], 10 * q); g.restore();
    const k = X.ring(0.12, lerp(70, 40, VW) * D, 0.03) || T(0.12, 0.1, 0.05), a = pt(k), sway_ = -flow * 0.2; bandage([a, [a[0] + px(0.02 + sway_ * 0.4), a[1] + px(0.10 * S.h)], [a[0] + px(-0.02 + sway_), a[1] + px(0.19 * S.h)], [a[0] + px(0.015 + sway_ * 1.6), a[1] + px(0.27 * S.h)]], 9 * q); };
  const patches = () => { g.save(); X.clip(); patchAt(E(0.66, zc(0.95)), px(0.036 * q), 0.25); patchAt(E(0.28, zc(0.1) - 0.07 * q), px(0.030 * q), -0.3); g.restore(); };

  // ---- the hooks
  const base = Object.assign({}, G), sg = (wear.drape || wear.beads || (lg && lg.type === 'dhoti')) && sageWear(X, wear, { q, pt, px, ring, E, inflate, onLeg, onArm, armD, armR, dot_, flow, poly, trousers: G.trouser, hull: G.hull });
  const nd = (wear.sari || wear.dupatta || wear.bangles) && indiaWear(X, wear, { q, pt, px, ring, E, inflate, onLeg, onArm, armD, armR, hull: G.hull, len2: lg ? (lg.length === undefined ? 1.85 : lg.length) : 0 });
  if (sg) { G.leg = i => { base.leg(i); if (i && lg && lg.type === 'dhoti' && VW < 0.5) sg.folds(1); }; G.body = () => { sg.body(base.body); sg.waist(); }; }
  if (ro) Object.assign(G, { sleeve: Gs.sleeve, sleeveOpen: Gs.sleeveOpen, sleeveMouth: Gs.sleeveMouth, sleeveFore: Gs.sleeveFore });
  G.back = () => {
    if (su && su.pack !== false) { const f = -S.rib.r - 0.085 * S.h, w = 0.12 * S.h, bx = (list, col, r) => cloth([wrap(list.flatMap(([u, x]) => [1, -1].map(m => R4(add(T(u, x, m * w * 0.75), [-flow * 0.015, 0, 0]), r))))], col, { sh: 0.045 }); const pc = fabric(mulC(sc[0], 0.9)); bx([[1.12, f], [0.36, f]], pc, 0.075 * S.h); bx([[0.96, f - 0.055 * S.h], [0.60, f - 0.055 * S.h]], stc, 0.032 * S.h); const a = pt(T(1.28, f + 0.02, -w * 0.4)), b = pt(T(1.50, f - 0.01, -w * 0.4)); strap([a, b], 7, pc[1], 0.9); dot_(b, 9, stc[0], 3); }
    if (open) cloth([G.hull(0, 0.045 * S.h * (1 + (ro.flare === undefined ? 0.4 : ro.flare)), rl, 0.01)], fabric(mulC(rc[0], 0.62)), { sh: 0.03 });
    if (nd) nd.back();
    base.back();
    if (wear.highcollar) highCollar(); };
  const bell = ro ? (ro.bell === undefined ? (rl > 1.2 ? 1 : 0) : ro.bell) : (top && top.bell) || 0, slc = bell && fabric((ro ? ro.color : top.color) || '#4a3a7a');
  const drape = (i, a) => { if (!bell || slv < 1.3) return; const d = nrm(sub(a.wr, a.el)), down = add([0, -1, 0], d, d[1]), k = len(down); if (k < 0.25) return; const e = onArm(a, Math.min(slv, 1.9) - 0.04), mid_ = onArm(a, 1.3), r = 0.0245 * S.armT + 0.018 + bell * 0.022 * S.armT, hang = nrm(down), drop = k * bell * 0.085 * S.h, low = add(e, hang, r + drop); low[1] = Math.max(low[1], 0.015);
    const P = [...disc(e, d, r), pt(mid_), pt(add(low, d, -0.045 * S.h)), pt(low)]; cloth([hullOf(P)], i && VW < 0.5 ? fabric(mulC(slc[0], 0.9)) : slc, { sh: 0.035 }); const t = ro ? rt : null; if (t) strap([pt(add(e, hang, r * 0.9)), pt(low)], 7, t[0], 0.9); };
  G.sleeveOver = (i, a) => { drape(i, a); (ro ? Gs : base).sleeveOver(i, a);
    if (su) { suitRing(i, at3(a.sh, a.el, 0.10), sub(a.el, a.sh), armR(0.1)); suitRing(i, a.el, sub(a.wr, a.sh), armR(1)); }
    if (has('shoulders')) pauldron(i, a); };
  G.armOver = (i, a) => { const d = sub(a.wr, a.el), toward = dot(nrm(d), VIEWD) > 0.8;
    if (bone) { g.save(); clipTo(sleeveP(a, sleeveR(), Math.max(slv, 1.7))); boneLine(at3(a.sh, a.el, 0.16), at3(a.sh, a.el, 0.84)); boneLine(at3(a.el, a.wr, 0.18), at3(a.el, a.wr, 0.80)); g.restore(); }
    if (wraps) { wind(u => onArm(a, u), u => armD(a, u), armR, 0.3, 0.95, i); wind(u => onArm(a, u), u => armD(a, u), armR, 1.1, 1.88, i + 1); if (!i) { const p = pt(at3(a.el, a.wr, 0.35)), s = -flow * 0.14; bandage([p, [p[0] + px(s * 0.5 - 0.01), p[1] + px(0.08 * q)], [p[0] + px(s - 0.035), p[1] + px(0.15 * q)]], 8 * q); } }
    if (patch && !i && slv > 0.8) patchAt(pt(add(a.el, VIEWD, armR(1))), px(0.024 * q), 0.4);
    if (su && !toward) suitRing(i, at3(a.el, a.wr, 0.80), d, armR(1.8));
    if (sg) { sg.limb(i, a); if (!a.extra) sg.shoulder(i, a); } if (nd) { nd.wrist(i, a); if (!a.extra) nd.shoulder(i, a); }
    if (has('bracers')) bracer(i, a);
    if (fur && !toward) tuft(at3(a.el, a.wr, 0.82), d, armR(1.82) + 0.009, i && VW < 0.5 ? fabric(mulC(fur[0], 0.85)) : fur, 1.1);
    if (i && VW < 0.5) return; };
  G.legOver = i => { const l = legs[i], u0 = hemAt ? hemAt + 0.08 : 0;
    if (bone && u0 < 1.6) { g.save(); clipTo([sw([R4(l.hip, legR(0)), R4(l.knee, legR(1)), R4(l.ank, legR(1.9))], 16)]); if (u0 < 0.4) boneLine(onLeg(l, 0.22), onLeg(l, 0.86)); if (u0 < 1.2) boneLine(onLeg(l, 1.14), onLeg(l, 1.80)); g.restore(); }
    if (wraps) wind(u => onLeg(l, u), u => legD(l, u), legR, Math.max(0.25, u0), 1.85, i);
    if (patch && !i && u0 < 0.8 && trou > 1) patchAt(pt(add(l.knee, VIEWD, legR(1))), px(0.032 * q), -0.25);
    if (su) { if (u0 < 1) suitRing(i, l.knee, sub(l.ank, l.hip), legR(1)); suitRing(i, onLeg(l, 1.82), sub(l.ank, l.knee), legR(1.82)); }
    if (has('tassets')) tasset(i);
    if (has('greaves') && u0 < 1.6) greave(i);
    if (fur && u0 < 1.5) tuft(onLeg(l, 1.6), sub(l.ank, l.knee), legR(1.6) + 0.012, i && VW < 0.5 ? fabric(mulC(fur[0], 0.85)) : fur, 1.1); };
  G.over = () => {
    if (ro) robe(); if (toga) togaDraw(); if (kim) kimono(); if (sg) sg.over(); if (nd) nd.over();
    base.over();
    if (bone) ribs(); if (wraps) wrapBody(); if (patch) patches();
    if (su) suitBox();
    if (has('chest')) chestPlate(); if (has('belt')) beltArmour();
    if (wear.sash) sash(); if (wear.bandolier) bandolier();
    if (top && top.emblem) emblem();
    if (wear.lanyard) lanyard(); if (wear.stethoscope) stetho(); if (wear.pendant) pendant(); if (wear.medal) medal(); if (wear.badge) badge(); };
  G.scarf = () => { base.scarf();
    if (su) { const P = [-40, -10, 20, 50, 80, 110, 145].map(v => { const t = (v - 54.5 * VW) * D; return pt(T(1.10 - 0.055 * Math.cos(t), 0.10 * q * Math.cos(t), 0.11 * q * (1 + 0.3 * S.w) * Math.sin(t))); }); strap(P, 30, sc[0], 0.8); strap(P, 8, stc[0], 0.8); }
    if (fur) tuft(T(1.02, 0.03, 0), sub(T(0.8, 0, 0), T(1, 0, 0)), 0.082 * q * (1 + 0.5 * S.w), fur, 0.75);
    if (wear.ruff) ruff(); if (wear.furcollar) furCollar(); };
  return DV_WEAR.some(k => wear[k]) ? divineWear(X, wear, G, { q, px, E, onLeg, onArm, inflate, ring }) : G;
}
// ===== 7-gear.js =====
// Gear and other bodies: wings, tails, things held or slung on the back, machine bodies, fish, smoke and ghost lower bodies.
// Everything here runs only when its field is present in `wear` (docs/PEOPLE.md). Pictures are drawn through M(u, v): v runs along the thing, u away from the body.
const GEAR_WOOD = '#8a5a34', GEAR_STEEL = '#c6d2de', GEAR_GOLD = '#f2b63c';
const GEAR_WINGS = ['angel', 'bat', 'fairy', 'mech'], GEAR_TAILS = ['cat', 'wolf', 'fox', 'devil', 'dragon', 'monkey'], GEAR_BACK = ['sword', 'katana', 'shield', 'axe', 'bow', 'guitar', 'surfboard', 'jetpack', 'quiver'];
// how each thing is carried. plant: stands on the ground, len = its length; up: upright in the fist; low: hangs from the fist; arm: on the forearm; under: under the arm
// far / near = lean in degrees away from upright, forward (near leans more, so that it passes in front of the chest and not over the face). All lengths are for a 1.75 m person.
const GEAR_HOLD = {
  staff: { how: 'plant', len: 1.74, c: GEAR_WOOD }, trident: { how: 'plant', len: 1.84, c: GEAR_GOLD }, spear: { how: 'plant', len: 1.90, c: GEAR_WOOD }, scythe: { how: 'plant', len: 1.80, c: GEAR_WOOD }, crook: { how: 'plant', len: 1.72, c: GEAR_WOOD }, broom: { how: 'plant', len: 1.50, c: GEAR_WOOD }, pole: { how: 'plant', len: 1.70, c: '#c9964a' },
  wand: { how: 'up', far: 22, near: 50, c: '#5a3a2c' }, sword: { how: 'up', far: 16, near: 62, c: '#7a4a2b' }, katana: { how: 'up', far: 16, near: 62, c: '#2f3350' }, hammer: { how: 'up', far: 12, near: 58, c: '#8f9db0' }, axe: { how: 'up', far: 12, near: 58, c: GEAR_WOOD }, torch: { how: 'up', far: 12, near: 48, c: GEAR_WOOD }, bolt: { how: 'up', far: 16, near: 28, c: '#ffd23e' },
  magnifier: { how: 'up', far: 14, near: 34, c: '#6b3b2c' }, book: { how: 'up', far: 8, near: 14, c: '#b8433f' }, mic: { how: 'up', far: 10, near: 26, c: '#3a3550' }, clipboard: { how: 'up', far: 8, near: 14, c: '#a8713f' }, coffee: { how: 'up', far: 0, near: 0, c: '#c98a4b' }, flask: { how: 'up', far: 0, near: 0, c: '#5fd08a' },
  bow: { how: 'low', far: 8, near: 52, drop: 0.60, c: GEAR_WOOD }, guitar: { how: 'low', far: -8, near: -14, drop: 0.80, c: '#d9813a' }, lantern: { how: 'low', far: 0, near: 0, plumb: 1, c: '#4a4458' }, kettle: { how: 'low', far: 0, near: 0, plumb: 1, c: '#b9c4d0' }, shield: { how: 'arm', c: '#c8463f' }, skateboard: { how: 'under', c: '#e8623f' } };
specOf.gear = { wings: GEAR_WINGS, tail: GEAR_TAILS, back: GEAR_BACK, hold: Object.keys(GEAR_HOLD), lower: ['legs', 'fish', 'smoke', 'ghost'] };   // the names, for tools/skincheck.cjs
const gearIs = v => typeof v === 'string' ? { type: v } : v, gearObj = v => typeof v === 'string' ? { color: v } : v === true ? {} : v;
function gearWear(w) {   // the clothes as written, plus what the gear needs; untouched when there is none
  if (!(w.wings || w.tail || w.back || w.hold || w.machine || w.scales || (w.lower && w.lower !== 'legs'))) return w;
  const o = Object.assign({}, w, { gear_: true, lower: w.lower === 'legs' ? undefined : w.lower }); for (const k of ['wings', 'tail', 'back', 'hold']) if (o[k]) o[k] = gearIs(o[k]);
  if (o.machine) o.machine = Object.assign({ color: '#9fb2c4', joint: '#4c5570', trim: '#6fe0e8' }, gearObj(o.machine)); if (o.lower) o.legs = undefined;
  // `cane` tells the performer that a hand is taken: the far arm stays out of two-handed gestures, and the thing is put away while a box is carried
  if (o.hold) { if (o.cane) o.hold = Object.assign({}, o.hold, { hand: 'near' }); else o.cane = { gear: 1 }; }
  return o;
}
// ---------- which hand has the thing, 0..1 each: a busy hand passes it to the other one; if both are busy it is put away
function gearHands(smp, pose, wear, up) {
  const H = wear.hold, K = GEAR_HOLD[H.type], gs = pose.gest || {}, gb = pose.grab || {}, A = pose.arms, dg = s => (A[s].shoulder || 0) / D, eb = s => (A[s].elbow || 0) / D, n = dg('near'), f = dg('far'), lo = Math.min(n, f);
  const stoop = smooth((Math.atan2(up[0], up[1]) / D - 26) / 14), both = Math.max(gs.cross || 0, gs.palms || 0, H.type === 'bow' ? gs.lotus || 0 : 0, gs.flute || 0, ...['near', 'far'].map(s => gb[s] && gb[s].off > 0.13 ? smooth(gb[s].w * 2) : 0),   // arms round somebody
     wear.cane ? 0 : 1, smooth((lo - 42) / 14) * Math.max(1 - smooth((Math.max(n, f) - 122) / 14), smooth((Math.min(eb('near'), eb('far')) - 95) / 20)), 1 - smooth((up[1] - 0.18) / 0.2)), held = s => smp.held && (smp.held.hand === s || smp.held.carry) ? 1 : 0;
  const busy = { near: Math.max(both, held('near'), gb.near ? gb.near.w : 0, smooth((n - 44) / 14), stoop, gs.mouth || 0, gs.top || 0, gs.face || 0, (gs.in || 0) * smooth((eb('near') - 30) / 30)), far: Math.max(both, held('far'), gb.far ? gb.far.w : 0, gs.face || 0, (gs.in || 0) * Math.max(smooth(f / 12), K.how === 'plant' ? 0 : smooth((eb('far') - 40) / 30))) };
  if (K.both) return [busy.near, busy.far].map(b => 1 - smooth((b - 0.25) / 0.4));
  const main = H.hand || (/^(shield|skateboard)$/.test(H.type) ? 'near' : 'far'), alt = main === 'near' ? 'far' : 'near', off = b => 1 - smooth((b - 0.25) / 0.4), w = { near: 0, far: 0 };
  w[main] = off(busy[main]); if (K.how !== 'plant' || main === 'near') w[alt] = smooth((busy[main] - 0.55) / 0.35) * off(busy[alt]);
  return [w.near, w.far];
}
const gearPace = (S, legs) => { const [a, b] = legs, dx = (a.ank[0] - b.ank[0]) / S.leg, up = Math.max(a.ank[1], b.ank[1]) - S.ank; return { beat: clamp(dx / 0.55, -1, 1), mv: smooth((Math.hypot(dx / 0.3, up / (0.10 * S.leg)) - 0.55) / 0.5) }; };
// ---------- the arm that carries: where the hand goes, how the wrist lies, and the thing's place in space
function gearGrip(a, i, w, X) {   // a: { shP, el, wr, hand, dev, turn }
  const { S, legs, up, wear, smp, pose, headC } = X, H = wear.hold, K = GEAR_HOLD[H.type]; if (K.how === 'own') return ownGrip(a, i, w, X, K, H); const s = i ? -1 : 1, z = S.h, sd = i ? 'far' : 'near', run = X.pace.mv * smooth(((pose.arms[sd].elbow || 0) / D - 52) / 26), up0 = smooth(((pose.arms[sd].shoulder || 0) / D - 46) / 18), lifts = K.how === 'plant' || K.near > 40 && K.how === 'up', raise = lifts ? up0 : 0, lean = Math.max(0, Math.atan2(up[0], up[1]) / D);
  const lu = S.up, lf = S.fo, mx = (lu + lf) * 0.985, side = s * lerp(S.shW * 1.08, Math.max(S.shW * 1.35, S.R * 1.32), VW), belly = S.waist.f + S.waist.r + 0.05 * S.belly, wide = smooth((S.w - 0.25) / 0.4);
  let { el, wr } = a; const sh = a.shP, low0 = ({ under: 0.20, arm: 0.27, up: i ? 0.40 : 0.24, low: K.plumb ? i ? 0.52 : 0.36 : 0.12 }[K.how] || 0) * z, put = p => { if (!smp.airborne && low0 && p[1] < low0) p = [p[0], lerp(p[1], low0, w), p[2]]; const l = len(sub(p, sh)); if (l > mx) p = at3(sh, p, mx / l); wr = p; el = ik3(sh, wr, lu, lf, at3([-1, -0.55, s * 0.25], [-0.5, -1, s * (K.how === 'plant' ? 0.7 : -0.1)], VW)); };
  const hp = mixH(Object.assign({}, H3.relax, a.hand), K.pose ? ARMH[K.pose] : H3.fist, smooth(w * 1.6)); let turn = lerp(a.turn, 4, w), dev = a.dev;
  const frame = () => handFrame(el, wr, i, { turn: hp.turn + turn, flex: hp.flex, dev }), grip = F => F.o.map((v, k) => v + S.hand * (0.085 * F.x[k] + 0.026 * F.z[k])), aim = (tilt, q) => { const f = sub(wr, el), d = clamp(wrapPi(-tilt * D - Math.atan2(f[1], f[0])) / D, -64, 64); dev = lerp(a.dev, d, q); };
  const out = { how: K.how, i, w };
  if (K.how === 'under') {   // the arm hangs over the board and the fingers hold its lower edge
    put(at3(wr, add(sh, [0.03 * z, -(lu + lf) * 0.93, s * (0.05 * z + 0.05 * wide)]), w * lerp(0.75, 0.97, up0))); dev = lerp(a.dev, 0, w); const F = frame(), G = grip(F); return Object.assign(out, { el, wr, hand: hp, dev, turn, G, base: add(G, [0.03 * z, 0.075 * z, -s * 0.030 * z]) });
  }
  if (K.how === 'plant') {
    const Lg = K.len * z, on = w * (1 - raise) * (smp.airborne ? 0 : 1), ft = legs[0], lift = Math.max(0, ft.ank[1] - S.ank * 1.02), off0 = (i ? 0.26 : lerp(0.44, 0.2, VW)) * z + (i ? 0.05 : 0.10) * wide, zz = side + s * 0.04 * z, x0 = sh[0] * 0.35 + X.root[0] * 0.65;
    const hc = headC[1], clear = (headC[0] + (1.24 * S.R + zz * sP) / Math.max(0.35, kF)) * (1 - VW) - 9 * VW, off = Math.max(off0, Math.min(off0 + (0.16 + 0.40 * smooth((lean - 18) / 20)) * z, clear - x0)), tx = lerp(x0 + off, ft.ank[0] + off, X.pace.mv * (1 - run) * (i ? 1 : 0.6)), tip = [tx, lerp(0.006 + Math.min(0.05, lift * 0.5), 0.15 * z, run), zz], hx = lerp(x0 + off, tx, 0.42) + 0.10 * z * run, hy = Math.min(sh[1] - lerp(0.20, 0.27, run) * z, Lg * 0.86), G0 = [hx + 0.02 * z, hy, zz], tilt = Math.atan2(G0[0] - tip[0], G0[1] - tip[1]) / D;
    const keep = wr; put(at3(keep, G0, on)); for (let n = 0; n < 3; n++) { aim(lerp(14, tilt, on), w); const g0 = grip(frame()); if (on > 0) put(at3(keep, add(wr, sub(G0, g0)), on)); } aim(lerp(14, tilt, on), w);
    if (on > 0.5 && lean < 24 && VW < 0.5) { const g1 = grip(frame()), r = (hc - tip[1]) / Math.max(0.2, g1[1] - tip[1]), xh = lerp(tip[0], g1[0], r); if (r > 1.1 && xh < clear) tip[0] -= Math.min(0.32 * z, (clear - xh) / (r - 1)); }
    const F = frame(), G = grip(F), low = add(G, nrm([F.y[0], F.y[1], lerp(F.y[2], s * 0.16, VW)]), -0.46 * Lg), foot2 = at3(low, tip, on), d = nrm(sub(G, foot2)); return Object.assign(out, { el, wr, hand: hp, dev, turn, G, base: foot2, top: add(foot2, d, Lg) });
  }
  const arm = K.how === 'arm', low = K.how === 'low', tx = Math.max((low ? 0.17 : 0.25) * z, i ? 0 : belly * 0.92 + 0.05 * z), ty = low ? -Math.max(0.30, Math.min(0.40, (sh[1] / z - (K.drop || 0) - 0.05))) * z : arm ? -0.27 * z : -0.29 * z, hold = w * (1 - raise) * lerp(lerp(0.72, 0.9, VW), 0.96, Math.max((pose.gest && pose.gest.hips) || 0, lifts ? 0 : up0));
  put(at3(wr, [sh[0] + tx * lerp(1, 0.7, VW), sh[1] + ty, arm ? lerp(sh[2], side, VW) : side + s * 0.09 * z * VW], hold));
  const tilt = (K[sd] || 0) + (K.how === 'up' ? Math.max(0, lean - 16) * (K.near > 30 ? 1.1 + 2.0 * smooth((lean - 18) / 18) : 0.4) : 0) + (K.how === 'up' && K.near > 40 ? 10 * run : 0); aim(tilt * lerp(1, 0.35, VW), w);
  // a long thing that would reach into the floor (sitting) is laid slanting
  let F = frame(), G = grip(F), ax = K.plumb ? [0, 1, 0] : F.y, fit = 0; if (K.drop && !smp.airborne && G[1] - 0.03 * z < K.drop * z * Math.max(0.2, ax[1])) { fit = Math.acos(clamp((G[1] - 0.03 * z) / (K.drop * z), 0.1, 1)) * (K[sd] < 0 ? -1 : 1); aim(fit / D, w); F = frame(); G = grip(F); ax = [Math.sin(fit), Math.cos(fit), 0]; } return Object.assign(out, { el, wr, hand: hp, dev, turn, G, base: G, top: add(G, ax, 0.4 * z), fit, fore: at3(el, wr, 0.62) });
}
// ---------- pictures of things
const gearM = (o, a, b, k, flip = 1) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, v = [dx / l, dy / l], n = [-v[1] * flip, v[0] * flip], M = (u, t) => [o[0] + (n[0] * u + v[0] * t) * k, o[1] + (n[1] * u + v[1] * t) * k]; M.k = k; return M; };   // u > 0 lies on the right when the thing points up
const gearRod = (M, P) => limb(P.map(([u, v, r]) => [...M(u, v), r * M.k * (M.fat || 1)]), Math.max(8, P.length * 5)), gearShape = (M, P) => curve(P.map(([u, v, c]) => [...M(u, v), c || 0])), gearBall = (M, u, v, r) => { const p = M(u, v); return ell(p[0], p[1], r * M.k, r * M.k); };
const gearInk = (M, P, w, c, t = 0.15) => stroke(P.map(([u, v]) => M(u, v)), w * M.k, c, t), gearFill = (p, c) => { g.fillStyle = c; g.fill(p); };
const gearGlint = (M, u, v, r) => gearFill(gearBall(M, u, v, r), 'rgba(255,255,255,.85)');
const gearFlame = (M, v0, k) => { const f = (q, c, o) => cloth([gearShape(M, [[0, v0 - 0.02 * k], [0.055 * q, v0 + 0.03 * k], [0.05 * q, v0 + 0.09 * k * q], [0.03 * q, v0 + 0.12 * k * q], [0.012 * q, v0 + 0.21 * k * q, 1], [-0.02 * q, v0 + 0.14 * k * q], [-0.052 * q, v0 + 0.08 * k * q], [-0.05 * q, v0 + 0.02 * k]])], fabric(c), o); f(1, '#f5823a', { sh: 0.012, rw: 3 }); f(0.6, '#ffd95a', { sh: 0, rw: 2, x: { lw: 0 } }); };
const GEAR_ART = {
  pole(M, c, o) { const L = o.len; cloth([gearRod(M, [[0, 0, 0.014], [0.004, L * 0.3, 0.015], [-0.004, L * 0.7, 0.015], [0, L, 0.014]])], c, { sh: 0.010, rw: 3 }); for (const v of [0.10, 0.27, 0.44, 0.74, 0.90]) gearInk(M, [[-0.016, L * v], [0, L * v - 0.004], [0.016, L * v]], 0.007, rgba(c[2], 0.9), 0.9); },
  staff(M, c, o) { const L = o.len, gem = fabric(o.gem || '#6fd6e0'); cloth([gearRod(M, [[0, 0, 0.014], [0.006, L * 0.3, 0.015], [-0.005, L * 0.6, 0.016], [0, L - 0.20, 0.019], [0, L - 0.13, 0.024]]), gearRod(M, [[0, L - 0.15, 0.018], [0.06, L - 0.10, 0.016], [0.062, L - 0.02, 0.013], [0.035, L + 0.045, 0.006]]), gearRod(M, [[0, L - 0.15, 0.018], [-0.06, L - 0.10, 0.016], [-0.062, L - 0.02, 0.013], [-0.035, L + 0.045, 0.006]])], c, { sh: 0.010, rw: 3 }); cloth([gearBall(M, 0, L - 0.055, 0.044)], gem, { sh: 0.016, rw: 3 }); gearGlint(M, 0.014, L - 0.04, 0.009); gearInk(M, [[-0.004, L * 0.62], [0.004, L * 0.70], [-0.004, L * 0.78]], 0.006, rgba(c[2], 0.7)); },
  trident(M, c, o) { const L = o.len, pr = m => gearRod(M, [[0, L - 0.33, 0.015], [m * 0.075, L - 0.31, 0.015], [m * 0.105, L - 0.23, 0.015], [m * 0.100, L - 0.12, 0.013], [m * 0.098, L - 0.02, 0.003]]); cloth([gearRod(M, [[0, 0, 0.013], [0, L - 0.32, 0.015]]), pr(1), pr(-1), gearRod(M, [[0, L - 0.36, 0.017], [0, L - 0.14, 0.015], [0, L + 0.03, 0.003]])], c, { sh: 0.010, rw: 3 }); cloth([gearRod(M, [[-0.022, L - 0.36, 0.013], [0.022, L - 0.36, 0.013]])], fabric(mulC(c[0], 0.75)), { sh: 0.006, rw: 2 }); },
  spear(M, c, o) { const L = o.len; cloth([gearRod(M, [[0, 0, 0.013], [0, L - 0.20, 0.014]])], c, { sh: 0.009, rw: 3 }); cloth([gearShape(M, [[0, L + 0.03, 1], [0.045, L - 0.13], [0.030, L - 0.22], [0, L - 0.25], [-0.030, L - 0.22], [-0.045, L - 0.13]])], fabric(GEAR_STEEL), { sh: 0.012, rw: 3 }); gearInk(M, [[0, L - 0.02], [0, L - 0.20]], 0.007, 'rgba(60,70,110,.5)'); cloth([gearRod(M, [[0, L - 0.30, 0.021], [0, L - 0.25, 0.019]])], fabric(o.gem || '#c8463f'), { sh: 0.007, rw: 2 }); },
  scythe(M, c, o) { const L = o.len; cloth([gearShape(M, [[-0.05, L - 0.03, 1], [0.16, L + 0.035], [0.36, L - 0.02], [0.50, L - 0.14], [0.57, L - 0.31, 1], [0.42, L - 0.19], [0.24, L - 0.115], [-0.04, L - 0.12, 1]])], fabric(GEAR_STEEL), { sh: 0.016, rw: 3.6 }); cloth([gearRod(M, [[0, 0, 0.014], [0.008, L * 0.5, 0.015], [0, L - 0.0, 0.017]])], c, { sh: 0.010, rw: 3 }); cloth([gearRod(M, [[0, L - 0.115, 0.022], [0, L - 0.045, 0.022]])], fabric('#4a4458'), { sh: 0.008, rw: 2 }); },
  crook(M, c, o) { const L = o.len; cloth([gearRod(M, [[0, 0, 0.013], [0, L * 0.5, 0.014], [0, L - 0.20, 0.016], [0.006, L - 0.10, 0.017], [0.055, L - 0.015, 0.018], [0.130, L - 0.02, 0.018], [0.165, L - 0.09, 0.017], [0.140, L - 0.155, 0.015], [0.105, L - 0.150, 0.012]])], c, { sh: 0.011, rw: 3 }); },
  broom(M, c, o) { const L = o.len, st = fabric(o.gem || '#e0b45c'); cloth([gearRod(M, [[0, 0.30, 0.013], [0, L, 0.014]])], c, { sh: 0.009, rw: 3 }); cloth([gearShape(M, [[-0.026, 0.36], [0.026, 0.36], [0.075, 0.23], [0.105, 0.02, 1], [0.05, 0.0], [0, 0.015], [-0.05, 0.0], [-0.105, 0.02, 1], [-0.075, 0.23]])], st, { sh: 0.022, rw: 3.6 }); for (const u of [-0.045, 0, 0.045]) gearInk(M, [[u * 0.4, 0.29], [u, 0.17], [u * 1.35, 0.05]], 0.008, rgba(st[2], 0.75)); cloth([gearRod(M, [[-0.022, 0.325, 0.018], [0.022, 0.325, 0.018]])], fabric('#b8433f'), { sh: 0.007, rw: 2 }); },
  wand(M, c, o) { cloth([gearRod(M, [[0, -0.075, 0.015], [0, 0.05, 0.013], [0, 0.27, 0.007]])], c, { sh: 0.007, rw: 2.4 }); const s = [], n = 5; for (let j = 0; j < n * 2; j++) { const a = j * Math.PI / n, r = j % 2 ? 0.024 : 0.054; s.push([r * Math.sin(a), 0.30 + r * Math.cos(a), 1]); } cloth([gearShape(M, s)], fabric(o.gem || '#ffd95a'), { sh: 0.010, rw: 2.6 }); },
  sword(M, c, o) { cloth([gearShape(M, [[-0.030, 0.06, 1], [-0.029, 0.55], [-0.022, 0.64], [0, 0.72, 1], [0.022, 0.64], [0.029, 0.55], [0.030, 0.06, 1]])], fabric(o.blade || GEAR_STEEL), { sh: 0.016, rw: 3.6 }); gearInk(M, [[0, 0.09], [0, 0.35], [0, 0.56]], 0.009, 'rgba(60,70,110,.45)'); cloth([gearRod(M, [[0, -0.09, 0.015], [0, 0.05, 0.015]])], c, { sh: 0.008, rw: 2.4 }); cloth([gearRod(M, [[-0.082, 0.072, 0.014], [0, 0.062, 0.017], [0.082, 0.072, 0.014]]), gearBall(M, 0, -0.105, 0.021)], fabric(o.gem || GEAR_GOLD), { sh: 0.009, rw: 2.6 }); },
  katana(M, c, o) { cloth([gearShape(M, [[-0.017, 0.07, 1], [-0.022, 0.30], [-0.040, 0.52], [-0.066, 0.735, 1], [-0.018, 0.62], [0.010, 0.42], [0.018, 0.24], [0.017, 0.07, 1]])], fabric(o.blade || '#d5dee8'), { sh: 0.012, rw: 3 }); gearInk(M, [[0.001, 0.12], [-0.006, 0.36], [-0.034, 0.60]], 0.007, 'rgba(60,70,110,.4)'); cloth([gearRod(M, [[0.004, -0.13, 0.0155], [0, 0.05, 0.0155]])], c, { sh: 0.008, rw: 2.4 }); for (const v of [-0.105, -0.085]) gearInk(M, [[-0.012, v - 0.008], [0.013, v + 0.008]], 0.007, '#fff2dc', 0.4); cloth([gearRod(M, [[-0.030, 0.062, 0.011], [0.030, 0.062, 0.011]])], fabric(o.gem || GEAR_GOLD), { sh: 0.006, rw: 2.4 }); },
  hammer(M, c, o) { cloth([gearRod(M, [[0, -0.11, 0.016], [0, 0.32, 0.015]])], fabric(o.gem || GEAR_WOOD), { sh: 0.009, rw: 3 }); cloth([gearShape(M, [[-0.13, 0.29], [-0.135, 0.36], [-0.13, 0.43], [0, 0.435], [0.13, 0.43], [0.135, 0.36], [0.13, 0.29], [0, 0.285]])], c, { sh: 0.028, rw: 4 }); for (const u of [-0.080, 0.080]) gearInk(M, [[u, 0.29], [u, 0.36], [u, 0.43]], 0.012, rgba(c[2], 0.65), 0.5); },
  axe(M, c, o) { cloth([gearShape(M, [[-0.045, 0.40], [0.02, 0.385], [0.09, 0.45], [0.165, 0.485, 1], [0.198, 0.37], [0.165, 0.245, 1], [0.09, 0.285], [0.02, 0.335], [-0.045, 0.32]])], fabric(o.blade || GEAR_STEEL), { sh: 0.024, rw: 4 }); gearInk(M, [[0.150, 0.455], [0.172, 0.37], [0.150, 0.275]], 0.010, 'rgba(255,255,255,.8)'); cloth([gearRod(M, [[0, -0.13, 0.018], [0, 0.10, 0.015], [0, 0.44, 0.017]])], c, { sh: 0.009, rw: 3 }); },
  torch(M, c, o) { gearFlame(M, 0.23, 1); cloth([gearRod(M, [[0, -0.13, 0.013], [0, 0.18, 0.019]])], c, { sh: 0.009, rw: 3 }); cloth([gearShape(M, [[-0.032, 0.14, 1], [-0.046, 0.225, 1], [0.046, 0.225, 1], [0.032, 0.14, 1]])], fabric(o.gem || '#4a4458'), { sh: 0.012, rw: 3 }); },
  magnifier(M, c, o) { cloth([gearRod(M, [[0, -0.085, 0.017], [0, 0.055, 0.014]])], c, { sh: 0.008, rw: 2.6 }); const rim = fabric(o.gem || GEAR_GOLD); cloth([gearBall(M, 0, 0.155, 0.092)], rim, { sh: 0.012, rw: 3 }); gearFill(gearBall(M, 0, 0.155, 0.074), INK); gearFill(gearBall(M, 0, 0.155, 0.069), '#d8eef2'); gearInk(M, [[-0.040, 0.165], [-0.018, 0.200], [0.016, 0.208]], 0.016, '#ffffff', 0.2); },
  mic(M, c, o) { cloth([gearRod(M, [[0, -0.095, 0.013], [0, 0.065, 0.019]])], c, { sh: 0.009, rw: 2.6 }); cloth([gearBall(M, 0, 0.110, 0.037)], fabric(o.gem || '#aab4c4'), { sh: 0.016, rw: 3 }); for (const d of [-1, 1]) gearInk(M, [[-0.022 * d, 0.092], [0.020 * d, 0.130]], 0.006, 'rgba(40,40,70,.45)'); cloth([gearRod(M, [[-0.018, 0.072, 0.009], [0.018, 0.072, 0.009]])], fabric(mulC(c[0], 0.8)), { sh: 0.004, rw: 1.6 }); },
  bolt(M, c) { cloth([gearShape(M, [[0.070, 0.40, 1], [-0.075, 0.075, 1], [-0.012, 0.085, 1], [-0.060, -0.085, 1], [0.000, -0.075, 1], [-0.035, -0.34, 1], [0.100, -0.005, 1], [0.030, -0.005, 1], [0.105, 0.155, 1], [0.040, 0.150, 1]].map(([u, v, k]) => [u - 0.012, v, k]))], c, { sh: 0.016, rw: 4 }); },
  flask(M, c, o) { const gl = ['#e4f3f4', '#b8d3de', '#9dbccd', '#ffffff']; cloth([gearShape(M, [[-0.021, 0.075, 1], [-0.021, -0.050], [-0.088, -0.165], [-0.078, -0.200], [0.078, -0.200], [0.088, -0.165], [0.021, -0.050], [0.021, 0.075, 1]])], gl, { sh: 0.012, rw: 3 }); g.save(); g.clip(gearShape(M, [[-0.052, -0.118, 1], [-0.082, -0.165], [-0.072, -0.192], [0.072, -0.192], [0.082, -0.165], [0.052, -0.118, 1]])); gearFill(gearShape(M, [[-0.12, -0.120, 1], [-0.03, -0.112], [0.03, -0.126], [0.12, -0.116, 1], [0.12, -0.24, 1], [-0.12, -0.24, 1]]), c[0]); g.restore(); gearGlint(M, 0.028, -0.150, 0.010); gearGlint(M, -0.022, -0.168, 0.007); cloth([gearRod(M, [[-0.022, 0.078, 0.009], [0.022, 0.078, 0.009]])], gl, { sh: 0.004, rw: 2 }); },
  coffee(M, c) { cloth([gearShape(M, [[-0.028, -0.085, 1], [-0.040, 0.075, 1], [0.040, 0.075, 1], [0.028, -0.085, 1]])], fabric('#fbf3e4'), { sh: 0.014, rw: 3 }); cloth([gearShape(M, [[-0.034, -0.040, 1], [-0.040, 0.040, 1], [0.040, 0.040, 1], [0.034, -0.040, 1]])], c, { sh: 0.014, rw: 2.6, x: { lw: LW() * 0.6 } }); cloth([gearRod(M, [[-0.036, 0.082, 0.010], [0.036, 0.082, 0.010]]), gearRod(M, [[-0.024, 0.098, 0.008], [0.024, 0.098, 0.008]])], fabric('#6b4a3a'), { sh: 0.006, rw: 2 }); },
  book(M, c, o) { const q = (a, b, l, h) => [[a, l, 1], [a, h, 1], [b, h, 1], [b, l, 1]]; cloth([gearShape(M, q(-0.026, 0.176, -0.070, 0.190))], c, { sh: 0.022, rw: 3.6 }); gearFill(gearShape(M, q(0.010, 0.166, -0.062, -0.040)), '#fbf0d8'); gearInk(M, [[0.012, -0.034], [0.012, 0.08], [0.012, 0.184]], 0.007, rgba(c[2], 0.8), 0.5); cloth([gearShape(M, [[0.095, 0.125], [0.128, 0.080], [0.095, 0.035], [0.062, 0.080]])], fabric(o.gem || GEAR_GOLD), { sh: 0.008, rw: 2, x: { lw: LW() * 0.6 } }); },
  clipboard(M, c, o) { const q = (a, b, l, h) => [[a, l, 1], [a, h, 1], [b, h, 1], [b, l, 1]]; cloth([gearShape(M, q(-0.028, 0.190, -0.085, 0.205))], c, { sh: 0.016, rw: 3.6 }); gearFill(gearShape(M, q(-0.008, 0.170, -0.066, 0.172)), '#fffaf0'); for (const [v, e] of [[0.125, 0.145], [0.090, 0.120], [0.055, 0.140], [0.020, 0.105]]) gearInk(M, [[0.020, v], [e, v]], 0.009, 'rgba(70,80,120,.6)', 0.6); cloth([gearRod(M, [[0.045, 0.196, 0.014], [0.117, 0.196, 0.014]]), gearBall(M, 0.081, 0.214, 0.014)], fabric(o.gem || GEAR_STEEL), { sh: 0.007, rw: 2.4 }); },
  bow(M, c, o) { gearInk(M, [[-0.122, 0.52], [-0.122, 0], [-0.122, -0.52]], 0.009, '#3a2a3a', 0.8); const e = m => [[0, 0, 0.018], [0.018, m * 0.12, 0.017], [0.006, m * 0.28, 0.015], [-0.060, m * 0.42, 0.013], [-0.118, m * 0.51, 0.010], [-0.120, m * 0.57, 0.007]]; cloth([gearRod(M, e(1)), gearRod(M, e(-1))], c, { sh: 0.010, rw: 3 }); for (const m of [-1, 1]) cloth([gearRod(M, [[0.018, m * 0.105, 0.0195], [0.020, m * 0.140, 0.0195]])], fabric(o.gem || GEAR_GOLD), { sh: 0.005, rw: 2 }); },
  guitar(M, c, o) { cloth([gearShape(M, [[0, -0.265], [0.098, -0.295], [0.112, -0.375], [0.080, -0.445], [0.140, -0.535], [0.128, -0.665], [0, -0.720], [-0.128, -0.665], [-0.140, -0.535], [-0.080, -0.445], [-0.112, -0.375], [-0.098, -0.295]])], c, { sh: 0.034, rw: 5 }); cloth([gearRod(M, [[0, 0.14, 0.020], [0, -0.30, 0.021]]), gearShape(M, [[-0.026, 0.13], [-0.040, 0.24, 1], [0.040, 0.24, 1], [0.026, 0.13]])], fabric(o.gem || '#6b3b2c'), { sh: 0.010, rw: 3 }); for (const m of [-1, 1]) for (const v of [0.165, 0.205]) gearFill(gearBall(M, m * 0.046, v, 0.009), INK); gearFill(gearBall(M, 0, -0.420, 0.042), INK); gearFill(gearBall(M, 0, -0.420, 0.034), '#3a2230'); cloth([gearRod(M, [[-0.045, -0.580, 0.011], [0.045, -0.580, 0.011]])], fabric('#4a2c22'), { sh: 0.004, rw: 2 }); for (const u of [-0.010, 0.010]) gearInk(M, [[u, 0.13], [u, -0.2], [u, -0.575]], 0.005, '#fff2dc', 0.8); },
  kettle(M, c, o) { gearInk(M, [[-0.062, -0.120], [-0.058, -0.030], [0, 0.004], [0.058, -0.030], [0.062, -0.120]], 0.015, INK, 0.9); cloth([gearShape(M, [[0.070, -0.215], [0.118, -0.180], [0.150, -0.112, 1], [0.172, -0.122, 1], [0.146, -0.215], [0.076, -0.262]])], c, { sh: 0.010, rw: 3 }); cloth([gearShape(M, [[-0.060, -0.118], [-0.098, -0.185], [-0.104, -0.250], [-0.084, -0.288], [0.084, -0.288], [0.104, -0.250], [0.098, -0.185], [0.060, -0.118]])], c, { sh: 0.022, rw: 4 }); gearFill(gearShape(M, [[-0.092, -0.262, 1], [-0.082, -0.284], [0.082, -0.284], [0.092, -0.262, 1]]), rgba('#2a2438', 0.45)); cloth([gearShape(M, [[-0.062, -0.122, 1], [-0.040, -0.098], [0.040, -0.098], [0.062, -0.122, 1]])], fabric(o.gem || mulC(c[0], 0.85)), { sh: 0.008, rw: 2.6 }); const k = M(0, -0.090); fxDot(INK, k[0], k[1], 8); fxDot('#3a2a30', k[0], k[1], 5); gearGlint(M, 0.045, -0.170, 0.012); },
  lantern(M, c, o) { gearInk(M, [[-0.050, -0.115], [-0.046, -0.035], [0, 0.004], [0.046, -0.035], [0.050, -0.115]], 0.014, INK, 0.9); cloth([gearShape(M, [[-0.058, -0.150], [-0.066, -0.225], [-0.054, -0.295], [0.054, -0.295], [0.066, -0.225], [0.058, -0.150]])], fabric(o.gem || '#ffe08a'), { sh: 0.014, rw: 4 }); gearFill(gearShape(M, [[0, -0.165, 1], [0.024, -0.225], [0.016, -0.268], [-0.016, -0.268], [-0.024, -0.225]]), '#ff9a3c'); for (const u of [-0.034, 0.034]) gearInk(M, [[u, -0.150], [u * 1.15, -0.22], [u, -0.295]], 0.008, c[2], 0.7); cloth([gearShape(M, [[-0.070, -0.152, 1], [-0.030, -0.098], [0.030, -0.098], [0.070, -0.152, 1]])], c, { sh: 0.010, rw: 3 }); cloth([gearRod(M, [[-0.055, -0.300, 0.014], [0.055, -0.300, 0.014]])], c, { sh: 0.006, rw: 2.6 }); },
  shield(M, c, o) { const t = fabric(o.gem || GEAR_GOLD), e = (r, u = 0) => curve([0, 1, 2, 3, 4, 5, 6, 7].map(j => M(u + r * o.sx * Math.cos(j * Math.PI / 4), r * Math.sin(j * Math.PI / 4)))); cloth([e(0.235)], t, { sh: 0.024, rw: 4 }); cloth([e(0.192)], c, { sh: 0.026, rw: 3, x: { lw: LW() * 0.7 } }); const s = []; for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4, r = j % 2 ? 0.045 : 0.118; s.push([...M(r * o.sx * Math.sin(a), r * Math.cos(a)), 1]); } cloth([curve(s)], t, { sh: 0.012, rw: 2.6, x: { lw: LW() * 0.7 } }); },
  skateboard(M, c, o) { const w = fabric('#fbf0d8'), sx = o.sx, X = u => u * sx; cloth([gearShape(M, [[-0.090, X(-0.36)], [-0.098, X(-0.20)], [-0.098, X(0.20)], [-0.090, X(0.36)], [0, X(0.435)], [0.090, X(0.36)], [0.098, X(0.20)], [0.098, X(-0.20)], [0.090, X(-0.36)], [0, X(-0.435)]])], c, { sh: 0.024, rw: 4 }); gearInk(M, [[0, X(-0.15)], [0, 0], [0, X(0.15)]], 0.050, o.gem || '#ffd95a', 0.6); for (const v of [-0.245, 0.245]) { cloth([gearRod(M, [[-0.060, X(v), 0.012], [0.060, X(v), 0.012]])], fabric(GEAR_STEEL), { sh: 0.005, rw: 2 }); cloth([gearBall(M, -0.066, X(v), 0.027), gearBall(M, 0.066, X(v), 0.027)], w, { sh: 0.010, rw: 2.6 }); } },
  sheath(M, c, o) { cloth([gearRod(M, o.thin ? [[0.004, 0.07, 0.022], [-0.004, 0.40, 0.021], [-0.030, 0.74, 0.015]] : [[0, 0.07, 0.034], [0, 0.55, 0.030], [0, 0.71, 0.012]])], c, { sh: 0.014, rw: 3.6 }); cloth([gearRod(M, [[-0.022, 0.13, 0.016], [0.022, 0.13, 0.016]])], fabric(GEAR_GOLD), { sh: 0.006, rw: 2 }); },
  quiver(M, c, o) { const tip = o.gem || '#e8623f'; for (const [u, v] of [[-0.040, 0.10], [0.038, 0.12], [0, 0.17]]) { cloth([gearRod(M, [[u * 0.7, -0.05, 0.006], [u, v, 0.006]])], fabric(GEAR_WOOD), { sh: 0.003, rw: 2 }); cloth([gearShape(M, [[u, v + 0.045], [u + 0.024, v + 0.030], [u + 0.022, v - 0.045], [u, v - 0.020], [u - 0.022, v - 0.045], [u - 0.024, v + 0.030]])], fabric(tip), { sh: 0.008, rw: 2 }); } cloth([gearShape(M, [[-0.066, 0.02, 1], [-0.050, -0.42], [-0.030, -0.46], [0.030, -0.46], [0.050, -0.42], [0.066, 0.02, 1]])], c, { sh: 0.024, rw: 4 }); cloth([gearRod(M, [[-0.062, 0.005, 0.018], [0.062, 0.005, 0.018]]), gearRod(M, [[-0.044, -0.40, 0.014], [0.044, -0.40, 0.014]])], fabric(mulC(c[0], 0.72)), { sh: 0.008, rw: 2.6 }); },
  surfboard(M, c, o) { cloth([gearShape(M, [[0, 0.86, 1], [0.13, 0.62], [0.185, 0.20], [0.175, -0.30], [0.10, -0.66], [0, -0.74], [-0.10, -0.66], [-0.175, -0.30], [-0.185, 0.20], [-0.13, 0.62]])], c, { sh: 0.040, rw: 5 }); gearInk(M, [[0, 0.78], [0, 0], [0, -0.68]], 0.050, o.gem || '#fff2dc', 0.35); },
  jetpack(M, c, o) { const e = o.gap || 0.085; for (const m of [-1, 1]) { gearFlameDown(M, m * e, -0.265); cloth([gearShape(M, [[m * e - 0.030, -0.20, 1], [m * e - 0.052, -0.275, 1], [m * e + 0.052, -0.275, 1], [m * e + 0.030, -0.20, 1]])], fabric('#4a4458'), { sh: 0.012, rw: 3 }); cloth([gearRod(M, [[m * e, 0.16, 0.050], [m * e, 0.02, 0.074], [m * e, -0.15, 0.070]])], c, { sh: 0.030, rw: 5 }); cloth([gearRod(M, [[m * e, 0.205, 0.024], [m * e, 0.235, 0.012]])], fabric(o.gem || '#e8623f'), { sh: 0.008, rw: 2.6 }); gearInk(M, [[m * e - 0.066, -0.07], [m * e, -0.078], [m * e + 0.066, -0.07]], 0.022, o.gem || '#e8623f', 0.7); } },
};
const gearFlameDown = (M, u, v) => { const f = (q, c, lw) => cloth([gearShape(M, [[u - 0.034 * q, v], [u - 0.040 * q, v - 0.05 * q], [u, v - 0.16 * q, 1], [u + 0.040 * q, v - 0.05 * q], [u + 0.034 * q, v]])], fabric(c), { sh: 0, rw: 2, ...(lw ? {} : { x: { lw: 0 } }) }); f(1, '#f5823a', 1); f(0.55, '#ffd95a', 0); };
const gearScale = (paths, o, k, col) => { let d = '', n = 0.052 * k * S0; for (let r = -22; r < 24; r++) for (let j = -9; j <= 9; j++) { const x = o[0] + (j + (r & 1) * 0.5) * n, y = o[1] + r * n * 0.62; if (paths.some(p => p.bb && x > p.bb[0] - n && x < p.bb[2] + n && y > p.bb[1] - n && y < p.bb[3] + n)) d += `M${F1(x - n * 0.36)} ${F1(y)}q${F1(n * 0.36)} ${F1(n * 0.56)} ${F1(n * 0.72)} 0`; } if (!d) return; g.save(); clipTo(paths); g.strokeStyle = col; g.lineWidth = 2.3 * k; g.stroke({ d }); g.restore(); };
// ---------- a machine's limbs. The hand is the locked hand in metal colours, as with gloves
function gearArm(a, i, B, o = {}) {
  const m = B.mech, t = B.arm, z = Math.sqrt(t), far = i && VW < 0.5 ? 0.92 : 1, c = fabric(mulC(m.color, far)), j = fabric(mulC(m.joint, far)), from = o.from || 0, F = handFrame(a.el, a.wr, i, { turn: a.hand.turn + (a.turn || 0), flex: a.hand.flex, dev: a.dev || 0 }), hd = hand3(F, a.hand, B.hand), d = nrm(sub(a.wr, a.el)), hc = B.glove ? fabric(B.glove) : m.light ? c : fabric(mixC(mulC(m.color, far), '#ffffff', 0.18)), P = (p, q, u) => at3(p, q, u);
  const hand = () => { const old = C; C = Object.assign({}, C, { skin: hc[0], skinS: hc[1], skinD: hc[2], rim: hc[3], nail: 'rgba(0,0,0,0)' }); form(hd.all, { fill: hc[0], shade: hc[1], sh: 0.012 * cam.s, rim: hc[3], rw: 3, lw: LW() }); hd.details(); C = old; };
  if (m.light) { const all = [...(from < 1 ? [sw([R4(a.sh, 0.052 * t), R4(P(a.sh, a.el, 0.5), 0.045 * t), R4(a.el, 0.038 * t)], 14)] : []), sw([R4(a.el, 0.038 * t), R4(P(a.el, a.wr, 0.35), 0.039 * t), R4(a.wr, 0.0255 * z)], 14)]; if (!opens(d)) hand(); cloth(all, c, { sh: 0.022 }); if (opens(d)) hand(); for (const [p, q, u, r] of [...(from < 1 ? [[a.sh, a.el, 0.42, 0.046 * t]] : []), [a.el, a.wr, 0.86, 0.030 * z]]) gearSeam(P(p, q, u), sub(q, p), r, m.trim); return F; }
  const last = opens(d); if (!last) hand(); if (from < 1) { cloth([sw([R4(P(a.sh, a.el, 0.12), 0.030 * t), R4(a.el, 0.030 * t)], 6)], j, { sh: 0.012 }); cloth([sw([R4(a.sh, 0.062 * t), R4(P(a.sh, a.el, 0.10), 0.060 * t)], 6), rod(P(a.sh, a.el, 0.12), P(a.sh, a.el, 0.72), 0.052 * t, 0.044 * t)], c, { sh: 0.026 }); }
  cloth([sw([R4(a.el, 0.042 * t), R4(a.el, 0.042 * t)], 4)], j, { sh: 0.016, rw: 4 }); gearInkRing(a.el, 0.020 * t, j[2]); const cuff = () => band(P(a.el, a.wr, 0.93), d, 0.012 * B.hand, 0.037 * z + 0.009, fabric(mulC(m.trim, far)), { sh: 0.010 }); if (!last) cuff(); cloth([rod(P(a.el, a.wr, 0.20), P(a.el, a.wr, 0.93), 0.040 * t, 0.037 * z + 0.006)], c, { sh: 0.024 }); if (last) { cuff(); hand(); }
  return F;
}
const gearInkRing = (p, r, c) => { const q = pj(p); g.save(); g.strokeStyle = c; g.lineWidth = 3; g.stroke(ell(q[0], q[1], r * cam.s, r * cam.s)); g.restore(); };
const gearSeam = (p, d, r, col) => { const P = disc(p, d, r * 1.02, 24), a = pt(p), e = pt(add(p, nrm(d), 0.1)), x = e[0] - a[0], y = e[1] - a[1], L = Math.hypot(x, y) || 1, face = dot(nrm(d), VIEWD) > 0 ? 1 : -1, F = P.map(q => [q, ((q[0] - a[0]) * x + (q[1] - a[1]) * y) / L * face, (q[0] - a[0]) * -y / L + (q[1] - a[1]) * x / L]).filter(v => v[1] >= -0.01).sort((m, n) => m[2] - n[2]).map(v => v[0]); if (F.length > 2) { stroke(F, 9, rgba(mulC(col, 0.55), 0.55), 0.7); stroke(F, 4.6, col, 0.7); } };
function gearLeg(l, i, S, m, shoes) {
  const t = S.legT, far = i && VW < 0.5 ? 0.90 : 1, c = fabric(mulC(m.color, far)), j = fabric(mulC(m.joint, far)), P = at3, boot = k => shoe(l, i, Object.assign({ style: 'boot', color: mulC(m.color, far), sole: mulC(m.joint, far) }, k), S.foot);
  if (m.light) { cloth([sw([R4(l.hip, 0.082 * t), R4(P(l.hip, l.knee, 0.6), 0.066 * t), R4(l.knee, 0.055 * t), R4(P(l.knee, l.ank, 0.35), 0.053 * t), R4(P(l.knee, l.ank, 0.7), 0.042 * t), R4(l.ank, 0.036)], 26)], c, { sh: 0.035 }); if (!shoes) boot({ high: 0.05, wide: 1 }); gearSeam(P(l.hip, l.knee, 0.62), sub(l.knee, l.hip), 0.066 * t, m.trim); gearSeam(P(l.knee, l.ank, 0.66), sub(l.ank, l.knee), 0.044 * t, m.trim); }
  else { cloth([sw([R4(l.hip, 0.050 * t), R4(l.knee, 0.040 * t), R4(l.ank, 0.036 * t)], 12)], j, { sh: 0.016 }); cloth([rod(P(l.hip, l.knee, 0.05), P(l.hip, l.knee, 0.78), 0.076 * t, 0.060 * t)], c, { sh: 0.034 }); if (!shoes) boot({ high: 0.13, wide: 1.18 }); cloth([rod(P(l.knee, l.ank, 0.20), P(l.knee, l.ank, 0.72), 0.050 * t, 0.058 * t)], c, { sh: 0.030 }); cloth([sw([R4(l.knee, 0.056 * t), R4(l.knee, 0.056 * t)], 4)], j, { sh: 0.022, rw: 4 }); gearInkRing(l.knee, 0.027 * t, j[2]); }
  if (shoes && shoes.style !== 'boot') shoe(l, i, shoes, S.foot);
}
// ---------- the parts that hang on the body, called from draw() at the right depth
function gearParts(X, wear) {
  const { S, T, legs, arms, flow, up, pace } = X, z = S.h, k = S0 * z, q = Math.pow(z, 0.8), mc = wear.machine, R0 = S.rib.r + 0.03 * z, side3 = v => [v * (1 - VW), 0, -v * VW];   // side3: a step to the right as drawn, in any view
  const wings = () => { const w = wear.wings, c = fabric(w.color || { angel: '#fff8ec', bat: '#5a4a86', fairy: '#bfe9ee', mech: '#9fb2c4' }[w.type]), K = (w.size || 1) * k, fl = (9 * pace.beat * pace.mv + 10 * flow) * D;
    for (const i of [1, 0]) { const m = i ? 1 : -1, r = pt(T(0.80, -R0 * 0.8, (i ? -1 : 1) * 0.055 * z)), sx = i ? lerp(0.70, 1, VW) : 1, a = (i ? lerp(6, 0, VW) : 0) * D + fl, n = Math.cos(a), h = Math.sin(a), M = (u, v) => { const x = u * n - v * h, y = u * h + v * n; return [r[0] + m * sx * x * K, r[1] - y * K]; }; M.k = K; const cc = i && VW < 0.5 ? fabric(mulC(c[0], 0.93)) : c, line = rgba(cc[2], 0.6);
      const leaf = (u, v, ang, l, b) => { const x = Math.cos(ang * D), y = Math.sin(ang * D), at = (p, o) => [u + x * p - y * o, v + y * p + x * o]; return gearShape(M, [at(0, b * 0.5), at(l * 0.45, b), at(l * 0.86, b * 0.72), at(l, 0), at(l * 0.86, -b * 0.72), at(l * 0.45, -b), at(0, -b * 0.5)]); };
      if (w.type === 'angel') { const A = [[0.07, 0.02, -98, 0.30], [0.16, 0.12, -86, 0.38], [0.26, 0.20, -74, 0.43], [0.36, 0.26, -61, 0.46], [0.45, 0.30, -47, 0.46], [0.52, 0.33, -32, 0.44], [0.56, 0.35, -16, 0.38]]; cloth(A.map(f => leaf(f[0], f[1], f[2], f[3], 0.078)), cc, { sh: 0.040, rw: 5 }); for (const f of A.slice(0, 6)) { const e = (p, o) => [f[0] + Math.cos(f[2] * D) * p - Math.sin(f[2] * D) * o, f[1] + Math.sin(f[2] * D) * p + Math.cos(f[2] * D) * o]; gearInk(M, [e(f[3] * 0.50, 0.066), e(f[3] * 0.72, 0.064), e(f[3] * 0.93, 0.046)], 0.009, line); }
        cloth(A.map(f => leaf(f[0] - 0.01, f[1] + 0.02, f[2] + 4, f[3] * 0.54, 0.070)), cc, { sh: 0.022, rw: 4, x: { lw: LW() * 0.7 } }); cloth([gearRod(M, [[-0.02, -0.04, 0.045], [0.10, 0.14, 0.058], [0.30, 0.30, 0.062], [0.48, 0.37, 0.054], [0.62, 0.38, 0.034]])], cc, { sh: 0.022, rw: 4.4 }); }
      if (w.type === 'bat') { cloth([gearShape(M, [[0, 0.02, 1], [0.12, 0.26], [0.26, 0.46, 1], [0.52, 0.42], [0.80, 0.26, 1], [0.70, 0.12], [0.70, -0.06, 1], [0.56, 0.02], [0.46, -0.18, 1], [0.34, -0.06], [0.20, -0.24, 1], [0.12, -0.12], [0, -0.12, 1]])], cc, { sh: 0.045, rw: 5 }); for (const e of [[0.80, 0.26], [0.70, -0.06], [0.46, -0.18], [0.20, -0.24]]) gearInk(M, [[0.26, 0.45], [lerp(0.26, e[0], 0.5) + 0.03, lerp(0.45, e[1], 0.5) + 0.02], e], 0.020, rgba(cc[2], 0.9), 0.25); cloth([gearRod(M, [[0, -0.02, 0.026], [0.12, 0.24, 0.024], [0.26, 0.455, 0.020]]), gearShape(M, [[0.24, 0.455, 1], [0.275, 0.56, 1], [0.29, 0.445, 1]])], fabric(mulC(cc[0], 0.78)), { sh: 0.012, rw: 3 }); }
      if (w.type === 'fairy') { const lo = fabric(mixC(cc[0], '#f6b8d8', 0.45)); cloth([gearShape(M, [[0, -0.02], [0.18, -0.02], [0.36, -0.14], [0.38, -0.32], [0.24, -0.38], [0.09, -0.24]])], lo, { sh: 0.030, rw: 4.4 }); gearInk(M, [[0.05, -0.06], [0.18, -0.15], [0.28, -0.28]], 0.014, 'rgba(255,255,255,.75)'); cloth([gearShape(M, [[0, 0], [0.10, 0.22], [0.30, 0.48], [0.54, 0.58], [0.66, 0.44], [0.56, 0.20], [0.30, 0.02]])], cc, { sh: 0.040, rw: 5 }); gearInk(M, [[0.05, 0.05], [0.24, 0.24], [0.46, 0.46]], 0.016, 'rgba(255,255,255,.8)'); gearInk(M, [[0.16, 0.13], [0.34, 0.20], [0.50, 0.30]], 0.014, 'rgba(255,255,255,.75)'); }
      if (w.type === 'mech') { const d = fabric(mulC(cc[0], 0.62)), tr = '#6fe0e8'; [[0.16, 0.02, -74, 0.34], [0.30, 0.14, -58, 0.42], [0.44, 0.24, -40, 0.46], [0.56, 0.32, -18, 0.42]].forEach(([u, v, an, l]) => { const x = Math.cos(an * D), y = Math.sin(an * D), at = (p, o, s2) => [u + x * p - y * o, v + y * p + x * o, s2]; cloth([gearShape(M, [at(-0.02, 0.052, 1), at(l * 0.80, 0.060, 1), at(l, -0.010, 1), at(l * 0.86, -0.055, 1), at(-0.02, -0.052, 1)])], cc, { sh: 0.020, rw: 4 }); gearInk(M, [at(l * 0.30, 0), at(l * 0.55, 0), at(l * 0.80, 0)], 0.016, tr, 0.5); }); cloth([gearRod(M, [[-0.02, -0.06, 0.036], [0.16, 0.10, 0.036], [0.40, 0.29, 0.032], [0.58, 0.37, 0.024]])], d, { sh: 0.014, rw: 3.6 }); cloth([gearBall(M, 0.16, 0.10, 0.044)], cc, { sh: 0.014, rw: 3 }); }
    } };
  const tail = () => { const w = wear.tail, c = fabric(w.color || { cat: '#4a4458', wolf: '#8a8894', fox: '#e8843a', devil: '#c8343f', dragon: '#4fa06a', monkey: '#8a5a3a' }[w.type]), b = T(-0.02, -S.rH * 0.80, 0), P3 = P => P.map(([x, y, r], j) => { const e = j / (P.length - 1), v = x * z; return R4([b[0] - v * lerp(1, 0.55, VW) - flow * 0.42 * z * (w.type === 'monkey' ? Math.max(0, y + 0.15) * 1.6 : e * e), Math.max(r * z + 0.012, b[1] + y * z + Math.abs(flow) * 0.10 * z * e + 0.03 * z * pace.beat * pace.mv * e), b[2] - v * (/cat|monkey|devil/.test(w.type) ? 1.35 : 1) * VW + 0.05 * z * e * pace.beat * pace.mv], r * z); }), last = (P, n) => P.slice(-n);
    const long = { cat: [[0, 0, 0.024], [0.13, -0.07, 0.023], [0.27, -0.02, 0.022], [0.33, 0.15, 0.022], [0.28, 0.31, 0.022], [0.33, 0.44, 0.019]], devil: [[0, 0, 0.022], [0.13, -0.12, 0.018], [0.28, -0.12, 0.016], [0.37, 0.03, 0.015], [0.33, 0.18, 0.014], [0.39, 0.29, 0.012]], monkey: [[0, 0, 0.022], [0.14, -0.13, 0.021], [0.32, -0.15, 0.020], [0.44, 0.00, 0.020], [0.42, 0.18, 0.019], [0.31, 0.23, 0.018], [0.26, 0.13, 0.017], [0.33, 0.08, 0.014]], wolf: [[0, 0, 0.035], [0.10, -0.04, 0.058], [0.21, -0.15, 0.080], [0.30, -0.29, 0.074], [0.36, -0.42, 0.036], [0.375, -0.47, 0.006]], fox: [[0, 0, 0.032], [0.13, -0.08, 0.060], [0.29, -0.06, 0.094], [0.42, 0.07, 0.100], [0.48, 0.24, 0.062], [0.485, 0.36, 0.006]], dragon: [[0, 0.01, 0.095], [0.16, -0.17, 0.082], [0.32, -0.33, 0.062], [0.50, -0.38, 0.042], [0.65, -0.30, 0.025], [0.72, -0.18, 0.008]] }[w.type], P = P3(long), body = sw(P, 34), smp2 = sample(P.map(p => { const v = pj(p); return [v[0], v[1], p[3] * S0]; }), 24), nrm2 = j => { const a = smp2[Math.max(0, j - 1)], e = smp2[Math.min(smp2.length - 1, j + 1)], l = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1; return [(e[0] - a[0]) / l, (e[1] - a[1]) / l]; };
    if (w.type === 'dragon') { const sp = []; for (const u of [0.10, 0.24, 0.38, 0.52, 0.66, 0.80]) { const j = Math.round(u * (smp2.length - 1)), p = smp2[j], d = nrm2(j), n = [d[1], -d[0]], nx = d[0] < 0 ? [-n[0], -n[1]] : n, h = p[2] * 0.7 + 0.030 * k, w2 = 0.028 * k; sp.push(curve([[p[0] - d[0] * w2 + nx[0] * p[2] * 0.7, p[1] - d[1] * w2 + nx[1] * p[2] * 0.7, 1], [p[0] + d[0] * w2 * 0.8 + nx[0] * (p[2] * 0.6 + h), p[1] + d[1] * w2 * 0.8 + nx[1] * (p[2] * 0.6 + h), 1], [p[0] + d[0] * w2 + nx[0] * p[2] * 0.7, p[1] + d[1] * w2 + nx[1] * p[2] * 0.7, 1]])); } cloth(sp, fabric(w.tip || '#f2c14e'), { sh: 0.010, rw: 3 }); }
    if (w.type === 'devil') { const e = smp2[smp2.length - 1], d = nrm2(smp2.length - 1), M = gearM([e[0], e[1]], [0, 0], d, k); cloth([gearShape(M, [[0, 0.115, 1], [0.034, 0.045], [0.062, -0.010, 1], [0, 0.012], [-0.062, -0.010, 1], [-0.034, 0.045]])], fabric(w.tip || c[0]), { sh: 0.012, rw: 3 }); }
    cloth([body], c, { sh: /wolf|fox|dragon/.test(w.type) ? 0.040 : 0.014, rw: 4.4 });
    if (w.type === 'wolf' || w.type === 'fox' || (w.tip && /cat|monkey/.test(w.type))) { const bushy = /wolf|fox/.test(w.type), j = Math.round((bushy ? 0.66 : 0.74) * (smp2.length - 1)), p = smp2[j], d = nrm2(j), n = [-d[1], d[0]], r = p[2] * 1.25, e = [d[0] * 2.4 * k * 0.2, d[1] * 2.4 * k * 0.2], zig = bushy ? [-1, -0.6, -0.2, 0.2, 0.6, 1] : [-1, 0, 1]; const tip = curve([...zig.map((v, m) => [p[0] + n[0] * r * v - d[0] * (m % 2 ? 0.055 * k : 0), p[1] + n[1] * r * v - d[1] * (m % 2 ? 0.055 * k : 0), 1]), [p[0] + n[0] * r * 2 + e[0], p[1] + n[1] * r * 2 + e[1], 1], [p[0] - n[0] * r * 2 + e[0], p[1] - n[1] * r * 2 + e[1], 1]]); if (bushy) { const tc = w.tip || (w.type === 'fox' ? '#fff2dc' : mixC(c[0], '#ffffff', 0.55)); g.save(); g.clip(tip); form([sw(P, 34)], { fill: tc, shade: fabric(tc)[1], sh: 0.034 * S0, rim: fabric(tc)[3], rw: 4, lw: 0 }); g.restore(); } else { const cut = Math.max(3, Math.round(0.72 * (smp2.length - 1))); form([limb(smp2.slice(cut), 12)], { fill: w.tip, shade: fabric(w.tip)[1], sh: 0.012 * S0, rim: fabric(w.tip)[3], rw: 3, lw: 0 }); } } };
  const slung = () => { const w = wear.back, t = w.type, c = fabric(w.color || { sword: '#7a4a2b', katana: '#2f3350', shield: '#c8463f', axe: GEAR_WOOD, bow: GEAR_WOOD, guitar: '#d9813a', surfboard: '#3fb8c0', jetpack: '#c6d2de', quiver: '#8a5a34' }[t]), wide = Math.max(S.shW * 1.35, S.R * 0.98), o = { gem: w.gem, sx: lerp(0.86, 1, VW), gap: lerp(0.085, 0.150, VW) }, sw1 = X.flow * 0.03;
    const at = (u, f, v) => pt(add(T(u, f, v), [-sw1, 0, 0])), hi = at(lerp(1.34, 1.24, VW), -R0 - 0.13 * z, lerp(0.05, -wide, VW)), off = (p, d) => [p[0], Math.min(p[1], -d * k)], lo = at(0.02, -R0 - 0.03 * z, lerp(-0.06, S.shW * 0.9, VW)), mid = at(0.62, -R0 - 0.05 * z, 0);
    if (t === 'shield') return GEAR_ART.shield(gearM(at(0.60, -R0 - 0.07 * z, 0), mid, [mid[0], mid[1] - 9], k * lerp(1.12, 1.45, VW)), c, o);
    if (t === 'jetpack') return GEAR_ART.jetpack(gearM(off(at(lerp(0.62, 0.86, VW), -R0 - 0.07 * z, 0), 0.44), lo, [lo[0] + lerp(-0.06, 0, VW) * k, lo[1] - k], k * lerp(1, 1.5, VW)), c, o);
    if (t === 'surfboard') return GEAR_ART.surfboard(gearM(off(at(0.62, -R0 - 0.06 * z, 0), 0.76), [0, 0], [lerp(-0.12, 0.14, VW), -1], k * lerp(0.98, 1, VW) * 0.98), c, o);
    if (t === 'sword' || t === 'katana') { const M = gearM(hi, hi, lo, k * 0.98); GEAR_ART.sheath(M, c, { thin: t === 'katana' }); const h = Object.assign({ blade: c[0] }, o), H = M; if (t === 'sword') { cloth([gearRod(H, [[0, -0.09, 0.015], [0, 0.05, 0.015]])], fabric('#4a2c22'), { sh: 0.008, rw: 2.4 }); cloth([gearRod(H, [[-0.082, 0.066, 0.014], [0, 0.056, 0.017], [0.082, 0.066, 0.014]]), gearBall(H, 0, -0.105, 0.021)], fabric(h.gem || GEAR_GOLD), { sh: 0.009, rw: 2.6 }); } else { cloth([gearRod(H, [[0, -0.15, 0.016], [0, 0.05, 0.016]])], fabric(w.gem || '#c8463f'), { sh: 0.008, rw: 2.4 }); for (const v of [-0.11, -0.06, -0.01]) gearInk(H, [[-0.013, v - 0.010], [0.013, v + 0.010]], 0.008, '#fff2dc', 0.4); cloth([gearRod(H, [[-0.030, 0.056, 0.011], [0.030, 0.056, 0.011]])], fabric(GEAR_GOLD), { sh: 0.006, rw: 2.4 }); } return; }
    if (t === 'axe') return GEAR_ART.axe(gearM(at(0.55, -R0 - 0.07 * z, 0), lo, hi, k * 1.18, VW < 0.5 ? -1 : 1), c, o);
    if (t === 'bow') return GEAR_ART.bow(gearM(off(at(0.64, -R0 - 0.07 * z, 0), 0.58), lo, hi, k * 1.02, VW < 0.5 ? -1 : 1), c, o);
    if (t === 'guitar') return GEAR_ART.guitar(gearM(off(at(0.98, -R0 - 0.10 * z, lerp(0.04, -0.46 * wide, VW)), 0.74), lo, hi, k), c, o);
    if (t === 'quiver') return GEAR_ART.quiver(gearM(at(1.06, -R0 - 0.10 * z, lerp(0.04, -0.72 * wide, VW)), lo, hi, k * 1.02), c, o); };
  const strap = () => { if (!wear.back) return; const t = wear.back.type, two = t === 'jetpack', col = two ? '#4a4458' : mulC(wear.back.color && /quiver|sword|katana/.test(t) ? wear.back.color : '#7a4a2b', 0.85); if (t === 'surfboard') return; const w = S.shW, L = two ? (VW < 0.5 ? [1] : [1, -1]).map(m => VW < 0.5 ? [T(1.10, -0.04, w * 0.72), T(1.02, 0.03, w * 0.72), ...[[0.90, 50], [0.74, 58], [0.60, 78], [0.52, 104]].map(([u, a]) => X.ring(u, a * D, 0.010) || T(u, 0, w))] : [T(1.10, -0.04, m * w * 0.50), T(1.02, 0.03, m * w * 0.52), X.front(0.88, m * w * 0.54, 0.012), X.front(0.64, m * w * 0.56, 0.012), X.ring(0.50, m * 62 * D, 0.008) || T(0.5, 0, m * w), X.ring(0.44, m * 100 * D, 0.004) || T(0.4, 0, m * w)]) : [[T(1.24, 0, -w * 0.62), T(1.03, 0.02, -w * 0.52), X.front(0.88, -w * 0.32, 0.012), X.front(0.55, S.rib.w * 0.7, 0.012), X.front(0.25, S.waist.w + S.waist.r * 0.75, 0.012), T(0.02, 0, S.hipW + S.rH * 0.95)]];
    g.save(); X.clip(); for (const P of L) { stroke(P.map(pt), 21 * q, INK, 0.9); stroke(P.map(pt), 14.5 * q, col, 0.9); } g.restore(); if (!two) { const p = pj(X.front(0.74, 0.02, 0.012)); g.fillStyle = INK; g.fill(ell(p[0], p[1], 11 * q, 11 * q)); g.fillStyle = GEAR_GOLD; g.fill(ell(p[0], p[1], 7.4 * q, 7.4 * q)); } };
  // ---- bodies without legs. The middle line follows both legs, so sitting and kneeling still read
  const midL = () => { const h = at3(legs[0].hip, legs[1].hip, 0.5), kn = at3(legs[0].knee, legs[1].knee, 0.5), an = at3(legs[0].ank, legs[1].ank, 0.5), m = pace.mv, fish = wear.lower === 'fish', tr = (fish ? 0.40 : 0.24) * S.leg + 0.30 * Math.max(0, flow) * S.leg, bt = pace.beat * 0.13 * S.leg, hang = [h[0] - tr, Math.max((fish ? 0.34 : 0.17) * z, h[1] - S.leg * (fish ? 0.62 : 0.86)), h[2]]; const hg = smooth(((h[1] - an[1]) / S.leg - 0.45) / 0.35); return { h, kn: at3(at3(kn, [lerp(h[0], an[0], 0.5), kn[1], kn[2]], hg * 0.9), add(at3(h, hang, 0.46), side3(-bt * 0.55 + 0.03 * z)), m), an: at3(an, add(hang, side3(bt)), m), m, bt, hung: hg }; };
  const lower = () => { const col = fabric(wear.lowerColor || { fish: '#2fa39a', smoke: '#a9a4e6', ghost: '#f4f1fb' }[wear.lower]), tc = fabric(wear.lowerTrim || mixC(col[0], '#ffe9a8', 0.5)), { h, kn, an, m, bt, hung } = midL(), t = S.legT;
    if (wear.lower === 'fish') { const bk = lerp(0, 1, hung * (1 - m)), d0 = nrm(sub(an, kn)), back = add(side3(-1), [-0.15 * VW, 0.10, 0]), d1 = nrm(at3(add(d0, [0, 0.55 * (1 - hung), 0]), back, bk)), a0 = [an[0], Math.max(0.055 * z, an[1] * lerp(1, 0.8, bk)), an[2]], a1 = add(a0, d1, 0.12 * z), a2 = add(add(a0, d1, 0.23 * z), [0, 0.045 * z * bk, 0], 1), rk = 0.074 * t + 0.10 * S.rH, P = [R4(kn, rk), R4(at3(kn, a0, 0.6), 0.056 * t), R4(a0, 0.046 * t), R4(a1, 0.036 * t), R4(a2, 0.024 * z)].map((p, j) => j < 2 ? p : [p[0], Math.max(p[1], p[3] + 0.006), p[2], p[3]]);
      const o = pt(P[4]), e0 = pt(P[3]), dir = Math.atan2(o[1] - e0[1], o[0] - e0[0]), left = Math.cos(dir) < 0 ? -1 : 1, low = 1 - smooth((P[4][1] - 0.10 * z) / (0.30 * z)), rise = Math.atan2(-Math.sin(dir), left * Math.cos(dir)), goal = lerp(rise + 0.35 * pace.beat * m + 0.12 * m, 52 * D, low * 0.9), ang = left > 0 ? -goal : Math.PI + goal, M = gearM(o, [0, 0], [Math.cos(ang), Math.sin(ang)], k * 1.08);
      cloth([gearShape(M, [[0, -0.035], [0.050, 0.030], [0.150, 0.110], [0.215, 0.275, 1], [0.095, 0.225], [0, 0.165, 1], [-0.095, 0.225], [-0.215, 0.275, 1], [-0.150, 0.110], [-0.050, 0.030]])], tc, { sh: 0.026, rw: 5 }); for (const s of [-1, 1]) { gearInk(M, [[s * 0.030, 0.030], [s * 0.095, 0.120], [s * 0.165, 0.215]], 0.010, rgba(tc[2], 0.7)); gearInk(M, [[s * 0.012, 0.045], [s * 0.040, 0.115], [s * 0.068, 0.180]], 0.009, rgba(tc[2], 0.6)); }
      const F = [X.hips(), wrap([...X.hipB, R4(kn, rk)]), sw(P, 30)]; cloth(F, col, { sh: 0.055, rw: 5 }); gearScale(F, pt(h), Math.max(0.75, z), wear.scales || rgba(col[2], 0.55)); const W = []; for (let a = -50 - 54.5 * VW; a <= 151 - 54.5 * VW; a += 10) { const v = X.ring(0.17 + 0.012 * Math.cos(a * D * 6), a * D, 0.004); if (v) W.push(pt(v)); } g.save(); clipTo([...X.torso(true), ...F]); stroke(W, 27 * q, INK, 0.95); stroke(W, 19 * q, tc[0], 0.95); g.restore(); }
    if (wear.lower === 'smoke') { const sw2 = (v, u) => add(at3(at3(h, kn, clamp(u * 2)), an, clamp(u * 2 - 1)), side3(v * z)), ph = 0.05 * bt, end = sw2(0.02, 1), lo = Math.max(0.10 * z, end[1] + 0.02 * z), E = [end[0], lo, end[2]], at = (x, y) => add(add(E, side3(x * z)), [0, y * z, 0]), P = [R4(sw2(-0.020, 0.28), 0.070 * t + 0.34 * S.rH), R4(sw2(0.040 + ph, 0.50), 0.060 * t + 0.16 * S.rH), R4(sw2(0.070 - ph, 0.72), 0.058 * t), R4(at(0.020, 0.030), 0.043 * z), R4(at(-0.085, 0), 0.034 * z), R4(at(-0.175, 0.065), 0.028 * z), R4(at(-0.150, 0.165), 0.021 * z), R4(at(-0.062, 0.160), 0.014 * z), R4(at(-0.055, 0.095), 0.006 * z)];
      const c2 = P[2].slice(0, 3), wisp = sw([R4(add(c2, side3(0.02 * z)), 0.030 * z), R4(add(c2, add(side3(0.090 * z), [0, 0.020 * z, 0])), 0.020 * z), R4(add(c2, add(side3(0.120 * z), [0, 0.085 * z, 0])), 0.006 * z)], 12); const F = [X.hips(), wrap([...X.hipB, P[0]]), sw(P, 40), wisp]; cloth(F, col, { sh: 0.050, rw: 5 }); const pale = rgba(mixC(col[0], '#ffffff', 0.7), 0.85); g.save(); clipTo(F); stroke([sw2(0.035, 0.10), sw2(0.030, 0.32), sw2(0.080 + ph, 0.52), sw2(0.095 - ph, 0.74)].map(pt), 0.020 * k, pale, 0.05); stroke([sw2(-0.085, 0.20), sw2(-0.045, 0.40), sw2(0.010 + ph, 0.60)].map(pt), 0.015 * k, rgba(col[2], 0.5), 0.05); g.restore(); }
    if (wear.lower === 'ghost') { const all = !wear.top, W = (S.hipW + S.rH) * 1.12 + 0.02 * z, hemY = lerp(0.10 * z, Math.max(0.15 * z, an[1] + 0.09 * z), hung), c0 = [lerp(h[0], an[0], lerp(0.30, 0.6, hung)) - 0.25 * flow * z - 0.03 * z, hemY, 0], cx = pt(c0), hw = lerp(W * 0.94, W * 1.06, VW) * S0, tp = cx[1] - lerp(0.05, 0.16, hung) * z * S0, amp = 0.036 * k * lerp(0.6, 1, hung), n = 3, P = [[cx[0] - hw * 0.92, tp, 1], [cx[0] - hw * 1.02, cx[1] - 0.05 * k]]; for (let j = 0; j <= n * 4; j++) { const u = j / (n * 4); P.push([cx[0] + hw * lerp(-1.02, 1.02, u), cx[1] - amp * Math.cos(u * n * 2 * Math.PI + 0.5 * pace.beat) * (1 + 0.25 * Math.sin(j * 1.3)), 0]); } P.push([cx[0] + hw * 1.02, cx[1] - 0.05 * k], [cx[0] + hw * 0.92, tp, 1]);
      const er = lerp(0.085, 0.05, hung) * z, dw = hw / S0, hemB = [-1, 1].map(s => { const x = s * (dw - er), v = [c0[0] + (kF > 0.3 ? x / kF : 0), hemY + lerp(0.04, 0.12, hung) * z, kF > 0.3 ? 0 : -x]; return R4(v, er); }), F = [wrap([...X.hipB, ...hemB]), curve(P), X.hips(), ...(all ? [...X.torso(true)] : [])]; cloth(F, col, { sh: 0.060, rw: 5 }); g.save(); clipTo(F); const f = (a, b2) => { const s = pt(at3(h, c0, 0.25)); stroke([[lerp(s[0], cx[0], 0) + a * hw, s[1]], [lerp(s[0], cx[0], 0.6) + (a + b2) / 2 * hw, lerp(s[1], cx[1], 0.55)], [cx[0] + b2 * hw, cx[1] + 0.01 * k]], 0.011 * k, rgba(col[2], 0.45), 0.1); }; f(0.35, 0.50); f(-0.10, -0.02); f(-0.45, -0.52); g.restore(); } };
  const torso = nk => { const c = fabric(mc.color), j = fabric(mc.joint), lc = m => pt(X.front(...m, 0.012));
    const zf = (0.03 * q + S.rib.w * 0.35) * (1 - VW); if (mc.light) { cloth(nk, c, { sh: 0.02 }); cloth([...X.torso(true), X.hips()], c, { sh: 0.055, rw: 5 }); g.save(); X.clip(); const seam = P => { stroke(P.map(pt), 9 * q, rgba(mulC(mc.trim, 0.55), 0.55), 0.5); stroke(P.map(pt), 4.6 * q, mc.trim, 0.5); }; for (const m of [-1, 1]) seam([X.front(0.96, m * S.shW * 0.62, 0.01), X.front(0.80, m * S.rib.w * 0.95, 0.01), X.front(0.55, m * S.rib.w * 0.80, 0.01), X.front(0.28, m * S.waist.w * 0.9, 0.01), X.front(0.04, m * S.hipW * 0.55, 0.01)]); g.restore(); const p = lc([0.70, zf * 1.2]); gearFill(ell(p[0], p[1], 25 * q, 26 * q), INK); gearFill(ell(p[0], p[1], 20.5 * q, 21.5 * q), mc.trim); gearFill(ell(p[0], p[1], 11 * q, 12 * q), '#ffffff'); return; }
    cloth(nk, j, { sh: 0.02 }); for (const u of [1.10, 1.17]) { const w = 0.054 * q * (1 + 0.5 * S.w); ln([T(u, 0.02, -w), T(u - 0.012, w * 1.05, 0), T(u, 0.02, w)], 3.4, j[2], 0.3); }
    const chest = wrap([...X.chestB(0.93), ...X.ribB, ...(S.belly > 0.05 ? X.belB : [])]); cloth([...X.torso(true), X.hips()], j, { sh: 0.050, rw: 5 }); for (const u of [0.24, 0.31]) { const P = []; for (let a = -50 - 54.5 * VW; a <= 151 - 54.5 * VW; a += 12) { const v = X.ring(u, a * D, 0.002); if (v) P.push(pt(v)); } if (P.length > 2) { g.save(); X.clip(); stroke(P, 4 * q, j[2], 0.5); g.restore(); } } cloth([X.hipsLow()], c, { sh: 0.040, rw: 5 }); cloth([chest], c, { sh: 0.055, rw: 5 });
    const w = S.rib.w + S.rib.r * 0.30, E = (u, v, r) => [...pt(X.front(u, zf + v * w * lerp(0.9, 1, VW), 0.012)), r]; g.save(); g.clip(chest); cloth([curve([E(0.86, 0.62), E(0.86, -0.62), E(0.72, -0.70), E(0.58, -0.62), E(0.56, 0), E(0.58, 0.62), E(0.72, 0.70)])], fabric(mixC(mc.color, '#ffffff', 0.42)), { sh: 0.018, rw: 3 }); g.restore();
    [[0.34, mc.trim], [-0.34, '#ff8a5c']].forEach(([v, col]) => { const p = lc([0.755, zf + v * w]); gearFill(ell(p[0], p[1], 14 * q, 14 * q), INK); gearFill(ell(p[0], p[1], 10.5 * q, 10.5 * q), col); gearFill(ell(p[0] + 3 * q, p[1] - 4 * q, 3.2 * q, 3.2 * q), 'rgba(255,255,255,.9)'); }); ln([X.front(0.635, zf + w * 0.40, 0.012), X.front(0.632, zf, 0.012), X.front(0.635, zf - w * 0.40, 0.012)], 6, rgba(j[0], 0.9), 0.5); };
  const item = (a, i, over) => { const it = a.item; if (!it || it.w < 0.02) return; const w = wear.hold, K = GEAR_HOLD[w.type]; if ((it.how === 'arm' || !!it.over) !== !!over) return; const c = fabric(w.color || K.c), o = { gem: w.gem, blade: w.blade, len: K.len, sx: 1 }, near = !i, flip = near && VW >= 0.5 ? -1 : 1;
    g.save(); if (it.w < 0.98) g.grp(`opacity="${it.w.toFixed(2)}"`);
    if (it.how === 'own') ownItem(it, i, w, k, X.time || 0); else if (it.how === 'arm') { const p = pt(add(it.fore, [0.02 * z, 0, (near ? 1 : -1) * 0.02 * z])); o.sx = near ? lerp(0.90, 1, VW) : lerp(0.66, 1, VW); GEAR_ART.shield(gearM(p, p, [p[0] + 0.06, p[1] - 1], k), c, o); }
    else if (it.how === 'under') { const p = pt(it.base), f = nrm(sub(a.wr, a.el)); o.sx = lerp(1, 0.42, VW); const an = lerp(-6 * D - 0.35 * f[0], -76 * D, VW); GEAR_ART.skateboard(gearM(p, [0, 0], [Math.cos(an), Math.sin(an)], k), c, o); }
    else { const A = pt(it.base), B2 = pt(it.top), L = Math.hypot(B2[0] - A[0], B2[1] - A[1]), full = it.how === 'plant' ? K.len * k : 0.4 * k, tilt = VW * (near ? -1 : 1) * (it.how === 'plant' || K.plumb ? 0  : it.fit ? it.fit / D : Math.min(16, Math.abs(K.far)) * (K.far < 0 ? -1 : 1)) * D, x = B2[0] - A[0], y = B2[1] - A[1], M0 = gearM(A, [0, 0], [x * Math.cos(tilt) - y * Math.sin(tilt), x * Math.sin(tilt) + y * Math.cos(tilt)], k, flip), sc = it.how === 'plant' ? L / full : 1, M = (u, v) => M0(u, v * sc); M.k = k; if (it.how === 'plant') M.fat = 1.16; GEAR_ART[w.type](M, c, o); }
    g.restore(); };
  return { back() { if (wear.wings) wings(); if (wear.back) slung(); }, tail() { if (wear.tail) tail(); }, strap, lower, torso, item, leg: i => gearLeg(legs[i], i, S, mc, X.shoes),
    scaleArm(a) { if (wear.scales && !mc) gearScale([sw([R4(at3(a.sh, a.el, 0.12), 0.040 * S.armT), R4(at3(a.sh, a.el, 0.8), 0.032 * S.armT)], 6), sw([R4(at3(a.el, a.wr, 0.1), 0.030 * S.armT), R4(at3(a.el, a.wr, 0.7), 0.024 * S.armT)], 6)], pt(a.sh), 0.8 * z, wear.scales); },
    scaleLeg(i) { const l = legs[i]; if (wear.scales && !mc) gearScale([sw([R4(at3(l.hip, l.knee, 0.3), 0.066 * S.legT), R4(l.knee, 0.046 * S.legT), R4(at3(l.knee, l.ank, 0.75), 0.030 * S.legT)], 12)], pt(l.hip), 0.9 * z, wear.scales); },
    scaleBody() { if (wear.scales && !mc && !wear.top) gearScale(X.torso(), pt(T(0.6, 0, 0)), z, wear.scales); } };
}
// ===== 7-arms.js =====
// Many arms, the things gods and heroes hold, the flute at the lips, and the cross-legged seat.
// Everything here runs only when `wear.arms`, one of the new things in `wear.hold`, or one of the gestures `bless`, `flute`, `lotus` is present.
// ---------- poses of the locked hand (hand3.js itself is untouched)
const ARMH = {
  open: { f: [[1, 4, 2], [0, 3, 2], [1, 4, 3], [3, 6, 4]], fan: 0.45, th: [[0.018, 0.022, 0.006], [0.046, 0.046, 0.010], [0.071, 0.063, 0.013], [0.093, 0.071, 0.016]], turn: 0, flex: 0 },
  soft: { f: [[8, 14, 8], [10, 16, 9], [13, 20, 11], [17, 24, 13]], fan: 0.7, th: [[0.018, 0.022, 0.006], [0.047, 0.047, 0.012], [0.073, 0.062, 0.017], [0.095, 0.068, 0.022]], turn: 0, flex: 0 },
  point: { f: [[1, 5, 3], [68, 92, 48], [73, 94, 50], [77, 92, 50]], fan: 0.1, th: [[0.020, 0.024, 0.008], [0.050, 0.040, 0.030], [0.076, 0.024, 0.050], [0.088, 0.002, 0.058]], turn: 0, flex: 0 },
  cup: { f: [[16, 22, 12], [18, 24, 13], [20, 26, 14], [22, 28, 15]], fan: 1.0, th: [[0.018, 0.022, 0.006], [0.044, 0.050, 0.014], [0.066, 0.070, 0.024], [0.086, 0.082, 0.032]], turn: 0, flex: 0 },
  wrap: { f: [[44, 60, 28], [48, 62, 30], [52, 64, 32], [56, 64, 32]], fan: 0.3, th: [[0.018, 0.024, 0.008], [0.047, 0.047, 0.024], [0.074, 0.050, 0.044], [0.094, 0.040, 0.056]], turn: 0, flex: 0 },
  gyan: { f: [[50, 50, 25], [7, 13, 8], [11, 17, 10], [16, 22, 12]], fan: 0.9, th: [[0.018, 0.022, 0.006], [0.048, 0.044, 0.022], [0.074, 0.044, 0.046], [0.094, 0.035, 0.066]], turn: 0, flex: 0 } };
const armsFist = Object.assign({}, H3.fist, { turn: 0, flex: 0 });
// ---------- the things. how = how the real hand carries it (7-gear.js), arm = how a raised extra hand holds it
Object.assign(GEAR_HOLD, {
  mace: { how: 'up', far: 14, near: 60, c: GEAR_GOLD }, sabre: { how: 'up', far: 14, near: 60, c: '#7a4a2b' }, lotus: { how: 'up', far: 14, near: 30, c: '#f08aa8' }, conch: { how: 'up', far: 4, near: 8, c: '#fbf1e2', pose: 'wrap', arm: 'wrap' },
  drum: { how: 'up', far: 8, near: 16, c: '#b8542f' }, scripture: { how: 'up', far: 4, near: 10, c: '#a8602f', pose: 'wrap', arm: 'wrap' }, flute: { how: 'up', far: 34, near: 62, c: '#dda94a' },
  rosary: { how: 'low', far: 0, near: 0, plumb: 1, c: '#8a4424', pose: 'wrap', arm: 'bead' }, discus: { how: 'own', own: 'finger', c: GEAR_GOLD, arm: 'finger' }, sweets: { how: 'own', own: 'palm', c: GEAR_GOLD, arm: 'palm' }, goldpot: { how: 'own', own: 'palm', c: '#d98a2f', arm: 'palm' },
  plough: { how: 'own', own: 'shoulder', c: GEAR_WOOD }, veena: { how: 'own', own: 'across', both: 1, c: '#b8692f' } });
specOf.gear.hold = Object.keys(GEAR_HOLD);
// a wheel of points round (u, v)
const armsRound = (u, v, r, n, f) => { const P = []; for (let j = 0; j < n; j++) { const a = j * 2 * Math.PI / n; P.push([u + r * f(j) * Math.sin(a), v + r * f(j) * Math.cos(a)]); } return P; };
Object.assign(GEAR_ART, {
  mace(M, c, o) { const d = fabric(o.gem || mulC(c[0], 0.78)); cloth([gearRod(M, [[0, -0.15, 0.016], [0, 0.10, 0.0155], [0, 0.36, 0.017]])], c, { sh: 0.009, rw: 3 }); cloth([gearBall(M, 0, -0.165, 0.024)], d, { sh: 0.009, rw: 2.4 });
    const H = gearShape(M, [[-0.030, 0.345], [-0.085, 0.385], [-0.108, 0.450], [-0.092, 0.520], [-0.038, 0.560], [0.038, 0.560], [0.092, 0.520], [0.108, 0.450], [0.085, 0.385], [0.030, 0.345]]); cloth([gearRod(M, [[0, 0.55, 0.030], [0, 0.590, 0.020], [0, 0.625, 0.006]])], d, { sh: 0.010, rw: 2.6 }); cloth([H], c, { sh: 0.030, rw: 5 });
    g.save(); g.clip(H); for (const u of [-0.082, -0.044, 0, 0.044, 0.082]) gearInk(M, [[u * 0.42, 0.565], [u * 1.02, 0.500], [u * 1.10, 0.440], [u * 0.42, 0.340]], 0.0085, rgba(c[2], 0.75), 0.25); g.restore(); gearGlint(M, 0.034, 0.505, 0.010);
    cloth([gearRod(M, [[-0.034, 0.340, 0.013], [0.034, 0.340, 0.013]]), gearRod(M, [[-0.026, 0.306, 0.010], [0.026, 0.306, 0.010]])], d, { sh: 0.007, rw: 2.4 }); },
  sabre(M, c, o) { cloth([gearShape(M, [[-0.020, 0.06, 1], [-0.016, 0.22], [-0.030, 0.40], [-0.070, 0.560], [-0.120, 0.665, 1], [-0.020, 0.625], [0.050, 0.500], [0.050, 0.340], [0.026, 0.180], [0.024, 0.06, 1]])], fabric(o.blade || GEAR_STEEL), { sh: 0.018, rw: 4 }); gearInk(M, [[0.006, 0.10], [0.012, 0.28], [-0.006, 0.46], [-0.066, 0.605]], 0.009, 'rgba(60,70,110,.42)');
    const t = fabric(o.gem || GEAR_GOLD); cloth([gearRod(M, [[0, -0.09, 0.0155], [0, 0.05, 0.0155]])], c, { sh: 0.008, rw: 2.4 }); cloth([gearRod(M, [[-0.058, 0.084, 0.010], [-0.040, 0.062, 0.013], [0, 0.058, 0.016], [0.040, 0.062, 0.013], [0.058, 0.040, 0.010]]), gearShape(M, [[-0.040, -0.092], [0, -0.082], [0.040, -0.092], [0.024, -0.114], [-0.024, -0.114]]), gearBall(M, 0, -0.122, 0.013)], t, { sh: 0.008, rw: 2.6 }); },
  lotus(M, c, o) { const st = fabric('#5f9a4a'), dk = fabric(mixC(c[0], '#c8387a', 0.38)), lt = fabric(mixC(c[0], '#ffffff', 0.26)), y = 0.150; cloth([gearRod(M, [[-0.012, -0.200, 0.007], [0.006, -0.09, 0.0085], [0, 0.03, 0.009], [0, y, 0.010]])], st, { sh: 0.005, rw: 2 });
    const leaf = (a, l, w, k) => { const x = Math.sin(a * D), z = Math.cos(a * D), at = (p, q) => [x * p + z * q, y + z * p - x * q]; cloth([gearShape(M, [at(0, 0), at(l * 0.42, w), at(l * 0.80, w * 0.62), [...at(l, 0), 1], at(l * 0.80, -w * 0.62), at(l * 0.42, -w)])], k, { sh: 0.012, rw: 3 }); };
    for (const a of [-98, 98, -70, 70]) leaf(a, 0.108, 0.026, dk); for (const a of [-44, 44, -20, 20]) leaf(a, 0.122, 0.030, c); cloth([gearShape(M, [[-0.024, y + 0.050], [-0.022, y + 0.084], [0, y + 0.092], [0.022, y + 0.084], [0.024, y + 0.050]])], fabric(o.gem || '#ffd95a'), { sh: 0.006, rw: 2 }); for (const a of [-56, 56, -27, 27]) leaf(a, 0.092, 0.029, lt); leaf(0, 0.084, 0.031, lt); cloth([gearShape(M, [[-0.026, y + 0.004], [0, y - 0.016], [0.026, y + 0.004], [0, y + 0.020]])], st, { sh: 0.006, rw: 2 }); },
  conch(M, c, o) { const p = fabric(o.gem || '#f3a79a'); cloth([gearShape(M, [[0, 0.168, 1], [0.018, 0.138], [0.030, 0.120], [0.034, 0.104], [0.062, 0.086], [0.082, 0.045], [0.078, -0.004], [0.052, -0.062], [0.022, -0.110], [0.004, -0.132, 1], [-0.018, -0.104], [-0.040, -0.050], [-0.062, 0.006], [-0.066, 0.052], [-0.052, 0.086], [-0.032, 0.104], [-0.028, 0.120], [-0.016, 0.140]])], c, { sh: 0.022, rw: 4.4 });
    cloth([gearShape(M, [[0.046, 0.064], [0.066, 0.030], [0.060, -0.012], [0.036, -0.062], [0.012, -0.106, 1], [0.020, -0.050], [0.024, 0.010]])], p, { sh: 0.008, rw: 2.4, x: { lw: LW() * 0.6 } }); const l = rgba(mixC(c[2], '#a86a4a', 0.5), 0.75); gearInk(M, [[-0.050, 0.084], [0, 0.066], [0.062, 0.084]], 0.0075, l, 0.2); gearInk(M, [[-0.030, 0.110], [0, 0.098], [0.032, 0.110]], 0.0070, l, 0.2); gearInk(M, [[-0.018, 0.136], [0, 0.127], [0.018, 0.136]], 0.006, l, 0.2); gearInk(M, [[-0.058, 0.040], [-0.024, 0.020], [0.012, 0.034]], 0.006, rgba(c[2], 0.4), 0.05); },
  drum(M, c, o) { const s = fabric(o.gem || '#f3e3c4'), n = 0.108; for (const m of [-1, 1]) { gearInk(M, [[0.012, 0.004 * m], [0.060, 0.030 * m], [0.082, 0.052 * m]], 0.006, '#5a3a2a', 0.8); }
    cloth([1, -1].map(m => gearShape(M, [[-0.022, 0, 1], [-0.030, m * 0.030], [-0.066, m * n, 1], [0.066, m * n, 1], [0.030, m * 0.030], [0.022, 0, 1]])), c, { sh: 0.018, rw: 3.6 }); for (const m of [1, -1]) { for (const u of [-0.8, -0.27, 0.27, 0.8]) gearInk(M, [[u * 0.022, m * 0.012], [(u + 0.24) * 0.058, m * (n - 0.012)], [(u + 0.10) * 0.06, m * (n - 0.012)]], 0.0055, 'rgba(255,240,210,.85)', 0.9); cloth([gearRod(M, [[-0.062, m * n, 0.0125], [0, m * (n + 0.003), 0.0135], [0.062, m * n, 0.0125]])], s, { sh: 0.006, rw: 2.6 }); }
    cloth([gearBall(M, 0.088, 0.056, 0.014), gearBall(M, 0.088, -0.056, 0.014)], fabric('#c8242f'), { sh: 0.005, rw: 2 }); },
  scripture(M, c, o) { const q = (a, b, l, h) => gearShape(M, [[a, l, 1], [a, h, 1], [b, h, 1], [b, l, 1]]), y = 0.012; cloth([q(-0.140, 0.140, y, y + 0.112)], fabric('#f4e2b8'), { sh: 0.010, rw: 3 }); for (const v of [0.040, 0.056, 0.072, 0.088]) gearInk(M, [[-0.138, y + v - 0.006], [0, y + v - 0.006], [0.138, y + v - 0.006]], 0.005, 'rgba(120,80,40,.55)', 0.9);
    cloth([q(-0.150, 0.150, y - 0.012, y + 0.022), q(-0.150, 0.150, y + 0.096, y + 0.128)], c, { sh: 0.009, rw: 3 }); const t = fabric(o.gem || '#c8242f'); for (const u of [-0.082, 0.082]) cloth([gearRod(M, [[u, y - 0.010, 0.0075], [u, y + 0.126, 0.0075]])], t, { sh: 0.004, rw: 1.8 }); cloth([gearBall(M, 0.082, y + 0.058, 0.013)], fabric(GEAR_GOLD), { sh: 0.005, rw: 2 }); },
  flute(M, c, o) { const t = fabric(o.gem || '#c8242f'), a = o.a === undefined ? -0.22 : o.a, b = a + 0.62, P = v => lerp(a, b, v); if (!o.play) { gearInk(M, [[0, P(0.90)], [0.030, P(0.84)], [0.036, P(0.72)]], 0.006, t[0], 0.6); cloth([gearShape(M, [[0.036, P(0.73)], [0.048, P(0.67)], [0.046, P(0.61)], [0.026, P(0.61)], [0.025, P(0.67)]])], t, { sh: 0.005, rw: 2 }); }
    cloth([gearRod(M, [[0, a, 0.0125], [0, P(0.5), 0.0130], [0, b, 0.0125]])], c, { sh: 0.008, rw: 3 }); for (const v of [0.045, 0.30, 0.955]) cloth([gearRod(M, [[-0.004, P(v), 0.0138], [0.004, P(v), 0.0138]])], t, { sh: 0.004, rw: 2 }); for (const v of [0.12, 0.44, 0.52, 0.60, 0.70, 0.78, 0.86]) gearFill(gearBall(M, 0.003, P(v), 0.0042), INK); },
  rosary(M, c, o) { const n = 22, B = (u, v, r, k) => { gearFill(gearBall(M, u, v, r + 0.0035), INK); gearFill(gearBall(M, u, v, r), k); gearFill(gearBall(M, u + 0.003, v + 0.004, r * 0.32), 'rgba(255,235,205,.8)'); }; for (let j = 0; j < n; j++) { const a = (j + 0.5) / n * 2 * Math.PI, y = -0.112 - 0.112 * -Math.cos(a), w = 0.050 * Math.sin(a) * (0.62 + 0.38 * Math.min(1, -y / 0.13)); B(w, y, 0.0085, c[0]); } B(0, -0.242, 0.013, o.gem || GEAR_GOLD); for (const u of [-0.010, 0, 0.010]) gearInk(M, [[u * 0.3, -0.254], [u, -0.292]], 0.006, o.gem || '#c8242f', 0.5); },
  discus(M, c, o) { const t = o.spin || 0, X = o.sx || 1, W = (r, n, f) => armsRound(0, 0, r, n, f).map(([u, v]) => { const a = Math.atan2(u, v) + t, l = Math.hypot(u, v); return [l * Math.sin(a) * X, l * Math.cos(a)]; }), R = W(0.122, 32, j => j & 1 ? 0.86 : 1); cloth([gearShape(M, R.map(([u, v], j) => [u, v, j & 1 ? 0 : 1]))], c, { sh: 0.020, rw: 4 });
    const e = r => { const p = []; for (let j = 0; j < 16; j++) { const a = j * Math.PI / 8; p.push([r * X * Math.sin(a), r * Math.cos(a)]); } return gearShape(M, p); }; gearFill(e(0.086), INK); gearFill(e(0.081), mixC(c[0], '#fff2c8', 0.72)); for (let j = 0; j < 8; j++) { const a = t + j * Math.PI / 4; gearInk(M, [[0, 0], [0.084 * X * Math.sin(a), 0.084 * Math.cos(a)]], 0.0105, mulC(c[0], 0.78), 0.8); }
    cloth([e(0.030)], fabric(o.gem || '#c8242f'), { sh: 0.008, rw: 2.4 }); gearGlint(M, 0.008 * X, 0.010, 0.006); },
  sweets(M, c, o) { const l = fabric(o.gem || '#f5a02c'), B = (u, v) => { cloth([gearBall(M, u, v, 0.036)], l, { sh: 0.012, rw: 3 }); for (const [x, y] of [[-0.012, 0.010], [0.010, 0.016], [0.004, -0.006], [-0.016, -0.010], [0.018, -0.002]]) gearFill(gearBall(M, u + x, v + y, 0.0036), rgba(l[2], 0.6)); }; B(0, 0.146); for (const [u, v] of [[-0.036, 0.112], [0.036, 0.112], [-0.066, 0.078], [0.066, 0.078], [0, 0.084]]) B(u, v);
    cloth([gearShape(M, [[-0.112, 0.076, 1], [-0.096, 0.032], [-0.050, 0.004], [0, -0.002], [0.050, 0.004], [0.096, 0.032], [0.112, 0.076, 1]])], c, { sh: 0.018, rw: 4 }); cloth([gearRod(M, [[-0.112, 0.076, 0.009], [0, 0.070, 0.009], [0.112, 0.076, 0.009]])], fabric(mixC(c[0], '#fff0b8', 0.35)), { sh: 0.004, rw: 2 }); },
  goldpot(M, c, o) { const l = fabric(o.gem || '#ffd24a'), coin = (u, v, r = 0.021) => { cloth([gearBall(M, u, v, r)], l, { sh: 0.006, rw: 2.4 }); gearFill(gearBall(M, u, v, r * 0.55), rgba(l[2], 0.28)); }; for (const [u, v] of [[0, 0.196], [-0.026, 0.184], [0.026, 0.186], [-0.044, 0.168], [0.044, 0.170], [-0.012, 0.172], [0.014, 0.168]]) coin(u, v);
    cloth([gearShape(M, [[-0.046, 0.146, 1], [-0.050, 0.126], [-0.086, 0.094], [-0.094, 0.050], [-0.062, 0.006], [0, -0.002], [0.062, 0.006], [0.094, 0.050], [0.086, 0.094], [0.050, 0.126], [0.046, 0.146, 1]])], c, { sh: 0.024, rw: 4.4 }); cloth([gearRod(M, [[-0.056, 0.152, 0.011], [0, 0.148, 0.011], [0.056, 0.152, 0.011]])], c, { sh: 0.005, rw: 2.4 }); gearInk(M, [[-0.086, 0.082], [0, 0.066], [0.086, 0.082]], 0.012, l[0], 0.8); gearInk(M, [[-0.088, 0.040], [0, 0.022], [0.088, 0.040]], 0.007, l[0], 0.8); coin(0.050, 0.128, 0.018); },
  plough(M, c, o) { const s = fabric(o.blade || GEAR_STEEL), gd = fabric(o.gem || GEAR_GOLD);   // a hala: a long beam that bends over into a hook with an iron share
    cloth([gearShape(M, [[0.285, 0.640, 1], [0.400, 0.430, 1], [0.255, 0.560], [0.205, 0.625, 1]])], s, { sh: 0.018, rw: 4 }); cloth([gearRod(M, [[0, -0.17, 0.016], [0, 0.30, 0.018], [0, 0.56, 0.023], [0.028, 0.690, 0.027], [0.110, 0.745, 0.030], [0.200, 0.705, 0.032], [0.270, 0.605, 0.026]])], c, { sh: 0.012, rw: 3 });
    for (const [a, b] of [[[-0.024, 0.520], [0.024, 0.520]], [[-0.024, 0.550], [0.026, 0.548]], [[0.196, 0.655], [0.262, 0.690]]]) cloth([gearRod(M, [[...a, 0.010], [...b, 0.010]])], gd, { sh: 0.004, rw: 2 }); },
  veena(M, c, o) { const t = fabric(o.gem || GEAR_GOLD), w = fabric(mixC(c[0], '#f6dfae', 0.62)); cloth([gearShape(M, armsRound(0.066, 0.640, 0.080, 12, j => 1))], c, { sh: 0.026, rw: 4.4 }); gearInk(M, [[0.010, 0.690], [0.066, 0.664], [0.132, 0.690]], 0.007, rgba(c[2], 0.5));
    cloth([gearShape(M, [[-0.026, 0.90], [-0.026, 0.10, 1], [0.026, 0.10, 1], [0.026, 0.90]])], fabric(mulC(c[0], 0.80)), { sh: 0.010, rw: 3 }); cloth([gearRod(M, [[0, 0.885, 0.026], [0.012, 0.940, 0.023], [0.050, 0.970, 0.019], [0.082, 0.948, 0.015], [0.078, 0.916, 0.011]])], t, { sh: 0.010, rw: 3 }); for (const [u, v] of [[-0.044, 0.800], [0.044, 0.770], [-0.044, 0.846], [0.044, 0.822]]) cloth([gearRod(M, [[u * 0.6, v, 0.006], [u, v, 0.0105]])], t, { sh: 0.004, rw: 2 });
    const B = gearShape(M, [[0, 0.142], [0.078, 0.112], [0.128, 0.034], [0.112, -0.062], [0.048, -0.118], [-0.048, -0.118], [-0.112, -0.062], [-0.128, 0.034], [-0.078, 0.112]]); cloth([B], c, { sh: 0.036, rw: 5 }); cloth([gearShape(M, armsRound(0, 0.012, 0.094, 12, () => 1))], w, { sh: 0.012, rw: 3, x: { lw: LW() * 0.6 } }); for (const [u, v] of [[-0.046, 0.048], [0.046, 0.048]]) gearFill(gearBall(M, u, v, 0.013), rgba(c[2], 0.85)); cloth([gearRod(M, [[-0.040, -0.030, 0.0085], [0.040, -0.030, 0.0085]])], fabric('#5a3222'), { sh: 0.003, rw: 1.6 });
    for (let j = 0; j < 11; j++) gearInk(M, [[-0.026, 0.19 + j * 0.052], [0.026, 0.19 + j * 0.052]], 0.0065, t[0], 0.9); for (const u of [-0.012, 0, 0.012]) gearInk(M, [[u * 1.4, -0.076], [u, 0.3], [u, 0.88]], 0.0042, '#fff4da', 0.8); },
});
// ---------- putting a hand where it should be, in space
// lays the hand along X with its palm toward Z; the arm still ends at the same wrist. Returns what drawArm needs
function layHand(wr, X, Z, i, h) {
  X = nrm(X); if (Math.hypot(X[0], X[1]) < 0.02) X = nrm([0.02, X[1], X[2]]); Z = nrm(sub(Z, X.map(v => v * dot(X, Z)))); const Y = i ? cross(Z, X) : cross(X, Z), hel = add(wr, X, -0.25), F = handFrame(hel, wr, i, {});
  return { hel, turn: Math.atan2(dot(Y, F.z), dot(Y, F.y)) / D - (h.turn || 0), dev: 0 }; }
const armsFrame = a => handFrame(a.hel || a.el, a.wr, a.i, { turn: a.hand.turn + (a.turn || 0), flex: a.hand.flex, dev: a.dev || 0 });
const armsAt = (F, x, y, z, k) => F.o.map((v, n) => v + k * (x * F.x[n] + y * F.y[n] + z * F.z[n]));
// where a thing sits in a hand and how it stands: [point, direction] in space
function armsHold(mode, F, S, U) {
  if (mode === 'finger') return [armsAt(F, 0.186, 0.028, 0.004, S.hand), F.x]; if (mode === 'palm') return [armsAt(F, 0.062, 0, 0.018, S.hand), [0, 1, 0]]; if (mode === 'bead') return [armsAt(F, 0.100, 0.034, 0.068, S.hand), [0, 1, 0]];
  return [armsAt(F, 0.085, 0, 0.026, S.hand), F.y]; }
function armsThing(type, w, G, dir, k, flip, o = {}) { const K = GEAR_HOLD[type], c = fabric(w.color || K.c), A = pt(G), B = pt(add(G, dir, 0.4)), M = gearM(A, A, B, k, flip); GEAR_ART[type](M, c, Object.assign({ gem: w.gem, blade: w.blade, len: K.len, sx: 1 }, o)); }
// ---------- extra arms
const ARM_FAN = [[], [42], [60, 6], [66, 27, -14], [70, 40, 8, -26]];
const slimSleeve = (r, a) => r.map((v, j) => v * (j ? 0.90 : 0.86) * (a.many > 2 ? 0.92 : 1));   // sleeves that lie side by side are cut closer
function armList(v) { const L = typeof v === 'number' ? Array.from({ length: Math.max(0, v - 2) }, () => ({})) : (v && v.back || []); let n = 0; return L.slice(0, 8).map(q => { q = typeof q === 'string' ? { hold: q } : q || {}; const s = q.side ? (q.side === 'far' ? 1 : 0) : n++ & 1; return { i: s, pose: q.pose, hold: q.hold && gearIs(q.hold) }; }); }
function extraArms(X, wear, d) {
  const { S, T, up, flow } = X, { fwd, smp, pace } = d, z = S.h, L = S.up + S.fo, t = smp.time || 0, all = armList(wear.arms), lat = nrm(sub(T(0.97, 0, 1), T(0.97, 0, 0))), out = [];
  for (const i of [1, 0]) { const mine = all.filter(q => q.i === i), n = mine.length, s = i ? -1 : 1; mine.forEach((q, r) => {
    const K = q.hold && GEAR_HOLD[q.hold.type], mode = q.hold ? K.arm || 'rod' : null, give = q.pose === 'give' || q.pose === 'low', at = give ? -46 : ARM_FAN[n][r], sway = 5 * Math.abs(flow) * -1 + 2.4 * pace.beat * pace.mv * s + 1.3 * Math.sin(t * 1.7 - r * 0.7 + i), th = (at + sway) * D, reach = give ? 0.93 : n === 1 ? 0.80 : [0.90, 0.86, 0.80, 0.80][r];
    const sh = T(0.955 - 0.03 * r, -(0.026 + 0.010 * r) * z, s * S.shW * (0.95 - 0.05 * r)), f = (i ? 0.42 : -0.32) * (1 - VW) - 0.25 * flow, go = nrm(add(add(lat.map(v => v * s * Math.cos(th)), up, Math.sin(th)), fwd, f)); let wr = add(sh, go, L * reach);
    if (!smp.airborne) wr[1] = Math.max(wr[1], 0.03); const O = lat.map(v => v * s), pole = add(add(O, up, give ? 0.3 : -0.9 + 0.5 * Math.sin(th)), fwd, -0.15), el = ik3(sh, wr, S.up, S.fo, pole), see = nrm(at3(fwd, VIEWD, 0.75)), UP = nrm(at3(up, [0, 1, 0], 0.5));
    const h = q.hold ? { rod: armsFist, wrap: ARMH.wrap, finger: ARMH.point, palm: ARMH.cup, bead: ARMH.gyan }[mode] : q.pose === 'bless' || give ? ARMH.open : ARMH.soft; let H;
    if (mode === 'rod' || mode === 'wrap') { const Y = nrm(add(UP, O, 0.16)), x0 = nrm(add(add(O, UP, 0.45), fwd, 0.25)), x = nrm(sub(x0, Y.map(v => v * dot(x0, Y)))); H = layHand(wr, nrm(add(x, UP, 0.0)), i ? cross(x, Y) : cross(Y, x), i, h); }
    else if (mode === 'palm') H = layHand(wr, add(add(O, fwd, 0.55), UP, 0.12), UP, i, h);
    else if (give) H = layHand(wr, add(UP.map(v => -v), O, 0.30), see, i, h);
    else H = layHand(wr, add(UP, O, mode === 'finger' ? 0.05 : 0.30), see, i, h);
    out.push({ i, s, r, n, at, hold: q.hold, mode, a: Object.assign({ sh, el, wr, i, hand: h, extra: 1, many: n }, H) }); }); }
  const k = S0 * z;
  const thing = (q, over) => { if (!q.hold) return; const type = q.hold.type, K = GEAR_HOLD[type], front = K.how === 'arm' || q.mode === 'bead'; if (front !== over) return; const F = armsFrame(q.a); let [G, dir] = armsHold(q.mode, F, S); const flip = q.i ? 1 : -1;
    if (K.how === 'plant') { const sc = type === 'broom' || type === 'staff' ? 0.72 : 0.76; G = add(G, dir, -0.58 * K.len * sc * z); armsThing(type, q.hold, G, dir, k * sc, flip); return; }
    if (K.plumb) dir = [0, 1, 0]; if (K.how === 'under') return; armsThing(type, q.hold, G, dir, k * (type === 'plough' || type === 'veena' ? 0.86 : 1), flip, { spin: t * 2.2, sx: type === 'shield' ? 0.92 : 1 }); };
  // the uppermost arm on each side runs into the slope of the shoulder without a line: a bridge from the slope to the arm, and no outline where it lies
  const top = wear.top, plain = top && !wear.machine && (top.sleeves === undefined || top.sleeves > 0) && !['vest', 'robe', 'armor', 'suit', 'kimono', 'shawl'].some(n => wear[n]) && !top.stripes && !top.pattern, w0 = clamp(z / 1, 0.5, 1.15), roots = []; let col = null;
  const bridge = q => { const r = (col === C.skin ? 0.0455 : 0.052) * S.armT; return sw([R4(T(1.035, -0.010, q.s * S.shW * 0.46), 0.026 * w0), R4(at3(T(1.01, -0.014, q.s * S.shW * 0.80), q.a.sh, 0.4), 0.036 * w0), R4(at3(q.a.sh, q.a.el, 0.30 * seen(q.a)), r * 0.80)], 14); }, seen = a => { const p = pt(a.sh), e = pt(a.el); return Math.hypot(e[0] - p[0], e[1] - p[1]) / (S.up * S0); };
  // the near edge of an open sleeve, where the bare arm comes out
  const rim = a => { const v = top.sleeves === undefined ? 1.8 : top.sleeves, lo = v > 1, A = lo ? a.el : a.sh, E = lo ? a.wr : a.el, d = sub(E, A), ra = 0.053 * S.armT, lz = top.loose || 0, rr = lo ? 0.0245 * S.armT + 0.018 + lz * 0.018 + (top.bell || 0) * 0.026 * S.armT : slimSleeve([0, (ra * 1.16 + lz * 0.010) * 1.08], a)[1], p = at3(A, E, lo ? v - 1 : v), o = pt(p), e = pt(E), ang = Math.atan2(o[1] - e[1], o[0] - e[0]), P = disc(p, d, rr, 40).map(q => [wrapPi(Math.atan2(q[1] - o[1], q[0] - o[0]) - ang), q]).filter(q => Math.abs(q[0]) < 1.65).sort((x, y) => x[0] - y[0]).map(q => q[1]); if (P.length > 2) stroke(P, LW() * 1.1, INK, 0.9); };
  const X_ = { list: out, roots, torso(P) { g.save(); roots.forEach(outside); form(P, { fill: C.skin, lw: LW(), sh: 0 }); g.restore(); form(P, { fill: C.skin, shade: C.skinS, shade2: C.skinD, sh: 18, rim: C.rim, rw: 4, lw: 0 }); X_.melt(); },
    melt() { if (col) { g.fillStyle = col; roots.forEach(P => g.fill(P)); } },
    draw(arms, B, armOn, G) { const keep = arms.slice(), b0 = B.bare, bare = G.bareChest && !wear.machine && wear.lower !== 'ghost'; col = bare ? C.skin : plain ? fabric(top.color || '#e8e0d0')[0] : null; B.bare = bare ? bareTorso(X, S, T, arms) : null;
      for (const q of out) { arms[q.i] = q.a; thing(q, false); armOn(q.i); if (G.sleeveOpen(q.i)) rim(q.a); arms[q.i] = keep[q.i]; if (col && q.r === 0 && q.at > 15 && seen(q.a) > 0.55 && (q.i || VW >= 0.5)) { const P = bridge(q), arm = sw([R4(q.a.sh, 0.05 * S.armT), R4(q.a.el, 0.040 * S.armT)], 8); g.save(); outside(arm); form([P], { fill: col, lw: LW(), sh: 0 }); g.restore(); g.fillStyle = col; g.fill(P); roots.push(P); } thing(q, true); }
      B.bare = b0; if (!bare) X.roots = roots; } };
  return X_;
}
// ---------- the real hands
// how the new things are carried: on the palm, on a finger, over the shoulder, across the body
const veenaAt = (S, P) => ({ a: P(lerp(0.20, 0.16, VW), S.waist.f + S.waist.r + 0.10 * S.h, lerp(0.02, 0.15, VW) * S.h), b: P(1.02, lerp(0.30, 0.20, VW) * S.h, -(S.shW + lerp(0.12, 0.27, VW) * S.h)) });
const armsBody = X => { const { S, up, root } = X, f = [up[1], -up[0], 0], TL = S.sh - S.hip; return (u, x, z) => add(add(root, up, u * TL), f, x).map((v, i) => i === 2 ? v + z : v); };
function reachTo(a, i, S, p, pole) { const l = len(sub(p, a.shP)), mx = (S.up + S.fo) * 0.985; if (l > mx) p = at3(a.shP, p, mx / l); return { wr: p, el: ik3(a.shP, p, S.up, S.fo, pole || [-0.4, -1, (i ? -1 : 1) * 0.7]) }; }
// blend from the arm as it is to a hand laid at p, along Xd with the palm toward Zd
function layArm(a, i, S, w, p, Xd, Zd, pose, pole) { const s = i ? -1 : 1, h0 = Object.assign({ turn: 0, flex: 0 }, H3.relax, a.hand), h = mixH({ f: h0.f, fan: h0.fan, th: h0.th, turn: h0.turn || 0, flex: h0.flex || 0 }, pose, w), R = reachTo(a, i, S, at3(a.wr, p, w), pole || [-0.4, -1, s * 0.7]), L = layHand(R.wr, Xd, Zd, i, h), f = handFrame(R.el, R.wr, i, { dev: a.dev || 0 }), hel = add(R.wr, nrm(at3(f.x, nrm(Xd), w)), -0.25); return { el: R.el, wr: R.wr, hand: h, hel, turn: lerp(a.turn || 0, wrapPi(L.turn * D) / D, w), dev: 0 }; }
function ownGrip(a, i, w, X, K, H) {
  const { S, headC } = X, s = i ? -1 : 1, z = S.h, sh = a.shP, see = nrm(at3([1, 0, 0], VIEWD, 0.75)), belly = S.waist.f + S.waist.r + 0.05 * S.belly, side = s * lerp(S.shW * 1.08, Math.max(S.shW * 1.30, S.R * 1.25), VW); let r, G, dir;
  const base = q => Object.assign({ how: 'own', i, w }, q);
  if (K.own === 'across') { const P = armsBody(X), { a: A, b: B } = veenaAt(S, P), d = nrm(sub(B, A)), o = nrm(cross(d, [0, 0, 1])), out = o[0] < 0 ? o.map(v => -v) : o, t = X.smp.time || 0, pluck = 0.010 * Math.sin(t * 5.2), q = i ? add(at3(A, B, 0.66 + 0.02 * Math.sin(t * 1.3)), out, 0.035 * z) : add(at3(A, B, 0.10), out, 0.055 * z), Xd = i ? nrm([-0.1, 0.75, 0.5]) : nrm([0.05, -0.32 + pluck * 6, -0.95 + 0.4 * (1 - VW)]), Zd = [-1, 0, 0.0]; const h = mixH(ARMH.wrap, ARMH.soft, i ? 0.25 : 0.55);
    return base(layArm(a, i, S, w, add(q, Xd, -(i ? 0.085 : 0.115) * S.hand), Xd, Zd, h, i ? [-0.1, -1, -0.8] : [-0.7, -0.5, 1])); }
  if (K.own === 'palm') { const p = [sh[0] + Math.max(0.27 * z, i ? 0 : belly + 0.13 * z) * lerp(1, 0.8, VW), sh[1] - 0.31 * z, side + s * 0.05 * z * VW], Xd = [1, 0.10, s * lerp(0.25, 0.75, VW)]; r = layArm(a, i, S, w, p, Xd, [0, 1, 0], ARMH.cup); }
  else if (K.own === 'finger') { const p = [sh[0] + lerp(i ? 0.25 : 0.34, 0.16, VW) * z, sh[1] - lerp(0.17, 0.10, VW) * z, side + s * 0.07 * z * VW]; r = layArm(a, i, S, w, p, [0.05, 1, s * 0.06], see, ARMH.point); }
  else { dir = nrm(at3([-0.82, 0.46, s * 0.10], [-0.42, 0.70, s * 0.62], VW)); const x0 = [0.45, 0.85, 0], x = nrm(sub(x0, dir.map(v => v * dot(x0, dir)))), p = [sh[0] + 0.17 * z, sh[1] - 0.13 * z, sh[2] + s * 0.035 * z]; r = layArm(a, i, S, w, p, x, i ? cross(x, dir) : cross(dir, x), armsFist); }
  const F = armsFrame(Object.assign({ i }, r)); [G, dir] = K.own === 'shoulder' ? [armsAt(F, 0.085, 0, 0.026, S.hand), F.y] : armsHold(K.own, F, S); return base(Object.assign(r, { G, dir, over: K.own === 'palm' && VW >= 0.5 }));
}
function ownItem(it, i, w, k, t) { if (!it.G) return; const s = i ? 1 : -1; armsThing(w.type, w, it.G, it.dir, k, w.type === 'plough' ? (VW < 0.5 ? 1 : s) : s, { spin: t * 2.2 }); }
// where the lips are as drawn, and the line of a flute that runs from them to the far side (px)
function fluteAt(S, headC, roll, turn) { const yaw = lerp(clamp(24 - 26 * turn, -30, 60), 0, 1 - Math.pow(1 - VW, 1.5)), pit = 2 - roll * (1 - kF), [x, y] = ball(yaw, pit < -26 ? -26 + (pit + 26) * 0.3 : pit, 100)(0, -41, 1.04), c = pj(headC), e = roll * D * kF, m = S.R * S0 / 100, t = e + 7 * D; return { p: [c[0] + (x * Math.cos(e) - y * Math.sin(e)) * m, c[1] + (x * Math.sin(e) + y * Math.cos(e)) * m], d: [Math.cos(t), Math.sin(t)] }; }
const fluteSpot = (S, F, u, x0, z0) => { const sx = (F.p[0] + F.d[0] * u * S.h * S0) / cam.s, sy = (F.p[1] + F.d[1] * u * S.h * S0) / cam.s, z = lerp(z0, (x0 * kF - sx) / sP, VW), z1 = z, x = lerp((sx + z0 * sP) / Math.max(0.3, kF), x0, VW); return [x, (z1 * cP * sT - sy) / cT, z1]; };
function fluteHand(a, i, w, X, roll, turn) {
  const { S, headC } = X, F = fluteAt(S, headC, roll, turn), t = X.smp.time || 0, s = i ? -1 : 1, P = fluteSpot(S, F, i ? 0.385 : 0.225, headC[0] + S.R * 1.25, i ? -0.20 * S.h : -0.05 * S.h), back = nrm(at3([1, 0, 0], VIEWD, 0.75)).map(v => -v), Xd = nrm([0.02, 1, lerp(0, s * 0.22, VW)]), tap = [0, 1, 2, 3].map(j => 9 * Math.max(0, Math.sin(t * (4.3 + j * 0.9) + j * 1.9 + i * 2.4))), h = { f: [[34, 58, 30], [36, 60, 30], [38, 60, 31], [42, 60, 32]].map((q, j) => [q[0] - tap[j], q[1] - tap[j], q[2]]), fan: 0.4, th: ARMH.wrap.th, turn: 0, flex: 0 };
  const p = add(add(P, Xd, -0.108 * S.hand), back, -0.020 * S.hand); return Object.assign({ sh: a.shP }, layArm(a, i, S, w, p, Xd, back, h, i ? [-0.2, -1, -0.9] : [-0.1, -1, 0.9])); }
// the hand of blessing: beside the shoulder, fingers up, the palm to the viewer
function blessHand(a, i, w, X) { const { S, headC } = X, s = i ? -1 : 1, z = S.shW * lerp(0.95, 1, VW) * s + s * 0.10 * S.h * VW, see = nrm(at3([1, 0, 0], VIEWD, 0.85)), p = [lerp(headC[0] + S.R * 1.12 + 0.065 * S.h + z * sP, a.shP[0] + 0.17 * S.h, VW), a.shP[1] - lerp(0.07, 0.02, VW) * S.h, z]; return Object.assign({ sh: a.shP }, layArm(a, i, S, w, p, [0.02, 1, s * 0.10], see, ARMH.open, [-0.5, -1, s * 0.6])); }
// what is drawn in front of the body (a veena) or of the face (a flute); in the usual view the far hand is drawn again over it
function armsFront(X, wear, d) { const { S } = X, gs = d.gest, w = wear.hold, fw = gs.flute || 0, k = S0 * S.h, fade = (a, fn) => { if (a < 0.03) return; g.save(); if (a < 0.98) g.grp(`opacity="${a.toFixed(2)}"`); fn(); g.restore(); };
  return { body() { if (!w || w.type !== 'veena' || !d.holdW) return; const al = smooth(Math.max(...d.holdW) * 1.5); fade(al, () => { const { a, b } = veenaAt(S, armsBody(d.GP)), A = pt(a), B = pt(b), L = Math.hypot(B[0] - A[0], B[1] - A[1]), sc = Math.max(0.62, L / (0.88 * k)), M0 = gearM(A, A, B, k, 1), M = (u, v) => M0(u, v * sc); M.k = k; GEAR_ART.veena(M, fabric(w.color || GEAR_HOLD.veena.c), { gem: w.gem }); if (VW < 0.5 && d.holdW[1] > 0.5) { const f = X.arms[1], c = pt(add(f.wr, nrm(sub(f.wr, f.hel || f.el)), 0.105 * S.hand)), r = 0.088 * S.hand * S0; g.save(); g.clip(ell(c[0], c[1], r, r)); d.fore(1); g.restore(); } }); },
    face() { if (fw < 0.03) return; const F = fluteAt(S, d.headC, d.roll, d.turn), f = w && w.type === 'flute' ? w : {}; fade(smooth(fw * 1.6 - 0.4), () => armsFlute(F, k, f)); if (VW < 0.5 && fw > 0.5) d.fore(1); } }; }
function armsFlute(F, k, f) { const M = gearM(F.p, [0, 0], F.d, k, 1); GEAR_ART.flute(M, fabric(f.color || GEAR_HOLD.flute.c), { gem: f.gem, a: -0.055, play: 1 }); }
// ---------- the lotus seat: cross-legged on the ground, hands on the knees
function lotusLegs(legs, w, S, root) { const k = w * smooth((0.74 - root[1] / S.hip) / 0.34), z = S.h, r = 0.052 * S.legT + 0.022; if (k > 0.001) legs.forEach((l, i) => { const s = i ? -1 : 1, kn = [root[0] + 0.21 * z, r + 0.02 * z, s * 0.385 * z], an = [root[0] + (i ? 0.20 : 0.285) * z, 0.062 * z, -s * 0.045 * z]; l.knee = at3(l.knee, kn, k); l.ank = at3(l.ank, an, k); l.foot = Object.assign({}, l.foot, { x: l.ank[0], y: l.ank[1], z: l.ank[2], th: lerp(l.foot.th, 0, k), toe: lerp(l.foot.toe, 0, k) }); }); return k; }
function lotusHand(a, i, w, S, legs) { const s = i ? -1 : 1, l = legs[i], r = 0.052 * S.legT + 0.03, Xd = nrm(at3([0.74, -0.16, s * 0.42], [0.45, -0.30, s * 0.80], VW)), Zd = nrm([0.35, 1, 0]), top = add(at3(l.hip, l.knee, 0.93), [0, r + 0.012, 0]); return Object.assign({ sh: a.shP }, layArm(a, i, S, w, add(top, Xd, -0.055 * S.hand), Xd, Zd, ARMH.gyan, [-1, -0.7, s * 0.30])); }
const seatWear = w => Object.assign({}, w, w.top && w.top.length > 1 ? { legs: undefined } : w.legs ? { legs: Object.assign({}, w.legs, { length: 0.22, seat: 1, hem: undefined, cuff: undefined, wide: 0 }) } : {}, w.top && w.top.length > 0.2 ? { top: Object.assign({}, w.top, w.top.length > 1 ? { length: 0.15, hem: undefined } : { length: 0.21, flare: 0, hem: undefined }) } : {});
function lotusSeat(X, wear, shoes) {
  const { S, T, legs } = X, z = S.h, q = Math.pow(z, 0.8), lg = wear.legs, gown = wear.top && (wear.top.length || 0) > 1, skirt = gown || lg && lg.type === 'skirt', cl = gown ? wear.top.color || '#e8e0d0' : lg ? lg.color || '#46558a' : null, c = cl && fabric(cl), e = gown ? wear.top.length : lg ? lg.length === undefined ? 1.85 : lg.type === 'dhoti' ? Math.max(1.3, lg.length) : lg.length : 0, wide = lg && lg.wide || 0, H = X.hips(), rk = 0.054 * S.legT + 0.014 + Math.min(1.6, wide) * 0.010, rm = 0.036 * S.legT + 0.020 + Math.min(1.6, wide) * 0.012;
  // first only the outline that lies outside the hips, then the colour: the thighs grow out of the hips without a line
  const shirt = wear.top && wear.top.length > 0.2 && !gown, lay = (P, o) => { if (shirt) return form(P.filter(v => v !== H), Object.assign({ lw: LW() }, o)); g.save(); outside(H); X.torso().forEach(outside); form(P, { fill: o.fill, lw: LW(), sh: 0 }); g.restore(); form(P, Object.assign({}, o, { lw: 0 })); }, col = c ? { fill: c[0], shade: c[1], shade2: c[2], sh: 0.05 * cam.s, rim: c[3], rw: 5 * WEIGHT } : { fill: C.skin, shade: C.skinS, shade2: C.skinD, sh: 18, rim: C.rim, rw: 4 };
  // a dhoti keeps its rolled waist: nothing of the seat rises above it
  const waist = lg && lg.type === 'dhoti' && !wear.top;
  const foot1 = i => { const a = pt(legs[i].ank), kn = pt(legs[i].knee), m = i ? -1 : 1, an = Math.atan2(a[1] - kn[1], (a[0] - kn[0]) * m), v0 = VW, c0 = cam, L0 = LX; g.save(); g.translate(a[0], a[1]); if (m < 0) { g.scale(-1, 1); LX = -LX; } g.rotate(clamp(an, -0.1, 0.3) * 0.25); setView(0); cam = { s: S0, x: 0, y: 0 }; const l = { hip: [-0.5, 0.4, 0], knee: [-0.40 * z, 0.13 * z, 0], ank: [0, 0, 0], foot: { x: 0, y: 0, z: 0, th: 6, toe: 4 } };
    if (shoes && shoes.style !== 'chappal') { shoe(l, i, Object.assign({}, shoes, { style: BOOTY(shoes) ? 'boot' : shoes.style, cuff: undefined }), S.foot); } else bareLeg(l, i, S.legT, S.foot, 1.62); cam = c0; setView(v0); LX = L0; g.restore(); };
  const line = (P, w = 3.8) => stroke(P.map(pt), w * q, rgba(c ? c[2] : C.skinD, 0.62), 0.05), up = (p, y, x = 0) => add(p, [x, y, 0]);
  if (skirt) {
    const hem = lg && lg.hem && !gown ? fabric(lg.hem) : gown && wear.top.hem ? fabric(wear.top.hem) : null, f = 0.030 * z, fx = Math.max(legs[0].ank[0], legs[1].ank[0]) + 0.10 * z, P = [wrap([...X.hipB, ...legs.map(l => R4(l.knee, rk * 1.12)), ...legs.map((l, i) => R4([l.knee[0] + 0.03 * z, f + 0.004, l.knee[2] * 0.98], f)), R4([fx, f + 0.004, 0.13 * z], f), R4([fx, f + 0.004, -0.13 * z], f)]), ...(gown ? [] : [H])];
    lay(P, col); const kn = legs.map(l => l.knee), lo = [[kn[0][0] + 0.02 * z, 0.004, kn[0][2] + rk], [fx - 0.02 * z, 0.0, 0.16 * z], [fx + f, 0.0, 0], [fx - 0.02 * z, 0.0, -0.16 * z], [kn[1][0] + 0.02 * z, 0.004, kn[1][2] - rk]]; if (VW < 0.5) lo.unshift([legs[0].hip[0] - 0.10 * z, 0.004, legs[0].hip[2] + 0.10 * z]);
    if (hem) { g.save(); clipTo(P); const E = lo.map(p => pt(up(p, 0.012 * z))); stroke(E, 44 * q, INK, 1); stroke(E, 38 * q, hem[0], 1); g.restore(); }
    g.save(); clipTo(P); const m = T(0.02, S.rH * 0.95, 0); for (const s of [1, -1]) { const k = kn[s > 0 ? 0 : 1]; line([[lerp(m[0], k[0], 0.25) + 0.04 * z, k[1] + 0.050 * z, k[2] * 0.30], [lerp(m[0], k[0], 0.55) + 0.05 * z, k[1] + 0.045 * z, k[2] * 0.55], [k[0] + 0.05 * z, k[1] + 0.012 * z, k[2] * 0.93]]); line([[m[0] + 0.07 * z, k[1] + 0.030 * z, k[2] * 0.20], [m[0] + 0.12 * z, k[1] + 0.02 * z, k[2] * 0.30], [fx - 0.02 * z, 0.055 * z, k[2] * 0.52]]); }
    line([[kn[0][0] + 0.06 * z, kn[0][1] - 0.02 * z, kn[0][2] * 0.86], [legs[0].ank[0] + 0.05 * z, 0.075 * z, 0.05 * z], [legs[0].ank[0] + 0.03 * z, 0.062 * z, -0.14 * z]], 4.4); g.restore(); return; }
  const cut = clamp(e - 1, 0, 0.86), thigh = i => wrap([R4(legs[i].hip, S.rH * 0.92), R4(legs[i].knee, c && e >= 1 ? rk : 0.054 * S.legT)]), T2 = [thigh(1), thigh(0)], both = c && e >= 1 ? T2 : null;
  const all = () => { if (both) { lay([...T2, H], col); if (PELT[lg.pattern]) pelt([...T2, H], lg.pattern, lg.trim); } else { form(T2, { fill: C.skin, shade: C.skinS, shade2: C.skinD, sh: 18, rim: C.rim, rw: 4, lw: LW() }); if (c) lay([H, ...legs.map(l => cyl(at3(l.hip, l.knee, 0.05), at3(l.hip, l.knee, Math.max(0.3, e)), S.rH * 0.92, rk * 1.25))], col); }
  for (const i of [1, 0]) { const l = legs[i]; if (i) foot1(1); const u0 = c ? Math.max(0, cut - 0.05) : 0, sk = [sw([R4(at3(l.knee, l.ank, u0), 0.050 * S.legT), R4(at3(l.knee, l.ank, Math.max(0.4, u0 + 0.05)), lerp(0.047, 0.036, clamp(u0 * 1.4)) * S.legT), R4(at3(l.knee, l.ank, 0.9), 0.035 * S.legT), R4(l.ank, 0.033 * S.legT)], 14)]; if (!c || cut < 0.8) form(sk, { fill: C.skin, shade: C.skinS, sh: 14, rim: C.rim, rw: 4, lw: LW() }); if (!i) foot1(0);
    if (cut > 0.05 && c) { const end = at3(l.knee, l.ank, cut), P = [rod(l.knee, end, rk * 0.99, lerp(rk, rm, cut))], cc = i && VW < 0.5 ? fabric(mulC(c[0], 0.94)) : c; cloth(P, cc, { sh: 0.035 }); g.save(); clipTo(P); if (PELT[lg.pattern]) pelt(P, lg.pattern, lg.trim); for (const u of [0.30, 0.55, 0.78]) if (u < cut) { const a = at3(l.knee, l.ank, u), b = at3(l.knee, l.ank, u + 0.12); line([up(a, rk * 0.9), up(at3(a, b, 0.7), 0.1 * rk, 0.02), up(b, -rk * 0.7)]); } g.restore(); if (lg.cuff) band(end, sub(l.ank, l.knee), 0.020 * q, lerp(rk, rm, cut) + 0.003, fabric(lg.cuff === true ? mixC(c[0], '#ffffff', 0.35) : lg.cuff)); } } };
  if (!waist) return all();
  const W = [], B = X.torso(); for (let a = -50 - 54.5 * VW; a <= 151 - 54.5 * VW; a += 12) { const v = X.ring(0.064, a * D, 0.012); if (v) W.push(pt(v)); } W.sort((a, b) => a[0] - b[0]); const n = W.length - 1, part = (y, d) => ({ d: poly([[-3000, y], [-3000, W[0][1] + d], ...W.map(v => [v[0], v[1] + d]), [3000, W[n][1] + d], [3000, y]]) });
  const edge = u => { const R = []; for (let a = -50 - 54.5 * VW; a <= 151 - 54.5 * VW; a += 7) { const v = X.ring(u, a * D, -0.012); if (v) R.push(pt(v)); } return R; }, belt = { d: poly([...edge(0.150), ...edge(0.058).reverse()]) };
  g.save(); clipTo([part(-4000, 1)]); outside(belt); g.save(); B.forEach(outside); all(); g.restore(); clipTo(T2); B.forEach(outside); form(B, { fill: C.skin, lw: LW(), sh: 0 }); g.restore(); g.save(); clipTo([part(4000, 0)]); all(); g.restore();
}
// ===== 7-body.js =====
// The body: numbers in, one dressed person out. All sizes are real metres; HU is how many metres one engine head unit is.
const HU = 0.3286, S0 = 560;
const DEF_EYES = { w: 0.215, h: 0.265, gap: 26, y: -4, c: ['#1c2438', '#2f5f86', '#8fd0d8'] };
const EYEC = { brown: ['#20140f', '#5a2f18', '#c07a35'], blue: ['#1d3048', '#2f6f92', '#8fd0d8'], green: ['#18302a', '#2f7a58', '#a6d88a'], grey: ['#232a38', '#56667e', '#b8c8d4'], amber: ['#3a1c10', '#9a5a1c', '#f0b84a'], violet: ['#241a40', '#5a4694', '#b8a0e8'], black: ['#120e14', '#2e2228', '#7a5a50'] };
function specOf(sk) {   // fill in everything the author left out
  const b = sk.body || {}, H = b.height || 1.72, w = clamp(b.weight === undefined ? 0.2 : b.weight), a = clamp((H - 1.0) / 0.72), h = H / 1.75, q = Math.pow(h, 0.8);
  const tiny = Math.pow(Math.min(1, H / 1.1), 0.75), R = tiny * (b.head || 1) * lerp(0.205, 0.166, clamp((H - 1.15) / 0.55)), hip = H * (b.legs || 1) * (lerp(0.30, 0.514, Math.pow(a, 0.8)) - 0.055 * w * a), headY = H - R, sh = headY - tiny * lerp(0.245, 0.272, a) * (b.neck || 1) - (R - tiny * lerp(0.205, 0.166, clamp((H - 1.15) / 0.55))), foot = (b.feet || 1) * lerp(0.74, 1, a), hand = (b.hands || 1) * lerp(0.72, 1.05, a) * (1 + 0.12 * w), ank = Stride.ANK * foot, leg = hip - ank;
  const shW = (b.shoulders || 1) * lerp(0.180, 0.285, w) * lerp(0.94, 1, a) * h, arm = (b.arms || 1) * (hip < 0 ? 0 : lerp(0.50, 0.545, a) * h) * lerp(1, 1.12, w), m = b.muscle || 0;
  const S = { H, w, a, h, R, hip, headY, sh, foot, hand, ank, leg, shW, up: arm * 0.525, fo: arm * 0.475, thigh: leg * 0.505, shin: leg * 0.495,
    armT: lerp(0.92, 1.55, w) * q * (1 + 0.35 * m), legT: lerp(0.92, 1.35, w) * q * (1 + 0.15 * m), rS: lerp(0.076, 0.106, w) * q, hipW: lerp(0.082, 0.140, w) * h * (b.hips || 1), rH: lerp(0.106, 0.170, w) * q * Math.sqrt(b.hips || 1),
    rib: { w: lerp(0.075, 0.130, w) * h * (1 + 0.3 * m), r: lerp(0.093, 0.185, w) * q * (1 + 0.12 * m), f: 0.02 + 0.03 * w + 0.02 * m }, waist: { w: lerp(0.052, 0.130, w) * h, r: lerp(0.086, 0.205, w) * q, f: 0.075 * w }, belly: (b.belly === undefined ? w * w : b.belly) * h, bust: b.bust || 0, hunch: b.hunch || 0 };
  const f = Object.assign({ jaw: 0.54, chin: 0.985, cheek: 0.92 }, sk.face || {}), hair = Object.assign({ style: 'short', color: '#4a2c22' }, sk.hair || {});
  f.eyes = Object.assign({}, DEF_EYES, typeof f.eyes === 'string' ? { c: EYEC[f.eyes] || DEF_EYES.c } : f.eyes); if (typeof f.eyes.c === 'string') f.eyes.c = EYEC[f.eyes.c] || DEF_EYES.c; if (f.eyes.color) f.eyes.c = EYEC[f.eyes.color] || DEF_EYES.c;
  f.nose = Object.assign({ size: 0, y: -14 }, typeof f.nose === 'number' ? { size: f.nose } : f.nose); f.brow = Object.assign({ y: 21, w: 13.5, t: 7, c: mixC(mulC(hair.color, 0.6), '#1a1030', 0.3) }, f.brow);
  const wear = gearWear(sk.wear || {}); return { S, f, hair, hat: typeof sk.hat === 'string' ? { type: sk.hat } : sk.hat, tone: sk.skin || '#f5c39d', wear, shoes: sk.shoes === 'bare' || !sk.shoes ? null : typeof sk.shoes === 'string' ? { style: sk.shoes } : sk.shoes };
}
// What the rest of the engine needs to know: lengths in head units, and one small chain whose swing moves the hair.
function prepare(sk) {
  const human = specOf(sk), S = human.S, u = v => v / HU, F = S.foot;
  return Object.assign({}, sk, { human, build: undefined, body: undefined, colors: sk.colors || {}, parts: sk.parts || {}, swaps: sk.swaps || {},
    proportions: { head: 1, neck: u(S.headY - S.R - S.sh), torso: u(S.sh - S.hip), shoulderDrop: 0.02, upperArm: u(S.up), foreArm: u(S.fo), hand: u(0.17 * S.hand), thigh: u(S.thigh), shin: u(S.shin), ankleHeight: u(S.ank), heel: [-u(Stride.HEEL * F), -u(S.ank)], toe: [u(Stride.BALL * F), -u(S.ank)], footLength: u(0.25 * F), farShoulder: [0, 0],
      footGround: [[-0.05, 0], [0.125, 0], [0.19, 0.012]].map(([x, y]) => [u(x * F), -u(S.ank) + u(y * F)]), radius: { hip: u(S.rH), knee: u(0.05 * S.legT), hem: u(0.05), shoulder: u(0.05 * S.armT), elbow: u(0.037 * S.armT), wrist: u(0.026 * S.armT), neck: u(0.05) } },
    chains: Object.assign({ _hair: { bone: 'head', at: [-0.2, 0.55], rest: 268, seg: [0.28, 0.28], width: [0.01, 0.01, 0.01], fill: 'none', layer: 'back', stiff: 0.16 }, _cloth: { bone: 'torso', at: [-0.1, 0.8], rest: 268, seg: [0.3, 0.3], width: [0.01, 0.01, 0.01], fill: 'none', layer: 'back', stiff: 0.12 } }, sk.chains || {}) });
}
const V = (p, z) => [p[0] * HU, p[1] * HU, z];
function draw(ch, smp) {
  const { S, f: face, hair, hat, tone, wear, shoes } = ch.human, pose = smp.pose, k = smp.scale / (S0 * HU), fc = smp.facing < 0 ? -1 : 1, sol = CharRigRef().solve(ch, pose), J = sol.joints, A = sol.angles, sq = pose.squash || [1, 1];
  let id = 7; for (const c of (ch.name || 'p') + Math.round(smp.x * 7) + ',' + Math.round(smp.y) + JSON.stringify(pose) + (smp._layers || '')) id = (id * 31 + c.charCodeAt(0)) >>> 0;
  g = new SvgCtx('h' + id.toString(36) + '_'); LX = fc; setView(clamp(pose.view || 0)); C = skinOf(tone); cam = { s: S0, x: 0, y: 0 }; WEIGHT = 1;
  const L = 1 / S.h, sway = wrapPi(((pose.secondary || {}).chains || {})._hair ? pose.secondary.chains._hair.reduce((a, b) => a + b, 0) / 2 : 0), lag = clamp(sway * 42, -40, 34), clothA = ((pose.secondary || {}).chains || {})._cloth, flow = clothA ? clamp(-0.6 * (0.4 * wrapPi(clothA[0]) + 0.6 * wrapPi(clothA[1])), -0.45, 0.8) : 0;
  // ---- skeleton in space. The torso is a frame: u from hips (0) to shoulders (1), f forward, z to the near side
  const root = V(J.root, 0), top = V(J.neckBase, 0), up = nrm(sub(top, root)), fwd = [up[1], -up[0], 0], tw = pose.chestTwist || 0, TL = len(sub(top, root)), hunch = S.hunch;
  // lying down, a round body rests on its belly or back: raise it until nothing is under the floor
  const rise = pose.gest && pose.gest.lotus && !smp.airborne && up[1] > 0.8 ? pose.gest.lotus * Math.max(0, S.rH * 0.97 - root[1]) : smp.airborne || up[1] > 0.8 ? 0 : Math.max(0, ...[[0, 0, S.rH * 0.96], [lerp(0.26, 0.37, S.belly), S.waist.f + 0.05 * S.belly, S.waist.r * (1 + 0.16 * S.belly)], [0.64, S.rib.f, S.rib.r]].map(([u, x, r]) => r - (root[1] + up[1] * u * TL + fwd[1] * x))); root[1] += rise; top[1] += rise;
  const T = (u, f, z) => { const t = tw * lerp(-0.45, 1, clamp(u)), c = Math.cos(t), n = Math.sin(t), x = f * c + z * n + hunch * (0.06 * clamp(u, 0, 1.3) - 0.17 * Math.sin(Math.PI * Math.pow(clamp(u, 0, 1), 1.25))); return add(add(root, up, u * TL), fwd, x).map((v, i) => i === 2 ? z * c - f * n : v); };
  const legs = ['near', 'far'].map((sd, i) => { const s = i ? -1 : 1, hipP = T(0, 0, s * S.hipW), an = J['ankle.' + sd], z = s * S.hipW * 1.05, th = -(A['foot.' + sd]) / D, ank = V(an, z), ball = ank[1] - Stride.BALL * S.foot * Math.sin(th * D) - S.ank * Math.cos(th * D), on = 1 - smooth((ball - 0.004) / 0.06), out = s * (0.10 + 0.28 * S.w) * clamp((0.75 * S.leg - (hipP[1] - ank[1])) / (0.4 * S.leg) + 0.35);
    const kneeAt = o => ik3(hipP, ank, S.thigh, S.shin, [1, 0.05 + 2.5 * smooth(((ank[0] - hipP[0]) / (len(sub(ank, hipP)) || 1) - 0.62) / 0.3), o]), kLow = 0.075 * S.legT; let knee = kneeAt(out); if (!smp.airborne) for (let o = 0.5; knee[1] < kLow && o < 5; o *= 1.7) { const q = kneeAt(s * Math.max(o, Math.abs(out))); if (q[1] > knee[1]) knee = q; }   // a knee on the floor stays above it
    return { hip: hipP, ank, knee, foot: { x: ank[0], y: ank[1], z, th, toe: clamp(th, 0, 58) * lerp(0.25, 1, on) } }; });
  const LOT = pose.gest && pose.gest.lotus && !wear.lower && !smp.airborne ? lotusLegs(legs, pose.gest.lotus, S, root) : 0;
  const neckTop = add(V(J.headBase, 0), [0, rise, 0]), ha = A.head || 0, headC = add(add(neckTop, [-Math.sin(headTilt(ha)), Math.cos(headTilt(ha)), 0], S.R * 0.98), [0.13 * hunch * S.h, -0.065 * hunch * S.h, 0]).map((v, i) => i === 1 && !smp.airborne ? Math.max(v, S.R * 0.99, VW > 0 ? lerp(-9, V(J['shoulder.near'], 0)[1] + rise + 0.62 * S.R, VW) : -9) : v), roll = -headTilt(ha) / D;
  const GP = wear.gear_ && { S, legs, up, root, wear, smp, pose, headC, pace: gearPace(S, legs) }, holdW = wear.hold && gearHands(smp, pose, wear, up);
  const HATTED = !!((hat && (/chef|widehat|sunhat|peaked/.test(hat.type) || TALLHATS[hat.type])) || (hair && ['snakes', 'heroic', 'mohawk', 'jata'].includes(hair.style)) || face.ears === 'bunny' || face.halo || face.horns === 'antennae'), HEM = wear.top ? (wear.top.length === undefined ? 0.15 : wear.top.length) : 0, HW = Math.max(S.hipW + S.rH * 0.80, S.waist.w + S.waist.r * 0.92), fing = pose.fingers || {}, arms = ['near', 'far'].map((sd, i) => { const s = i ? -1 : 1, s0 = J['shoulder.' + sd], e0 = J['elbow.' + sd], w0 = J['wrist.' + sd], shP = T(0.97, 0, s * S.shW), d1 = sub(V(e0, 0), V(s0, 0)), d2 = sub(V(w0, 0), V(e0, 0)), l1 = len(d1) || 1, l2 = len(d2) || 1, bend = Math.acos(clamp(dot(d1, d2) / (l1 * l2), -1, 1));
    const lift = clamp(d1[1] / l1 + 0.2), z1 = s * l1 * (0.16 + 0.30 * S.w + 0.30 * lift) * (1 - 0.35 * lift), z2 = -s * l2 * clamp(bend / 1.6) * lerp(0.42, 0.10, lift) + s * l2 * 0.05, fit = (d, z, l) => { const c = Math.sqrt(Math.max(0.05, 1 - (z / l) ** 2)); return [d[0] * c, d[1] * c, z]; };
    let el = add(shP, fit(d1, z1, l1)), wr = add(el, fit(d2, z2, l2)); const gs = pose.gest || {}, gx = gs.cross || 0, over = HATTED ? smooth((d1[1] + d2[1]) / (l1 + l2) * 2) : 0, gin = (gs.in || 0) * VW * (1 - over), gout = Math.max((gs.out || 0) * VW, (gs.in ? 1 : 0) * VW * over, gs.hips || 0); if (VW > 0 || gx || gout) { const lu = len(sub(el, shP)), lf = len(sub(wr, el)), w = sub(wr, shP), al = (1 - gx) * (1 - gin) * s * VW * 0.95 * clamp(w[1] / (l1 + l2) * 2.2 + 0.35), c = Math.cos(al), n = Math.sin(al), e = nrm(sub(el, at3(shP, wr, 0.5))); wr = add(shP, [w[0] * c, w[1], w[2] * Math.abs(c) + w[0] * n]); if (gin) wr[2] = lerp(wr[2], s * (0.035 + 0.085 * S.hand), gin * clamp((w[1] + 0.26) / 0.15)); if (gout) wr[2] = lerp(wr[2], s * (gs.hips ? HW - S.rH * 0.05 : lerp(S.shW * 1.35, Math.max(S.shW * 1.35, S.R * 1.28), smooth((wr[1] - shP[1]) / (0.12 * S.h)))), gout); if (gs.hips) wr = at3(wr, T(lerp(0.12, 0.16, VW), lerp(0.02, -0.01, VW), s * (HW + VW * (0.052 * S.hand + (HEM > 0.2 ? 0.022 : 0)))), gs.hips); if (gs.hips && i && wear.cane && !wear.cane.gear) wr[1] = lerp(wr[1], Math.min(wr[1], (S.sh - (S.up + S.fo) * 0.84) * 0.98), gs.hips); if (VW > 0 && !gx) wr[2] = lerp(wr[2], s * Math.max(s * wr[2], 0.085 * S.hand), VW); if (gx) wr = at3(wr, T(0.60 - 0.09 * i, S.rib.f + S.rib.r * (1 + 0.5 * S.belly) + 0.045 - 0.012 * i, -s * S.rib.w * lerp(0.1, 1.25, VW)), gx); el = ik3(shP, wr, lu, lf, at3(at3(e, [e[0] * 0.3, e[1] - 0.25, s], VW * 0.7), [gs.hips ? -0.45 : 0.1, -0.8, s * (gs.hips ? 1.4 : 0.75)], Math.max(gx, gs.hips || 0))); }
    // hands and the head: follow a stooping head, stay beside the mouth (gs.face), reach the crown (gs.top), and keep off the face while talking (gs.clear)
    let hdev = 0, hdw = 0; { const RR = S.R, hx = 0.13 * hunch * S.h, hy = -0.065 * hunch * S.h, dw = len(sub(V(w0, 0), sub(headC, [hx, hy, 0]))) / RR, fol = hunch ? 1 - smooth((dw - 1.3) / 0.9) : 0, fw = Math.max(gs.face || 0, i ? 0 : gs.mouth || 0), tw0 = i ? 0 : gs.top || 0;
      const go = w2 => { const lu = len(sub(el, shP)), lf = len(sub(wr, el)), dl = len(sub(w2, shP)), mx = (lu + lf) * 0.985, side = sub(el, at3(shP, wr, 0.5)); if (dl > mx) w2 = at3(shP, w2, mx / dl); el = ik3(shP, w2, lu, lf, side); wr = w2; };
      if (fol > 0.001) go(add(wr, [hx * fol, hy * fol, 0]));
      if (fw > 0.001) { go(at3(wr, add(headC, [RR * 0.62, -RR * 0.5 - 0.15 * S.hand, s * RR * 0.74]), fw)); hdev = 80 * D; hdw = fw; }
      if (tw0 > 0.001) { const p = [wr[0], Math.min(wr[1], headC[1] + RR * 1.02), wr[2]]; go(at3(wr, [clamp(p[0], headC[0] - RR * 0.75, headC[0] + RR * 0.1), p[1], s * RR * 0.35], tw0)); const q = sub(add(headC, [RR * 0.1, RR * 0.95, 0]), wr); hdev = Math.atan2(q[1], q[0]); hdw = tw0; }
      if (gs.palms > 0.001) go(at3(wr, [wr[0], wr[1], s * 0.021 * S.hand], gs.palms));   // palms pressed together, fingers up (namaste)
      if (gs.off > 0.001 && !fw) { const w2 = gs.off * (1 - VW) * smooth((wr[1] - (headC[1] - RR * 1.5)) / (RR * 0.8)); if (w2 > 0) { const z = s * S.shW * 1.1, x = Math.max(wr[0], headC[0] + RR * 1.22 + z * sP); go(at3(wr, [x, Math.min(wr[1], shP[1] + 0.62 * (S.up + S.fo)), z], w2)); hdev = 78 * D; hdw = w2; } }
      if (gs.clear > 0.001 && !fw) { const fd = nrm(sub(wr, el)), tip = add(wr, fd, 0.17 * S.hand), chin = headC[1] - RR * 0.95, wx = 1 - smooth((Math.abs(tip[0] - headC[0]) - RR * 1.1) / (RR * 0.6)), up = Math.max(0, Math.max(tip[1], wr[1]) - chin); if (up * wx > 0) go(add(wr, [up * wx * 0.35, -up * wx * gs.clear, 0])); } }
    // a hand on a partner (docs/PAIRS.md): the stage says where the contact is as drawn, how near the viewer (z), and how the hand lies
    const gr = pose.grab && pose.grab[sd], gw = gr ? clamp(gr.w) : 0; let gdev = 0;
    if (gw > 0.001) { let lu = len(sub(el, shP)), lf = len(sub(wr, el)), mx = (lu + lf) * 0.992; const free = sub(el, at3(shP, wr, 0.5)), pole = nrm(at3(nrm(free), gr.pole || [-0.35, -1, s * 0.55], gw)), inv = z => [(gr.x + z * sP) / Math.max(0.3, kF), (gr.y + z * cP * sT) / cT, z];
      const aim = z => { const p = inv(z); let w2 = p, e2, d = 0; for (let n = 0; n < 4; n++) { const l = len(sub(w2, shP)); if (l > mx) w2 = at3(shP, w2, mx / l); e2 = ik3(shP, w2, lu, lf, pole); const f2 = sub(w2, e2); d = gr.ang === undefined ? 0 : clamp(wrapPi(gr.ang - Math.atan2(f2[1], f2[0])) / D, -78, 78); const F = handFrame(e2, w2, i, { turn: gr.turn || 0, dev: d }); w2 = p.map((v, j) => v - F.x[j] * (gr.off || 0) * S.hand - F.z[j] * (gr.palm || 0) * S.hand); } const l = len(sub(w2, shP)); return { w: w2, d, z, miss: Math.max(0, l - mx) }; };
      let q = aim(gr.z), z0 = shP[2] * 0.45; for (let n = 1; n <= 6 && q.miss > 0.002; n++) { const t = aim(lerp(gr.z, z0, n / 6)); if (t.miss < q.miss) q = t; }
      // a short arm that does not quite get there stretches a little
      if (q.miss > 0.002) { const st = 1 + Math.min(0.14, q.miss / mx) * gw; lu *= st; lf *= st; mx *= st; q = aim(q.z); }
      gdev = q.d; gr.miss = q.miss; wr = at3(wr, q.w, gw); { const l = len(sub(wr, shP)); if (l > mx) wr = at3(shP, wr, mx / l); } el = ik3(shP, wr, lu, lf, pole); }
    const v = fing[sd], hv = handPose(v), upw = clamp((d2[1] / l2 - 0.25) / 0.6), openH = v ? 1 - clamp((v[3] + v[5]) / 1.2) : 0;
    let turn = 82 * upw * openH * (1 - gx) + 12 * clamp(bend / 1.5), dev = clamp(wrapPi((A['hand.' + sd] || 0) - Math.atan2(w0[1] - e0[1], w0[0] - e0[0])) / D, -60, 60) * (1 - Math.max(gx, gs.hips || 0));
    if (hdw) { const q = sub(wr, el); dev = lerp(dev, clamp(wrapPi(hdev - Math.atan2(q[1], q[0])) / D, -85, 85), hdw); }
    if (gw > 0.001) { dev = lerp(dev, gdev, gw); turn = lerp(turn, (gr.turn || 0) - 8, gw); }
    if (rise) { const lu = len(sub(el, shP)), lf = len(sub(wr, el)); wr = [wr[0], wr[1] - rise, wr[2]]; el = ik3(shP, wr, lu, lf, sub(el, at3(shP, wr, 0.5))); }
    if (!smp.airborne) { const lo = 0.024 * S.hand; if (wr[1] < lo) { wr = [wr[0], lo, wr[2]]; el = ik3(shP, wr, len(sub(el, shP)), S.fo, sub(el, at3(shP, wr, 0.5))); } const fd = sub(wr, el), a0 = Math.atan2(fd[1], fd[0]), a1 = a0 + dev * D, reach = 0.185 * S.hand, lim = Math.asin(clamp(-(wr[1] - 0.013) / reach, -1, 1)); if (Math.sin(a1) < Math.sin(lim) - 1e-3) { const fw = Math.cos(a1) >= -0.25 ? 1 : -1, g1 = fw > 0 ? lim : Math.PI - lim, need = clamp(Math.abs(wrapPi(g1 - a1)) / (35 * D)); dev = wrapPi(g1 - a0) / D; turn = lerp(turn, 84 * fw, need); } el[1] = Math.max(el[1], 0.04 * S.armT); }
    let cane = null, hp = gw > 0.001 && GRASP[gr.hand] ? mixH(Object.assign({}, H3.relax, hv), GRASP[gr.hand], gw) : hv; if (i && wear.cane && !wear.cane.gear && gw < 0.5) { const pm = gs.palms || 0, Lc = (S.sh - (S.up + S.fo) * 0.84) * 1.0, ft = legs[0], lift0 = Math.max(0, ft.ank[1] - S.ank * 1.02), low = smooth((-(wr[1] - shP[1]) / (S.up + S.fo) - 0.16) / 0.22), up1 = smooth((shP[1] / S.sh - 0.72) / 0.12), w = smp.airborne ? 0 : low * up1 * (1 - pm);
      const tip = [ft.ank[0] + 0.10 * S.h, Math.min(0.05, lift0 * 0.5) + 0.006, -(S.shW + 0.05 * S.h)], hx = lerp(shP[0] + 0.14 * S.h, tip[0], 0.55), dx = clamp(hx - tip[0], -Lc * 0.6, Lc * 0.6), grip = [tip[0] + dx, tip[1] + Math.sqrt(Lc * Lc - dx * dx), -(S.shW + 0.03 * S.h)];
      if (w > 0) { wr = at3(wr, add(grip, [-0.055 * S.hand, 0.030 * S.hand, 0]), w); const mx = (S.up + S.fo) * 0.985, dl = len(sub(wr, shP)); if (dl > mx) wr = at3(shP, wr, mx / dl); el = ik3(shP, wr, S.up, S.fo, [-1, -0.25, -0.35]); }
      const g0 = add(wr, [0.055 * S.hand, -0.030 * S.hand, 0]), fd = nrm(sub(wr, el)), g1 = at3(add(wr, fd, 0.075 * S.hand), g0, w); let dir = nrm(at3([0.30, -0.95, 0], sub(tip, g1), w)); const dn = -(g1[1] - 0.012) / Lc; if (dir[1] < dn) dir = nrm([Math.sqrt(Math.max(0, 1 - dn * dn)), dn, 0]); cane = pm > 0.55 ? null : { a: g1, b: add(g1, dir, Lc), alpha: 1 - smooth((pm - 0.1) / 0.45) }; hp = pm > 0.001 ? mixH(H3.fist, Object.assign({}, H3.relax, hv), pm) : H3.fist; dev = lerp(dev, clamp(wrapPi(-0.35 - Math.atan2(wr[1] - el[1], wr[0] - el[0])) / D, -60, 75), w); turn = lerp(turn, 20, w); }
    const own = gs.flute > 0.01 ? fluteHand({ shP, el, wr, hand: hp, dev, turn }, i, gs.flute, { S, headC, smp }, roll, (pose.face || {}).turn || 0) : gs.bless > 0.01 && !i ? blessHand({ shP, el, wr, hand: hp, dev, turn }, i, gs.bless, { S, headC }) : LOT > 0.01 && !(holdW && holdW[i] > 0.02) ? lotusHand({ shP, el, wr, hand: hp, dev, turn }, i, LOT * (1 - gw), S, legs) : null; if (own) return Object.assign(own, { cane: own && gs.flute ? null : cane, laid: 1 });   // 7-arms.js
    const it = holdW && holdW[i] > 0.02 ? gearGrip({ shP, el, wr, hand: hp || H3.relax, dev, turn }, i, holdW[i], GP) : null; if (it) return { sh: shP, el: it.el, wr: it.wr, hand: it.hand, turn: it.turn, dev: it.dev, cane, item: it, hel: it.hel, laid: 1 };
    const pw = gs.palms > 0.001 && gw < 0.5 && hp ? gs.palms : 0; if (pw) return { sh: shP, el, wr, hand: hp, turn: lerp(turn, -(hp.turn || 0) + 16, pw), dev: lerp(dev, 0, pw), cane, hel: at3(el, add(wr, [-0.03, -0.25, s * 0.012]), pw) };
    return { sh: shP, el, wr, hand: hp, turn, dev, cane }; });
  const fa = pose.face || {}, md = pose.swaps || {}, spk = fa.speaking, mouth = MOUTHS[spk ? 'talk' : fa.mouth] || MOUTHS.neutral, sm = fa.smile === undefined ? 0 : fa.smile;
  const hd = { roll: roll * D * kF, yaw: lerp(clamp(24 - 26 * (fa.turn || 0), -30, 60), 0, 1 - Math.pow(1 - VW, 1.5)), pitch: (p => p < -26 ? -26 + (p + 26) * 0.3 : p)(2 - roll * (1 - kF)), sway: lag, lw: 3.4 * 100 / (S.R * S0) * 0.98, smile: spk ? 0.35 + 0.3 * (fa.wide || 0) + 0.4 * sm : clamp(mouth.smile + 0.4 * sm + (face.smile || 0) * (fa.mouth && fa.mouth !== 'neutral' ? 0.3 : 0.6), -1, 1), open: spk ? clamp((fa.open || 0) * 1.1) : mouth.open, round: spk ? fa.round || 0 : mouth.round || 0, wide2: spk ? fa.wide || 0 : 0, teeth: spk ? fa.teeth || 0 : mouth.teeth || 0,
    blink: clamp(Math.max(fa.blink || 0, 1 - (fa.lid === undefined ? 1 : fa.lid))), wide: clamp((fa.lid || 1) - 1) * 2 + (md.eye === 'wide' ? 0.6 : 0), happy: md.eye === 'happy' || mouth.smile > 0.8 ? 0.4 : 0, look: [clamp(0.18 * (1 - VW) + 0.4 * ((fa.eye || [0])[0] || 0), -0.8, 0.8), -0.4 * ((fa.eye || [0, 0])[1] || 0)], brow: (fa.browH || 0) + 0.8 * (fa.browLift || 0) + 0.25, browTilt: (fa.browA || 0) + (face.brow && face.brow.tilt || 0) };
  const inHead = fn => { const c = pj(headC); g.save(); g.translate(c[0], c[1]); g.rotate(roll * D * kF); g.scale(S.R * S0 / 100, S.R * S0 / 100); fn(); g.restore(); }, B = { arm: S.armT, hand: S.hand, glove: wear.gloves && (wear.gloves.color || wear.gloves), mech: wear.machine };
  // ---- shapes shared by the clothes
  const loose = (wear.top && wear.top.loose || 0) * 0.03, X = { time: smp.time, boot: BOOTY(shoes) ? 2 - (0.02 + S.foot * bootHigh(shoes, S)) / S.shin : 0, S, T, legs, arms, L, flow, up }, chestB = u0 => [R4(T(u0, 0.0, 1 * (S.shW - S.rS * 0.95)), S.rS + loose), R4(T(u0, 0.0, -1 * (S.shW - S.rS * 0.95)), S.rS + loose)], at = (u, z, r, f = 0) => [R4(T(u, f, z), r), R4(T(u, f, -z), r)];
  const rib = at(0.64, S.rib.w, S.rib.r + loose, S.rib.f), mid = at(lerp(0.32, 0.50, S.belly), S.waist.w, S.waist.r + loose * 1.4, S.waist.f), bel = S.belly > 0.05 ? at(lerp(0.26, 0.37, S.belly), S.waist.w * 0.9, S.waist.r * (1 + 0.16 * S.belly), S.waist.f + 0.05 * S.belly) : mid, hips = at(-0.01, S.hipW * 0.82, S.rH * 0.96, -0.010 * (1 - S.w)), bustB = S.bust ? at(0.70, S.rib.w * 0.95, S.rib.r * 0.72, S.rib.f + S.rib.r * 0.34 * S.bust + 0.01) : null;
  X.torso = lo => { const P = [wrap([...chestB(0.93), ...rib]), wrap([...rib, ...bel]), wrap([...bel, ...mid])]; if (bustB) P.push(wrap([...bustB, ...rib])); if (lo && S.belly < 0.3) P.push(wrap([...mid, ...bel, ...hips])); return P; };
  X.hips = () => wrap([...at(lerp(0.22, 0.14, S.belly), S.waist.w, S.waist.r * lerp(1.03, 0.96, S.belly) + 0.004, S.waist.f * lerp(1, 0.5, S.belly)), ...hips]);
  X.hipB = hips; X.chestB = chestB; X.mid = mid; if (GP) Object.assign(X, { ribB: rib, belB: bel, shoes, pace: GP.pace, hipsLow: () => wrap([...at(0.10, S.waist.w * 0.9, S.waist.r * 0.98, S.waist.f * 0.6), ...hips]) });
  const chain = [[-0.01, S.hipW * 0.95, S.rH, 0], ...(S.belly > 0.05 ? [[lerp(0.26, 0.37, S.belly), S.waist.w * 0.9, S.waist.r * (1 + 0.16 * S.belly), S.waist.f + 0.05 * S.belly]] : []), [lerp(0.32, 0.50, S.belly), S.waist.w, S.waist.r, S.waist.f], [0.64, S.rib.w, S.rib.r, S.rib.f], [0.93, S.shW - S.rS * 0.95, S.rS, 0]], dense = []; for (let i = 1; i < chain.length; i++) for (let j = 0; j < 5; j++) dense.push(chain[i - 1].map((v, n) => lerp(v, chain[i][n], j / 4)));
  X.front = (u, z, pad = 0.008) => { let x = -1; for (const [uc, w0, r0, ff] of dense) { const r = r0 + loose, dz = Math.max(0, Math.abs(z) - w0), dy = (u - uc) * TL, h = r * r - dz * dz - dy * dy; if (h > 0) x = Math.max(x, ff + Math.sqrt(h)); } return T(u, (x < 0 ? 0.01 : x) + pad, z); };
  X.ring = (u, th, pad = 0) => { const c = Math.cos(th), n = Math.sin(th); let best = -9, P = null; for (const [uc, w0, r0, ff] of dense) { const r = r0 + loose, dy = (u - uc) * TL, h = r * r - dy * dy; if (h <= 0) continue; const h2 = Math.sqrt(h) + pad, v = ff * c + w0 * Math.abs(n) + h2; if (v > best) { best = v; P = [ff + h2 * c, w0 * (Math.abs(n) < 0.35 ? n / 0.35 : Math.sign(n)) + h2 * n]; } } return P && T(u, P[0], P[1]); };
  X.clip = () => clipTo([...X.torso(), X.hips()]);
  // where things are as drawn (stage px, and metres toward the viewer), for a partner's hands and for the distance between two people
  if (smp._marks) { const P = p => { const c = pj(p); return [smp.x + fc * k * sq[0] * c[0], smp.y + k * sq[1] * c[1], p[2]]; }; return smp._marks({ P, T, S, R4, headC, arms, legs, ring: X.ring, front: X.front, balls: [...chestB(0.93), ...rib, ...bel, ...mid, ...hips], px: k * S0, k, fc, hat, hair,
    far: (i, q, z, u) => { const a = arms[i].sh, kx = Math.max(0.3, kF), x = (fc * (q[0] - smp.x) / (k * S0) + z * sP) / kx - a[0], y = ((smp.y - q[1]) / (k * S0) + z * cP * sT) / cT - a[1], L = S.up + S.fo; return kx * k * S0 * (x - Math.sqrt(Math.max(0.06 * L * L, u * u * L * L - y * y - (z - a[2]) ** 2))); }, reach: (i, q, z) => Math.hypot((fc * (q[0] - smp.x) / (k * S0) + z * sP) / Math.max(0.3, kF) - arms[i].sh[0], ((smp.y - q[1]) / (k * S0) + z * cP * sT) / cT - arms[i].sh[1], z - arms[i].sh[2]) / (S.up + S.fo) }); }
  g.save(); if (Math.abs(k - 1) > 1e-6 || fc < 0) { g.o.push(`<g transform="translate(${F1(0)} 0) scale(${(fc * k * sq[0]).toFixed(4)} ${(k * sq[1]).toFixed(4)})">`); } else g.o.push('<g>');
  // ---- back to front
  const socks = wear.socks, sockOn = i => { if (!socks || !shoes) return; const l = legs[i], so = fabric(mulC(socks.color || socks, i ? 0.88 : 1)), n = clamp(socks.length || 0.62, 0.1, 0.9); cloth([cyl(at3(l.ank, l.knee, 0.0), at3(l.ank, l.knee, n * 0.6), 0.036 * S.legT + 0.004, 0.050 * S.legT + 0.005), cyl(at3(l.ank, l.knee, n * 0.55), at3(l.ank, l.knee, n), 0.050 * S.legT + 0.005, 0.050 * S.legT + 0.006)], so, { sh: 0.03 }); };
  const drawBare = (i, from = 0) => { if (!shoes) bareLeg(legs[i], i, S.legT, S.foot, from); else if (shoes.style === 'chappal') { bareLeg(legs[i], i, S.legT, S.foot, from); chappal(legs[i], i, shoes, S.foot); } else { if (from || !(wear.legs && (wear.legs.length || 2) > 1.87) || wear.legs.type === 'skirt') { bareLeg(legs[i], i, S.legT, S.foot, from); sockOn(i); } if (!BOOTY(shoes)) shoe(legs[i], i, shoes, S.foot); } if (GR) GR.scaleLeg(i); if (X.ankle) X.ankle(i); }, boots = i => { if (BOOTY(shoes)) { shoe(legs[i], i, shoes, S.foot); G.tuck(i, 0.012 + S.foot * (bootHigh(shoes, S) + (shoes.cuff ? 0.02 : 0.01)), S.foot * 0.056 * (shoes.wide || 1.12)); } };
  DV_T = T; DV_TRUNK = null; DV_H = () => [...pt(headC), roll * D * kF, S.R * S0 / 100]; const SIT = LOT > 0.5, G = outfit(X, SIT ? seatWear(wear) : wear), GR = GP ? gearParts(X, wear) : null, arm = i => { if (GR) GR.item(arms[i], i); armOn(i); if (GR) GR.item(arms[i], i, 1); }, armOn = i => { if (arms[i].cane) { const { a, b } = arms[i].cane, wc = fabric(wear.cane.color || (typeof wear.cane === 'string' ? wear.cane : '#8a5a34')), rr = 0.0125 * S.h, d = nrm(sub(b, a)), n = [-d[1], d[0], 0], bk = d[1] < 0 ? -1 : 1; g.save(); if (arms[i].cane.alpha < 0.98) g.grp(`opacity="${arms[i].cane.alpha.toFixed(2)}"`); cloth([sw([R4(add(a, n, bk * 0.075 * S.h), rr), R4(add(add(a, n, bk * 0.03 * S.h), d, -0.010), rr * 1.1), R4(add(a, d, 0.03 * S.h), rr * 1.05), R4(at3(a, b, 0.5), rr), R4(b, rr * 0.85)], 26)], wc, { sh: 0.008, rw: 3 }); cloth([sw([R4(at3(a, b, 0.955), rr * 1.15), R4(b, rr * 1.1)], 4)], fabric('#3a2a30'), { sh: 0.006 }); g.restore(); } const a = arms[i], open = G.sleeveOpen(i); if (open) { G.sleeveOver(i, a); g.save(); G.sleeveMouth(i); drawArm(a, i, B, { from: Math.max(0.05, G.sleeve - 0.22) }); if (GR) GR.scaleArm(a); g.restore(); } else { drawArm(a, i, B, { from: G.sleeve > 1 ? 1 + (G.sleeve - 1) * 0.6 : 0 }); if (GR) GR.scaleArm(a); G.sleeveOver(i, a); if (G.sleeve > 0 && !(pose.gest && pose.gest.cross > 0.35)) { const w = pj(a.wr), e = pj(at3(a.sh, a.el, Math.min(1, G.sleeve))), h = pj(a.sh), hx = pj(add(a.wr, nrm(sub(a.wr, a.el)), 0.09)), dseg = p => { const dx = e[0] - h[0], dy = e[1] - h[1], u = clamp(((p[0] - h[0]) * dx + (p[1] - h[1]) * dy) / (dx * dx + dy * dy || 1)); return Math.hypot(p[0] - h[0] - dx * u, p[1] - h[1] - dy * u); }; if (w[2] > Math.max(e[2], h[2]) + 0.03 && Math.min(dseg(w), dseg(hx)) < 0.15 * S0) fore(i); } } if (G.armOver) G.armOver(i, a); },
    fore = i => { const a = arms[i], u = Math.max(1, G.sleeve), p = u > 1 ? at3(a.el, a.wr, u - 1) : a.el, c = pj(p), e = ell(c[0], c[1], (u > 1 ? 0.036 : 0.041) * S.armT * S0, (u > 1 ? 0.036 : 0.041) * S.armT * S0); g.save(); g.clip({ d: HUGE + e.d }, 'evenodd'); if (u > 1) G.sleeveFore(i, a); drawArm(a, i, B, { from: u > 1 ? u - 0.04 : 1 }); g.restore(); if (G.armOver) G.armOver(i, a); };
  const limbLow = i => { if (wear.lower) return 0; if (wear.machine) { GR.leg(i); return 0; } if (G.legOpen(i) && !BOOTY(shoes)) return 1; drawBare(i); return 0; }, after = (i, o) => { if (wear.lower) return; if (o) { g.save(); G.legMouth(i); drawBare(i, Math.max(0.3, G.legEnd - 0.2)); g.restore(); } boots(i); if (G.legOver) G.legOver(i); };
  const Ls = smp._layers, only = Ls && !Ls.includes('torso') ? (Ls.includes('arm.far') ? 1 : Ls.includes('clasp') ? 3 : 2) : 0;   // two people in contact are drawn in passes: far arm (1), body, near arm (2), finger tips closed over the partner's hand (3)
  if (only === 3) { claspTips(arms[1], B); g.o.push('</g>'); g.restore(); return g.toString(); }
  if (only) { if (only === 2 || VW < 0.5) arm(only === 1 ? 1 : 0); g.o.push('</g>'); g.restore(); return g.toString(); }
  if (face.aura) inHead(() => dvAura(hd, face, hat)); if (GR) GR.back(); G.back(); if (GR) GR.tail(); if (fc < 0 && VW < 0.5) G.bag(); inHead(() => drawHead(hd, face, hair, hat, 'back')); const XA = wear.arms && !Ls ? extraArms(X, wear, { fwd, smp, pace: gearPace(S, legs) }) : null; if (XA) XA.draw(arms, B, armOn, G); if (VW < 0.5 && !Ls) arm(1); const o1 = SIT ? 0 : limbLow(1); if (!SIT) { G.leg(1); if (VW < 0.5) after(1, o1); } const o0 = SIT ? 0 : limbLow(0);
  const nk = [sw([R4(T(1.0, 0, 0), 0.056 * (0.8 + 0.2 * S.h) * (1 + 0.5 * S.w)), R4(at3(T(1.02, 0, 0), headC, 0.55), 0.050 * (0.8 + 0.2 * S.h) * (1 + 0.5 * S.w))], 8)];
  const bare = G.bareChest && !wear.machine && wear.lower !== 'ghost' ? bareTorso(X, S, T, arms) : null; if (bare) B.bare = bare; else if (wear.top && !wear.machine && !(G.sleeve > 0)) B.hole = (i, fn) => armhole(X, S, T, i, arms[i], [0.050 * S.armT, 0.045 * S.armT], fn);
  if (XA && bare) { XA.torso([...bare, ...nk]); B.bare = [...bare, ...XA.roots]; } else form([...(bare || (G.bareChest ? X.torso() : [])), ...nk], { fill: C.skin, shade: C.skinS, shade2: C.skinD, sh: 18, rim: C.rim, rw: 4, lw: LW() });
  if (bare) bareChestLines(X, S, T);
  if (GR) { GR.scaleBody(); if (wear.machine) GR.torso(nk); if (wear.lower) GR.lower(); }
  G.body(); if (XA) XA.melt(); if (SIT) lotusSeat(X, wear, shoes); else { if (VW >= 0.5) after(1, o1); after(0, o0); } G.collar(); G.over(); if (GR) GR.strap(); G.scarf(); if (pose.gest && pose.gest.cross > 0.35) fore(1); const bowed = VW >= 0.5 && headC[1] - S.R * 0.95 < arms[0].sh[1] && arms.every(a => a.wr[1] < headC[1] - S.R * 1.2), headOn = () => inHead(() => drawHead(hd, face, hair, hat, 'front')); const AF = (wear.hold && wear.hold.type === 'veena') || (pose.gest && pose.gest.flute) ? armsFront(X, wear, { gest: pose.gest || {}, holdW, GP, headC, roll, turn: fa.turn || 0, fore }) : null; if (AF) AF.body(); if (!bowed) headOn(); if (AF) AF.face(); if (VW >= 0.5) arm(1); if (!Ls) { arm(0); const hood = hat && hat.type === 'hood'; const lap = VW >= 0.5 && !wear.scarf && X.lapel, up = VW < 0.5 && arms[0].wr[1] > arms[0].sh[1]; if (!up) { if (!wear.machine && (lap || X.ontop || wear.scarf || wear.furcollar || wear.ruff)) overShoulders(S, VW < 0.5 ? [arms[0]] : arms, wear.armor ? 'wide' : true, () => { if (lap) lap(); if (X.ontop) X.ontop(); G.scarf(); }); if (['long', 'braided'].includes(face.beard)) overShoulders(S, arms, false, () => inHead(() => beardOver(hd, face, hair))); if (hood) overShoulders(S, arms, false, () => inHead(() => hatOver(hd, face, hair, hat))); } if (X.crest) overShoulders(S, arms, false, X.crest); } if (bowed) headOn(); if (fc > 0 || VW >= 0.5) G.bag();
  g.o.push('</g>'); g.restore(); return g.toString();
}
// Hands on a partner: poses of the locked hand (its shape is untouched), and the finger tips of a clasping hand, drawn again over the hand they hold.
const GRASP = { clasp: { f: [[34, 62, 34], [38, 64, 34], [42, 66, 34], [46, 66, 34]], fan: 0.5, th: [[0.018, 0.024, 0.008], [0.046, 0.050, 0.018], [0.072, 0.062, 0.028], [0.092, 0.060, 0.038]], turn: 8, flex: 0 },
  flat: { f: [[-2, 3, 2], [-2, 3, 2], [-1, 4, 2], [0, 5, 3]], fan: 0.7, th: [[0.018, 0.022, 0.006], [0.046, 0.044, 0.010], [0.074, 0.056, 0.012], [0.098, 0.062, 0.014]], turn: 8, flex: 0 },
  press: { f: [[6, 10, 6], [6, 11, 6], [7, 12, 7], [9, 14, 8]], fan: 1.1, th: [[0.018, 0.022, 0.006], [0.046, 0.048, 0.010], [0.071, 0.066, 0.013], [0.093, 0.076, 0.016]], turn: 8, flex: 0 } };
function claspTips(a, B) {
  const hd = hand3(handFrame(a.el, a.wr, 1, { turn: a.hand.turn + (a.turn || 0), flex: a.hand.flex, dev: a.dev || 0 }), a.hand, B.hand), C0 = C; if (B.glove) { const c = fabric(B.glove); C = Object.assign({}, C, { skin: c[0], skinS: c[1], skinD: c[2], rim: c[3], nail: 'rgba(0,0,0,0)' }); }
  for (const d of hd.digits.filter(q => q.i < 4).sort((p, q) => q.i - p.i)) { const r = d.r * B.hand, P = sw([R4(at3(d.W[0], d.W[1], 0.85), r * 1.02), R4(d.W[1], r * 1.02), R4(d.W[2], r * 0.95), R4(d.W[3], r * 0.86)], 16); form([P], { fill: C.skin, shade: C.skinS, sh: 4, rim: C.rim, rw: 2.4, lw: LW() * 0.62 }); }
  C = C0;
}
const wrapPi = a => { a = a || 0; while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; }, headTilt = a => a;
const MOUTHS = { neutral: { smile: 0.45, open: 0 }, smile: { smile: 0.95, open: 0 }, open: { smile: 0.8, open: 0.75 }, o: { smile: 0, open: 0.55, round: 1 }, sad: { smile: -0.8, open: 0 }, worried: { smile: -0.4, open: 0 }, grit: { smile: -0.3, open: 0.3, teeth: 1 }, talk: { smile: 0.4, open: 0 } };
// ---------- clothes: each returns hooks called at the right depth
function garments(X, wear) {
  const { S, T, legs, arms, up } = X, top = wear.top, lg = wear.legs && top && top.length > 1 && wear.legs.type !== 'skirt' && wear.legs.length !== undefined && wear.legs.length <= 0.6 ? null : wear.legs, bib = wear.bib, q = Math.pow(S.h, 0.8), c = top && fabric(top.color || '#e8e0d0'), slv = top ? (top.sleeves === undefined ? 1.8 : top.sleeves) : 0, lc = lg && fabric(lg.color || '#46558a'), wide = lg && lg.wide || 0, len2 = lg ? Math.min(X.boot || 9, lg.length === undefined ? 1.85 : lg.length) : 0, trim = top && top.trim && fabric(top.trim);
  const ra = 0.053 * S.armT, r = top ? [Math.max(ra * 1.18, S.rS * 0.82), ra * 1.16 + (top.loose || 0) * 0.010, 0.037 * S.armT * 1.38 + (top.loose || 0) * 0.014, 0.0245 * S.armT + 0.018 + (top.loose || 0) * 0.018 + (top.bell || 0) * 0.026 * S.armT] : null;
  const sl = (i, cut = 0) => slv > 0 ? sleeveP(arms[i], arms[i].extra ? slimSleeve(r, arms[i]) : r, slv - cut) : [], skirt = lg && lg.type === 'skirt', rh = S.rH * 0.9, rk = 0.054 * S.legT + 0.014 + wide * 0.03, rm = lg && lg.type === 'dhoti' ? 0.036 * S.legT + 0.016 : 0.036 * S.legT + 0.024 + wide * 0.045;
  const onLeg = (l, u) => u <= 1 ? at3(l.hip, l.knee, u) : at3(l.knee, l.ank, u - 1);
  const trouser = (i, cut = 0) => { const l = legs[i], e = Math.min(len2, 1.88) - cut, hem = lerp(rk, rm, clamp((e - 1) / 0.9)); return e <= 1 ? [cyl(onLeg(l, 0.02), onLeg(l, e), rh, lerp(rh, rk * 1.12, e))] : (e - 1) * S.shin < rk * 1.6 ? [rod(l.hip, onLeg(l, 0.98), rh, rk), cyl(onLeg(l, 0.90), onLeg(l, e), rk, hem)] : [wrap([R4(l.hip, rh), R4(l.knee, rk)]), rod(l.knee, onLeg(l, e), rk, hem)]; };
  const hull = (u, w2, hem, extra = 0) => { const P = [...X.hipB.map(b => [b[0], b[1], b[2], b[3] + extra])], n = nrm(up); for (const [i, l] of legs.entries()) { const s = i ? -1 : 1, p = onLeg(l, hem).slice(); p[2] = s * (S.hipW + w2); if (hem > 1) { const c0 = (l.hip[0] + legs[0].hip[0] + legs[1].hip[0]) / 3, L = lerp(0.40, 0.235, clamp(hem - 1)) * S.h; p[0] = c0 + L * Math.tanh((p[0] - c0) / L); } p[0] -= X.flow * 0.10 * hem * S.h; const rr = S.rH * 0.62 + w2 * 0.5, e = 0.030 * S.h; p[1] = Math.max(p[1] - rr * 0.35, 0.055 * S.h + e); for (const d of [-1, 1]) P.push(R4([p[0] + d * (rr - e), p[1], p[2]], e)); if (hem > 0.9) P.push(R4(l.knee, 0.062 * S.legT + 0.012)); } return wrap(P); };
  const pattern = (paths, kind, col, base) => { if (!kind || kind === 'dots') return; if (PELT[kind]) return pelt(paths, kind, lg && lg.trim); const o = pj(T(1, 0, 0)), n = (kind === 'check' ? 30 : 52) * q; g.save(); clipTo(paths); if (kind === 'check') { g.fillStyle = rgba(col, 0.42); let d = ''; for (let i = -8; i < 42; i += 2) d += `M${F1(o[0] - 420)} ${F1(o[1] + i * n)}h840v${F1(n)}h-840Z`; for (let i = -13; i < 14; i += 2) d += `M${F1(o[0] + i * n)} ${F1(o[1] - 200)}h${F1(n)}v1300h${F1(-n)}Z`; g.fill({ d }); } else { let d = '', e = ''; for (let i = -3; i < 26; i++) for (let j = -8; j <= 8; j++) { const x = o[0] + (j + (i & 1) * 0.5) * n + 3 * Math.sin(i * 3 + j), y = o[1] + i * n * 0.72; for (let a = 0; a < 5; a++) d += ell(x + 6.2 * q * Math.cos(a * 1.257), y + 6.2 * q * Math.sin(a * 1.257), 4.6 * q, 4.6 * q).d; e += ell(x, y, 3.6 * q, 3.6 * q).d; } g.fillStyle = col; g.fill({ d }); g.fillStyle = mixC(col, base, 0.7); g.fill({ d: e }); } g.restore(); };
  const dots = paths => { if (top && top.pattern) pattern(paths, top.pattern, top.trim || '#fff6e6', c[0]); if (!top || top.pattern !== 'dots') return; const o = pj(T(1, 0, 0)), n = 38 * q; g.save(); clipTo(paths); let d = ''; for (let i = -9; i < 26; i++) for (let j = -9; j <= 9; j++) d += ell(o[0] + (j + (i & 1) * 0.5) * n + i * 1.5, o[1] + i * n * 0.8, 5.6 * q, 5.8 * q).d; g.fillStyle = top.trim || '#fff6e6'; g.fill({ d }); g.restore(); };
  const stripes = (paths, i) => { const st = top.stripes; if (!st) return; const sc = rgba(st === true ? '#264270' : st, 0.9), w = 0.036 * q * S0; const bodyStripes = () => { for (let n = -1; n < 14; n++) { const u = 1.04 - n * 0.135, P = []; if (u < -0.12 && bodyLen < 0.2) break; for (let a = -45 - 54.5 * VW; a <= 151 - 54.5 * VW; a += 15) { const p = u > 0.05 ? X.ring(u, a * D) : T(u, S.rH * 1.9 * Math.cos(a * D), (S.hipW + S.rH) * 1.5 * Math.sin(a * D)); if (p) P.push(pt(p)); } if (VW >= 0.5 && P.length > 5) { P.pop(); P.shift(); const x = 0.16 * S0, n = P.length - 1, o = Math.sign(P[n][0] - P[0][0]) || 1; P.unshift([P[0][0] - o * x, P[0][1] + x * 0.10]); P.push([P[n + 1][0] + o * x, P[n + 1][1] + x * 0.10]); } if (P.length > 2) stroke(P, w, sc, 0.94); } }; g.save(); if (i === undefined) { clipTo(paths); bodyStripes(); } else { const cap = !X.hole && !wear.vest && (VW >= 0.5 || i === 0); if (cap) { const s0 = pt(arms[i].sh), R = r[0] * S0 * 1.5, e0 = pt(arms[i].el), L = Math.hypot(e0[0] - s0[0], e0[1] - s0[1]) || 1, dx = (e0[0] - s0[0]) / L, dy = (e0[1] - s0[1]) / L, B0 = -R, B1 = r[0] * S0 * 0.8, CAP = [B0, B1].map(v => [s0[0] + dx * v, s0[1] + dy * v]); g.save(); clipTo(paths); g.clip({ d: poly([[CAP[0][0] - dy * R, CAP[0][1] + dx * R], [CAP[0][0] + dy * R, CAP[0][1] - dx * R], [CAP[1][0] + dy * R, CAP[1][1] - dx * R], [CAP[1][0] - dy * R, CAP[1][1] + dx * R]]) }); bodyStripes(); g.restore(); } const a = arms[i]; for (const [p, e, us, own] of slv <= 1 ? [[a.sh, a.el, [-0.04, 0.2, 0.44, 0.68, 0.92], paths]] : [[a.sh, a.el, [-0.04, 0.2, 0.48, 0.76], [paths[0]]], [a.el, a.wr, [0.12, 0.34, 0.60], [paths[1]]]]) { if (!own[0]) continue; g.save(); clipTo(own); for (const u of us) { if (cap && p === a.sh && u < 0.15) continue; const m = pj(at3(p, e, u)), b = pj(e), f = pj(p), an = Math.atan2(b[1] - f[1], b[0] - f[0]) + Math.PI / 2, W = r[0] * S0 * 2.6; stroke([-1, 0, 1].map(v => [m[0] + Math.cos(an) * W * v + Math.sin(an) * 7 * (1 - v * v), m[1] + Math.sin(an) * W * v - Math.cos(an) * 7 * (1 - v * v)]), w * 0.9, sc, 0.92); } g.restore(); } } g.restore(); };
  const bodyLen = top ? (top.length === undefined ? 0.15 : top.length) : 0, legDir = i => len2 > 1 ? sub(legs[i].ank, legs[i].knee) : sub(legs[i].knee, legs[i].hip), armDir = i => slv > 1 ? sub(arms[i].wr, arms[i].el) : sub(arms[i].el, arms[i].sh);
  const mouthDisc = (p, d, rr, col) => { const q2 = hullOf(disc(p, d, rr)); g.fillStyle = mixC(col[2], '#140c24', 0.45); g.fill(q2); mouthClip(p, d, rr); };
  const cuffOf = i => { const l = legs[i]; if (lg.cuff) { const e = Math.min(len2, 1.88), a = onLeg(l, e - 0.03), d = e > 1 ? sub(l.ank, l.knee) : sub(l.knee, l.hip); band(a, d, 0.022 * q, (e > 1 ? lerp(rk, rm, clamp((e - 1) / 0.9)) : lerp(rh, rk * 1.12, e)) + 0.003, fabric(lg.cuff === true ? mixC(lc[0], '#ffffff', 0.35) : lg.cuff)); } }, legTrim = i => { const l = legs[i];
      if (len2 > 1.5) { const b = clamp(1 - len(sub(l.hip, l.ank)) / (S.leg)) * 4, w = 2.6 + 1.6 * b; ln([add(l.knee, [rk * 0.75, 0.03, 0.03]), add(l.knee, [rk * 0.35, 0.0, 0.05]), add(l.knee, [-rk * 0.25, 0.008, 0.06])], w, dirF, 0.05); ln([add(l.knee, [-rk * 0.8, 0.02, 0.02]), add(l.knee, [-rk * 0.2, -0.018, 0.05])], w, dirF, 0.05); }  };
  const DIG = { 0: [[[0, 0], [1, 0], [1, 2], [0, 2], [0, 0]]], 1: [[[0.15, 0.4], [0.6, 0], [0.6, 2]]], 2: [[[0, 0.35], [0.3, 0], [1, 0.1], [1, 0.8], [0, 2], [1, 2]]], 3: [[[0, 0], [1, 0], [0.45, 0.85], [1, 1.2], [0.9, 1.9], [0, 2]]], 4: [[[0.75, 2], [0.75, 0], [0, 1.35], [1.05, 1.35]]], 5: [[[1, 0], [0.1, 0], [0, 0.9], [0.8, 0.8], [1, 1.4], [0.7, 2], [0, 1.9]]], 6: [[[0.9, 0], [0.1, 1], [0.1, 1.8], [0.6, 2], [1, 1.5], [0.6, 1], [0.1, 1.3]]], 7: [[[0, 0], [1, 0], [0.4, 2]]], 8: [[[0.5, 0.95], [0.05, 0.5], [0.5, 0], [0.95, 0.5], [0.5, 0.95], [0, 1.5], [0.5, 2], [1, 1.5], [0.5, 0.95]]], 9: [[[0.95, 0.7], [0.4, 1], [0.05, 0.5], [0.4, 0], [0.95, 0.3], [0.9, 1.2], [0.4, 2]]] };
  const digits = (str, col) => { const w = 0.060 * q, n = str.length; g.save(); X.clip(); [...str].slice(0, 2).forEach((ch, i0) => { const i = LX < 0 ? n - 1 - i0 : i0;   // facing left the page mirrors the body: draw the number mirrored so it reads right
    for (const L of (DIG[ch] || []).map(l => LX < 0 ? l.map(([x, y]) => [1 - x, y]) : l)) for (const [wd, cc] of [[27 * q, INK], [18 * q, col]]) { const mid = pt(X.front(0.76, 0.6 * S.rib.w, 0.010)), pts = L.map(([x, y]) => VW < 0.5 ? [mid[0] + ((n - 1) / 2 - i) * -w * 1.3 * S0 + (x - 0.5) * w * S0 * 0.85, mid[1] + (y - 0.1) * 0.15 * (pt(X.front(0, 0, 0.01))[1] - pt(X.front(1, 0, 0.01))[1])] : pt(X.front(0.76 - y * 0.15, ((n - 1) / 2 - i) * w * 1.75 + w * lerp(1.35, 1, VW) * (0.5 - x) + (0.03 * q + S.rib.w * 0.45) * (1 - VW), 0.010))); for (let j = 1; j < pts.length; j++) stroke([pts[j - 1], pts[j]], wd * 0.62, cc, 0.96); for (const p of pts) { g.fillStyle = cc; g.fill(ell(p[0], p[1], wd * 0.31, wd * 0.31)); } } }); g.restore(); };
  // an opening from the collar down to height u: the shirt below shows, with or without lapels
  const opening = (u, under, lap) => { const w = 0.072 * q * (1 + 0.4 * S.w), fu = fabric(under || '#fbf6ea'), P = [[...pt(T(1.05, 0.02, w)), 1], pt(X.front(0.88, w * 1.05, 0.010)), [...pt(X.front(u, 0, 0.012)), 1], pt(X.front(0.88, -w * 1.05, 0.010)), [...pt(T(1.05, 0.02, -w)), 1], pt(T(1.0, 0.075 * q, 0))]; g.save(); X.clip(); cloth([curve(P)], fu, { sh: 0.02 }); if (lap) for (const m of [-1, 1]) cloth([curve([[...pt(T(1.07, -0.01, m * w * 1.2)), 1], pt(X.front(0.93, m * w * 2.0, 0.010)), [...pt(X.front(0.80, m * w * 2.7, 0.010)), 1], [...pt(X.front(0.775, m * w * 1.95, 0.012)), 1], pt(X.front(lerp(0.775, u, 0.5), m * w * 1.1, 0.012)), [...pt(X.front(u, 0, 0.014)), 1], pt(X.front(0.86, m * w * 0.85, 0.012))])], lap, { sh: 0.018 }); g.restore(); };
  const dirF = lum((c || lc || ['#888'])[0]) < 0.35 ? 'rgba(10,8,40,.55)' : FOLD;
  const G0 = { hull, trouser, bareChest: !top, sleeve: slv,
    back() { if (wear.backpack) { const bc = fabric(wear.backpack.color || wear.backpack), R0 = S.rib.r + 0.10 * S.h, w = 0.135 * S.h, sw1 = X.flow * 0.02, B1 = [[0.98, w * 0.7, 0.05], [0.90, w, 0.06], [0.42, w * 1.05, 0.075], [0.30, w * 0.9, 0.06]].flatMap(([u, z, r0]) => [1, -1].map(m => R4(add(T(u, -R0, m * z * 0.55), [-sw1, 0, 0]), r0 * S.h))); cloth([wrap(B1)], bc, { sh: 0.045 }); const pk = fabric(mixC(bc[0], '#ffffff', 0.18)), B2 = [[0.58, 0.045], [0.38, 0.045]].flatMap(([u, r0]) => [1, -1].map(m => R4(add(T(u, -R0 - 0.055 * S.h, m * w * 0.42), [-sw1, 0, 0]), r0 * S.h))); cloth([wrap(B2)], pk, { sh: 0.03 }); }
      if (wear.sword) { const wc = fabric(wear.sword.color || (typeof wear.sword === 'string' ? wear.sword : '#c98a4b')), R0 = S.rib.r + 0.045, a = T(lerp(1.42, 1.30, VW), -R0 - 0.10, lerp(0.02, -Math.max(S.shW * 1.5, S.R * 0.95), VW)), b = T(-0.05, -R0 - 0.02, lerp(-0.04, S.shW * 0.9, VW)), d = nrm(sub(b, a)); cloth([sw([R4(at3(a, b, 0.24), 0.026 * S.h), R4(at3(a, b, 0.9), 0.024 * S.h), R4(b, 0.010 * S.h)], 14)], wc, { sh: 0.016 }); const h = at3(a, b, 0.22), n = [-d[1], d[0], 0]; cloth([sw([R4(add(h, n, 0.075 * S.h), 0.015 * S.h), R4(add(h, n, -0.075 * S.h), 0.015 * S.h)], 6), sw([R4(a, 0.017 * S.h), R4(h, 0.015 * S.h)], 6)], fabric('#7a4a2b'), { sh: 0.012 }); }
      if (top && top.collar === 'hood') cloth([sw([R4(T(1.10, -0.055, 0.07 * q), 0.075 * q), R4(T(1.02, -0.085, 0), 0.10 * q), R4(T(1.10, -0.055, -0.07 * q), 0.075 * q)], 12)], fabric(mulC(c[0], 0.86)));
      if (wear.cape) { const cc = fabric(wear.cape.color || wear.cape), n = (typeof wear.cape === 'object' && wear.cape.length) || 0.9; {
        // the cape hangs from the shoulders: every row lower down trails further behind and ripples a little
        const base = T(1, -0.05, 0), H = n * S.sh * 0.84, R0 = S.rib.r * Math.min(1, n), row = (k, z) => { const w = lerp(0.8, 1.25, Math.pow(k, 0.7)), fold = 0.022 * k * Math.cos(z * 7.5 + 0.6 - X.flow * 5 * k); return pt([base[0] - R0 * (0.35 + 0.75 * Math.sin(Math.min(1, k * 1.5) * Math.PI / 2)) - 0.12 * S.h * n * k * k - X.flow * 0.62 * n * Math.pow(k, 1.7) + fold, Math.max(0.03, base[1] - H * k + 0.10 * Math.abs(X.flow) * n * k * k + 0.012 * Math.cos(z * 9) * k), z * S.shW * w]); };
        const K = [0, 0.18, 0.4, 0.62, 0.82, 1], Z = [-0.75, -0.45, -0.15, 0.15, 0.45, 0.75];
        cloth([curve([...K.map((k, i) => [...row(k, 1), i === 0 || i === 5 ? 1 : 0]), ...Z.slice().reverse().map(z => row(1, z)), ...K.slice().reverse().map((k, i) => [...row(k, -1), i === 0 || i === 5 ? 1 : 0])])], cc);
        for (const z of [0.55, 0.05, -0.5]) stroke([0.3, 0.5, 0.75, 0.96].map(k => row(k, z)), 2.6 * LW() / 2.7, cc[2] || cc[1], 0.2);
      } } },
    legEnd: lg && !skirt ? Math.min(len2, 1.88) : 0, legOpen: i => lg && !skirt && bodyLen < len2 && opens(legDir(i)), sleeveOpen: i => slv > 0 && opens(armDir(i)),
    legMouth(i) { const e = Math.min(len2, 1.88), l = legs[i]; mouthDisc(onLeg(l, e), legDir(i), (e > 1 ? lerp(rk, rm, clamp((e - 1) / 0.9)) : lerp(rh, rk * 1.12, e)) * 0.9, lc); },
    sleeveMouth(i) { const a = arms[i], e = slv > 1 ? at3(a.el, a.wr, slv - 1) : at3(a.sh, a.el, slv); mouthDisc(e, armDir(i), (slv > 1 ? r[3] : r[1] * 1.08) * 0.9, c); },
    tuck(i, h, r0) { const l = legs[i], d = sub(l.knee, l.ank); if (dot(nrm(d), VIEWD) < lerp(0.42, 0.66, VW) || !lg || skirt || len2 < 1.5) return; const p = add(l.ank, nrm(d), h); g.save(); const m = hullOf(disc(p, d, r0)); g.fillStyle = mixC(lc ? lc[2] : C.skinD, '#140c24', 0.5); g.fill(m); g.restore(); const far = i ? 0.88 : 1, u = Math.max(0.05, 1 - h / S.shin); if (lg) cloth([cyl(add(p, nrm(d), -0.004), at3(l.ank, l.knee, 0.86), r0 * 0.86, rk * 0.96)], fabric(mulC(lc[0], far)), { sh: 0.04 }); },
    leg(i) { if (!lg || skirt || (i && VW >= 0.5)) return; const o = opens(legDir(i)); if (!o) cuffOf(i); cloth(trouser(i, !o && lg.cuff ? 0.052 / S.shin : 0), i ? fabric(mulC(lc[0], lerp(0.88, 1, VW))) : lc, { sh: 0.05 }); if (lg.pattern) pattern(trouser(i), lg.pattern, mulC(lg.trim || '#fff6e6', 0.88), lc[0]); if (o) cuffOf(i); legTrim(i); },
    body() { const drawBib = () => {  const bc = fabric(bib.color || (lg && lg.color) || '#1f8a86'), w = S.rib.w + S.rib.r * 0.42, E = (u, z) => pt(X.front(u, z, 0.012)); cloth([curve([[...E(0.80, w * 0.72), 1], [...E(0.80, -w * 0.72), 1], E(0.5, -w), E(0.22, -w * 1.15), E(0.05, 0), E(0.22, w * 1.15), E(0.5, w)])], bc, { sh: 0.03 }); for (const z of [w * 0.62, -w * 0.62]) { const P = [X.front(0.78, z, 0.012), X.front(0.92, z * 1.02, 0.006), T(1.04, 0.02, z * 1.06), T(1.22, 0, z * 1.08)]; g.save(); X.clip(); stroke(P.map(pt), 19 * q, INK, 0.9); stroke(P.map(pt), 13 * q, bc[0], 0.9); g.restore(); const p = pj(P[0]); g.fillStyle = '#ffcf6b'; g.fill(ell(p[0], p[1], 7 * q, 7 * q)); g.fillStyle = '#a8622c'; g.fill(ell(p[0], p[1], 2.4 * q, 2.4 * q)); } ln([X.front(0.60, w * 0.4, 0.014), X.front(0.44, w * 0.38, 0.014), X.front(0.44, -w * 0.38, 0.014), X.front(0.60, -w * 0.4, 0.014)], 3, dirF, 0.4);  };
      const tucked = top && bodyLen <= 0.15 && lg && !wear.vest && S.belly < 0.3 && S.w < 0.4, shirt = () => {
      if (top) { const P = [...X.torso(bodyLen > 0.05), ...(slv > 0 ? shoulderSlope(S, T, arms, r[0]) : [])]; if (bodyLen > 0.2) P.push(hull(0, 0.035 * (1 + (top.flare || 0)) * S.h, bodyLen, 0.012)); if (top.hem && bodyLen > 0.2) { cloth([hull(0, 0.035 * (1 + (top.flare || 0)) * S.h, bodyLen, 0.012)], fabric(top.hem), { sh: 0.055, rw: 5 }); P[P.length - 1] = hull(0, 0.035 * (1 + (top.flare || 0)) * S.h, bodyLen - (bodyLen > 1 ? 0.14 : 0.085), 0.012); } if (top.ragged) P.push(raggedTeeth(bodyLen > 0.2 ? P[P.length - 1] : X.hips(), 0.085, X.flow)); cloth(P, c, { sh: 0.055, rw: 5 }); stripes(P);
        dots(P); if (top.number !== undefined) digits(String(top.number), top.trim ? trim[0] : '#fff6e6');
        const z0 = S.rib.w; g.save(); clipTo(P); if (S.h > 1.45) ln([X.front(0.80, S.shW * 0.72), X.front(0.66, S.shW * 0.60), X.front(0.56, S.shW * 0.62)], 3.4, dirF, 0.05); ln([X.front(0.80, -S.shW * 0.80), X.front(0.68, -S.shW * 0.70)], 3.4, dirF, 0.05); ln([X.front(0.36, z0 * 0.9), X.front(0.28, z0 * 0.2), X.front(0.26, -z0 * 0.5)], 3, dirF, 0.05); g.restore();
        const lo = -bodyLen * 0.44 * S.thigh / 0.4, mid = u => X.front(u, -0.004), hemP = bodyLen > 0.2 ? add(at3(onLeg(legs[0], bodyLen), onLeg(legs[1], bodyLen), 0.5), [S.rH * 0.95, 0, 0]) : null;
        if (top.open || top.buttons) { ln([mid(0.95), mid(0.6), mid(0.3), hemP || mid(0.02)], 4, dirF, 0.3); } if (top.buttons) { const bc = top.buttonColor || mulC(c[0], 0.42); for (const u of top.buttons === 2 ? [0.62, 0.3] : [0.80, 0.55, 0.30, 0.06]) { const p = pj(X.front(u, -0.030 * q)); g.fillStyle = bc; g.fill(ell(p[0], p[1], 6.6 * q, 7 * q)); g.fillStyle = 'rgba(255,240,200,.8)'; g.fill(ell(p[0] + 1.6 * LX, p[1] - 2, 1.9, 1.9)); } }
        if (top.double) for (const u of [0.46, 0.28, 0.10]) for (const m of [-1, 1]) { const p = pj(X.front(u, m * 0.058 * q * (1 + 0.6 * S.w), 0.010)); if (p[2] < -0.02) continue; g.fillStyle = INK; g.fill(ell(p[0], p[1], 9 * q, 9.4 * q)); g.fillStyle = top.buttonColor || '#ffcf6b'; g.fill(ell(p[0], p[1], 6.6 * q, 7 * q)); }
        if (wear.vest) { const vc = fabric(wear.vest.color || wear.vest); cloth(X.torso(true), vc, { sh: 0.05, rw: 5 }); opening(0.42, c[0]); for (const u of [0.30, 0.16, 0.02]) { const p = pj(X.front(u, 0, 0.010)); g.fillStyle = (wear.vest.buttons) || '#ffcf6b'; g.fill(ell(p[0], p[1], 6 * q, 6.4 * q)); } }
        if (top.lapel || top.under) { X.lapel = () => opening(0.52, top.under, top.lapel && (top.lapel === true ? fabric(mulC(c[0], 0.88)) : fabric(top.lapel))); X.lapel(); }
        if (top.pockets) for (const z of [0.62]) ln([X.front(0.10, (z + 0.22) * S.waist.r * 1.4), X.front(0.085, z * S.waist.r * 1.4), X.front(0.10, (z - 0.22) * S.waist.r * 1.4)], 4.6, dirF, 0.2); }
      }; if (tucked) shirt(); if (bib) drawBib();
      if (lg && !skirt) { const o = opens(legDir(0)); const both = VW >= 0.5, cut = !o && lg.cuff ? 0.052 / S.shin : 0, cuffs = () => { if (both) cuffOf(1); cuffOf(0); }; if (!o) cuffs(); const A = trouser(0, cut), B = both ? trouser(1, cut) : []; if (both && lg.length !== 0) { cloth(B, lc, { sh: 0.05 }); cloth(A, lc, { sh: 0.05 }); g.save(); clipTo([X.hips(), ...A, ...B]); const c0 = pt(at3(legs[0].hip, legs[1].hip, 0.5)), h = (S.rH + 0.045 * S.h) * S0; g.clip({ d: `M${F1(c0[0] - 900)} ${F1(c0[1] - 900)}H${F1(c0[0] + 900)}V${F1(c0[1] + h)}H${F1(c0[0] - 900)}Z` }); } cloth([X.hips(), ...A, ...B], lc, { sh: 0.05 }); if (both && lg.length !== 0) g.restore(); if (lg.pattern) pattern([X.hips(), ...A, ...B], lg.pattern, lg.trim || '#fff6e6', lc[0]); if (o) cuffs(); if (both) legTrim(1); legTrim(0); ln([T(0.02, S.rH * 0.95, 0.02), T(-0.14, S.rH * 0.75, 0.0), T(-0.24, S.rH * 0.45, 0.01)], 3.6, dirF, 0.05); }
      if (skirt) { const hw = 0.05 * (1 + (lg.wide || 0)) * S.h, he = Math.min(len2, 1.9); if (lg.hem) cloth([hull(0, hw, he)], fabric(lg.hem), { sh: 0.06, rw: 5 }); cloth([hull(0, hw, he - (lg.hem ? 0.13 : 0)), X.hips()], lc, { sh: 0.06, rw: 5 }); if (PELT[lg.pattern]) pelt([hull(0, hw, he - (lg.hem ? 0.13 : 0)), X.hips()], lg.pattern, lg.trim); for (const z of [0.6, -0.1, -0.7]) { const l = z > 0 ? legs[0] : legs[1], e = onLeg(l, Math.min(len2, 1.9) * 0.9); ln([T(-0.12, S.rH * 0.7, z * S.hipW), add(at3(l.hip, e, 0.6), [0.05, 0, 0]), add(e, [0.04 - X.flow * 0.06, 0, z * 0.05])], 3.2, dirF, 0.05); } }
      if (top && !tucked) shirt();
    },
    over() {
      if (wear.belt) { const bc = fabric(wear.belt.color || wear.belt), P = []; for (let a = -50 - 54.5 * VW; a <= 151 - 54.5 * VW; a += 10) { const v = X.ring(0.16, a * D, 0.004 + (bodyLen > 0.2 ? 0.012 : 0)); if (v) P.push(v); } g.save(); if (bodyLen <= 0.2) X.clip(); else clipTo([...X.torso(true), hull(0, 0.035 * (1 + (top.flare || 0)) * S.h, bodyLen, 0.012)]); stroke(P.map(pt), 24 * q, INK, 0.95); stroke(P.map(pt), 17 * q, bc[0], 0.95); g.restore(); const p = pj(X.ring(0.16, 0, 0.012) || P[5]); g.fillStyle = INK; g.fill(ell(p[0], p[1], 9 * q, 11 * q)); g.fillStyle = '#ffcf6b'; g.fill(ell(p[0], p[1], 6 * q, 7.5 * q)); }
      if (wear.braces) { const bc = fabric(wear.braces.color || wear.braces); for (const z of [1, -1]) { const w = S.rib.w * 0.62, P = [T(1.22, 0, z * w * 1.5), T(1.03, 0.02, z * w * 1.5), X.front(0.88, z * w * 1.45), X.front(0.60, z * w * 1.4), X.front(0.30, z * w * 1.35), X.front(0.12, z * w * 1.3), X.front(-0.02, z * w * 1.25)]; g.save(); X.clip(); stroke(P.map(pt), 23 * q, INK, 0.9); stroke(P.map(pt), 16.5 * q, bc[0], 0.9); g.restore(); if (z < 0 && VW < 0.5 && S.belly > 0.4) continue; const p = pj(P[3]); g.fillStyle = INK; g.fill(ell(p[0], p[1], 15 * q, 11 * q)); g.fillStyle = '#ffcf6b'; g.fill(ell(p[0], p[1], 11.5 * q, 7.5 * q)); } }
      if (wear.apron) { const ac = fabric(wear.apron.color || wear.apron); if (VW < 0.5) { const P = []; for (let a = 74; a <= 152; a += 13) { const v = X.ring(0.34 - (a - 74) * 0.0006, a * D, 0.012); if (v) P.push(pt(v)); } if (P.length > 1) { g.save(); clipTo(X.torso(true)); stroke(P, 15 * q, INK, 0.95); stroke(P, 9.5 * q, ac[0], 0.95); g.restore(); } } const E = (u, a) => pt(X.ring(u, a * D, 0.010) || T(u, 0.05, 0)), hs = [0, 1].map(i => pt(add(onLeg(legs[i], 0.74), [S.rH * 0.80, 0, (i ? -1 : 1) * S.rH * 0.5]))).sort((a, b) => a[0] - b[0]), hm = [(hs[0][0] + hs[1][0]) / 2, (hs[0][1] + hs[1][1]) / 2], hw = (0.62 + 0.62 * VW) * S.rH * cam.s; { const spread = Math.min(1, (hs[1][0] - hs[0][0]) / (2.6 * hw)), tr = -X.flow * 0.10 * cam.s; hs[0] = [hm[0] - hw * lerp(1, 1.25, spread) + tr, hm[1] + 4]; hs[1] = [hm[0] + hw * lerp(1.05, 1.45, spread) + tr, hm[1] - 3 * spread]; } for (const a of [42, -30]) { const P = [E(0.80, a), pt(T(1.06, 0.03, a / 42 * 0.06 * q))]; g.save(); X.clip(); stroke(P, 13 * q, INK, 0.95); stroke(P, 8 * q, ac[0], 0.95); g.restore(); } cloth([curve([[...E(0.80, lerp(-34, -48, VW)), 1], [...E(0.80, 48), 1], E(0.52, 66), E(0.24, 84), [hs[0][0] - 6, hs[0][1] - 16], [hs[0][0] + 8, hs[0][1] + 6], [hm[0], (hs[0][1] + hs[1][1]) / 2 + 12], [hs[1][0] - 8, hs[1][1] + 6], [hs[1][0] + 6, hs[1][1] - 16], E(0.20, lerp(-34, -84, VW)), E(0.5, lerp(-36, -66, VW))])], ac, { sh: 0.035 }); }
      if (wear.backpack) { const bc = fabric(mulC((wear.backpack.color || wear.backpack), 0.85)); for (const m of VW < 0.5 ? [1] : [1, -1]) { const w = S.shW * 0.72, P = VW < 0.5 ? [T(1.10, -0.04, w), T(1.02, 0.03, w), ...[[0.90, 50], [0.74, 58], [0.60, 78], [0.52, 104]].map(([u, a]) => X.ring(u, a * D, 0.010) || T(u, 0, w))] : [T(1.10, -0.04, m * w), T(1.02, 0.03, m * w), X.front(0.88, m * w * 0.98, 0.012), X.front(0.64, m * w * 0.96, 0.012), X.ring(0.52, m * 72 * D, 0.008) || T(0.5, 0, m * w), X.ring(0.44, m * 100 * D, 0.004) || T(0.4, 0, m * w)]; g.save(); X.clip(); stroke(P.map(pt), 22 * q, INK, 0.92); stroke(P.map(pt), 15.5 * q, bc[0], 0.92); g.restore(); } }
      if (wear.shawl) { const sc = fabric(wear.shawl.color || wear.shawl), Z = S.shW + S.rS, e = (u, a, pad) => X.ring(u, a * D, pad) || T(u, 0.05, 0), tr = -X.flow * 0.05; const L = [[1.08, 0.055, -0.45], [1.0, 0.02, -0.92], [0.80, 0.0, -1.0], [0.62, 0.02, -0.92]].map(([u, f, z]) => pt(T(u, f, z * Z))), R = [[0.62, 0.01, lerp(0.86, 0.92, VW)], [0.80, 0.01, lerp(0.98, 1.0, VW)], [1.0, 0.02, lerp(0.92, 1, VW)], [1.08, 0.04, 0.45]].map(([u, f, z]) => pt(add(T(u, f, z * Z), [u < 0.9 ? tr : 0, 0, 0]))); const SP = curve([...L, pt(X.front(0.56, -Z * 0.4, 0.03)), [...pt(X.front(0.44, 0, 0.03)), 1], pt(X.front(0.56, Z * 0.5, 0.03)), ...R, pt(T(1.03, 0.09 * q, 0))]); X.shawl = [SP, ...shoulderSlope(S, T, arms, r[0] + 0.014)]; cloth(X.shawl, sc, { sh: 0.035, rw: 5 }); for (const u of [0.3, 0.62]) stroke([pt(T(1.03, 0.05, Z * u)), pt(X.front(0.80, Z * u * 1.2, 0.03)), pt(X.front(0.56, Z * u * 0.8, 0.03))], 3, rgba(sc[2], 0.5), 0.1); const p = pj(X.front(0.86, 0, 0.035)); g.fillStyle = INK; g.fill(ell(p[0], p[1], 12 * q, 12 * q)); g.fillStyle = '#ffcf6b'; g.fill(ell(p[0], p[1], 8.6 * q, 8.6 * q)); }
      if (wear.strap) { const s = wear.strap, m = LX, P = [T(1.24, 0, -m * S.shW * 0.60), T(1.03, 0.02, -m * S.shW * 0.50), X.front(0.88, -m * S.shW * 0.30, 0.012), X.front(0.55, m * S.rib.w * 0.7, 0.012), X.front(0.25, m * (S.waist.w + S.waist.r * 0.75), 0.012), T(0.02, 0.0, m * (S.hipW + S.rH * 0.95))]; g.save(); X.clip(); stroke(P.map(pt), 17 * q, INK, 0.85); stroke(P.map(pt), 11.5 * q, s.color || '#e8623f', 0.85); g.restore(); }
    },
    scarf() { if (!wear.scarf) return; const o = typeof wear.scarf === 'string' ? {} : wear.scarf, sc = fabric(o.color || wear.scarf), L = o.length || 1, u1 = 1 - 0.36 * L, t0 = T(0.99, 0.055 * q, 0.055 * q), low = Math.max(u1, 0.12), e3 = add(X.front(low, 0.05 * q, 0.02) || T(low, 0.1 * q, 0.05 * q), [-X.flow * 0.3 * L, (u1 < low ? (u1 - low) * 0.42 * S.h * 0.8 : 0) - 0.02 * S.h, 0]);
      const A = pt(t0), M = pt(at3(t0, X.front((1 + low) / 2, 0.05 * q, 0.02) || at3(t0, e3, 0.5), 0.8)), E = pt(e3), k = q * S0, dx = E[0] - A[0], dy = E[1] - A[1], l = Math.hypot(dx, dy) || 1, n = [-dy / l, dx / l], d = [dx / l, dy / l], W = v => lerp(0.030, 0.052, v) * k, side = (p, w) => [p[0] + n[0] * w, p[1] + n[1] * w], on = v => v < 0.5 ? [lerp(A[0], M[0], v * 2), lerp(A[1], M[1], v * 2)] : [lerp(M[0], E[0], v * 2 - 1), lerp(M[1], E[1], v * 2 - 1)];
      for (let i = -2; i <= 2; i++) { const p = side(E, i * 0.021 * k), z = [p[0] + d[0] * 0.034 * k + i * 1.2, p[1] + d[1] * 0.034 * k]; stroke([p, z], 9.5 * q, INK, 0.7); stroke([p, z], 5.2 * q, sc[0], 0.7); }
      const tail = curve([side(A, W(0)), side(M, W(0.5)), [...side(E, W(1)), 1], [...side(E, -W(1)), 1], side(M, -W(0.5)), side(A, -W(0))]); cloth([tail], sc, { sh: 0.016 }); const pale = o.stripe || mixC(sc[0], '#fff2dc', 0.62); g.save(); g.clip(tail); for (const v of [0.70, 0.84]) stroke([side(on(v), W(v) * 1.2), side(on(v), -W(v) * 1.2)], 0.022 * k, pale, 1); for (const w of [-0.4, 0.15]) stroke([side(on(0.12), W(0.1) * w), side(on(0.6), W(0.6) * w)], 2.6 * q, rgba(sc[2], 0.55), 0.1); g.restore();
      const ring = u => [[-0.02, 0.105], [0.06, 0.075], [0.088, 0], [0.06, -0.075], [-0.02, -0.10]].map(([f, z]) => T(u, f * q, z * q * (1 + 0.4 * S.w))); cloth([sw(ring(1.02).map(p => R4(p, 0.034 * q)), 16), sw(ring(1.10).map(p => R4(p, 0.034 * q)), 16)], sc, { sh: 0.020 }); stroke(ring(1.065).map(pt), 3.6 * q, rgba(sc[2], 0.7), 0.15); for (const [i, j] of [[0, 1], [1, 2], [2, 3]]) { const a = pt(at3(ring(1.11)[i], ring(1.11)[j], 0.5)), b = pt(at3(ring(1.0)[i], ring(1.0)[j], 0.75)); stroke([a, b], 2.6 * q, rgba(sc[2], 0.45), 0.1); }
      cloth([sw([R4(at3(t0, T(1.05, 0.08 * q, 0.05 * q), 0.55), 0.036 * q), R4(at3(t0, T(1.02, 0.09 * q, 0.03 * q), 0.9), 0.030 * q)], 8)], sc, { sh: 0.014 }); },
    collar() {
      if (!top) return; const cl = top.collar || 'round', cc = trim || c;
      if (cl === 'flat') { const p = pt(T(1.03, 0.075 * q, 0)), z0 = 0.9 * q * clamp(S.shW / (0.2 * S.h), 0.7, 1), co = (m, z = m > 0 ? z0 * 0.8 : z0) => curve([[p[0] + m * 3, p[1] - 2], [p[0] + m * 40 * z, p[1] - 24 * z], [p[0] + m * 66 * z, p[1] - 6 * z], [p[0] + m * 56 * z, p[1] + 26 * z], [p[0] + m * 28 * z, p[1] + 38 * z, 1]]); cloth([co(-1), co(1)], cc, { sh: 0.025 }); }
      if (cl === 'turtle') band(T(1.10, 0.012, 0), up, 0.030 * q, 0.066 * q * (1 + 0.45 * S.w), cc, { sh: 0.02 });
      if (cl === 'round') { const P = [-34, -10, 15, 40, 65, 90, 115, 140].map(a => a - 54.5 * VW).map(a => T(1.045 - 0.045 * Math.cos(a * D), 0.074 * q * (1 + 0.5 * S.w) * Math.cos(a * D), 0.076 * q * (1 + 0.5 * S.w) * Math.sin(a * D))); stroke(P.map(pt), 13 * q, INK, 0.7); stroke(P.map(pt), 7.6 * q, trim ? cc[0] : mixC(c[0], c[1], 0.25), 0.7); }
      if (cl === 'hood') { const P = [-30, 0, 30, 60, 90, 120, 145].map(a => a - 54.5 * VW).map(a => T(1.04 - 0.05 * Math.cos(a * D), 0.080 * q * Math.cos(a * D), 0.090 * q * Math.sin(a * D))); stroke(P.map(pt), 34 * q, INK, 0.75); stroke(P.map(pt), 27 * q, c[0], 0.75); }
      if (wear.tie) { const t = fabric(wear.tie), a = T(1.0, 0.085 * q * (1 + 0.4 * S.w), 0), e = top.lapel || top.under || wear.vest ? 0.52 : 0.30; g.save(); X.clip(); cloth([curve([[...pt(add(a, [0, 0.012, 0.020 * q])), 1], [...pt(add(a, [0, 0.012, -0.020 * q])), 1], pt(X.front(0.90, -0.012 * q, 0.014)), pt(X.front(e + 0.10, -0.034 * q, 0.014)), [...pt(X.front(e, 0, 0.014)), 1], pt(X.front(e + 0.10, 0.034 * q, 0.014)), pt(X.front(0.90, 0.012 * q, 0.014))])], t, { sh: 0.012 }); g.restore(); }
      if (wear.bowtie) { const t = fabric(wear.bowtie), p = pj(T(1.02, 0.085 * q * (1 + 0.45 * S.w), 0)), z = q * (1 + 0.3 * S.w); g.save(); g.translate(p[0], p[1]); g.scale(z, z); cloth([curve([[-4, 0], [-34, -20, 1], [-34, 20, 1]]), curve([[4, 0], [34, -20, 1], [34, 20, 1]])], t, { sh: 0.012 }); cloth([ell(0, 0, 9, 10)], t, { sh: 0.008 }); g.restore(); }
      if (wear.necklace) { const nc = wear.necklace, A = [-70, -45, -20, 0, 20, 45, 70]; for (const a of A) { const p = pj(X.front(0.90 + 0.10 * Math.pow(Math.abs(a) / 70, 1.6), Math.sin(a * D) * 0.095 * q * (1 + 0.5 * S.w), 0.012)); if (p[2] < -0.02) continue; g.fillStyle = INK; g.fill(ell(p[0], p[1], 9.6 * q, 9.6 * q)); g.fillStyle = nc; g.fill(ell(p[0], p[1], 6.8 * q, 6.8 * q)); g.fillStyle = 'rgba(255,255,255,.7)'; g.fill(ell(p[0] + 2 * LX, p[1] - 2, 2, 2)); } }
    },
    sleeveFore(i, a) { cloth([rod(a.el, at3(a.el, a.wr, slv - 1), r[2], r[3])], c, { sh: 0.03 }); },
    sleeveOver(i, a) { if (!(slv > 0)) return; const o = opens(armDir(i)), P = sl(i, !o && top.cuff && slv > 1 ? 0.040 / S.fo : 0), cuff = () => { if (top.cuff && slv > 1) band(at3(a.el, a.wr, slv - 1 - 0.02), sub(a.wr, a.el), 0.018 * q, r[3] + 0.005, trim || fabric(top.cuff === true ? mixC(c[0], '#ffffff', 0.3) : top.cuff)); }; if (!o) cuff(); if (i && VW < 0.5) cloth(P, fabric(mulC(c[0], lerp(0.92, 1, VW))), { sh: 0.04, rw: 4.6 }); else { JOINT_MID = T(0.55, 0, 0); const cut = !o && top.cuff && slv > 1 ? 0.040 / S.fo : 0; if (X.hole || wear.vest) armhole(X, S, T, i, a, r, () => cloth(P, c, { sh: 0.04, rw: 4.6 })); else joinedSleeve(a, i, P, r, slv - cut, c, [...(X.trunk ? X.trunk() : X.torso(true)), ...shoulderSlope(S, T, arms, r[0]), ...(X.roots || [])]); } stripes(P, i); dots(P); if (wear.shawl) { const sc = fabric(wear.shawl.color || wear.shawl); const sr = [r[0] + 0.014, r[1] + 0.024, r[2] + 0.02, r[3]], SL = sleeveP(a, sr, 0.72); if (X.shawl && !(i && VW < 0.5)) joinedSleeve(a, i, SL, sr, 0.72, sc, X.shawl); else cloth(SL, i && VW < 0.5 ? fabric(mulC(sc[0], 0.92)) : sc, { sh: 0.035, rw: 5 }); const e1 = at3(a.sh, a.el, 0.16), e2 = at3(a.sh, a.el, 0.62); ln([add(e1, [r[0] * 0.5, 0, 0]), add(e2, [r[1] * 0.55, 0, 0])], 3, dirF, 0.05); }
      if (o) cuff(); },
    bag() { if (wear.strap && wear.strap.bag !== false) { const s = wear.strap, b = pj(add(T(-0.12, -0.03, LX * (S.hipW + S.rH + 0.04)), [X.flow * -0.10, 0, 0])), bc = fabric(s.bag || '#c98a4b'), z = q; g.save(); g.translate(b[0], b[1]); g.rotate(-0.06 + X.flow * 0.25); g.scale(z, z); cloth([curve([[-46, -44, 0], [44, -44, 0], [50, 36], [38, 48], [-38, 48], [-50, 36]])], bc, { sh: 0.03 }); cloth([curve([[-48, -46], [46, -46], [48, -6], [0, 16], [-50, -6]])], fabric(mixC(bc[0], '#ffd890', 0.25)), { sh: 0.02 }); g.fillStyle = '#ffcf6b'; g.fill(ell(-1, 8, 8, 8)); g.fillStyle = bc[2]; g.fill(ell(-1, 8, 3, 3)); g.restore(); } } };
  return G0;
}
// ===== 8-beast.js =====
// Animals in the same look: a body of swept balls in space, real paws and hooves, markings that wrap round the body, a head you can turn.
// The motion stays in src/quad.js; this file only draws. Everything here is measured in the animal's own px (y down on the way in, up inside).
const BK = 2.7;                                                             // drawing px per animal px, so a line on a dog is as thick as a line on a person
const up3 = (q, z = 0) => [q[0], -q[1], z];                                 // a point of the motion code, put in space
const bAt = (ax, n = 40) => { const S = sample(ax, n); return (u, phi, k = 1) => { const f = clamp(u) * n, i = Math.min(n - 1, Math.floor(f)), w = f - i, p = S[i].map((v, q) => lerp(v, S[i + 1][q], w)), d = nrm(sub(S[i + 1].slice(0, 3), S[i].slice(0, 3))), side = [0, 0, 1], up = nrm(cross(side, d)), a = phi * D, nn = up.map((v, q) => v * Math.cos(a) + side[q] * Math.sin(a)); return { p: nn.map((v, q) => p[q] + v * p[3] * k), n: nn }; }; };
const seen = n => dot(n, VIEWD);
function bStripe(at, u0, a0, u1, a1, w, col, wob = 0.012, tp = 0.05) { const P = []; for (let i = 0; i <= 12; i++) { const q = at(lerp(u0, u1, i / 12) + wob * Math.sin(i * 0.9 + u0 * 40), lerp(a0, a1, i / 12)); if (seen(q.n) > -0.05) P.push(pt(q.p)); } if (P.length > 3) stroke(P, w * cam.s, col, tp); }
const tuftsOf = (pts, h, n) => { const S = sample(pts, n * 2), P = []; S.forEach((q, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = i & 1 ? h : 0; const e = Math.abs(k) * 1.5; P.push([q[0] + (b[1] - a[1]) / d * k * 0.8 + (b[0] - a[0]) / d * e, q[1] - (b[0] - a[0]) / d * k * 0.8 + (b[1] - a[1]) / d * e, i & 1]); }); return P; };
const coatOf = (c, o = {}) => ({ fill: c, shade: o.shade || mixC(mulC(c, 0.70), '#7a2a5a', 0.30), shade2: o.shade2 || mixC(mulC(c, 0.86), '#a04a70', 0.22), rim: o.rim || mixC(c, '#ffe6b4', 0.66) });
const inkOf = c => rgba(mixC(mulC(c, 0.42), '#5a1c3c', 0.45), 0.85);

// ---------- a paw: four toes, each its own form; it stands at p (on the ground under the wrist) and may tilt
const TOE = [-1.05, -0.36, 0.36, 1.05], TOEL = [1.34, 1.62, 1.62, 1.34];
function bPaw(p, tilt, r, up, o) {
  const c = Math.cos(tilt), s = Math.sin(tilt), at = (a, h, v) => [p[0] + a * c - h * s, p[1] + a * s + h * c, p[2] + v];
  const T = TOE.map((v, i) => { const l = TOEL[i] * (o.toe || 1); return sw([R4(at(r * 0.35, r * 0.72, v * r * 0.8), r * 0.50), R4(at(r * (l - 0.35), r * 0.70, v * r * 0.92), r * 0.47), R4(at(r * l, r * 0.42, v * r * 0.94), r * 0.41)], 8); });
  const heel = sw([R4(up, r * (o.ankle || 0.86)), R4(at(-0.05 * r, r * 0.95, 0), r * 0.93 * (o.slim || 1)), R4(at(r * 0.3, r * 0.85, 0), r * 0.95 * (o.slim || 1)), R4(at(r * 0.75, r * 0.72, 0), r * 0.90)], 10);
  return { body: [heel, ...T], ink(col, line) {
    const ord = [0, 1, 2, 3]; for (const i of ord) { g.strokeStyle = line; g.lineWidth = LW() * 0.85; g.stroke(T[i]); g.fillStyle = col; g.fill(T[i]); }
    g.fillStyle = col; g.fill(sw([R4(up, r * (o.ankle || 0.86) * 0.92), R4(at(0, r * 0.98, 0), r * 0.88), R4(at(r * 0.45, r * 0.94, 0), r * 0.82)], 6));
    if (o.claw) for (const i of ord) { const v = TOE[i], l = TOEL[i] * (o.toe || 1), k = o.claw === 1 ? 1 : o.claw, a = pj(at(r * (l + 0.28), r * 0.40, v * r * 0.94)), b = pj(at(r * (l + 0.24 + 0.30 * k), r * 0.08, v * r * 0.96)), w = r * 0.23 * cam.s; g.fillStyle = INK; g.fill(curve([[a[0] - w * 0.5, a[1] - w], [a[0] + w * 0.7, a[1] - w * 0.2], [b[0], b[1], 1], [a[0] - w * 0.6, a[1] + w * 0.7]])); g.fillStyle = o.clawC || '#fff4dc'; g.fill(curve([[a[0] - w * 0.2, a[1] - w * 0.55], [a[0] + w * 0.42, a[1] - w * 0.1], [b[0] - w * 0.15, b[1] - w * 0.12, 1], [a[0] - w * 0.3, a[1] + w * 0.36]])); }
  } };
}
// ---------- a hoof: a cut cone that slopes forward, with the coronet above; cloven ones are two halves
function bHoof(p, tilt, r, up, o) {
  const c = Math.cos(tilt), s = Math.sin(tilt), at = (a, h, v) => [p[0] + a * c - h * s, p[1] + a * s + h * c, p[2] + v], d = [c, s, 0], n = [-s, c, 0], H = r * (o.high || 1.7), W = o.wide || 1;
  const half = (v, k) => { const b = [], q = (f, h, rr) => { for (let i = 0; i < 22; i++) { const a = i * 2 * Math.PI / 22; b.push(pt(at(f + Math.cos(a) * rr * 1.12, h, v + Math.sin(a) * rr * W * k))); } }; q(r * 0.24, 0, r * 0.94); q(r * 0.02, H, r * 0.74); return hullOf(b); };
  const P = o.cloven ? [half(-r * 0.52 * W, 0.55), half(r * 0.52 * W, 0.55)] : [half(0, 1)];
  return { body: P, cuff: sw([R4(up, r * 0.62), R4(at(-r * 0.05, H * 1.12, 0), r * 0.80)], 6), top: at(0, H, 0), draw(col, far) { const f = coatOf(far ? mulC(col, 0.86) : col); for (const h of P) form([h], { fill: f.fill, shade: f.shade, sh: r * 0.5 * cam.s, rim: f.rim, rw: 2.6, lw: LW() * 0.9 }); } };
}

// ---------- the head. Its own frame: f forward, u up, s to the far side; 1 unit is the radius of the skull, drawn at 100 px
function headFrame(yaw, pitch, tiltV = 7) {
  const a = yaw * D, b = pitch * D, F = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)], S = [Math.cos(a), 0, -Math.sin(a)], U = [-Math.sin(a) * Math.sin(b), Math.cos(b), -Math.cos(a) * Math.sin(b)], ct = Math.cos(tiltV * D), st = Math.sin(tiltV * D);
  const q = p => { const v = [0, 1, 2].map(i => F[i] * p[0] + U[i] * p[1] + S[i] * p[2]); return [v[0] * 100, -(v[1] * ct - v[2] * st) * 100, v[2] * ct + v[1] * st]; };
  const surf = (lon, lat, r = 1) => [r * Math.cos(lat * D) * Math.cos(lon * D), r * Math.sin(lat * D), r * Math.cos(lat * D) * Math.sin(lon * D)];
  const tb = (P, n = 14) => limb(P.map(p => { const v = q(p); return [v[0], v[1], p[3] * 100]; }), n);
  const on = (lon, lat, r = 1) => { const v = q(surf(lon, lat, r)); if (v[2] < 0) { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l * 104 * r, v[1] / l * 104 * r]; } return [v[0], v[1]]; };   // a point on the skull; behind the edge it stays on the edge
  return { q, xy: p => { const v = q(p); return [v[0], v[1]]; }, surf, tb, on, dep: (lon, lat) => q(surf(lon, lat))[2] };
}
const EARS = {   // outlines in the ear's own frame: a along the ear 0..1, w across -1..1; a third value of 1 is a sharp corner
  round: { out: [[-0.1, -0.95], [0.35, -1.0], [0.82, -0.72], [1.0, -0.05], [0.84, 0.70], [0.35, 1.0], [-0.1, 0.95]], inn: [[0.10, -0.55], [0.45, -0.62], [0.74, -0.30], [0.76, 0.22], [0.45, 0.60], [0.10, 0.55]] },
  prick: { out: [[-0.1, -1.0], [0.42, -0.80], [0.80, -0.38], [1.0, 0.02, 1], [0.78, 0.44], [0.40, 0.86], [-0.1, 1.0]], inn: [[0.06, -0.58], [0.45, -0.46], [0.84, -0.02, 1], [0.45, 0.52], [0.06, 0.62]] },
  leaf: { out: [[-0.05, -0.36], [0.22, -0.78], [0.58, -0.92], [0.88, -0.46], [1.0, 0.02, 1], [0.86, 0.52], [0.52, 0.92], [0.18, 0.72], [-0.05, 0.36]], inn: [[0.10, -0.12], [0.34, -0.50], [0.66, -0.46], [0.90, 0.04, 1], [0.64, 0.50], [0.34, 0.50], [0.10, 0.14]] },
  flop: { out: [[-0.10, -0.62], [0.06, -0.98], [0.42, -1.05], [0.80, -0.82], [1.0, -0.12], [0.90, 0.52], [0.50, 0.84], [0.10, 0.74], [-0.12, 0.30]], inn: null },
};
function earShape(H, e, side, swing) {   // side -1 near, 1 far
  const O = H.surf(side * (e.lon === undefined ? 50 : e.lon), e.lat === undefined ? 48 : e.lat, e.out === undefined ? 0.92 : e.out), dir = e.dir || [-0.1, 0.9, 0.42], c = Math.cos(-swing * D), s = Math.sin(-swing * D);
  const A = nrm([dir[0] * c + dir[1] * s, dir[1] * c - dir[0] * s, dir[2] * side]);   // swing > 0 lays the ear back
  let W = nrm(cross(A, nrm(e.face ? [e.face[0], e.face[1], e.face[2] * side] : [0.9, 0.1, 0.4 * side])));
  // seen nearly edge-on an ear swivels on its base to keep a believable width; it never thins to a needle
  { const q0 = H.q([0, 0, 0]), on2 = v => { const q = H.q(v); return [q[0] - q0[0], q[1] - q0[1]]; }, N = cross(A, W), a2 = on2(A), l = Math.hypot(a2[0], a2[1]) || 1, wide = v => { const q = on2(v); return (a2[1] * q[0] - a2[0] * q[1]) / l / 100; }, v0 = wide(W), v1 = wide(N), m = 0.5, want = m + 0.07 * Math.log(1 + Math.exp((v0 - m) / 0.07)), r = Math.hypot(v0, v1);
    if (r > 0.01 && want - v0 > 0.004) { const f = Math.atan2(v1, v0), g0 = Math.acos(clamp(want / r)), ph = [f - g0, f + g0].map(x => Math.atan2(Math.sin(x), Math.cos(x))).sort((x, y) => Math.abs(x) - Math.abs(y))[0]; W = [0, 1, 2].map(i => W[i] * Math.cos(ph) + N[i] * Math.sin(ph)); } }
  const E = EARS[e.type || 'prick'], L = e.len || 0.7, w = e.w || 0.32, pts = P => curve(P.map(([a, b, k]) => { const v = H.xy([0, 1, 2].map(i => O[i] + A[i] * a * L + W[i] * b * w * side)); return [v[0], v[1], k || 0]; }));
  return { out: pts(E.out), inn: E.inn && pts(E.inn), O, A, W, L, w, at: (a, b) => H.xy([0, 1, 2].map(i => O[i] + A[i] * a * L + W[i] * b * w * side)) };
}
// a ring of pointed locks standing round the head, seen in depth (cheek ruffs, manes)
function lockRing(o, sway, xyOf) {   // xyOf(angle, radius, 0 valley | 1 tip) -> [x, y]; the tips sweep downwards on both sides
  const P = [], n = o.n || 13; for (let i = 0; i < n; i++) { const a = (90 - i / n * 360) * D, st = Math.PI / n, dn = Math.cos(a) < 0 ? 1 : -1, L = (o.spike || 0.26) * (0.80 + 0.42 * Math.abs(Math.sin(i * 1.9 + (o.seed || 0)))), swp = dn * 0.34 * st * 2 * Math.abs(Math.cos(a)) + sway * 0.03; P.push([...xyOf(a + st, o.r * 0.95, 0), 0], [...xyOf(a + st * 0.45, o.r * (1.05 + L * 0.35), 0), 0], [...xyOf(a + swp * 0.8, o.r * (1.02 + L), 1), 1], [...xyOf(a - st * 0.5, o.r * (1.04 + L * 0.28), 0), 0]); } return curve(P); }
function ruffShape(H, o, sway = 0, floor = 1e9) { return lockRing(o, sway, (a, r, tip) => { const dn = Math.max(0, -Math.sin(a)), v = H.xy([(o.f || 0) - 0.12 * tip, (o.u || 0) + Math.sin(a) * r * (1 + (o.long || 0) * dn), Math.cos(a) * r * (o.wide || 1)]); return [v[0], Math.min(v[1], floor)]; }); }

function cheekFur(H, o, C, lw, sway, side) {   // from under the ear down to the jaw, in soft pointed locks
  const n = o.n || 4, out = [], f0 = o.f || 0.05, col = C[o.color] || o.color || C.coat, inn = []; for (let i = 0; i <= n * 2; i++) { const u = i / (n * 2), a = lerp(o.from === undefined ? 24 : o.from, o.to === undefined ? -68 : o.to, u) * D, sp = i % 2, r = (o.r || 1.02) * (sp ? 1 + (o.spike || 0.16) * (1 - 0.4 * Math.abs(u - 0.5)) : 0.98), v = H.xy([f0 - (sp ? 0.24 : 0) + sway * 0.02, Math.sin(a) * r - (sp ? 0.07 : 0) + (o.u || 0), side * Math.cos(a) * r * (o.wide || 1)]); out.push([v[0], v[1], sp]); if (!sp) inn.unshift(H.xy([f0 + 0.5, Math.sin(a) * r * 0.62 + (o.u || 0), side * Math.cos(a) * r * 0.62])); }
  const k = coatOf(col, { shade: o.shade }); if (side > 0) return form([curve([...out, ...inn])], { ...k, sh: 10, rw: 3.4, lw });
  g.fillStyle = k.fill; g.fill(curve([...out, ...inn])); const e = curve(out, false); g.strokeStyle = o.ink || INK; g.lineWidth = lw * 1.5; g.stroke(e); g.save(); g.clip(curve([...out, ...inn])); g.translate(6 * LX, -3); g.strokeStyle = k.shade; g.globalAlpha = 0.55; g.lineWidth = 9; g.stroke(e); g.restore();
}
function hornsOf(H, o, C, lw, side, sway) {   // antlers and horns, grown in space from the top of the skull
  if (o.type) return beHorn(H, o, C, lw, side);
  const col = coatOf(C.horn || '#e0c9a0', { shade: '#a07a5c' }), z = o.size || 1, B = H.surf(side * (o.lon || 58), o.lat || 58, 0.9), P = (f, u, s, r) => [B[0] + f * z, B[1] + u * z, B[2] + side * s * z, r * z];
  const beam = [P(0, 0, 0, 0.115), P(-0.30, 0.42, 0.26, 0.095), P(-0.34, 0.92, 0.56, 0.082), P(-0.05, 1.42, 0.62, 0.068), P(0.26, 1.80, 0.50, 0.03)], T = [[P(-0.20, 0.30, 0.18, 0.075), P(0.22, 0.44, 0.24, 0.06), P(0.52, 0.76, 0.26, 0.026)], [P(-0.36, 0.86, 0.52, 0.07), P(-0.62, 1.18, 0.60, 0.055), P(-0.66, 1.52, 0.62, 0.026)], [P(-0.12, 1.32, 0.61, 0.06), P(-0.34, 1.62, 0.74, 0.048), P(-0.36, 1.92, 0.78, 0.024)]];
  form([H.tb(beam, 26), ...T.slice(0, o.points || 3).map(t => H.tb(t, 14))], { ...col, sh: 6, rw: 3, lw });
}
function beastHead(V, st) {   // V: the head part of the animal file; st: this moment (yaw, pitch, blink, jaw, ...)
  const H = headFrame(st.yaw, st.pitch), { q, xy, on, tb } = H, lw = st.lw, C = V.coat ? { ...V.pal, coat: V.coat } : V.pal, coat = coatOf(C.coat, V.coat ? undefined : V.tint), cr = C.cream && coatOf(C.cream, { shade: '#c79ab0', rim: '#fff8ea' }), line = inkOf(C.coat), near = -1;
  const mz = Object.assign({ len: 1.2, w0: 0.46, w1: 0.34, u0: -0.28, u1: -0.30, wide: 0.10 }, V.muzzle || {}), ears = V.ears && V.ears.near ? V.ears : { near: V.ears || {}, far: V.ears || {} };
  const drawEar = (side) => { const e = side < 0 ? ears.near : ears.far; if (e.type === 'none') return; const E = earShape(H, e, side, side < 0 ? st.ear : st.earFar), k = coatOf(e.color || C.ear || C.coat); if (e.back && side < 0 !== true) {} form([E.out], { ...k, sh: 11, rw: 3.6, lw }); if (e.tip) { g.save(); g.clip(E.out); const t = E.at(1, 0), b = E.at(1 - e.tip, 0); g.fillStyle = e.tipC || C.mark || INK; g.fill(ell((t[0] * 1.02 + b[0] * 0) , t[1], Math.max(18, e.w * 118), Math.hypot(t[0] - b[0], t[1] - b[1]), Math.atan2(t[1] - b[1], t[0] - b[0]) + Math.PI / 2)); g.restore(); }
    if (E.inn && !e.shut) { g.save(); g.clip(E.out); g.fillStyle = e.inner || C.inner || '#f0b9a6'; g.fill(E.inn); g.strokeStyle = 'rgba(110,40,70,.35)'; g.lineWidth = lw * 0.7; g.stroke(E.inn); if (e.fur) for (const [a0, b0, a1, b1] of [[0.02, -0.5, 0.5, -0.18], [0.02, -0.2, 0.42, 0.02], [0.02, 0.12, 0.36, 0.2]]) stroke([E.at(a0, b0), E.at((a0 + a1) / 2, (b0 + b1) / 2 - 0.08), E.at(a1, b1)], 5.5, e.fur, 0.1); g.restore(); }
    if (e.type === 'flop') stroke([E.at(0.2, 0.1), E.at(0.5, 0.18), E.at(0.78, 0.05)], 4, 'rgba(40,14,34,.5)', 0.05); if (e.fold) { const a = E.at(e.fold, -0.9), b = E.at(e.fold, 0.95), t = xy([0, 1, 2].map(i => E.O[i] + E.A[i] * (e.fold - 0.10) * E.L + (i === 0 ? 0.42 : i === 1 ? -0.22 : 0.08) * E.L * 1.2)); form([curve([[a[0], a[1]], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 7], [b[0], b[1]], [t[0], t[1], 1]])], { ...coatOf(mulC(e.color || C.coat, 0.92)), sh: 6, rw: 3, lw }); } };
  if (V.back) V.back(H, st); beHeadBack(V, H, st, C, lw);
  drawEar(1); if (V.horns) hornsOf(H, V.horns, C, lw, 1);
  if (V.ruff) for (const r of [].concat(V.ruff)) if (!r.front) form([ruffShape(H, r, st.sway || 0, st.floor)], { ...coatOf(r.color || C.coat), sh: 18, rw: 4, lw });
  if (V.cheek) cheekFur(H, V.cheek, C, lw, st.sway || 0, 1);
  if (V.tuft) { const t = V.tuft, n = t.n || 3, W = t.w || 0.62, P = [H.xy([0, 0.70, -W * 0.62])]; for (let i = 0; i < n; i++) { const a = W * ((i + 0.5) / n - 0.5), l = (t.len || 0.25) * (1 - 0.35 * Math.abs(2 * i / Math.max(1, n - 1) - 1)); P.push([...H.xy([(t.f || 0.12) - 0.18, 0.93 + l, a * 1.25 - 0.05]), 1]); if (i < n - 1) P.push(H.xy([(t.f || 0.12) + 0.04, 0.97, W * ((i + 1) / n - 0.5)])); } P.push(H.xy([0, 0.70, W * 0.62])); form([curve(P)], { ...coatOf(t.color || C.coat), sh: 7, rw: 3, lw }); }
  // skull and cheeks, with the long face of a grazer as part of the same form
  const skullB = (V.skull || [[0, 0, 0, 1]]), S = skullB.map(b => tb([b, [b[0] + 0.001, b[1], b[2], b[3]]], 2)), mB = (off, k = 1) => [[0.42, mz.u0 * 0.7, off * 1.4, mz.w0 * 1.02 * k], [lerp(0.42, mz.len - mz.w1, 0.55), lerp(mz.u0, mz.u1, 0.55), off * 1.1, lerp(mz.w0, mz.w1, 0.6) * k], [mz.len - mz.w1, mz.u1, off, mz.w1 * k]], muz = [tb(mB(-mz.wide)), tb(mB(mz.wide))];
  const long = !!mz.long, headF = long ? [...S, ...muz] : S;
  const jawA = V.mouth ? 0 : (st.jaw || 0) * (mz.gape || 30), hg = [0.20, mz.u0 - 0.10], jr = (f, u) => { const a = -jawA * D, x = f - hg[0], y = u - hg[1]; return [hg[0] + x * Math.cos(a) - y * Math.sin(a), hg[1] + x * Math.sin(a) + y * Math.cos(a)]; };
  const jl = mz.len - mz.w1 * (mz.short || 0.75), ju = mz.u1 - mz.w1 * 0.55, J = [[...jr(0.30, mz.u0 - 0.24), 0, mz.w0 * 0.62], [...jr(lerp(0.3, jl, 0.6), lerp(mz.u0 - 0.22, ju, 0.6)), 0, mz.w1 * 0.70], [...jr(jl, ju), 0, mz.w1 * 0.58]];
  const chinC = V.chin ? coatOf(typeof V.chin === 'string' ? V.chin : C.cream) : mz.color || C.cream && !long ? cr : coat, mouthOpen = () => {
    if (jawA > 3) { const a = xy([0.40, mz.u0 - 0.12, near * mz.w0 * 0.75]), b = xy([mz.len - 0.16, mz.u1 - mz.w1 * 0.3, near * mz.w1 * 0.4]), c = xy([mz.len - 0.10, mz.u1 - mz.w1 * 0.3, mz.w1 * 0.5]), jn = xy(J[2].slice(0, 3)), jm = xy(J[1].slice(0, 3)); g.fillStyle = '#5a1836'; const MO = curve([a, b, c, [jn[0] + 16, jn[1]], [jn[0], jn[1] + 6], [jm[0], jm[1] + 4]]); g.strokeStyle = INK; g.lineWidth = lw * 1.4; g.stroke(MO); g.fill(MO); }
    form([tb(J)], { ...chinC, sh: 9, rw: 3, lw });
    if (jawA > 3) { const T = (f, u, s = 0) => { const v = jr(f, u); return xy([v[0], v[1], s]); }, w = mz.w1, t0 = T(0.45, mz.u0 - 0.10), t1 = T(jl * 0.75, ju + w * 0.42), t2 = T(jl + 0.05, ju + w * 0.50); g.fillStyle = '#5a1836'; const inn = curve([T(0.42, mz.u0 - 0.10, -w * 0.8), T(jl * 0.8, ju + w * 0.42, -w * 0.62), T(jl + 0.12, ju + w * 0.40, -w * 0.1), T(jl + 0.02, ju + w * 0.42, w * 0.6), T(0.42, mz.u0 + 0.05, w * 0.4)]); g.fill(inn); form([limb([[...t0, w * 40], [...t1, w * 42], [...t2, w * 34]], 12)], { ...coatOf('#f08a88', { shade: '#c4566c' }), sh: 6, rw: 2.6, lw: lw * 0.7 });
      if (V.teeth) for (const s of [-0.62, 0.55]) { const b = T(jl + 0.05, ju + w * 0.44, s * w); g.fillStyle = '#fffaf0'; g.strokeStyle = INK; g.lineWidth = lw * 0.6; const t = curve([[b[0] - 6, b[1] + 3], [b[0] + 6, b[1] + 3], [b[0] + 1, b[1] - 19 * V.teeth, 1]]); g.stroke(t); g.fill(t); } } };
  if (!long) { }
  if (long) mouthOpen();
  form(headF, { ...coat, sh: 21, rw: 4.4, lw });
  const HP = new Path2D(); headF.forEach(p => HP.addPath(p)); g.save(); g.clip(HP);
  for (const m of V.patches || []) { g.fillStyle = C[m.color] || m.color; const P = m.pts.map(([lo, la, r, k]) => [...on(lo, la, r || 1), k || 0]); g.fill(curve(P)); }
  if (V.paint) V.paint(H, st, C);
  if (long && V.end) { const w = mz.w1 * 1.25, e = [mz.len - mz.w1 * 0.75 - (V.end.back || 0), mz.u1 - mz.w1 * (V.end.drop === undefined ? 0.55 : V.end.drop)]; g.fillStyle = C[V.end.color] || V.end.color; g.fill(tb([[e[0] - 0.30, e[1] - 0.04, -0.06, w * 0.70], [e[0] + 0.10 + (V.end.back || 0), e[1], 0, w * (V.end.size || 1)]], 10)); } if (long && C.muzzle && mz.cut) { g.fillStyle = C.muzzle; const cut = mz.cut || 0.62; g.fill(curve([[cut, 0.9, -1], [cut, 0.9, 1], [mz.len + 0.5, 0.9, 1], [mz.len + 0.5, -1.4, 1], [mz.len + 0.5, -1.4, -1], [cut - 0.04, -1.4, -1]].map(xy))); }
  for (const m of V.lines || []) for (const s of m.one ? [1] : [-1, 1]) if (H.dep(m.pts[0][0] * s, m.pts[0][1]) > 0.02) stroke(m.pts.map(([lo, la, r]) => on(lo * s, la, r || 1.02)), (m.w || 0.09) * 100, C[m.color] || m.color || C.mark || INK, 0.05);
  if (st.blush || V.blush) { }
  g.restore();
  if (long) { g.save(); g.clip(HP); form(headF, { fill: 'rgba(0,0,0,0)', lw: 0, sh: 0, rim: coat.rim, rw: 4.4 }); g.restore(); }
  // cheeks that end in points of fur, in front of the skull's edge
  if (V.ruff) for (const r of [].concat(V.ruff)) if (r.front) form([ruffShape(H, r, st.sway || 0, st.floor)], { ...coatOf(r.color || C.coat), sh: 12, rw: 3.6, lw });
  if (V.cheek) cheekFur(H, V.cheek, C, lw, st.sway || 0, -1);
  // eyes: the far one first; the muzzle and the brow may cover its edge
  const E = Object.assign({ lon: 31, lat: 8, w: 21, h: 24, r: 0.98 }, V.eyes || {}), shut = clamp(Math.max(st.blink || 0, V.lid || 0, (st.squint || 0) * 0.62));
  const oneEye = s => { const L = E.lon * s, d = H.dep(L, E.lat); if (d < (E.min || 0.10)) return; const p = q(H.surf(L, E.lat, E.r)), k = clamp(d * 1.12, 0, 1), sd = s; if (E.patch) { g.fillStyle = C[E.patch] || E.patch; g.fill(ell(p[0], p[1] + 2, E.w * 1.5 * k ** 0.8, E.h * 1.32, 0)); }
    if (E.mark) stroke([on(L - s * 16, E.lat - 14, E.r + 0.02), on(L - s * 8, E.lat - 20, E.r + 0.02), on(L + s * 12, E.lat - 18, E.r + 0.02)], 6, C[E.mark] || E.mark, 0.1);
    eye([p[0], p[1]], E.w * k ** 0.8, E.h, { side: sd, dir: 1, plain: 1, blink: shut, happy: st.happy || 0, wide: st.wide || 0, look: st.look || [0.15, 0], iris: E.iris || 1.15, pupil: E.pupil || 0.55, slit: E.slit, c1: E.c[0], c2: E.c[1], c3: E.c[2] });
    if (E.liner && shut < 0.8) stroke([on(L - s * 19, E.lat + 9, 1.02), on(L - s * 3, E.lat + 19, 1.03), on(L + s * 16, E.lat + 15, 1.02)], 7, C[E.liner] || E.liner, 0.1);
    const B = E.brow; if (B) { const a = (st.brow || 0) + (B.tilt || 0), y = E.lat + (B.up || 24); if (B.fur) { const b = on(L, y, 1.05), kk = 0.55 + 0.45 * k; form([curve([[-18, 6], [-14, -10], [-2, -14], [14, -10], [20, 8, 1], [6, 2], [-4, 9, 1], [-10, 3]].map(([x, v, c]) => [b[0] + x * kk * -s, b[1] + v + a * x * 0.02, c || 0]))], { ...coatOf(B.fur), sh: 5, lw: lw * 0.7, rw: 2.4 }); } else stroke([on(L - s * 15, y - a * 8, 1.04), on(L - s * 2, y + 3, 1.05), on(L + s * 15, y + a * 3, 1.04)], B.w || 8, C[B.color] || B.color || C.mark || INK, 0.1); } };
  oneEye(1);
  // the short muzzle of dogs, cats and bears stands out from the face as its own form
  if (!long) {
    mouthOpen(); const mc = mz.color ? coatOf(mz.color, { shade: mz.color === C.cream ? '#c79ab0' : undefined }) : C.cream ? cr : coat, pads = mz.pads === undefined ? 1 : mz.pads, P = [...muz]; if (pads) for (const s of [-1, 1]) P.push(tb([[mz.len - mz.w1 * 1.1, mz.u1 - 0.04, s * mz.wide * 1.7, mz.w1 * 0.80], [mz.len - mz.w1 * 0.86, mz.u1 - 0.09, s * mz.wide * 1.9, mz.w1 * 0.80]], 4));
    if (st.tongue > 0.05) { const w = mz.w1, t = st.tongue, wag = Math.sin((st.t || 0) * 9) * 0.02, a = xy([jl + 0.02, ju + w * 0.6, -w * 0.15]), b = xy([jl + 0.16, ju + w * 0.1 - 0.10 * t, -w * 0.18]), c = xy([jl + 0.15 + wag, ju - w * 0.55 - 0.34 * t, -w * 0.2]); st.lick = () => { form([limb([[...a, w * 34], [...b, w * 42], [...c, w * 36]], 12)], { ...coatOf('#f08a88', { shade: '#c4566c' }), sh: 6, rw: 2.6, lw: lw * 0.8 }); stroke([a, b, [c[0], c[1] - 3]], 3, 'rgba(150,40,70,.6)', 0.1); }; st.lick(); }
    form(P, { ...mc, sh: 12, rw: 3.4, lw }); if (mz.bridge) { g.save(); const MP = new Path2D(); P.forEach(p => MP.addPath(p)); g.clip(MP); g.fillStyle = C[mz.bridge] || mz.bridge; g.fill(curve([[0.2, 0.5, -0.36], [0.7, 0.5, -0.26], [mz.len - 0.10, mz.u1 + mz.w1 * 0.9, -0.14], [mz.len + 0.05, mz.u1 + mz.w1 * 0.9, 0], [mz.len - 0.10, mz.u1 + mz.w1 * 0.9, 0.14], [0.7, 0.6, 0.26], [0.2, 0.6, 0.36]].map(xy))); g.restore(); }
    if (V.teeth && jawA > 5) for (const s of [-0.95, 0.75]) { const b = xy([mz.len - mz.w1 * 0.55, mz.u1 - mz.w1 * 0.78, s * mz.w1 * 0.7]); g.strokeStyle = INK; g.lineWidth = lw * 0.6; g.fillStyle = '#fffaf0'; const t = curve([[b[0] - 7, b[1] - 3], [b[0] + 7, b[1] - 3], [b[0] + 1, b[1] + 24 * V.teeth, 1]]); g.stroke(t); g.fill(t); }
  }
  // nose, lip line, whiskers
  const N = Object.assign({ type: 'pad', w: 0.24, h: 0.20, color: '#33202e' }, V.nose || {}), nf = mz.len + (N.f === undefined ? -0.03 : N.f), nu = mz.u1 + mz.w1 * (N.up === undefined ? 0.62 : N.up), W1 = mz.w1;
  const lip = (V.lip && V.lip.w || 4) * lw / 3, corner = -0.06 + 0.10 * (st.smile === undefined ? 0.5 : st.smile);
  if (st.purse > 0.3) { const v = xy([mz.len + 0.02, mz.u1 - mz.w1 * 0.42, 0]), k = clamp((st.purse - 0.3) / 0.7), r = 9 + 11 * (st.hoot || 0); g.fillStyle = INK; g.fill(ell(v[0], v[1], (r + 9) * k, (r + 11) * k)); g.fillStyle = mz.color || '#f3cf9f'; g.fill(ell(v[0], v[1], (r + 6) * k, (r + 8) * k)); g.fillStyle = '#5a1836'; g.fill(ell(v[0] + 1, v[1], r * 0.82 * k, r * k)); }   // pursed lips, for a hoot
  else if (jawA < 14 && !V.mouth) { const lu = mz.u1 - W1 * (long ? 0.42 : 0.34), side = n => [[mz.len + 0.01, lu - 0.02, 0], [mz.len - W1 * 0.45, lu - W1 * 0.30, n * W1 * (long ? 0.62 : 0.80)], [mz.len - W1 * 1.35, lu - W1 * 0.20, n * W1 * (long ? 0.86 : 1.16)], [mz.len - W1 * (long ? 2.3 : 1.75), lu + corner, n * W1 * (long ? 0.95 : 1.22)]].map(xy); stroke(side(near), lip, INK, 0.08); if (!long || V.lip && V.lip.both && st.yaw < 40) stroke(side(1).slice(0, long && st.yaw < 24 ? 4 : 3), lip, INK, 0.08); }
  if (N.type === 'pad') { const at = (s, u) => xy([nf - 0.32 * s * s / (N.w * 2) - 0.10 * Math.abs(u), nu + u, s]); if (jawA < 60 && !(st.purse > 0.3)) stroke([at(0, -N.h * 0.6), xy([mz.len + 0.01, mz.u1 - W1 * 0.10, 0]), xy([mz.len + 0.01, mz.u1 - W1 * 0.36, 0])], lip * 0.9, INK, 0.3);
    form([curve([at(-N.w, N.h * 0.42), at(0, N.h * 0.72), at(N.w, N.h * 0.42), at(N.w * 0.72, -N.h * 0.42), at(0, -N.h * 0.74), at(-N.w * 0.72, -N.h * 0.42)])], { ...coatOf(N.color, { rim: N.rim || mixC(N.color, '#ffffff', 0.4) }), sh: 7, rw: 2.6, lw: lw * 0.75 }); const hl = at(N.w * 0.15, N.h * 0.40); g.fillStyle = 'rgba(255,240,230,.75)'; g.fill(ell(hl[0], hl[1], N.w * 24, N.h * 14, -0.2)); for (const s of [-1, 1]) { const v = at(s * N.w * 0.46, -N.h * 0.12); g.fillStyle = 'rgba(40,8,28,.75)'; g.fill(ell(v[0], v[1], N.w * 17, N.h * 15, s * -0.5)); } }
  else if (N.type !== 'none') for (const s of [-1, 1]) { const v = q([mz.len - W1 * 0.42, mz.u1 + W1 * 0.42, s * W1 * 0.66]), k = s < 0 ? 1 : 0.55; if (s > 0 && st.yaw > 66) continue; g.fillStyle = 'rgba(30,8,24,.82)'; g.fill(curve([[v[0] - 8 * k, v[1] + 7], [v[0] - 6 * k, v[1] - 7], [v[0] + 6 * k, v[1] - 8], [v[0] + 8 * k, v[1] + 2]])); stroke([[v[0] - 12 * k, v[1] + 1], [v[0] - 8 * k, v[1] - 11], [v[0] + 5 * k, v[1] - 13]], 4, line, 0.1); }
  if (V.freckles) for (const s of [-1, 1]) for (const [f, u] of [[0.30, 0.02], [0.52, -0.10], [0.62, 0.08]]) { const v = q([mz.len - W1 * f - 0.02, mz.u1 + W1 * u, s * W1 * (0.74 + 0.36 * f)]); if (v[2] > 0) { g.fillStyle = V.freckles; g.fill(ell(v[0], v[1], 2.4, 2.4)); } }
  if (V.crownWool) { const P = [[0.30, 0.74, -0.30, 0.26], [0.36, 0.84, 0.02, 0.28], [0.26, 0.76, 0.34, 0.26], [-0.10, 0.90, -0.42, 0.32], [-0.05, 1.02, 0.0, 0.34], [-0.12, 0.90, 0.42, 0.32], [-0.45, 0.76, -0.30, 0.36], [-0.45, 0.76, 0.30, 0.36]].map(b => tb([b, [b[0] + 0.001, b[1], b[2], b[3]]], 2)); form(P, { ...coatOf(V.crownWool, { shade: '#c9a8c0', shade2: '#ead2d8', rim: '#ffffff' }), sh: 12, rw: 4, lw }); for (const [f, u, s] of [[0.42, 0.80, -0.22], [0.40, 0.92, 0.14], [0.05, 1.10, -0.12]]) { const v = xy([f, u, s]); stroke([[v[0] - 9, v[1]], [v[0] - 4, v[1] + 8], [v[0] + 7, v[1] + 6], [v[0] + 7, v[1] - 3]], 3.4, 'rgba(150,110,140,.55)', 0.1); } }
  oneEye(-1); drawEar(-1); if (V.horns) hornsOf(H, V.horns, C, lw, -1);
  if (V.whiskers) for (const s of [-1, 1]) for (const i of [-1, 0, 1]) stroke([xy([mz.len - W1 * 0.7, mz.u1 - 0.02 + i * 0.05, s * W1 * 1.1]), xy([mz.len - W1 * 0.9, mz.u1 + 0.08 + i * 0.12, s * (W1 + 0.45)]), xy([mz.len - W1 * 1.5, mz.u1 + 0.02 + i * 0.2, s * (W1 + 0.95)])], 2.4, V.whiskers === 1 ? 'rgba(255,250,236,.95)' : V.whiskers, 0.3);
  if (V.front) V.front(H, st, C); beHeadFront(V, H, st, C, lw);
}

// ---------- wool: scallops round the trunk, and curls drawn on it
function woolOf(w, X) { const P = [], n = w.n || 15, r = (w.r || 0.20) * X.c; for (let i = 0; i < n; i++) { const a = i / n * 360, u = 0.5 - 0.5 * Math.cos(a * D), s = lerp(0.02, 1.02, u), top = a < 180, q = X.at(s, u > 0.9 ? 0.10 : 0, (top ? 0.42 : -0.40) * (0.4 + 0.6 * Math.sin(Math.PI * clamp(0.12 + 0.76 * u)))); P.push(sw([R4(q, r * (1 + 0.15 * Math.sin(i * 2.4))), R4(add(q, [0.01, 0, 0]), r)], 3)); } for (const u of w.neck || [0.35, 0.5]) for (const a of [0, 180]) { const q = X.nA(u, a, 0.75).p; P.push(sw([R4(q, r * 0.85), R4(add(q, [0.01, 0, 0]), r * 0.85)], 3)); } return P; }
function curls(w, X) { const r = (w.r || 0.20) * X.c * cam.s * 0.42; let k = 0; for (const [a, n] of [[18, 5], [48, 6], [78, 6], [106, 5]]) for (let i = 0; i < n; i++) { k++; const q = X.bA(lerp(0.10, 0.92, (i + 0.5 * (k % 2)) / n) + 0.02 * Math.sin(k * 4), a + 6 * Math.sin(k * 2.7)); if (seen(q.n) < 0.1) continue; const v = pt(q.p), f = k % 3 ? 1 : -1; stroke([[v[0] - r * f, v[1] - r * 0.1], [v[0] - r * 0.5 * f, v[1] + r * 0.75], [v[0] + r * 0.6 * f, v[1] + r * 0.6], [v[0] + r * 0.7 * f, v[1] - r * 0.3], [v[0], v[1] - r * 0.25]], LW() * 0.95, w.line || 'rgba(150,110,140,.55)', 0.1); } }
// ---------- a woven blanket over the back, with a border and tassels
function blanketOf(b, X) { const { bA, c } = X, u0 = b.from || 0.26, u1 = b.to || 0.74, deg = b.deg || 96, N = 8, top = [], bot = [], q = (u, a, k = 1.05) => { const v = bA(u, a, k).p; return pt([v[0], v[1], v[2] * 0.42]); }; for (let i = 0; i <= N; i++) { const u = lerp(u0, u1, i / N); top.push(q(u, -8)); bot.unshift([...q(u, deg), i === 0 || i === N ? 1 : 0]); } const P = curve([...top, ...bot]), col = fabric(b.color); for (let i = 0; i <= 9; i++) { const a = q(lerp(u0 + 0.02, u1 - 0.02, i / 9), deg), l = 0.13 * c * cam.s, sway = 3 * Math.sin((X.p.sy + X.p.hx) * 0.4 + i); stroke([[a[0], a[1] - 3], [a[0] + sway * 0.4, a[1] + l * 0.5], [a[0] + sway, a[1] + l]], LW() * 2.6, INK, 0.7); stroke([[a[0], a[1] - 3], [a[0] + sway * 0.4, a[1] + l * 0.5], [a[0] + sway, a[1] + l - 1]], LW() * 1.5, b.tassel || '#f2c14e', 0.7); }
  form([P], { fill: col[0], lw: LW(), sh: 0 }); g.save(); g.clip(P); const row = (a, w, k) => stroke([...Array(9)].map((_, i) => q(lerp(u0 - 0.02, u1 + 0.02, i / 8), a)), w * c * cam.s, k, 1); row(deg - 6, 0.10, b.trim || '#f2c14e'); row(deg - 36, 0.05, b.trim || '#f2c14e'); for (let i = 0; i < 7; i++) { const m = q(lerp(u0 + 0.04, u1 - 0.04, i / 6), deg - 21), z = 0.055 * c * cam.s; g.fillStyle = i % 2 ? b.trim || '#f2c14e' : b.dot || '#fbeed2'; g.fill(curve([[m[0], m[1] - z, 1], [m[0] + z, m[1], 1], [m[0], m[1] + z, 1], [m[0] - z, m[1], 1]])); } row(10, 0.07, b.dot || '#fbeed2'); g.restore(); form([P], { fill: 'rgba(0,0,0,0)', shade: rgba(col[1], 0.5), lw: 0, sh: 0.08 * c * cam.s, rim: col[3], rw: 4 }); }

// ---------- the whole four-legged animal. a: what src/quad.js worked out for this frame
function drawQuad(spec, B, p, a, env = {}) {
  const V = spec.v2, C = V.palette, c = B.chest, L = B.leg, th = B.thick, hgt = B.height, fc = env.facing < 0 ? -1 : 1;
  let id = 7; for (const ch of spec.name + (env.name || '') + fc + JSON.stringify(p)) id = (id * 31 + ch.charCodeAt(0)) >>> 0;
  g = new SvgCtx('b' + id.toString(36) + '_'); LX = fc; setView(env.view || 0); cam = { s: BK, x: 0, y: 0 }; WEIGHT = V.line || clamp(Math.pow(hgt / 120, 0.35), 0.62, 1.15);
  const coat = coatOf(C.coat, V.tint), farC = coatOf(mulC(C.coat, 0.87), V.tintFar), line = V.lineC || inkOf(C.coat), Wd = V.width || 1;
  g.save(); g.o.push(`<g transform="scale(${(1 / BK).toFixed(4)})">`);
  const at = (s, sa, h) => up3(a.at(s, sa, h)), tk = B.tuck;
  // trunk: balls from the rump to the chest, riding on the spine
  const ax = [[-0.02, 0.02, 0.02, 0.40], [0.14, 0, 0.045, 0.45], [0.36, 0, 0.03 + 0.07 * tk, 0.455 - 0.07 * tk], [0.60, 0, -0.01 + 0.03 * tk, 0.475 - 0.03 * tk], [0.84, 0, 0.0, 0.52], [1.0, 0.13, 0.05, 0.42]].map(([s, sa, h, r]) => R4(at(s, sa, h), r * c * (V.fat || 1))), body = sw(ax, 64), bA = bAt(ax);
  const N0 = up3(a.N0), N1o = up3(a.N1), Nm = a.Nm && up3(a.Nm), R = (V.R || 0.25) * hgt, HP = V.head, pit0 = p.head * (HP.pitchK || 1) + (HP.pitch || 0), dn = HP.down || 34, pit = pit0 < -dn ? -dn + (pit0 + dn) * 0.42 : pit0, yaw = clamp((HP.yaw === undefined ? 44 : HP.yaw) - (p.glance || 0) * (pit0 < -dn ? 0.2 : 1) + clamp(-dn - pit0, 0, 60) * 0.45, (p.glance || 0) > 60 ? -46 : -20, 80) * (1 - (env.viewHead || 0)), hf = headFrame(yaw, pit, 0);
  // where the skull sits on the neck; the chin never goes under the ground
  const off = HP.seat || [0.30, 0.22], hq = hf.q([off[0], off[1], 0]); let hc = [N1o[0] + hq[0] / 100 * R, N1o[1] - hq[1] / 100 * R, 0]; const mzl = HP.muzzle || {}, tip = hf.q([(mzl.len || 1.2) - (mzl.w1 || 0.34), (mzl.u1 === undefined ? -0.3 : mzl.u1), 0]), low = Math.min(hc[1] - tip[1] / 100 * R - (mzl.w1 || 0.34) * R, hc[1] - R * 0.96); if (low < 0.5) hc[1] += 0.5 - low;
  const dN = [hc[0] - hq[0] / 100 * R, hc[1] + hq[1] / 100 * R, 0], nk0 = 0.33 * c * th * B.neckThick * (V.neck0 || 1), nk1 = (V.neck1 || 0.62) * R, nPts = Nm ? [R4(add(at(0.93, 0, 0.02), [0, 0, 0]), 0.44 * c), R4(N0, nk0), R4(at3(Nm, at3(N0, dN, 0.5), 0.2), lerp(nk0, nk1, 0.55)), R4(at3(dN, hc, 0.4), nk1)] : [R4(at(0.93, 0, 0.02), 0.44 * c), R4(at3(N0, dN, 0.12), nk0), R4(at3(dN, hc, 0.45), nk1)], neck = sw(nPts, 40), nA = bAt(nPts);
  // ---- legs in space
  const wl = Math.min(L, 1.1 * c) * th * (V.legs || 1), zR = 0.24 * c * Wd, legs = a.legs.map((J, i) => {
    const front = i < 2, s = i % 2 ? -1 : 1, z = s * zR, zf = s * (V.stance || 1) * 0.25 * c * Wd, root = up3(J.root, z * 0.72), knee = up3(J.knee, z * 0.98), mid = up3(J.mid, zf), foot = up3(J.paw, zf);
    const lift = clamp(-(J.paw[1]) / (0.06 * L)), fold = p.f[i][2] - (front ? 100 : 105), tilt = (front && fold < 0 ? fold * 0.95 : -fold * 0.6) * D * lift;   // a lifted fore foot hangs from the bent wrist, toes down and sole to the back
    const kk = B.hoof ? (front ? [0.24 * c, 0.19 * c, 0.115 * wl, 0.078 * wl, 0.072 * wl, 0.052 * wl, 0.066 * wl] : [0.31 * c, 0.25 * c, 0.135 * wl, 0.082 * wl, 0.076 * wl, 0.056 * wl, 0.066 * wl]) : (front ? [0.25 * c, 0.19 * c, 0.130 * wl, 0.110 * wl, 0.098 * wl, 0.094 * wl] : [0.32 * c, 0.28 * c, 0.160 * wl, 0.105 * wl, 0.086 * wl, 0.086 * wl]);
    const r = (V.paw || 0.074) * hgt * (B.paw || 1), e = [R4(root, kk[0]), R4(at3(root, knee, 0.55), kk[1]), R4(knee, kk[2]), R4(at3(knee, mid, 0.62), kk[3])];
    let F, tube; const hang = front ? clamp(-tilt / 0.9) : 0;
    if (B.hoof) { const hr = (V.hoof || 0.044) * hgt * (B.paw || 1); F = bHoof(foot, tilt, hr, at3(foot, mid, 0.24), { cloven: V.cloven, high: V.hoofHigh, wide: V.hoofWide }); const ftl = add(F.top, nrm(sub(mid, F.top)), 0.10 * L); tube = [...e, R4(mid, kk[4]), R4(at3(mid, ftl, 0.55), kk[5]), R4(ftl, kk[6]), R4(at3(F.top, ftl, 0.55 * kk[6] / (0.10 * L)), kk[6] * 0.86)]; }
    else { if (front && tilt < 0) { const dip = r * ((V.toe || 1) * 1.5 + (V.claw ? 0.55 : 0.3)) * Math.sin(-tilt) - foot[1]; if (dip > 0) foot[1] += dip; } const w = add(foot, nrm(sub(mid, foot)), Math.min(r * 1.35, len(sub(mid, foot)) * 0.6)); if (lift < 0.05) w[1] = Math.max(w[1], r * 0.86); F = bPaw(foot, tilt, r, w, { claw: V.claw, clawC: C.claw, toe: V.toe, ankle: (V.ankle || 0.86) * (1 - 0.24 * hang), slim: 1 - 0.14 * hang }); tube = [...e, R4(mid, kk[4]), R4(w, Math.max(kk[5], r * 0.78 * (1 - 0.24 * hang)))]; }
    if (lift < 0.05) tube = tube.map(q => [q[0], Math.max(q[1], q[3] * 0.98), q[2], q[3]]);
    return { front, i, tube, up: sw(tube, 44), low: sw(sample(tube, 24).slice(front ? 8 : 6), 34), cap: sample(tube, 24)[front ? 8 : 6], F, z, root, knee, mid, foot, r, far: i % 2 === 1, A: bAt(tube) }; });
  const sock = V.socks, pawCol = l => { const k = sock && (sock.color || C.cream) || C.paw || C.coat; return l.far ? mulC(k, 0.88) : k; };
  const legMarks = l => { const m = V.pattern; g.save(); g.clip(l.up); if (sock) { const k = l.front ? sock.front : sock.hind; if (k) { g.fillStyle = l.far ? mulC(sock.color || C.cream, 0.88) : sock.color || C.cream; const w = l.A(1 - k, 0, 0).p, pw = pt(w), q0 = l.r * 3 * cam.s; g.fill(curve([[pw[0] - q0, pw[1] + 6], [pw[0] - q0 * 0.3, pw[1] - 5, 1], [pw[0], pw[1] + 7], [pw[0] + q0 * 0.3, pw[1] - 5, 1], [pw[0] + q0, pw[1] + 6], [pw[0] + q0, 400], [pw[0] - q0, 400]])); } }
    if (V.under && V.under.legs) { const s = sample(l.tube, 16).slice(3, 13); stroke(s.map(q => { const v = pj(q); return [v[0] - q[3] * cam.s * (l.front ? 0.9 : -0.7), v[1]]; }), l.tube[2][3] * 1.1 * cam.s, l.far ? mulC(C.cream, 0.86) : C.cream, 0.2); }
    if (m && m.legs) { const Q = m.full ? (l.front ? [0.30, 0.40, 0.49, 0.58, 0.67, 0.76, 0.85] : [0.24, 0.34, 0.44, 0.53, 0.62, 0.71, 0.80, 0.88]) : (l.front ? [0.36, 0.48, 0.60, 0.72] : [0.30, 0.42, 0.54, 0.66, 0.76]); Q.forEach((u, k) => { const w = l.tube[Math.min(l.tube.length - 1, Math.round(u * (l.tube.length - 1)))][3] * (m.full ? 0.62 : 0.50); if (m.full) bStripe(l.A, u, -100, u + 0.02, 200, w, C.mark, 0, 0.5); else for (const [f, t] of k % 2 ? [[28, 120]] : [[-40, 60], [150, 215]]) bStripe(l.A, u, f, u + 0.02, t, w, C.mark, 0); }); } if (m && m.paintLeg) m.paintLeg(l, g); g.restore(); };
  const footLine = l => { if (B.hoof) l.F.draw(C.hoof || '#4a3440', l.far); else l.F.ink(pawCol(l), line); };
  const legC = V.legColor ? coatOf(V.legColor) : coat, farLC = V.legColor ? coatOf(mulC(V.legColor, 0.85)) : farC;
  const farLeg = i => { const l = legs[i], o = { ...farLC, sh: 0.055 * c * cam.s * 1.5, rw: 3, lw: LW() }; if (B.hoof) l.F.draw(C.hoof || '#4a3440', 1); const P = [l.up, ...(B.hoof ? [] : l.F.body)]; form(P, { fill: o.fill, lw: LW(), sh: 0 }); legMarks(l); if (!B.hoof) footLine(l); over(P, 0.10, V.legColor && farLC.rim); if (B.hoof) footLine(l); };
  // shade and warm rim laid over everything that is one form
  const over = (P, k = 0.13, rim) => { g.globalCompositeOperation = 'multiply'; form(P, { fill: 'rgba(255,255,255,0)', lw: 0, shade: V.shadeOver || '#bf8fb0', shade2: V.shadeOver2 || '#dcb2c0', sh: k * c * cam.s }); g.globalCompositeOperation = 'source-over'; form(P, { fill: 'rgba(0,0,0,0)', lw: 0, sh: 0, rim: rim || coat.rim, rw: 4.2 }); };
  // ---- tail
  const T3 = a.tail.map(q => up3(q)); { let z = 0; for (let i = 1; i < T3.length; i++) { z += (B.tail / 5) * Math.sin(clamp(a.yaw[i - 1], -80, 80) * D); T3[i][2] = z; } } T3[0] = at(0.0, -0.18, 0.18);
  const tl = V.tail || {}, tR = (tl.r || [0.10, 0.085, 0.075, 0.07, 0.065, 0.05]).map(v => v * c), tP = T3.map((q, i) => R4(q, tR[i])), tail = () => {
    if (tl.flow) return beFlowTail(tl, tP, X); if (V.spikes) beSpikes(V.spikes, X, tP); if (tl.fin) beTail(tl, tP, X); const tT = sw(tP, 34), P = [tT], tA = bAt(tP), tip = T3[5], bk = T3[4], dir = nrm(sub(tip, bk));
    if (tl.brush) { const n = tl.brush * c, e = add(tip, dir, n), sd = [-dir[1], dir[0], 0], base = add(tip, dir, -0.25 * n), q = (b, k, f, s) => { const v = add(add(b, sd, k * n), dir, f * n); return [...pt(v), s || 0]; }; form([tT], { ...coat, sh: 0.05 * c * cam.s, rw: 3.4, lw: LW() }); marksT(tT, tA); form([curve([q(base, 0.16, 0), q(tip, 0.34, 0.2), q(tip, 0.30, 0.62), [...pt(add(e, sd, 0.16 * n)), 1], q(tip, 0.06, 0.78), [...pt(add(e, dir, 0.16 * n)), 1], q(tip, -0.14, 0.72), [...pt(add(e, sd, -0.26 * n)), 1], q(tip, -0.32, 0.4), q(base, -0.16, 0)])], { ...coatOf(C.brush || C.mark || C.mane), sh: 7, rw: 3, lw: LW() }); return; }
    if (tl.fluff) { const top = tP.map((q, i) => { const v = pj(q), n = tP[Math.min(5, i + 1)], m = tP[Math.max(0, i - 1)], d = nrm(sub(n, m)); return [v[0] + d[1] * q[3] * -0.2 * cam.s, v[1] - q[3] * 0.2 * cam.s]; }), t2 = tuftsOf(top.map((v, i) => { const q = tP[i], n = pj(tP[Math.min(5, i + 1)]), m = pj(tP[Math.max(0, i - 1)]), d = Math.hypot(n[0] - m[0], n[1] - m[1]) || 1; return [v[0] - (n[1] - m[1]) / d * q[3] * 0.8 * cam.s, v[1] + (n[0] - m[0]) / d * q[3] * 0.8 * cam.s]; }).slice(1), tl.fluff * c * cam.s * -1, 3); P.push(curve([...t2, ...top.slice(1).reverse()])); }
    form(P, { ...coat, sh: 0.05 * c * cam.s, rw: 3.4, lw: LW() }); marksT(tT, tA); if (P.length > 1 || tl.tip) over(P, 0.05); if (tl.spade) beTail(tl, tP, X, tT); };
  const marksT = (tT, tA) => { g.save(); g.clip(tT); if (tl.under) stroke(tP.map(q => { const v = pj(q); return [v[0], v[1] + q[3] * 0.7 * cam.s]; }), tR[1] * 1.3 * cam.s, tl.under, 0.4); if (V.pattern && V.pattern.tail) for (const u of V.pattern.full ? [0.2, 0.34, 0.48, 0.62, 0.76] : [0.22, 0.36, 0.5, 0.64, 0.77]) stroke([pt(tA(u, 0, 1.2).p), pt(tA(u, 0, 0).p), pt(tA(u, 180, 1.2).p)], (V.pattern.full ? 0.075 : 0.09) * c * cam.s, C.mark, 0.6); if (tl.tip) { const e = pj(T3[5]), q = pj(T3[4]); g.fillStyle = tl.tip; g.fill(ell((e[0] + 0.3 * q[0]) / 1.3, (e[1] + 0.3 * q[1]) / 1.3, B.tail * 0.17 * cam.s, B.tail * 0.17 * cam.s)); } g.restore(); };
  const lay = (HP.ears || {}).type === 'flop' || (HP.ears || {}).near ? 0 : 1.75 * (p.lay || 0);   // standing ears lie back at speed; hanging ones already stream
  const flipH = yaw < 0 && p.glance > 60 ? -1 : 1;   // looking back over the shoulder: the same head, seen from its other side
  const inHead = fn => { const v = pj(hc); g.save(); g.translate(v[0], v[1]); g.scale(flipH * R * BK / 100, R * BK / 100); fn(); g.restore(); }, hs = { yaw: flipH * yaw, pitch: pit, lw: LW() * 100 / (R * BK) * 0.95, blink: p.blink, squint: p.squint, jaw: Math.max(p.jaw || 0, 0), tongue: p.tongue || 0, ear: (p.ear || 0) + lay, earFar: (p.earFar || 0) + lay * 0.9, wide: clamp((p.eye || 0) * 1.5), look: [flipH < 0 ? 0.3 : clamp((HP.lookX === undefined ? 0.22 : HP.lookX) - (p.glance || 0) / 120), 0.02], sway: p.mane || 0, fast: (p.lay || 0) / 30, happy: (p.squint || 0) > 0.3 ? 0 : 0.0, t: env.t || 0, smile: HP.smile, floor: (hc[1] * cT * BK + 6) / (R * BK / 100) };
  HP.pal = C; const front = p.tailFront > 0.5 || (a.yaw[1] + a.yaw[2] + a.yaw[3]) / 3 > 25;
  const X = { g, at, bA, nA, body, neck, nPts, ax, hc, R, dN, N0, c, coat, C, p, over, legs, hgt, pt, legMarks, V, t: env.t || 0 };
  // ---- back to front
  if (V.behind) V.behind(X); if (V.wings) beWing(V.wings, X, 1);
  farLeg(3); farLeg(1); if (!front) tail();
  if (V.maneBack) V.maneBack(X, () => inHead(() => 0));
  const near = [legs[2], legs[0]], wool = V.wool ? woolOf(V.wool, X) : [], fur = [...(V.fur ? V.fur(X) : []), ...wool], all = [body, neck, ...fur, ...near.flatMap(l => [l.up, ...(B.hoof ? [] : l.F.body)])], hump = B.hump ? (() => { const h = Object.assign({ n: 1, size: 0.6, at: 0.5 }, B.hump), o = []; for (let k = 0; k < h.n; k++) { const s0 = h.n === 1 ? h.at : h.at - 0.18 + 0.36 * k, z = h.size; o.push(sw([R4(at(s0 - 0.24, 0, 0.14), 0.36 * c), R4(at(s0 - 0.10, 0, 0.26 + 0.40 * z), 0.27 * c), R4(at(s0 + 0.01, 0, 0.30 + 0.62 * z), 0.19 * c), R4(at(s0 + 0.10, 0, 0.26 + 0.36 * z), 0.27 * c), R4(at(s0 + 0.24, 0, 0.14), 0.36 * c)], 26)); } return o; })() : []; all.push(...hump);
  if (V.spikes) beSpikes(V.spikes, X); if (B.hoof) near.forEach(footLine);
  form(all, { fill: coat.fill, lw: LW(), sh: 0 });
  g.save(); { const cp = new Path2D(); [body, neck, ...fur, ...hump].forEach(q => cp.addPath(q)); g.clip(cp); }
  if (V.under) { const U = V.under, q = [[0.02, -0.52], [0.25, -0.56], [0.5, -0.60], [0.75, -0.60], [0.98, -0.42]].map(([s, h]) => at(s, 0, h + (U.up || 0) * 0.5)); stroke(q.map(pt), (U.w || 0.36) * c * cam.s, U.color || C.cream, 0.15); }
  if (V.bib) { const b = V.bib, q = [0.30, 0.52, 0.76, 0.98].map(u => { const v = nA(u, 180, 0.75); return pt(v.p); }); if (b.round) { g.fillStyle = b.color || C.cream; g.fill(limb([pt(at(0.86, 0.30, -0.50)), ...q].map((v, i) => [v[0], v[1], (b.w || 0.5) * c * cam.s * [0.40, 0.50, 0.50, 0.46, 0.40][i]]), 40)); } else stroke([pt(at(0.92, 0.30, -0.42)), ...q], (b.w || 0.5) * c * cam.s, b.color || C.cream, 0.5); }
  if (V.saddle) { g.fillStyle = V.saddle.color; const s = V.saddle, P = []; for (let i = 0; i <= 10; i++) P.push(pt(bA(lerp(s.from, s.to, i / 10), -80, 1.1).p)); for (let i = 10; i >= 0; i--) P.push([...pt(bA(lerp(s.from, s.to, i / 10), s.deg + (i % 2 ? 9 : -5), 1).p), i % 2]); g.fill(curve(P)); }
  const m = V.pattern; if (m) { if (m.type === 'stripes') { const n = m.n || 9; for (let i = 0; i < n; i++) { const u = lerp(m.from === undefined ? 0.05 : m.from, m.to === undefined ? 0.92 : m.to, i / (n - 1)), odd = i % 2; bStripe(bA, u, -14, u + (m.lean === undefined ? 0.03 : m.lean) * (1 + 0.4 * Math.sin(i * 1.9)), m.full ? 172 : odd ? 78 : 118, (m.w || 0.09) * c * (odd ? 0.86 : 1) * (1 - 0.72 * VW), C.mark, m.full ? 0.006 : 0.012); if (m.fork && !odd) bStripe(bA, u + 0.035, -10, u + 0.055, 52, (m.w || 0.09) * c * 0.6, C.mark, 0.006); } if (m.neck) for (let i = 0; i < m.neck; i++) { const u = lerp(m.neckFrom || 0.34, 0.90, i / Math.max(1, m.neck - 1)); bStripe(nA, u, -14, u - 0.02, m.full ? 172 : i % 2 ? 62 : 88, (m.wn || 0.075) * c * (1 - 0.3 * VW), C.mark, 0.004); } }
    else if (m.type === 'spots') { let k = 0; for (const row of m.rows || [[22, 7], [48, 6], [74, 5]]) for (let i = 0; i < row[1]; i++) { k++; const v = bA(lerp(0.10, 0.88, (i + (k % 2) * 0.4) / row[1]) + 0.015 * Math.sin(k * 5), row[0] + 5 * Math.sin(k * 3)); if (seen(v.n) > 0.05) { const q = pt(v.p), rr = (m.size || 0.055) * c * cam.s * (0.8 + 0.35 * Math.abs(Math.sin(k * 2.1))); g.fillStyle = C.mark; g.fill(ell(q[0], q[1], rr, rr * 0.86)); } } } }
  if (V.crescent) { const q = [-28, 6, 40, 72].map((a, i) => pt(nA(0.16 + 0.03 * i, 180 - lerp(a, -66 + 44 * i, VW), 0.99).p)); stroke(q, 0.17 * c * cam.s, V.crescent, 0.15); }
  if (V.plates) bePlates(V.plates, X); if (V.paint) V.paint(X); g.restore();
  // each near leg stands in front of the body: its own ink from the elbow down, melting into the body above
  const inBody = new Path2D(); [body, neck, ...near.map(l => l.up)].forEach(q => inBody.addPath(q)); const pit3 = a.pitch > 24, ordN = pit3 ? [legs[0], legs[2]] : near;
  for (const l of ordN) { g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = LW() * 1.7; for (const q of [l.low, ...(B.hoof ? [] : l.F.body)]) g.stroke(q); g.fillStyle = legC.fill; for (const q of [l.low, ...(B.hoof ? [] : l.F.body)]) g.fill(q); const e = pj(l.cap), rr = (l.cap[3] + 2.2) * cam.s; if (!V.legColor) { g.save(); g.clip(inBody); g.fill(ell(e[0], e[1] - rr * 0.12, rr, rr)); g.restore(); } if (B.hoof) footLine(l); legMarks(l); if (!B.hoof) footLine(l); }
  // where the leg folds into the body
  if (!V.shaggy) { const l = legs[2], h = legs[0], f = (o, u, a0, a1) => { const P = [0, 0.5, 1].map(k => pt(o.A(u[0] + (u[1] - u[0]) * k, lerp(a0, a1, k), 0.98).p)); stroke(P, LW() * 1.15, line, 0.05); }; if (!pit3) f(h, [0.12, 0.34], 74, 88); }
  if (V.wool) curls(V.wool, X); over(V.legColor ? [body, neck, ...fur, ...hump] : all); if (V.legColor) for (const l of near) { g.save(); g.clip(l.low); form([l.low], { fill: V.legOver ? legC.fill : 'rgba(0,0,0,0)', lw: 0, shade: rgba(legC.shade, 0.8), sh: 0.05 * c * cam.s, rim: legC.rim, rw: 2.2 }); g.restore(); if (V.legOver) footLine(l); } if (B.hoof) near.forEach(footLine); if (V.blanket) blanketOf(V.blanket, X); if (V.collarUnder) V.collarUnder(X);
  if (V.scarf) { const u = V.scarf.at || 0.50, q = nA(u, 0, 0).p, q2 = nA(Math.min(1, u + 0.06), 0, 0).p, d = nrm(sub(q2, q)), rr = lerp(nk0, nk1, clamp((u - 0.4) / 0.55)) * 1.05, col = fabric(V.scarf.color), fw = [d[1], -d[0], 0], sg = fw[0] < 0 ? -1 : 1, F = fw.map(v => v * sg), sway = clamp((p.mane || 0) * 0.1, -0.2, 0.2); band(q, d, 0.10 * R * 2, rr, col); const e = (a0, h) => pt(add(add(add(q, F, Math.cos(a0) * rr * 1.04), [0, 0, 1], Math.sin(a0) * rr * 1.04), d, h * R)), tp = pt(add(add(add(q, F, rr * 1.15), [0, -1, 0], 0.62 * R), [sway, 0, 0.35 * rr], 1)); cloth([curve([e(1.9, 0.05), e(1.1, 0.12), e(0.2, 0.12), e(-0.5, 0.05), [tp[0], tp[1], 1]])], col, { sh: 0.05 * R }); for (const [k, v] of [[0.32, 0.10], [0.62, 0.16], [0.50, 0.42], [0.42, 0.68], [0.76, 0.36]]) { const a0 = e(1.5, 0.0), b0 = e(-0.4, 0.0), x = [lerp(lerp(a0[0], b0[0], k), tp[0], v), lerp(lerp(a0[1], b0[1], k), tp[1], v)]; g.fillStyle = V.scarf.dots || '#ffe3c0'; g.fill(ell(x[0], x[1], 0.05 * R * BK, 0.05 * R * BK)); } }
  if (V.crest) { const n = V.crest.n || 9, P = [], h = V.crest.h || 0.26, u0 = V.crest.from || 0.22; for (let i = 0; i <= n; i++) { const u = lerp(u0, 0.99, i / n), v = nA(u, 0, 0.90), o = nA(Math.max(0, u - 0.035), 0, 1), k = Math.sin(Math.PI * clamp(0.10 + 0.86 * i / n)) ** 0.6 * h * c, t = add(o.p, o.n, k + 0.02 * c * Math.sin(i * 2.2 + (p.mane || 0) * 2)); P.push([...pt(add(v.p, v.n, k * 0.62)), 0], [...pt(t), 1]); } for (let i = n; i >= 0; i -= 3) P.push(pt(nA(lerp(u0, 0.99, i / n), 0, 0.72).p)); const cp = curve(P); form([cp], { ...coatOf(V.crest.color || C.mane || C.mark), sh: 6, rw: 3, lw: LW() }); if (V.crest.bars) { g.save(); g.clip(cp); for (let i = 0; i < V.crest.bars; i++) { const v = nA(lerp(u0 + 0.06, 0.94, i / (V.crest.bars - 1)), 0, 0.8); ln([v.p, add(v.p, v.n, h * c * 1.3)], 0.075 * c * cam.s, V.crest.barC || C.mark, 0.8); } g.restore(); } }
  if (V.maneRings) for (const r of V.maneRings) { const v = pj(nA(r.u, 0, 0).p); form([lockRing(r, p.mane || 0, (a0, rr, tip) => { const dn2 = Math.max(0, -Math.sin(a0)); return [v[0] + Math.cos(a0) * rr * R * cam.s * (r.wide || 0.92), Math.min(v[1] - Math.sin(a0) * rr * R * cam.s * (1 + (r.long || 0) * dn2), 6)]; })], { ...coatOf(r.color), sh: 0.10 * R * cam.s, rw: 4, lw: LW() }); }
  if (V.collar) { const k = V.collar, u = k.at || 0.62, q = nA(u, 0, 0).p, d = nrm(sub(nA(Math.min(1, u + 0.05), 0, 0).p, q)), rr = lerp(nk0, nk1, clamp((u - 0.4) / 0.55)) * 1.06 * (k.fit || 1), col = fabric(k.color); band(q, d, (k.w || 0.16) * R, rr, col); const F = nrm([d[1], -d[0], 0]), sg = F[0] < 0 ? -1 : 1, b = add(add(q, F, sg * rr * 0.80), [0, 0, 1], rr * 0.62), e = add(b, [0, -1, 0], (k.bell || 0.26) * R); if (k.bell !== 0) { const v = pj(e), z = (k.bell || 0.26) * R * cam.s; form([ell(v[0], v[1], z, z)], { ...coatOf(k.bellC || '#f2b83c', { shade: '#b3652a' }), sh: z * 0.35, rw: 3, lw: LW() * 0.85 }); stroke([[v[0] - z * 0.75, v[1] + z * 0.10], [v[0] + z * 0.75, v[1] + z * 0.10]], LW(), '#7a3a22', 0.4); g.fillStyle = '#7a3a22'; g.fill(ell(v[0], v[1] + z * 0.45, z * 0.17, z * 0.17)); } }
  if (V.wings) beWing(V.wings, X, 0); if (V.flow) beMane(V.flow, X); if (V.mane) V.mane(X, inHead, hs);
  inHead(() => beastHead(HP, hs)); if (front) tail();
  g.o.push('</g>'); g.restore(); return g.toString();
}
// ===== 9-wild.js =====
// Bodies that are not a dog or a horse: elephant, monkey, eagle, songbird, frog, snake. Only drawing; the motion stays in src/trunk.js, primate.js, wing.js, hopper.js, serpent.js.
const drawWild = (() => {
function wildOpen(spec, p, env, weight) { const fc = env.facing < 0 ? -1 : 1; let id = 11; for (const ch of spec.name + (env.name || '') + fc + JSON.stringify(p)) id = (id * 31 + ch.charCodeAt(0)) >>> 0; g = new SvgCtx('w' + id.toString(36) + '_'); LX = fc; setView(env.view || 0); cam = { s: BK, x: 0, y: 0 }; WEIGHT = weight; g.save(); g.o.push(`<g transform="scale(${(1 / BK).toFixed(4)})">`); }
const wildClose = () => { g.o.push('</g>'); g.restore(); return g.toString(); };
const px2 = (q, z = 0) => pt(up3(q, z)), hbAt = (q, r, z = 0) => [...px2(q, z), r * BK];
const overAll = (P, sh, rim, a = '#bf8fb0', b = '#dcb2c0', rw = 4.2) => { g.globalCompositeOperation = 'multiply'; form(P, { fill: 'rgba(255,255,255,0)', lw: 0, shade: a, shade2: b, sh }); g.globalCompositeOperation = 'source-over'; form(P, { fill: 'rgba(0,0,0,0)', lw: 0, sh: 0, rim, rw }); };
const inkFill = (P, fill, k = 1.7) => { g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = LW() * k; for (const q of P) g.stroke(q); g.fillStyle = fill; for (const q of P) g.fill(q); };
const clipTo = (P, fn) => { const C2 = new Path2D(); P.forEach(q => C2.addPath(q)); g.save(); g.clip(C2); fn(); g.restore(); };
const headIn = (hc, R, fn) => { g.save(); g.translate(hc[0], hc[1]); g.scale(R / 100, R / 100); fn(); g.restore(); };          // hc and R in drawing px
const headSt = (p, env, yaw, pitch, R, o = {}) => ({ yaw, pitch, lw: LW() * 100 / R * 0.95, blink: p.blink || 0, squint: p.squint || 0, jaw: Math.max(p.jaw || 0, 0), tongue: 0, ear: p.ear || 0, earFar: p.ear || 0, wide: clamp((p.eye || 0) * 1.5), look: [0.2, 0.02], sway: 0, happy: 0, t: env.t || 0, smile: 0.6, ...o });

// ---------- the elephant: column legs with nails, fan ears that open, a trunk that grows out of the face
function drawElephant(spec, B, p, a, env = {}) {
  const V = spec.v2, C = V.palette, c = B.chest, L = B.leg, s = a.head; wildOpen(spec, p, env, V.line || 1.15);
  const coat = coatOf(C.coat, V.tint), farC = coatOf(mulC(C.coat, 0.86)), line = inkOf(C.coat), at = (q, sa, h, z = 0) => up3(a.F.at(q, sa, h), z);
  const ax = [[0, -0.22, 0.02, 0.40], [0.10, 0, 0.05, 0.53], [0.38, 0, -0.03, 0.62], [0.70, 0, -0.02, 0.62], [0.94, 0, 0.06, 0.56], [1.0, 0.26, 0.10, 0.44]].map(([q, sa, h, r]) => R4(at(q, sa, h), r * c)), body = sw(ax, 60), bA = bAt(ax);
  const legs = a.legs.map((J, i) => { const front = i < 2, z = (i % 2 ? -1 : 1) * 0.27 * c, up = J.paw[1] < -2 ? clamp(-J.paw[1] / (0.12 * L)) : 0, foot = up3(J.paw, z), r = 0.215 * c, tilt = -0.45 * up, k = front ? [0.30, 0.225, 0.195, 0.185] : [0.38, 0.27, 0.20, 0.185];
    const cs = Math.cos(tilt), sn = Math.sin(tilt), f = (x, h, v) => [foot[0] + x * cs - h * sn, foot[1] + x * sn + h * cs, foot[2] + v], ring = (h, rr) => { const o = []; for (let m = 0; m < 26; m++) { const A = m * Math.PI / 13; o.push(pt(f(Math.cos(A) * rr * 1.06 + 0.02 * c, h, Math.sin(A) * rr))); } return o; };
    const pad = hullOf([...ring(0, r), ...ring(0.05 * c, r * 1.05), ...ring(0.24 * c, r * 0.86)]), tube = [R4(up3(J.root, z * 0.8), k[0] * c), R4(up3(J.knee, z), k[1] * c), R4((m => [m[0], Math.max(m[1], foot[1] + 0.30 * c), m[2]])(up3(J.mid, z)), k[2] * c), R4(f(0, 0.24 * c, 0), k[3] * c)];
    const nails = col => { for (const A of [-62, -20, 22, 64]) { const v = f(Math.cos(A * D) * r * 1.02 + 0.02 * c, 0.055 * c, Math.sin(A * D) * r * 1.0), q = pt(v), w = 0.056 * c * cam.s * (0.55 + 0.45 * Math.abs(Math.cos((A - 35) * D))); if (Math.sin(A * D) * cP + Math.cos(A * D) * sP < -0.1) continue; g.strokeStyle = line; g.lineWidth = LW() * 0.8; const e = curve([[q[0] - w, q[1] + w * 0.8], [q[0] - w * 0.85, q[1] - w * 0.6], [q[0], q[1] - w * 1.05], [q[0] + w * 0.85, q[1] - w * 0.6], [q[0] + w, q[1] + w * 0.8]]); g.stroke(e); g.fillStyle = col; g.fill(e); } };
    const A = bAt(tube), folds = () => { for (const u of front ? [0.40, 0.47, 0.86] : [0.46, 0.53, 0.88]) stroke([A(u, 40, 0.94), A(u + 0.03, 100, 0.99), A(u, 165, 0.94)].map(q => pt(q.p)), LW() * 0.95, line, 0.05); };
    { const lo = sample(tube, 18).map(q => [q[0], Math.max(q[1], foot[1] + q[3]), q[2], q[3]]); tube.lo = lo; } return { up: sw(tube, 40), low: sw(tube.lo.slice(6), 30), cap: sample(tube, 18)[6], pad, nails, folds }; });
  const far = i => { const l = legs[i]; form([l.up, l.pad], { fill: farC.fill, lw: LW(), sh: 0 }); l.nails(mulC(C.nail, 0.86)); overAll([l.up, l.pad], 0.09 * c * cam.s, farC.rim); };
  // tail
  const tail = () => { const P = a.tail.map((q, i) => hbAt(q, (0.055 - 0.006 * i) * c)); P[0] = [...pt(at(0, -0.42, 0.30)), 0.07 * c * BK]; form([limb(P, 26)], { ...coat, sh: 5, rw: 3, lw: LW() }); const e = P[5], b = P[4], d = Math.atan2(e[1] - b[1], e[0] - b[0]), n = 0.24 * c * BK, q = (x, y, k) => [e[0] + (x * Math.cos(d) - y * Math.sin(d)) * n, e[1] + (x * Math.sin(d) + y * Math.cos(d)) * n, k || 0]; form([curve([q(-0.25, -0.10), q(0.35, -0.30), q(0.92, -0.20, 1), q(0.72, -0.02), q(1.1, 0.08, 1), q(0.66, 0.14), q(0.85, 0.34, 1), q(0.25, 0.28), q(-0.25, 0.10)])], { ...coatOf(C.tuft), sh: 5, rw: 3, lw: LW() }); };
  // head frame
  const HP = V.head || {}, R = (HP.R || 0.50) * s * BK, hcL = px2(a.F.hp([0.40 * s, -0.02 * s])), yaw = ((HP.yaw || 50) - (p.glance || 0)) * (1 - (env.viewHead || 0)), H = headFrame(yaw, p.head + (HP.pitch || 10), 0), X = (f, u, d) => { const v = H.q([f, u, d]); return [hcL[0] + v[0] * R / 100, hcL[1] + v[1] * R / 100]; }, hb = (f, u, d, r) => [...X(f, u, d), r * R], dot1 = b => limb([b, [b[0] + 0.05, b[1], b[2]]], 2);
  const skull = [[0, 0, 0, 1], [0.02, 0.40, -0.30, 0.68], [0.02, 0.40, 0.30, 0.68], [0.40, -0.36, 0, 0.66]].map(b => dot1(hb(...b)));
  const T = a.trunk.map(q => px2(q)), root = X(0.86, -0.24, 0), dx = [root[0] - T[0][0], root[1] - T[0][1]], n = T.length - 1, TP = T.map((q, i) => { const k = Math.pow(1 - i / n, 1.6 - 0.8 * clamp((p.glance || 0) / 52)); return [q[0] + dx[0] * k, Math.min(q[1] + dx[1] * k, -0.5 * a.tw(i) * BK), a.tw(i) * BK * lerp(0.62, 0.56, i / n)]; });
  const trunk = limb([[...X(0.52, -0.16, 0), 0.52 * R], [...TP[0].slice(0, 2), Math.max(TP[0][2], 0.40 * R)], ...TP.slice(1)], 44);
  // an ear about to be seen edge-on: it keeps a believable width on either side of that angle, and in passing it folds small behind the head
  const earTurn = (side, t) => { const o = H.q([0, 0, 0]), v2 = v => { const q = H.q(v); return [q[0] - o[0], q[1] - o[1]]; }, f = v2([1, 0, 0]), s2 = v2([0, 0, side]), dn = v2([0.10, -(V.ear || 1.5) * 0.92, 0]), l = Math.hypot(dn[0], dn[1]) || 1, x = v => (v[0] * dn[1] - v[1] * dn[0]) / l / 100, c1 = x(f), c2 = x(s2), r = Math.hypot(c1, c2) || 1;
    let t0 = Math.atan2(c1, c2); const d = Math.atan2(Math.sin(t - t0), Math.cos(t - t0)), e = Math.abs(d) > Math.PI / 2 ? Math.PI - Math.abs(d) : Math.abs(d), k = smooth((e / D - 1) / 8), need = Math.asin(clamp(0.46 / r)), top = side > 0 && d < 0 ? lerp(0.4, 0.1, k) : lerp(0.4, 1, k) /* the far ear laid back does not stick up over the skull */; if (e >= need) return [0, 1, top];
    const e1 = lerp(e, need, k), sg = (d < 0 ? -1 : 1) * (Math.abs(d) > Math.PI / 2 ? -1 : 1); return [sg * (e1 - e), lerp(0.4, 1, k), top]; };
  const ear = side => { const E = (V.ear || 1.5), O = [-0.16, 0.56, 0.80 * side], nk = side < 0 ? clamp(p.spread || 0) : 0, [dt, tall, top] = earTurn(side, (24 + (56 - 30 * nk) * clamp(p.spread || 0) + (p.ear || 0) * (0.9 - 0.45 * nk)) * D), hang = side > 0 ? clamp(1.1 - top) * clamp(-(p.head + (HP.pitch || 10)), 0, 45) * D : 0 /* laid back, it hangs straight down however low the head goes */, th = q => (24 + (56 - 30 * nk) * clamp(p.spread || 0) + (p.ear || 0) * (0.9 - 0.45 * nk) + (p.rim || 0) * q) * D + dt /* opened, the near ear stops where it is seen widest */, P = (x, y) => { y *= y < 0 ? top : tall; const t = th(y), A = [-Math.cos(t), 0, Math.sin(t) * side]; const f = A[0] * x * E + 0.10 * y, u = -y * E * 0.92 - 0.3 * hang; return X(O[0] + f * Math.cos(hang) - u * Math.sin(hang), O[1] + f * Math.sin(hang) + u * Math.cos(hang), O[2] + A[2] * x * E); }, out = [[-0.06, 0.02], [0.16, -0.24], [0.50, -0.34], [0.84, -0.16], [1.0, 0.20], [0.94, 0.58], [0.74, 0.92], [0.48, 1.12], [0.28, 0.98], [0.10, 0.80], [-0.04, 0.62]], inn = [[0.06, 0.08], [0.26, -0.10], [0.54, -0.18], [0.76, 0.0], [0.86, 0.26], [0.80, 0.54], [0.62, 0.80], [0.46, 0.92], [0.28, 0.78], [0.10, 0.56]], O1 = curve(out.map(q => P(...q))), k = side > 0 ? farC : coat;
    form([O1], { ...k, sh: 0.12 * R, rw: 4, lw: LW() }); g.save(); g.clip(O1); g.fillStyle = side > 0 ? mulC(C.inner, 0.9) : C.inner; g.fill(curve(inn.map(q => P(...q)))); for (const [x0, y0, x1, y1] of [[0.16, 0.14, 0.62, 0.06], [0.18, 0.28, 0.68, 0.36], [0.20, 0.42, 0.54, 0.66]]) stroke([P(x0, y0), P((x0 + x1) / 2, (y0 + y1) / 2 + 0.03), P(x1, y1)], LW() * 1.0, rgba(mixC(mulC(C.inner, 0.7), '#7a2a5a', 0.3), 0.7), 0.1); g.restore(); form([O1], { fill: 'rgba(0,0,0,0)', lw: 0, sh: 0, rim: k.rim, rw: 4 }); };
  const tusk = side => { const z = V.tusk || 1, P = [[0.66, -0.56, 0.42, 0.120], [0.96, -0.84, 0.50, 0.112], [1.26, -1.00, 0.52, 0.088], [1.58, -0.98, 0.46, 0.030]].map(([f, u, d, r], i) => hb(0.62 + (f - 0.62) * z, -0.56 + (u + 0.56) * z, d * side, r)); form([limb(P, 22)], { ...coatOf(side > 0 ? mulC(C.tusk, 0.9) : C.tusk, { shade: '#c9a5a0' }), sh: 0.06 * R, rw: 3, lw: LW() }); };
  // ---- back to front
  far(3); far(1); tail(); ear(1);
  const near = [legs[2], legs[0]], all = [body, ...near.flatMap(l => [l.up, l.pad])]; form(all, { fill: coat.fill, lw: LW(), sh: 0 });
  clipTo([body], () => { for (const [u, a0, a1] of [[0.30, 60, 100], [0.36, 66, 108], [0.62, 60, 104], [0.18, 50, 84]]) stroke([0, 0.5, 1].map(k => pt(bA(u + 0.02 * Math.sin(k * 3), lerp(a0, a1, k), 1).p)), LW() * 0.95, rgba(mulC(C.coat, 0.5), 0.45), 0.05); });
  for (const l of near) { inkFill([l.low, l.pad], coat.fill); const e = pj(l.cap), rr = (l.cap[3] + 2) * cam.s; g.fillStyle = coat.fill; g.fill(ell(e[0], e[1] - rr * 0.1, rr, rr)); l.folds(); l.nails(C.nail); }
  overAll(all, 0.12 * c * cam.s, coat.rim); if (V.blanket) blanketOf(V.blanket, { bA, c, p });
  const jaw = clamp(p.jaw || 0), lip = [hb(0.42, -0.72, 0, 0.30), hb(0.74, -0.86 - 0.20 * jaw, 0, 0.20), hb(0.94, -0.84 - 0.30 * jaw, 0, 0.10)]; if (jaw > 0.05) { g.fillStyle = C.mouth; inkFill([limb([hb(0.5, -0.55, 0, 0.3), hb(0.82, -0.68, 0, 0.24)], 8)], C.mouth); } form([limb(lip, 14)], { ...coatOf(mixC(C.coat, C.inner, 0.45)), sh: 6, rw: 3, lw: LW() });
  const past = yaw < 0; if (past) ear(-1);   // looking back over its shoulder: the near ear and tusk are behind the face
  const cross = yaw < -14; if (V.tusk !== 0) tusk(cross ? -1 : 1); const face = [...skull, trunk]; form(face, { ...coat, sh: 0.17 * R, rw: 4.6, lw: LW() });
  clipTo([trunk], () => { const S = sample(TP, 40); for (let i = 5; i < 38; i += 3) { const q = S[i], b = S[i + 1], d = Math.atan2(b[1] - q[1], b[0] - q[0]), nx = -Math.sin(d), ny = Math.cos(d), r = q[2]; const sd = i % 2 ? 1 : 0.8; stroke([[q[0] + nx * r * 1.0, q[1] + ny * r * 1.0], [q[0] + nx * r * 0.45 + Math.cos(d) * r * 0.22, q[1] + ny * r * 0.45 + Math.sin(d) * r * 0.22], [q[0] - nx * r * 0.1 * sd + Math.cos(d) * r * 0.2, q[1] - ny * r * 0.1 * sd + Math.sin(d) * r * 0.2]], LW() * 0.95, line, 0.05); } });
  if (V.freckle) clipTo(face, () => { let k = 0; for (const [f, u, d, r] of [[0.95, 0.30, -0.16, 5], [0.98, 0.22, 0.10, 4], [0.92, 0.42, 0.02, 6], [0.86, 0.52, -0.22, 4], [0.88, 0.50, 0.20, 5], [1.02, 0.12, -0.05, 4], [0.80, 0.62, 0.0, 4]]) { const v = X(f, u, d); g.fillStyle = rgba(V.freckle, 0.85); g.fill(ell(v[0], v[1], r * R / 100, r * 0.8 * R / 100)); } });
  { const e = TP[n], b = TP[n - 1], d = Math.atan2(e[1] - b[1], e[0] - b[0]), r = e[2]; g.fillStyle = rgba('#5a1836', 0.75); for (const y of [-0.32, 0.32]) g.fill(ell(e[0] + Math.cos(d) * r * 0.55 - Math.sin(d) * r * y, e[1] + Math.sin(d) * r * 0.55 + Math.cos(d) * r * y, r * 0.24, r * 0.17, d + Math.PI / 2)); }
  if (V.tusk !== 0) { if (past && !cross) tusk(1); tusk(cross ? 1 : -1); }
  headIn(hcL, R, () => { const st = headSt(p, env, yaw, p.head, R); for (const sd of [1, -1]) { const lo = 40 * sd, la = 2, dp = H.dep(lo, la); if (dp < 0.12) continue; const v = H.q(H.surf(lo, la, 0.99)), k = clamp(dp * 1.12); stroke([H.on(lo - sd * 18, la - 13, 1.02), H.on(lo, la - 19, 1.02), H.on(lo + sd * 15, la - 14, 1.02)], 4, line, 0.05); eye([v[0], v[1]], 18 * k ** 0.8, 21, { side: sd, dir: 1, plain: 1, blink: clamp(Math.max(p.blink || 0, (p.squint || 0) * 0.62)), wide: st.wide, look: [clamp(0.2 - (p.glance || 0) / 70, -0.6, 1), 0], iris: 1.15, pupil: 0.55, c1: C.eye[0], c2: C.eye[1], c3: C.eye[2] }); stroke([H.on(lo - sd * 16, la + 20 - 4 * (p.squint || 0), 1.03), H.on(lo, la + 25 - 6 * (p.squint || 0), 1.03), H.on(lo + sd * 16, la + 17, 1.03)], 6, line, 0.1); } });
  if (!past) ear(-1); return wildClose();
}

// ---------- a grasping hand or foot: palm, four fingers with two bends, a thumb on the inner side
function grasp(w, ang, r, o) {   // w wrist in space; ang where it points (degrees, up is +); o.side 1 near, -1 far; o.curl 0..1; o.foot
  const c = Math.cos(ang * D), s = Math.sin(ang * D), at = (a, h, v) => { const q = [w[0] + a * c - h * s, w[1] + a * s + h * c, w[2] + v]; q[1] = Math.max(q[1], o.floor === undefined ? -1e9 : o.floor); return q; }, m = -o.side, lenF = o.foot ? [1.0, 1.15, 1.10, 0.90] : [1.12, 1.36, 1.30, 1.02], k = o.curl || 0, F = [], b0 = o.foot ? 1.55 : 0.95;
  for (let i = 0; i < 4; i++) { const v = (i - 1.5) * 0.46 * r * -m, l = lenF[i] * r, a1 = -k * 60 * D, a2 = -k * 150 * D, p0 = [b0 * r, 0.05 * r], p1 = [p0[0] + Math.cos(a1) * l * 0.5, p0[1] + Math.sin(a1) * l * 0.5 + (1 - k) * 0.10 * r], p2 = [p1[0] + Math.cos(a2) * l * 0.5, p1[1] + Math.sin(a2) * l * 0.5 - (1 - k) * 0.18 * r]; F.push([R4(at(p0[0], p0[1], v * 0.9), 0.27 * r), R4(at(p1[0], p1[1], v * 1.06), 0.255 * r), R4(at(p2[0], p2[1], v * 1.12), 0.225 * r)]); }
  const t0 = o.foot ? 0.55 : 0.30, T = [R4(at(t0 * r, -0.05 * r, m * 0.55 * r), 0.29 * r), R4(at((t0 + 0.45) * r, -0.16 * r - k * 0.2 * r, m * 1.05 * r), 0.27 * r), R4(at((t0 + 0.92) * r, -0.20 * r - k * 0.5 * r, m * (1.25 - 0.7 * k) * r), 0.225 * r)];
  const palm = sw([R4(w, r * 0.62), ...(o.foot ? [R4(at(-0.30 * r, -0.05 * r, 0), r * 0.52)] : []), R4(at(b0 * 0.55 * r, 0.05 * r, 0), r * 0.66), R4(at(b0 * r, 0.04 * r, 0), r * 0.62)], 10), P = [...F.map(f => sw(f, 9)), sw(T, 9)], dep = [...F, T].map(f => pj(f[1])[2]), ord = [0, 1, 2, 3, 4].sort((x, y) => dep[x] - dep[y]);
  return { paths: [palm, ...P], draw(col, line) { inkFill([palm, ...P], col.fill); for (const i of ord) { g.strokeStyle = line; g.lineWidth = LW() * 0.95; g.stroke(P[i]); g.fillStyle = col.fill; g.fill(P[i]); const q = i < 4 ? F[i][2] : T[2], v = pj(q); if (!k && !o.foot) { g.fillStyle = rgba(col.rim, 0.75); g.fill(ell(v[0] + 0.08 * r * BK, v[1] - 0.05 * r * BK, 0.11 * r * BK, 0.08 * r * BK, -ang * D)); } } g.fillStyle = col.fill; g.fill(palm); overAll([palm, ...P], 0.18 * r * BK, col.rim, undefined, undefined, 2.8); } };
}
function drawMonkey(spec, p, a, env = {}) {   // a: { c, at(s,h), arms, legs, tail, N0, N1, head }
  const V = spec.v2, C = V.palette, c = a.c; wildOpen(spec, p, env, V.line || 0.78);
  const coat = coatOf(C.coat, V.tint), farC = coatOf(mulC(C.coat, 0.84)), sk = coatOf(C.skin), skF = coatOf(mulC(C.skin, 0.84)), line = inkOf(C.coat), lineS = inkOf(C.skin), z = 0.30 * c, at = (s, h, d = 0) => up3(a.at(s, h), d), ground = !(p.rot || p.oy || p.vine);
  const ax = [[-0.06, 0.02, 0.50], [0.28, 0.02, 0.50], [0.68, 0.05, 0.54], [1.0, 0.02, 0.44]].map(([s, h, r]) => R4(at(s, h), r * c)), body = sw(ax, 34);
  const arm = i => { const J = a.arms[i], d = i ? -1 : 1, W = up3(J.wr, d * z * 1.05), T = [R4(up3(J.root, d * z * 0.75), 0.27 * c), R4(up3(J.el, d * z * 1.1), 0.185 * c), R4(W, 0.135 * c)]; const lo = W[1] < 0.42 * c && ground, w = lo ? [W[0], Math.max(W[1], 0.20 * c), W[2]] : W; return { tube: sw([T[0], T[1], R4(w, 0.135 * c)], 26), hand: grasp(w, p.f[i][2], 0.235 * c, { side: d, curl: a.curl[i], floor: lo ? 0.07 * c : undefined }), far: i }; };
  const leg = i => { const J = a.legs[i - 2], d = i === 3 ? -1 : 1, lo = J.an[1] > -0.5 * c && ground, W0 = up3(J.an, d * z * 1.15), W = lo ? [W0[0], Math.max(W0[1], 0.20 * c), W0[2]] : W0; return { tube: sw([R4(up3(J.root, d * z * 0.8), 0.36 * c), R4(up3(J.kn, d * z * 1.35), 0.225 * c), R4(W, 0.135 * c)], 28), hand: grasp(W, p.f[i][2], 0.225 * c, { side: d, foot: 1, curl: a.curl[i], floor: lo ? 0.07 * c : undefined }), far: i === 3 }; };
  const limbD = l => { const k = l.far ? farC : coat; l.hand.draw(l.far ? skF : sk, lineS); form([l.tube], { ...k, sh: 0.10 * c * BK, rw: 3.2, lw: LW() }); };
  const A0 = arm(0), A1 = arm(1), L0 = leg(2), L1 = leg(3), nt = a.tail.length - 1, TP = a.tail.map((q, i) => hbAt(q, lerp(0.125, 0.085, i / nt) * c)), tail = limb(TP, 52);
  limbD(A1); limbD(L1); form([tail], { ...coat, sh: 0.05 * c * BK, rw: 3, lw: LW() }); if (C.tip) clipTo([tail], () => { const e = TP[nt]; g.fillStyle = C.tip; g.fill(ell(e[0], e[1], 0.42 * c * BK, 0.42 * c * BK)); });
  const N0 = at(1.0, 0.12), HP = V.head, R = (HP.R || 0.62) * a.head, pit = p.head + (HP.pitch || 0), yaw = clamp((HP.yaw || 38) - (p.glance || 0), -20, 80) * (1 - (env.viewHead || 0)), h0 = headFrame(yaw, pit, 0), hq = h0.q([HP.seat ? HP.seat[0] : 0.34, HP.seat ? HP.seat[1] : 0.62, 0]), n1 = up3(a.N1), hc3 = [n1[0] + hq[0] / 100 * R, n1[1] - hq[1] / 100 * R, 0], neck = sw([R4(N0, 0.40 * c), R4(at3(N0, hc3, 0.6), 0.36 * c)], 12), nearLeg = L0;
  form([body, neck], { fill: coat.fill, lw: LW(), sh: 0 }); clipTo([body, neck], () => { stroke([at(-0.10, -0.42), at(0.3, -0.52), at(0.7, -0.54), at(1.02, -0.40), at(1.14, -0.20)].map(pt), 0.62 * c * BK, C.belly, 0.4); }); overAll([body, neck], 0.13 * c * BK, coat.rim);
  limbD(nearLeg); const hc = pj(hc3); HP.pal = C; const inH = () => headIn(hc, R * BK, () => beastHead(HP, headSt(p, env, yaw, pit, R * BK, { jaw: p.purse > 0.05 ? 0 : p.jaw || 0, purse: p.purse || 0, hoot: clamp((p.jaw || 0) * 2.5), ear: 0, earFar: 0 })));
  const up = A0 && a.arms[0].wr[1] < a.arms[0].root[1] - 0.3 * c; if (up && p.vine) { limbD(A0); inH(); } else { inH(); limbD(A0); }
  if (a.fruit) fruitV2(a.fruit, 1, C); return wildClose();
}
function fruitV2(q, k, C) { const v = px2(q), r = 6.6 * k * BK; form([ell(v[0], v[1], r * 0.92, r)], { ...coatOf(C.fruit || '#f2a02c'), sh: r * 0.3, rw: 3, lw: LW() }); form([curve([[v[0], v[1] - r * 0.95, 1], [v[0] + r * 0.45, v[1] - r * 1.45], [v[0] + r * 1.2, v[1] - r * 1.35, 1], [v[0] + r * 0.6, v[1] - r * 0.95]])], { ...coatOf('#5fa04a'), sh: 3, rw: 2, lw: LW() * 0.8 }); }

// ---------- birds: a feather, a talon, a head with a beak
function feather2(a, b, w, col, o = {}) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, q = (u, v, k) => [a[0] + ux * d * u - uy * w * v, a[1] + uy * d * u + ux * w * v, k || 0], P = curve([q(0, -0.35), q(0.30, -0.95), q(0.74, -0.92), q(0.96, -0.40), q(1.0, 0.06, o.sharp ? 1 : 0), q(0.90, 0.62), q(0.62, 0.95), q(0.25, 0.85), q(0, 0.35)]); const k = coatOf(col); form([P], { ...k, sh: w * 0.45, rw: 2.6, lw: LW() * 0.92 }); if (o.tip) clipTo([P], () => { g.fillStyle = o.tip; const e = q(1.02, 0); g.fill(ell(e[0], e[1], d * 0.16, w * 1.3, Math.atan2(uy, ux))); }); stroke([q(0.10, 0), q(0.5, 0.04), q(0.88, 0)], LW() * 0.6, rgba(mulC(col, 0.45), 0.55), 0.1); return P; }
function birdFoot(f, r, o) {   // three toes forward, one back, each with a claw; f on the ground (or in the air), in space
  const col = coatOf(o.color), T = o.air ? [[-58, 1.0, 0.35], [-36, 1.15, 0], [-70, 0.95, -0.35], [-128, 0.7, 0]] : [[-4, 1.0, 0.62], [-3, 1.2, 0.02], [-4, 1.0, -0.58], [184, 0.72, 0.1]], k = o.open === undefined ? 1 : o.open;
  const toes = T.map(([a, l, v]) => { const A = (o.air ? lerp(-150, a, k) : a) * D, b = [f[0] + Math.cos(A) * l * r * 0.55, f[1] + Math.sin(A) * l * r * 0.55 + (o.air ? 0 : 0.20 * r), f[2] + v * r * 0.6], e = [f[0] + Math.cos(A) * l * r, f[1] + Math.sin(A) * l * r + (o.air ? -0.10 * r : 0.04 * r), f[2] + v * r], cA = A - (Math.cos(A) < 0 ? -1 : 1) * 0.9, cl = [e[0] + Math.cos(cA) * r * o.claw, Math.max(e[1] + Math.sin(cA) * r * o.claw, o.air ? -1e9 : -0.04 * r), e[2]]; return { d: pj(b)[2], P: sw([R4(f, r * 0.17), R4(b, r * 0.15), R4(e, r * 0.12)], 9), c: limb([[...pt(e), r * 0.115 * BK], [...pt(at3(e, cl, 0.6)), r * 0.08 * BK], [...pt(cl), r * 0.02 * BK]], 8) }; }).sort((x, y) => x.d - y.d);
  for (const t of toes) { inkFill([t.c], o.clawC || '#3a2a34', 1.3); form([t.P], { ...col, sh: r * 0.07 * BK, rw: 2.4, lw: LW() * 0.95 }); }
}
function birdHead(HP, st) {   // skull radius 100 px, as in beastHead
  const H = headFrame(st.yaw, st.pitch), { xy, on, tb, q } = H, C = HP.pal, lw = st.lw, coat = coatOf(HP.coat || C.head), S = [tb([[0, 0, 0, 1], [0.001, 0, 0, 1]], 2), ...(HP.skull || []).map(b => tb([b, [b[0] + 0.001, b[1], b[2], b[3]]], 2))], bk = Object.assign({ len: 0.9, w: 0.36, h: 0.34, u: -0.12 }, HP.beak), op = clamp(st.jaw);
  if (HP.flames) beFlames(H, HP.flames, st, lw); if (HP.crest) { const n = HP.crest.n || 3, P = [xy([0.30, 0.86, 0])]; for (let i = 0; i < n; i++) { const a = lerp(HP.crest.a0 || 66, HP.crest.a1 || 138, i / Math.max(1, n - 1)) * D, l = 1 + (HP.crest.len || 0.5) * (1 - 0.18 * i); P.push([...xy([Math.cos(a - 0.22) * l, Math.sin(a - 0.22) * l, -0.06]), 1], xy([Math.cos(a + 0.16) * 1.03, Math.sin(a + 0.16) * 1.03, -0.03])); } P.push(xy([-0.55, 0.45, 0]), xy([0.0, 0.5, 0])); form([curve(P)], { ...coatOf(HP.crest.color || HP.coat || C.head), sh: 8, rw: 3, lw }); }
  if (HP.ruff) for (const r of HP.ruff) form([ruffShape(H, r, st.sway || 0)], { ...coatOf(r.color || C.head), sh: 14, rw: 3.6, lw });
  const beakUp = () => { const u = bk.u, L = 0.88 + bk.len, up = bk.hook ? [[0.80, u + bk.h * 1.05, 0], [1.10, u + bk.h * 1.12, 0], [L - 0.10, u + bk.h * 0.72, 0], [L + 0.02, u - bk.h * 0.1, 0], [L - 0.06, u - bk.h * 1.25, 0, 1], [L - 0.24, u - bk.h * 0.42, 0]] : [[0.80, u + bk.h, 0], [L * 0.62 + 0.3, u + bk.h * 0.62, 0], [L, u - bk.h * 0.10, 0, 1]]; const near = [[0.94, u - bk.h * 0.20, -bk.w * 0.6], [0.78, u - bk.h * 0.12, -bk.w], [0.72, u + bk.h * 0.6, -bk.w * 0.8]], C2 = curve([...up, ...near].map(v => [...xy(v), v[3] || 0])); return C2; };
  const lowB = () => { const u = bk.u - bk.h * 0.15, a = -op * (bk.gape || 26) * D, L = 0.88 + bk.len * (bk.hook ? 0.70 : 0.82), r = (f, y, s) => { const x = f - 0.7, z = y - u; return xy([0.7 + x * Math.cos(a) - z * Math.sin(a), u + x * Math.sin(a) + z * Math.cos(a), s]); }; if (op > 0.08) { inkFill([curve([r(0.75, u + 0.03, -bk.w * 0.8), [...r(L, u, 0), 1], [...xy([0.88 + bk.len * 0.8, bk.u, 0]), 1], xy([0.78, bk.u, -bk.w * 0.8])])], '#7a2336', 1.2); } return curve([r(0.72, u, -bk.w * 0.95), [...r(L, u - 0.02, 0), 1], r(L * 0.7 + 0.2, u - bk.h * 0.55, 0), r(0.74, u - bk.h * 0.72, -bk.w * 0.5)]); };
  const low = () => HP.bill ? beBill(H, HP, st, 0) : form([lowB()], { ...coatOf(mulC(C.beak, 0.88)), sh: 5, rw: 2.6, lw }); if (op <= 0.08) low();
  form(S, { ...coat, sh: 20, rw: 4.4, lw }); const HPt = new Path2D(); S.forEach(v => HPt.addPath(v)); g.save(); g.clip(HPt);
  for (const m of HP.patches || []) { g.fillStyle = C[m.color] || m.color; g.fill(curve(m.pts.map(([lo, la, r, k]) => [...on(lo, la, r || 1), k || 0]))); } for (const m of HP.lines || []) for (const s of [-1, 1]) if (H.dep(m.pts[0][0] * s, m.pts[0][1]) > 0.02) stroke(m.pts.map(([lo, la]) => on(lo * s, la, 1.02)), (m.w || 0.08) * 100, C[m.color] || m.color, 0.1); if (HP.blush) for (const s of [1, -1]) if (H.dep(s * 52, -16) > 0.1) { const v = on(s * 52, -17); g.fillStyle = HP.blush; g.fill(ell(v[0], v[1], 15, 10)); } g.restore();
  const E = Object.assign({ lon: 38, lat: 8, w: 19, h: 22 }, HP.eyes), one = s => { const d = H.dep(E.lon * s, E.lat); if (d < (E.min || 0.12)) return; const v = q(H.surf(E.lon * s, E.lat, 0.99)), k = clamp(d * 1.12); eye([v[0], v[1]], E.w * k ** 0.8, E.h, { side: s, dir: 1, plain: 1, blink: clamp(st.blink), wide: st.wide || 0, look: [0.18, 0], iris: E.iris || 1.2, pupil: E.pupil || 0.6, c1: E.c[0], c2: E.c[1], c3: E.c[2] }); if (E.brow) { const y = E.lat + 22, pts = [on(s * (E.lon - 30), y - 14, 1.10), on(s * E.lon, y - 3, 1.12), on(s * (E.lon + 26), y + 4, 1.08)]; stroke(pts, E.brow * 1.7, INK, 0.25); stroke(pts, E.brow, E.browC || C.browC || coat.fill, 0.25); } };
  one(1); if (op > 0.08) low(); if (HP.bill) beBill(H, HP, st, 1); else { const bu = beakUp(); form([bu], { ...coatOf(C.beak), sh: 9, rw: 3.4, lw }); } if (bk.hook) { const v = xy([1.02, bk.u + bk.h * 0.50, -bk.w * 0.55]); g.fillStyle = 'rgba(70,20,30,.75)'; g.fill(ell(v[0], v[1], 5.5, 3.4, -0.3)); } one(-1);
}
const WINGD = q => px2(q);
function drawEagle(spec, p, a, env = {}) {   // a: { at, bd, bl, near, far, hip, foot, leg, tail:[[a,b]..], NC, ha, head }
  const gy = (p.alt || 0) - 0.03 * a.bd, rise = (Q, step) => Q.map(([q, e], i) => { const f = gy - Math.abs(i - (Q.length - 1) / 2) * step; if (e[1] <= f) return [q, e]; const d = Math.hypot(e[0] - q[0], e[1] - q[1]), h = Math.min(f - q[1], d), dx = Math.sqrt(Math.max(0, d * d - h * h)); return [q, [q[0] + (e[0] < q[0] ? -dx : dx), q[1] + h]]; });   // on the ground, feathers lie along it and never go through
  a = { ...a, tail: rise(a.tail, 1.2), near: { ...a.near, prim: rise(a.near.prim, 1.5), sec: rise(a.near.sec, 1.5) }, far: { ...a.far, prim: rise(a.far.prim, 1.5), sec: rise(a.far.sec, 1.5) } };
  const V = spec.v2, C = V.palette, bd = a.bd, air = clamp(1 - p.legK); wildOpen(spec, p, env, V.line || 0.80); const coat = coatOf(C.coat, V.tint), farC = coatOf(mulC(C.coat, 0.82)), line = inkOf(C.coat);
  const wing = (W, far) => { const f1 = far ? mulC(C.flight, 0.86) : C.flight, f2 = far ? mulC(C.second, 0.86) : C.second, k = far ? farC : coat; for (let i = W.sec.length - 1; i >= 0; i--) feather2(WINGD(W.sec[i][0]), WINGD(W.sec[i][1]), a.sw * 0.21 * BK, f2, { tip: far ? 0 : C.band }); for (let i = W.prim.length - 1; i >= 0; i--) feather2(WINGD(W.prim[i][0]), WINGD(W.prim[i][1]), a.pw * 0.115 * BK, f1, V.primTip ? { tip: far ? mulC(V.primTip, 0.86) : V.primTip } : undefined);
    const L2 = (q, r, u) => [lerp(q[0], r[0], u), lerp(q[1], r[1], u)], edge = [...W.prim.slice(1, 5).map(q => L2(q[0], q[1], 0.34)), ...W.sec.map(q => L2(q[0], q[1], 0.46))].map(WINGD), top = [W.S, W.E, W.W, L2(W.W, W.T, 0.75)].map(WINGD), sc = []; edge.forEach((q, i) => { sc.push([q[0], q[1], 0]); const n = edge[i + 1]; if (n) { const m = L2(q, n, 0.5), t = L2(m, L2(WINGD(W.W), WINGD(W.E), 0.5), 0.10); sc.push([t[0], t[1], 1]); } }); const cov = curve([...top, ...sc]); form([cov], { ...k, sh: 0.18 * bd * BK, rw: 3.6, lw: LW() });
    clipTo([cov], () => { const M = L2(WINGD(W.W), WINGD(W.E), 0.5); edge.forEach((q, i) => { const n = edge[i + 1]; if (!n) return; for (const u of [0.34, 0.64]) { const x = L2(q, M, u), y = L2(n, M, u), d = L2(L2(x, y, 0.5), M, -0.16); stroke([x, d, y], LW() * 0.95, line, 0.1); } }); }); };
  const leg = far => { const z = (far ? -1 : 1) * 0.24 * bd, hip = up3(a.hip, z), f = [a.foot[0] + (far ? 3 : 0), -a.foot[1], z], kn = up3(a.knee(a.foot), z), k = far ? farC : coat, r = 0.30 * a.leg, on = p.legK > 0.6; const an = [f[0], f[1] + (on ? 0.12 * r : 0), f[2]]; form([sw([R4(at3(kn, an, 0.25), 0.085 * bd), R4(an, 0.075 * bd)], 8)], { ...coatOf(far ? mulC(C.beak, 0.84) : C.beak), sh: 4, rw: 2.6, lw: LW() }); birdFoot(an, r * 1.15, { color: far ? mulC(C.beak, 0.84) : C.beak, claw: 0.36, air: !on, open: Math.max(p.toes, p.reach) }); const T = [R4(hip, 0.30 * bd), R4(kn, 0.20 * bd), R4(at3(kn, an, 0.38), 0.11 * bd)], P = sw(T, 14); form([P], { ...k, sh: 0.08 * bd * BK, rw: 3, lw: LW() }); };
  const at = (s, h) => up3(a.at(s, h)), body = sw([R4(at(-0.44, 0.02), 0.20 * bd), R4(at(-0.20, -0.02), 0.40 * bd), R4(at(0.14, 0.0), 0.50 * bd), R4(at(0.42, 0.06), 0.42 * bd)], 30);
  wing(a.far, 1); leg(1); if (V.plumes) bePlumes(V.plumes, a, p, env); for (const i of [0, 1, 3, 4, 2]) feather2(WINGD(a.tail[i][0]), WINGD(a.tail[i][1]), a.tw * 0.16 * BK, i < 2 ? mulC(C.tail, 0.9) : C.tail);
  const HP = V.head, R = (HP.R || 0.62) * a.head, yaw = clamp((HP.yaw || 40) - (p.glance || 0), -20, 82) * (1 - (env.viewHead || 0)), pit = a.ha + (HP.pitch || 0), H0 = headFrame(yaw, pit, 0), hq = H0.q([0.42, 0.42, 0]), nc = up3(a.NC), hc = [nc[0] + hq[0] / 100 * R, nc[1] - hq[1] / 100 * R, 0], neck = sw([R4(at(0.36, 0.08), 0.40 * bd), R4(at3(at(0.42, 0.1), hc, 0.65), 0.86 * R)], 14);
  form([body], { fill: coat.fill, lw: LW(), sh: 0 }); clipTo([body], () => { for (const [s, h] of [[0.30, -0.22], [0.10, -0.34], [0.12, -0.10], [-0.10, -0.24], [-0.06, 0.02], [-0.26, -0.10]]) { const q = pt(at(s, h)), r = 0.13 * bd * BK; stroke([[q[0] - r, q[1] - r * 0.3], [q[0], q[1] + r * 0.6], [q[0] + r, q[1] - r * 0.3]], LW() * 0.95, line, 0.1); } }); overAll([body], 0.16 * bd * BK, coat.rim);
  leg(0); const hd = coatOf(C.head, { shade: V.headShade || '#c79ab0' }), nk = pj(at3(at(0.40, 0.08), hc, 0.25)), ax2 = sub(hc, at(0.40, 0.08)), aa = Math.atan2(-ax2[1], ax2[0]), rr = 0.50 * bd * BK, col = []; const nn = 7; for (let i = 0; i <= nn; i++) { const t = lerp(-1.0, 1.0, i / nn), x = -0.42 * (1 - t * t * 0.4), P2q = (u, v) => [nk[0] + Math.cos(aa) * u * rr - Math.sin(aa) * v * rr, nk[1] + Math.sin(aa) * u * rr + Math.cos(aa) * v * rr]; col.push([...P2q(x - 0.30, t * 0.98), 1]); if (i < nn) col.push([...P2q(x + 0.04, (t + 1 / nn) * 0.96), 0]); }
  const cape = curve([...col, ...[[0.72, 0.62], [0.95, 0.1], [0.72, -0.62]].map(([u, v]) => [nk[0] + Math.cos(aa) * u * rr - Math.sin(aa) * v * rr, nk[1] + Math.sin(aa) * u * rr + Math.cos(aa) * v * rr])]); form([cape, neck], { ...hd, sh: 0.13 * bd * BK, rw: 3.6, lw: LW() });
  HP.pal = C; headIn(pj(hc), R * BK, () => birdHead(HP, headSt(p, env, yaw, pit, R * BK, { jaw: p.beak || 0 }))); wing(a.near, 0); return wildClose();
}

// ---------- the songbird: a round ball with a big head; the numbers are those of extras/puppets/bird.js
function drawSong(spec, p, env = {}) {
  const V = spec.v2, C = V.palette; wildOpen(spec, p, env, V.line || 0.60); const coat = coatOf(C.coat, V.tint), sq = p.sq || 0, ca = Math.cos(-(p.tilt || 0) * D), sa = Math.sin(-(p.tilt || 0) * D);
  const X = (x, y, z = 0) => { const a = x, b = y - 18, u = a * ca - b * sa, v = a * sa + b * ca + 18; return [u * (1 + 0.6 * sq), v * (1 - sq) + p.lift, z]; }, tl = -(p.tilt || 0);
  const ax = [[-13, 17, 5.5], [-6, 18.5, 10.5], [2, 20, 13], [7, 22.5, 12]].map(([x, y, r]) => R4(X(x, y), r)), body = sw(ax, 26), belly = p.lift - 2;
  const leg = far => { const d = far ? -1 : 1, hip = X(1.5, 10, d * 4), back = p.tuck, f = [lerp(d * 1.0 + 1, hip[0] - 7, back), lerp(Math.max(0, p.lift), hip[1] - 4.5, back), d * 4.4], air = p.lift > 1.5 || back > 0.2, c = far ? mulC(C.leg, 0.84) : C.leg; form([sw([R4(hip, 2.0), R4(at3(hip, f, 0.5), 1.15), R4([f[0], f[1] + 0.8, f[2]], 1.05)], 8)], { ...coatOf(c), sh: 2, rw: 2, lw: LW() }); birdFoot([f[0], f[1] + 0.9, f[2]], 6.4, { color: c, claw: 0.22, air, open: 1 - back * 0.7 }); };
  const wing = far => { const k = far ? 0.85 : 1, c1 = far ? mulC(C.wing, 0.84) : C.wing, c2 = far ? mulC(C.flight, 0.86) : C.flight, sp = p.spread, S = X(far ? 7 : 3, 25.5, far ? -5 : 7), A = (180 - (p.wing * k - 4) + (sp > 0.1 ? 0 : 8)) * D + tl * D, dir = [Math.cos(A), Math.sin(A)], len = 21 + 18 * sp, arm = len * 0.52, W = [S[0] + dir[0] * arm, S[1] + dir[1] * arm, S[2]], tip = q => pt(q), n = 5;
    const fs = []; for (let i = 0; i < 4; i++) { const u = i / 4, r = at3(S, W, 0.25 + 0.75 * u), a2 = A + lerp(10, 62, sp) * D * (1 - 0.55 * u); fs.push([r, [r[0] + Math.cos(a2) * len * 0.50, r[1] + Math.sin(a2) * len * 0.50, r[2]], 1]); } for (let i = 0; i < n; i++) { const u = i / (n - 1), a2 = A + (1 - u) * lerp(8, 38, sp) * D, r = at3(S, W, 0.96); fs.push([r, [r[0] + Math.cos(a2) * len * lerp(0.46, 0.62, u), r[1] + Math.sin(a2) * len * lerp(0.46, 0.62, u), r[2]], 0]); }
    for (const [a, b, s] of fs) feather2(tip(a), tip(b), (s ? 3.6 : 2.7) * BK, s ? c1 : c2, { tip: s && !far ? C.bar : 0 }); const ar = limb([[...tip(S), 5.6 * BK], [...tip(at3(S, W, 0.55)), 4.8 * BK], [...tip(W), 3.0 * BK]], 14); form([ar], { ...coatOf(far ? mulC(C.coat, 0.84) : C.coat, V.tint), sh: 2.2 * BK, rw: 3, lw: LW() }); };
  wing(1); const tb0 = X(-15, 18.5), tA = (188 - (p.tail || 0)) * D + tl * D; for (const i of [-1, 1, 0]) { const a2 = tA + i * (0.10 + 0.10 * p.spread); feather2(pt(tb0), pt([tb0[0] + Math.cos(a2) * 21, tb0[1] + Math.sin(a2) * 21, 0]), 3.3 * BK, i ? mulC(C.flight, 0.92) : C.flight); }
  leg(1); leg(0); const HP = V.head, R = HP.R || 12.6, h0 = X(12, 33.5), hc = [h0[0], h0[1] - (p.head || 0), 0], neck = sw([R4(X(6, 24), 11), R4(at3(X(6, 24), hc, 0.75), R * 0.86)], 10);
  form([body, neck], { fill: coat.fill, lw: LW(), sh: 0 }); clipTo([body, neck], () => { stroke([X(-8, 7), X(2, 7), X(12, 12)].map(pt), 9 * BK, C.belly, 0.5); g.fillStyle = C.breast; g.fill(curve([X(17, 34), X(22, 24), X(17, 12), X(7, 9), X(4, 15), X(8, 23), X(9, 31)].map(pt))); }); overAll([body, neck], 3.6 * BK, coat.rim, undefined, undefined, 3.4);
  HP.pal = C; const yaw = clamp((HP.yaw || 36) - (p.headTilt || 0) * 0.8 - (p.glance || 0), -20, 80) * (1 - (env.viewHead || 0)), pit = (HP.pitch || 0) - (p.tilt || 0) * 0.55 - (p.headTilt || 0) * 0.35; headIn(pj(hc), R * BK, () => birdHead(HP, headSt(p, env, yaw, pit, R * BK, { jaw: p.beak || 0 }))); wing(0); return wildClose();
}

// ---------- the frog. a: { bp(q) body point, H, S, L, FAR, eye }
function drawFrog(spec, p, a, env = {}) {
  const V = spec.v2, C = V.palette, L = a.L; wildOpen(spec, p, env, V.line || 0.62); const coat = coatOf(C.coat, V.tint), farC = coatOf(mulC(C.coat, 0.84)), line = inkOf(C.coat), P3 = (q, z = 0) => [q[0], q[1], z], bp = (x, y, z = 0) => P3(a.bp([x, y]), z);
  const R0 = r => r * L, zF = 0.20 * L, toes = (base, tip, n, spread, l, r, z, col, web, far) => { const a0 = Math.atan2(tip[1] - base[1], tip[0] - base[0]), T = []; for (let i = 0; i < n; i++) { const A = a0 + spread * (i - (n - 1) / 2) * D * 0.55, v = (i - (n - 1) / 2) * l * 0.24, b = [base[0] + Math.cos(A) * l * 0.5, Math.max(base[1] + Math.sin(A) * l * 0.5 + l * 0.05, r), z + v * 0.6], e = [base[0] + Math.cos(A) * l, Math.max(base[1] + Math.sin(A) * l, r), z + v]; T.push([R4(P3(base, z), r * 1.15), R4(b, r * 0.92), R4(e, r * 0.90), R4(e, r * 1.55)]); } T.sort((x, y) => pj(x[1])[2] - pj(y[1])[2]); if (web) { const w = curve([pt(T[0][0]), ...T.slice().sort((x, y) => pj(x[2])[0] - pj(y[2])[0]).map(t => pt(at3(t[0], t[2], 0.78)))]); inkFill([w], far ? mulC(web, 0.86) : web, 1.2); } for (const t of T) form([sw(t.slice(0, 3), 8), sw([t[3], R4(add(t[3].slice(0, 3), [0.02, 0, 0]), t[3][3])], 2)], { ...col, sh: r * 0.5 * BK, rw: 2.4, lw: LW() * 0.95 }); };
  const hind = far => { const j = far ? p.hindFar : p.hind, z = (far ? -1 : 1) * zF, o = far ? a.FAR : [0, 0], s = q => [q[0] + o[0] * 0.3, Math.max(q[1] + o[1] * 0.3, 0)], hip = P3(s(a.H), z * 0.8), kn = P3(s(j[0]), z * 1.5), an = P3(s(j[1]), z * 1.3), toe = s(j[2]), mid = at3(an, P3(toe, z * 1.3), 0.52), k = far ? farC : coat; an[1] = Math.max(an[1], R0(0.055)); mid[1] = Math.max(mid[1], R0(0.04)); toes(mid, toe, 4, 26, R0(0.36), R0(0.022), z * 1.3, k, C.web, far); const lower = sw([R4(an, R0(0.052)), R4(mid, R0(0.045))], 8), shin = sw([R4(kn, R0(0.082)), R4(at3(kn, an, 0.35), R0(0.078)), R4(an, R0(0.05))], 14), thigh = sw([R4(hip, R0(0.155)), R4(at3(hip, kn, 0.45), R0(0.135)), R4(kn, R0(0.082))], 18); form([lower], { ...k, sh: R0(0.03) * BK, rw: 2.8, lw: LW() }); const seg = (P, A, B) => { form([P], { ...k, sh: R0(0.055) * BK, rw: 3, lw: LW() }); clipTo([P], () => { for (const u of [0.38, 0.68]) { const q = at3(A, B, u), w = R0(0.075) * BK, v = pt(q), t = Math.atan2(-(B[1] - A[1]), B[0] - A[0]) + Math.PI / 2; g.fillStyle = far ? mulC(C.mark, 0.86) : C.mark; g.fill(ell(v[0] - Math.cos(t) * w * 1.1 * Math.sign(Math.sin(t) || 1), v[1] - Math.sin(t) * w * 1.1 * Math.sign(Math.sin(t) || 1), w * 0.95, w * 0.48, t)); } }); }; seg(shin, kn, an); seg(thigh, hip, kn); };
  const front = far => { const j = far ? p.frontFar : p.front, z = (far ? -1 : 1) * zF, o = far ? a.FAR : [0, 0], s = q => [q[0] + o[0], Math.max(q[1] + o[1] * 0.3, 0)], sh = P3(s(a.S), z * 0.8), el = P3(s(j[0]), z * 1.2), wr = P3(s(j[1]), z * 1.15), k = far ? farC : coat; wr[1] = Math.max(wr[1], R0(0.03)); toes(wr, s(j[2]), 4, 46, R0(0.175), R0(0.020), z * 1.15, k, 0, far); form([sw([R4(sh, R0(0.085)), R4(el, R0(0.062)), R4(wr, R0(0.045))], 16)], { ...k, sh: R0(0.04) * BK, rw: 2.8, lw: LW() }); };
  const bulge = far => sw([R4(bp(0.58, 0.20, (far ? -1 : 1) * 0.13 * L), R0(0.118)), R4(bp(0.585, 0.205, (far ? -1 : 1) * 0.13 * L), R0(0.118))], 2);
  const eyeAt = far => { const v = pt(bp(0.60, 0.215, (far ? -1 : 1) * 0.135 * L)), r = R0(0.092) * BK; g.save(); g.translate(v[0], v[1]); g.rotate(-(p.psi || 0) * 0.3 * D); eye([0, 0], r * (far ? 0.80 : 0.96), r, { side: far ? 1 : -1, dir: 1, plain: 1, blink: clamp(p.blink || 0), wide: 0, look: [clamp((p.eye || [0, 0])[0], -1, 1) * 0.5 + 0.2, -clamp((p.eye || [0, 0])[1], -1, 1) * 0.4], iris: 1.22, pupil: 0.44, slit: 1.75, c1: C.eye[0], c2: C.eye[1], c3: C.eye[2] }); g.restore(); };
  hind(1); front(1); const jaw = p.jaw || 0, chin = [R4(bp(0.36, -0.03), R0(0.135)), R4(bp(0.62, -0.045 - 0.03 * jaw), R0(0.10)), R4(bp(0.80, -0.03 - 0.13 * jaw), R0(0.048))], sac = p.sac > 0.02 && sw([R4(bp(0.60, -0.10 - 0.07 * p.sac), R0(0.06 + 0.13 * p.sac)), R4(bp(0.62, -0.11 - 0.08 * p.sac), R0(0.06 + 0.13 * p.sac))], 3), bel = coatOf(C.belly, { shade: '#c79ab0' });
  if (jaw > 0.04) inkFill([sw([R4(bp(0.5, 0.0), R0(0.11)), R4(bp(0.78, -0.02 - 0.05 * jaw), R0(0.07))], 8)], '#8a2740'); if (sac) form([sac], { ...bel, sh: R0(0.05) * BK, rw: 3, lw: LW() }); form([sw(chin, 14)], { ...bel, sh: R0(0.04) * BK, rw: 3, lw: LW() });
  if (p.tg && p.tg[2] > 0.02) { const t = P3([p.tg[0], p.tg[1]]); form([limb([[...pt(bp(0.60, -0.02)), R0(0.03) * BK], [...pt(at3(bp(0.60, -0.02), t, 0.6)), R0(0.022) * BK], [...pt(t), R0(0.05) * BK]], 14)], { ...coatOf(C.tongue), sh: 3, rw: 2.6, lw: LW() * 0.9 }); }
  const bul = [bulge(1), bulge(0)], body = sw([R4(bp(-0.06, 0.03), R0(0.125)), R4(bp(0.16, 0.055), R0(0.185)), R4(bp(0.42, 0.075), R0(0.185)), R4(bp(0.64, 0.075), R0(0.135)), R4(bp(0.79, 0.045), R0(0.075))], 34), all = [body, ...bul]; form(all, { fill: coat.fill, lw: LW(), sh: 0 });
  clipTo([body], () => { stroke([bp(-0.08, -0.09), bp(0.18, -0.13), bp(0.42, -0.11), bp(0.52, -0.08)].map(pt), R0(0.17) * BK, C.belly, 0.5); for (const [x, y, r] of V.spots || [[0.02, 0.16, 0.05], [0.20, 0.20, 0.06], [0.12, 0.08, 0.035], [0.38, 0.22, 0.045], [0.30, 0.09, 0.04], [-0.10, 0.07, 0.03]]) { const v = pt(bp(x, y, 0.05 * L)); g.fillStyle = C.mark; g.fill(ell(v[0], v[1], r * L * BK * 1.2, r * L * BK * 0.9, -(p.psi || 0) * D)); } if (C.stripe) stroke([bp(0.52, 0.115, 0.12 * L), bp(0.38, 0.12, 0.14 * L), bp(0.18, 0.09, 0.16 * L), bp(0.02, 0.03, 0.16 * L)].map(pt), R0(0.045) * BK, C.stripe, 0.15); }); overAll(all, R0(0.075) * BK, coat.rim, undefined, undefined, 3.6);
  stroke([bp(0.855, 0.015, 0), bp(0.76, -0.035 , 0.06 * L), bp(0.58, -0.035, 0.12 * L), bp(0.47, 0.025, 0.14 * L)].map(pt), LW() * 1.25, INK, 0.1); { const v = pt(bp(0.80, 0.085, 0.03 * L)); g.fillStyle = line; g.fill(ell(v[0], v[1], R0(0.012) * BK, R0(0.009) * BK)); const q = pt(bp(0.66, 0.03, 0.12 * L)); g.fillStyle = 'rgba(240,120,110,.45)'; g.fill(ell(q[0], q[1], R0(0.045) * BK, R0(0.028) * BK)); }
  eyeAt(1); eyeAt(0); hind(0); front(0); return wildClose();
}

// ---------- the snake: one long tapering body whose loops cross in depth, saddles that travel with it, a real head
function drawSnake(spec, B, p, env = {}) {
  const V = spec.v2, C = V.palette, P = p.pts, n = Math.floor(P.length / 6), ds = B.length / (n - 1); wildOpen(spec, p, env, V.line || 0.72); const coat = coatOf(C.coat, V.tint), shadeC = mixC(mulC(C.coat, 0.88), '#a04a50', 0.22), fat = V.fat || 1.25;
  const S = []; for (let i = 0; i < n; i++) { const a = [P[6 * Math.max(0, i - 1)], P[6 * Math.max(0, i - 1) + 1]], b = [P[6 * Math.min(n - 1, i + 1)], P[6 * Math.min(n - 1, i + 1) + 1]]; let tx = a[0] - b[0], ty = a[1] - b[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l; let nx = ty, ny = -tx; if (nx * P[6 * i + 4] + ny * P[6 * i + 5] < 0) { nx = -nx; ny = -ny; } const w = P[6 * i + 3] / 2 * fat, lift = (P[6 * i + 3] / 2) * (fat - 1); S.push({ c: [P[6 * i], P[6 * i + 1] - lift], n: [nx, ny], w, d: P[6 * i + 2] }); }
  const at = (x, k) => { const j = clamp(Math.floor(x), 0, n - 2), v = clamp(x - j), a = S[j], b = S[j + 1], q = s => [(s.c[0] + s.n[0] * s.w * k) * BK, (s.c[1] + s.n[1] * s.w * k) * BK], A = q(a), Bq = q(b); return [lerp(A[0], Bq[0], v), lerp(A[1], Bq[1], v)]; }, hl = (V.headLen || 1.35) * B.head, i0 = Math.max(1, Math.round(0.34 * hl / ds)), strip = (a, b, k0, k1, m = 8) => { const o = []; for (let i = 0; i <= m; i++) o.push(at(lerp(a, b, i / m), typeof k0 === 'function' ? k0(i / m) : k0)); for (let i = m; i >= 0; i--) o.push(at(lerp(a, b, i / m), typeof k1 === 'function' ? k1(i / m) : k1)); return o; };
  const poly = q => { const R = new Path2D(); q.forEach((v, i) => { box(R, v[0], v[1]); i ? R.lineTo(v[0], v[1]) : R.moveTo(v[0], v[1]); }); R.closePath(); return R; }, open = (a, b, k, m = 10) => { const R = new Path2D(); for (let i = 0; i <= m; i++) { const v = at(lerp(a, b, i / m), k); box(R, v[0], v[1]); i ? R.lineTo(v[0], v[1]) : R.moveTo(v[0], v[1]); } return R; };
  const chunks = [], CH = 3; for (let a = i0; a < n - 1; a += CH) { const b = Math.min(n - 1, a + CH); let d = 0; for (let i = a; i <= b; i++) d += S[i].d; chunks.push({ a, b, d: d / (b - a + 1) }); } const headC = chunks[0], ord = chunks.slice().sort((x, y) => y.d - x.d), pat = V.pattern, every = pat.every * B.length / ds, from = pat.from * B.length / ds;
  g.lineCap = 'round';
  for (const c of ord) { const a = Math.max(i0, c.a - 0.6), b = Math.min(n - 1, c.b + 0.6), ball = i => { const q = at(i, 0); return ell(q[0], q[1], S[Math.round(clamp(i, 0, n - 1))].w * BK, S[Math.round(clamp(i, 0, n - 1))].w * BK); };
    g.strokeStyle = INK; g.lineWidth = LW() * 1.9; g.stroke(open(c.a, c.b, 1)); g.stroke(open(c.a, c.b, -1)); if (c.b === n - 1) { g.strokeStyle = INK; g.stroke(ball(n - 1)); } g.fillStyle = coat.fill; g.fill(poly(strip(a, b, 1, -1))); g.fill(ball(c.a)); g.fill(ball(c.b)); { const ex = S[Math.round(c.a)].w / ds + 0.6; c.A = Math.max(i0, c.a - ex); c.B = Math.min(n - 1, c.b + ex); }
    g.fillStyle = shadeC; g.fill(poly(strip(c.A, c.B, -0.18, -1))); g.fillStyle = C.belly; g.fill(poly(strip(c.A, c.B, -0.56, -1))); for (let i = Math.ceil(c.A); i < c.B; i++) { const q0 = at(i, -0.60), q1 = at(i + 0.25, -0.98); stroke([q0, [(q0[0] + q1[0]) / 2, (q0[1] + q1[1]) / 2], q1], LW() * 0.7, 'rgba(120,60,90,.4)', 0.3); }
    for (let m = from, k = 0; m < n - 2; m += every, k++) { const h = pat.width * every * 0.5; if (m + h * 1.3 < c.A || m - h * 1.3 > c.B) continue; const A = Math.max(c.A, m - h * 1.25), Z = Math.min(c.B, m + h * 1.25), dep = u => { const x = clamp(1 - Math.abs(lerp(A, Z, u) - m) / (h * 1.25)); return 1 - 1.12 * Math.pow(x, 0.62); }, A2 = Math.max(c.A, m - h), Z2 = Math.min(c.B, m + h), dep2 = u => { const x = clamp(1 - Math.abs(lerp(A2, Z2, u) - m) / h); return 1 - 0.86 * Math.pow(x, 0.62); }; if (Z > A) { g.fillStyle = C.edge; g.fill(poly(strip(A, Z, 1, dep))); } if (Z2 > A2) { g.fillStyle = C.mark; g.fill(poly(strip(A2, Z2, 1, dep2))); } }
    g.strokeStyle = rgba(coat.rim, 0.75); g.lineWidth = LW() * 0.8; g.stroke(open(a, b, 0.80)); if (c === headC) head(); }
  function head() { const hd = p.hd || [1, 0], fl = hd[0] < 0 ? -1 : 1, ang = Math.atan2(-hd[1], hd[0] * fl) / D, HP = V.head, R = 0.5 * hl * BK * 0.86, bq = at(i0 + 0.2, 0); HP.pal = C; g.save(); g.translate(bq[0], Math.min(bq[1], -0.60 * R)); g.scale(fl * (p.fore ? lerp(1, p.fore, 0.5) : 1), 1); const pit = ang + p.pitch, yaw = HP.yaw || 52, H = headFrame(yaw, pit), k = R / 100, sh = H.xy([0.72, 0.04, 0]); g.translate(sh[0] * k, sh[1] * k); g.scale(k, k); const st = headSt(p, env, yaw, pit, R, { jaw: p.jaw || 0 });
    if (p.tongue > 0.03) { const L = 1.5 * p.tongue, w = (p.flutter || 0) * D, mz = HP.muzzle, q = (f, u, s = 0) => H.xy([mz.len - 0.1 + f, mz.u1 - 0.16 + u, s]), a = q(0, 0), b = q(L * 0.55, -0.06 + Math.sin(w) * 0.12), c = q(L, Math.sin(w) * 0.42), e1 = q(L + 0.42, Math.sin(w) * 0.5 + 0.20), e2 = q(L + 0.42, Math.sin(w) * 0.5 - 0.18); for (const [W, col] of [[13, INK], [8, C.tongue]]) { g.strokeStyle = col; g.lineWidth = W; g.lineJoin = 'round'; g.stroke(curve([a, b, c, e1], false)); g.stroke(curve([a, b, c, e2], false)); } }
    beastHead(HP, st); g.restore(); }
  return wildClose();
}
const drawFruit = (spec, q, k, env = {}) => { wildOpen(spec, q, env, spec.v2.line || 0.78); fruitV2(q, k, spec.v2.palette); return wildClose(); };
return { kit: { wildOpen, wildClose, overAll, inkFill, clipTo, headIn, headSt, feather2, birdHead }, fruit: drawFruit, elephant: drawElephant, monkey: drawMonkey, eagle: drawEagle, song: drawSong, frog: drawFrog, snake: drawSnake };
})();
// ===== 9-beings.js =====
// Parts for made-up and unusual animals: wings, back spikes, special horns, gills, flowing hair (used by 8-beast.js), and the two-legged body
// (T. rex, penguin, duck; the motion is src/biped.js). Every part runs only when its field is in the animal's file. Fields: docs/ANIMALS-V2.md.
const beHair = (rows, cols, sh, lw) => rows.forEach((P, i) => form([curve(P)], { ...coatOf(cols[i % cols.length], { rim: '#fffaf4' }), sh, rw: 2.8, lw }));
// one lock of hair in drawing px: from a to b along a wave; w is its width at the root
function beLock(a, b, w, bow, wave) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, L = [], R = [];
  for (let i = 0; i <= 5; i++) { const u = i / 5, o = bow * Math.sin(Math.PI * u) + wave * Math.sin(Math.PI * 2 * u), k = w * (0.5 + 0.5 * Math.sin(Math.PI * clamp(0.18 + 0.82 * u))) * (1 - u ** 3), x = a[0] + dx * u + nx * o, y = a[1] + dy * u + ny * o; if (i === 5) { L.push([x, y, 1]); continue; } L.push([x + nx * k, y + ny * k]); R.unshift([x - nx * k, y - ny * k]); }
  return [...L, ...R];
}

// ---------- on the head (called by beastHead)
EARS.fin = { out: [[-0.10, -0.50], [0.36, -0.82], [1.0, -0.72, 1], [0.70, -0.26], [0.94, 0.12, 1], [0.56, 0.30], [0.62, 0.78, 1], [0.16, 0.60], [-0.10, 0.36]], inn: [[0.06, -0.28], [0.40, -0.52], [0.78, -0.52, 1], [0.52, -0.12], [0.66, 0.10, 1], [0.36, 0.20], [0.08, 0.20]] };
function beHorn(H, o, C, lw, side) {   // type: 'spiral' (one, on the forehead), 'sweep' (a pair, back and up), 'nub' (two buds)
  const col = coatOf(o.color || C.horn || '#f2d79a', { shade: o.shade || '#b98a6a' }), z = o.size || 1, one = o.type === 'spiral'; if (one && side > 0) return;
  const s = one ? 0 : side, B = H.surf(s * (o.lon === undefined ? 48 : o.lon), o.lat === undefined ? 56 : o.lat, 0.90), P = (f, u, d, r) => [B[0] + f * z, B[1] + u * z, B[2] + s * d * z, r * z];
  const T = one ? [P(-0.02, -0.06, 0, 0.17), P(0.24, 0.52, 0, 0.115), P(0.50, 1.12, 0, 0.055), P(0.62, 1.42, 0, 0.012)] : o.type === 'nub' ? [P(0, 0, 0, 0.15), P(-0.08, 0.20, 0.06, 0.12), P(-0.10, 0.36, 0.08, 0.07)] : [P(0.04, -0.04, 0, 0.19), P(-0.34, 0.26, 0.10, 0.165), P(-0.82, 0.44, 0.20, 0.12), P(-1.22, 0.78, 0.22, 0.066), P(-1.34, 1.12, 0.18, 0.016)];
  const horn = H.tb(T, 24); form([horn], { ...col, sh: 7, rw: 3.4, lw }); if (o.type === 'nub') return;
  g.save(); g.clip(horn); const S = sample(T, 24), n = one ? 7 : 6; for (let i = 1; i <= n; i++) { const k = Math.round(i / (n + 1) * 22), q = H.xy(S[k]), e = H.xy(S[k + 1]), d = Math.hypot(e[0] - q[0], e[1] - q[1]) || 1, ux = (e[0] - q[0]) / d, uy = (e[1] - q[1]) / d, w = S[k][3] * 112, sl = one ? w * 0.55 : 0; stroke([[q[0] - uy * w - ux * sl, q[1] + ux * w - uy * sl], [q[0] - ux * w * 0.35, q[1] - uy * w * 0.35], [q[0] + uy * w + ux * sl, q[1] - ux * w + uy * sl]], one ? 5.5 : 4.5, o.line || 'rgba(130,70,70,.6)', 0.2); } g.restore();
}
function beGills(H, o, C, lw, side, st) {   // three feathery stalks behind each cheek
  const col = side > 0 ? mulC(o.color, 0.88) : o.color, n = 3;
  for (const i of side > 0 ? [2, 1, 0] : [2, 0, 1]) {
    const B = H.surf(side * (o.lon || 96), [40, 12, -16][i], 0.90), z = (o.len || 1) * [0.98, 1.06, 0.84][i], sw2 = 0.06 * Math.sin((st.t || 0) * 2.1 + i * 1.3) - 0.10 * (st.sway || 0), up = [0.98, 0.42, -0.14][i], A = u => [B[0] - (0.42 * u + 0.16 * u * u) * z, B[1] + (up * u + 0.16 * u * u + sw2 * u * u) * z, B[2] + side * (0.62 * u) * z];
    const pts = [...Array(9)].map((_, k) => H.xy(A(k / 8))), L = [], R = []; for (let k = 0; k <= 8; k++) { const a = pts[Math.max(0, k - 1)], b = pts[Math.min(8, k + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, u = k / 8, tip = k % 2, w = (tip ? 27 : 12) * (0.55 + 0.6 * Math.sin(Math.PI * clamp(0.1 + 0.8 * u))) * z, fw = tip ? 13 * z : 0, q = pts[k]; if (k === 8) { L.push([q[0] + (b[0] - a[0]) / d * 20 * z, q[1] + (b[1] - a[1]) / d * 20 * z, 1]); continue; } L.push([q[0] + nx * w + (b[0] - a[0]) / d * fw, q[1] + ny * w + (b[1] - a[1]) / d * fw, tip]); R.unshift([q[0] - nx * w + (b[0] - a[0]) / d * fw, q[1] - ny * w + (b[1] - a[1]) / d * fw, tip]); }
    form([curve([...L, ...R])], { ...coatOf(col), sh: 7, rw: 3, lw }); stroke(pts.slice(0, 8), 15, side > 0 ? mulC(o.stalk || C.coat, 0.9) : o.stalk || C.coat, 0.35);
  }
}
function beTopping(H, o, C, lw) {   // something carried on the crown: 'orange' or 'shell'
  const z = o.size || 1;
  if (o.type === 'orange') { const v = H.xy([o.f || 0.02, 0.96 + 0.27 * z, o.s || 0]), r = 36 * z, c = coatOf(o.color || '#ff9a2e', { shade: '#cf5a34', rim: '#ffe08a' }); form([ell(v[0], v[1], r * 1.05, r * 0.96)], { ...c, sh: 11 * z, rw: 4, lw }); for (const [x, y] of [[-0.32, 0.18], [0.10, 0.42], [0.36, 0.02], [-0.08, -0.10], [-0.42, -0.24]]) { g.fillStyle = 'rgba(190,70,40,.45)'; g.fill(ell(v[0] + x * r, v[1] + y * r, 2.4, 1.8)); }
    const t = [v[0] + r * 0.06, v[1] - r * 0.86]; form([curve([[t[0], t[1] + 3, 1], [t[0] + r * 0.40, t[1] - r * 0.44], [t[0] + r * 1.02, t[1] - r * 0.40, 1], [t[0] + r * 0.56, t[1] + r * 0.10]])], { ...coatOf('#5fae4c'), sh: 4, rw: 2.6, lw: lw * 0.85 }); stroke([[t[0], t[1] + 4], [t[0] - 2, t[1] - r * 0.28]], 8, INK, 0.9); return; }
  // a piece of eggshell worn as a hat: a dome with a broken rim
  const m = H.xy([o.f === undefined ? -0.06 : o.f, 0.66, 0]), t = H.xy([(o.f === undefined ? -0.06 : o.f) - 0.10, 1.66, 0]), ux = (t[0] - m[0]) / 100, uy = (t[1] - m[1]) / 100, W = 0.74 * z, q = (x, y, k) => [m[0] + (-uy * x + ux * y) * 100, m[1] + (ux * x + uy * y) * 100, k || 0], P = []; for (let i = 0; i <= 8; i++) { const a = Math.PI * (1 - i / 8); P.push(q(Math.cos(a) * W, 0.16 + Math.sin(a) * 0.70 * z)); }
  const J = 8; for (let i = 1; i < J; i++) { const x = W * (1 - 2 * i / J); P.push(q(x, (i % 2 ? 0.02 : 0.26) - 0.10 * (1 - (x / W) ** 2), 1)); } P[0][2] = P[8][2] = 1; const sh = curve(P); form([sh], { ...coatOf(o.color || '#fff4dc', { shade: '#d5b0b8', shade2: '#ecd6cc', rim: '#ffffff' }), sh: 15, rw: 4, lw }); g.save(); g.clip(sh); g.fillStyle = o.spot || '#f7b45c'; for (const [x, y, r] of [[-0.38, 0.46, 0.10], [0.06, 0.66, 0.13], [0.40, 0.40, 0.09], [0.0, 0.26, 0.06]]) { const v = q(x * z, y * z); g.fill(ell(v[0], v[1], r * 100, r * 84)); } g.restore();
}
function beGrin(H, V, o, st, lw) {   // a row of rounded teeth along the upper lip, and a few on the lower jaw when it opens
  const mz = Object.assign({ len: 1.2, w0: 0.46, w1: 0.34, u0: -0.28, u1: -0.30, wide: 0.10 }, V.muzzle || {}), jw = clamp((st.jaw || 0) * 1.6), W = mz.w1, lu = mz.u1 - W * lerp(0.42, 0.80, jw), sm = -0.06 + 0.10 * (st.smile === undefined ? 0.5 : st.smile), n = o.n || 6, L = mz.len, T = (p, w, h) => { const v = H.xy(p); return curve([[v[0] - w, v[1] - 4], [v[0] + w, v[1] - 4], [v[0] + w * 0.55, v[1] + h * 0.72], [v[0], v[1] + h], [v[0] - w * 0.55, v[1] + h * 0.72]]); };
  const path = sample([[L + 0.0, lu - 0.02, -0.02], [L - W * 0.45, lu - W * 0.26, -W * 0.62], [L - W * 1.35, lu - W * 0.16, -W * 0.88], [L - W * 2.3, lu + sm * (1 - jw), -W * 0.98]], 24);
  const S = []; for (let i = 0; i < n; i++) { const q = path[Math.round(lerp(1, 23, (i + 0.35) / n))]; S.push(T(q, 9.5 * (o.size || 1), 19 * (o.size || 1) * (i % 2 ? 0.78 : 1))); } S.push(T([L - W * 0.30, lu - W * 0.14, W * 0.50], 8 * (o.size || 1), 15 * (o.size || 1)));
  g.fillStyle = '#fffaf0'; g.strokeStyle = INK; g.lineWidth = lw * 0.62; for (const p of S) { g.stroke(p); g.fill(p); } if (jw < 0.3) stroke(path.filter((_, i) => i % 4 === 0).map(q => H.xy(q)), 5.4 * lw / 3, INK, 0.1);
}
function beForelock(H, o, C, lw, st) { const s = st.sway || 0, k = clamp((st.fast || 0)), r = (f, u, d) => H.xy([f, u, d]); beHair([beLock(r(-0.12, 1.0, 0.10), r(-0.86 - 0.5 * k, 0.20 + 0.7 * k, -0.62), 27, -24, 8 + 5 * s), beLock(r(0.0, 1.02, 0.02), r(-0.10 - 0.9 * k, 0.32 + 0.7 * k, -0.86), 24, -22 + 10 * k, 6 - 5 * s), beLock(r(0.06, 1.0, 0.12), r(0.62 - 1.3 * k, 0.52 + 0.55 * k, -0.52), 21, -24 + 20 * k, 6 + 5 * s)], o.colors, 6, lw * 0.9); }
function beSprig(H, V, C, lw) {   // a sprig of bamboo held in the corner of the mouth
  const mz = V.muzzle, a = H.xy([mz.len - mz.w1 * 0.9, mz.u1 - mz.w1 * 0.52, -mz.w1 * 0.9]), b = [a[0] + 62, a[1] + 26]; stroke([[a[0] - 4, a[1] - 1], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 5], b], 15, INK, 0.7); stroke([[a[0] - 2, a[1] - 1], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 5], b], 8.5, '#8cbf4e', 0.7);
  for (const [u, ang, l] of [[0.62, 62, 50], [0.98, -34, 56], [0.96, 28, 52]]) { const x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u) + 3, c = Math.cos(ang * D), s = Math.sin(ang * D), q = (f, v, k) => [x + (f * c - v * s) * l, y + (f * s + v * c) * l, k || 0]; form([curve([q(0, 0, 1), q(0.35, -0.20), q(1, 0, 1), q(0.35, 0.20)])], { ...coatOf('#5ca34a'), sh: 4, rw: 2.6, lw: lw * 0.8 }); }
}
function beHeadBack(V, H, st, C, lw) { if (V.gills) beGills(H, V.gills, C, lw, 1, st); }
// a mouth drawn on a round face: one soft smile round the front of the muzzle; it opens as a round-bottomed shape. o: { u, w, f, up, open, line }
function beMouth(H, o, st, lw) {
  const N = 16, op = clamp(st.jaw || 0), u0 = o.u, pts = []; let last = -1e9;
  for (let i = 0; i <= N; i++) { const s = lerp(-1, 1, i / N), p = H.xy([o.f - (o.k || 0.42) * s * s * o.w, u0 + o.up * Math.pow(Math.abs(s), 1.8), s * o.w]); p[1] -= 16 * Math.pow(Math.abs(s), 1.8) * clamp((st.pitch || 0) / 28); if (p[0] < last + 0.4) break; last = p[0]; pts.push([p[0], p[1], s]); }
  const top = pts.map(p => [p[0], p[1]]); if (top.length < 4) return;
  if (op > 0.06) { const m = pts.length - 1, low = pts.map((p, i) => { const e = Math.pow(Math.sin(Math.PI * clamp(i / m)), 0.7), d = o.open * op * e * 100; return [p[0], p[1] + d * (0.55 + 0.45 * op)]; }).reverse(), P = curve([[...top[0], 1], ...top.slice(1, -1), [...top[m], 1], ...low.slice(1, -1)]); g.save(); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = lw * 1.8; g.stroke(P); g.fillStyle = '#7a1f40'; g.fill(P); g.clip(P); const c = top[Math.round(m * 0.52)], d = o.open * op * 100; g.fillStyle = '#ff7f8e'; g.fill(ell(c[0], c[1] + d * 1.02, (top[m][0] - top[0][0]) * 0.30, d * 0.42)); g.restore(); }
  stroke(top, (o.line || 5) * lw / 3, INK, 0.25);
  const a = top[0], c = 6; stroke([[a[0] - c * 0.7, a[1] + c * 0.5], [a[0] - c * 0.35, a[1] - c * 0.25], [a[0] + c * 0.5, a[1] - c * 0.7]], (o.line || 5) * lw / 3.4, INK, 0.3);   // the corner of the mouth
}
function beHeadFront(V, H, st, C, lw) { if (V.mouth) beMouth(H, V.mouth, st, lw); if (V.gills) beGills(H, V.gills, C, lw, -1, st); if (V.grin) beGrin(H, V, V.grin, st, lw); if (V.forelock) beForelock(H, V.forelock, C, lw, st); if (V.sprig) beSprig(H, V, C, lw); if (V.topping) beTopping(H, V.topping, C, lw); }

// ---------- on the body (called by drawQuad). X: the working frame of drawQuad
// a skin wing: shoulder, elbow, wrist and three fingers. p.wing 0 folded on the flank .. 1 open; p.beat: how high it stands, degrees
function beWing(o, X, far) {
  const { p, c, at, C } = X, k = smooth(p.wing || 0), z = (far ? -1 : 1), e = (p.beat === undefined ? 58 : p.beat) * D, Z = (o.size || 1) * c, S = [...at(o.at || 0.80, 0, 0.30).slice(0, 2), z * 0.34 * c], tr = Math.atan2(at(1, 0, 0)[1] - at(0, 0, 0)[1], at(1, 0, 0)[0] - at(0, 0, 0)[0]), ct = Math.cos(tr), st = Math.sin(tr);
  const V3 = (f, u, d) => [(f * ct - u * st) * Z, (f * st + u * ct) * Z, z * d * Z], ce = Math.cos(e), se = Math.sin(e), O = (d, f) => V3(f, d * se, d * ce * 0.80), F = (f, u, d) => V3(f, u, d), mix = (a, b) => add(S, at3(a, b, k));
  const far2 = far ? 0.86 : 1, E = mix(F(-0.42, 0.30, 0.16), O(0.62, -0.20)), W = mix(F(-0.10, 0.92, 0.12), O(1.36, 0.16)), T1 = mix(F(-1.66, 0.62, 0.14), O(2.45, -0.62)), T2 = mix(F(-1.58, 0.28, 0.20), O(1.86, -1.34)), T3 = mix(F(-1.30, -0.02, 0.24), O(1.05, -1.62)), A = mix(F(-0.72, -0.10, 0.10), O(0.02, -0.98));
  const f1 = [E, W, T1, T2, T3, A].map(pt), s0 = pt(S), sc = (a, b, u) => { const w = f1[1], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; return [lerp(m[0], w[0], u), lerp(m[1], w[1], u)]; }, col = coatOf(mulC(o.color || C.wing, far2)), skin = curve([[...s0, 1], f1[0], [...f1[1], 1], sc(f1[1], f1[2], -0.06), [...f1[2], 1], sc(f1[2], f1[3], 0.26), [...f1[3], 1], sc(f1[3], f1[4], 0.26), [...f1[4], 1], sc(f1[4], f1[5], 0.20), [...f1[5], 1]]);
  form([skin], { ...col, sh: 0.13 * c * cam.s, rw: 3.6, lw: LW() }); const bone = coatOf(mulC(o.bone || C.coat, far2)), r = 0.075 * c * (o.arm || 1), fin = (t, w) => sw([R4(W, w), R4(at3(W, t, 0.55), w * 0.72), R4(at3(W, t, 0.97), w * 0.28)], 14);
  g.save(); g.clip(skin); for (const t of [T3, T2]) form([fin(t, r * 0.62)], { ...bone, sh: 3, rw: 2, lw: LW() * 0.8 }); g.restore();
  form([fin(T1, r * 0.74), sw([R4(S, r * 1.8), R4(at3(S, E, 0.55), r * 1.5), R4(E, r * 1.15)], 12), sw([R4(E, r * 1.15), R4(at3(E, W, 0.5), r * 1.05), R4(W, r * 1.0)], 12)], { ...bone, sh: 0.045 * c * cam.s, rw: 3, lw: LW() });
  if (!far) { const q = pt(add(S, nrm(sub(S, E)), r * 0.9)); g.fillStyle = bone.fill; g.fill(ell(q[0], q[1], r * 2.05 * cam.s, r * 2.05 * cam.s)); }   // the shoulder melts into the flank
  const w2 = pt(W), d = nrm(sub(W, E)), q = pt(add(W, d, 0.20 * c)), n = [-(q[1] - w2[1]), q[0] - w2[0]]; form([curve([[w2[0] + n[0] * 0.42, w2[1] + n[1] * 0.42], [q[0] + n[0] * 0.10, q[1] + n[1] * 0.10, 1], [w2[0] - n[0] * 0.42, w2[1] - n[1] * 0.42]])], { ...coatOf(C.claw || C.horn || '#fbeccb', { shade: '#c29a7a' }), sh: 3, rw: 2, lw: LW() * 0.85 });
}
// a row of plates along a swept line; at(u) gives the point and the direction outwards
function beRow(at, u0, u1, n, h, col, taper) {
  for (let i = 0; i < n; i++) { const u = lerp(u0, u1, (i + 0.5) / n), a = at(u - 0.42 * (u1 - u0) / n), b = at(u + 0.42 * (u1 - u0) / n), m = at(u), k = h * (taper ? taper(i / Math.max(1, n - 1)) : 1), lean = nrm(sub(a.p, b.p)), tip = add(add(m.p, m.n, k), lean, k * 0.42); const q = v => pt(v); form([curve([[...q(add(a.p, a.n, -k * 0.22)), 1], q(add(at3(a.p, tip, 0.5), lean, k * 0.05)), [...q(tip), 1], q(add(at3(b.p, tip, 0.45), lean, -k * 0.10)), [...q(add(b.p, b.n, -k * 0.22)), 1]])], { ...col, sh: k * 0.20 * cam.s, rw: 2.6, lw: LW() * 0.92 }); }
}
function beSpikes(o, X, tP) { const col = coatOf(o.color), h = (o.h || 0.24) * X.c, top = f => u => { const v = f(u, 0, 0.92); return { p: v.p, n: v.n }; }; if (tP) { const tA = bAt(tP); beRow(u => { const v = tA(u, 0, 0.86), dn = v.n[1] < 0 ? tA(u, 180, 0.86) : v; return { p: dn.p, n: dn.n }; }, 0.06, o.tailTo || 0.80, o.tail || 5, h * 0.92, col, u => 1 - 0.55 * u); return; } beRow(top(X.bA), 0.06, 0.84, o.body || 5, h, col, u => 0.92 + 0.10 * Math.sin(u * 3)); beRow(top(X.nA), 0.30, 0.90, o.neck || 3, h * 0.92, col, u => 1 - 0.22 * u); }
function bePlates(o, X) {   // cross lines on a pale belly and throat
  const { at, nA, c } = X, U = X.V.under || {}, line = o.line || 'rgba(150,80,60,.55)', w = LW() * 1.05; for (let i = 0; i < (o.n || 6); i++) { const s = lerp(0.08, 0.96, i / ((o.n || 6) - 1)), a = pt(at(s + 0.006, 0, -0.56 + 0.42 * (U.w || 0.36))), b = pt(at(s + 0.010, 0, -0.50)), d = pt(at(s - 0.01, 0, -0.64)); stroke([a, b, d], w, line, 0.2); } for (let i = 0; i < (o.neck || 4); i++) { const u = lerp(0.30, 0.84, i / Math.max(1, (o.neck || 4) - 1)); stroke([132, 158, 186].map(a => pt(nA(u, a, 0.99).p)), w, line, 0.2); }
}
function beTail(tl, tP, X, tT) {   // spade: a leaf-shaped tip; fin: a soft fin above and below; returns nothing
  const n = tP.length - 1, e = pj(tP[n]), b = pj(tP[n - 1]), d = Math.atan2(e[1] - b[1], e[0] - b[0]);
  if (tl.spade && tT) { const z = tl.spade * X.c * cam.s, q = (x, y, k) => [e[0] + (x * Math.cos(d) - y * Math.sin(d)) * z, e[1] + (x * Math.sin(d) + y * Math.cos(d)) * z, k || 0]; form([curve([q(-0.18, 0), q(-0.10, -0.62, 1), q(0.46, -0.44), q(1.12, 0, 1), q(0.46, 0.44), q(-0.10, 0.62, 1)])], { ...coatOf(tl.spadeC || X.C.spike || X.C.mark), sh: z * 0.14, rw: 3, lw: LW() }); stroke([q(-0.05, 0), q(0.4, 0.02), q(0.86, 0)], LW(), rgba(INK, 0.45), 0.1); }
  if (tl.fin && !tT) { const S = sample(tP, 20), up = [], dn = []; S.forEach((q, i) => { const a = pj(S[Math.max(0, i - 1)]), f = pj(S[Math.min(20, i + 1)]), l = Math.hypot(f[0] - a[0], f[1] - a[1]) || 1, u = i / 20, h = tl.fin * X.c * cam.s * Math.sin(Math.PI * clamp(0.08 + 0.80 * u)) ** 0.8 * (1 + 0.05 * Math.sin(i * 1.9)) + q[3] * cam.s * 0.7, v = pj(q), nx = (f[1] - a[1]) / l, ny = -(f[0] - a[0]) / l, sg = ny > 0 ? -1 : 1; up.push([v[0] + nx * sg * h, v[1] + ny * sg * h]); dn.unshift([v[0] - nx * sg * h * 0.72, v[1] - ny * sg * h * 0.72]); }); const lst = up[20], l2 = dn[0]; form([curve([...up.filter((_, i) => i % 2 === 0), [(lst[0] + l2[0]) / 2 + Math.cos(d) * tl.fin * X.c * cam.s * 0.7, (lst[1] + l2[1]) / 2 + Math.sin(d) * tl.fin * X.c * cam.s * 0.7], ...dn.filter((_, i) => i % 2 === 0)])], { ...coatOf(tl.finC || X.C.cream), sh: 6, rw: 3, lw: LW() }); }
}
function beFlowTail(tl, tP, X) {   // a horse's tail in long coloured locks
  const F = tl.flow, w = (F.w || 0.17) * X.c * cam.s, t = X.p.mane || 0, P = tP.map(q => pj(q)), rows = [-1, 1, 0].map((k, j) => { const L = [], R = [], n = P.length - 1; for (let i = 0; i <= n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, u = i / n, o = k * w * 1.05 * Math.sin(Math.PI * clamp(u * 0.72)) + w * 0.30 * Math.sin(u * 7 + j * 2 + t * 2 + (X.t || 0) * 1.6) * u, h = w * (0.55 + 0.55 * Math.sin(Math.PI * clamp(0.15 + 0.8 * u))) * (1 - u ** 4); if (i === n) { L.push([P[n][0] + nx * o * 1.3 + (b[0] - a[0]) / d * w * (1.3 - 0.5 * Math.abs(k)), Math.min(P[n][1] + ny * o * 1.3 + (b[1] - a[1]) / d * w * 1.2, -2), 1]); continue; } L.push([P[i][0] + nx * (o + h), Math.min(P[i][1] + ny * (o + h), -2)]); R.unshift([P[i][0] + nx * (o - h), Math.min(P[i][1] + ny * (o - h), -2)]); } return [...L, ...R]; });
  beHair(rows, F.colors, w * 0.3, LW());
}
function beMane(o, X) {   // long locks from the crest of the neck; at speed they stream back
  const { nA, R, p } = X, n = o.n || 6, k = clamp((p.lay || 0) / 30), s = p.mane || 0, len2 = (o.len || 1.1) * R * cam.s, rows = [];
  for (let i = 0; i < n; i++) { const u = lerp(0.26, 1.0, i / (n - 1)), a = pt(nA(u, -4, 0.86).p), l = len2 * (0.86 + 0.24 * Math.sin(i * 2.3 + 1)) * (0.80 + 0.35 * Math.sin(Math.PI * i / (n - 1))), ang = lerp(118 - 6 * i / n, 176 + 6 * Math.sin(i * 2), k) * D + 0.06 * Math.sin((X.t || 0) * 1.7 + i) + 0.10 * s; rows.push(beLock(a, [a[0] + Math.cos(ang) * l, a[1] + Math.sin(ang) * l], (o.w || 0.21) * R * cam.s, lerp(-0.10, 0.08, k) * l, 0.06 * l * (1 + 0.6 * s * (i % 2 ? 1 : -1)))); }
  form([limb([0.20, 0.42, 0.66, 0.90, 1.0].map((u, i) => [...pt(nA(u, 0, 0.86).p), (o.w || 0.21) * R * [0.30, 0.52, 0.60, 0.60, 0.5][i] * cam.s]), 20)], { ...coatOf(o.colors[1], { rim: '#fffaf4' }), sh: 5, rw: 2.8, lw: LW() }); beHair(rows, o.colors, 6, LW());
}

// ---------- a duck's bill: broad and flat, a little turned up at the tip. up 0 the lower half, 1 the upper one
function beBill(H, HP, st, up) {
  const b = Object.assign({ len: 0.86, w: 0.40, u: -0.20 }, HP.bill), C = HP.pal, op = clamp(st.jaw || 0), a = up ? 0.10 * op : -op * 0.56, u0 = b.u, q = (f, u, s) => { const x = f - 0.70, z = u - u0; return H.xy([0.70 + x * Math.cos(a) - z * Math.sin(a), u0 + x * Math.sin(a) + z * Math.cos(a), s]); }, L = 0.86 + b.len, w = b.w, col = coatOf(up ? C.beak : mulC(C.beak, 0.86));
  const ball = (f, u, s, r) => [...q(f, u, s), r * 100];
  if (!up) { const P = [-1, 1].map(s => limb([ball(0.72, u0 - 0.08, s * w * 0.45, 0.13), ball(L - 0.34, u0 - 0.07, s * w * 0.62, 0.09), ball(L - 0.16, u0 - 0.03, s * w * 0.40, 0.08)], 12)); if (op > 0.08) { const v = [q(0.8, u0 + 0.1, -w * 0.8), q(L - 0.2, u0 - 0.02, -w * 0.8), q(L - 0.06, u0, 0), H.xy([L - 0.1, u0 + 0.05, 0]), H.xy([0.86, u0 + 0.10, -w * 0.8])]; g.fillStyle = '#7a2336'; g.strokeStyle = INK; g.lineWidth = st.lw * 1.3; const m = curve(v); g.stroke(m); g.fill(m); } form(P, { ...col, sh: 5, rw: 2.6, lw: st.lw }); return; }
  const P = [-1, 1].map(s => limb([ball(0.66, u0 + 0.14, s * w * 0.40, 0.24), ball(lerp(0.66, L, 0.48), u0 + 0.05, s * w * 0.50, 0.135), ball(L - 0.24, u0 + 0.05, s * w * 0.62, 0.115), ball(L - 0.10, u0 + 0.10, s * w * 0.34, 0.10)], 16)); form(P, { ...col, sh: 9, rw: 3.4, lw: st.lw });
  for (const s of [-1, 1]) { const v = H.q([1.02, u0 + 0.24, s * w * 0.40]); if (s > 0 && st.yaw > 50) continue; g.fillStyle = 'rgba(70,20,30,.7)'; g.fill(ell(v[0], v[1], 5, 3.4, -0.2)); } stroke([q(0.80, u0 - 0.06, -w * 0.86), q(lerp(0.66, L, 0.55), u0 - 0.05, -w * 0.84), q(L - 0.14, u0 + 0.0, -w * 0.72)], st.lw * 1.0, INK, 0.1);
}

// ---------- the two-legged body. Everything in the animal's px; body points are [forward, up, radius] from the hip, standing
function drawBiped(spec, B, p, env = {}) {
  const K = drawWild.kit, V = spec.v2, C = V.palette, BK2 = BK; K.wildOpen(spec, p, env, V.line || clamp(Math.pow(B.height / 120, 0.35), 0.62, 1.12));
  const coat = coatOf(C.coat, V.tint), farC = coatOf(mulC(C.coat, 0.86), V.tintFar), line = V.lineC || inkOf(C.coat), rimW = 4.2 * WEIGHT, a = p.pitch * D, ca = Math.cos(a), sa = Math.sin(a), ro = p.roll * D, cr = Math.cos(ro), sr = Math.sin(ro), sq = p.sq || 0, over = (P, sh, rim) => K.overAll(P, sh, rim || coat.rim, V.shadeOver, V.shadeOver2, rimW);
  const X = (x, y, z = 0) => { x *= 1 + 0.5 * sq; y *= 1 - sq; const u = x * ca - y * sa, v = x * sa + y * ca; return [p.hx + u, -p.hy + v * cr - z * sr, p.hz + v * sr + z * cr]; }, fl = q => [q[0], Math.max(q[1], (q[3] || 0) * 0.98), q[2], q[3]];
  const T = V.trunk.map(([x, y, r]) => fl(R4(X(x, y), r * (1 + 0.4 * sq)))), bA0 = bAt(T);
  // tail: a chain that starts inside the rump
  let tail = []; if (B.tail) { const s = V.tail || {}, n = 6, seg = B.tail / n; let ang = 180 + p.pitch, q = X(...(s.at || [0, 0])), z = 0; const rr = s.r || [0.3, 0.24, 0.18, 0.12, 0.08, 0.05, 0.03].map(v => v * B.hip); tail = [R4(q, rr[0])]; for (let i = 0; i < n; i++) { ang -= p.tail[i]; z += seg * Math.sin(clamp(p.yaw[i], -70, 70) * D); const d = seg * Math.cos(clamp(p.yaw[i], -70, 70) * D); q = [q[0] + Math.cos(ang * D) * d, q[1] + Math.sin(ang * D) * d, 0]; tail.push(fl(R4([q[0], Math.max(q[1], rr[i + 1] + 2), X(...(s.at || [0, 0]))[2] + z], rr[i + 1]))); } }
  // neck and head
  const HP = V.head, R = HP.R * B.head, NB = V.neck, pit = p.head + (HP.pitch || 0), yaw = clamp((HP.yaw || 40) - (p.glance || 0) * (HP.turn || 1), -24, 80) * (1 - (env.viewHead || 0)), H0 = headFrame(yaw, pit, 0), n0 = X(NB.at[0], NB.at[1]), nl = B.neck, nd = [Math.cos(p.neck * D), Math.sin(p.neck * D), 0], n1 = add(add(n0, nd, nl), [(p.thrust || 0) * (NB.thrust || 0), 0, 0]); n1[2] += nl * sr * 0.6;
  const seat = HP.seat || [0.2, 0.3], hq = H0.q([seat[0], seat[1], 0]), hc = [n1[0] + hq[0] / 100 * R, Math.max(n1[1] - hq[1] / 100 * R, R * 0.96), n1[2]], mid = add(at3(n0, hc, 0.5), [nd[1], -nd[0], 0], -(NB.bend || 0) * nl), neckP = [R4(n0, NB.r[0]), R4(mid, NB.r[1]), R4(at3(n1, hc, 0.4), NB.r[2])], neck = sw(neckP, 24);
  const trunkP = [...tail.slice(1).reverse(), ...T], trunk = sw(tail.length ? trunkP : T, tail.length ? 60 : 36), nBall = tail.length ? tail.length - 1 : 0, bA = tail.length ? bAt(trunkP) : bA0, uOf = s => (nBall + s * (T.length - 1)) / (trunkP.length - 1);
  // ---- legs
  const legs = [0, 1].map(i => {
    const far = i === 1, z = far ? -1 : 1, f = p.f[i], gz = z * B.gap, foot = [f[0], -f[1], gz], k = far ? farC : coat, LG = V.legs || {}, fc = LG.foot ? coatOf(far ? mulC(LG.foot, 0.86) : LG.foot) : k;
    if (B.feet === 'claw') {
      const am = (108 - f[2]) * D, hock = [foot[0] + Math.cos(am) * B.leg[2], foot[1] + Math.sin(am) * B.leg[2], gz], hip = X((LG.at || [0, 0])[0], (LG.at || [0, 0])[1], z * B.gap * 0.62), d0 = sub(hock, hip), dd = Math.hypot(d0[0], d0[1]), l1 = B.leg[0], l2 = B.leg[1], d = clamp(dd, Math.abs(l1 - l2) + 0.1, l1 + l2 - 0.1), al = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), base = Math.atan2(d0[1], d0[0]), knee = [hip[0] + Math.cos(base + al) * l1, hip[1] + Math.sin(base + al) * l1, (hip[2] + gz) / 2 + z * B.gap * 0.25];
      const w = LG.r || [0.27, 0.22, 0.135, 0.085, 0.075].map(v => v * B.hip), r = LG.toe || 0.062 * B.hip, tube = [R4(hip, w[0]), R4(at3(hip, knee, 0.55), w[1]), R4(knee, w[2]), R4(at3(knee, hock, 0.55), (w[2] + w[3]) / 2 * 0.92), R4(hock, w[3]), R4(add(foot, nrm(sub(hock, foot)), r * 1.5), w[4])], ft = beClaw(foot, r, -f[3] * D, tube[5], C.claw || '#fff0cc');
      return { i, far, z, k, tube, up: sw(tube, 44), low: sw(sample(tube, 26).slice(9), 30), cap: sample(tube, 26)[9], ft, foot, line };
    }
    const r = LG.toe || 0.4 * B.hip, tl = f[2] * D, px = foot[0] + r * 0.75, c = Math.cos(-tl), s = Math.sin(-tl), at = (x, y, v) => { const u = x - r * 0.75; return [px + u * c - y * s, Math.max(y, foot[1] + u * s + y * c), gz + v]; };   // toes bend on the ground and never go under it
    const an = at(0, r * 0.34, 0), hip = X((LG.at || [0, 0])[0], (LG.at || [0, 0])[1], z * B.gap * 0.75), w = LG.r || [0.16 * B.hip, 0.12 * B.hip];
    return { far, web: 1, k: fc, shank: sw([R4(hip, w[0]), R4(at3(hip, an, 0.6), w[1]), R4(an, w[1])], 12), at, r, draw() { beWeb(this, LG, fc); } };
  });
  const armZ = V.arms || {}, near = legs[0], farL = legs[1];
  // ---- back to front
  const clawLeg = l => { form([l.up, ...l.ft.body], { fill: l.k.fill, lw: LW(), sh: 0 }); if (V.leggy) K.clipTo([l.up], () => beBars(bAt(l.tube), V, C, l.far)); l.ft.ink(l.k.fill, line); K.overAll([l.up, ...l.ft.body], 0.05 * B.hip * BK2, l.k.rim, V.shadeOver, V.shadeOver2, rimW * 0.8); };
  if (farL.web) farL.draw(); else clawLeg(farL); beArm(spec, B, p, X, 1, K, env); if (V.fan) beFan(V.fan, X, p, K); if (near.web) near.draw();
  if (V.spikes) { const o = V.spikes, col = coatOf(o.color), row = u => { const v = bA(u, 0, 0.92), q = v.n[1] < -0.2 ? bA(u, 180, 0.92) : v; return { p: q.p, n: q.n }; }; beRow(row, 0.10, 0.97, o.n || 11, o.h, col, u => 0.55 + 0.75 * Math.sin(Math.PI * clamp(0.12 + 0.72 * u))); }
  const all = [trunk, neck, ...(near.web ? [] : [near.up, ...near.ft.body])]; form(all, { fill: coat.fill, lw: LW(), sh: 0 });
  K.clipTo([trunk, neck], () => {
    if (V.under) { const U = V.under, P = [...(tail.length ? tail.slice(1).reverse() : []), ...T].map(q => [...pt([q[0], q[1] - q[3] * U.at, q[2]]), q[3] * U.k * BK2]), Q = neckP.map(q => [...pt(add(q.slice(0, 3), [nd[1], -nd[0], 0], q[3] * U.at * 0.8)), q[3] * U.k * BK2]); g.fillStyle = U.color || C.cream; g.fill(limb([...P, ...Q], 56)); if (U.lines) for (let i = 0; i < U.lines; i++) { const s = uOf(lerp(0.10, 1, i / (U.lines - 1))); stroke([bA(s, 146, 1), bA(s, 165, 1), bA(s, 186, 1)].map(q => pt(q.p)), LW(), U.line || 'rgba(150,90,60,.5)', 0.2); } }
    if (V.stripes && VW < 0.7) { const m = V.stripes; for (let i = 0; i < m.n; i++) { const u = lerp(m.from || 0.12, m.to || 0.94, i / (m.n - 1)), q = bA(u, 0, 1), dn = q.n[1] < -0.2; bStripe(bA, u, dn ? 194 : -14, u + 0.012, dn ? 180 - (m.deg || 74) * (i % 2 ? 0.7 : 1) : (m.deg || 74) * (i % 2 ? 0.7 : 1), m.w * lerp(0.45, 1, Math.sin(Math.PI * clamp(u * 0.95))) * (1 - smooth(VW * 1.4)), C.mark, 0.006); } }
    for (const m of V.patches || []) { const xs = m.pts.map(q => q[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), r = m.wrap || 0; g.fillStyle = C[m.color] || m.color; g.fill(curve(m.pts.map(([x, y, k]) => [...pt(X(x, y, r * (1 - 2 * smooth((x - x0) / (x1 - x0))) * VW)), k || 0]))); }   // wrap: seen from the front the patch spreads round the breast
  });
  if (!near.web) { const l = near; K.inkFill([l.low, ...l.ft.body], coat.fill); const e = pj(l.cap), rr = (l.cap[3] + 2) * cam.s; K.clipTo([trunk, l.up], () => { g.fillStyle = coat.fill; g.fill(ell(e[0], e[1] - rr * 0.10, rr, rr)); }); if (V.leggy) K.clipTo([l.up], () => beBars(bAt(l.tube), V, C, 0)); l.ft.ink(coat.fill, line); const A = bAt(l.tube); stroke([A(0.16, 82, 0.98), A(0.26, 86, 0.98), A(0.36, 80, 0.98)].map(q => pt(q.p)), LW() * 1.1, line, 0.05); }
  over(all, (V.sh || 0.11) * B.hip * BK2);
  if (V.scarf) { const o = V.scarf, q = X(o.at[0], o.at[1]), d = nrm(sub(X(o.at[0], o.at[1] + 1), q)), col = fabric(o.color), F = nrm([d[1], -d[0], 0]), sway = 0.12 * Math.sin((env.t || 0) * 2) - 0.5 * (p.fast || 0) - 0.3 * (p.slide || 0), rr = o.r; cloth([wrap([...Array(12)].map((_, i) => { const a = i * Math.PI / 6; return R4(add(add(add(q, F, Math.cos(a) * rr * 0.86), [0, 0, 1], Math.sin(a) * rr * 0.86), d, 0.6 * Math.sin(i * 2)), o.h); }))], col, { sh: 0.10 * B.hip }); const b = add(add(q, F, rr * 0.55), [0, 0, 1], rr * 0.86), tl = (w, l, s) => { const e = add(b, nrm([F[0] * 0.18 + sway + s, -1, 0]), l); e[1] = Math.max(e[1], 2); const m = at3(b, e, 0.5), sd = [w / 2, 0, 0]; cloth([curve([[...pt(sub(b, sd)), 0], pt(add(sub(m, sd), [-0.6, 0, 0])), [...pt(sub(e, sd)), 1], [...pt(add(e, sd)), 1], pt(add(m, sd)), pt(add(b, sd))])], col, { sh: 0.02 * B.hip }); for (const u of [0.42, 0.72]) stroke([pt(add(at3(b, e, u), sd, -0.92)), pt(add(at3(b, e, u), sd, 0.92))], o.h * 0.30 * BK2, o.stripe || '#fff4e2', 1); }; tl(o.w, o.l, -0.10); tl(o.w, o.l * 0.78, 0.22); for (let i = 0; i < 4; i++) { const t0 = [0.22, 0.78, 1.34, 1.9][i], v = u => pt(add(add(add(q, F, Math.cos(t0) * rr * 1.03), [0, 0, 1], Math.sin(t0) * rr * 1.03), d, u * o.h)); stroke([v(-0.42), v(0.0), v(0.42)], o.h * 0.26 * BK2, o.stripe || '#fff4e2', 0.8); } }
  const front = B.arms !== 'claw'; if (!front) beArm(spec, B, p, X, 0, K, env);
  HP.pal = C; K.headIn(pj(hc), R * BK2, () => { const st = K.headSt(p, env, yaw, pit, R * BK2, { jaw: p.jaw || 0, smile: HP.smile, sway: p.fast || 0, look: [clamp(0.22 - (p.glance || 0) / 110, -0.6, 0.6), 0.02], fast: p.fast || 0 }); if (HP.bird) K.birdHead(HP, st); else beastHead(HP, st); });
  if (front) beArm(spec, B, p, X, 0, K, env);
  return K.wildClose();
}
drawWild.biped = drawBiped;
function beBars(A, V, C, far) { for (const u of [0.30, 0.44, 0.58]) bStripe(A, u, -40, u + 0.02, 66, V.leggy, far ? mulC(C.mark, 0.86) : C.mark, 0); }
// three strong toes with claws, flat on the ground; tilt lets them hang when the foot is lifted
function beClaw(p, r, tilt, up, clawC) {
  const c = Math.cos(tilt), s = Math.sin(tilt), at = (x, y, z) => [p[0] + x * c - y * s, Math.max(y, p[1] + x * s + y * c), p[2] + z], D3 = [[-0.62, 2.9], [0, 2.75], [0.62, 2.0]].map(([v, l]) => { const cv = Math.cos(v), sv = Math.sin(v), up2 = (0.62 - v) * 0.46 * (1 - VW), q = (f, y) => at(f * r * cv * (v < 0 ? 1.10 : 1), (y + up2 * clamp(f / 2)) * r, f * r * sv); return { z: v, b: [R4(q(0.1, 0.98), r * 0.94), R4(q(l * 0.55, 0.92), r * 0.86), R4(q(l, 0.72), r * 0.68)], c0: q(l + 0.42, 0.72), c1: q(l + 1.42, 0.12), c2: q(l + 0.3, 0.2) }; });
  const toes = D3.map(t => sw(t.b, 10)), heel = sw([up, R4(at(-0.35 * r, 1.05 * r, 0), r * 1.0), R4(at(0.4 * r, 0.98 * r, 0), r * 0.98)], 10), claws = D3.map(t => limb([[...pt(t.c0), r * 0.50 * BK], [...pt(at3(t.c0, t.c1, 0.55)), r * 0.34 * BK], [...pt(t.c1), r * 0.06 * BK]], 8));
  const back = limb([[...pt(at(-0.95 * r, 1.25 * r, 0.5 * r)), r * 0.36 * BK], [...pt(at(-1.7 * r, 0.85 * r, 0.5 * r)), r * 0.08 * BK]], 6);
  return { body: [heel, ...toes], ink(col, line) { g.strokeStyle = INK; g.lineWidth = LW() * 1.5; g.lineJoin = 'round'; for (const q of [...claws, back]) g.stroke(q); for (const q of [...claws, back]) { g.fillStyle = clawC; g.fill(q); } for (const i of [0, 1, 2]) { g.strokeStyle = line; g.lineWidth = LW() * 0.9; g.stroke(toes[i]); g.fillStyle = col; g.fill(toes[i]); } g.fillStyle = col; g.fill(heel); } };
}
function beWeb(l, LG, col) {   // a flat webbed foot: three toes with skin between them
  const { at, r } = l, w = LG.web || 0.60, T = [[-w, 1.42], [0, 1.66], [w, 1.42]].map(([v, x]) => { const y = (w - v) * 0.16 * r; return [R4(at(0, r * 0.26, 0), r * 0.24), R4(at(x * r * 0.55, r * 0.18 + y * 0.6, v * r * 0.62), r * 0.17), R4(at(x * r, r * 0.13 + y, v * r), r * 0.15)]; })   /* the far toes stand a little higher, so all three show */, h = at(-0.34 * r, r * 0.16, 0), e = T.map(t => t[2]), skin = curve([[...pt(at(-0.1 * r, r * 0.3, 0))], pt(e[0]), pt(at(r * 1.34, r * (0.12 + w * 0.24), -w * r * 0.5)), pt(e[1]), pt(at(r * 1.34, r * (0.12 + w * 0.08), w * r * 0.5)), pt(e[2])]);
  const heel = sw([R4(at(0, r * 0.24, 0), r * 0.23), R4(h, r * 0.14)], 6), P = [l.shank, skin, heel, ...T.map(t => sw(t, 8))]; form(P, { fill: col.fill, lw: LW(), sh: 0 }); for (const t of T) stroke(t.map(q => pt([q[0], q[1] + q[3] * 0.4, q[2]])), LW() * 0.8, inkOf(col.fill), 0.2); drawWild.kit.overAll(P, r * 0.12 * BK, col.rim, undefined, undefined, 2.6);
}
function beFan(o, X, p, K) {   // short tail feathers behind the rump
  const b = X(...o.at), a0 = (180 + p.pitch - (p.tail[0] || 0)) * D; for (const i of o.n === 1 ? [0] : [1, -1, 0]) { const a = a0 + i * (o.spread || 0.24), e = [b[0] + Math.cos(a) * o.len, Math.max(b[1] + Math.sin(a) * o.len, 1.5), b[2] + i * 2]; K.feather2(pt(b), pt(e), o.w * BK, i ? mulC(o.color, 0.9) : o.color, { sharp: 1 }); }
  if (o.curl) { const c = coatOf(o.curlC || o.color), r = o.curl; for (const k of [1]) { const q = (x, y) => pt([b[0] + (-x) * r * k, b[1] + y * r * k + 1, b[2] + 1]); const P = [q(-0.2, -0.1), q(0.62, 0.25), q(1.0, 1.0), q(0.55, 1.62), q(-0.10, 1.55)]; stroke(P, 0.34 * r * BK + LW() * 2.2, INK, 0.5); stroke(P, 0.34 * r * BK, c.fill, 0.4); } }
}
function beArm(spec, B, p, X, far, K, env) {
  const V = spec.v2, o = V.arms, C = V.palette; if (!o) return; const z = far ? -1 : 1, k = smooth(p.wing || 0), col = c => coatOf(far ? mulC(c, 0.84) : c, far ? undefined : c === C.coat ? V.tint : undefined), S = X(o.at[0], o.at[1], z * o.z), pa = p.pitch;
  if (B.arms === 'claw') {   // a tiny arm: elbow back, two fingers
    const wv = far ? 0 : clamp(p.wave || 0, 0, 1.5), a1 = (pa - 118 + (p.arm || 0) * 0.5 + 60 * Math.min(1, wv) - 20 * k) * D, l = o.len, E = [S[0] + Math.cos(a1) * l * 0.50, S[1] + Math.sin(a1) * l * 0.50, S[2] + z * l * 0.10], a2 = (pa - 8 + (p.arm || 0) + 74 * wv + 26 * k) * D, W = [E[0] + Math.cos(a2) * l * 0.52, E[1] + Math.sin(a2) * l * 0.52, E[2] + z * l * 0.04], r = o.r, c = col(C.coat);
    const F = [-34, 14].map((d, i) => { const a = a2 + (d - 14) * D, e = [W[0] + Math.cos(a) * l * 0.24, W[1] + Math.sin(a) * l * 0.24, W[2] + (i ? 1 : -1) * r * 0.4], t = [e[0] + Math.cos(a - 0.7) * l * 0.17, e[1] + Math.sin(a - 0.7) * l * 0.17, e[2]]; return { f: sw([R4(W, r * 0.62), R4(e, r * 0.46)], 6), n: limb([[...pt(e), r * 0.40 * BK], [...pt(t), r * 0.05 * BK]], 6) }; });
    K.inkFill(F.map(f => f.n), C.claw || '#fff0cc', 1.5); form([sw([R4(S, r * 1.35), R4(E, r), R4(W, r * 0.74)], 14), ...F.map(f => f.f)], { ...c, sh: r * 0.5 * BK, rw: 3, lw: LW() }); if (!far) { const q = pj(S); g.fillStyle = c.fill; g.fill(ell(q[0] - r * 0.4 * BK, q[1], r * 1.42 * BK, r * 1.42 * BK)); } return;
  }
  if (B.arms === 'flipper') {   // from the shoulder down the flank; it swings out toward the viewer and back
    const l = o.len, d0 = [Math.sin(pa * D) * 1, -Math.cos(pa * D)], up = (p.beat || 0) * D, back = 0.16 + 0.52 * k, u = nrm([d0[0] - Math.cos(pa * D) * back, d0[1] - Math.sin(pa * D) * back + Math.max(0, k) * (0.34 + Math.sin(up) * 0.75), z * (0.12 + 0.62 * k)]), side = nrm([-u[1], u[0], 0]), q = (f, v, kk) => { const w = add(add(S, u, f * l), side, v * o.w); return [...pt([w[0], Math.max(w[1], 1), w[2]]), kk || 0]; };
    form([curve([q(-0.06, 0.55), q(0.26, 1.02), q(0.66, 0.86), q(0.96, 0.30), q(1.03, -0.10), q(0.86, -0.62), q(0.48, -0.92), q(0.12, -0.84), q(-0.08, -0.20)])], { ...col(o.color || C.coat), sh: o.w * 0.34 * BK, rw: 3.2, lw: LW() }); return;
  }
  // a wing: folded on the side it is a drop of three feathers; open it is raised and fans out
  const l = o.len, a = (180 + pa - lerp(o.rest || 8, 62 + (p.beat || 0), k)) * D, dir = [Math.cos(a), Math.sin(a)], W = add(S, [dir[0], dir[1], z * 0.35 * k], l * 0.46), fs = [], c1 = o.second || C.wing, c2 = o.flight || C.flight;
  for (let i = 0; i < 3; i++) { const u = i / 2, r = at3(S, W, 0.35 + 0.65 * u), b = a + lerp(8, 58, k) * D * (1 - 0.5 * u); fs.push([r, [r[0] + Math.cos(b) * l * 0.50, r[1] + Math.sin(b) * l * 0.50, r[2]], 0]); } for (let i = 0; i < 4; i++) { const u = i / 3, b = a + (1 - u) * lerp(7, 38, k) * D, L = l * lerp(0.46, 0.62, u); fs.push([W, [W[0] + Math.cos(b) * L, W[1] + Math.sin(b) * L, W[2]], 1]); }
  for (const [r, e, s] of fs) K.feather2(pt(r), pt(e), (s ? 0.115 : 0.15) * l * BK, far ? mulC(s ? c2 : c1, 0.86) : s ? c2 : c1, { tip: 0 }); form([limb([[...pt(S), o.w * BK], [...pt(at3(S, W, 0.55)), o.w * 0.92 * BK], [...pt(W), o.w * 0.56 * BK]], 14)], { ...col(o.color || C.coat), sh: o.w * 0.3 * BK, rw: 3, lw: LW() });
  if (o.bar && !far) { const m = pt(at3(S, W, 0.98)), d = Math.atan2(-dir[1], dir[0]), w = o.w * BK; g.save(); g.clip(limb([[...pt(S), w], [...pt(at3(S, W, 0.55)), w * 0.92], [...pt(W), w * 0.56]], 14)); g.fillStyle = '#fffaf0'; g.fill(ell(m[0], m[1], w * 0.78, w * 1.2, d)); g.fillStyle = o.bar; g.fill(ell(m[0] + Math.cos(d) * w * 0.12, m[1] + Math.sin(d) * w * 0.12, w * 0.66, w * 1.1, d)); g.restore(); }
}

// a crest of flames that lick backwards from the crown
function beFlames(H, o, st, lw) {
  const s = (st.t || 0) * 5, F = [[0.42, 0.72, 0.44, 1.52, 0.17], [0.20, 0.84, -0.14, 1.98, 0.20], [-0.10, 0.84, -0.78, 1.88, 0.21], [-0.38, 0.70, -1.28, 1.44, 0.20], [-0.56, 0.44, -1.42, 0.86, 0.17]];
  [4, 0, 3, 1, 2].forEach(i => { const [f0, u0, f1, u1, w] = F[i], z = o.size || 1, a = H.xy([f0, u0, 0]), e = H.xy([f0 + (f1 - f0) * z + 0.05 * Math.sin(s + i * 1.7), u0 + (u1 - u0) * z + 0.04 * Math.sin(s * 1.3 + i), 0]); form([curve(beLock(a, e, w * 100, -15, 7 + 4 * Math.sin(s + i)))], { ...coatOf(o.colors[i % o.colors.length], { rim: '#fff0a0' }), sh: 9, rw: 3.2, lw }); });
}
// ---------- the long tail of a phoenix: plumes that stream in the air and lie along the ground, each ending in a flame with an eye
function bePlumes(o, a, p, env) {
  const K = drawWild.kit, r0 = a.tail[2][0], e0 = a.tail[2][1], a0 = Math.atan2(e0[1] - r0[1], e0[0] - r0[0]), t = env.t || 0, n = 12, W = o.w * BK, fly = clamp((p.alt || 0) / 40);
  o.set.forEach(([spread, len2, col], k) => {
    const L = o.len * len2, seg = L / n; let ang = a0 + spread * (0.6 + 0.4 * p.fan) * 0.9, q = r0.slice(); const P = [q], floor = -7.5 - 1.6 * k; for (let i = 1; i <= n; i++) {
      const want = Math.PI - 0.10 * fly + 0.10 * Math.sin(t * 3.2 - i * 0.5 + k) * (0.3 + 0.7 * fly) + spread * 0.5 * fly, turn = lerp(0.05, 0.16, fly); ang += (Math.atan2(Math.sin(want - ang), Math.cos(want - ang))) * turn + 0.05 * Math.sin(t * 2.4 - i * 0.6 + k * 1.4) * (0.35 + fly);
      let x = q[0] + Math.cos(ang) * seg, y = q[1] + Math.sin(ang) * seg; if (y > floor) { y = Math.min(floor, q[1] + seg * 0.5) + 0.0; const d = Math.sqrt(Math.max(0, seg * seg - (y - q[1]) ** 2)); x = q[0] - d; ang = lerp(ang, Math.PI, 0.7); } if (!fly && i > n - 3) y -= (i - n + 3) * 1.2 * (k % 2); q = [x, y]; P.push(q); }
    const S = P.map(([x, y]) => [x * BK * (1 - 0.90 * VW) + (k - 2) * 7 * VW, y * BK]), nn = i => { const u = S[Math.max(0, i - 1)], v = S[Math.min(n, i + 1)], d = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return [-(v[1] - u[1]) / d, (v[0] - u[0]) / d]; }, up = [], dn = []; for (let i = 0; i <= n - 2; i += 2) { const m = nn(i), w = W * lerp(0.62, 0.36, i / n), lick = i ? 1.7 : 1; up.push([S[i][0] + m[0] * w, S[i][1] + m[1] * w, 0]); dn.unshift([S[i][0] - m[0] * w, S[i][1] - m[1] * w, 0]); if (i && i < n - 2) { const j = nn(i + 1); up.push([S[i + 1][0] + j[0] * w * lick, S[i + 1][1] + j[1] * w * lick, 1]); dn.unshift([S[i + 1][0] - j[0] * w * lick, S[i + 1][1] - j[1] * w * lick, 1]); } }
    form([curve([...up, [...S[n - 1], 0], ...dn])], { ...coatOf(col, { rim: '#ffe89a' }), sh: W * 0.28, rw: 2.8, lw: LW() }); stroke(S.slice(0, n - 1), W * 0.30, o.quill || '#ffe08a', 0.3);
    const m = S[n], d = Math.atan2(m[1] - S[n - 2][1], m[0] - S[n - 2][0]), z = W * 1.75, q2 = (x, y, c) => [m[0] + (x * Math.cos(d) - y * Math.sin(d)) * z, m[1] + (x * Math.sin(d) + y * Math.cos(d)) * z, c || 0], leaf = s => curve([q2(-1.25 * s, 0), q2(-0.5 * s, -0.72 * s), q2(0.22 * s, -0.62 * s), q2(1.15 * s, -0.12 * s, 1), q2(0.30 * s, 0.60 * s), q2(-0.45 * s, 0.72 * s)]); form([leaf(1)], { ...coatOf(o.tip || '#ffc23a', { shade: '#e0762f' }), sh: z * 0.16, rw: 3, lw: LW() }); g.fillStyle = o.ring || '#f0522f'; g.fill(leaf(0.62)); g.fillStyle = o.eye || '#2fb6a8'; g.fill(leaf(0.34));
  });
}
return { prepare, draw, specOf, quad: drawQuad, wild: drawWild, gait: G2, hair: Object.keys(HAIR), hats: Object.keys(HATS), shoes: Object.keys(SHOES), eyes: Object.keys(EYEC) };
});
