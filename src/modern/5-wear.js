// Colours, cloth, arms, legs and shoes.
let LX = 1, g = new SvgCtx(), C = {}, cam = { s: 560, x: 0, y: 0 }, sP = 0.58, cP = 0.8146, WEIGHT = 1;
const sT = Math.sin(6 * D), cT = Math.cos(6 * D);
// The body is turned toward the viewer by sliding depth sideways, so steps keep their full length and planted feet stay put.
// kF is how much of the forward direction still runs across the screen: 1 in the usual view, 0 when the person faces the camera.
let kF = 1, VW = 0;
// From behind (docs/PEOPLE.md): REAR is 1 while the camera looks at the back, HB while a head is drawn from behind (6-back.js).
// VA is the side of a round body the viewer sees, in degrees from the usual view: rings and belts run round it.
// SL is how much higher a point on the floor lies for every metre it is farther off (only when people walk in depth or show their back).
let REAR = 0, HB = 0, VA = 0, SL = 0, CAMH = 0.9;
const pj = p => [cam.x + (p[0] * kF - p[2] * sP) * cam.s, cam.y + (-p[1] * cT + p[2] * cP * sT + (SL ? p[0] * sP * SL * (1 - p[1] / CAMH) : 0)) * cam.s, p[0] * sP + p[2] * cP];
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
  form(all, { fill: C.skin, lw: LW(), sh: 0 }); if (!B.stub) hd.details(); tint(all, 0.020); form(all, { fill: 'rgba(0,0,0,0)', lw: 0, sh: 0, rim: C.rim, rw: 3.4 * WEIGHT });
  if (B.glove) { const c = fabric(B.glove), old = C, d = nrm(sub(a.wr, a.el)); C = Object.assign({}, C, { skin: c[0], skinS: c[1], skinD: c[2], rim: c[3], nail: 'rgba(0,0,0,0)' }); form(hd.all, { fill: c[0], shade: c[1], sh: 0.012 * cam.s, rim: c[3], rw: 3, lw: LW() }); hd.details(); band(a.wr, d, 0.014 * B.hand, 0.0245 * z + 0.010, c, { sh: 0.01 }); C = old; }
  return F;
}
const VIEWD = [sP * cT, sT, cP * cT], TH0 = Math.asin(0.58), setView = v => { REAR = 0; if (v < 0) return setBack(-v); const a = lerp(TH0, Math.PI / 2, v); VW = v; VA = 54.5 * v; sP = v ? Math.sin(a) : 0.58; cP = v ? Math.cos(a) : 0.8146; kF = v ? Math.cos(a) / Math.cos(TH0) : 1; VIEWD[0] = sP * cT; VIEWD[2] = cP * cT; }, opens = d => dot(nrm(d), VIEWD) > 0.06;
// b: 0 = the usual view, 0.45 = seen from behind at an angle, 1 = straight from behind
const setBack = b => { const a = lerp(TH0, -Math.PI / 2, 1 - Math.pow(1 - clamp(b), 2.13)); REAR = a < 0 ? 1 : 0; VW = clamp((-a - TH0) / (Math.PI / 2 - TH0)); VA = (a - TH0) / D; sP = Math.sin(a); cP = Math.cos(a); kF = a > -TH0 ? 1 : Math.cos(a) / Math.cos(TH0); VIEWD[0] = sP * cT; VIEWD[2] = cP * cT; };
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
    form(all, { fill: C.skin, lw: LW() / Math.max(1, z), sh: 0 }); if (REAR) heelSide(l, F, all); else F.details(all);
    if (!REAR) for (const w of F.toes) { const n = pj(add(w.P[2], [w.r * 0.55, w.r * 0.45, 0])); g.fillStyle = C.nail; g.fill(ell(n[0], n[1], w.r * 0.46 * cam.s, w.r * 0.40 * cam.s)); }
    if (z > 1) { g.restore(); cam = old; } });
}
// the foot from behind: the same locked foot, with the tendon over the heel
function heelSide(l, F, all) { F.details(all); const up = nrm(sub(l.knee, l.ank)), c = 'rgba(124,58,58,.55)'; for (const s of [-1, 1]) ln([add(F.F.put(-0.030, 0.02, s * 0.011), up, 0.055), F.F.put(-0.045, 0.012, s * 0.012), F.F.put(-0.055, -0.018, s * 0.017)], 2.4, c, 0.05); }
// a shoe from behind: the stiff heel piece and its seam
function heelSeam(st, U, P, l, up, h, c) { const n = -Stride.ANK, line = rgba(c[2], 0.9); g.save(); clipTo(U); if (h > 0.08) ln([add(add(l.ank, up, h * 0.95), [-0.05, 0, 0]), add(add(l.ank, up, h * 0.4), [-0.05, 0, 0]), P.put(-0.064, n + 0.02, 0)], 2.6, line, 0.3); else ln([P.put(-0.05, n + 0.085, 0), P.put(-0.062, n + 0.03, 0)], 2.6, line, 0.3);
  ln([P.put(0.03, n + 0.035, -0.045), P.put(-0.04, n + 0.066, -0.028), P.put(-0.064, n + 0.070, 0), P.put(-0.04, n + 0.066, 0.028), P.put(0.03, n + 0.035, 0.045)], 2.6, line, 0.3); g.restore(); }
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
    shoeShape(st, U, P, l, up, h, k); const away = SL && !REAR && VW > 0.3 && l.foot.th > 12, sole = () => flatSole(l, P, fabric(w.sole || (st === null || w.style === 'sneaker' ? '#f4ead8' : mulC(c[0], 0.5))), W, 0.026); if (away) sole(); cloth(U, c, { sh: 0.026 });   // walking toward the viewer, the sole of the foot behind looks away
    if (st.cap && !REAR) { g.save(); clipTo(U); const z = pj(P.toe(0.178, n + 0.02, 0.004)); g.fillStyle = typeof st.toe === 'string' ? st.toe : '#fbeedb'; g.fill(ell(z[0], z[1], 0.050 * cam.s, 0.034 * cam.s)); g.restore(); }
    if (!away) sole();
    if (st.laces && !REAR) for (const f of [0.055, 0.078, 0.100]) { const y = 0.016 - (f - 0.055) * 0.5; ln([P.put(f, y, -0.022), P.put(f + 0.004, y + 0.008, 0), P.put(f, y, 0.022)], 3, w.laceColor || '#fff6e6', 0.4); }
    shoeDetail(st, U, P, l, up, h, c, w, k); if (REAR) heelSeam(st, U, P, l, up, h, c); if (w.cuff) band(add(l.ank, up, h - 0.002), up, 0.022, 0.062 * W, fabric(w.cuff)); });
}
