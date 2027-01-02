// The locked CharAI hand, seen from any side. Do not change its shape.
const HandLib = (function () { let g, cam = { s: 875 }, sP = 1, cP = 0, sT = 0, cT = 1, O = [0, 0]; const C = { skin: '#c67a52', nail: '#eab391' }, LW = () => 3.0;
// Drawing kit shared by the concept films (taken from concept.html). The page sets up: Q, W, H, g, scr, scrC, C.
// ---------- maths
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, D = Math.PI / 180;
const smooth = u => { u = clamp(u); return u * u * (3 - 2 * u); };
const E = { s: smooth, l: u => clamp(u), i: u => clamp(u) ** 2.4, o: u => 1 - (1 - clamp(u)) ** 2.6,
  b: u => { u = clamp(u); const c = 1.9; return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2; } };       // b = overshoot, then settle
// keys: [time, value(s), ease into this key]
function tr(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) {
    const a = keys[i - 1], b = keys[i], u = (E[b[2] || 's'])((t - a[0]) / (b[0] - a[0]));
    return mix(a[1], b[1], u);
  }
  return keys[keys.length - 1][1];
}
const mix = (a, b, u) => typeof a === 'number' ? lerp(a, b, u) : Array.isArray(a) ? a.map((v, i) => mix(v, b[i], u))
  : Object.fromEntries(Object.keys(a).map(k => [k, mix(a[k], b[k], u)]));
const noise = (t, s = 0) => Math.sin(t * 1.7 + s) * 0.5 + Math.sin(t * 2.9 + s * 2.3) * 0.3 + Math.sin(t * 5.1 + s * 4.1) * 0.2;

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
const ell = (x, y, a, b, r = 0) => { const P = new Path2D(); P.ellipse(x, y, a, b, r, 0, 7); return P; };

// One body form made of several overlapping paths. Ink goes under everything, so parts merge without seams;
// the ink is heavier on the shadow side; shade and rim are the form minus itself moved toward or away from the light.
function form(paths, o) {
  const M = g.getTransform(), sc = Math.hypot(M.a, M.b), lw = o.lw === undefined ? 3.4 : o.lw;
  if (lw) {
    g.save(); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = o.ink || INK;
    g.lineWidth = lw * 1.25; for (const p of paths) g.stroke(p);
    g.setTransform(new DOMMatrix([1, 0, 0, 1, -lw * 0.42 * sc, lw * 0.42 * sc]).multiply(M)); g.lineWidth = lw * 1.5; for (const p of paths) g.stroke(p);
    g.restore();
  }
  g.fillStyle = o.fill; for (const p of paths) g.fill(p);
  const pass = (col, dx, dy, blur, a = 1) => {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const pad = (Math.abs(dx) + Math.abs(dy) + blur * 3) * sc + 4;
    for (const p of paths) for (const [i, j] of [[0, 1], [2, 1], [0, 3], [2, 3]]) { const X = M.a * p.bb[i] + M.c * p.bb[j] + M.e, Y = M.b * p.bb[i] + M.d * p.bb[j] + M.f; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
    x0 = Math.max(0, Math.floor(x0 - pad)); y0 = Math.max(0, Math.floor(y0 - pad)); x1 = Math.min(scrC.width, Math.ceil(x1 + pad)); y1 = Math.min(scrC.height, Math.ceil(y1 + pad)); const w = x1 - x0, h = y1 - y0; if (w <= 0 || h <= 0) return;
    scr.save(); scr.setTransform(1, 0, 0, 1, 0, 0); scr.beginPath(); scr.rect(x0, y0, w, h); scr.clip(); scr.clearRect(x0, y0, w, h);
    scr.setTransform(M); scr.fillStyle = col; for (const p of paths) scr.fill(p);
    scr.globalCompositeOperation = 'destination-out'; if (blur) scr.filter = `blur(${blur * sc}px)`;
    scr.setTransform(new DOMMatrix([1, 0, 0, 1, dx * sc, dy * sc]).multiply(M)); scr.fillStyle = '#000'; for (const p of paths) scr.fill(p); scr.restore();
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha *= a; g.drawImage(scrC, x0, y0, w, h, x0, y0, w, h); g.restore();
  };
  const s = o.sh === undefined ? 16 : o.sh;
  if (o.shade && s) pass(o.shade, s, -s * 0.55, s * 0.12);
  if (o.shade2 && s) pass(o.shade2, s * 0.42, -s * 0.3, s * 0.3, 0.75);
  if (o.rim) pass(o.rim, -(o.rw || 3.4), (o.rw || 3.4) * 0.55, 0.5);
}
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

// pose: c curl of index..little 0..1, sp spread, th thumb out 0..1, ph turn (0 = palm to us, 180 = back of the hand), wr wrist bend, pl palm length
const FING = [[56, 17, 15, 12, 10, 8.4, 7], [60, 5.5, 17, 13, 10, 8.6, 1], [57, -6, 15, 12, 10, 8.2, -6], [50, -16.5, 11, 9, 8.5, 7.2, -15]];
const HAND = { rest: { c: [0.14, 0.18, 0.24, 0.32], sp: 0.75, th: 0.95, ph: 172, wr: 0, pl: 0.66 }, open: { c: [0.10, 0.04, 0.10, 0.18], sp: 1.7, th: 1.5, ph: 12, wr: 6, pl: 1 }, reach: { c: [0.08, 0.30, 0.46, 0.58], sp: 0.9, th: 0.75, ph: 24, wr: -10, pl: 1 } };
function hand(h, m) {   // drawn along +x from the wrist at 0,0; m = 1 or -1 mirrors it
  const cs = Math.cos(h.ph * D), sn = Math.sin(h.ph * D), pr = (x, y, z) => [x, m * (y * cs - z * sn), y * sn + z * cs];
  const px = x => 12 + (x - 12) * h.pl;
  const digits = FING.map(([kx, ky, l1, l2, l3, rad, sp], i) => { const a = sp * h.sp * D, k = h.c[i]; let x = px(kx) - 6, y = ky, z = 0, b = 0; const P = [pr(x, y, z)];
    for (const [l, bend] of [[l1 + 6, 52], [l2, 78], [l3, 46]]) { b += bend * k * D; x += l * Math.cos(b) * Math.cos(a); y += l * Math.cos(b) * Math.sin(a); z += l * Math.sin(b); P.push(pr(x, y, z)); }
    return { P, R: [rad * 1.03, rad, rad * 0.94, rad * 0.8] }; });
  const ta = lerp(16, 50, h.th) * D, t0 = [px(20), 12, 3], t1 = [t0[0] + 21 * Math.cos(ta), t0[1] + 21 * Math.sin(ta), 6], t2 = [t1[0] + 15 * Math.cos(ta - 0.3), t1[1] + 15 * Math.sin(ta - 0.3), 8], t3 = [t2[0] + 9 * Math.cos(ta - 0.42), t2[1] + 9 * Math.sin(ta - 0.42), 8];
  digits.push({ P: [t0, t1, t2, t3].map(q => pr(...q)), R: [12.5, 9.6, 8.6, 6.6], thumb: 1 });
  for (const d of digits) { d.path = tube(d.P.map((q, i) => [q[0], q[1], d.R[i]]), 20); d.z = (d.P[2][2] + d.P[3][2]) / 2; }
  const W = 0.35 + 0.65 * Math.abs(cs), sg = m * (cs < 0 ? -1 : 1), hull = [[4, -13], [px(24), -21], [px(48), -25], [px(60), -14], [px(66), 5], [px(60), 21], [px(42), 25], [px(24), 21], [4, 13]].map(([x, y]) => [x, y * W * sg]);
  const palm = [curve(hull), tube([[-14, 0, 14], [10, 0, 14.5], [px(40), 0, 13]], 12), ...digits.slice(0, 4).map(d => tube([[px(22), d.P[0][1] * 0.5, 11], [d.P[0][0], d.P[0][1], d.R[0]]], 8))];
  const all = [...palm, ...digits.map(d => d.path)], line = 'rgba(120,48,72,.9)', fillP = () => { g.fillStyle = C.skin; for (const p of palm) g.fill(p); };
  g.save(); g.lineJoin = g.lineCap = 'round'; form(all, { fill: C.skin, lw: 3.1, sh: 0 });
  // far digits, then the palm, then the near ones; each has its own thin contour so fingers read one by one
  const dig = d => { g.strokeStyle = line; g.lineWidth = 3; g.stroke(d.path); g.fillStyle = C.skin; g.fill(d.path); };
  const pz = 0.01, far = digits.filter(d => d.z <= pz).sort((a, b) => a.z - b.z), near = digits.filter(d => d.z > pz).sort((a, b) => (a.thumb ? 1 : 0) - (b.thumb ? 1 : 0) || a.z - b.z);
  far.forEach(dig); fillP();
  for (const d of near) { dig(d); const q = d.P[0], e = d.P[1]; g.fillStyle = C.skin; g.fill(ell(q[0], q[1], d.R[0] + 3.4, d.R[0] + 3.4)); if (d.thumb) g.fill(ell(q[0] - 6, q[1], d.R[0] + 2, d.R[0] + 2)); }
  // shade the whole hand as one form
  g.globalCompositeOperation = 'multiply'; form(all, { fill: 'rgba(255,255,255,0)', lw: 0, shade: '#cf98a4', sh: 11 }); g.globalCompositeOperation = 'source-over'; form(all, { fill: 'rgba(0,0,0,0)', lw: 0, sh: 0, rim: C.rim, rw: 2.4 });
  if (cs > 0.3) { g.globalAlpha = (cs - 0.3) / 0.7; const Y = v => v * W * sg; stroke([[px(19), Y(0)], [px(33), Y(1)], [px(45), Y(9)]], 2.6, 'rgba(160,76,92,.6)', 0.1); }
  if (cs < -0.3) { g.globalAlpha = 0.85; for (const d of digits.slice(0, 4)) { const e = d.P[3], q = d.P[2], an = Math.atan2(e[1] - q[1], e[0] - q[0]); g.fillStyle = 'rgba(255,222,204,.8)'; if (h.c[0] < 0.6) g.fill(ell(e[0] + 1.2, e[1], 4.6, 3.1, an)); stroke([[d.P[0][0] - 1, d.P[0][1] - 5], [d.P[0][0] + 2, d.P[0][1]], [d.P[0][0] - 1, d.P[0][1] + 5]], 1.8, 'rgba(160,76,92,.32)', 0.1); } }
  g.restore();
}

function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

// Drawing in space, shared by walk.html and lineup.html. The page sets up pj, cam, LW.
function limb(p, n) {
  const P = new Path2D(), S = sample(p, n); let a = null;
  for (const b of S) { const [x, y] = b, r = Math.max(0.1, Math.abs(b[2])); box(P, x, y, r); P.moveTo(x + r, y); P.arc(x, y, r, 0, 7);
    if (a) { const dx = x - a[0], dy = y - a[1], d = Math.hypot(dx, dy), q = a[2]; if (d > Math.abs(r - q) + 0.01) { const m = Math.atan2(dy, dx), k = Math.acos((q - r) / d), e = [[a[0] + q * Math.cos(m - k), a[1] + q * Math.sin(m - k)], [x + r * Math.cos(m - k), y + r * Math.sin(m - k)], [x + r * Math.cos(m + k), y + r * Math.sin(m + k)], [a[0] + q * Math.cos(m + k), a[1] + q * Math.sin(m + k)]]; e.forEach((v, i) => i ? P.lineTo(v[0], v[1]) : P.moveTo(v[0], v[1])); P.closePath(); } }
    a = [x, y, r]; }
  return P;
}
const sw = (pts, n = 24) => limb(pts.map(p => { const q = pj(p); return [q[0], q[1], p[3] * cam.s]; }), Math.max(6, Math.round(n * 0.55)));      // a limb: balls swept along a curve in space
const at3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u)), add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), sub = (a, b) => a.map((v, i) => v - b[i]), len = a => Math.hypot(...a), nrm = a => { const l = len(a) || 1; return a.map(v => v / l); };
const pt = p => { const q = pj(p); return [q[0], q[1]]; }, ln = (pts, w, c, tp = 0.1) => stroke(pts.map(pt), w * LW() / 2.7, c, tp);
const arcm = (p, r, a0, a1, w, c) => { const q = pj(p), R = r * cam.s; stroke([0, 0.33, 0.66, 1].map(u => { const a = lerp(a0, a1, u) * D; return [q[0] + R * Math.cos(a), q[1] + R * Math.sin(a)]; }), w * LW() / 2.7, c, 0.05); };
// outline of many balls pulled tight, for the chest and the shorts
function wrap(balls) {
  const P = []; for (const b of balls) { const q = pj(b), r = b[3] * cam.s; for (let i = 0; i < 20; i++) P.push([q[0] + r * Math.cos(i * Math.PI / 10), q[1] + r * Math.sin(i * Math.PI / 10)]); }
  P.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const x = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = A => { const h = []; for (const p of A) { while (h.length > 1 && x(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; };
  const hull = [...half(P), ...half(P.slice().reverse())], R = new Path2D(); hull.forEach((p, i) => { box(R, p[0], p[1]); i ? R.lineTo(p[0], p[1]) : R.moveTo(p[0], p[1]); }); R.closePath(); return R;
}

function pj(p) { return [O[0] + cam.s * (p[0] * cP - p[2] * sP), O[1] - cam.s * (p[1] * cT - (p[0] * sP + p[2] * cP) * sT), (p[0] * sP + p[2] * cP) * cT + p[1] * sT]; }
const back = (x, y, d) => { x = (x - O[0]) / cam.s; y = -(y - O[1]) / cam.s; return [x * cP + d * sP, y, -x * sP + d * cP]; };
let tmp; function crescent(paths, dx, dy, col, al, op) { tmp = tmp || document.createElement('canvas'); tmp.width = g.canvas.width; tmp.height = g.canvas.height; const t = own(tmp.getContext('2d')); t.setTransform(g.getTransform()); t.fillStyle = col; paths.forEach(p => t.fill(p)); t.globalCompositeOperation = 'destination-out'; t.translate(dx, dy); paths.forEach(p => t.fill(p)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = al; if (op) g.globalCompositeOperation = op; g.drawImage(tmp, 0, 0); g.restore(); }
function shadePart(p) { crescent([p], 5.5, -2, '#7d3b33', .85); crescent([p], -3, 1.6, '#e9a878', .85); }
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
    g.save(); g.lineJoin = g.lineCap = 'round'; const put = p => { g.strokeStyle = line; g.lineWidth = w * (p.fold ? 1.0 : 1.4); g.stroke(p.path); g.fillStyle = C.skin; g.fill(p.path); shadePart(p.path);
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

return { H3, mixH, arm(ctx, o) { g = ctx; const y = (o.yaw === undefined ? 78 : o.yaw) * D; sP = Math.sin(y); cP = Math.cos(y); sT = 0; cT = 1; if (o.cam) { sP = Math.sin(o.cam.psi); cP = Math.cos(o.cam.psi); sT = Math.sin(o.cam.tip); cT = Math.cos(o.cam.tip); cam.s = o.cam.s; O = o.cam.o; } else { cam.s = 875; O = [0, 0]; } const k = o.size || .95, el = o.cam ? o.el : back(o.el[0], o.el[1], 0), wr = o.cam ? o.wr : back(o.wr[0], o.wr[1], o.fwd || 0), ha = o.hand || H3.relax;
  const F = handFrame(el, wr, o.i, { turn: ha.turn + (o.turn || 0), flex: ha.flex + (o.flex || 0), dev: o.dev || 0 }), hd = hand3(F, ha, k), R4 = (q, r) => [...q, r * k], ft = o.fat || 1, fo = sw([...(o.sh ? [R4(o.sh, .046 * ft), R4(at3(o.sh, el, .55), .043 * ft)] : []), R4(el, .037 * ft), R4(at3(el, wr, .28), .040 * ft), R4(at3(el, wr, .7), .030 * lerp(1, ft, .6)), R4(wr, .0235)], o.sh ? 34 : 18), all = [fo, ...hd.all];
  g.save(); g.lineJoin = 'round'; g.strokeStyle = '#4a1f26'; g.lineWidth = 6; all.forEach(p => g.stroke(p)); g.translate(-1.4, 1.4); all.forEach(p => g.stroke(p)); g.restore(); g.fillStyle = C.skin; all.forEach(p => g.fill(p)); hd.details();
  crescent(all, 15, -7, '#a8604e', .5, 'multiply'); crescent(all, 7, -3.5, '#8a4538', .6); crescent(all, -5, 3.5, '#f0b283', .7); if (o.dark) crescent(all, 999, 0, '#3a2040', o.dark); return { all, wr: pj(wr), el: pj(el), F, pt: (x, y, z) => pj(F.o.map((v, q) => v + k * (x * F.x[q] + y * F.y[q] + z * F.z[q]))) }; } }; })();
