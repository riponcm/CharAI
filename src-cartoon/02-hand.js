// One real hand, built from jointed fingers in space. Nothing is mirrored by eye: the side of the body decides where the thumb is.
// Local axes: x wrist to fingers, y toward the thumb, z out of the palm. Screen: x right, y down, z toward the viewer.
// roll: 0 = palm to the viewer, 90 = thumb to the viewer (an arm hanging by the side), 180 = back of the hand to the viewer, 270 = little finger to the viewer
const FIN = [[49, 25, 22, 16, 13, 10.6, 5], [53, 8.5, 25, 18, 14, 10.9, 1], [50, -8.5, 23, 17, 14, 10.5, -4], [43, -24, 18, 13, 12, 9.6, -10]];   // knuckle x, y, three bones, radius, fan
const H = {   // bend of the three joints of each finger, how far they fan out, the thumb's four joints
  relax: { f: [[10, 20, 12], [16, 27, 15], [22, 33, 18], [26, 37, 20]], fan: .5, th: [[10, 12, 4], [29, 28, 9], [45, 36, 13], [58, 37, 17]] },
  rest: { f: [[15, 25, 14], [21, 34, 19], [27, 41, 23], [32, 47, 26]], fan: .08, th: [[10, 12, 4], [30, 21, 9], [47, 22, 14], [61, 18, 19]] },
  shake: { f: [[34, 48, 24], [38, 52, 26], [42, 54, 28], [46, 56, 30]], fan: .2, th: [[10, 14, 4], [30, 34, 10], [47, 38, 16], [61, 32, 20]] },
  throat: { f: [[14, 22, 14], [16, 24, 15], [19, 27, 16], [23, 30, 18]], fan: .45, th: [[10, 14, 3], [27, 34, 8], [40, 48, 13], [52, 57, 16]] },
  easy: { f: [[18, 30, 17], [25, 40, 21], [31, 47, 24], [36, 52, 26]], fan: .5, th: [[10, 12, 5], [29, 27, 12], [44, 32, 19], [57, 31, 26]] },
  soft: { f: [[4, 10, 6], [7, 13, 8], [11, 17, 10], [15, 21, 12]], fan: .9, th: [[10, 12, 3], [29, 31, 6], [44, 42, 9], [57, 48, 11]] },
  open: { f: [[-3, 5, 3], [-2, 4, 3], [0, 6, 4], [3, 8, 5]], fan: 3.0, th: [[10, 12, 2], [26, 34, 4], [37, 50, 6], [46, 64, 7]] },
  spread: { f: [[2, 9, 6], [3, 10, 6], [6, 13, 8], [10, 17, 10]], fan: 2.0, th: [[10, 12, 3], [27, 33, 6], [40, 47, 9], [51, 58, 10]] },
  hold: { f: [[42, 62, 30], [46, 64, 32], [49, 66, 34], [52, 66, 34]], fan: .3, th: [[10, 12, 6], [28, 25, 19], [43, 24, 31], [55, 18, 37]] },
  wrap: { f: [[16, 62, 58], [17, 64, 60], [19, 66, 60], [24, 68, 58]], fan: .7, th: [[10, 13, -2], [26, 27, -6], [41, 27, -8], [53, 22, -8]] },
  over: { f: [[20, 30, 20], [26, 34, 22], [31, 38, 24], [38, 42, 26]], fan: .9, th: [[10, 12, 6], [27, 22, 18], [42, 18, 28], [54, 10, 32]] },
  drape: { f: [[14, 18, 12], [16, 21, 13], [18, 24, 14], [21, 28, 16]], fan: .9, th: [[10, 12, 5], [28, 28, 12], [43, 34, 18], [56, 34, 24]] },
  palm: { f: [[2, 4, 3], [2, 4, 3], [3, 5, 3], [4, 6, 4]], fan: .3, th: [[10, 12, 3], [28, 24, 6], [44, 27, 9], [58, 26, 11]] },
  chin: { f: [[30, 44, 22], [58, 80, 40], [64, 84, 42], [68, 86, 42]], fan: .3, th: [[10, 13, 5], [28, 30, 12], [44, 35, 18], [58, 34, 22]] },
  loose: { f: [[44, 62, 30], [48, 66, 32], [52, 68, 34], [56, 70, 34]], fan: .3, th: [[10, 13, 6], [28, 25, 18], [43, 22, 29], [54, 13, 35]] },
  play: { f: [[30, 46, 24], [36, 50, 26], [32, 48, 26], [38, 52, 28]], fan: .8, th: [[10, 12, 6], [28, 27, 17], [43, 28, 28], [56, 24, 35]] },
  fist: { f: [[66, 90, 46], [70, 92, 48], [73, 93, 50], [76, 92, 50]], fan: .1, th: [[10, 13, 6], [28, 24, 20], [44, 17, 33], [52, 3, 36]] },
  point: { f: [[2, 7, 4], [66, 90, 48], [71, 92, 50], [75, 92, 50]], fan: .2, th: [[10, 13, 6], [28, 25, 19], [45, 17, 32], [56, 5, 35]] },
  offer: { f: [[6, 11, 8], [9, 14, 10], [12, 17, 12], [16, 21, 14]], fan: .5, th: [[10, 12, 4], [28, 28, 11], [44, 36, 17], [57, 39, 20]] } };
