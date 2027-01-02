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
