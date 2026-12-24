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