function wrapC(cs) {                                                                  // the skin stretched round a set of circles
  const p = []; for (const [x, y, r] of cs) for (let k = 0; k < 20; k++) p.push([x + Math.cos(k * .31416) * r, y + Math.sin(k * .31416) * r]);
  p.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = q => { const h = []; for (const v of q) { while (h.length > 1 && c(h[h.length - 2], h[h.length - 1], v) <= 0) h.pop(); h.push(v); } h.pop(); return h; };
  return poly([...half(p), ...half(p.slice().reverse())]);
}
const sausage = pts => { const c = sample(pts, false, 5), p = new Path2D(); for (let i = 1; i < c.length; i++) p.addPath(wrapC([c[i - 1], c[i]])); return p; };   // round everywhere, also when it points at us
// o = wrist, ang = where the fingers go on screen (radians), pitch and roll in degrees, side 1 = his right hand, -1 = his left; arm = the forearm tube
function hand3(o, ang, h, { roll = 180, pitch = 0, side = 1, size = 1, arm, tips }) {
  const c = Math.cos(ang), s = Math.sin(ang), cp = Math.cos(pitch * RAD), sp = Math.sin(pitch * RAD), cr_ = Math.cos(roll * RAD), sr = Math.sin(roll * RAD);
  const X = [c * cp, s * cp, sp], y0 = [-s * side, c * side, 0], z0 = [-c * sp, -s * sp, cp], Y = y0.map((v, i) => v * cr_ + z0[i] * sr), Z = z0.map((v, i) => v * cr_ - y0[i] * sr);
  const P = (x, y, z) => [0, 1, 2].map(i => (i < 2 ? o[i] : 0) + size * (x * X[i] + y * Y[i] + z * Z[i])), R = (q, r) => [q[0], q[1], r * size], up = Z[2];
  const fs = FIN.map(([kx, ky, a, b, d, r, fan], i) => { let q = 0, x = kx, y = ky, z = 0; const u = fan * h.fan * RAD, W = [P(x, y, z)]; [a, b, d].forEach((l, j) => { q += h.f[i][j] * RAD; x += l * Math.cos(q) * Math.cos(u); y += l * Math.cos(q) * Math.sin(u); z += l * Math.sin(q); W.push(P(x, y, z)); });
    // Taper extended fingers, keeping the base and curled knuckles full.
    const taper = (h.taper || 0) * clamp(1 - h.f[i][0] / 55);
    const rs = [r * 1.05, r * (1.02 - .08*taper), r * (.97 - .12*taper), r * (.86 - .14*taper)], seg = (m, n) => sausage(W.slice(m, n + 1).map((v, k) => R(v, rs[m + k]))), fold = h.f[i][0] > 58, dep = (m, n) => W.slice(m, n + 1).reduce((t, v) => t + v[2], 0) / (n - m + 1);
    return { i, r, W, parts: fold ? [{ p: seg(0, 1), z: dep(0, 1), root: 1 }, { p: seg(1, 3), z: dep(1, 3) }] : [{ p: seg(0, 3), z: dep(1, 3), root: 1 }] }; });
  if (tips) { for (const f of fs.slice().sort((a, b) => a.W[2][2] - b.W[2][2])) { const p = sausage([mix3(f.W[0], f.W[1], .72), f.W[1], f.W[2], f.W[3]].map((v, k) => R(v, f.r * [1, 1.02, .97, .88][k]))); line(p, 2 * L); fill(p, SK); } return; }
  const tw_ = h.th.map(v => P(...v)), tr = [15, 12.4, 11, 9.4], T = sausage(tw_.map((v, k) => R(v, tr[k]))), tz = (tw_[1][2] + tw_[2][2] + tw_[3][2]) / 3;
  const palm = wrapC([R(P(2, 0, 0), 14), R(P(20, 11, 1), 16), R(P(20, -9, 1), 15), ...FIN.map(([x, y, , , , r]) => R(P(x - 5, y * .94, 0), r * 1.03))]), mid = P(32, 0, 0)[2];
  const all = [arm, palm, T, ...fs.flatMap(f => f.parts.map(p => p.p))].filter(Boolean); under(all);
  const items = fs.flatMap(f => f.parts.map(p => ({ ...p, f }))).concat({ p: T, z: tz, th: 1, root: 1 }).sort((a, b) => a.z - b.z), W2 = 1.35 * L;
  const put = q => { line(q.p, W2); fill(q.p, SK); }, base = () => { if (arm) fill(arm, SK); fill(palm, SK); };
  const melt = q => { if (!q.root) return; if (q.th) fill(tube([R(P(8, 6, 2), 13), R(tw_[0], 14.6), R(mix3(tw_[0], tw_[1], .55), 12.9)]), SK); else { const [kx, ky] = FIN[q.f.i]; fill(tube([R(P(kx - 16, ky * .9, 0), 9.5), R(q.f.W[0], q.f.r * 1.02), R(mix3(q.f.W[0], q.f.W[1], .3), q.f.r * 1.0)]), SK); } };
  const back = items.filter(q => q.z <= mid), front = items.filter(q => q.z > mid); back.forEach(put); base(); back.forEach(q => up < .2 || q.th ? melt(q) : 0);
  if (up > .7 && h.f[1][0] < 30) { const a = clamp((up - .7) * 4), l = q => ink(q.map(v => P(...v)), 3.4 * size, SKD, .2, .2); g.save(); g.globalAlpha *= a; l([[22, 8, 14], [36, 5, 14], [44, -8, 12]]); l([[46, 20, 11], [42, 6, 12], [47, -12, 11]]); g.restore(); }
  front.forEach(q => { put(q); melt(q); }); if (Math.abs(up) < .5 && h.f[1][0] < 40) { front.forEach(q => melt(q)); const w = P(30, 0, 0), k = P(66, 0, 0); fill(tube([R(P(10, 0, 0), 11), R(w, 13), R(k, 11)]), SK); }   /* edge-on: no finger roots showing through the palm */
  if (up < -.35) { g.save(); g.globalAlpha *= clamp((-up - .35) * 3) * .8; for (const i of [0, 1, 2]) { const [kx, ky] = FIN[i]; if (h.f[i][0] > 24) ink([P(kx + 1, ky + 6, -10), P(kx + 5, ky, -11), P(kx + 1, ky - 6, -10)], 3 * size, SKD, .2, .2); } g.restore(); }
}
const mix3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
// ---- holding a thing on the palm, two fingers go up behind the thing, then the thing, then palm, two fingers and the thumb in front of it.
// o = wrist, ang = where the hand points, size, arm = the forearm tube, thing() draws the object with its bottom at 0,0 and upright
// flat 0..1 opens the fingers into a flat offering palm (the thing is given, eaten or drunk)
const lerp2 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
// Keep authored contacts fixed in palm space. When an arm folds toward the
// camera its projected forearm can shorten, but the wrist cannot turn back
// through itself. Free hands follow wristLaw in the body renderer.
function wristContact(a, p, B) {
  if (a.gw || a.join || a.grip === 'rope' || a.free === 0) return;
  const held = a.contact?.chains;
  const lock = held ? 1 : clamp((a.tied || 0) * (a.aw || 0));
  if (!lock) return;
  const paired = p.armN.tied > 0 && p.armF.tied > 0 &&
    p.armN.abs < -45 && p.armF.abs < -45 && !p.armN.item && !p.armF.item;
  const profile = E.io(clamp((p.rig.view - .55) / .37));
  const strength = E.io(clamp((lock - .25) / .75));
  const axis = (a.abs || 0) * RAD;
  if (paired && !held) {
    // The hands come together by the sternum. Lift both wrists by the
    // same amount so a clap keeps its gap through the view change.
    const y = Math.min(p.rig.armN[1],p.rig.armF[1]) + (64 - 23*profile) * B.arm;
    const dy = Math.max(0, (p.armN.w[1]+p.armF.w[1])*.5 - y);
    a.w = [a.w[0], a.w[1] - dy * strength];
  }
  const d = sub(a.w, a.e), D = len(d);
  const theta = Math.atan2(d[1], d[0]);
  const bend = near(theta, axis) - axis;
  const limit = held ? 53 : 49;
  const blend = paired ? strength : E.io(clamp((Math.abs(bend)/RAD - limit + 6) / 15)) * strength;
  if (!blend) return;
  // Use the elbow pole when the old forearm points straight back. Interpolate
  // vectors, avoiding an angle wrap as the palms separate after a clap.
  const sign = paired ? lerp(a.side,1,profile) : Math.sign(bend);
  const angle = axis + sign * limit * RAD;
  const unit = [Math.cos(angle),Math.sin(angle)];
  const v = sub(a.w,a.s), dot = v[0]*unit[0]+v[1]*unit[1];
  const reach = 106*B.arm;
  const radius = Math.sqrt(Math.max(0,reach*reach - len(v)**2 + dot*dot));
  const L = clamp(D,Math.max(24*B.arm,dot-radius),Math.min(104*B.arm,Math.max(24*B.arm,dot+radius)));
  let e = [a.w[0]-unit[0]*L,a.w[1]-unit[1]*L];
  const span = len(sub(e,a.s));
  if (span > reach) e = mix(a.s,e,reach/span);
  a.e = mix(a.e,e,blend);
  // In an oblique view the folding forearm can pass directly through
  // the wrist in projection. Sweep the elbow out and back on the way up.
  if (paired) {
    const arc = 33 * B.arm * Math.sin(Math.PI * strength);
    // Choose one elbow pole for the lift. Averaging opposite poles can
    // collapse the visible forearm when the palms pass the elbows.
    const left = a.side === 1 || profile > .25;
    const x = left ? Math.min(a.e[0],a.w[0]-arc) : Math.max(a.e[0],a.w[0]+arc);
    a.e[0] = lerp(a.e[0],x,E.io(clamp(strength/.3)));
    const length = len(sub(a.e,a.s));
    if (length > reach) a.e = mix(a.s,a.e,reach/length);
  } else if (!held && p.armN.tied > 0 && p.armN.abs > -45 && a.side < 0) {
    a.e[0] = Math.min(a.e[0],a.w[0] - 43*B.arm*Math.sin(Math.PI*blend));
  }
}

