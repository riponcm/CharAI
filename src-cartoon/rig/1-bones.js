// The new body rig, part 1: one skeleton with depth. Everything is measured in the person's own space:
//   f forward, r to the person's right, u up, origin on the floor under the person. A view only decides how we look at it.
// Sideways numbers in a pose (the middle number of at, aim, palm, pole) are always "away from the middle of the body", for the right and for the left side.
// A person = a spec (build, colours, clothes). A pose = angles for the trunk, and for each arm and leg either angles or a place to reach.
const RIG = {};
(R => {
  const D2R = Math.PI / 180, add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const vlen = a => Math.hypot(a[0], a[1], a[2]), norm = a => { const l = vlen(a) || 1; return mul(a, 1 / l); }, mixv = (a, b, t) => a.length === 3 ? [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t] : a.map((v, i) => v + (b[i] - v) * t), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const perp = (v, ax) => add(v, ax, -dot(v, ax));                                     // the part of v that is square to the unit vector ax
  const sum = (...l) => { let x = 0, y = 0, z = 0; for (let i = 0; i < l.length; i++) { const v = l[i][0], k = l[i][1] ?? 1; x += v[0] * k; y += v[1] * k; z += v[2] * k; } return [x, y, z]; };
  // a frame is { f, r, u }. + pitch leans forward, + roll leans to the right, + turn turns to the right (degrees)
  const swing = (a, b, d) => { const c = Math.cos(d * D2R), s = Math.sin(d * D2R); return [sum([a, c], [b, s]), sum([b, c], [a, -s])]; };
  const pitch = (B, d) => { const [u, f] = swing(B.u, B.f, d); return { f, r: B.r, u }; }, roll = (B, d) => { const [u, r] = swing(B.u, B.r, d); return { f: B.f, r, u }; }, turn = (B, d) => { const [f, r] = swing(B.f, B.r, d); return { f, r, u: B.u }; };
  const ONE = { f: [1, 0, 0], r: [0, 1, 0], u: [0, 0, 1] }, bend = (B, q = {}) => roll(pitch(turn(B, q.turn || 0), q.pitch || 0), q.roll || 0);
  const mixB = (A, B, t) => { const u = norm(mixv(A.u, B.u, t)), f = norm(perp(mixv(A.f, B.f, t), u)); return { u, f, r: norm(perp(perp(mixv(A.r, B.r, t), u), f)) }; };
  Object.assign(R, { add, mul, dot, vlen, norm, mixv, cross, perp, sum, pitch, roll, turn, bend, mixB, ONE, D2R });

  // ---- the build. Natural grown-up, shares of the whole height. heads = how many heads tall (6.8 natural, 5.5 cartoon, 4.5 child)
  const BUILD = { H: 1000, heads: 6.8, leg: 1, torso: 1, arm: 1, neck: 1, shoulder: 1, hips: 1, waist: 1, chest: 1, belly: 0, bust: 0, limb: 1, arms: 1, hand: 1, foot: 1, headw: 1 };
  R.build = spec => {
    if (spec._b) return spec._b; const q = { ...BUILD, ...(spec.build || {}) }, H = q.H, hh = 1 / q.heads;
    const L = { ankle: .066 * q.foot ** .5, shin: .219 * q.leg, thigh: .240 * q.leg, hipDrop: .030, p2w: .076 * q.torso, w2c: .090 * q.torso, c2n: .105 * q.torso, gap: .029 * q.neck }, tot = Object.values(L).reduce((a, b) => a + b, 0), k = (1 - hh) / tot; for (const n in L) L[n] *= k * H;
    const W = H * k ** .5, B = { ...q, L, W, hh: hh * H, hipR: .047 * W * q.hips, shR: .081 * W * q.shoulder, shDrop: .046 * k * H * q.torso, up: .158 * k * H * q.arm, fore: .139 * k * H * q.arm, handS: .00098 * H * k ** .5 * q.hand, foot: H * k ** .5 * q.foot, K: k };
    B.stand = L.ankle + L.shin + L.thigh + L.hipDrop - .0012 * H;                                            // height of the pelvis when standing: the knees never lock completely
    return spec._b = B; };

  // two bones from a to c with the middle joint toward pole
  R.ik3 = (a, c, l1, l2, pole) => { const d = add(c, a, -1), D0 = vlen(d), D = Math.min(Math.max(D0, Math.abs(l1 - l2) + 1), (l1 + l2) * .9995), x = D0 ? mul(d, 1 / D0) : [0, 0, -1], n = norm(perp(pole, x)), cs = (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), sn = Math.sqrt(Math.max(0, 1 - cs * cs));
    return { m: sum([a, 1], [x, l1 * cs], [n, l1 * sn]), c: add(a, x, D), n, short: Math.max(0, D0 - D) }; };

  // ---- pose: everything left out is the relaxed standing value
  const ARM = { swing: -5, out: 7, twist: 14, bend: 13 }, HAND = { shape: 'rest', roll: 0, flex: 4, side: 0 };
  R.STAND = { root: [0, 0, 0], pelvis: {}, spine: {}, neck: {}, head: {}, face: {}, shR: {}, shL: {}, armR: ARM, armL: ARM, handR: HAND, handL: HAND, legR: { at: [-6, 52, 0], yaw: 12 }, legL: { at: [6, 52, 0], yaw: 12 } };
  const merge = (a, b) => { if (b === undefined) return a; if (!b || typeof b !== 'object' || Array.isArray(b) || !a || typeof a !== 'object' || Array.isArray(a)) return b; const o = { ...a }; for (const k in b) o[k] = merge(a[k], b[k]); return o; };
  R.merge = merge; R.pose = (...l) => l.reduce(merge, R.STAND);

  // skeleton: joints in the person's space, in pixels at scale 1. Places in a pose are written for a person of 1000 and fitted here:
  // arms: at = a point in `space`: 'chest' (from the base of the neck), 'head' (from the middle of the head, in head heights x 100), 'root' (from the floor), 'hip' (from the pelvis)
  R.bones = (spec, pose) => {
    const B = R.build(spec), L = B.L, p = pose.full ? pose : R.pose(pose), J = { p, B }, s = B.H / 1000, lg = (L.thigh + L.shin) / 459, tr = (L.p2w + L.w2c + L.c2n) / 271, ar = (B.up + B.fore) / 297;
    const root = p.root, P = [root[0] * lg, root[1] * lg, B.stand + root[2] * lg], Bp = bend(ONE, p.pelvis), sp = p.spine, half = { pitch: (sp.pitch || 0) * .5, roll: (sp.roll || 0) * .5, turn: (sp.turn || 0) * .5 }, Bw = bend(Bp, half), Bc = bend(Bw, half);
    const waist = add(P, Bp.u, L.p2w), chest = add(waist, Bw.u, L.w2c), neck = add(chest, Bc.u, L.c2n), Bl = bend({ f: norm([Bc.f[0], Bc.f[1], 0]), r: norm([Bc.r[0], Bc.r[1], 0]), u: [0, 0, 1] }, {}), hd = p.head, lvl = hd.level ?? .75;
    const Bn = bend(mixB(Bc, Bl, lvl * .45), p.neck), nl = L.gap + B.hh * .24, skull = sum([neck, 1], [Bn.u, nl], [Bn.f, .010 * B.H]), Bh = bend(mixB(Bn, { ...Bl }, lvl), { turn: hd.yaw || 0, pitch: hd.pitch || 0, roll: hd.tilt || 0 }), head = sum([skull, 1], [Bh.u, B.hh * .26], [Bh.f, B.hh * .035]);
    Object.assign(J, { P, waist, chest, neck, skull, head, Bp, Bw, Bc, Bn, Bh });
    for (const [n, sd] of [['R', 1], ['L', -1]]) {
      const q = p['sh' + n], out = mul(Bc.r, sd), S0 = sum([neck, 1], [Bc.u, -B.shDrop], [out, B.shR], [Bc.f, -.004 * B.H]), a = p['arm' + n]; let up = q.up || 0, fw = q.fwd || 0, S, E, W, n0;
      // the collar bone helps a raised arm: it lifts by itself above the horizontal
      const lift = (d) => { const e = dot(d, Bc.u), v = Math.max(0, e + .15) * .030 * B.H; return sum([S0, 1], [Bc.u, up * B.H / 1000 + v], [Bc.f, fw * B.H / 1000], [out, -v * .35]); };
      if (a.free) { S = lift(norm(sum([Bc.f, a.free[0][0]], [out, a.free[0][1]], [Bc.u, a.free[0][2]]))); let T = sum([S, 1], [Bc.f, a.free[0][0]], [out, a.free[0][1]], [Bc.u, a.free[0][2]]); for (const q of a.pins || []) if (q) { const sp_ = q[0].space, F = sp_ === 'head' ? [head, Bh, B.hh / 100] : sp_ === 'hip' ? [P, Bp, tr] : [[0, 0, 0], ONE, s], v = q[0].at, w = sum([F[0], 1], [F[1].f, v[0] * F[2]], [F[1].r, v[1] * F[2] * sd], [F[1].u, v[2] * F[2]]); T = R.mixv(T, w, Math.max(0, Math.min(1, q[1])) ** 2); } const pole = sum([Bc.f, a.free[1][0]], [out, a.free[1][1]], [Bc.u, a.free[1][2]]), k = R.ik3(S, T, B.up, B.fore, pole); E = k.m; W = k.c; J['short' + n] = k.short; n0 = mul(k.n, -1); }
      else if (a.at) { const sc = a.space || 'chest', F = sc === 'chest' ? [neck, Bc, ar] : sc === 'head' ? [head, Bh, B.hh / 100] : sc === 'hip' ? [P, Bp, tr] : [[0, 0, 0], ONE, s], t = sum([F[0], 1], [F[1].f, a.at[0] * F[2]], [F[1].r, a.at[1] * F[2] * (a.mirror === 0 ? 1 : sd)], [F[1].u, a.at[2] * F[2]]), T0 = a.abs || t; let T = T0;
        S = lift(norm(add(T, S0, -1))); const pl = a.pole || [-.55, .55, -.9], pole = sum([Bc.f, pl[0]], [out, pl[1]], [Bc.u, pl[2]]); let k = R.ik3(S, T, B.up, B.fore, pole);
        // a pose made for a slim person: on a round belly the hand and the middle of the forearm move out to the surface. Nothing changes for an arm that is already outside
        if (!a.abs && (sc === 'chest' || sc === 'hip') && !a.sink && R.trunkAt) { const RG = J.rg_ || (J.rg_ = R.trunkAt(J).rings(-.6, 2.9, .005 * B.W, 30)), deep = q => { let m = null, md = 1e9; for (const r of RG) { const d = add(q, r.c, -1), u = Math.abs(dot(d, Bc.u)); if (u < md) { md = u; m = [d, r]; } } if (md > .02 * B.H) return null; const [d, r] = m, x = dot(d, r.a) / dot(r.a, r.a), y = dot(d, r.b) / dot(r.b, r.b), ro = Math.hypot(x, y); return ro >= 1 || ro < .02 ? null : sum([r.a, x * (1 / ro - 1)], [r.b, y * (1 / ro - 1)]); };
          for (let i = 0; i < 5; i++) { const w = deep(k.c), m = deep(R.mixv(k.m, k.c, .55)); if (!w && !m) break; T = sum([k.c, 1], [w || [0, 0, 0], 1], [m || [0, 0, 0], w ? .6 : 1.2]); S = lift(norm(add(T, S0, -1))); k = R.ik3(S, T, B.up, B.fore, pole); } }
        E = k.m; W = k.c; J['short' + n] = k.short; n0 = mul(k.n, -1); }
      else { const S1 = (a.swing || 0) * D2R, O = (a.out || 0) * D2R, d = sum([Bc.u, -Math.cos(S1) * Math.cos(O)], [Bc.f, Math.sin(S1) * Math.cos(O)], [out, Math.sin(O)]), nn = norm(perp(sum([Bc.f, Math.cos(S1)], [Bc.u, Math.sin(S1)]), d)), t = (a.twist || 0) * D2R, side = norm(perp(mul(out, -1), d)), side2 = norm(perp(side, nn)), b = Math.max(0, a.bend || 0) * D2R;
        n0 = sum([nn, Math.cos(t)], [side2, Math.sin(t)]); S = lift(d); E = add(S, d, B.up); W = sum([E, 1], [d, B.fore * Math.cos(b)], [n0, B.fore * Math.sin(b)]); { const c = norm(add(W, S, -1)); n0 = norm(sum([n0, dot(c, d)], [d, -dot(c, n0)])); } }
      const X0 = norm(add(W, E, -1)), h = p['hand' + n]; let X = X0, T = norm(perp(n0, X0)), Z = sd > 0 ? cross(X, T) : cross(T, X);
      if (h.aim) { const Fr = h.space === 'chest' ? Bc : h.space === 'head' ? Bh : ONE, w = v => sum([Fr.f, v[0]], [Fr.r, v[1] * sd], [Fr.u, v[2]]); X = norm(w(h.aim)); Z = norm(perp(w(h.palm || [0, -1, 0]), X)); T = sd > 0 ? cross(Z, X) : cross(X, Z); }
      else { const ro = (h.roll || 0) * D2R, c = Math.cos(ro), k = Math.sin(ro); [Z, T] = [sum([Z, c], [T, -k]), sum([T, c], [Z, k])]; const fl = (h.flex || 0) * D2R; [X, Z] = [sum([X, Math.cos(fl)], [Z, Math.sin(fl)]), sum([Z, Math.cos(fl)], [X, -Math.sin(fl)])]; const si = (h.side || 0) * D2R; [X, T] = [sum([X, Math.cos(si)], [T, Math.sin(si)]), sum([T, Math.cos(si)], [X, -Math.sin(si)])]; }
      J['arm' + n] = { S, E, W, X, T, Z, n: n0, side: sd, h, wristBend: Math.acos(Math.max(-1, Math.min(1, dot(X, X0)))) / D2R };
      // ---- leg. at = the point of the floor under the ankle when the foot is flat; + pitch lifts the heel (turning over the ball), - pitch lifts the toes (turning over the heel)
      const l = p['leg' + n], hip = sum([P, 1], [Bp.u, -L.hipDrop], [Bp.r, sd * B.hipR]), y = (l.yaw || 0) * sd * D2R, Ff = [Math.cos(y), Math.sin(y), 0], at = l.abs || [l.at[0] * lg, sd * B.hipR + (l.at[1] * sd - sd * 47) * lg, l.at[2] * lg], pp = l.pitch || 0, c = Math.cos(pp * D2R), k = Math.sin(pp * D2R), F = B.foot, ball = .088 * F, heel = .030 * F, dir = sum([Ff, c], [[0, 0, 1], -k]), Up = sum([[0, 0, 1], c], [Ff, k]);
      const piv = pp >= 0 ? add(at, Ff, ball) : add(at, Ff, -heel), A = sum([piv, 1], [dir, pp >= 0 ? -ball : heel], [Up, L.ankle]), toe = (l.toe ?? Math.max(0, pp) * Math.max(0, 1 - Math.max(0, l.at ? l.at[2] : 0) / 25)) * D2R, po = l.pole || [1, .10, dot(norm(add(A, hip, -1)), Ff)], K = R.ik3(hip, A, L.thigh, L.shin, sum([Ff, po[0]], [Bp.r, po[1] * sd], [[0, 0, 1], po[2]]));
      // a leg that is too short lets the heel come up by itself: that is what a real heel does
      let an = K.c, dd = dir, uu = Up, tt = toe; if (K.short > .5 && !l.free && pp >= 0 && (l.abs ? l.abs[2] : l.at[2]) < 6) { let p2 = Math.max(0, pp); for (let i = 0; i < 24 && p2 < 62; i++) { p2 += 2.5; const c2 = Math.cos(p2 * D2R), k2 = Math.sin(p2 * D2R); dd = sum([Ff, c2], [[0, 0, 1], -k2]); uu = sum([[0, 0, 1], c2], [Ff, k2]); an = sum([add(at, Ff, ball), 1], [dd, -ball], [uu, L.ankle]); tt = p2 * D2R; if (vlen(add(an, hip, -1)) <= (L.thigh + L.shin) * .9995) break; } const K2 = R.ik3(hip, an, L.thigh, L.shin, sum([Ff, po[0]], [Bp.r, po[1] * sd], [[0, 0, 1], po[2]])); K.m = K2.m; K.c = K2.c; K.n = K2.n; K.short = K2.short; an = K2.c; }
      const sole = add(an, uu, -L.ankle); J['leg' + n] = { hip, K: K.m, A: an, n: K.n, dir: dd, up: uu, side: sd, ball: add(sole, dd, ball), heel: add(sole, dd, -heel), toeDir: sum([dd, Math.cos(tt)], [uu, Math.sin(tt)]), toeUp: sum([uu, Math.cos(tt)], [dd, -Math.sin(tt)]), out: norm(perp(mul([-Math.sin(y), Math.cos(y), 0], 1), dd)), short: K.short, sole };
    }
    J.toe = .052 * B.foot; return J; };

  // ---- a view: yaw 0 = the person looks at us, 90 = looks to the right of the picture, 180 = we see the back, 270 = looks left. el = how far we look down (share of the depth)
  R.view = (yaw, el = .10) => { const s = Math.sin(yaw * D2R), c = Math.cos(yaw * D2R), P = v => { const z = v[0] * c + v[1] * s; return [v[0] * s - v[1] * c, -v[2] + z * el, z]; }; P.yaw = yaw; P.el = el; P.dir = P; return P; };
})(RIG);
