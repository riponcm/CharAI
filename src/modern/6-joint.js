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
  const inner = (i === (REAR ? 0 : 1)) !== (LX < 0), rim = () => form(all, { fill: 'rgba(0,0,0,0)', lw: 0, sh: 0, rim: paint.rim, rw: (paint.rw || 3.4) * WEIGHT });   // inner: the side toward the trunk is the shaded one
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
// the back: the spine, the edges of the shoulder blades and two small lines at the waist
function bareBackLines(X, S, T) { const c = rgba(C.skinD, 0.5), w = S.rib.w, k = LW() * 0.95, E = (u, z) => pt(X.front(u, z, 0.004)); g.save(); clipTo(X.torso());
  stroke([E(0.90, 0), E(0.6, 0), E(0.34, 0), E(0.12, 0)], k * 1.1, c, 0.05);
  for (const s of [1, -1]) { stroke([E(0.90, s * w * 0.75), E(0.78, s * w * 0.55), E(0.68, s * w * 0.80), E(0.66, s * w * 1.25)], k, c, 0.05); stroke([E(0.16, s * w * 0.55), E(0.10, s * w * 0.42), E(0.05, s * w * 0.45)], k * 0.9, c, 0.05); }
  g.restore(); }
function bareArm(a, i, B) {
  const t = B.arm, z = Math.sqrt(t), F = handFrame(a.hel || a.el, a.wr, i, { turn: a.hand.turn + (a.turn || 0), flex: a.hand.flex, dev: a.dev || 0 }), hd = hand3(F, a.hand, B.hand), at = L => sw(L.map(([u, r]) => R4(at3(a.sh, a.el, u), r * t)), 18);
  const fore = sw([R4(a.el, 0.037 * t), R4(at3(a.el, a.wr, 0.26), 0.041 * t), R4(at3(a.el, a.wr, 0.7), 0.030 * z), R4(a.wr, 0.0245 * z)], 16), up = [[0.46, 0.0455], [0.66, 0.0455], [0.88, 0.038], [1, 0.037]];
  joined(a, i, [at([[0, 0.050], [0.24, 0.0535], ...up]), fore, ...hd.all], [shadeTop(a, u => (u < 0.24 ? 0.0535 : u < 0.66 ? 0.0455 : 0.038) * t), fore, ...hd.all], [0.0535 * t, 0.0455 * t], B.bare, { fill: C.skin, details: () => (B.stub || hd.details()), shade: P => tint(P, 0.020), rim: C.rim });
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