// Preserve the solved pad centres and radii exactly. Add a bowed intermediate
// link before the distal joint so a finger wraps instead of cutting straight
// through the prop. The empty palm relaxes to its original outline.
function padPath(chain, i, amount) {
  const [base, joint, tip] = chain, link = mix3(joint,tip,.51);
  const d = sub(tip,joint), span = len(d);
  if (span > 1e-6) {
    const arc = (i ? 1 : -1) * amount * Math.min(2.8,span*.14);
    link[0] -= d[1]*arc/span;
    link[1] += d[0]*arc/span;
    link[2] *= 1 - .06*amount;
  }
  return sausage([base,joint,link,tip]);
}
// Motion clips solve the fingertip pads in palm coordinates. Two fingers
// turn behind the object, the thumb and lower fingers pass in front. Draw
// the forearm before the prop, even when the wrist folds back toward it.
function contactHand(o, ang, size, arm, thing, contact) {
  const sy = contact.item !== 'cup' && Math.cos(ang) < 0 ? -1 : 1;
  const local = f => place(o[0], o[1], ang, size, size * sy, f);
  const drop = contact.drop || 0, amount = contact.amount ?? 1;
  const fingers = contact.chains.map((chain,i) => padPath(chain,i,amount));
  const palm = blob([[-2,-13],[12,-11],[26,-2 + drop*.3],[42,4 + drop],[57,6 + drop],
    [65,11 + drop],[57,19 + drop],[38,22 + drop*.8],[14,16],[-2,13]]);
  const draw = p => { line(p, 1.1 * L); fill(p, SK); };
  if (arm) { line(arm, 2 * L); fill(arm, SK); }
  if (!contact.frontOnly) local(() => {
    if (contact.item==='cup') draw(blob([[-2,-12],[17,-17],[40,-17],[56,-8],[53,11],[20,12],[-2,12]]));
    draw(fingers[1]); draw(fingers[2]); });
  if (thing && !contact.hideItem && !contact.staged) {
    const [x,y] = contact.origin, c = Math.cos(ang), s = Math.sin(ang);
    const scale = size * (contact.itemScale ?? 1);
    place(o[0] + size * (x*c - sy*y*s), o[1] + size * (x*s + sy*y*c), 0,
      contact.mirrorItem ? -scale : scale, scale, thing);
  }
  local(() => {
    draw(palm); draw(fingers[3]); draw(fingers[4]); draw(fingers[0]);
    fill(tube([[-3,0,12],[9,1,12],[25,7+drop*.35,10],[48,12+drop,8]]), SK);
    const crease = 5 * (1 - amount);
    ink([[19,5],[22,-1],[30+crease,-4]], 2.4, SKD, .2, .5);
    for (const i of [0,3,4]) {
      const [base,joint,tip] = contact.chains[i], d = sub(tip,base), span = len(d);
      if (span < 12 || !amount) continue;
      const x = -d[1]/span, y = d[0]/span, [u,v,r] = joint;
      inside(fingers[i],null,() => ink([[u-x*r*.64,v-y*r*.64],
        [u-y*1.6,v+x*1.6],[u+x*r*.38,v+y*r*.38]], 2.3*amount, SKD));
    }
  });
}
function cradle(o, ang, { size = 1, arm, thing, open = 0, flat = 0, contact }) {
  if (contact?.chains) return contactHand(o, ang, size, arm, thing, contact);
  const sy = Math.cos(ang) < 0 ? -1 : 1, W2 = 1.35 * L, at = f => place(o[0], o[1], ang, size, size * sy, f), w = open;             // open 0..1: wider hand for a bigger thing
  const FL = [[[60, 3, 7], [80, 3, 6.9], [99, -1, 6.2]], [[60, 6, 7.4], [82, 7, 7.2], [103, 4, 6.4]], [[50, 12, 8], [78, 12, 7.4], [100, 10, 6.4]], [[42, 13, 8], [68, 16, 7.4], [88, 16, 6.2]]];
  const F = [[[60, 2, 7], [80 + 5 * w, -8, 6.9], [86 + 8 * w, -21 - 2 * w, 6.4]], [[60, 6, 7.4], [78 + 5 * w, -1, 7.2], [83 + 8 * w, -12.5, 6.8]], [[50, 12, 8], [70 + 4 * w, 6, 7.6], [77 + 7 * w, -4, 7]], [[42, 13, 8], [58 + 3 * w, 9, 7.6], [66 + 5 * w, .5, 7]]].map((f, i) => sausage(f.map((q, j) => q.map((v, k) => lerp(v, FL[i][j][k], flat)))));
  const palm = blob([[-3, -13], [10, -11], [21, -3], [33, 2.6], [46, 5], [57, 8.5], [61, 13], [54, 18.5], [40, 21.6], [24, 19.6], [10, 15.5], [-3, 13.4]]), T = sausage([[3, -4, 11], [13, lerp(-14.5, -10, flat), 10.2], [lerp(23, 27, flat), lerp(-22, -12, flat), 9], [lerp(32, 39, flat), lerp(-25.5, -10, flat), 8.2]]);
  const put = p => { line(p, W2); fill(p, SK); };
  at(() => { under([F[0], F[1]]); put(F[0]); put(F[1]); });
  const c = Math.cos(ang), s = Math.sin(ang) , q = [o[0] + size * (c * (50 + 34 * flat) - s * sy * 3), o[1] + size * (s * (50 + 34 * flat) + c * sy * 3)]; if (thing) place(q[0], q[1], 0, size, size, thing);
  if (arm) line(arm, 2 * L); at(() => under([palm, F[2], F[3], T])); if (arm) fill(arm, SK);
  at(() => { put(F[2]); fill(tube([[44, 14, 7], [58, 12, 7]]), SK); put(F[3]); fill(palm, SK); fill(tube([[30, 12, 8], [48, 12.4, 6.6]]), SK); ink([lerp2([66 + 5 * w, -7], [88, 9.5], flat), lerp2([56, -1.5], [70, 11], flat), lerp2([47, 5], [54, 9.5], flat)], W2 * .75, INK, .1, .5); put(T); fill(tube([[-2, 1, 12], [6, -2, 11.4], [14, -6, 8.6]]), SK); if (flat < .5) ink([[33, -17.4], [26, -13.6], [19, -11.2], [13, -10.6]], W2 * .6 * (1 - flat), INK, .6, .1); ink([[21, 4.5], [15, 3.4], [9, 4.6]], 2.6, SKD, .2, .4); });
  if (arm) fill(arm, SK);
}
// ---- a fist round a thick rope (or a snake, a branch, a mast). G = the middle of the rope under the hand, th = which way the rope runs, r = its radius.
// The near hand shows its back: it lies on the rope, knuckles in front, the fingers go under it, the thumb over the top.
// The far hand is behind the rope: redraw() paints the rope over the palm, then the four fingertips come up from below and the thumb over the top.
function ropeHand(G, th, { size = 1, near: nr, r = 30, arm, wrist, redraw }) {
  const W2 = 1.35 * L, k = r / 30, sx = Math.cos(th) < 0 ? -1 : 1, at = f => place(G[0], G[1], th, size * sx, size, f), y = v => v * k, put = p => { line(p, W2); fill(p, SK); };
  const c = Math.cos(th), s = Math.sin(th), out = q => [G[0] + size * (c * q[0] * sx - s * q[1]), G[1] + size * (s * q[0] * sx + c * q[1])], link = q => tube([[...wrist, 13.6 * size], [...mix(wrist, out(q), .6), 15.5 * size], [...out(q), 17 * size]]);
  if (nr) {
    const F = [[25, 8.8], [8, 9.4], [-9, 9.2], [-25, 8.2]].map(([x, q], i) => sausage([[x + 3, y(2 + i * 1.5), q], [x + 2, y(18), q], [x - 2, y(31), q * .92], [x - 6, y(37), q * .8]]));
    const palm = blob([[-46, y(-20)], [-30, y(-31)], [-8, y(-33)], [14, y(-28)], [31, y(-14)], [36, y(3)], [28, y(14)], [4, y(17)], [-20, y(17)], [-38, y(12)], [-50, y(-4)]]), T = sausage([[-24, y(-24), 11], [-4, y(-34), 10.4], [15, y(-37), 9.6], [32, y(-35), 8.6]]), K = link([-28, -8 * k]);
    line(K, 2 * L); if (arm) line(arm, 2 * L); at(() => { under([palm, ...F, T]); put(T); F.slice().reverse().forEach(put); line(palm, W2); }); fill(K, SK); if (arm) fill(arm, SK);
    at(() => { fill(palm, SK); fill(tube([[-26, y(-22), 11], [-12, y(-28), 9.5]]), SK); [25, 8, -9, -25].forEach((x, i) => fill(tube([[x - 2, y(-4), 8.4], [x + 3, y(11 + i), 8]]), SK)); [17, 0, -17].forEach(x => ink([[x + 1, y(14)], [x - 1, y(24)], [x - 5, y(36)]], W2 * .8, INK, .35, .25)); [26, 9, -8, -24].forEach((x, i) => ink([[x - 5, y(3 + i)], [x + 1, y(-1 + i)], [x + 6, y(3 + i)]], 3, SKD, .3, .3)); });
  } else {
    const palm = blob([[-48, y(-16)], [-34, y(-34)], [-10, y(-39)], [14, y(-36)], [30, y(-20)], [32, y(10)], [0, y(26)], [-34, y(18)]]), K = link([-26, -14 * k]), T = sausage([[-24, y(-33), 11.5], [-9, y(-35), 10.8], [5, y(-27), 9.8], [14, y(-14), 8.8]]);
    const F = [[-26, 8.2], [-9, 9.2], [8, 9.4], [25, 8.8]].map(([x, q], i) => sausage([[x - 2, y(35), q * .9], [x, y(24), q], [x + 3, y(9), q], [x + 5, y(-1 - i * 1.5), q * .92]]));
    line(K, 2 * L); if (arm) line(arm, 2 * L); at(() => { under([palm]); fill(palm, SK); }); fill(K, SK); if (arm) fill(arm, SK);
    if (redraw) redraw(); at(() => { put(T); F.forEach(put); });
  }
}
