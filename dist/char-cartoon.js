/*! CharAI cartoon style | https://github.com/riponcm/CharAI
 * Copyright 2026 riponcm and the CharAI contributors | code: Apache License 2.0, characters: CC BY 4.0
 * Apps that include this file must keep this notice. */
/* Built by tools/cartoon-build.cjs from src-cartoon/. */
(function (root) {
const CAST = {};
// ---- src-cartoon/01-ink.js ----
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

// ---- src-cartoon/02-hand.js ----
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

// ---- src-cartoon/03-head.js ----
// One head for everybody. Units: the reference head is about 150 wide; origin = middle of the head, y down. Drawn as if turned right, X() mirrors it.
// h (from the pose): yaw -1..1, pitch, tilt, mouth, eye {px,py,top,bot,shut,size,smile,tilt,big}, eye2, brow {up,ang}, brow2, jaw, tears
let SK, SKD, HAIR, HAIRL, GOLD = '#F6B62F';                                       // the colours of the person being drawn
const lock = (a, b, c, r) => tube([[...a, r], [...b, r * .78], [...c, 1.6]]);
function eyeDraw(x, y, rx, ry, e, side, f) {
  const N = 26, T = [], B = [], top = e.top ?? -1.2, bot = e.bot ?? 1.2, tilt = (e.tilt || 0) * side, lash = f.lash || 0, iris = f.iris || ['#5A2F1A', '#7A4524'];
  for (let i = 0; i <= N; i++) {
    const u = Math.cos(Math.PI * (1 - i / N)), h = Math.sqrt(1 - u * u);
    let a = Math.max(-h, top + tilt * u + .12 * u * u), b = Math.min(h, bot - (e.smile || 0) * (1 - u * u));
    if (e.taper) {
      const pinch = e.taper * u * u * h, rise = e.taper * u * side * .32;
      a += pinch - rise; b -= pinch + rise;
    }
    if (a > b) a = b = (a + b) / 2;
    if (e.lid) {
      const seam = 5 / ry + .33 * (1 - u * u);
      a = lerp(a, seam, e.lid); b = lerp(b, seam, e.lid);
    }
    T.push([x + u * rx, y + a * ry]); B.push([x + u * rx, y + b * ry]);
  }
  const lashes = (x0, y0, d) => { for (let i = 0; i < 1 + lash; i++) ink([[x0 - side * i * 6, y0 - d * i * 2.5], [x0 + side * (9 + 3 * lash - i * 2), y0 - d * (6 + i * 5)]], 5, INK, 1, .1); };
  if (e.shut > .5 || e.lid > .89) { const d = e.shut > 1.5 ? -1 : 1; ink([[x - rx, y + 5 * d], [x - rx * .4, y + 5 * d + ry * .30 * d], [x + rx * .4, y + 5 * d + ry * .30 * d], [x + rx, y + 5 * d]], 7.5, INK, .4, .4); if (d > 0) { ink([[x + side * rx * .75, y + 9], [x + side * rx * (1.25 + .1 * lash), y + 14 + lash]], 4.5); ink([[x + side * rx * .4, y + 12], [x + side * rx * .8, y + 20 + lash]], 4); } return; }
  const p = poly([...T, ...B.slice().reverse()]); line(p, 3.2); fill(p, '#FFFEFA');
  inside(p, null, () => { const r = ry * .74 * (e.size || 1), px = x + (e.px || 0) * (rx - r * .55), py = y + (e.py || 0) * (ry - r * .6); fill(ell(px, py, r * .94, r * 1.05), iris[0]); fill(ell(px, py + r * .25, r * .7, r * .7), iris[1]); fill(ell(px, py, r * .56, r * .64), '#120C12'); fill(ell(px + r * .34, py - r * .4, r * .26), '#fff'); fill(poly([...T.map(q => [q[0], q[1] + 4]), ...T.slice().reverse().map(q => [q[0], q[1] - 9])]), 'rgba(20,18,45,.16)'); });
  ink(T, 8.6 + lash * .7, INK, .35, .45); const q = T[side > 0 ? N - 2 : 2]; lashes(q[0], q[1] + 1, 1);
}
const DARK = '#6A1C2A', TONGUE = '#EF6A62';
const MOUTHS = {
  smile: c => { ink([[-23, -5], [-9, 5], [9, 5], [23, -6]], 5.4, c, .4, .4); ink([[20, -10], [26, -4]], 3.4); },
  flat: c => ink([[-15, 1], [0, 2], [15, 0]], 5.2, c, .4, .4),
  kiss: c => ink([[-9, -1], [0, 3], [9, -1]], 5.4, c, .4, .4),
  sad: c => { ink([[-19, 7], [-7, -2], [7, -2], [19, 7]], 5.4, c, .4, .4); ink([[-5, 13], [5, 13]], 3, SKD); },
  pout: c => { ink([[-12, 3], [0, -4], [12, 3]], 5.6, c, .5, .5); ink([[-6, 10], [0, 12], [6, 10]], 3.2, SKD); },
  o: () => { const p = ell(0, 4, 11, 14); shape(p, DARK, 4.6); inside(p, null, () => fill(ell(0, 15, 9, 7), TONGUE)); },
  gasp: () => { const p = blob([[-16, -6], [0, -13], [16, -6], [18, 12], [0, 23], [-18, 12]]); shape(p, DARK, 4.8); inside(p, null, () => { fill(ell(0, 24, 15, 11), TONGUE); fill(poly([[-20, -20], [20, -20], [14, -6], [-14, -6]]), '#fff'); }); },
  laugh: () => { const p = blob([[-34, -13], [0, -7], [34, -13], [27, 15], [0, 31], [-27, 15]]); shape(p, DARK, 4.8); inside(p, null, () => { fill(ell(0, 33, 20, 15), TONGUE); fill(poly([[-46, -26], [46, -26], [30, -1], [0, 3], [-30, -1]]), '#fff'); }); },
  grin: () => { const p = blob([[-28, -10], [0, -5], [30, -15], [22, 7], [0, 14], [-19, 7]]); shape(p, '#fff', 4.8); ink([[-20, 1], [0, 5], [24, -4]], 2.6, '#9aa3bd'); },
  cry: () => { const p = blob([[-24, 6], [-12, -10], [12, -10], [24, 6], [16, 20], [-16, 20]]); shape(p, DARK, 4.8); inside(p, null, () => { fill(ell(0, 22, 15, 9), TONGUE); fill(poly([[-30, -20], [30, -20], [16, -5], [-16, -5]]), '#fff'); }); },
  grit: () => { const p = blob([[-24, -8], [0, -10], [24, -8], [26, 6], [0, 10], [-26, 6]]); shape(p, '#fff', 4.8); inside(p, null, () => { line(curve([[-30, 0], [30, 0]]), 3); for (const x of [-13, 0, 13]) line(curve([[x, -12], [x, 12]]), 2.4); }); },
  talk: () => { const p = blob([[-20, -6], [0, -8], [20, -7], [15, 9], [0, 15], [-15, 9]]); shape(p, DARK, 4.6); inside(p, null, () => { fill(ell(0, 16, 12, 8), TONGUE); fill(poly([[-30, -20], [30, -20], [16, -4], [-16, -4]]), '#fff'); }); } };
// Parts for heads. hair: { back(q), front(q) }; topper: { back(q), front(q) }; mark(q). q = { X, F, k, s, w (lag), P (pitch), c (the character) }
const HAIRS = {}, TOPS = {}, MARKS = {}, BEARDS = {}, EARS = {}, HEADS = {};
function headBase(h, C) { const y = clamp(h.yaw || 0, -1, 1), s = y < 0 ? -1 : 1, k = Math.abs(y); return { X: v => v * s, F: 68 * k, k, s, y, P: h.pitch || 0, fy: 12 * (h.pitch || 0), h, C, f: C.face || {} }; }
function headBack(h, w, C) { if (HEADS[C.head]) { HEADS[C.head].back && HEADS[C.head].back({ ...headBase(h, C), w }); return; } const q = { ...headBase(h, C), w }; for (const t of C.tops || []) TOPS[t].back && TOPS[t].back(q); const H = HAIRS[C.hair.style]; H.back && H.back(q); }
// As the face turns, the far eye disappears behind the bridge of the nose.
// Compress the drawing about its own centre, including brows and lashes.
function farFeature(h, x, draw) {
  const width = h.expression?.far;
  if (width === undefined) {
    if (!h.profile) return draw();
    g.save(); g.globalAlpha *= 1 - h.profile; draw(); g.restore(); return;
  }
  if (width < .15) return;
  g.save(); g.translate(x, 0); g.scale(width, 1); g.translate(-x, 0); draw(); g.restore();
}
function turnedOutline(q, fw, fh, rd, J) {
  const { X, F, fy, h, f } = q, { profile: t, chin } = h.expression;
  const point = (x, y, px, py) => [X(lerp(x, px, t)), lerp(y, py, t)];
  const width = fw * rd, cheek = 61 * fw + F * .9;
  const bridge = 122 + 35 * (fw - 1), nose = bridge + 16 + 10 * ((f.nose || 1) - 1);
  const lip = bridge, j = 96 * fh + J, middle = 34 + fy * 1.7;
  return blob([
    point(-72 * fw + F, -36, -32, -36), point(-73 * fw + F, 16, -38, 16),
    point(-60 * width + F * .94, 56 * fh, -19, 55 * fh),
    point(-30 * width + F * .85, 84 * fh + J * .7, 34, 84 * fh + J * .7),
    point(F * .72, j, 83 + chin, j), point(32 * width + F * .8, 86 * fh + J * .8, 106 + chin, j - 8),
    point(cheek, 54 * fh, lip - 3, 76 * fh + J * .6),
    point(66 * fw + F * .9, 44 * fh, lip - 4, 66 * fh + J * .4),
    point(69 * fw + F * .9, 37 * fh, lip, 59 * fh + J * .3),
    point(70 * fw + F * .9, 31 * fh, lip + 1, middle + 13),
    point(71 * fw + F * .9, 24, nose - 3, middle + 5),
    point(71 * fw + F * .9, 18, nose, middle - 1),
    point(70 * fw + F * .94, 4, bridge + 9, middle - 17),
    point(70 * fw + F * .98, -12, bridge + 6, -6),
    point(70 * fw + F, -50, 134, -50),
    [X(40 + F), -100], [X(-40 + F), -100]
  ]);
}
function headFront(h, w, C) {
  const q = { ...headBase(h, C), w }, { X, F, k, s, fy, f } = q; if (HEADS[C.head]) return HEADS[C.head].front(q);
  const profile = h.profile || 0, J = h.jaw || 0, E = h.eye || {}, fw = f.w || 1, fh = f.h || 1, rd = 1 + .25 * (f.round || 0), nk = f.neck || 0, lipc = f.lip || INK;
  const ear = (x, sc, far) => { if (f.noear) return; shape(ell(X(x), 30 + fy * .3, 23 * sc, 29), SK); ink([[X(x + 8 * sc), 17], [X(x - 7 * sc), 16], [X(x - 9 * sc), 30], [X(x - 1 * sc), 39]], 3.6, SKD, .3, .3); const e = EARS[C.ear || 'none']; if (e) e(X(x + 3 * sc) + (h.ring || 0), 66 + fy * .3, C, far); };
  if (k < .45) ear(86 * fw - 30 * k, 1 - k, 1);
  const lo = (x, y) => [X((x * fw * rd) + F * (x < -40 ? .94 : x < -10 ? .85 : x < 10 ? .72 : x < 40 ? .8 : .9)), y];
  const face = h.expression ? turnedOutline(q, fw, fh, rd, J) : blob([[X(-72 * fw + F), -36], [X(-73 * fw + F), 16], lo(-60, 56 * fh), lo(-30, 84 * fh + J * .7), [X(F * .72 + 19 * profile * fw * rd), 96 * fh + J], [X((32 + 23 * profile) * fw * rd + F * .8), 86 * fh + J * .8], lo(61 + 4 * profile, 54 * fh), ...(profile ? [[X(71 * fw + F * .9 + 19 * profile), 35 + fy * 1.2]] : []), [X(71 * fw + F * .9), 18], [X(70 * fw + F * .98), -12], [X(70 * fw + F), -50], [X(40 + F), -100], [X(-40 + F), -100]]);
  shape(face, SK); ear(-86 * fw + 38 * k + (h.expression ? 16 * profile : 0), 1);
  q.face = face; const c = q.c = 93 * k, far = 1 - .46 * k, gap = 33 * (f.gap || 1), ey = (f.ey || 0), eN = [X(-gap + c * .95 + (h.expression ? 17 * profile : 0)), 4 + ey + fy * 1.6], eF = [X(gap + c * 1.02 - (h.expression ? 7 * (1 - h.expression.far) : 0)), 1 + ey + fy * 1.6], big = (E.big || 1) * (f.eye || 1);
  g.save(); g.globalAlpha *= f.blush ?? .28; fill(ell(X(-46 + c * .9), 44 + fy, 15, 8), f.blushc || '#C7538F'); farFeature(h.expression ? h : {}, X(44 + c * .8), () => fill(ell(X(44 + c * .8), 42 + fy, 12 * far, 8), f.blushc || '#C7538F')); g.restore();
  for (const m of C.marks || []) MARKS[m].under && MARKS[m].under(q);
  eyeDraw(eN[0], eN[1], 26 * big * (1 - .17 * profile), 25 * big, E, -s, f);
  farFeature(h, eF[0], () => eyeDraw(eF[0], eF[1], 26 * far * big, 25 * big, { ...E, ...(h.eye2 || {}) }, s, f));
  const bt = f.brow || 1, bc = f.browc || (HAIR === '#FFFFFF' ? '#8b8b96' : INK), B = h.brow || {}, br = (p, sd, z, b) => { const u = -43 - (b.up || 0) * 13, a = (b.ang || 0) * 13; fill(tube([[p[0] + sd * 31 * z, p[1] + u + 6 - a, 2.4 * bt], [p[0] + sd * 10 * z, p[1] + u - 5, 6.4 * bt], [p[0] - sd * 19 * z, p[1] + u - 3 + a, 5.2 * bt]]), bc); };
  br(eN, -s, 1, B);
  farFeature(h, eF[0], () => br(eF, s, far, { ...B, ...(h.brow2 || {}) }));
  const nx = X(4 + c * 1.12 + 16 * profile), ny = 34 + fy * 1.7, ns = f.nose || 1;
  if (h.expression && profile > 0) {
    const x = lerp(nx, X(118 + 35 * (fw - 1)), profile);
    ink([[x - X(8), ny - 1], [x - X(4), ny + 5], [x + X(6), ny + 6]], 4.1, SKD, .4, .2);
  } else { ink([[nx - X(7 * ns), ny + 2 - 5 * (ns - 1)], [nx + X(1 * ns), ny + 5], [nx + X(7 * ns), ny - 1]], 4.4, INK, .3, .3); if (ns > 1.25) ink([[nx + X(5), ny - 22], [nx + X(10), ny - 8]], 3.2, SKD, .2, .3); }
  q.mouth = [X(c * .92 + (h.expression ? (C.beard ? 3 : 10) : 9) * profile) + (h.mx || 0), 60 * (fh * .5 + .5) + fy * 1.1 + J * .3]; const bd = BEARDS[C.beard]; if (bd) bd(q);
  if (h.mouth !== 'none') place(q.mouth[0], q.mouth[1], h.expression ? s * (.10 * profile - .035 * h.expression.hit) : 0, s * (h.expression?.width || 1) * (1 - .14 * k - .27 * profile) * (h.ms || 1), h.ms || 1, () => (MOUTHS[h.mouth || 'smile'])(lipc));
  if (bd && bd.over) bd.over(q);
  if (h.tears > .01) for (const [p, r] of [[eN, 1], [eF, far]]) { if (profile && p === eF) continue; const l = h.tears; shape(tube([[p[0] - s * 4, p[1] + 24, 3.5], [p[0] - s * 7, p[1] + 24 + 34 * l, 7 * r]]), '#CFEBFF', 2.4); }
  q.brow = [X(c * .97 + (h.expression ? 5 * profile : 0)), -52 + fy * 1.3]; for (const m of C.marks || []) MARKS[m].over && place(...q.brow, X(.05 * k), 1 - .22 * k - (h.expression ? .35 * profile : 0), 1, () => MARKS[m].over(q));
  const H = HAIRS[C.hair.style];
  if (H.front) H.front(h.expression ? { ...q, X: x => X(x - profile * .4 * Math.max(0, x - 105)) } : q);
  for (const t of C.tops || []) TOPS[t].front && TOPS[t].front(q);
}
// ---- Krishna's own parts
HAIRS.curls = {
  back({ X, k, s, w }) { const F = 24 * k, t = (x, y) => [x + w * (.5 + Math.abs(y + 140) / 260), y], far = x => X(x - F * (x > 0 ? 1 : .7));
    shape([ell(X(-10 * k), -30, 126, 112), ell(far(-82), -6, 60, 74), ell(far(-70), 58, 58, 56), ell(far(80), 0, 58, 70), ell(far(74), 56, 46, 50), ell(far(-104), -62, 36, 34), ell(far(104), -56, 32, 34),
      ...[[[-70, -118], [-112, -112], [-134, -140], 26], [[-116, -40], [-158, -34], [-176, -58], 27], [[-104, 28], [-150, 46], [-170, 28], 28], [[-88, 74], [-126, 100], [-150, 90], 25], [[-56, 88], [-74, 116], [-100, 120], 22], [[78, -112], [112, -108], [130, -132], 22], [[108, -34], [146, -26], [164, -48], 26], [[100, 30], [132, 48], [152, 34], 24], [[78, 72], [104, 96], [128, 90], 21], [[56, 82], [64, 106], [82, 114], 17]].map(([a, b, c, r]) => lock([far(a[0]), a[1]], [far(b[0]) + w * .35, b[1]], t(far(c[0]), c[1]), r))], HAIR, 3.2); },
  front({ X, F, k, w, P }) { const hl = -88 + 10 * P, cap = blob([[X(-74 + F), 42], [X(-68 + F), 8], [X(-60 + F), -34], [X(-34 + F), -62 + 6 * P], [X(-2 + F), hl], [X(28 + F), hl + 2], [X(54 + F), -68 + 4 * P], [X(69 + F), -38], [X(74 + F), -4], [X(92 + F * .85), -26], [X(104 + F * .5), -72], [X(80), -124], [X(10), -148], [X(-70), -138], [X(-122), -82], [X(-132 + 10 * k), -22], [X(-112 + 24 * k), 8], [X(-88 + 40 * k), -2]]);
    shape([cap, lock([X(-56 + F), -70], [X(-80 + F * .9), -24], [X(-72 + F * .95) + w * .12, 14], 15), lock([X(70 + F * .8), -84], [X(98 + F * .72), -56], [X(112 + F * .6) + w * .2, -70], 20)], HAIR, 1.6);
    for (const q of [[[34, -96], [-4, -112], [-52, -86], [-74, -40]], [[30, -106], [-20, -132], [-84, -104], [-108, -48]], [[44, -100], [70, -92], [84, -62]], [[36, -112], [66, -118], [92, -84]]]) ink(q.map(([a, b]) => [X(a + F * .55), b]), 3.2, HAIRL, .1, .1); } };
// hair pulled back from the forehead: the base for puffs, buns and braids (add one as a topper)
HAIRS.tied = {
  back({ X, k }) { shape([ell(X(-24 * k), -30, 116 - 6 * k, 108 - 3 * k), ell(X(-60 - 16 * k), 14, 52, 58)], HAIR, 3.2); },
  front({ X, F, k, P }) { const u = 6 * P, cap = blob([[X(-80 + F * .92), 26], [X(-70 + F), -6], [X(-60 + F), -36 + u], [X(-32 + F), -62 + u], [X(2 + F), -72 + u], [X(34 + F), -66 + u], [X(58 + F), -46 + u], [X(70 + F), -20], [X(82 + F * .9), -16], [X(100 + F * .5), -66], [X(78), -118], [X(10), -140], [X(-68), -130], [X(-116), -78], [X(-122 + 10 * k), -20], [X(-104 + 26 * k), 14]]);
    shape(cap, HAIR, 1.6); for (const q of [[[-52, -44], [-60, -84], [-40, -122]], [[-22, -68], [-30, -100], [-22, -130]], [[14, -76], [4, -104], [-6, -132]], [[46, -60], [44, -94], [18, -126]]]) ink(q.map(([a, b], i) => [X(a + F * (1 - i * .3)), b + (i ? 0 : u)]), 3.2, HAIRL, .1, .1); } };
TOPS.bun = { back({ w }) { const b = ell(-38 + w * .1, -160, 42, 30); shape([b, lock([-60, -146], [-88, -158], [-84, -186], 16)], HAIR, 3.2); ink([[-60, -166], [-34, -180], [-10, -164]], 3.2, HAIRL, .1, .1); } };
TOPS.peacock = { back({ y, w, h }) { place(34 + 14 * y + w * .05, -132, (h.fea ?? .28) + w * .006, 1, 1, () => { for (const s of [-1, 1]) for (let i = 0; i < 8; i++) ink([[s * 14 + 3, -14 - i * 11], [s * (30 - Math.abs(i - 3) * 1.6) + i, -34 - i * 13], [s * (31 - Math.abs(i - 3) * 2) + i * 1.4, -46 - i * 13]], 4, '#0B5E47', 1, .1); const p = blob([[0, 4], [-24, -22], [-29, -50], [-14, -82], [12, -116], [26, -72], [28, -40], [16, -10]]); shape(p, '#0FA06A', 3.6); inside(p, null, () => { fill(blob([[0, -4], [-15, -24], [-17, -48], [2, -76], [18, -48], [15, -22]]), '#F4B52C'); fill(ell(0, -36, 13, 15), '#1C49B8'); fill(ell(0, -33, 7.5, 9), '#0C1440'); }); }); } };
EARS.hoop = (x, y, C) => { const r = ell(x, y, 11, 13); line(r, 13); line(r, 6.5, C.earc || GOLD); };
MARKS.urdhva = { over() { ink([[-10, -40], [-10, 6], [0, 19], [10, 6], [10, -40]], 6.4, '#fff', .9, .9); fill(tube([[0, -40, 3.6], [0, -14, 4.6], [0, 4, 2]]), '#E8413F'); } };
// ---- Juno's puff on a coral band
TOPS.puff = { back({ X, k, w, C }) { const bx = X(-22 * k), cx = bx + w * .5, cy = -176, c = [ell(cx, cy, 58, 43), tube([[bx, -112, 32], [lerp(bx, cx, .6), -148, 42]])]; for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283 + .35, r = 20 + 4 * Math.sin(i * 2.4); c.push(ell(cx + Math.cos(a) * 58 + w * .1, cy + Math.sin(a) * 43, r)); } shape(c, HAIR); for (const [x, z, a] of [[-36, -13, 0], [-8, -32, .5], [28, -19, .9], [-19, 11, -.2], [17, 8, .4], [49, 8, 1]]) place(cx + x, cy + z, a, 1, 1, () => ink([[-11, 5], [-7, -6], [5, -7], [9, 3], [2, 7]], 4, HAIRL, .3, .3)); },
  front({ X, k, C }) { const b = X(-22 * k); shape(tube([[b - 40, -122, 8], [b, -134, 10], [b + 40, -122, 8]]), C.band || '#E9553E', 4.4); } };

// ---- src-cartoon/04-body.js ----
// One body for everybody. A pose is written once, in the measurements of the reference body (little Krishna: ground = 0, hips -374, neck -640),
// and fit() turns it into a pose for this character: hands that touch something stay on it, free arms scale with the arm.
// C.prop: leg, torso, arm, head, hand, wide (shoulders and hips), belly, limb (thickness), foot, neck, scale   (all 1 = Krishna)
const PROP = { leg: 1, torso: 1, arm: 1, head: 1, hand: 1, wide: 1, belly: 0, limb: 1, foot: 1, neck: 0, scale: 1 }, HD = 110, GROUND = 64;
function ik(a, b, l1, l2, dir) { const d = sub(b, a), D = clamp(len(d), Math.abs(l1 - l2) + 2, l1 + l2 - .5), t = Math.atan2(d[1], d[0]), c = Math.acos(clamp((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1)); return [a[0] + Math.cos(t + dir * c) * l1, a[1] + Math.sin(t + dir * c) * l1]; }
const near = (x, r) => r + Math.atan2(Math.sin(x - r), Math.cos(x - r));
// a point of the trunk: u across (-55 near shoulder, 55 far shoulder), v from hips 0 to neck 1
const trunk = (H, N, bend, W) => { const d = sub(N, H), l = len(d) || 1, n = [d[1] / l * -1, d[0] / l]; return (u, v) => { const b = bend * 4 * v * (1 - v); return [H[0] + d[0] * v + n[0] * (u * W + b), H[1] + d[1] * v + n[1] * (u * W + b)]; }; };
const props = C => C._p || (C._p = { ...PROP, ...(C.prop || {}) });
const headAt = (N, h, B) => { const ta = (h.tilt || 0) * RAD, hd = (HD - 0) * B.head + B.neck; return { ta, at: [N[0] - 6 + (h.dx || 0) + Math.sin(ta) * hd, N[1] - Math.cos(ta) * hd + (h.dy || 0)] }; };
function headPoint(h, B, at, ta, x, y) { x *= B.head; y *= B.head; return [at[0] + Math.cos(ta) * x - Math.sin(ta) * y, at[1] + Math.sin(ta) * x + Math.cos(ta) * y]; }
// places a hand can rest. Offsets are in reference units, scaled by the size of the hand
function anchor(name, P, B) {
  const { Q, h, at, ta, G } = P, y = h.yaw || 0, k = Math.abs(y), s = y < 0 ? -1 : 1, H = (a, b) => headPoint(h, B, at, ta, a, b);
  switch (name) {
    case 'kneeN': return G.legN.k; case 'kneeF': return G.legF.k; case 'onkneeN': return [G.legN.k[0], G.legN.k[1] - 57 * B.limb]; case 'onkneeF': return [G.legF.k[0], G.legF.k[1] - 57 * B.limb]; case 'hipN': return Q(-62 - 26 * B.belly, .16); case 'hipF': return Q(62 + 26 * B.belly, .16);
    case 'thighN': return mix(G.legN.h, G.legN.k, .6); case 'thighF': return mix(G.legF.h, G.legF.k, .6);
    case 'chest': return Q(0, .72); case 'belly': return Q(0, .36); case 'lap': return Q(0, .02); case 'waist': return Q(0, .22);
    case 'mouth': return H(s * 86 * k, 62); case 'chin': return H(s * 60 * k, 98); case 'cheekN': return H(s * (-60 + 64 * k), 48); case 'cheekF': return H(s * (62 + 66 * k), 48);
    case 'eyeN': return H(s * (-33 + 88 * k), 6); case 'eyeF': return H(s * (33 + 95 * k), 6); case 'brow': return H(s * 90 * k, -50); case 'top': return H(0, -140); case 'earN': return H(s * (-86 + 38 * k), 34);
    case 'shoulderN': return Q(-55, .9); case 'shoulderF': return Q(55, .9); default: throw new Error('no place called ' + name + ' for a hand'); } }
function fit(C, p) {                                                                        // reference pose -> this body
  if (p.fitted) return p; const B = props(C), o = { ...p, fitted: 1 }, base = GROUND * B.foot, up = y => y > -GROUND ? y * B.foot : -(base + (-y - GROUND) * B.leg);
  o.hip = [p.hip[0] * B.leg, up(p.hip[1]) - (p.hip[1] > -120 ? (B.limb - 1) * 44 : 0)]; const td = sub(p.neck, p.hip); o.neck = [o.hip[0] + td[0] * B.torso, o.hip[1] + td[1] * B.torso]; o.bend = (p.bend || 0) * B.torso;
  const rQ = trunk(p.hip, p.neck, p.bend || 0, 1), Q = trunk(o.hip, o.neck, o.bend, B.wide), G = {};
  for (const n of ['legN', 'legF']) { const q = { ...p[n] }, sd = n === 'legN' ? -1 : 1, fx = v => [v[0] * B.leg + sd * 30 * (B.wide - 1), up(v[1])]; q.a = fx(q.a); if (q.k) { q.k = fx(q.k); q.k[1] -= (B.limb - 1) * 34; } q.h = Q(sd * 34, -.06); G[n] = o[n] = q; }
  const ha = headAt(o.neck, p.head, B), P = { Q, h: p.head, ...ha, G: { legN: { ...G.legN, k: G.legN.k || ik(G.legN.h, G.legN.a, 150 * B.leg, 140 * B.leg, -1) }, legF: { ...G.legF, k: G.legF.k || ik(G.legF.h, G.legF.a, 150 * B.leg, 140 * B.leg, -1) } } };
  for (const n of ['armN', 'armF']) { const a = { ...p[n] }, sd = n === 'armN' ? -55 : 55, rs = rQ(sd, .88), S = Q(sd, .88 + (a.lift || 0));
    if (a.on) { const [name, dx = 0, dy = 0] = a.on, z = anchor(name, P, B); a.w = [z[0] + dx * B.hand, z[1] + dy * B.hand]; a.tied = 1; } else { a.tied = 0; const v = sub(a.w, rs); a.w = [S[0] + v[0] * B.arm, S[1] + v[1] * B.arm]; }
    delete a.on; o[n] = a; }
  const f = p.fl || {}; if (f.on !== undefined) { const lap = f.lap || 0, a = lap ? p.hip : p.neck, z = lap ? o.hip : o.neck, k = lap ? B.leg : B.arm; o.fl = { ...f, x: z[0] + (f.x - a[0]) * k, y: z[1] + (f.y - a[1]) * k, s: B.hand }; }
  return o; }
// ---- clothes. Each part gets R = { p, C, B, Q, H, N, A, G, w (lag), torso (path), m (limb thickness) }
const LOWERS = {}, UPPERS = {}, EXTRAS = {}, HELD = {}, FEET = {};
const footBPoints = [[-23, -24], [-25, 14], [-33, 44], [-22, 62], [20, 64], [70, 65], [98, 58], [99, 44], [76, 32], [44, 14], [24, -6], [23, -24]], footB = blob(footBPoints);
FEET.bare = { path: footB, points: footBPoints, over() { for (const [x, y] of [[60, 47], [73, 48], [85, 51]]) ink([[x, y], [x + 4, y + 7], [x + 2, y + 13]], 3.6, INK, .5, .2); } };
const shoeBPoints = [[-24, -30], [-28, 10], [-33, 46], [-26, 64], [20, 65], [70, 66], [100, 60], [101, 42], [80, 26], [48, 8], [26, -10], [24, -30]], shoeB = blob(shoeBPoints);
FEET.shoe = { path: shoeB, points: shoeBPoints, c: C => C.shoe.c, over(C) { inside(shoeB, null, () => { fill(poly([[-60, 52], [140, 52], [140, 80], [-60, 80]]), C.shoe.sole || C.shoe.c); line(curve([[-40, 52], [110, 52]]), 3.6); }); } };
function shin(R, q) { const f = q.foot || {}, fx = (f.dir || 1) * (f.w ?? 1), fw = (fx < 0 ? -1 : 1) * Math.max(.55, Math.abs(fx)), { C, B, m } = R; if (f.hide) return; const S0 = FEET[C.feet || 'bare'], S = R.p.rig && Math.abs(fx) < .55 ? MotionRig.turnFoot(S0, Math.abs(fx) / .55) : S0, T = tube([[...q.k, 31 * m], [...mix(q.k, q.a, .4), 29 * m], [...mix(q.k, q.a, .85), 23.5 * m], [...q.a, 22.5 * Math.min(m, 1.15)]]), F = fn => place(q.a[0], q.a[1], (f.rot || 0) * RAD, fw * B.foot, B.foot, fn);
  F(() => line(S.path, 2 * L)); line(T, 2 * L); F(() => { fill(S.path, S.c ? S.c(C) : SK); S.over(C); }); fill(T, SK); if (S.c) F(() => { shape(S.path, S.c(C)); S.over(C); });
  if (C.ankle) { const u = Math.atan2(q.a[1] - q.k[1], q.a[0] - q.k[0]) - Math.PI / 2; place(...mix(q.k, q.a, .97), u, m, 1, () => shape(tube([[-26, -5, 6.5], [0, 4, 7.5], [26, -5, 6.5]]), C.ankle, 4)); } }
const legAt = q => { const V = sub(q.k, q.h), l = len(V) || 1, n = [-V[1] / l, V[0] / l]; return (t, o) => [q.h[0] + V[0] * t + n[0] * o, q.h[1] + V[1] * t + n[1] * o]; };
LOWERS.dhoti = {
  leg(R, q) { const m = R.m, cov = q.cov ?? .16, e = mix(q.k, q.a, cov); if (q.sit) { const z = new Path2D(tube([[...q.h, 60 * m], [...mix(q.h, q.k, .5), 64 * m], [...q.k, 57 * m]])); z.addPath(tube([[...q.k, 56 * m], [...mix(q.k, e, .5), 52 * m], [...e, 42 * m]])); return z; }
    if (R.cloth) return MotionCloth.dhoti(R, q, e);
    const T = tube([[...q.h, 62 * m], [...mix(q.h, q.k, .5), 72 * m], [...mix(q.h, q.k, .86), 66 * m], [...e, 50 * m]], { flat1: 1 }), z = new Path2D(T); z.addPath(ell(e[0], e[1], 50 * m, 17, T.dir - Math.PI / 2)); return Object.assign(z, { hem: T.hem, dir: T.dir }); },
  hem(R, T, q) { const c = R.C.lower, at = legAt(q); if (q.sit) { inside(T, null, () => { ink([at(.35, -50), at(.72, -22), at(1.02, 34)], 3.6, c.fold, .1, .2); ink([at(.15, -30), at(.5, 6), at(.8, 48)], 3.6, c.fold, .1, .2); }); return; }
    const e = [Math.cos(T.dir), Math.sin(T.dir)], u = i => T.hem.map(v => v.map((z, n) => z - e[n] * i)), a = u(6), md = (r, i) => mix(...r, .5).map((v, n) => v + e[n] * i); inside(T, null, () => { line(curve([a[0], md(a, 24), a[1]]), 50, c.hem || c.fold); const z = u(31); line(curve([z[0], md(z, 24), z[1]]), 3.8); for (const [t0, t1] of [[.02, .55], [.30, .80]]) ink([at(t0, -46), at((t0 + t1) / 2 + .10, -8), at(t1, 52)], 3.6, c.fold, .1, .2); }); },
  far(R) { const q = R.G.legF; shin(R, q); const T = this.leg(R, q); shape(T, R.C.lower.c); this.hem(R, T, q); },
  near(R) { const { Q, C } = R, q = R.G.legN; shin(R, q); const T = this.leg(R, q), hb = blob([Q(-64, .10), Q(-74, -.10), Q(-44, -.26), Q(20, -.26), Q(68, -.12), Q(64, .10)]); line(T, 2 * L); fill(hb, C.lower.c); fill(T, C.lower.c); this.hem(R, T, q); },
  front(R) { if (!R.p.pleat) return; if (R.cloth) return MotionCloth.pleat(R); const { Q, C } = R, T = tube([[...Q(20, .02), 20], [...Q(14, -.40), 21], [...Q(8, -.76), 23]], { flat1: 1 }); shape(T, C.lower.c, 3.8); ink([Q(22, 0), Q(17, -.4), Q(12, -.7)], 3.4, C.lower.fold, .3, .2); } };
LOWERS.trousers = {
  leg(R, q) { const m = R.m, e = mix(q.k, q.a, q.sit ? .8 : .82); if (R.p.rig?.correctives && !q.sit) return MotionRig.trousers(q, e, m); if (q.sit) { const z = new Path2D(tube([[...q.h, 48 * m], [...mix(q.h, q.k, .55), 45 * m], [...q.k, 41 * m]])), y = tube([[...q.k, 41 * m], [...mix(q.k, e, .5), 38 * m], [...e, 36 * m]], { flat1: 1 }); z.addPath(y); return Object.assign(z, { hem: y.hem, dir: y.dir }); } return tube([[...q.h, 46 * m], [...mix(q.h, q.k, .55), 43 * m], [...q.k, 37 * m], [...mix(q.k, q.a, .45), 36 * m], [...e, 37 * m]], { flat1: 1 }); },
  one(R, q, c) { shin(R, q); const T = this.leg(R, q); if (!q.foot?.hide || q.sit) shape(T, c); if (T.hem) { const d = [Math.cos(T.dir), Math.sin(T.dir)], h = T.hem.map(v => v.map((z, i) => z - d[i] * 13)); ink([h[0], mix(...h, .5).map((z, i) => z + d[i] * 4), h[1]], 3.4, R.C.lower.fold, 1, 1); } return T; },
  far(R) { const T = this.one(R, R.G.legF, R.C.lower.dark || R.C.lower.fold); if (R.p.rig) MotionRig.kneeFold(R, R.G.legF, T); },
  near(R) { const { Q, C } = R, T = this.one(R, R.G.legN, C.lower.c), hb = blob([Q(-58, .12), Q(-62, -.08), Q(-30, -.22), Q(16, -.22), Q(56, -.1), Q(56, .12)]); fill(hb, C.lower.c); fill(T, C.lower.c); if (R.p.rig) MotionRig.kneeFold(R, R.G.legN, T); }, front() {} };
// a skirt is the cloth stretched round the waist, the knees and the hem: it follows any pose. lower: { c, fold, band, band2, flare, long (0 ankle .. 1 knee), pleats }
LOWERS.skirt = {
  path(R) { const { Q, G, C, m } = R, c = C.lower, s = [G.legN, G.legF], sit = s.some(q => q.sit), z = [[...Q(-58, .24), 8], [...Q(58, .24), 8], [...Q(-60, 0), 16 * m], [...Q(60, 0), 16 * m]]; R.sitting = sit;
    if (sit) for (const q of s) { z.push([...q.k, 50 * m], [...mix(q.k, q.a, Math.min(1, (q.cov ?? .5) + .28)), 40 * m]); }
    else { const y = Math.max(...s.map(q => q.a[1])) + 14 - 150 * (c.long || 0) * R.B.leg, x0 = Math.min(...s.map(q => q.a[0])), x1 = Math.max(...s.map(q => q.a[0])), fl = (c.flare ?? 62) * R.B.wide, lag = R.cloth ? 0 : -(R.sash || 0) * .6; R.hem = [[x0 - fl + lag, y - 6], [(x0 + x1) / 2 + lag * 1.1, y + 8], [x1 + fl + lag, y - 6]]; if (R.cloth) R.hem = MotionCloth.skirtHem(R, R.hem); for (const q of s) for (const [u, w] of [[.62, .5], [1, .42], [1.3, .3]]) { const on = mix(q.h, [lerp(q.h[0], q.a[0], .5) * .4 + q.a[0] * .6, q.a[1]], u * .5), kn = u <= 1 ? mix(q.h, q.k, u) : mix(q.k, q.a, u - 1); z.push([...mix(on, kn, w), 34 * m]); } z.push([...R.hem[0], 9], [...R.hem[1], 9], [...R.hem[2], 9]); }
    return wrapC(z); },
  far(R) { const c = R.C.lower, T = this.path(R), { Q, G } = R, low = q => R.sitting ? q : { ...q, k: mix(q.k, q.a, .55) }; shin(R, low(G.legF)); shin(R, low(G.legN)); shape(T, c.c); inside(T, null, () => {
    if (R.sitting) { const a = G.legN, b = G.legF; for (const [q, o] of [[a, -1], [b, 1]]) { ink([Q(o * 26, .12), mix(Q(o * 40, .05), q.k, .55), [q.k[0] - o * 4, q.k[1] + 18]], 3.8, c.fold, .1, .2); ink([Q(o * 6, .08), mix(Q(o * 10, 0), q.k, .5).map((v, i) => v + (i ? 26 : 0)), [mix(a.k, b.k, o < 0 ? .3 : .7)[0], -14]], 3.8, c.fold, .1, .2); } if (c.band) { g.save(); g.beginPath(); g.rect(-900, -34, 1800, 60); g.clip(); line(T, 30, c.band); if (c.band2) line(T, 9, c.band2); g.restore(); } return; }
    const h = R.hem, n = c.pleats ?? 5; for (let i = 0; i < n; i++) { const u = (i + 1) / (n + 1), e = [lerp(h[0][0], h[2][0], u), h[1][1]], a = Q(lerp(-48, 48, u), .16); if (R.cloth) MotionCloth.skirtFold(R, u, a); else ink([a, [lerp(a[0], e[0], .5) - (R.sash || 0) * .12, lerp(a[1], e[1], .5)], e], 4, c.fold, .1, .5); }
    if (c.band) { const b = d => curve([[h[0][0] - 20, h[0][1] - d], [h[1][0], h[1][1] - d + 2], [h[2][0] + 20, h[2][1] - d]]); line(b(8), 34, c.band); if (c.band2) line(b(30), 6, c.band2); } }); },
  near() {}, front() {} };
const shirt = (Q, k, hem, L0 = 0) => blob([Q(-24, 1.02), Q(-60 * k, .98), Q(-77 * k, .86), Q(-70 * k, .68), Q(-65 * k, .36), Q(-70 * k, .04), Q(-72 * k, hem), Q(0, hem - .03), Q(72 * k, hem), Q(70 * k, .04), Q(65 * k, .36), Q(70 * k, .68), Q(77 * k, .86), Q(60 * k, .98), Q(24, 1.02), Q(0, .95 + L0)]);
UPPERS.top = { draw(R) { const { Q, C } = R, u = C.upper, T = R.shirt; fill(T, u.c); inside(T, null, () => { if (R.cloth) return MotionCloth.shirtFolds(R); if (u.band) { const b = v => curve([Q(-90, v), Q(0, v - .03), Q(90, v)]); line(b((u.hem ?? -.1) + .03), 26, u.band); } ink([Q(-60, .62), Q(-36, .56), Q(-20, .58)], 3.6, u.fold, .1, .2); ink([Q(60, .40), Q(38, .30), Q(10, .30)], 3.6, u.fold, .1, .2); }); if (u.collar !== 0) { const z = [Q(-25, 1.02), Q(-13, .955), Q(3, .935), Q(17, .955), Q(26, 1.02)]; line(curve(z), 19); line(curve(z), 9.5, u.collar || u.band || u.c); } } };
// short blouse: covers the chest only
UPPERS.choli = { draw(R) { const { Q, C } = R, u = C.upper; inside(R.torso, null, () => { const b = blob([Q(-90, 1.2), Q(-90, .52), Q(-40, .485), Q(0, .50), Q(40, .485), Q(90, .52), Q(90, 1.2)]); fill(b, u.c); line(curve([Q(-90, .53), Q(-34, .495), Q(0, .505), Q(34, .495), Q(90, .53)]), 13, u.band || u.fold); line(curve([Q(-90, .505), Q(-34, .47), Q(0, .48), Q(34, .47), Q(90, .505)]), 4); fill(blob([Q(-32, 1.1), Q(-26, .92), Q(0, .82), Q(26, .92), Q(32, 1.1)]), SK); line(curve([Q(-33, 1.1), Q(-26, .92), Q(0, .82), Q(26, .92), Q(33, 1.1)]), 3.8); }); } };
// ---- arms
const armTube = (a, m) => tube([[...a.s, 29 * m], [...mix(a.s, a.e, .5), 26.5 * m], [...mix(a.s, a.e, .88), 24 * m], [...mix(a.e, a.w, .10), 23.4 * m], [...mix(a.e, a.w, .42), 22 * m], [...mix(a.e, a.w, .78), 16.5 * m], [...a.w, 13.8 * a.hs]]);
// The law of the wrist: a hand that holds nothing and touches nothing goes on in the line of its forearm. It may bend a little, never hang off like a dead thing.
// below the elbow: 16 degrees and loosely curled fingers; raised: 42 degrees. Say free: 0 to switch it off for one arm.
function wristLaw(a) { const k = (a.free ?? 1) * (1 - (a.tied || 0)) * (1 - Math.min(1, a.gw || 0)); if (k <= 0 || a.grip || a.item || a.join) return; const d = sub(a.w, a.e), t = Math.atan2(d[1], d[0]), base = t + (a.turn || 0) * RAD, ang = lerp(base, near((a.abs || 0) * RAD, base), a.aw || 0), low = clamp((Math.sin(t) - .1) / .45), lim = lerp(42, 16, low) * RAD, b = Math.atan2(Math.sin(ang - t), Math.cos(ang - t)), m = lerp(b, lim * Math.tanh(b / lim), k); a.turn = 0; a.abs = (t + m) / RAD; a.aw = 1; }
function hands(R, a, tips) {                                                                 // forearm and hand are one form
  const m = R.m, d = sub(a.w, a.e), t = Math.atan2(d[1], d[0]), c = Math.cos(t), s = Math.sin(t), D = len(d) || 1, sl = R.C.upper?.sleeve || 0, u = Math.min(46, D * .6, sl > 1 ? D * (2 - sl) + 6 : 99), r1 = 13.8 * a.hs, rr = f => f < .42 ? lerp(23.4, 22, (f - .1) / .32) * m : f < .78 ? lerp(22 * m, 16.5 * m, (f - .42) / .36) : lerp(16.5 * m, r1, (f - .78) / .22), base = t + (a.turn || 0) * RAD, ang = lerp(base, near((a.abs || 0) * RAD, base), a.aw || 0), n = [-s, c], b = [a.w[0] - c * u * .8, a.w[1] - s * u * .8], z = 30 * Math.max(m, 1);
  const fore = tube([[a.w[0] - c * u, a.w[1] - s * u, rr(1 - u / D)], [a.w[0] - c * u * .5, a.w[1] - s * u * .5, rr(1 - u * .5 / D)], [...a.w, r1]], { flat0: 1 }); a.ang = ang;
  inside(null, poly([[b[0] - n[0] * z, b[1] - n[1] * z], [b[0] + n[0] * z, b[1] + n[1] * z], [b[0] + n[0] * z - c * 44, b[1] + n[1] * z - s * 44], [b[0] - n[0] * z - c * 44, b[1] - n[1] * z - s * 44]]), () => a.grip === 'rope' ? ropeHand(a.G, a.rd || 0, { size: a.hs, near: a.side === 1, r: (a.rr || 30) / a.hs, arm: fore, wrist: a.w, redraw: a.redraw }) : a.grip === 'cradle' ? cradle(a.w, ang, { size: a.hs, arm: fore, open: a.open || 0, flat: a.flat || 0, contact: a.contact, thing: HELD[a.item] && (() => place(0, 0, (a.ia || 0) * RAD, a.is || 1, a.is || 1, () => { g.translate(0, -(HELD[a.item].base || 0)); HELD[a.item](R, a); })) }) : hand3(a.w, ang, a.hand, { roll: a.roll, pitch: a.pitch || 0, side: a.side, size: a.hs, arm: fore, tips })); if (tips) return;
  const band = (off, col, wd) => { const q = [a.w[0] - c * off, a.w[1] - s * off], r = (off < 14 ? 17 : 20) * lerp(a.hs, m, off / 60); shape(tube([[q[0] - n[0] * r, q[1] - n[1] * r, wd], [q[0] + c * 4, q[1] + s * 4, wd + 1], [q[0] + n[0] * r, q[1] + n[1] * r, wd]]), col, 4); };
  (R.C.wrist || []).forEach((col, i) => band(8 + i * 13, col, 6)); }
function item(R, a) { const it = a.item; if (!it || !HELD[it]) return; const c = Math.cos(a.ang), s = Math.sin(a.ang), d = (a.io ?? 44) * a.hs; place(a.w[0] + c * d, a.w[1] + s * d, a.ia !== undefined ? a.ia * RAD : a.ang, a.hs, a.hs, () => HELD[it](R, a)); }
function sleevePath(R, a) { const u = R.C.upper; if (!u || !u.sleeve) return a.T; if (R.p.rig?.correctives) return MotionRig.armPath(a, R.m, u); const m = R.m, f = u.sleeve, e = f <= 1 ? mix(a.s, a.e, f) : mix(a.e, a.w, f - 1), pf = u.puff || 0, pts = f <= 1 ? [[...a.s, 33 * m], [...mix(a.s, a.e, f * .5), (31 + pf) * m], [...e, (30 + (u.cuff || 0)) * m]] : [[...a.s, 33 * m], [...mix(a.s, a.e, .55), (31 + pf) * m], [...a.e, 29.5 * m], [...mix(a.e, a.w, (f - 1) * .55), (28 + pf * .5) * m], [...e, (26 + (u.cuff || 0)) * m]]; return tube(pts, { flat1: 1 }); }
function sleeve(R, a, lined) { const u = R.C.upper; if (!u || !u.sleeve) return; const m = R.m, f = u.sleeve, T = a.sl || sleevePath(R, a);
  inside(null, lined ? ell(a.s[0], a.s[1], 47 * m) : null, () => line(T, 2 * L)); fill(T, u.c); const d = [Math.cos(T.dir), Math.sin(T.dir)], h = T.hem.map(v => v.map((z, i) => z - d[i] * 6)); inside(T, null, () => { if (u.band) line(curve([h[0], mix(...h, .5).map((z, i) => z + d[i] * 5), h[1]]), 14, u.band); else ink([h[0].map((z, i) => z - d[i] * 7), mix(...h, .5).map((z, i) => z - d[i] * 3), h[1].map((z, i) => z - d[i] * 7)], 3.4, u.fold, 1, 1); if (f > 1 && !R.p.rig?.correctives) ink([mix(a.e, a.s, .1).map((z, i) => z - d[i] * 4), a.e, mix(a.e, a.w, .06)], 3.4, u.fold, .2, .2); }); }
function bodySash(R) { const { Q, C, p } = R, S = C.sash; if (!S) return null; if (R.cloth) return MotionCloth.sash(R); return { tail() { if (S.tail === 0) return; const b = Q(p.tailBack ? -52 : 66, .20), sw = R.sash, li = Math.abs(sw) * .35; for (const [o, L1, r] of [[18, 178, 24], [-6, 158, 22]]) { const T = tube([[b[0], b[1], 11], [b[0] + o * .5 + sw * .45, b[1] + (L1 - li) * .45, r * .8], [b[0] + o + sw * 1.15, b[1] + L1 - li * 2.2, r]], { flat1: 1 }); shape(T, S.c); ink([[b[0], b[1] + 14], [b[0] + o * .5 + sw * .45, b[1] + (L1 - li) * .5], [b[0] + o * .9 + sw * 1.05, b[1] + L1 * .92 - li * 2.1]], 3.2, S.fold, .2, .2); } },
  belt() { const z = R.belly, sb = blob([Q(-62 - z, .33), Q(0, .29), Q(62 + z, .33), Q(68 + z, .16), Q(68, -.03), Q(0, -.08), Q(-72, -.05), Q(-68 - z, .16)]); shape(sb, S.c); inside(sb, null, () => { ink([Q(-70 - z, .20), Q(0, .15), Q(64 + z, .24)], 3.4, S.fold, .2, .2); ink([Q(-70, .05), Q(0, .04), Q(64, .20)], 3.4, S.fold, .2, .2); }); },
  knot() { if (S.tail === 0) return; const k = Q(64 + z0(R), .22); shape(ell(k[0], k[1], 21, 22), S.c); ink([[k[0] - 9, k[1] - 8], [k[0] + 2, k[1] - 2], [k[0] + 7, k[1] + 9]], 3.2, S.fold, .2, .2); } }; }
const z0 = R => R.belly;
// ---- the whole person. p = a fitted pose (fit), plus x, y, flip, wind, sash
const BLOW = 134;
function person(C, p0, measureOnly = false) { const p = fit(C, p0), B = props(C), sc = B.scale * (p.size || 1); SK = C.skin.c; SKD = C.skin.d; HAIR = C.hair.c; HAIRL = C.hair.l; GOLD = C.gold || '#F6B62F';
  place(p.x || 0, p.y || 0, p.rot || 0, (p.flip ? -1 : 1) * sc * (p.sx || 1), sc * (p.sy || 1), () => { const L1 = L; L = 5.5;                                // ink keeps its thickness on the character
  const H = p.hip, N = p.neck, Q = p.rig ? MotionRig.trunkAt(p, B) : trunk(H, N, p.bend || 0, B.wide), w = p.wind || 0, m = B.limb, h = p.head, { ta, at } = headAt(N, h, B), belly = 26 * B.belly, R = { p, C, B, Q, H, N, at, ta, w, m, h, belly, sash: p.sash || 0 };
  const inHead = f => place(at[0], at[1], ta, B.head * (h.sx || 1), B.head * (h.sy || 1), f), fl = { ...p.fl }, fs = fl.s || 1;
  if (fl.lip) { const k = Math.abs(h.yaw || 0), q = headPoint(h, B, at, ta, (h.yaw < 0 ? -1 : 1) * 85.6 * k, 78 * ((C.face?.h || 1) * .5 + .5) + 13 * (h.pitch || 0)); fl.x = lerp(fl.x, q[0] - Math.cos(fl.a) * BLOW * fs, fl.lip); fl.y = lerp(fl.y, q[1] - Math.sin(fl.a) * BLOW * fs, fl.lip); }
  const onF = (u, v) => [fl.x + (Math.cos(fl.a) * u - Math.sin(fl.a) * v) * fs, fl.y + (Math.sin(fl.a) * u + Math.cos(fl.a) * v) * fs], A = R.A = {}, G = R.G = {}, l1 = 106 * B.arm, l2 = 104 * B.arm; R.fl = fl;
  for (const n of ['armN', 'armF']) { const a = { ...p[n] }, nr = n === 'armN'; if (a.gw) a.w = mix(a.w, onF(a.gu, a.gv), a.gw); a.side = nr ? 1 : -1; a.hs = p.rig ? B.hand * (a.depth ?? 1) : B.hand; a.s = p.rig?.[n] || Q(nr ? -55 + (p.tw || 0) : 55 - (p.tw || 0), .88 + (a.lift || 0)); if (a.join && A.armN) { const q = A.armN, u = (q.ia || 0) * RAD, b = q.abs * RAD, i = (q.io ?? 44) * q.hs, z = (a.abs || 0) * RAD; a.w = [q.w[0] + Math.cos(b) * i + Math.cos(u) * a.join * a.hs - Math.cos(z) * 44 * a.hs, q.w[1] + Math.sin(b) * i + Math.sin(u) * a.join * a.hs - Math.sin(z) * 44 * a.hs]; } if (p.rig) MotionRig.reach(a, l1, l2); const v = sub(a.w, a.s), D = len(v), M = l1 * a.l1 + l2 * a.l2 - 1; a.short = Math.max(0, D - M); if (D > M) a.w = [a.s[0] + v[0] / D * M, a.s[1] + v[1] / D * M]; a.e = ik(a.s, a.w, l1 * a.l1, l2 * a.l2, a.dir ?? (nr ? 1 : -1)); if (p.rig) MotionRig.project(a, p.rig, B); if (p.rig?.correctives) wristContact(a,p,B); wristLaw(a); if (!measureOnly) a.T = p.rig?.correctives ? MotionRig.armPath(a, m) : armTube(a, m); A[n] = a; }
  for (const n of ['legN', 'legF']) { const q = { ...p[n] }; q.h = p.rig?.[n] || Q(n === 'legN' ? -34 : 34, -.06); q.k = q.k || ik(q.h, q.a, 150 * B.leg, 140 * B.leg, q.dir ?? -1); G[n] = q; }
  if (measureOnly) { p.out = { A, G, at, fl, H, N }; return; }
  if (p.rig?.correctives) R.cloth = MotionCloth.solve(R);
  R.torso = blob([Q(-30, 1.03), Q(-60, .98 + (A.armN.lift || 0)), Q(-76, .86), Q(-68 - belly * .3, .70), Q(-60 - belly, .36), Q(-66 - belly * .8, .05), Q(0, 0), Q(66 + belly * .8, .05), Q(60 + belly, .36), Q(66 + belly * .3, .70), Q(76, .86), Q(60, .98 + (A.armF.lift || 0)), Q(30, 1.03)]);
  const U = C.upper && UPPERS[C.upper.kind], X = (C.extras || []).map(e => EXTRAS[e.kind || e]).filter(Boolean), ex = f => (C.extras || []).forEach(e => { const E0 = EXTRAS[e.kind || e]; if (E0 && E0[f]) E0[f](R, e); }); if (U && C.upper.kind !== 'choli') R.shirt = shirt((u, v) => R.cloth ? MotionCloth.shirtPoint(R, u, v) : Q(u + Math.sign(u) * belly * Math.max(0, 1 - Math.abs(v - .3) * 1.6), v), 1.02, C.upper.hem ?? -.1);
  const low = LOWERS[C.lower.kind], S = bodySash(R), skirt = C.lower.kind === 'skirt';
  R.inHead = inHead; ex('behind'); inHead(() => headBack(h, w, C));
  const over = a => { inside(null, ell(a.s[0], a.s[1], 42 * m), () => line(a.T, 2 * L)); fill(a.T, SK); }, arm = (a, lined) => { if (lined) over(a); else shape(a.T, SK); if (p.rig?.correctives && !(C.upper?.sleeve > 1)) MotionRig.crease(a, m); ex0(a); sleeve(R, a, lined); if (p.rig?.correctives && C.upper?.sleeve && a.sl) MotionRig.crease(a, m, C.upper); if (a.grip) hands(R, a); else if (Math.cos(a.roll * RAD) < .2) { hands0(a); item(R, a); hands(R, a); } else { hands(R, a); if (a.item) { item(R, a); if (a.tips !== 0) hands(R, a, 1); } } };
  const hands0 = a => { const d = sub(a.w, a.e), t = Math.atan2(d[1], d[0]) + (a.turn || 0) * RAD; a.ang = lerp(t, near((a.abs || 0) * RAD, t), a.aw || 0); }, ex0 = a => X.forEach(e => e.arm && e.arm(R, a));
  const pipe = fl.on > .5, top = A.armF.top; if (!top && !pipe) arm(A.armF);
  for (const q of C.arms2 || []) { const a = { ...REST, dir: q.side > 0 ? -1 : 1, ...q, hs: B.hand }, sg = q.side > 0 ? -1 : 1; a.s = Q(sg * 50, .84); a.w = [a.s[0] + (q.w[0] + .06 * w * sg) * B.arm, a.s[1] + (q.w[1] + 2.5 * Math.sin(w * .2 + sg)) * B.arm]; a.e = ik(a.s, a.w, l1, l2, a.dir); a.T = armTube(a, m); arm(a); }
  if (S && p.tailBack) S.tail(); if (!skirt && !p.legFTop) low.far(R);
  const nk = tube([[N[0], N[1] + 14, 34 * Math.sqrt(B.wide)], [lerp(N[0], at[0], .45), lerp(N[1], at[1], .45), 30 * Math.sqrt(B.wide)]]);
  A.armN.sl = sleevePath(R, A.armN); A.armF.sl = sleevePath(R, A.armF); under([R.torso, A.armN.T, A.armN.sl]); if (top) under([A.armF.T, A.armF.sl]); fill(R.torso, SK); shape(nk, SK); fill(R.torso, SK); inside(R.torso, null, () => fill(ell(...Q(0, 1.0), 60, 34), SK));
  if (C.chest !== 0 && !U) ink([Q(-26, .60), Q(-34, .66)], 3.6, SKD);
  if (U && !R.shirt) U.draw(R); if (skirt) low.far(R); else { low.near(R); if (p.legFTop) low.far(R); low.front(R); }
  if (C.lower.belt) { const b = [Q(-60 - belly, .25), Q(0, .21), Q(60 + belly, .25)]; line(curve(b), 25); line(curve(b), 14, C.lower.belt); }
  if (U) { if (R.shirt) { under([R.shirt, A.armN.sl]); if (top) under([A.armF.sl]); U.draw(R); } }
  if (S) { S.belt(); if (!p.tailBack) S.tail(); S.knot(); } ex('chest');
  inHead(() => headFront(h, w, C)); ex('front'); const pipeDraw = () => { if (pipe) place(fl.x, fl.y, fl.a, fs, fs, () => HELD[fl.kind || 'flute'](R)); };
  if (pipe) { const a = A.armN, palm = Math.cos(a.roll * RAD) > 0; if (!palm) pipeDraw(); arm(a, 1); if (palm) { pipeDraw(); hands(R, a, 1); } arm(A.armF, top); if (A.armF.gw > .5 && (fl.kind || 'flute') === 'flute') { g.save(); place(fl.x, fl.y, fl.a, fs, fs, () => { g.beginPath(); g.rect(74, -30, 120, 60); }); g.clip(); pipeDraw(); g.restore(); } }
  else if (p.nearFirst) { arm(A.armN, 1); if (top) arm(A.armF, 1); } else { if (top) arm(A.armF, 1); arm(A.armN, 1); if (A.armF.join) hands(R, A.armF, 1); }
  ex('last'); L = L1; p.out = { A, G, at, fl, H, N }; }); return p; }
HELD.flute = () => { const p = tube([[-168, 0, 10.5], [168, 0, 10.5]], { flat0: 1, flat1: 1 }); shape(p, '#D99A3E', 4.4); fill(tube([[-163, -4.4, 2.8], [163, -4.4, 2.8]]), '#F0BE72'); for (const u of [-158, 158]) line(curve([[u, -10], [u, 10]]), 4, '#7A4618'); for (const u of [-99, -81, -63, 22, 40, 58, BLOW]) fill(ell(u, -1, u === BLOW ? 6 : 4.8, 3.6), '#3A1D0C'); };

// ---- src-cartoon/05-poses.js ----
// The pose library. Every pose is written for the reference body and fitted to everybody else.
// arms: w = where the wrist is (free), or on = ['kneeN', dx, dy] = resting on a place. roll 0 palm to viewer, 90 thumb, 180 back of the hand. dir = which side the elbow bends to.
const V = (b, c) => { if (Array.isArray(c) || typeof c !== 'object' || c === null || typeof b !== 'object' || b === null || Array.isArray(b)) return c; const o = { ...b }; for (const k in c) o[k] = k in b ? V(b[k], c[k]) : c[k]; return o; };
const POSES = {}, CYCLES = {}, def = (name, from, change, about) => { POSES[name] = V(from ? POSES[from] : {}, change); POSES[name].name = name; POSES[name].about = about || ''; };
const REST = { tied: 0, free: 1, l1: 1, l2: 1, gw: 0, gu: 0, gv: 0, hand: H.rest, tap: 0, aw: 0, abs: 0, roll: 118, pitch: 0, turn: 0, lift: 0 };
const EYE = { px: 0, py: 0, top: -1.2, bot: 1.2, shut: 0, size: 1, smile: 0, tilt: 0 };
def('stand', null, { hip: [0, -374], neck: [4, -640], bend: 0, pleat: 1, head: { yaw: .6, pitch: 0, tilt: 0, jaw: 0, tears: 0, mouth: 'smile', eye: EYE, eye2: {}, brow: { up: .1, ang: 0 } }, fl: { on: 0, lip: 0, lap: 0, x: 0, y: -450, a: 0 },
  armN: { ...REST, w: [-122, -412], turn: -6, dir: 1 }, armF: { ...REST, w: [132, -414], turn: 6, dir: -1, top: 0 }, legN: { a: [-52, -64], foot: { dir: -1, w: .62, rot: 0 } }, legF: { a: [46, -68], foot: { dir: 1, w: 1, rot: 0 } }, sash: 0, wind: 0 }, 'relaxed, arms hanging');
// ---- faces: head only
const FACES = { calm: { mouth: 'smile', brow: { up: .1, ang: 0 } }, happy: { mouth: 'grin', eye: { bot: .75, smile: .3 }, brow: { up: .7, ang: 0 } }, laugh: { mouth: 'laugh', eye: { bot: .55, smile: .5 }, brow: { up: .8, ang: 0 } }, joy: { mouth: 'laugh', eye: { shut: 2 }, brow: { up: .9, ang: 0 } }, shy: { mouth: 'smile', pitch: .5, tilt: 7, eye: { px: -.35, py: .55, top: -.55 }, brow: { up: .5, ang: -.35 } },
  love: { mouth: 'smile', eye: { shut: 1 }, tilt: 6, brow: { up: .5, ang: 0 } }, surprised: { mouth: 'o', eye: { size: .62 }, brow: { up: 1.3, ang: -.3 } }, shocked: { mouth: 'gasp', eye: { size: .5 }, brow: { up: 1.6, ang: -.5 } }, sad: { mouth: 'sad', pitch: .4, eye: { py: .5, top: -.5, tilt: .2 }, brow: { up: .5, ang: -1 } }, cry: { mouth: 'cry', pitch: .2, tears: 1, eye: { shut: 1 }, brow: { up: .6, ang: -1 } },
  angry: { mouth: 'grit', eye: { top: -.45, tilt: -.45, size: .85 }, brow: { up: -.5, ang: 1.1 } }, cross: { mouth: 'pout', eye: { top: -.35, tilt: -.3, px: .3 }, brow: { up: -.3, ang: .8 } }, worried: { mouth: 'flat', eye: { px: .3 }, brow: { up: .8, ang: -.9 } }, sleepy: { mouth: 'flat', pitch: .3, eye: { top: -.05 }, brow: { up: .5, ang: -.1 } }, asleep: { mouth: 'smile', pitch: .4, tilt: 10, eye: { shut: 1 }, brow: { up: .2, ang: 0 } }, proud: { mouth: 'grin', pitch: -.3, eye: { shut: 1 }, brow: { up: .8, ang: 0 } }, sly: { mouth: 'grin', eye: { top: -.35, px: .6 }, brow: { up: .1, ang: .5 } }, talk: { mouth: 'talk', brow: { up: .4, ang: 0 } } };
const face = name => { if (!FACES[name]) throw new Error('no face called ' + name); return { head: V({ eye: EYE, eye2: {}, tears: 0 }, FACES[name]) }; };
// ---- standing
def('hips', 'stand', { neck: [-2, -640], hip: [8, -374], head: { ...FACES.proud, eye: { ...EYE, bot: .8, smile: .3 }, yaw: .5, pitch: -.1 }, armN: { on: ['hipN', -50, -32], l1: 1, l2: .92, dir: 1, hand: H.loose, roll: 200, aw: 1, abs: 40 }, armF: { on: ['hipF', 50, -32], l1: 1, l2: .92, dir: -1, hand: H.loose, roll: 200, aw: 1, abs: 140, top: 1 } }, 'both hands on the hips');
def('wave', 'stand', { neck: [-2, -640], head: { ...FACES.laugh, eye: { ...EYE, bot: .6, smile: .4 }, tilt: -5 }, armF: { w: [176, -672], dir: 1, hand: H.open, roll: 6, aw: 1, abs: -80, top: 1 } }, 'far hand waves beside the face, elbow low');
def('point', 'stand', { neck: [10, -638], head: { ...FACES.happy, eye: { ...EYE, px: .6 }, yaw: .7 }, armF: { w: [232, -606], dir: 1, hand: H.point, roll: 30, turn: 4, top: 1 } }, 'points to the right');
def('namaste', 'stand', { head: { yaw: .35, pitch: .35, tilt: 3, mouth: 'smile', eye: { shut: 1 } }, armN: { on: ['chest', -8, 66], dir: 1, hand: H.palm, roll: 250, aw: 1, abs: -82, l1: .9, l2: .74 }, armF: { on: ['chest', 32, 66], dir: -1, hand: H.palm, roll: 290, aw: 1, abs: -98, l1: .9, l2: .74, top: 1 } }, 'palms together in front of the chest');
def('think', 'stand', { neck: [6, -638], head: { yaw: .55, pitch: -.15, tilt: 5, mouth: 'flat', eye: { px: .55, py: -.6 }, brow: { up: .6, ang: -.2 } }, armN: { on: ['belly', 30, 4], dir: 1, hand: H.soft, roll: 200, turn: 0, aw: 1, abs: -8 }, armF: { on: ['chin', 34, 66], dir: 1, hand: H.chin, roll: 200, aw: 1, abs: -112, top: 1, l1: .92, l2: .8 }, nearFirst: 1 }, 'one hand at the chin, the other arm under it');
def('surprised', 'stand', { neck: [-8, -644], head: { ...FACES.surprised, eye: { ...EYE, size: .62 }, yaw: .4 }, armN: { w: [-168, -628], dir: -1, hand: H.open, roll: 8, turn: 6 }, armF: { w: [170, -632], dir: 1, hand: H.open, roll: 8, turn: -6, top: 1 } }, 'both hands fly up');
def('playflute', 'stand', { neck: [10, -640], hip: [-6, -374], head: { yaw: .3, tilt: 6, pitch: .1, eye: { shut: 1 }, mouth: 'kiss' }, fl: { on: 1, lip: 1, x: -110, y: -630, a: -.19 }, armN: { w: [-174, -559], gw: 1, gu: -84, gv: 62, dir: -1, hand: H.wrap, tap: 1, roll: 8, turn: 0, abs: -92, aw: 1 }, armF: { w: [-52, -563], gw: 1, gu: 48, gv: 66, dir: -1, hand: H.over, tap: 1, roll: 222, turn: 0, abs: -128, aw: 1, top: 1 } }, 'plays the flute');
def('lowerflute', 'playflute', { head: { yaw: .72, tilt: -2, pitch: 0, eye: { shut: 0, px: .55 }, mouth: 'smile', brow: { up: .7 } }, fl: { lip: 0, x: -118, y: -582, a: -.14 }, armN: { tap: 0, abs: -89 }, armF: { tap: 0 } }, 'stops playing, the same grip');
// ---- on the ground
def('sit', 'stand', { hip: [0, -76], neck: [-6, -338], pleat: 0, tailBack: 1, sash: -70, head: { yaw: .5 }, armN: { on: ['onkneeN', 42, -39], l1: 1, l2: .82, dir: 1, hand: H.drape, roll: 216, aw: 1, abs: 40 }, armF: { on: ['onkneeF', -10, -43], l1: 1, l2: .84, dir: -1, hand: H.drape, roll: 160, turn: -26, top: 1 }, legN: { k: [-140, -58], a: [66, -52], cov: .52, sit: 1, foot: { dir: 1, w: .9, rot: -4 } }, legF: { k: [158, -62], a: [-20, -44], cov: .5, sit: 1, foot: { hide: 1 } } }, 'cross-legged, hands on the knees');
def('sitflute', 'sit', { head: { yaw: .3, tilt: 6, pitch: .1, eye: { shut: 1 }, mouth: 'kiss' }, fl: POSES.playflute.fl, armN: { ...POSES.playflute.armN, on: undefined, w: [-174, -257] }, armF: { ...POSES.playflute.armF, on: undefined, w: [-52, -261] } }, 'plays the flute sitting'); POSES.sitflute.fl = { ...POSES.playflute.fl, y: -328 };
def('kneel', 'stand', { hip: [-96, -138], neck: [6, -372], bend: 20, pleat: 0, tailBack: 1, sash: -60, head: { yaw: .68, pitch: .45, tilt: 9, eye: { px: .5, py: .35 } }, armN: { on: ['onkneeN', -24, -37], l1: 1, l2: 1.08, dir: 1, hand: H.drape, roll: 216, turn: -26 }, armF: { w: [138, -196], l1: 1, l2: .92, hand: H.offer, roll: 312, turn: -2, dir: 1, top: 1 }, legN: { k: [40, -66], a: [-150, -42], cov: .74, sit: 1, foot: { dir: -1, rot: -14, w: .9 } }, legF: { k: [92, -76], a: [-60, -46], cov: .7, sit: 1, foot: { hide: 1 } } }, 'kneels and holds out an open palm');
// ---- walking and running. d = distance walked in this person's own pixels; the planted foot stays where it is
const stepFoot = (q, S, st, lift, roll) => { const f = q - Math.floor(q), h = S * st / 2; if (f < st) { const u = f / st, heel = u < .16 ? -16 * (1 - u / .16) : 0, up = u > .62 ? roll * ((u - .62) / .38) ** 1.5 : 0; return { x: h - f * S, r: heel + up, y: 0, down: 1 }; } const u = (f - st) / (1 - st), e = u - Math.sin(u * 6.283) / 6.283 * .55; return { x: lerp(-h, h, e), y: -lift * Math.sin(Math.PI * Math.min(1, u * 1.05)) ** 1.2, r: lerp(roll, -16, E.io(clamp(u * 1.25))), down: 0 }; };
const footPose = (f, x0, base) => { const r = f.r * RAD, px = f.r > 0 ? 60 : -26, c = Math.cos(r), s = Math.sin(r), a = [x0 + f.x + px - (px * c - GROUND * s) , -(0) + f.y - (px * s + GROUND * c)]; return { a: [a[0], a[1] + (base || 0)], foot: { dir: 1, w: 1, rot: f.r, hide: 0 } }; };
CYCLES.walk = { stride: 330, make(ph, o = {}) { const S = 330 * (o.step || 1), N = footPose(stepFoot(ph, S, .6, 40, 38), -16), F = footPose(stepFoot(ph + .5, S, .6, 40, 38), 16, -5), R = 288, top = (l, hx) => l.a[1] - Math.sqrt(Math.max(1, R * R - (l.a[0] - hx) ** 2)), y = Math.max(top(N, -34), top(F, 34)) - 14, sw = Math.cos(ph * 6.283), k = o.arms ?? 1;
    return V(POSES.stand, { pleat: 0, hip: [0, y], neck: [16, y - 266], tailBack: 1, sash: -26 + 10 * sw, head: { yaw: .75, tilt: 1.2 * Math.sin(ph * 12.566) }, legN: { ...N }, legF: { ...F }, armN: { w: [-60 - 74 * sw * k, y - 20 - 14 * Math.abs(sw)], dir: 1, turn: -6 + 6 * sw, roll: 100, hand: H.relax }, armF: { w: [62 + 78 * sw * k, y - 24 - 16 * Math.abs(sw)], dir: 1, turn: -6 - 6 * sw, roll: 80, hand: H.relax } }); } };
CYCLES.run = { stride: 560, make(ph, o = {}) { const S = 560, N = footPose(stepFoot(ph, S, .34, 116, 56), 0), F = footPose(stepFoot(ph + .5, S, .34, 116, 56), 18, -5), up = -Math.abs(Math.sin((ph * 2 + .32) * Math.PI)) * 34, sw = Math.cos(ph * 6.283);
    return V(POSES.stand, { pleat: 0, hip: [0, -346 + up], neck: [54, -604 + up], bend: -6, tailBack: 1, sash: -140, wind: -40, head: { yaw: .7, tilt: 3 + 2 * sw, eye: { px: .5 }, mouth: 'laugh', brow: { up: .7 } }, legN: { ...N }, legF: { ...F }, armN: { w: [-30 - 92 * sw, -452 + up - 26 * Math.abs(sw)], dir: 1, hand: H.loose, roll: 96, l2: .86 }, armF: { w: [96 + 92 * sw, -470 + up - 44 * Math.max(0, sw)], dir: 1, hand: H.loose, roll: 84, l2: .86 } }); } };

// ---- src-cartoon/06-poses2.js ----
// More poses. Same rules as poses.js.
const A1 = (on, abs, roll, hand, o = {}) => ({ on, aw: 1, abs, roll, turn: 0, hand: H[hand], ...o }), A2 = (w, abs, roll, hand, o = {}) => ({ w, aw: 1, abs, roll, turn: 0, hand: H[hand], ...o });
// ---- talking and feeling
def('explain', 'stand', { head: { ...FACES.talk, eye: EYE, yaw: .6 }, armN: A2([-150, -500], -150, 28, 'offer', { dir: -1, pitch: 20 }), armF: A2([172, -506], -30, 28, 'offer', { dir: 1, pitch: 20, top: 1 }) }, 'talks with open hands');
def('shrug', 'explain', { head: { ...FACES.worried, eye: { ...EYE, px: .4, py: -.3 }, tilt: 8, yaw: .4 }, armN: { w: [-172, -528], lift: .07 }, armF: { w: [186, -532], lift: .07 } }, 'I do not know');
def('crossed', 'stand', { head: { ...FACES.cross, eye: { ...EYE, top: -.35, tilt: -.3, px: .5 }, yaw: .7, pitch: -.1 }, armN: A1(['chest', 24, 44], -10, 196, 'drape', { dir: 1, l1: .95, l2: .95 }), armF: A1(['chest', 6, 30], 172, 196, 'soft', { dir: -1, l1: .95, l2: .95, top: 1 }) }, 'arms crossed');
def('bellylaugh', 'stand', { neck: [-22, -636], bend: -8, head: { ...FACES.joy, eye: { ...EYE, shut: 2 }, pitch: -.35, tilt: -8, yaw: .5 }, armN: A1(['belly', -14, 6], 12, 200, 'drape', { dir: 1, l2: .92 }), armF: A1(['belly', 40, -20], 172, 200, 'drape', { dir: -1, l2: .92, top: 1 }) }, 'holds the belly and laughs');
def('heart', 'stand', { head: { ...FACES.love, eye: { ...EYE, shut: 1 }, yaw: .5 }, armN: A1(['chest', -2, 26], -22, 200, 'drape', { dir: 1, l2: .95 }) }, 'hand on the heart');
def('clasp', 'stand', { head: { ...FACES.shy, eye: { ...EYE, px: -.35, py: .55, top: -.55 }, yaw: .5 }, armN: A1(['waist', -34, 34], 48, 190, 'loose', { dir: 1 }), armF: A1(['waist', 62, 14], 150, 206, 'over', { dir: -1, top: 1 }) }, 'hands held together in front, shy');
def('weep', 'stand', { neck: [12, -634], head: { ...FACES.cry, eye: { ...EYE, shut: 1 }, yaw: .4, pitch: .4 }, armN: A1(['eyeN', -26, 66], -62, 196, 'fist', { dir: -1, l1: .92, l2: .86 }), armF: A1(['eyeF', 28, 66], -118, 196, 'fist', { dir: 1, l1: .92, l2: .86, top: 1 }) }, 'rubs the eyes and cries');
def('fists', 'stand', { neck: [10, -636], head: { ...FACES.angry, eye: { ...EYE, top: -.45, tilt: -.45, size: .85 }, pitch: .15, yaw: .65 }, armN: { w: [-140, -446], hand: H.fist, roll: 100, turn: 6, lift: .05 }, armF: { w: [152, -448], hand: H.fist, roll: 80, turn: -6, lift: .05 } }, 'fists down, angry');
def('scold', 'hips', { head: { ...FACES.cross, eye: { ...EYE, top: -.3, tilt: -.3, px: .5 }, yaw: .65, pitch: .1 }, armF: { on: undefined, ...A2([168, -588], -76, 24, 'point', { dir: 1, l1: 1, l2: 1, top: 1 }) } }, 'one hand on the hip, a raised finger');
def('whisper', 'stand', { neck: [26, -634], head: { mouth: 'talk', yaw: .75, tilt: 8, eye: { px: .6, top: -.6 }, brow: { up: .6 } }, armF: A1(['mouth', 76, 66], -98, 150, 'palm', { dir: 1, l1: .95, l2: .9, top: 1 }) }, 'whispers behind a hand');
def('call', 'stand', { neck: [16, -640], head: { mouth: 'laugh', yaw: .7, tilt: -4, pitch: -.2, eye: { px: .6 }, brow: { up: .8 } }, armN: A1(['mouth', -76, 84], -72, 176, 'palm', { dir: 1, l1: .95 }), armF: A1(['mouth', 78, 66], -100, 150, 'palm', { dir: 1, l1: .95, l2: .9, top: 1 }) }, 'calls out through the hands');
def('listen', 'stand', { neck: [16, -636], head: { yaw: .35, tilt: 10, mouth: 'flat', eye: { px: .7 }, brow: { up: .8 } }, armN: A1(['earN', -30, 48], -66, 190, 'palm', { dir: -1, l1: .95, l2: .9 }) }, 'a hand behind the ear');
def('lookfar', 'stand', { neck: [14, -640], head: { yaw: .75, mouth: 'flat', eye: { px: .7, top: -.6 }, brow: { up: .3 } }, armF: A1(['eyeF', 72, -52], -174, 200, 'palm', { dir: 1, top: 1 }) }, 'shades the eyes and looks far');
// ---- giving, taking, showing
def('offer', 'stand', { neck: [12, -638], head: { yaw: .7, eye: { px: .5, py: .2 } }, armF: A2([208, -500], -8, 312, 'offer', { dir: 1, top: 1 }) }, 'holds out an open palm');
def('giveboth', 'offer', { armN: A2([128, -474], -4, 312, 'offer', { dir: 1 }), armF: { w: [206, -494] } }, 'gives with both hands');
def('holdup', 'stand', { neck: [-2, -642], head: { ...FACES.happy, eye: { ...EYE, px: .5, py: -.6 }, yaw: .6, pitch: -.3 }, armF: A2([150, -752], -78, 20, 'hold', { dir: 1, top: 1 }) }, 'holds something up');
def('tada', 'stand', { neck: [-4, -642], head: { ...FACES.laugh, eye: { ...EYE, bot: .55, smile: .5 }, yaw: .4 }, armN: A2([-222, -556], -158, 10, 'open', { dir: -1 }), armF: A2([232, -560], -22, 10, 'open', { dir: 1, top: 1 }) }, 'arms wide open');
def('bless', 'stand', { head: { yaw: .4, mouth: 'smile', eye: { top: -.75 } }, armF: A2([152, -578], -86, 2, 'palm', { dir: 1, top: 1 }) }, 'raised open palm, a blessing');
def('eat', 'stand', { head: { yaw: .6, mouth: 'smile', eye: { shut: 1 } }, armF: A1(['mouth', 58, 78], -134, 200, 'chin', { dir: 1, l1: .92, l2: .84, top: 1 }) }, 'puts something in the mouth');
def('carry', 'stand', { neck: [-8, -640], head: { yaw: .55 }, fl: { on: 1, lap: 0, kind: 'pot', x: 26, y: -478, a: 0 }, armN: { gw: 1, gu: -94, gv: -4, aw: 1, abs: 66, roll: 200, hand: H.drape, dir: 1, l2: .95 }, armF: { gw: 1, gu: 98, gv: -4, aw: 1, abs: 114, roll: 200, hand: H.drape, dir: -1, top: 1, l2: .95 } }, 'carries a pot in both arms');
// ---- big moves
def('sneak', 'stand', { pleat: 0, hip: [-14, -352], neck: [40, -604], bend: -10, tailBack: 1, sash: -30, head: { ...FACES.sly, eye: { ...EYE, top: -.35, px: .6 }, yaw: .7, tilt: -4 }, armN: A2([62, -540], 48, 210, 'relax', { dir: 1, l2: .95 }), armF: A2([170, -552], 48, 210, 'relax', { dir: 1, l2: .95, top: 1 }), legN: { a: [-70, -84], foot: { dir: 1, w: 1, rot: 26 } }, legF: { a: [50, -72], foot: { rot: 0 } } }, 'tiptoes');
def('reachup', 'stand', { pleat: 0, hip: [2, -390], neck: [20, -660], head: { yaw: .55, pitch: -.45, tilt: -6, mouth: 'o', eye: { px: .4, py: -.8 }, brow: { up: .9 } }, armN: A2([-46, -858], -84, 176, 'open', { dir: -1 }), armF: A2([180, -846], -80, 176, 'open', { dir: 1, top: 1 }), legN: { a: [-44, -94], foot: { dir: 1, w: 1, rot: 32 } }, legF: { a: [40, -98], foot: { rot: 32 } } }, 'stretches up on the toes');
def('cheer', 'stand', { hip: [0, -378], neck: [0, -646], head: { ...FACES.joy, eye: { ...EYE, shut: 2 }, yaw: .4, pitch: -.3 }, armN: A2([-146, -752], -108, 170, 'fist', { dir: -1 }), armF: A2([156, -756], -72, 170, 'fist', { dir: 1, top: 1 }) }, 'both fists up');
def('jump', 'cheer', { pleat: 0, tailBack: 1, sash: 40, hip: [0, -470], neck: [4, -738], armN: { w: [-150, -850], hand: H.open, roll: 8 }, armF: { w: [160, -852], hand: H.open, roll: 8 }, legN: { k: [-24, -330], a: [-84, -210], foot: { dir: 1, w: 1, rot: 48 } }, legF: { k: [86, -352], a: [40, -224], foot: { rot: 30 } } }, 'in the air');
def('tribhanga', 'playflute', { pleat: 0, hip: [-22, -372], neck: [18, -636], bend: 8, legN: { a: [72, -78], foot: { dir: 1, w: .9, rot: 52 } }, legF: { a: [14, -68], foot: { rot: 0 } }, nearLegCross: 1 }, 'plays with one foot crossed over');
def('dance', 'stand', { pleat: 0, hip: [-10, -374], neck: [-22, -638], bend: -8, tailBack: 1, sash: 34, head: { ...FACES.laugh, eye: { ...EYE, bot: .55, smile: .5 }, yaw: .5, tilt: 7 }, armN: A2([-120, -770], -62, 172, 'soft', { dir: -1 }), armF: A2([232, -570], -40, 20, 'open', { dir: 1, top: 1 }), legN: { a: [-30, -66], foot: { dir: -1, w: .62, rot: 0 } }, legF: { k: [104, -262], a: [92, -140], foot: { rot: 24 } } }, 'one arm up, one foot off the ground');
def('bow', 'namaste', { pleat: 0, tailBack: 1, neck: [92, -606], hip: [-24, -374], bend: -12, head: { tilt: 20, pitch: .6, yaw: .7 }, armN: { on: ['chest', 34, 76] }, armF: { on: ['chest', 72, 76] } }, 'bows with folded hands');
// ---- low poses
def('squat', 'stand', { pleat: 0, tailBack: 1, sash: -50, hip: [-52, -150], neck: [8, -396], bend: 14, head: { yaw: .7, pitch: .3, tilt: 6, eye: { px: .4, py: .4 } }, armN: A1(['onkneeN', -8, 6], 52, 210, 'drape', { dir: 1, l2: .95 }), armF: A1(['onkneeF', 20, 6], 52, 210, 'drape', { dir: 1, l2: .95, top: 1 }), legN: { k: [66, -190], a: [-2, -64], cov: .3, sit: 1, foot: { dir: 1, w: 1, rot: 0 } }, legF: { k: [112, -186], a: [48, -68], cov: .3, sit: 1, foot: { rot: 0 } } }, 'squats down');
def('stroke', 'kneel', { head: { ...FACES.love, eye: { ...EYE, shut: 1 }, yaw: .68, pitch: .4, tilt: 9 }, armF: { w: [150, -236], roll: 200, hand: H.drape, aw: 1, abs: 14, l2: 1 } }, 'kneels and strokes an animal');
def('meditate', 'sit', { neck: [0, -344], head: { yaw: .15, pitch: .2, tilt: 0, mouth: 'smile', eye: { shut: 1 } }, armN: { on: ['onkneeN', 24, -20], hand: H.soft, roll: 330, abs: 152, dir: 1 }, armF: { on: ['onkneeF', -24, -20], hand: H.soft, roll: 30, abs: 28, aw: 1, turn: 0, dir: -1, l2: .9 } }, 'sits still with closed eyes, palms up');
def('sittalk', 'sit', { head: { ...FACES.talk, eye: EYE, yaw: .55 }, armF: { on: undefined, ...A2([176, -244], -34, 24, 'offer', { dir: 1, l2: 1, top: 1 }) } }, 'sits and talks');
def('sitexplain', 'sit', {
  head: { yaw: .62, tilt: 2, eye: { px: .45, py: .22 }, brow: { up: .32 } },
  armN: { on: undefined, w: [113, -350], abs: -7, roll: 229, l2: 1, turn: 0,
    hand: { ...H.easy, f: [[3, 13, 8], [16, 33, 21], [28, 44, 25], [38, 57, 34]], fan: 1.15 } }
}, 'seated, making a gentle point with the near hand');
def('doze', 'sit', { neck: [-14, -330], head: { ...FACES.asleep, eye: { ...EYE, shut: 1 }, yaw: .4, pitch: .5, tilt: 14 } }, 'falls asleep sitting');
def('seat', 'stand', { pleat: 0, tailBack: 1, sash: -40, hip: [-34, -172], neck: [-30, -436], armN: A1(['onkneeN', -52, 8], 18, 212, 'drape', { dir: 1, l2: .95 }), armF: A1(['onkneeF', -20, 6], 24, 212, 'drape', { dir: -1, l2: .95, top: 1 }), legN: { k: [82, -196], a: [92, -64], cov: .3, sit: 1, foot: { dir: 1, w: 1, rot: 0 } }, legF: { k: [118, -190], a: [136, -68], cov: .3, sit: 1, foot: { rot: 0 } } }, 'sits on a stone, seat at y -100');
HELD.pot = () => { const p = blob([[-46, -74], [-78, -30], [-84, 16], [-54, 60], [0, 72], [54, 60], [84, 16], [78, -30], [46, -74]]); shape(p, '#C9703F'); inside(p, null, () => { line(curve([[-90, -22], [0, -8], [90, -22]]), 15, '#F3E3C3'); fill(blob([[40, -60], [90, -20], [90, 50], [30, 74], [62, 20]]), '#A85830'); }); shape(tube([[-46, -76, 13], [0, -72, 14], [46, -76, 13]]), '#D98351', 4.6); };
HELD.butter = () => shape(blob([[-30, 8], [-26, -20], [-6, -34], [20, -26], [33, 0], [20, 20], [-12, 23]]), '#FFEFB5', 4.4);
HELD.flower = () => { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; shape(ell(Math.cos(a) * 16, Math.sin(a) * 16, 12, 10, a), '#FFFFFF', 3.4); } fill(ell(0, 0, 11), '#F7BE2C'); };
// sneaking: careful steps, soft knees, elbows bent, wrists straight, loosely curled hands that swing against the legs
CYCLES.sneak = { stride: 290, make(ph, o = {}) { const p = CYCLES.walk.make(ph, { step: 290 / 330, arms: 0 }), sw = Math.cos(ph * 6.283), dip = 9 * Math.cos(ph * 12.566), y = p.hip[1] + 16 + dip, lift = l => ({ ...l, a: [l.a[0], -76 + (l.a[1] + 76) * 1.5] });
    return V(p, { hip: [-10, y], neck: [36, y - 256], bend: -8, head: { ...FACES.sly, eye: { ...EYE, top: -.35, px: .6 }, yaw: .7, tilt: -3 + 1.5 * sw }, legN: lift(p.legN), legF: lift(p.legF),
      armN: { w: [-8 - 56 * sw, y - 62 - 16 * sw * sw + 14 * sw], dir: 1, turn: -8 + 5 * sw, aw: 0, roll: 156, hand: H.easy }, armF: { w: [174 + 28 * sw, y - 146 - 26 * sw], dir: 1, turn: -10 - 5 * sw, aw: 0, roll: 46, hand: H.loose } }); } };
def('giggle', 'stand', { neck: [10, -630], head: { ...FACES.happy, yaw: .3, tilt: 9, pitch: .1, mouth: 'grin', eye: { ...EYE, shut: 1, smile: .6 }, brow: { up: .5, ang: 0 } }, armN: { w: [-92, -404], roll: 100, hand: H.easy }, armF: A1(['mouth', 62, 66], -136, 206, 'easy', { dir: 1, l1: .94, l2: .88, top: 1 }) }, 'giggles behind a hand');
{ const p = CYCLES.sneak.make(.5); POSES.sneak = V(POSES.sneak, { armN: { ...p.armN }, armF: { ...p.armF, top: 0 } }); }

// ---- src-cartoon/07-act.js ----
// Acting: keys on a time line, drawn on twos, with anticipation, overshoot, late hair and cloth, breathing and blinking.
const E = { io: x => x * x * (3 - 2 * x), out: x => 1 - (1 - x) ** 3, in: x => x * x * x, lin: x => x, snap: x => x < .22 ? -.09 * Math.sin(x / .22 * Math.PI / 2) : x > .72 ? 1 + .07 * Math.sin((1 - x) / .28 * Math.PI) : lerp(-.09, 1, E.io((x - .22) / .5)) };
function mixP(a, b, t) { if (typeof b === 'number' && typeof a === 'number') return lerp(a, b, t); if (Array.isArray(b) && Array.isArray(a)) return b.map((v, i) => mixP(a[i], v, t)); if (b && typeof b === 'object' && a && typeof a === 'object') { const o = { ...a }; for (const k in b) o[k] = k in a ? mixP(a[k], b[k], t) : b[k]; for (const k in a) if (!(k in b) && t > .4 && k !== 'fitted') delete o[k]; return o; } return t > .4 ? b : a; }
const osc = (t, f, a = 1, ph = 0) => a * Math.sin(t * f * 6.283 + ph), tw = t => Math.floor(t * 12 + 1e-6) / 12;
// a pose: 'wave' | ['wave', 'laugh'] | ['wave', 'laugh', { changes }] | a pose object
const pose = q => { const l = Array.isArray(q) ? q : [q]; let p = typeof l[0] === 'string' ? POSES[l[0]] : l[0]; if (!p) throw new Error('no pose called ' + l[0]); for (const x of l.slice(1)) if (x) p = V(p, typeof x === 'string' ? face(x) : x); return p; };
const alive = (a, b, t, ph) => { const v = sub(a.w, b.w), d = sub(a.w, a.s || [0, -300]), l = len(d) || 1, side = (v[0] * -d[1] + v[1] * d[0]) / l, k = clamp(a.tap || 0), f = a.hand.f.map((j, i) => { const up = k * [13, 0, 12, 14][i] * E.io(clamp((Math.sin(t * 6.283 * 1.35 + (i > 1 ? 2.6 : 0) + ph * 1.7) - .1) / .6)), br = (1 - k) * 3 * osc(t, .4, 1, ph - i * .5); return [j[0] - up + br, j[1] - up * .8 + br, j[2]]; }), wob = osc(t, .38, 1.6, ph) - clamp(side * .22, -20, 20) * (1 - (a.aw || 0)); return { ...a, hand: { ...a.hand, f }, turn: a.turn + wob, abs: a.abs + wob * .6 }; };
// Work between fitted wrists so the gesture starts and ends on this person's knee.
// The wrist sweeps forward before rising. Fingers trail the lift and the hand settles
// just below its high point. The return takes the same arc without a second accent.
function seatedGesture(p, rest, raised, phase, lifting) {
  const a = rest.armN, b = raised.armN;
  const t = lifting ? phase : 1 - phase;
  const reach = E.io(clamp(t / (lifting ? .56 : 1)));
  const height = lifting
    ? (t < .52 ? 1.10 * E.io(t / .52) : 1 + .10 * E.io((1 - t) / .48))
    : E.io(t);
  const sweep = reach + .12 * Math.sin(Math.PI * reach);
  const arm = mixP(a, b, reach);
  arm.w = [lerp(a.w[0], b.w[0], sweep), lerp(a.w[1], b.w[1], height)];
  const follow = E.io(clamp((t - .13) / (lifting ? .49 : .87)));
  arm.abs = lerp(a.abs, b.abs, follow);
  arm.roll = lerp(a.roll, b.roll, follow);
  arm.hand = mixP(a.hand, b.hand, follow);
  p.armN = arm;
}
// keys: [[time, pose, length of the move, 'snap' | 'io' | 'out']]. o: x, y, flip, add(pose, t) before fitting, shadow
function act(C, keys, t, o = {}) {
  t = o.ones ? t : tw(t);
  const fitted = keys.map(k => fit(C, pose(k[1]))), at = u => {
    let p = fitted[0];
    for (let i = 1; i < keys.length; i++) {
      const [s, , d = .35, e = 'snap'] = keys[i];
      if (u < s) continue;
      const from = p, to = fitted[i], phase = u >= s + d ? 1 : (u - s) / d;
      p = mixP(from, to, phase === 1 ? 1 : E[e](phase));
      if (phase < 1 && from.name === 'sit' && to.name === 'sitexplain') {
        seatedGesture(p, from, to, phase, true);
        const sincePeak = (phase - .57) * d;
        if (o.blink !== 0 && sincePeak >= 0 && sincePeak < Math.min(.15, .34 * d)) p.head.eye.shut = 1;
      }
      if (phase < 1 && from.name === 'sitexplain' && to.name === 'sit')
        seatedGesture(p, to, from, phase, false);
    }
    p = V(p, {});
    return o.add ? o.add(p, u) : p;
  };
  const p = at(t), q = at(Math.max(0, t - .125)), hx = z => z.neck[0] + Math.sin((z.head.tilt || 0) * RAD) * 200, lag = clamp((hx(q) - hx(p)) * .55, -34, 34) + (o.lag || 0), ph = o.ph || 0;
  p.neck = [p.neck[0], p.neck[1] + osc(t, .38, 2.2, ph)]; p.wind = (p.wind || 0) + lag + osc(t, .45, 5, ph) + osc(t, .77, 3, 1 + ph); p.sash = (p.sash || 0) + lag * 1.1 + osc(t, .5, 7, ph);
  if (o.blink !== 0 && p.head.eye.shut < .5 && (t + .2 + ph + 290) % 2.9 < .11) p.head = V(p.head, { eye: { shut: 1 } });
  p.armN = alive(p.armN, q.armN, t, ph); p.armF = alive(p.armF, q.armF, t, 2.1 + ph); p.head = V({ ring: 0, fea: 0, ...p.head }, { ring: -lag * .3 + osc(t, .5, 2, ph), fea: .28 + lag * .006 + osc(t, .6, .03) });
  return show(C, p, o); }
// walk or run: d = distance covered in world px
function go(C, kind, d, t, o = {}) { const c = CYCLES[kind], B = props(C), S = c.stride * B.leg * B.scale * (o.step || 1), p0 = c.make(((d / S) % 1 + 1) % 1, o); let p = fit(C, o.with ? V(p0, typeof o.with === 'string' ? face(o.with) : o.with) : p0); if (o.add) p = o.add(p, t); p.wind = (p.wind || 0) - (kind === 'walk' ? 10 : 0) + osc(t, 1.6, 6); p.sash = (p.sash || 0) + osc(t, 1.7, 9); if (o.blink !== 0 && p.head.eye.shut < .5 && (t + .2) % 2.9 < .09) p.head = V(p.head, { eye: { shut: 1 } }); return show(C, p, o); }
function show(C, p, o) { p = { ...p, x: o.x || 0, y: o.y || 0, flip: o.flip, size: o.size || 1 }; if (p.dock) MotionCup.paint(p,props(C)); if (o.shadow !== 0) { const B = props(C), s = B.scale * p.size, r = 165 * B.wide * s; fill(ell(p.x + p.hip[0] * .5 * s * (o.flip ? -1 : 1), p.y + 2, r, r * .13), 'rgba(48,74,36,.38)'); } return person(C, p); }

// ---- src-cartoon/08-walk.js ----
// How people walk. Every step is planned before it is taken: a first step, a rhythm, a last step that brings the feet together.
// A planted foot never moves. The body travels over it like a pendulum, each arm follows the opposite leg, the head stays calm.
//   live(C, 0, [['go', 900, 'happy'], ['do', 'wave', 1.4], ['go', 0, 'sad']], t)     walks, acts, turns round by itself
//   liveTime(C, 0, list)                                                              how long that takes, in seconds
// step: step length in leg lengths | tau: seconds a step | amp: arm swing in degrees | flex, flexF: elbow bend at rest and when the arm is in front
// lean: neck in front of the hips | dip: how far the weight sinks at each landing | lift: foot height | roll: push-off | sway: side to side | crouch
const GAIT = {
  calm:  { step: .60, tau: 0.60, amp: 21, flex: 12, flexF: 9, lean: 8, dip: 6, lift: 26, roll: 36, strike: 15, sway: 3, crouch: 0, pitch: 0, hand: 'easy' },
  happy: { step: .66, tau: 0.52, amp: 30, flex: 24, flexF: 20, lean: 4, dip: 15, lift: 46, roll: 48, strike: 18, sway: 7, crouch: 0, pitch: -.12, hand: 'easy', face: 'happy' },
  proud: { step: .68, tau: 0.68, amp: 27, flex: 12, flexF: 16, lean: -9, dip: 7, lift: 36, roll: 40, strike: 20, sway: 5, crouch: 0, pitch: -.3, hand: 'easy' },
  sad:   { step: .40, tau: 0.82, amp: 7, flex: 7, flexF: 5, lean: 15, dip: 5, lift: 11, roll: 20, strike: 5, sway: 4, crouch: 0, pitch: .4, hand: 'relax', face: 'sad' },
  tired: { step: .38, tau: 0.90, amp: 9, flex: 6, flexF: 6, lean: 17, dip: 9, lift: 9, roll: 20, strike: 3, sway: 11, crouch: 1.5, pitch: .3, hand: 'relax', face: 'sleepy' },
  angry: { step: .68, tau: 0.48, amp: 27, flex: 34, flexF: 8, lean: 15, dip: 12, lift: 42, roll: 40, strike: 22, sway: 4, crouch: 1, pitch: .1, hand: 'fist', face: 'angry' },
  hurry: { step: .84, tau: 0.41, amp: 34, flex: 62, flexF: 8, lean: 22, dip: 8, lift: 40, roll: 50, strike: 18, sway: 2, crouch: 2, pitch: 0, hand: 'loose', face: 'worried' },
  shy:   { step: .34, tau: 0.54, amp: 5, flex: 20, flexF: 6, lean: 5, dip: 4, lift: 14, roll: 22, strike: 6, sway: 4, crouch: 0, pitch: .3, hand: 'relax', face: 'shy', hold: 'clasp' },
  old:   { step: .36, tau: 0.74, amp: 12, flex: 26, flexF: 8, lean: 13, dip: 6, lift: 13, roll: 20, strike: 6, sway: 7, crouch: 1, pitch: .05, hand: 'easy' },
  sneak: { step: .50, tau: 0.62, amp: 19, flex: 60, flexF: 8, lean: 24, dip: 8, lift: 58, roll: 46, strike: 0, sway: 3, crouch: 24, pitch: 0, hand: 'loose', face: 'sly' } };
// a person's own way of walking (C.gait = { step, tau, ... }) keeps its character in every mood
function gaitOf(C, mood) { const m = typeof mood === 'object' ? { ...GAIT.calm, ...mood } : GAIT[mood || 'calm'], c = GAIT.calm, own = { ...c, ...(C.gait || {}) }, r = { ...m }; if (!GAIT[mood || 'calm'] && typeof mood !== 'object') throw new Error('no walk called ' + mood);
  for (const k of ['step', 'tau', 'amp']) r[k] = m[k] * own[k] / c[k]; for (const k of ['lean', 'dip', 'lift', 'sway', 'flex', 'roll']) r[k] = m[k] + (own[k] - c[k]) * .7; r.tau *= Math.sqrt(props(C).leg); return r; }
const WPLANS = new Map(), herm = (a, b, va, vb, T, u) => { const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * T * va + (-2 * u3 + 3 * u2) * b + (u3 - u2) * T * vb; };
// all in this body's own pixels, walking to +x from 0 to D
function planWalk(C, dist, mood) { const key = C.title + dist.toFixed(1) + JSON.stringify(mood || ''); if (WPLANS.has(key)) return WPLANS.get(key);
  const B = props(C), W = gaitOf(C, mood), D = Math.max(1, dist / B.scale), leg = 290 * B.leg, n = Math.max(2, 2 * Math.round(D / (W.step * leg) / 2)), L = D / n, st = fit(C, POSES.stand), so = [st.legN.a[0], st.legF.a[0]], wo = [-15 * B.leg, 15 * B.leg], tau = W.tau * clamp(Math.sqrt(L / (W.step * leg)), .7, 1.15), pre = .16, land = [];
  let t = pre + tau * 1.12; for (let k = 1; k <= n + 1; k++) { land.push(t); t += k === n ? tau * 1.1 : tau; } const T = land[n] + .22, ds = .2;
  const ks = [[0, 0, 0], [pre * .6, 0, 0]]; for (let k = 1; k <= n; k++) ks.push([land[k - 1], (k - .5) * L, L / tau]); ks.push([land[n], D - .02 * L, .1 * L / tau], [T, D, 0]);
  const feet = [[{ x: so[0], t0: -1, w: -.62 }], [{ x: so[1], t0: -1, w: 1 }]];                                             // landings of the near and the far foot
  for (let k = 1; k <= n + 1; k++) { const f = (k - 1) % 2, last = k >= n; feet[f].push({ x: Math.min(k, n) * L + (last ? so : wo)[f], t0: land[k - 1], off: k === 1 ? pre * .7 : land[k - 2] + ds * tau, w: f === 0 && k === n + 1 ? -.62 : 1, last }); }
  const s = q => { q = clamp(q, 0, T); let i = 0; while (i < ks.length - 2 && q > ks[i + 1][0]) i++; const [a, b] = [ks[i], ks[i + 1]], h = b[0] - a[0]; return herm(a[1], b[1], a[2], b[2], h, (q - a[0]) / h); };
  const P = { C, B, W, D, L, n, T, tau, land, feet, s, st, so, wo }; if (WPLANS.size > 200) WPLANS.clear(); WPLANS.set(key, P); return P; }
const HEEL = -26, BALL = 60;
// where one foot is at time t: ankle in world x, y, its turn and its direction
function footAt(P, f, t) { const { B, W, L, tau, s } = P, l = P.feet[f]; let i = l.length - 1; while (i > 0 && t < l[i].off) i--; const a = l[i], up = f ? -4 * B.foot : 0;
  const ankle = (x, r, w) => { const sg = w < 0 ? -1 : 1, aw = Math.max(.55, Math.abs(w)), c = Math.cos(r * RAD), z = Math.sin(r * RAD), px = r > 0 ? BALL * aw : HEEL * aw; return [x + sg * B.foot * (px - (px * c - GROUND * z)), up - B.foot * (px * z + GROUND * c), sg]; };
  const roll = (q, u, foot) => { const adv = (s(u) - (q.x - (foot ? P.wo[1] : P.wo[0]))) / L, st = q.t0 < 0 || q.last ? 0 : -W.strike * clamp(1 - (u - q.t0) / (.3 * tau)), rise = q.last && i === l.length - 1 ? 0 : W.roll * clamp((adv - .16) / .52) ** 1.5; return st + rise; };
  if (i > 0 && t < a.t0) { const b = l[i - 1], u = clamp((t - a.off) / (a.t0 - a.off)), e = u - Math.sin(u * 6.283) / 6.283 * .6, r0 = roll(b, a.off, f), r1 = a.last ? 0 : -W.strike, r = lerp(r0, r1, E.io(clamp(u * 1.2))), w = lerp(b.w, a.w, E.io(u)), k = clamp((a.x - b.x) / (1.5 * L), .4, 1), p = ankle(lerp(b.x, a.x, e), r, w); return { x: p[0], y: p[1] - W.lift * k * B.leg * Math.sin(Math.PI * u ** .85), r: r * p[2], w, down: 0, flat: lerp(b.x, a.x, e) }; }
  const r = roll(a, t, f), p = ankle(a.x, r, a.w); return { x: p[0], y: p[1], r: r * p[2], w: a.w, down: 1, flat: a.x }; }
const smax = (a, b, k = 7) => { const m = Math.max(a, b); return m + k * Math.log(Math.exp((a - m) / k) + Math.exp((b - m) / k)) - k * .69; };
// the whole body at time t of a walk
function walkPose(C, P, t, o = {}) { const { B, W, L, tau, st, land } = P, x = P.s(t), N = footAt(P, 0, t), F = footAt(P, 1, t), vel = clamp((P.s(t + .04) - P.s(t - .04)) / .08 / (L / tau), 0, 1.3), on = E.io(clamp(t / .3)) * E.io(clamp((P.T - t) / .34));
  const spread = q => clamp((footAt(P, 0, q).flat - footAt(P, 1, q).flat - (P.so[0] - P.so[1])) / L, -1.15, 1.15), u = spread(t - .045) * on, ud = spread(t - .1) * on;
  let k = 0; while (k < land.length && t >= land[k]) k++; const q0 = k ? land[k - 1] : 0, ph = k ? clamp((t - q0) / tau) : 0, sink = k && k <= P.n ? Math.sin(Math.PI * clamp(ph / .55)) ** 2 * clamp((.55 - ph) * 99) : 0, side = Math.sin((k + clamp(ph)) * Math.PI - .5) * on;
  const R = 287 * B.leg, hipH = .06 * 266 * B.torso, wide = 34 * B.wide, tops = [[N, -1], [F, 1]].map(([q, sd]) => q.y - Math.sqrt(Math.max(1, R * R - (q.x - x + W.lean * .25 * on + W.sway * .5 * side * on - sd * wide) ** 2)) - hipH), y0 = smax(tops[0], tops[1]) + 3.5 * B.leg, y = lerp(st.hip[1], Math.max(st.hip[1], y0) + (W.dip * .55 * sink + W.crouch) * B.leg, E.io(clamp(t / .22)) * E.io(clamp((P.T - t) / .22)));
  const lean = lerp(st.neck[0] - st.hip[0], (W.lean + 3) * B.torso, on) + W.sway * side + 2.5 * sink * on, hip = [-W.lean * .25 * on - W.sway * .5 * side, y], neck = [hip[0] + lean, y - (266 - 2.2 * sink * on) * B.torso];
  // back to the reference body so that fit() can place held hands
  const hr = [hip[0] / B.leg, -(GROUND + (-hip[1] - GROUND * B.foot) / B.leg)], nr = [hr[0] + (neck[0] - hip[0]) / B.torso, hr[1] + (neck[1] - hip[1]) / B.torso], hold = o.hold || W.hold, hp = hold && pose(hold), hd = V(POSES.stand.head, W.face ? face(W.face).head : {});
  let p = V(POSES.stand, { hip: hr, neck: nr, bend: -2.5 * ud - W.lean * .12 * on, pleat: 1 - on, tailBack: on > .5 ? 1 : 0, head: { ...hd, yaw: lerp(.6, .74, on), pitch: (hd.pitch || 0) * .5 + W.pitch * on + .05 * sink, tilt: (hd.tilt || 0) * on - W.sway * .38 * side + W.lean * .05 * on } }); if (o.with) p = V(p, typeof o.with === 'string' ? face(o.with) : o.with); if (hp) { p.armN = hp.armN; p.armF = hp.armF; }
  const z = fit(C, p); z.tw = 11 * u * -1; z.legN = { ...st.legN, a: [N.x - x, N.y], foot: { dir: 1, w: N.w, rot: N.r } }; z.legF = { ...st.legF, a: [F.x - x, F.y], foot: { dir: 1, w: F.w, rot: F.r } };
  const Q = trunk(z.hip, z.neck, z.bend, B.wide), l1 = 106 * B.arm, l2 = 104 * B.arm, arm = (n, sw) => { const near = n === 'armN', S = Q((near ? -55 : 55) + (near ? z.tw : -z.tw) * 1, .88), fw = Math.max(0, sw), th = (W.amp * (sw > 0 ? .8 : .95) * sw - W.flex * .28 + W.lean * .1) * RAD, fx = (W.flex + W.flexF * fw) * RAD, e = [S[0] + Math.sin(th) * l1, S[1] + Math.cos(th) * l1], w = [e[0] + Math.sin(th + fx) * l2, e[1] + Math.cos(th + fx) * l2], bent = clamp((W.flex + W.flexF * fw - 6) / 22), a = z[n], s0 = st[n], sS = trunk(st.hip, st.neck, 0, B.wide)(near ? -55 : 55, .88), rest = [S[0] + s0.w[0] - sS[0], S[1] + s0.w[1] - sS[1]];
    return { ...a, w: mix(rest, w, on), dir: lerp(s0.dir, 1, on), turn: lerp(s0.turn, near ? -5 + 7 * ud : -12 * Math.max(0, ud) - 3, on), aw: 0, roll: lerp(140, near ? lerp(100, 156, bent) : lerp(80, 46, bent), on), hand: mixP(H.rest, H[W.hand], on), top: 0 }; };
  if (!hp) { z.armN = arm('armN', -u); z.armF = arm('armF', u); } z.tw *= hp ? .4 : 1;
  z.wind = -10 * vel + 5 * ud * vel + 7 * sink * on; z.sash = -24 * vel + 16 * ud; z.head = V({ ring: 0, fea: 0, ...z.head }, { ring: -3 * side + 3 * sink * on, fea: .28 + .06 * sink }); return { p: z, x: x * B.scale, sink, k, N, F }; }
// ---- a little life: a list of things to do, one after the other
function liveParts(C, x0, list, o = {}) { const out = []; let x = x0, dir = o.flip ? -1 : 1, t = 0, prev = 'stand', held; for (const [what, a, b, c] of list) {
    if (what === 'go') { const d = a < x ? -1 : 1; if (d !== dir) { out.push({ what: 'turn', t, T: .62, x, dir, prev, next: b, wear: c && c.face }); t += .62; dir = d; const nf = c && c.face || gaitOf(C, b).face; prev = nf ? ['stand', { head: { ...face(nf).head, pitch: 0, tilt: 0 } }] : 'stand'; } const P = planWalk(C, Math.abs(a - x), b); out.push({ what, t, T: P.T, x, dir, P, prev, with: c && (c.with || c.face), hold: c && c.hold }); t += P.T; x = a; prev = P; held = c && c.hold; }
    else { out.push({ what: 'do', t, T: b || 1, x, dir, pose: a, move: c || .36, prev, hold: held }); t += b || 1; prev = a; } } out.end = t; out.x = x; return out; }
const liveTime = (C, x0, list, o) => liveParts(C, x0, list, o).end;
function live(C, x0, list, t, o = {}) { const parts = o.parts || liveParts(C, x0, list, o); let i = 0; while (i < parts.length - 1 && t >= parts[i + 1].t) i++; const q = parts[i], u = Math.max(0, t - q.t), B = props(C), base = { ...o, flip: q.dir < 0 };
  const was = () => q.prev.feet ? walkPose(C, q.prev, q.prev.T, q).p : fit(C, pose(q.prev));
  if (q.what === 'motion') {
    const frame = q.transfer ? (o.exchange || q.transfer.sample(u))[q.role] : MotionSequence.frame(q,u), at = q.x + q.dir * frame.x * (o.size || 1);
    const p = o.add ? o.add(frame.p, t) : frame.p;
    show(C, p, { ...base, x: at });
    return { ...frame, x: at, part: q };
  }
  if (q.what === 'go') { const w = walkPose(C, q.P, u, q); let p = w.p; if (u < .36 && !q.prev.feet) { const e = E.io(u / .36), a = was(); p = { ...mixP(a, p, e), legN: p.legN, legF: p.legF }; } if ((t + .2 + (o.ph || 0) + 290) % 2.9 < .11 && p.head.eye.shut < .5) p.head = V(p.head, { eye: { shut: 1 } }); if (o.add) p = o.add(p, t); const at = q.x + q.dir * w.x * (o.size || 1); show(C, p, { ...base, x: at }); return { ...w, x: at, part: q }; }
  if (q.what === 'turn') { const a = was(), mood = h => ({ eye: { ...EYE, ...h.eye, px: 0, py: 0 }, brow: h.brow, mouth: h.mouth, tears: h.tears || 0 }), had = mood(a.head), nf = q.wear || (gaitOf(C, q.next).face), gets = nf ? mood(face(nf).head) : mood(POSES.stand.head), half = u < .32, half0 = d => V(POSES.stand, { hip: [0, -372], neck: [2 * d, -636], head: { yaw: -.6 * d }, legN: { a: [-48, -65], foot: { w: d > 0 ? .92 : .8 } }, legF: { a: [48, -65], foot: { w: d > 0 ? .8 : .92 } } }), look = V(half0(1), { head: had }), mir = V(half0(-1), { head: had }), step = (p, v) => { const k = Math.sin(Math.PI * clamp(v / .28)), n = half ? 'legN' : 'legF'; p[n] = { ...p[n], a: [p[n].a[0], p[n].a[1] - 20 * k], k: undefined }; const m = half ? 'legF' : 'legN'; p[m] = { ...p[m], k: undefined }; p.hip = [p.hip[0] + (half ? 5 : -5) * k, p.hip[1]]; p.neck = [p.neck[0] + (half ? 7 : -7) * k, p.neck[1]]; return p; }; act(C, half ? [[0, a], [0, look, .3, 'io']] : [[0, mir], [0, V(POSES.stand, { head: gets }), .3, 'io']], half ? u : u - .32, { ...base, add: step, ones: 1, x: q.x, flip: half ? q.dir < 0 : q.dir > 0 }); return { x: q.x, part: q }; }
  const nm = Array.isArray(q.pose) ? q.pose[0] : q.pose, add = nm === 'wave' ? (p, v) => { const k = E.io(clamp((v - .3) / .2)) * osc(v - .3, 2.1, 1), a = p.armF.w[1] < p.armN.w[1] ? 'armF' : 'armN'; p[a] = { ...p[a], w: [p[a].w[0] + 15 * k, p[a].w[1]], turn: p[a].turn + 9 * k, abs: p[a].abs + 9 * k }; return o.add ? o.add(p, v) : p; } : o.add;
  act(C, [[0, was()], [0, q.pose, q.move, 'io']], u, { ...base, add, ones: 1, x: q.x }); return { x: q.x, part: q }; }

// ---- src-cartoon/09-places.js ----
// Scenery library. Needs ink.js. Static art is painted once per place into offscreen tiles; each frame only copies them.
//   scenery(name, cam, t, { world, light })   cam {x, y, z}: world point at the middle of 1920x1080; ground y = 0.
//   names: grove, river, courtyard, kailash.   light: 0 day, 1 golden evening, 2 night.
//   PLACES[name].build() paints a place ahead of time; PLACES[name].free() releases its canvases.
const PLACES = {};
let scenery, addPlace, PKIT;
(() => {
  const W = 1920, H = 1080, T = 1024, PAD = 2;
  const rnd = s => { let a = s * 7919 + 13; return () => (a = (a * 16807 + 11) % 2147483647) / 2147483647; };
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const paint = (c, f) => { const keep = g, k = L; g = c.getContext('2d'); L = 5.5; try { f(); } finally { g = keep; L = k; } return c; };
  const rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const grad = (x0, y0, x1, y1, stops) => { const s = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => s.addColorStop(i / (stops.length - 1), c)); return s; };
  const round = (x, y, w, h, r, c) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); fill(p, c); return p; };
  const P = (c, ...pts) => fill(poly(pts), c);

  // ---------- shared painted shapes ----------
  const cloud = (x, y, w, h, s, n = 9) => { const r = rnd(s), p = new Path2D(); p.addPath(ell(x, y, w * .5, h * .48)); for (let i = 0; i < n; i++) { const a = Math.PI * (1 + i / (n - 1)); p.addPath(ell(x + Math.cos(a) * w * .40, y + Math.sin(a) * h * .30 + h * .06, w * (.15 + .05 * r()), h * (.24 + .07 * r()))); } return p; };
  const leaf = (x, y, a, l, c, rib) => place(x, y, a, 1, 1, () => { fill(blob([[0, 0], [l * .32, -l * .24], [l * .72, -l * .2], [l, 0], [l * .72, l * .2], [l * .32, l * .24]]), c); if (rib) ink([[4, 0], [l * .5, 0], [l * .92, 0]], 2.6, rib, .5, .1); });
  const tuft = (x, y, s, c, w = 0) => place(x, y, 0, s, s, () => { for (const [a, h] of [[-26, 34], [-12, 56], [2, 68], [15, 52], [28, 32]]) fill(tube([[a * .35, 0, 7], [a * .7 + w * .4, -h * .55, 5], [a * 1.5 + w, -h, 1]]), c); });
  const flower = (x, y, s, c = '#FFFDF6') => place(x, y, 0, s, s, () => { for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 - 1.57; fill(ell(Math.cos(a) * 12, Math.sin(a) * 11, 8.5), c); } fill(ell(0, 0, 6), '#F5C23C'); });
  const smallTree = (x, y, s, seed, a = '#6E9C6B', b = '#80AC78', tr = '#7F6A4E') => place(x, y, 0, s, s, () => { fill(tube([[-34, 12, 4], [-12, -8, 18], [6, -60, 24], [8, -150, 21], [-6, -300, 16]]), tr); fill(tube([[38, 12, 4], [14, -10, 16], [6, -60, 20]]), tr); fill(tube([[0, -120, 14], [70, -240, 10]]), tr); fill(cloud(0, -390, 430, 270, seed, 8), a); fill(cloud(-60, -420, 230, 130, seed + 1, 7), b); });
  const bush = (x, y, s, seed = 77) => place(x, y, 0, s, s, () => { fill(ell(0, 6, 350, 26), 'rgba(50,80,40,.3)'); fill(cloud(0, -120, 680, 330, 11, 9), '#3E6B3F'); const r = rnd(seed); for (let i = 0; i < 74; i++) { const u = r() * 2 - 1, v = r(), h = 285 * Math.sqrt(1 - u * u * .92); leaf(u * 310, -h * v + 14, -Math.PI / 2 + u * .8 + (r() - .5) * .9, 74 + r() * 30, v > .66 ? '#6CA353' : v > .3 ? '#548A47' : '#457640', '#3B6A3A'); } });
  const rock = (x, y, w, h, top = '#C3BFC9', side = '#938FA2') => place(x, y, 0, 1, 1, () => { const b = blob([[-w / 2, 0], [-w * .44, -h * .62], [-w * .16, -h], [w * .2, -h * .92], [w * .45, -h * .55], [w / 2, 0], [0, h * .08]]); fill(b, side); inside(b, null, () => fill(blob([[-w * .55, -h * .55], [-w * .2, -h * 1.1], [w * .25, -h * 1.02], [w * .42, -h * .6], [0, -h * .68]]), top)); });
  // wavy band of ground, from the top line down
  const band = (top, c, x0 = -3800, x1 = 3800) => { const p = []; for (let x = x0; x <= x1; x += 40) p.push([x, top(x)]); p.push([x1, 1000], [x0, 1000]); fill(poly(p), c); };
  const scatter = (seed, x0, x1, y0, y1, n, f) => { const r = rnd(seed); for (let i = 0; i < n; i++) f(x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), r(), r); };
  // meadow: ground with soft patches, grass and flowers
  const meadow = (top, o = {}) => { const c = o.col || ['#B9BE66', '#93AE52', '#86A34A'];
    band(x => top(x) - 24 - 8 * Math.sin(x / 90), c[0]); band(top, c[1]); band(x => top(x) + 260 + 40 * Math.sin(x / 260), c[2]);
    scatter(31, -3600, 3600, -120, 700, 70, (x, y, k) => fill(ell(x, y, 120 + k * 220, 14 + k * 26), 'rgba(255,240,160,.09)'));
    scatter(32, -3600, 3600, -200, 800, o.n ?? 320, (x, y, k) => { if (y > top(x) + 40) tuft(x, y, .5 + k * .7, k > .5 ? '#6E8F3E' : '#5E8240'); });
    scatter(33, -3600, 3600, -190, 700, o.f ?? 110, (x, y, k) => { if (y > top(x) + 50) flower(x, y, .5 + k * .55, k > .7 ? '#FFD3DF' : '#FFFDF6'); });
  };
  const hills = (seed, base, amp, col, trees) => { const r = rnd(seed); const top = x => base - amp * (.5 + .5 * Math.sin(x / 430 + seed)) - amp * .35 * Math.sin(x / 170 + seed * 2); if (trees) for (let x = -2900; x < 2900; x += 130 + r() * 170) fill(cloud(x, top(x) - 20, 240 + r() * 190, 150 + r() * 110, seed + (x + 3000 | 0), 8), trees[r() > .5 ? 0 : 1]); band(top, col, -3000, 3000); };
  const farHills = (base, col, trees, seed = 5, bottom = 200) => ({ p: .25, res: .8, box: [-2600, base - 430, 2600, bottom], draw: () => hills(seed, base, 90, col, trees) });
  const skyClouds = { p: .08, res: .6, box: [-1900, -1450, 1900, -850], draw: () => { for (const [x, y, w] of [[-1500, -1020, 420], [-640, -1190, 330], [180, -1300, 260], [760, -1080, 430], [1520, -1230, 350]]) { fill(cloud(x, y, w, 80, 7, 7), 'rgba(255,252,246,.7)'); fill(cloud(x + 90, y + 22, w * .7, 50, 9, 6), 'rgba(255,244,236,.6)'); } } };
  // grasses and leaves close to the lens, kept below the ground line
  const front = (cols, seed = 61) => ({ p: 1.15, res: 1, box: [-3400, 80, 3400, 900], draw: () => { const r = rnd(seed); for (let x = -3300; x < 3300; x += 330 + r() * 420) { const y = 400 + r() * 110; for (let i = 0; i < 5; i++) tuft(x + i * 55 - 110 + r() * 30, y + r() * 60, 1.5 + r() * 1.3, cols[i % 2]); if (r() > .5) flower(x + 60, y - 60, 1.5); } } });

  // ---------- live movers ----------
  const tufts = (seed, y0, y1, s, cols, n = 16) => ({ p: 1, live: (t, a, b) => scatter(seed, -2900, 2900, y0, y1, n * 3, (x, y, k) => { if (x > a - 90 && x < b + 90) tuft(x, y, s * (.8 + k * .5), cols[k > .5 ? 1 : 0], Math.sin(t * 1.6 + x / 130) * 6); }) });
  const drift = (seed, n, color, rx, ry, speed) => ({ p: 1, live: (t, a, b) => { const span = b - a + 200, r = rnd(seed); g.fillStyle = color; for (let i = 0; i < n; i++) { const x0 = r() * 6000, y0 = r() * 1700, k = .6 + r() * .8, ph = r() * 6.28; const x = a - 100 + (((x0 + t * 34 * k + Math.sin(t * .9 + ph) * 40 - a) % span) + span) % span, y = -1500 + (y0 + t * speed * k) % 1700; g.beginPath(); g.ellipse(x, y, rx * k, ry * k, ry === rx ? 0 : ph + t * 1.4 * k, 0, 7); g.fill(); } } });
  const glints = (p, y0, y1) => ({ p, live: (t, a, b) => { g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.7)'; const r = rnd(10); for (let i = 0; i < 150; i++) { const x = -2400 + r() * 4800, v = r(), y = y0 + v * (y1 - y0), ph = r() * 6.28, w = (30 + r() * 70) * (.5 + v), s = Math.sin(t * 1.3 + ph); if (x < a - 200 || x > b + 200 || s < -.3) continue; const q = Math.sin(t * .9 + ph) * 22, m = w * (.55 + .45 * s); g.lineWidth = 2 + 3.5 * v; g.beginPath(); g.moveTo(x + q - m, y); g.lineTo(x + q + m, y); g.stroke(); } } });

  // ---------- grove ----------
  const canopy = []; { const r = rnd(21); for (let i = 0; i < 150; i++) { const u = r(), x = -1450 + u * 2900, e = 1 - Math.pow(Math.abs(u * 2 - 1), 2.4); canopy.push([x, -1010 - 150 * (1 - e) - r() * 620 * e + 70 * Math.sin(x / 170), Math.PI / 2 + (r() - .5) * 1.7, 100 + r() * 70, r()]); } canopy.sort((a, b) => a[1] - b[1]); }
  const kBall = (x, y, r) => { const p = new Path2D(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; p.addPath(ell(x + Math.cos(a) * r * .86, y + Math.sin(a) * r * .86, r * .19)); } p.addPath(ell(x, y, r * .9)); fill(p, '#F6DF7C'); fill(ell(x + 3, y + 3, r * .78), '#EFCB55'); for (let i = 0; i < 18; i++) { const a = i * 2.4, q = Math.sqrt(i / 18) * r * .8; fill(ell(x + Math.cos(a) * q, y + Math.sin(a) * q, r * .1), '#FFF3BE'); } };
  function kadamba(dx) { place(dx, 0, 0, 1, 1, () => {
    fill(ell(-420, 30, 420, 40), 'rgba(50,80,40,.3)');
    const trunk = tube([[-452, 34, 168], [-425, -110, 112], [-350, -380, 88], [-215, -680, 80], [30, -920, 66], [380, -1120, 34]], { flat0: 1 }), b1 = tube([[-250, -620, 62], [-400, -880, 50], [-620, -1100, 30]]), roots = [tube([[-520, -30, 60], [-620, 34, 26], [-690, 48, 6]]), tube([[-380, -20, 60], [-270, 40, 26], [-200, 52, 6]])];
    shape([trunk, b1, ...roots], '#8B5739', 4.5); inside(trunk, null, () => { fill(tube([[-540, 40, 50], [-510, -110, 40], [-425, -380, 30], [-285, -680, 26], [-20, -930, 20]]), '#74452C'); for (const [o, s] of [[-20, 0], [34, .3], [66, .1]]) ink([[-440 + o, 20 - s * 200], [-400 + o * .8, -200], [-310 + o * .7, -450], [-200 + o * .6, -650]], 4, '#5F3722', .1, .1); });
    fill(cloud(0, -1330, 3000, 900, 3, 13), '#3E6B3F');
    for (const [x, y, a, l, c] of canopy) leaf(x, y, a, l, c < .34 ? '#355F39' : c < .7 ? '#4C7F43' : '#5F954A', c < .34 ? '#2B4F30' : '#77A955');
    [[-900, -960], [-560, -1000], [-90, -935], [230, -985], [560, -925], [860, -985], [-1180, -1030], [1130, -1040]].forEach(([x, y]) => { for (const a of [-.5, .35, 1.2, 2.1, 3]) leaf(x, y - 24, a, 118, a > 1 ? '#5F954A' : '#6CA353', '#3F713C'); kBall(x, y + 26, 38); });
  }); }
  const groveTop = x => -300 + 22 * Math.sin(x / 310) + 12 * Math.sin(x / 127 + 1);
  const petals = () => drift(91, 34, 'rgba(255,214,222,.9)', 11, 6, 55);
  const grove = () => [
    skyClouds,
    farHills(-560, '#9CC0A8', ['#7FA892', '#8DB39D']),
    { p: .55, res: 1, box: [-2900, -1150, 2900, 150], draw: () => { const r = rnd(41); for (let x = -2800; x < 2800; x += 230 + r() * 260) smallTree(x, -330 - r() * 30, .75 + r() * .45, x + 3000 | 0, '#79A67A', '#8DB884', '#8A7660'); hills(9, -300, 30, '#A6BE6E'); } },
    { p: 1, res: 1.4, box: [-3600, -2100, 3600, 900], draw: () => {
      meadow(groveTop);
      for (const [x, s, sd] of [[-3100, 1.5, 4], [-2150, 1.7, 12], [1780, 1.55, 18], [2650, 1.8, 25], [3300, 1.4, 31]]) smallTree(x, groveTop(x) + 70, s, sd, '#4C7F43', '#5F954A', '#7A5A3C');
      for (const [x, s] of [[-2600, .9], [-1500, .75], [1250, .85], [2200, .6]]) bush(x, groveTop(x) + 90, s, x + 5000);
      kadamba(100); } },
    tufts(51, -120, 0, .65, ['#6E8F3E', '#5E8240']), 'world',
    tufts(52, 120, 320, 1.15, ['#55793A', '#4B7038']), petals(),
    front(['#4F7336', '#416531'])
  ];

  // ---------- river ----------
  const bankTop = x => -235 + 16 * Math.sin(x / 290) + 9 * Math.sin(x / 110 + 2);
  function ghat() { // broad stone steps with a small domed pavilion, standing at the water's edge
    fill(ell(1620, -150, 720, 46), 'rgba(50,70,50,.25)');
    for (let i = 0; i < 6; i++) { const x = 1060 + i * 85, y = -185 - i * 58, w = 1150 - i * 130; round(x, y, w, 62, 6, i % 2 ? '#C9B79C' : '#D3C2A6'); round(x - 8, y - 12, w + 16, 18, 7, '#EADCC0'); for (let k = x + 90; k < x + w - 20; k += 150) rect(k + (i % 2) * 60, y + 12, 4, 46, 'rgba(120,95,70,.3)'); }
    const bx = 1810, by = -486;
    round(bx - 200, by - 30, 400, 36, 6, '#B9A288');
    for (const x of [-160, -60, 60, 160]) { round(bx + x - 16, by - 270, 32, 245, 8, '#E8D5B7'); rect(bx + x + 4, by - 270, 12, 245, '#C9B08F'); round(bx + x - 26, by - 285, 52, 22, 5, '#B9A288'); }
    round(bx - 215, by - 325, 430, 44, 8, '#D9C3A2'); rect(bx - 215, by - 295, 430, 12, '#B5523F');
    fill(blob([[bx - 165, by - 322], [bx - 150, by - 420], [bx - 70, by - 478], [bx, by - 520], [bx + 70, by - 478], [bx + 150, by - 420], [bx + 165, by - 322], [bx, by - 312]]), '#D98E5F');
    fill(tube([[bx, by - 505, 16], [bx, by - 570, 4]]), '#B9793F'); fill(ell(bx, by - 540, 17), '#F0C25A');
  }
  const river = () => [
    skyClouds,
    farHills(-700, '#9CC0A8', ['#7FA892', '#8DB39D'], 6, -430),
    { p: .45, res: 1, box: [-2700, -1250, 2700, -380], draw: () => { const r = rnd(44); for (let x = -2600; x < 2600; x += 210 + r() * 250) smallTree(x, -520 - r() * 20, .6 + r() * .45, x + 3100 | 0, '#6E9C6B', '#85B27C', '#8A7660'); hills(2, -505, 26, '#A6BE6E'); } },
    { p: .6, res: .8, box: [-2900, -500, 2900, 60], draw: () => { rect(-2900, -495, 5800, 560, grad(0, -495, 0, -120, ['#BFD8DC', '#8DB7CC', '#6D9CBC'])); scatter(12, -2800, 2800, -470, -150, 120, (x, y, k) => fill(ell(x, y, 60 + k * 150, 3 + k * 4), k > .5 ? 'rgba(90,140,120,.28)' : 'rgba(255,255,255,.3)')); for (let x = -2900; x < 2900; x += 70) fill(ell(x, -495, 60, 11), '#8FAE66');
      for (const [x, y, s] of [[-900, -300, 1], [-780, -260, .7], [-990, -255, .8], [360, -340, .7], [460, -320, .5]]) { fill(ell(x, y, 52 * s, 15 * s), '#5E9060'); for (const a of [-.9, -.3, .3, .9]) fill(ell(x + a * 24 * s, y - 16 * s, 9 * s, 22 * s, a * .7), '#F4AFC0'); fill(ell(x, y - 12 * s, 9 * s, 18 * s), '#FBD0DA'); } } },
    glints(.6, -460, -180),
    { p: 1, res: 1.4, box: [-3600, -1400, 3600, 900], draw: () => {
      band(x => bankTop(x) - 34 - 6 * Math.sin(x / 70), '#D9C08C');
      meadow(bankTop, { col: ['#E1C793', '#93AE52', '#86A34A'], n: 280 });
      ghat();
      for (const [x, s, sd] of [[-1650, 1.6, 8], [-2500, 1.8, 14], [-3300, 1.5, 22], [2750, 1.75, 27], [3350, 1.5, 33]]) smallTree(x, bankTop(x) + 80, s, sd, '#4C7F43', '#5F954A', '#7A5A3C');
      for (const [x, y, w] of [[-1150, -190, 210], [-990, -180, 110], [-200, -225, 90], [720, -200, 150]]) rock(x, y, w, w * .5, '#D2C6AE', '#A99C88');
      bush(-2050, bankTop(-2050) + 110, .8); bush(2400, bankTop(2400) + 120, .7, 5);
      scatter(14, -1400, 900, -250, -215, 26, (x, y, k) => tuft(x, bankTop(x) - 6, .5 + k * .7, '#7E9A4A')); } },
    tufts(53, -110, 0, .6, ['#6E8F3E', '#5E8240'], 10), 'world',
    tufts(54, 130, 320, 1.1, ['#55793A', '#4B7038'], 10), petals(),
    front(['#4F7336', '#416531'], 62)
  ];

  // ---------- courtyard ----------
  const yardTop = x => -285 + 8 * Math.sin(x / 260);
  const roof = (cx, y, w, h) => { const top = y - h, q = blob([[cx - w / 2, y], [cx - w * .3, y - h * .66], [cx - w * .1, top], [cx + w * .1, top], [cx + w * .3, y - h * .66], [cx + w / 2, y], [cx, y + 16]]); fill(q, '#C79A52'); inside(q, null, () => { const r = rnd(cx + 9000 | 0); for (let i = 0; i < 230; i++) { const u = r() - .5, v = r(), x = cx + u * w * (.2 + .9 * v), yy = top + v * h; fill(tube([[x, yy, 5], [x + u * 70, yy + 60, 1]]), ['#D9B267', '#AE8242', '#E5C57C'][i % 3]); } rect(cx - w / 2, y - 14, w, 34, 'rgba(120,80,35,.3)'); }); for (let x = cx - w / 2 + 14; x < cx + w / 2; x += 30) fill(tube([[x, y - 8, 9], [x + 3, y + 26, 2]]), '#B98C48'); fill(tube([[cx - w * .11, top + 8, 17], [cx + w * .11, top + 8, 17]]), '#A3773C'); };
  const border = (x, y, w) => { rect(x, y, w, 44, '#B55236'); for (let k = x + 4; k < x + w - 36; k += 46) { P('#FBF0D8', [k, y + 38], [k + 20, y + 8], [k + 40, y + 38]); fill(ell(k + 43, y + 13, 6), '#F5C23C'); } rect(x, y - 8, w, 9, '#FBF0D8'); rect(x, y + 43, w, 9, '#FBF0D8'); };
  function hut(cx, y, w, h, wall, door = 0) {
    fill(ell(cx, y + 6, w * .58, 24), 'rgba(110,70,40,.25)');
    round(cx - w / 2, y - h, w, h, 18, wall); rect(cx + w * .32, y - h, w * .18 - 6, h - 6, 'rgba(120,70,40,.14)');
    border(cx - w / 2, y - 110, w);
    const dx = cx + door; fill(blob([[dx - 85, y + 4], [dx - 86, y - 190], [dx - 55, y - 262], [dx, y - 282], [dx + 55, y - 262], [dx + 86, y - 190], [dx + 85, y + 4], [dx, y + 8]]), '#FBF0D8');
    round(dx - 62, y - 245, 124, 248, [60, 60, 4, 4], '#6A4330'); rect(dx - 3, y - 225, 6, 225, '#55351F');
    for (const s of [-1, 1]) { const wx = dx + s * w * .3; if (Math.abs(wx - cx) > w * .42) continue; round(wx - 50, y - 268, 100, 92, 14, '#FBF0D8'); round(wx - 38, y - 256, 76, 68, 8, '#6A4330'); for (const k of [-13, 13]) rect(wx + k - 4, y - 256, 8, 68, '#B98C55'); for (let i = -2; i <= 2; i++) fill(ell(wx + i * 20, y - 292 - (2 - Math.abs(i)) * 7, 7), '#B55236'); }
    roof(cx, y - h + 40, w * 1.24, h * .8);
  }
  const pot = (x, y, s, c = '#B86A42', hung) => place(x, y, 0, s, s, () => { if (!hung) fill(ell(0, 2, 66, 12), 'rgba(100,60,35,.28)'); fill(blob([[-28, 0], [-62, -40], [-56, -88], [-26, -108], [26, -108], [56, -88], [62, -40], [28, 0]]), c); fill(blob([[24, -6], [52, -42], [46, -86], [30, -98], [36, -50]]), 'rgba(90,40,25,.22)'); fill(ell(-30, -66, 9, 22, .4), 'rgba(255,225,190,.45)'); round(-30, -126, 60, 22, 7, c); round(-38, -134, 76, 14, 7, '#9C5234'); rect(-58, -76, 116, 9, '#FBF0D8'); for (let k = -44; k <= 44; k += 22) fill(ell(k, -52, 5), '#FBF0D8'); });
  const wallRun = (x0, x1, y) => { fill(ell((x0 + x1) / 2, y + 4, (x1 - x0) / 2, 14), 'rgba(110,70,40,.22)'); round(x0, y - 120, x1 - x0, 122, 14, '#CF9A6A'); round(x0 - 10, y - 138, x1 - x0 + 20, 34, 16, '#E4B988'); for (let k = x0 + 45; k < x1 - 30; k += 84) { fill(ell(k, y - 58, 15), '#FBF0D8'); fill(ell(k, y - 58, 7), '#B55236'); } };
  function tulsi(x, y) { fill(ell(x, y + 6, 140, 20), 'rgba(100,60,35,.28)'); round(x - 105, y - 36, 210, 40, 8, '#B9764C'); round(x - 76, y - 170, 152, 140, 8, '#D98E5F'); round(x - 98, y - 200, 196, 40, 9, '#B55236'); round(x - 40, y - 138, 80, 86, [40, 40, 4, 4], '#FBF0D8'); flower(x, y - 92, 1.5, '#E77A4E');
    const r = rnd(8); for (let i = 0; i < 9; i++) { const a = (i - 4) * .14, h = 120 + r() * 80; fill(tube([[x + a * 60, y - 196, 6], [x + a * 190, y - 196 - h, 2]]), '#5C7A3C'); for (let k = 0; k < 7; k++) { const u = (k + 1) / 7, px = x + a * (60 + 130 * u), py = y - 196 - h * u; for (const s of [-1, 1]) leaf(px, py, -Math.PI / 2 + s * 1.05 + a, 34 + r() * 14, k % 2 ? '#5F954A' : '#4C7F43'); } } }
  function potTree() { // neem tree whose branch carries the hanging butter pot at (700, -900)
    fill(ell(1420, -172, 260, 30), 'rgba(100,60,35,.28)');
    fill(tube([[1430, -168, 95], [1400, -460, 68], [1390, -800, 56], [1420, -1150, 40]], { flat0: 1 }), '#7A5A3C'); for (const d of [-1, 1]) fill(tube([[1430 + d * 50, -215, 42], [1430 + d * 130, -175, 14], [1430 + d * 175, -166, 3]]), '#7A5A3C');
    fill(tube([[1400, -850, 44], [1100, -1090, 32], [820, -1130, 23], [580, -1105, 10]]), '#7A5A3C');
    fill(tube([[1400, -430, 60], [1415, -800, 14]]), '#664A31');
    for (const [x, y, w, h, c] of [[1460, -1400, 900, 520, '#4C7F43'], [1000, -1330, 560, 300, '#4C7F43'], [1720, -1250, 520, 330, '#3E6B3F'], [1330, -1480, 560, 300, '#5F954A']]) fill(cloud(x, y, w, h, x, 10), c);
    scatter(19, 850, 1900, -1560, -1180, 110, (x, y, k) => leaf(x, y, 1.2 + k * .8, 70 + k * 40, k > .5 ? '#6CA353' : '#548A47', '#3F713C'));
  }
  // the butter pot hangs in front of the painted tree, so a film can swing it. a = angle, y = bottom of the pot, front = only the part that hides a hand
  const hangPot = (a = 0, y = -960) => place(700, -1118, a, 1, 1, () => { const d = y + 1118; for (const k of [-1, 1]) ink([[0, 0], [k * 26, d - 150], [k * 40, d - 118]], 9, '#8E6A3E', 1, 1); pot(0, d, .95, '#B86A42', 1); for (const k of [-1, 1]) ink([[k * 52, d - 84], [k * 34, d - 14], [0, d + 10]], 8, '#8E6A3E', 1, 1); fill(blob([[-33, d - 124], [-16, d - 143], [6, d - 135], [28, d - 142], [36, d - 120], [22, d - 112], [14, d - 94], [6, d - 114], [-22, d - 112]]), '#FFF8E4'); });
  const courtyard = () => [
    skyClouds,
    farHills(-660, '#B3C7A0', ['#8FB291', '#9DBD99'], 8),
    { p: .6, res: .9, box: [-2900, -1150, 2900, 150], draw: () => { const r = rnd(47); for (let x = -2800; x < 2800; x += 260 + r() * 300) { if (r() > .5) smallTree(x, -310, .8 + r() * .4, x + 3300 | 0, '#79A67A', '#8DB884', '#8A7660'); else { round(x - 120, -470, 240, 190, 10, '#D9B593'); P('#C4A066', [x - 170, -455], [x - 40, -600], [x + 40, -600], [x + 170, -455]); round(x - 30, -390, 60, 100, [30, 30, 0, 0], '#8E6A52'); } } hills(4, -290, 18, '#D8B48A'); } },
    { p: 1, res: 1.4, box: [-3600, -1800, 3600, 900], draw: () => {
      band(x => yardTop(x) - 16, '#E9C796'); band(yardTop, '#D9AC7C'); band(x => 190 + 40 * Math.sin(x / 300), '#CE9F70');
      scatter(34, -3500, 3500, -230, 700, 90, (x, y, k) => fill(ell(x, y, 110 + k * 200, 14 + k * 24), k > .5 ? 'rgba(255,232,190,.2)' : 'rgba(150,95,55,.09)'));
      scatter(35, -3500, 3500, -230, 800, 420, (x, y, k) => fill(ell(x, y, 5 + k * 9, 3 + k * 4), k > .5 ? '#B98C62' : '#EBCBA0'));
      for (const [a, b] of [[-3600, -2650], [-1900, -1500], [-640, 160], [800, 1180], [1750, 2050], [2900, 3600]]) wallRun(a, b, yardTop(a) + 30);
      bush(-260, yardTop(0) - 40, .42); bush(200, yardTop(0) - 40, .3, 4);
      hut(-2300, -255, 640, 430, '#E2B48A'); hut(-1070, -250, 760, 470, '#EBC49A', -80); hut(470, -262, 560, 400, '#E2B48A', 40); hut(2460, -255, 720, 450, '#EBC49A', -90);
      potTree();
      for (const [x, y, s] of [[-1520, -160, 1.15], [-1400, -135, .8], [-640, -190, .9], [820, -200, 1], [940, -175, .72], [1900, -160, 1.2], [2030, -130, .8], [-2720, -150, 1], [3000, -150, 1.1]]) pot(x, y, s);
      tulsi(-520, -110);
      for (const [x, y] of [[-3050, -100], [-1850, 90], [1500, 60], [2800, 120], [-900, 330], [1100, 420], [200, 600]]) { tuft(x, y, .8, '#8E9A4E'); tuft(x + 60, y + 14, .6, '#7E8C44'); flower(x + 100, y + 6, .6); } } },
    'world',
    drift(93, 24, 'rgba(255,196,70,.9)', 10, 6, 50),
    front(['#7C8A3E', '#66783A'], 63)
  ];

  // ---------- kailash ----------
  function peak(x, base, w, h, s, lit, shade) { const r = rnd(s), side = (dx, n = 7) => Array.from({ length: n }, (_, i) => { const u = (i + 1) / (n + 1); return [x + dx * w / 2 * u + (r() - .5) * w * .05, base - h * (1 - Math.pow(u, .85)) + (r() - .5) * h * .07]; });
    const lf = side(-1), rt = side(1), tip = [x, base - h]; P(lit, [x - w / 2, base], ...lf.slice().reverse(), tip, ...rt, [x + w / 2, base]);
    const ridge = [.18, .34, .52, .7, .86, 1].map((u, i) => [x + (i % 2 ? .02 : .12) * w * u + (r() - .5) * w * .04, base - h + h * u]); P(shade, tip, ...rt, [x + w / 2, base], ...ridge.slice().reverse());
    for (let i = 0; i < 4; i++) { const a = lf[i + 1], k = .12 + r() * .1; P(shade, a, [a[0] + w * .03, a[1] + h * k], [a[0] + w * .09, a[1] + h * k * 1.7], [a[0] + w * .04, a[1] + h * .04]); }
  }
  const range = (seed, base, wMin, hMin, lit, shade, span) => { const r = rnd(seed); for (let x = -span; x < span; x += wMin * (.4 + r() * .3)) peak(x, base, wMin * (1 + r() * .7), hMin * (.65 + r() * .5), x + 7000 + seed | 0, lit, shade); };
  const pine = (x, y, s) => place(x, y, 0, s, s, () => { fill(ell(0, 4, 130, 16), 'rgba(90,105,160,.3)'); round(-18, -110, 36, 112, 6, '#6B4C42'); for (let i = 0; i < 5; i++) { const by = -80 - i * 100, w = 170 - i * 27; P('#3F6A62', [-w, by], [-w * .2, by - 110], [0, by - 165], [w * .2, by - 110], [w, by], [w * .5, by - 14], [0, by + 6], [-w * .5, by - 14]); P('#345750', [0, by - 165], [w * .2, by - 110], [w, by], [w * .5, by - 14], [0, by + 6]); fill(blob([[-w * .62, by - 40], [-w * .2, by - 108], [0, by - 160], [w * .2, by - 108], [w * .55, by - 46], [w * .2, by - 74], [-w * .1, by - 60], [-w * .3, by - 76]]), '#F2F1FA'); } });
  const snowTop = x => -290 + 26 * Math.sin(x / 330) + 14 * Math.sin(x / 140 + 2);
  const kailash = () => [
    skyClouds,
    { p: .12, res: .8, box: [-2400, -1350, 2400, -100], draw: () => { range(3, -330, 900, 620, '#EBCBD3', '#B3A3C8', 2500); peak(150, -330, 1500, 940, 88, '#FBE3DC', '#AFA0C9'); } },
    { p: .3, res: .9, box: [-2600, -1100, 2600, 100], draw: () => { range(17, -250, 720, 450, '#D8D3EA', '#989BC4', 2700); const r = rnd(3); for (let x = -2600; x < 2600; x += 180 + r() * 200) fill(cloud(x, -300 - r() * 40, 380, 120, x + 4000 | 0, 8), 'rgba(248,232,238,.9)'); rect(-2600, -300, 5200, 400, '#EDDFEA'); } },
    { p: .6, res: 1, box: [-3000, -800, 3000, 150], draw: () => { range(29, -230, 620, 230, '#E4E6F4', '#A9B0D4', 3000); hills(6, -260, 40, '#D5DBEF'); } },
    { p: 1, res: 1.4, box: [-3600, -1200, 3600, 900], draw: () => {
      band(x => snowTop(x) - 18, '#FFF8F6'); band(snowTop, '#E6EBF8'); band(x => 230 + 50 * Math.sin(x / 270), '#D8DFF2'); band(x => 620 + 40 * Math.sin(x / 190), '#C9D2EC');
      scatter(36, -3500, 3500, -220, 700, 80, (x, y, k) => fill(ell(x, y, 100 + k * 240, 10 + k * 22), k > .5 ? 'rgba(255,255,255,.6)' : 'rgba(150,165,215,.16)'));
      for (const [x, s] of [[-3250, 1.3], [-2500, 1], [-2260, 1.4], [-1420, 1.2], [-1220, .75], [1330, 1.05], [1560, 1.4], [2500, .9], [3150, 1.3]]) pine(x, snowTop(x) + 90, s);
      for (const [x, y, w] of [[-1680, -130, 320], [-960, -200, 190], [-800, -185, 100], [880, -190, 250], [1900, -120, 380], [-2850, -100, 260], [2850, -140, 220]]) { fill(ell(x, y + 6, w * .6, w * .09), 'rgba(100,115,170,.25)'); rock(x, y, w, w * .55); fill(blob([[x - w * .28, y - w * .44], [x - w * .08, y - w * .57], [x + w * .2, y - w * .5], [x + w * .28, y - w * .4], [x, y - w * .45]]), '#FFFAFA'); }
      // stone seat: flat top at y = -90
      fill(ell(0, 14, 270, 34), 'rgba(90,105,165,.3)');
      fill(poly([[-190, -78], [-212, -34], [-176, 16], [-40, 26], [150, 20], [210, -20], [188, -80]]), '#938FA2'); P('#7F7B92', [50, -70], [188, -80], [210, -20], [150, 20], [80, 22]); round(-194, -90, 386, 26, 12, '#C3BFC9');
      for (const [x, y] of [[-215, 14], [200, 10]]) fill(cloud(x, y, 130, 40, 5, 6), '#F4F6FD'); } },
    'world',
    drift(94, 90, 'rgba(255,255,255,.92)', 6, 6, 70),
    { p: 1.15, res: 1, box: [-3400, 250, 3400, 900], draw: () => { const r = rnd(66); for (let x = -3200; x < 3300; x += 600 + r() * 600) { const y = 520 + r() * 90, w = 260 + r() * 180; fill(ell(x, y + 6, w * .66, 26), 'rgba(100,115,170,.28)'); rock(x, y, w, w * .5); fill(blob([[x - w * .3, y - w * .39], [x - w * .1, y - w * .52], [x + w * .2, y - w * .46], [x + w * .3, y - w * .35], [x, y - w * .4]]), '#FFFAFA'); rock(x + w * .55, y + 14, w * .4, w * .22); } } }
  ];

  // ---------- sky ----------
  const SKIES = {
    grove: [['#A9D4EA', '#D8ECE6', '#FFF2D2'], ['#C9AFC8', '#FBC9AE', '#FFDA9C']], river: [['#A6D2EC', '#D6EBEA', '#FFF2D6'], ['#B9A6CC', '#F9C0AE', '#FFD596']],
    courtyard: [['#A8D6EC', '#DCEDE2', '#FFF0CC'], ['#CDB0C0', '#FDC9A4', '#FFD78E']], kailash: [['#8F9FD6', '#E3BEDA', '#FFDCC4'], ['#8E7FB8', '#F0A8A6', '#FFC68A']] };
  const NIGHT = ['#1B2350', '#33457C', '#6B74A8'];
  const hex = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), t)).toString(16).padStart(2, '0')).join('');
  function sky(name, store, light) {
    const key = Math.round(light * 50); if (store.key === key) return store.c; store.key = key; store.c = store.c || canvas(W, H);
    const e = clamp(light), n = clamp(light - 1), [day, eve, dark = NIGHT, own] = SKIES[name];
    return paint(store.c, () => {
      rect(0, 0, W, H, grad(0, 0, 0, 760, day.map((c, i) => hex(hex(c, eve[i], e), dark[i], n))));
      if (own) return own(e, n);
      const sx = 1480, sy = lerp(180, 330, e), glow = g.createRadialGradient(sx, sy, 40, sx, sy, 430); glow.addColorStop(0, `rgba(255,238,175,${.7 * (1 - n)})`); glow.addColorStop(1, 'rgba(255,238,175,0)'); rect(0, 0, W, H, glow);
      g.globalAlpha = 1 - n; fill(ell(sx, sy, 80 + 20 * e), hex('#FFFBE0', '#FFE7A0', e));
      g.globalAlpha = n; scatter(71, 0, W, 0, 640, 170, (x, y, k) => fill(ell(x, y, 1 + k * 2.2), '#FFFBEA')); fill(ell(sx, 210, 62), '#FFF6D8'); fill(ell(sx - 26, 196, 52), hex(day[0], NIGHT[0], 1)); g.globalAlpha = 1;
    });
  }
  // multiply tint over the whole frame; white = unchanged
  function shade(light, t) {
    if (t) { const k = light < 1 ? 0 : 1, u = light - k, c = t[k].map((v, i) => hex(v, t[k + 1][i], u)); g.globalCompositeOperation = 'multiply'; rect(0, 0, W, H, grad(0, 0, 0, H, c)); g.globalCompositeOperation = 'source-over'; return; }
    const e = clamp(light), n = clamp(light - 1); if (e < .01) return;
    const mixc = (a, b, c) => hex(hex(a, b, e), c, n);
    g.globalCompositeOperation = 'multiply'; rect(0, 0, W, H, grad(0, 0, 0, H, [mixc('#FFFFFF', '#F3D3D6', '#6470B4'), mixc('#FFFFFF', '#FFDDB0', '#7681BC'), mixc('#FFFFFF', '#F6C596', '#6A74AE')])); g.globalCompositeOperation = 'source-over';
  }

  // ---------- building ----------
  const probe = () => { const c = canvas(64, 64); c.getContext('2d', { willReadFrequently: true }); return c; };
  function bake(layer) {
    const [x0, y0, x1, y1] = layer.box, res = layer.res, pw = Math.ceil((x1 - x0) * res), ph = Math.ceil((y1 - y0) * res), tiles = [], test = probe(), tg = test.getContext('2d');
    for (let j = 0; j < ph; j += T) for (let i = 0; i < pw; i += T) {
      const w = Math.min(T, pw - i) + PAD, h = Math.min(T, ph - j) + PAD, c = paint(canvas(w, h), () => { g.setTransform(res, 0, 0, res, -x0 * res - i, -y0 * res - j); layer.draw(); });
      tg.clearRect(0, 0, 64, 64); tg.drawImage(c, 0, 0, 64, 64); const d = tg.getImageData(0, 0, 64, 64).data;
      let used = false; for (let k = 3; k < d.length; k += 4) if (d[k]) { used = true; break; }
      if (used) tiles.push({ c, x: x0 + i / res, y: y0 + j / res, w: w / res, h: h / res }); else c.width = c.height = 0;
    }
    return tiles;
  }
  // addPlace(name, layersFunction, { sky: [day, evening, night?, paint(e, n)?], tint: [day, evening, night] }) lets another file add a place
  addPlace = (name, layers, o = {}) => {
    if (o.sky) SKIES[name] = o.sky;
    PLACES[name] = { ...(name === 'courtyard' ? { pot: hangPot } : {}), ...(o.tint ? { tint: o.tint } : {}),
      built: null, sky: {},
      build() { if (!this.built) this.built = layers().map(l => l.draw ? { p: l.p, tiles: bake(l) } : l); return this; },
      free() { for (const l of this.built || []) for (const q of l.tiles || []) q.c.width = q.c.height = 0; this.built = null; this.sky = {}; }
    };
  };
  for (const [name, layers] of Object.entries({ grove, river, courtyard, kailash })) addPlace(name, layers);
  PKIT = { rnd, rect, grad, round, P, cloud, leaf, tuft, flower, rock, band, scatter, hex };

  scenery = (name, cam, t, o = {}) => {
    const spot = PLACES[name]; if (!spot) throw Error('unknown place: ' + name); spot.build();
    g = g || document.getElementById('c').getContext('2d');
    const light = clamp(o.light || 0, 0, 2), z = cam.z;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.drawImage(sky(name, spot.sky, light), 0, 0);
    const world = (p, f) => { g.save(); g.translate(960, 540); g.scale(z, z); g.translate(-cam.x * p, -cam.y); f(); g.restore(); };
    for (const l of spot.built) {
      if (l === 'world') { if (o.world) world(1, o.world); }
      else if (l.tiles) { const ox = 960 - z * cam.x * l.p, oy = 540 - z * cam.y; for (const q of l.tiles) { const x = ox + z * q.x, y = oy + z * q.y, w = z * q.w, h = z * q.h; if (x < W && y < H && x + w > 0 && y + h > 0) g.drawImage(q.c, x, y, w, h); } }
      else world(l.p, () => l.live(t, cam.x * l.p - 960 / z, cam.x * l.p + 960 / z, light));
    }
    shade(light, spot.tint);
  };
})();

// ---- src-cartoon/10-beasts.js ----
// Cartoon animals: calf (the approved drawing), cow, nandi, peacock, mouse. Needs ink.js, poses.js (V) and act.js (E, mixP, osc, tw).
// beast(name, keys, t, { x, y, flip, size, walk, stand, shadow }); keys = [[time, poseChange, moveLength, easing]].
// Faces right; origin = the ground under the middle of the body. walk = world px covered (move x by the same amount).
const { BEASTS, beast } = (() => {
const bik = (a, b, l1, l2, dir) => { const d = sub(b, a), D = clamp(len(d), Math.abs(l1 - l2) + 2, l1 + l2 - .5), t = Math.atan2(d[1], d[0]), c = Math.acos(clamp((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1)); return [a[0] + Math.cos(t + dir * c) * l1, a[1] + Math.sin(t + dir * c) * l1]; };
const CW = '#FEF1E7', CS = '#F0D8C8', CP = '#FBA898', CN = '#4A3338', CH = '#3D3033', RED = '#D63B3B', GOLD = '#F6B93B', GOLDD = '#C98A1E';
const EYE0 = { px: .4, py: 0, shut: 0, size: 1, top: -1.2 };
const dot = (x, y, r, c) => fill(ell(x, y, r), c);
const ball = (x, y, r, c, w = 4) => shape(ell(x, y, r), c, w);
function eye(x, y, e, lash) { const rx = 21, ry = 24;
  if (e.shut > .5) { const d = e.shut > 1.5 ? -1 : 1; ink([[x - rx, y + 2 * d], [x, y + 11 * d], [x + rx, y + 1 * d]], 6.6, INK, .4, .4); if (d > 0) { ink([[x + rx * .6, y + 8], [x + rx * 1.15, y + 14]], 4); if (lash) { ink([[x + rx * .1, y + 11], [x + rx * .3, y + 21]], 4); ink([[x - rx * .5, y + 9], [x - rx * .65, y + 18]], 4); } } return; }
  const t = e.top ?? -1.2, T = [], B = [], N = 24; for (let i = 0; i <= N; i++) { const u = Math.cos(Math.PI * (1 - i / N)), h = Math.sqrt(1 - u * u), a = Math.max(-h, t), b = Math.max(a, Math.min(h, e.bot ?? 1.2)); T.push([x + u * rx, y + a * ry]); B.push([x + u * rx, y + b * ry]); }
  const p = poly([...T, ...B.reverse()]); line(p, 3); fill(p, '#fff'); inside(p, null, () => { const r = 18.5 * (e.size || 1), px = x + (e.px ?? .3) * 7, py = y + (e.py || 0) * 7; fill(ell(px, py, r * .92, r * 1.06), '#5A2F1A'); fill(ell(px, py + 4, r * .66), '#7A4524'); fill(ell(px, py, r * .56, r * .64), '#120C12'); fill(ell(px + r * .3, py - r * .42, r * .28), '#fff'); }); ink(T, 8, INK, .4, .4);
  if (lash) { const top = u => [x + u * rx, y + Math.max(-Math.sqrt(1 - u * u), t) * ry]; for (const [u, dx, dy] of [[-.82, -15, -5], [-.52, -11, -13], [-.12, -5, -15]]) { const a = top(u); ink([a, [a[0] + dx * .6, a[1] + dy * .5], [a[0] + dx, a[1] + dy]], 5, INK, .8, .1); } } }

// ---------------------------------------------------------------- the calf (approved: drawing unchanged from vrindavan/calf.js)
function cEar(rot, s = 1, far) { place(-44, 16, rot, s, s, () => { const p = blob([[8, -14], [-26, -26], [-72, -18], [-118, 10], [-86, 30], [-42, 32], [-4, 18]]); shape(p, far ? CS : CW); fill(blob([[-14, -6], [-40, -13], [-74, -6], [-100, 9], [-74, 19], [-40, 20], [-16, 10]]), CP); }); }
function cHead(h) {
  const c = h.cheek || 0; if (h.farEar !== undefined) place(30, -30, 0, 1, 1, () => cEar(h.farEar, .8, 1));
  const p = blob([[-4, -60], [36, -46], [66, -16], [98, -14], [122, 2], [121, 24], [96, 42 + c * .5], [60, 52 + c], [22, 60 + c * .6], [-26, 52], [-58, 18], [-54, -28], [-34, -52]]); shape(p, CW);
  const jaw = h.open || 0; if (jaw > .02) { const m = blob([[116, 24], [84, 32], [66, 38], [78, 44 + jaw * 24], [100, 42 + jaw * 26], [114, 34 + jaw * 14]]); shape(m, '#7A2B35', 4.4); inside(m, null, () => fill(ell(92, 46 + jaw * 26, 17, 11), '#EF7A78')); } else ink(h.puff ? [[114, 26], [104, 31], [96, 30]] : [[117, 24], [96, 34], [74, 30], [64, 22]], 4.6, INK, .4, .2);
  inside(p, null, () => { fill(blob([[96, -20], [130, -14], [132, 16], [112, 16], [98, 2]]), CN); }); ink([[110, 1], [115, 4]], 5, '#1d1216');
  if (c > 4) ink([[52, 28], [44, 42 + c * .4], [54, 54 + c * .4]], 3.6, '#D9A692'); fill(ell(56, 30, 13, 7), 'rgba(251,150,140,.38)');
  eye(32, -2, h.eye || {}); const b = h.brow || 0; ink([[14, -38 - b], [30, -45 - b], [48, -36 - b * .7]], 4.6, INK, .2, .2);
  cEar(h.ear || 0);
}
const cHoof = f => place(f.x, f.y, (f.rot || 0), 1, 1, () => shape(blob([[-17, -20], [16, -20], [22, -2], [18, 1], [-18, 1], [-21, -4]]), CH, 4.4));
function cLeg(a, f, hind, far) { const an = [f.x + Math.sin(f.rot || 0) * 18, f.y - 20 * Math.cos(f.rot || 0)], k = bik(a, an, hind ? 74 : 70, hind ? 80 : 74, hind ? 1 : -1), T = tube([[...a, hind ? 38 : 32], [...k, hind ? 21 : 20], [...mix(k, an, .6), 15.5], [...an, 16.5]], { flat1: 1 }); cHoof(f); shape(T, far ? CS : CW); return T; }
const cLegT = (a, f, hind) => { const an = [f.x + Math.sin(f.rot || 0) * 18, f.y - 20 * Math.cos(f.rot || 0)], k = bik(a, an, hind ? 74 : 70, hind ? 80 : 74, hind ? 1 : -1); return tube([[...a, hind ? 44 : 33], [...k, hind ? 20 : 19], [...mix(k, an, .6), 14], [...an, 15.5]], { flat1: 1 }); };
function calf(p) {
  const lie = p.lie > .5, by = -208 + (p.by || 0) + 116 * clamp(p.lie || 0), R = p.rot || 0, B = (x, y) => [x * Math.cos(R) - y * Math.sin(R) + (p.bx || 0), by + x * Math.sin(R) + y * Math.cos(R)], h = p.head, ha = [h.x + (p.bx || 0), by + h.y];
  const body = blob([[138, 10], [112, -52], [66, -84], [0, -74], [-70, -80], [-122, -68], [-146, -24], [-146, 26], [-116, 70], [-50, 76], [20, 82], [88, 86], [128, 58]].map(q => B(...q))), neck = tube([[...B(86, -14), 70], [...mix(B(96, -30), ha, .55), 54], [ha[0] - 6 * Math.cos(h.rot || 0), ha[1] + 18, 44]]);
  const tl = p.tail || 0, t0 = B(-140, -34), tail = tube([[...t0, 13], [t0[0] - 34 - tl * .3, t0[1] + 30, 9], [t0[0] - 30 - tl, t0[1] + 96 - Math.abs(tl) * .5, 7]]), tuft = () => place(t0[0] - 30 - tl, t0[1] + 92 - Math.abs(tl) * .5, tl * .012, 1, 1, () => shape(blob([[0, -8], [-14, 16], [-8, 52], [6, 44], [14, 18]]), CH));
  shape(tail, CW); tuft();
  const F = p.feet;
  if (lie) shape(blob([[100, -70], [150, -72], [184, -50], [186, -30], [160, -16], [110, -14]]), CS);
  else { cLeg(B(106, 34), F.ff, 0, 1); cLeg(B(-84, 26), F.hf, 1, 1); }
  if (!lie) { const Ln = [cLegT(B(80, 40), F.fn, 0), cLegT(B(-108, 24), F.hn, 1)]; cHoof(F.fn); cHoof(F.hn); under([body, neck, ...Ln]); fill(body, CW); fill(neck, CW); Ln.forEach(T => fill(T, CW)); ink([B(-66, 8), B(-52, 34), B(-60, 66)], 4.4, INK, .1, .4); ink([B(110, 20), B(120, 48), B(108, 74)], 4.4, INK, .1, .3); }
  else { under([body, neck]); fill(body, CW); fill(neck, CW); const hl = blob([[-60, -128], [-20, -92], [-26, -40], [-60, -12], [-120, -8], [-140, -50], [-116, -112]]); fill(hl, CW); ink([[-44, -132], [-14, -96], [-22, -46], [-40, -34]], 5, INK, .1, .5); const sh = tube([[-96, -26, 27], [-10, -30, 20], [48, -16, 15]], { flat1: 1 }); place(56, -14, -1.45, .95, .95, () => shape(blob([[-15, -8], [15, -8], [18, 18], [-18, 18]]), CH, 4.4)); shape(sh, CW); fill(ell(-98, -40, 40, 30), CW); const fr = blob([[60, -70], [120, -74], [158, -52], [166, -28], [146, -6], [96, 0], [66, -6], [62, -22], [84, -34]]); shape(fr, CW); fill(ell(86, -66, 34, 26), CW); ink([[132, -30], [104, -30], [84, -36]], 4, INK, .3, .1); }
  fill(tube([[...B(96, -30), 56], [...mix(B(96, -30), ha, .8), 40]]), CW); if (p.fold !== 0) ink([[ha[0] - 44, ha[1] + 58], [ha[0] - 60, ha[1] + 84]], 4, INK, .1, .1);
  place(ha[0], ha[1], h.rot || 0, 1, 1, () => cHead(h));
}

// ---------------------------------------------------------------- the grown cattle: cow and nandi share one skeleton
const KIND = {
  cow: { coat: '#FFF6EA', shade: '#EBD3BC', muzzle: '#F4B3A4', hoof: '#4A3B38', horn: '#E9D3A8', tuft: '#8C6A50' },
  nandi: { coat: '#F8F7F3', shade: '#D6D5DA', muzzle: '#A89C9E', hoof: '#35303A', horn: '#D9D2C4', tuft: '#4A444E', bull: 1 } };
function ear(K, rot, far) { place(-52, -38, rot, far ? .8 : 1, far ? .8 : 1, () => { shape(blob([[10, -18], [-34, -34], [-90, -30], [-134, -6], [-100, 20], [-50, 30], [0, 20]]), far ? K.shade : K.coat); fill(blob([[-20, -10], [-52, -20], [-90, -16], [-114, -5], [-88, 10], [-50, 17], [-18, 8]]), far ? '#DF9C8E' : CP); }); }
function horn(K, far) { const b = K.bull, pts = far ? (b ? [[26, -80, 24], [60, -122, 18], [58, -166, 10], [40, -190, 3]] : [[22, -82, 16], [46, -112, 12], [44, -142, 3]]) : (b ? [[-22, -78, 30], [-42, -130, 23], [-30, -180, 13], [-4, -208, 3]] : [[-18, -80, 19], [-32, -116, 14], [-18, -146, 8], [2, -158, 2.5]]);
  const T = tube(pts); shape(T, far ? '#CDB896' : K.horn, 4.6); if (b) { inside(T, null, () => { const a = pts[pts.length - 2], c = pts[pts.length - 1]; fill(ell(c[0], c[1], 44), far ? GOLDD : GOLD); }); line(T, 2.5); const a = pts[pts.length - 2]; ink([[a[0] - 24, a[1] + 14], [a[0], a[1] + 20], [a[0] + 22, a[1] + 8]].map(q => far ? [q[0] - 2, q[1] + 6] : q), 7, GOLDD, .6, .6); }
  else ink([[pts[1][0] - 9, pts[1][1] + 6], [pts[1][0] + 8, pts[1][1] + 1]], 3, '#A98F68'); }
function bigHead(K, h) { const b = K.bull;
  horn(K, 1); place(64, -12, 0, 1, 1, () => ear(K, -(h.farEar ?? (h.ear || 0)) + .5, 1));
  const p = blob(b ? [[-6, -96], [52, -88], [94, -48], [132, -14], [180, 6], [198, 44], [186, 86], [146, 104], [92, 92], [30, 82], [-36, 62], [-78, 12], [-78, -48], [-48, -84]]
                   : [[-6, -94], [46, -82], [82, -40], [126, -2], [178, 22], [200, 54], [190, 92], [152, 108], [104, 96], [44, 72], [-20, 54], [-70, 8], [-72, -48], [-46, -82]]);
  shape(p, K.coat); const o = clamp(h.open || 0);
  inside(p, null, () => { fill(blob(b ? [[134, 0], [182, -6], [215, 40], [200, 100], [140, 122], [112, 74], [112, 30]] : [[136, 12], [182, 6], [218, 50], [204, 108], [148, 126], [112, 84], [114, 46]]), K.muzzle); if (!b) fill(blob([[-60, -60], [-30, -30], [-30, 20], [-60, 40], [-100, 0]]), 'rgba(222,190,160,.45)'); });
  ink(b ? [[132, 2], [112, 30], [112, 70], [128, 96]] : [[136, 14], [114, 44], [114, 80], [130, 100]], 3.6, INK, .2, .2);
  fill(ell(168, 38, 7, 11, -.5), '#3A2228'); if (b) fill(ell(192, 30, 4, 7, -.5), '#3A2228');
  if (o > .02) { const m = blob([[190, 84], [150, 80], [118, 80], [132, 86 + o * 34], [164, 90 + o * 36], [186, 88 + o * 18]]); shape(m, '#7A2B35', 4.4); inside(m, null, () => fill(ell(150, 98 + o * 34, 26, 15), '#EF7A78')); } else ink([[191, 78], [166, 88], [136, 82], [126, 72]], 4.6, INK, .4, .2);
  fill(ell(88, 34, 19, 10), b ? 'rgba(251,150,140,.22)' : 'rgba(251,150,140,.36)');
  const e = h.eye || {}; place(42, -20, 0, b ? 1.08 : 1.2, b ? 1.08 : 1.2, () => eye(0, 0, e, !b)); const br = h.brow || 0;
  ink(b ? [[10, -56 - br * .4], [42, -62 - br], [78, -46 - br]] : [[14, -60 - br], [40, -68 - br], [66, -56 - br * .7]], b ? 7.5 : 4.4, INK, .2, .2);
  horn(K, 0); shape(blob(b ? [[-30, -84], [0, -106], [30, -96], [14, -84], [2, -68], [-12, -82]] : [[-34, -82], [-14, -108], [6, -92], [30, -102], [28, -82], [4, -74]]), K.coat, 4.4);
  ear(K, h.ear || 0);
}
const bHoof = (K, f, far) => place(f.x, f.y, f.rot || 0, 1, 1, () => { shape(blob([[-28, -38], [24, -38], [38, -6], [33, 1], [-30, 1], [-34, -10]]), far ? '#2C242A' : K.hoof, 4.6); ink([[16, 2], [12, -10], [8, -24]], 4.2, INK, .6, .1); });
const ankle = f => [f.x - 2 * Math.cos(f.rot || 0) + Math.sin(f.rot || 0) * 34, f.y - 34 * Math.cos(f.rot || 0)];
function bLeg(K, a, f, hind, far) { const an = ankle(f), b = K.bull ? 1.12 : 1, s = far ? .9 : 1, k = hind ? bik(a, an, 265, 200, 1) : bik(a, an, 195, 184, -1);
  return tube((hind ? [[...a, 86], [...mix(a, k, .55), 56], [...k, 31], [...mix(k, an, .55), 23], [...an, 27]] : [[...a, 62], [...mix(a, k, .6), 40], [...k, 31], [...mix(k, an, .55), 23], [...an, 27]]).map(q => [q[0], q[1], q[2] * b * s]), { flat1: 1 }); }
function bell(x, y, s = 1) { place(x, y, 0, s, s, () => { ball(0, 4, 8, GOLDD, 3.5); shape(blob([[-12, 10], [0, 6], [12, 10], [18, 34], [28, 48], [0, 52], [-28, 48], [-18, 34]]), GOLD, 4.4); ink([[-18, 42], [0, 45], [18, 42]], 3.4, GOLDD); dot(0, 57, 8, INK); dot(0, 56, 4.5, GOLDD); dot(-8, 24, 4, '#FFE7A0'); }); }
function big(K, p) { const b = K.bull, lie = clamp(p.lie || 0), down = lie > .5;
  const ay = -470 + (p.by || 0) + 300 * lie, R = p.rot || 0, B = (x, y) => [x * Math.cos(R) - y * Math.sin(R) + (p.bx || 0), ay + x * Math.sin(R) + y * Math.cos(R)], h = p.head, ha = B(h.x, h.y), hr = h.rot || 0, H = (x, y) => [ha[0] + x * Math.cos(hr) - y * Math.sin(hr), ha[1] + x * Math.sin(hr) + y * Math.cos(hr)];
  const body = blob((b ? [[262, -40], [226, -150], [180, -216], [120, -258], [52, -240], [10, -176], [-90, -160], [-190, -184], [-275, -162], [-314, -90], [-310, 10], [-262, 92], [-150, 128], [0, 168], [140, 156], [236, 110], [276, 40]]
                       : [[250, -40], [214, -130], [140, -170], [30, -148], [-90, -150], [-200, -176], [-274, -148], [-304, -76], [-298, 12], [-250, 86], [-150, 132], [-20, 170], [110, 156], [212, 108], [260, 36]]).map(q => B(...q)));
  const n0 = B(140, -60), end = H(-14, 18), neck = tube([[...n0, b ? 128 : 108], [...mix(B(184, -96), end, .5), b ? 100 : 72], [...end, b ? 72 : 56]]);
  const chest = B(236, 96), dew = b ? blob([H(70, 76), H(0, 62), mix(B(150, -40), ha, .35), B(170, 40), B(236, 120), mix(chest, H(30, 90), .3), mix(chest, H(30, 90), .66)]) : null;
  const t0 = B(-292, -122), tl = p.tail || 0, t1 = [t0[0] - 46 - tl * .4, t0[1] + 80], t2 = [t0[0] - 34 - tl * 1.6, Math.min(t0[1] + 300, -30)];
  shape(tube([[...t0, 24], [...t1, 13], [...t2, 9]]), K.coat); place(t2[0], t2[1] - 6, tl * .012, 1, 1, () => shape(blob([[0, -16], [-24, 26], [-16, 78], [-2, 62], [8, 82], [24, 34]]), K.tuft));
  const F = p.feet, legs = !down;
  if (legs) { for (const [a, f, hind] of [[B(196, 42), F.ff, 0], [B(-160, -14), F.hf, 1]]) { bHoof(K, f, 1); shape(bLeg(K, a, f, hind, 1), K.shade); }
    if (!b) { const u = q => B(q[0] - 118, q[1] + 156); for (const x of [-34, 2, 38]) shape(tube([[...u([x, 26]), 13], [...u([x + 3, 66]), 9]]), '#EE9A8C', 4.6); shape(blob([[-76, -30], [0, -44], [78, -26], [64, 30], [18, 50], [-44, 42], [-74, 8]].map(u)), CP); } }
  else shape(blob([[190, -96], [262, -92], [306, -56], [300, -18], [240, -8], [190, -20]]), K.shade);
  const Ln = legs ? [bLeg(K, B(150, 50), F.fn, 0), bLeg(K, B(-212, -20), F.hn, 1)] : [];
  if (legs) { bHoof(K, F.fn); bHoof(K, F.hn); }
  const all = [body, neck, ...(dew ? [dew] : []), ...Ln]; under(all); all.forEach(q => fill(q, K.coat));
  inside(body, [neck, ...Ln], () => { fill(blob([[-330, 40], [-170, 96], [20, 130], [170, 108], [280, 40], [300, 200], [-320, 210]].map(q => B(...q))), K.shade); });
  if (legs) { ink([B(-128, -74), B(-92, 8), B(-108, 96), B(-150, 128)], 4.6, INK, .1, .4); ink([B(176, 60), B(208, 110), B(200, 150)], 4.4, INK, .1, .3); }
  if (dew) ink([mix(chest, H(30, 90), .5), mix(B(196, 30), ha, .34), H(2, 92)], 3.8, K.shade, .1, .1);
  if (b) { // saddle cloth, wraps the back
    const cloth = [[-150, -240], [20, -240], [34, -56], [20, 14], [-54, 40], [-130, 20], [-160, -54]].map(q => B(...q));
    inside(body, null, () => { const c = poly(cloth); fill(c, RED); line(curve([cloth[1], cloth[2], cloth[3], cloth[4], cloth[5], cloth[6], cloth[0]]), 34, GOLD); line(curve([cloth[1], cloth[2], cloth[3], cloth[4], cloth[5], cloth[6], cloth[0]]), 40); line(curve([cloth[1], cloth[2], cloth[3], cloth[4], cloth[5], cloth[6], cloth[0]]), 30, GOLD); const m = B(-62, -70); ball(m[0], m[1], 24, GOLD); dot(m[0], m[1], 10, RED); for (const [x, y] of [[-116, -36], [-6, -40], [-64, -8], [-116, -112], [-8, -114]]) { const q = B(x, y); dot(q[0], q[1], 8, GOLD); } });
    for (const [x, y] of [[20, 20], [-54, 48], [-128, 26]]) { const q = B(x, y); ball(q[0], q[1] + 6, 10, GOLD); }
    ink([B(52, -236), B(120, -256), B(184, -214)], 3.6, K.shade, .1, .1); ink([B(20, -178), B(70, -134), B(150, -148)], 4, INK, .1, .1); }
  if (down) { // folded legs: haunch at the back, forelegs tucked under the chest
    const hl = blob([[-214, -248], [-130, -196], [-112, -96], [-140, -40], [-240, -16], [-316, -60], [-308, -186]].map(q => [q[0] + (p.bx || 0), q[1]]));
    place(70, -24, -1.57 + .1, 1, 1, () => shape(blob([[-24, -16], [20, -16], [30, 26], [-30, 26]]), K.hoof, 4.6)); shape(tube([[-214, -42, 48], [-70, -44, 33], [56, -28, 24]], { flat1: 1 }), K.coat); fill(hl, K.coat); ink([[-238, -16], [-292, -30], [-316, -66], [-314, -150], [-296, -196]].map(q => [q[0] + (p.bx || 0), q[1]]), 6, INK, .4, .7); ink([[-270, -200], [-196, -236], [-128, -188], [-108, -104], [-138, -48], [-178, -34]], 5.5, INK, .15, .5);
    place(152, -22, 1.5, 1, 1, () => { shape(blob([[-24, -16], [20, -16], [30, 26], [-30, 26]]), K.hoof, 4.6); ink([[6, 28], [6, 6]], 4); }); const fr = tube([[204, -112, 52], [300, -40, 37], [238, -22, 25], [156, -22, 22]], { flat1: 1 }); shape(fr, K.coat); fill(ell(200, -112, 48, 46), K.coat); ink([[158, -150], [152, -104], [176, -66]], 4.4, INK, .2, .4); ink([[292, -52], [306, -36], [294, -22]], 3.6, K.shade); }
  // neck band, clipped to the neck so it wraps in every pose
  const c0 = mix(n0, ha, b ? .56 : .6), d = sub(ha, n0), dl = len(d) || 1, u = [d[0] / dl, d[1] / dl]; let n = [-u[1], u[0]]; if (n[1] < 0) n = [-n[0], -n[1]];
  const at = (a, along) => [c0[0] + n[0] * a + u[0] * along, c0[1] + n[1] * a + u[1] * along], w = b ? 112 : 84, band = [at(-w * 1.3, 8), at(0, -14), at(w * .7, -20), at(w * 1.5, -6)];
  const sm = sample(band, false, 30);
  const inN = q => { const m = g.getTransform().transformPoint(new DOMPoint(q[0], q[1])); return g.isPointInPath(neck, m.x, m.y) || (!!dew && g.isPointInPath(dew, m.x, m.y)); };
  const on = sm.filter(inN); if (on.length > 4) { const s = poly(on, false), lowest = on.reduce((a, q) => q[1] > a[1] ? q : a);
    if (b) { line(s, 58); line(s, 48, GOLD); line(s, 30, RED); for (let i = 1; i < 5; i++) { const q = on[Math.floor(on.length * (i / 5))]; dot(q[0], q[1], 6, GOLD); } for (const f of [.62, .8]) { const q = on[Math.floor((on.length - 1) * f)]; bell(q[0], q[1] + 24, .9); } bell(lowest[0], lowest[1] + 24, 1.25); }
    else { line(s, 27); line(s, 17, RED); bell(lowest[0] - 4, lowest[1] + 2, 1.15); } }
  place(ha[0], ha[1], hr, 1, 1, () => bigHead(K, h));
}

// ---------------------------------------------------------------- peacock
const BLUE = '#1F5FBF', BLUED = '#173F8C', TEAL = '#138A80', GREEN = '#2FA05A', GREEND = '#1F7047', LEG = '#B59A86';
function spot(x, y, a, s) { place(x, y, a, s, s, () => { fill(ell(0, 0, 27, 21), GOLD); fill(ell(2, 0, 19, 15), '#19A79A'); fill(ell(5, 0, 11, 11), BLUED); dot(9, -3, 3.6, '#9FD8FF'); }); }
function pLeg(a, f, far) { const an = [f.x - 6, f.y - 16], k = bik(a, an, 66, 66, 1), c = far ? '#8F7769' : LEG; shape([tube([[...a, 15], [...k, 8], [...an, 7]])], c, 4.4);
  place(f.x - 6, f.y - 8, (f.rot || 0) * .7, 1, 1, () => { const t = [tube([[0, -8, 7], [20, 2, 5.5], [38, 6, 3]]), tube([[0, -8, 7], [12, 4, 5], [20, 8, 3]]), tube([[0, -8, 7], [-18, 5, 3.5]])]; shape(t, c, 4); }); }
function peacock(p) { const fan = clamp(p.fan || 0), by = -172 + (p.by || 0), bx = p.bx || 0, h = p.head, ha = [h.x + bx, h.y + by], tl = p.tail || 0, R = p.rot || 0, B = (x, y) => [x * Math.cos(R) - y * Math.sin(R) + bx, by + x * Math.sin(R) + y * Math.cos(R)];
  if (fan > .08) { const c = B(-30, -6), N = 15, o = E.io(fan), feather = (i, len0, wid, col) => { const u = i / (N - 1), open = lerp(162, 378, u), a = lerp(176 + (u - .5) * 14, open, o) * RAD + tl * .0006, L0 = lerp(300, len0, o); place(c[0], c[1], a, 1, 1, () => { const q = blob([[0, -8], [L0 * .5, -wid * .55], [L0 * .86, -wid], [L0 + 14, 0], [L0 * .86, wid], [L0 * .5, wid * .55], [0, 8]]); shape(q, col, 4.6); ink([[30, 0], [L0 * .55, 0], [L0 * .78, 0]], 3, '#9BD37A', .2, .2); spot(L0 * .84, 0, 0, lerp(.8, 1.15, o) * wid / 40); }); };
    for (let i = 0; i < N; i++) feather(i, 345, 40, i % 2 ? GREEND : GREEN);
    for (let i = 0; i < N - 1; i++) feather(i + .5, 232, 31, i % 2 ? TEAL : '#1C9C6C'); }
  else { const s = tl * .5, T = blob([B(-40, -52), B(-130, -34), [bx - 260 - s * .5, by + 44], [bx - 385 - s, -54], [bx - 452 - s, -16], [bx - 370 - s, -6], [bx - 260 - s * .4, by + 92], B(-130, 52), B(-50, 40)]); shape(T, GREEN); inside(T, null, () => { fill(blob([B(-60, 24), [bx - 250, by + 84], [bx - 460 - s, -12], [bx - 300, 0], B(-70, 70)]), GREEND); });
    for (const k of [-1, 0, 1]) ink([B(-80, k * 24 - 4), [bx - 230 - s * .3, by + 40 + k * 22], [bx - 400 - s, -32 + k * 12]], 3.4, '#9BD37A', .2, .1);
    for (const [x, y, r] of [[-190, -2, .8], [-184, 48, .8], [-262, 46, .9], [-280, 88, .8], [-340, 100, .9], [-396, 134, .85]]) spot(bx + x - s * (-x / 420), Math.min(by + y, -26), 2.65, r); }
  const F = p.feet; pLeg(B(24, 34), F.f, 1); pLeg(B(-12, 38), F.n, 0);
  const body = blob([B(86, -26), B(46, -62), B(-24, -60), B(-86, -30), B(-92, 16), B(-44, 56), B(30, 62), B(80, 30)]), end = [ha[0] - 8, ha[1] + 14], n0 = B(52, -4), low = h.y > -80 ? 1 : 0;
  const neck = tube([[...n0, 48], [...mix(n0, end, .36).map((v, i) => v + (i ? 0 : 24 * (1 - low))), 27], [...mix(n0, end, .72).map((v, i) => v + (i ? 0 : -6)), 21], [...end, 27]]);
  under([body, neck]); fill(body, BLUE); fill(neck, BLUE);
  inside(body, neck, () => fill(blob([B(-100, 0), B(-20, 36), B(60, 30), B(90, 70), B(-80, 90)]), BLUED));
  const wing = blob([B(34, -26), B(-30, -42), B(-92, -20), B(-118, 16), B(-60, 20), B(-6, 26), B(34, 6)]); shape(wing, '#C79A6B', 4.6); inside(wing, null, () => { for (const [x, y] of [[-10, -26], [-46, -22], [-78, -10], [-26, -4], [-60, 2], [6, -6]]) ink([B(x - 12, y - 6), B(x + 2, y + 6), B(x + 16, y - 4)], 4, '#6E4A33'); fill(blob([B(-70, 8), B(-10, 12), B(30, -4), B(40, 40), B(-130, 40)]), '#2E5FA8'); }); ink([B(-92, 14), B(-40, 8), B(16, -2)], 3.6);
  place(ha[0], ha[1], h.rot || 0, 1, 1, () => {
    for (const [a, l, s] of [[-2.25, 56, .9], [-1.95, 66, 1], [-1.66, 70, 1.05], [-1.37, 62, .95], [-1.1, 52, .85]]) { const aa = a + (h.ear || 0) * .4, q = [-6 + Math.cos(aa) * (l + 30), -12 + Math.sin(aa) * (l + 30)]; ink([[-6, -28], mix([-6, -28], q, .5), q], 3.6); ball(q[0], q[1], 9.5 * s, TEAL, 3.4); dot(q[0], q[1], 3.8 * s, BLUED); }
    const o = clamp(h.open || 0); shape(blob([[34, 8], [54, 14 + o * 16], [80, 16 + o * 26], [56, 26 + o * 18], [32, 26]]), '#C9973F', 4.2); shape(blob([[30, -14], [58, -8], [86, 10 - o * 4], [60, 14], [34, 16]]), '#F2C25C', 4.4);
    const head = blob([[-6, -42], [28, -34], [46, -6], [40, 24], [14, 40], [-22, 36], [-42, 8], [-34, -28]]); shape(head, BLUE);
    fill(blob([[-6, -26], [22, -30], [44, -10], [26, -6], [0, -4]]), '#fff'); fill(blob([[-4, 18], [20, 22], [36, 18], [22, 33], [0, 30]]), '#fff'); fill(ell(30, 14, 8, 5), 'rgba(251,150,140,.6)');
    place(10, -6, 0, .82, .82, () => eye(0, 0, h.eye || {}, 1)); const br = h.brow || 0; if (br) ink([[-4, -32 - br], [12, -36 - br], [28, -30 - br * .6]], 4); });
}

// ---------------------------------------------------------------- the little mouse
const MF = '#B9AFC0', MS = '#998EA3', MB = '#EFE6E4', MP = '#F4A6A8';
function mEar(x, y, a, s, far) { place(x, y, a, s, s, () => { ball(0, -22, 28, far ? MS : MF, 4.6); fill(ell(2, -20, 18, 19), far ? '#D98C93' : MP); }); }
const paw = (x, y, c, a = 0) => shape(ell(x, y, 11, 7, a), c, 4);
function sweetBall(x, y) { ball(x, y, 19, '#F5A623', 4.4); fill(ell(x - 5, y - 6, 7, 5), '#FFD36B'); for (const [a, b] of [[6, -8], [9, 4], [-2, 7], [-10, 3], [1, -1]]) dot(x + a, y + b, 2.6, '#C77412'); }
function mouse(p) { const s = E.io(clamp(p.sit || 0)), h = p.head, by = p.by || 0, tl = p.tail || 0, F = p.feet;
  const c = [lerp(-8, -10, s), lerp(-46, -53, s) + by], R = lerp(-.08, -1.1, s) + (p.rot || 0), B = (x, y) => [c[0] + x * Math.cos(R) - y * Math.sin(R), c[1] + x * Math.sin(R) + y * Math.cos(R)], ha = [h.x + lerp(0, -30, s), h.y + by + lerp(0, -37, s)];
  const t0 = B(-44, 12), tail = tube([[...t0, 7], [t0[0] - 40, -10, 6], [t0[0] - 74, -16 - tl * .3, 4.5], [t0[0] - 80 - tl * .2, -50 - tl, 3]]); shape(tail, MP, 4.2);
  const leg = (a, f, col) => { shape(tube([[...a, 10], [f.x, f.y - 8, 6]]), col, 4.2); paw(f.x + 5, f.y - 6, MP); };
  if (s < .5) { leg(B(28, 14), F.ff, MS); leg(B(-22, 18), F.hf, MS); } else paw(16, -13, '#D98C93');
  mEar(ha[0] + 16, ha[1] - 22, .5 - (h.ear || 0) * .5, .92, 1);
  const body = blob([B(46, -8), B(30, -32), B(-8, -40), B(-44, -28), B(-54, 4), B(-36, 30), B(4, 34), B(36, 22)]), neck = tube([[...B(24, -4), 27], [ha[0] - 10, ha[1] + 14, 22]]);
  under([body, neck]); fill(body, MF); fill(neck, MF);
  inside(body, neck, () => fill(blob([B(-20, 24), B(20, 10), B(46, -16), B(60, 30), B(0, 50)]), MB));
  inside(body, null, () => { const q = [B(-30, -60), B(8, -60), B(10, -6), B(-6, 10), B(-30, 4), B(-44, -30)]; const cl = poly(q); fill(cl, RED); const e = curve([q[1], q[2], q[3], q[4], q[5]]); line(e, 18); line(e, 11, GOLD); const m = B(-14, -18); dot(m[0], m[1], 5.5, GOLD); });
  if (s < .5) { leg(B(22, 20), F.fn, MF); leg(B(-30, 16), F.hn, MF); }
  else { shape(blob([[-44, -40], [-14, -44], [2, -24], [-6, -8], [-40, -8], [-52, -22]].map(q => [q[0], q[1] + by * .3])), MF, 4.6); paw(8, -6, MP); }
  place(ha[0], ha[1], h.rot || 0, 1, 1, () => {
    const o = clamp(h.open || 0), head = blob([[-4, -34], [24, -26], [46, -8], [66, 4], [62, 16], [38, 24], [8, 34], [-24, 28], [-38, 2], [-28, -24]]); shape(head, MF);
    inside(head, null, () => fill(blob([[10, 14], [40, 8], [68, 12], [50, 34], [10, 40]]), MB));
    if (o > .02) { const m = blob([[52, 16], [34, 18], [40, 22 + o * 14], [50, 20 + o * 10]]); shape(m, '#7A2B35', 3.6); } else ink([[52, 16], [44, 22], [34, 19]], 3.8);
    shape(blob([[39, 19], [46, 20], [44, 28], [39, 27]]), '#fff', 2.8); ball(65, 6, 7.5, '#E8707C', 3.6); for (const [a, b] of [[-6, -8], [2, 3], [1, 14]]) ink([[46, 9 + b * .4], [66, 12 + a * .2 + b], [82, 10 + b * 1.7]], 2.4);
    fill(ell(24, 15, 9, 5), 'rgba(244,120,140,.4)'); place(16, -5, 0, .66, .66, () => eye(0, 0, h.eye || {})); const br = h.brow || 0; ink([[6, -27 - br], [17, -31 - br], [28, -25 - br * .6]], 3.4);
    mEar(-20, -20, -.35 + (h.ear || 0) * .7, 1.05); });
  const sh = [ha[0] - 4, ha[1] + 40];
  if (p.sweet > .5) { const q = [lerp(ha[0] + 62, ha[0] + 36, s), lerp(-19, ha[1] + 46, s)]; if (s > .5) { shape(tube([[...sh, 9], [q[0] - 12, q[1] + 14, 7]]), MS, 4); } sweetBall(q[0], q[1]); if (s > .5) { shape(tube([[sh[0] - 6, sh[1] + 4, 9], [q[0] - 20, q[1] + 12, 7]]), MF, 4); paw(q[0] - 12, q[1] + 11, MP, -.5); paw(q[0] + 10, q[1] + 15, MP, .3); } }
  else if (s > .5) { shape(tube([[...sh, 9], [sh[0] + 22, sh[1] + 14, 7]]), MF, 4); paw(sh[0] + 27, sh[1] + 16, MP, .4); }
}

// ---------------------------------------------------------------- walking, acting, the call
const foot = (d, off, S, st, lift) => { const q = d / S + off, f = q - Math.floor(q), h = st * S / 2; if (f < st) return { x: h - f * S, y: 0, rot: 0, down: 1 }; const u = (f - st) / (1 - st); return { x: lerp(-h, h, u - Math.sin(u * 6.283) / 6.283 * .6), y: -lift * Math.sin(Math.PI * u), rot: .9 * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (1 - u * .5), down: 0 }; };
const TIP = { hn: 0, fn: .25, hf: .5, ff: .75 };
// stride, share of the time on the ground, lift, order of the feet; stand = where the feet are when standing
const HEAD = (x, y, more) => ({ x, y, rot: 0, ear: 0, open: 0, brow: 0, eye: { ...EYE0 }, ...more });
const DEF = {
  calf: { draw: calf, gait: [130, .75, 34, TIP], stand: { fn: { x: 74, y: 0 }, ff: { x: 122, y: -8 }, hn: { x: -104, y: 0 }, hf: { x: -48, y: -8 } }, rest: { by: 0, bx: 0, rot: 0, tail: 0, lie: 0, head: HEAD(164, -100, { ear: -.05 }) }, shadow: [8, 185], breath: 1.6, ph: 0 },
  cow: { draw: p => big(KIND.cow, p), gait: [300, .68, 55, TIP], stand: { fn: { x: 178, y: 0 }, ff: { x: 250, y: -12 }, hn: { x: -240, y: 0 }, hf: { x: -168, y: -12 } }, rest: { by: 0, bx: 0, rot: 0, tail: 0, lie: 0, head: HEAD(350, -200) }, shadow: [0, 370], breath: 4, ph: 1.1 },
  nandi: { draw: p => big(KIND.nandi, p), size: 1, gait: [300, .68, 55, TIP], stand: { fn: { x: 178, y: 0 }, ff: { x: 250, y: -12 }, hn: { x: -240, y: 0 }, hf: { x: -168, y: -12 } }, rest: { by: -2, bx: 0, rot: 0, tail: 0, lie: 0, head: HEAD(366, -192, { eye: { ...EYE0, top: -.62 } }) }, shadow: [0, 390], breath: 4.5, ph: 2.3 },
  peacock: { draw: peacock, gait: [170, .62, 46, { n: 0, f: .5 }], stand: { n: { x: 4, y: 0 }, f: { x: 44, y: -6 } }, rest: { by: 0, bx: 0, rot: 0, tail: 0, fan: 0, head: HEAD(106, -156) }, shadow: [-90, 210], breath: 1.6, ph: .7 },
  mouse: { draw: mouse, gait: [56, .65, 12, TIP], stand: { fn: { x: 28, y: 0 }, ff: { x: 44, y: -4 }, hn: { x: -40, y: 0 }, hf: { x: -22, y: -4 } }, rest: { by: 0, rot: 0, tail: 0, sit: 0, sweet: 0, head: HEAD(46, -66) }, shadow: [-6, 75], breath: 1, ph: 1.9, ink: .82 } };
function feetAt(D, d, stand) { const [S, st, lift, off] = D.gait, o = {};
  for (const k in off) { const c = D.stand[k]; if (d === undefined) { o[k] = { ...c, rot: 0, down: 1 }; continue; } const f = foot(d, off[k], S, st, lift), x = c.x + f.x, y = c.y + f.y, v = E.io(clamp((stand || 0) * 1.6 - ((k[1] || k) === 'n' ? .6 : 0)));
    o[k] = { x: lerp(x, c.x, v), y: lerp(y, c.y, v) - .4 * lift * Math.sin(Math.PI * v) * Math.min(1, Math.abs(x - c.x) / 30), rot: f.rot * (1 - v), down: v === 0 ? f.down : v === 1 ? 1 : 0 }; }
  return o; }
function beast(name, keys, t, o = {}) { const D = DEF[name]; if (!D) throw new Error('no animal called ' + name); t = tw(t);
  const K = (keys && keys.length ? keys : [[0, {}]]).map(k => [k[0], V(D.rest, k[1] || {}), k[2], k[3]]);
  const at = u => { let p = K[0][1]; for (let i = 1; i < K.length; i++) { const [s, q, d = .35, e = 'snap'] = K[i]; if (u >= s) p = mixP(p, q, u >= s + d ? 1 : E[e]((u - s) / d)); } return V(p, {}); };
  const p = at(t), q = at(Math.max(0, t - .125)), ph = D.ph, size = o.size || 1, d = o.walk === undefined ? undefined : o.walk / size, going = d === undefined ? 0 : 1 - clamp(o.stand || 0);
  const lag = clamp((q.head.y - p.head.y) * .006 + (q.head.rot - p.head.rot) * 1.2, -.5, .5), fk = (t + ph * 1.7) % 3.7, flick = fk < .3 ? Math.sin(fk / .3 * 9.4) * .32 : 0;
  let shut = p.head.eye.shut; if (shut < .5 && (t + ph) % 3.3 < .11) shut = 1;
  const bob = going ? Math.sin(d / D.gait[0] * 12.566) : 0, br = osc(t, .34, D.breath, ph);
  p.head = V(p.head, { ear: p.head.ear - lag + osc(t, .31, .05, ph) + flick, eye: { shut }, y: p.head.y + bob * D.breath * 1.6 * going - br * .4, x: p.head.x + (name === 'peacock' ? bob * 10 * going : 0) });
  p.by += br + bob * D.breath * going; p.tail += osc(t, .55, name === 'mouse' ? 8 : 15, ph);
  p.feet = feetAt(D, d, o.stand);
  const x = o.x || 0, y = o.y || 0, sx = (o.flip ? -1 : 1) * size;
  if (o.shadow !== 0) fill(ell(x + D.shadow[0] * sx, y + 2, D.shadow[1] * size, D.shadow[1] * size * (name === 'mouse' ? .15 : .12)), 'rgba(48,74,36,.38)');
  place(x, y, 0, sx, size, () => { const w = L; if (D.ink) L *= D.ink; D.draw(p); L = w; });
  const feet = {}; for (const k in p.feet) feet[k] = { x: x + p.feet[k].x * sx, y: y + p.feet[k].y * size, down: p.feet[k].down };
  return { pose: p, feet }; }
const BEASTS = {}; for (const n in DEF) BEASTS[n] = { ...DEF[n], name: n };
return { BEASTS, beast };
})();

// ---- src-cartoon/11-props.js ----
// Graspable profiles in the prop's drawing coordinates. The cup matches the
// original HELD.cup silhouette. An orange is a circle with a decorative stem.
const GRIP_PROFILE = {
  cup: { body: [[-29,-52],[-29,-6],[-20,1],[0,4],[20,1],[29,-6],[29,-52]], rim: [-29,-52] },
  orange: { radius: 30 }
};
HELD.orange = () => {
  const r = GRIP_PROFILE.orange.radius;
  shape(ell(0, 0, r), '#F99923', 4);
  inside(ell(0, 0, r - 2), null, () => {
    fill(blob([[-32,0],[-18,17],[4,21],[23,15],[34,3],[20,36],[-22,38]]), '#DF6225');
    ink([[-18,-7],[-15,-13],[-8,-17]], 4, '#FFDD80', .7, .8);
  });
  shape(blob([[0,-28],[9,-40],[26,-40],[15,-29]]), '#61A241', 3);
  ink([[2,-24],[0,-30],[-4,-36]], 4, '#6C4221', .75, 1);
};
// ---- weapons held in the hand. Drawn at the palm, x along the thing; use `ia` for the angle on screen.
(() => {
const gold = '#F2B93A', lit = '#FFE08A', iron = '#5C5058', steel = '#DCE3EE', bronze = '#B0773A';
// mace: held low on the handle, the head at +x
HELD.mace = () => {
  shape(tube([[-58, 0, 10], [150, 0, 11]]), '#7E4F2C', 4.4); fill(tube([[-52, -4, 2.4], [144, -4, 2.4]]), '#B07A46');
  shape(ell(-64, 0, 13, 15), gold, 4); for (const x of [-34, 34]) shape(tube([[x, -12, 5], [x, 12, 5]]), gold, 3.4);
  shape(tube([[140, -18, 9], [140, 18, 9]]), gold, 4);
  const head = blob([[144, -20], [166, -50], [204, -60], [242, -48], [262, -18], [262, 18], [242, 48], [204, 60], [166, 50], [144, 20]]); shape(head, gold, 5);
  inside(head, null, () => { fill(blob([[130, 14], [200, 30], [280, 0], [280, 80], [130, 80]]), '#C98A1C'); for (const y of [-30, 0, 30]) line(curve([[140, y * .5], [202, y * 1.15], [272, y * .5]]), 5, '#8A5C14'); const b = curve([[204, -70], [214, 0], [204, 70]]); line(b, 19, iron); line(b, 11, '#A9781F'); for (const y of [-38, -13, 13, 38]) fill(ell(213 - y * y * .004, y, 4.6), lit); ink([[168, -36], [190, -48], [216, -50]], 6, lit, .2, .2); });
  line(head, 4);
  shape(tube([[258, 0, 13], [274, 0, 8], [290, 0, 1.5]]), gold, 4); };
// khanda: straight broad sword, grip at 0, blade to +x
HELD.sword = () => {
  shape(tube([[-34, 0, 9.5], [34, 0, 9.5]]), '#6E2B28', 4.2); for (const x of [-16, 0, 16]) ink([[x - 4, -8], [x + 4, 8]], 3.4, gold, .5, .5);
  shape(ell(-42, 0, 8, 16), gold, 4); shape(tube([[-48, 0, 5], [-66, 0, 1.5]]), gold, 3.4);
  const blade = poly([[40, -14], [190, -20], [224, -24], [256, -18], [272, 0], [256, 18], [224, 24], [190, 20], [40, 14]]); shape(blade, steel, 4.6);
  inside(blade, null, () => { fill(poly([[30, 1], [280, 1], [280, 40], [30, 40]]), '#B7C1D2'); ink([[52, 0], [240, 0]], 4, '#8390A8', .3, .3); ink([[60, -8], [150, -10], [230, -14]], 4, '#FFFFFF', .2, .2); });
  shape(blob([[32, -30], [44, -26], [48, -12], [66, 0], [48, 12], [44, 26], [32, 30], [36, 0]]), gold, 4); fill(ell(46, 0, 4.5), '#B01F3C'); };
// round shield seen from the front; give the arm tips: 0 so it covers the hand
HELD.shield = () => {
  shape(ell(0, 0, 95, 95), bronze, 5.5); const face = ell(0, 0, 76, 76); shape(face, '#6E3A2A', 3.6);
  inside(face, null, () => fill(ell(30, 34, 80, 80), '#5A2C20'));
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; shape(ell(Math.cos(a) * 85.5, Math.sin(a) * 85.5, 5.4), '#E2B36A', 2.6); }
  line(ell(0, 0, 52, 52), 8, bronze);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; shape(ell(Math.cos(a) * 52, Math.sin(a) * 52, 11), '#E2B36A', 3.2); }
  shape(ell(0, 0, 25, 25), bronze, 4.2); shape(ell(0, 0, 11, 11), '#E2B36A', 3); ink([[-62, -26], [-46, -50], [-18, -64]], 5, '#B5735A', .2, .2); };
// vajra: two-ended thunderbolt, held at its middle
HELD.vajra = () => {
  for (const s of [-1, 1]) place(0, 0, 0, s, 1, () => {
    for (const d of [-1, 1]) shape(tube([[34, d * 8, 7], [52, d * 30, 7.5], [76, d * 30, 6.5], [94, d * 8, 2.5]]), gold, 4);
    shape(tube([[30, 0, 8], [70, 0, 6.5], [98, 0, 1.2]]), lit, 4);
    shape(blob([[20, -18], [34, -16], [42, 0], [34, 16], [20, 18]]), gold, 4); });
  shape(tube([[-22, 0, 11], [0, 0, 8.5], [22, 0, 11]]), gold, 4.2); shape(ell(0, 0, 8, 12), '#3A7BD5', 3.2); ink([[-18, -5], [-8, -4]], 3, lit, .2, .2); };
})();

// ---- src-cartoon/people/krishna.js ----
CAST.krishna = { title: 'Little Krishna', prop: {}, gait: { step: .62, tau: 0.52, amp: 25, dip: 10, lift: 32, sway: 5 }, skin: { c: '#6F98DB', d: '#4F77BE' }, hair: { style: 'curls', c: '#171522', l: '#37344C' }, tops: ['peacock', 'bun'], marks: ['urdhva'], ear: 'hoop', face: {},
  lower: { kind: 'dhoti', c: '#FDC02F', fold: '#D9971C', hem: '#D99A2B' }, sash: { c: '#F05150', fold: '#B93238' }, wrist: ['#F6B62F'], ankle: '#F6B62F' };

// ---- src-cartoon/people/radha.js ----
// ---- young Radha: her own parts, then the person. Original design.
const RADHA_FLOWER = (x, y, r = 8) => { for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57; shape(ell(x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8, r * .66, r * .66), '#FFFDF4', 2.2); } for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57; fill(ell(x + Math.cos(a) * r * .6, y + Math.sin(a) * r * .6, r * .55), '#FFFDF4'); } fill(ell(x, y, r * .34), '#F2B63A'); };
// smooth hair with a centre parting and a soft wave over each temple
HAIRS.radha = {
  back({ X, k }) { shape([ell(X(-11 * k), -30, 112, 106), ell(X(-52 - 22 * k), 18, 52, 66)], HAIR, 3.2); },
  front({ X, F, k, P }) { const u = 6 * P, m = 92 * k;                        // m = where the parting meets the forehead
    const cap = blob([[X(-82 + F * .92), 14 + 46 * k], [X(-70 + F), 2 + 18 * k], [X(-72 + F), -14], [X(-61 + F), -34 + u], [X(-48 + F * .9 + m * .1), -55 + u], [X(m - 26), -68 + u], [X(m), -87 + u], [X(m + 18), -70 + u], [X(46 + F), -58 + u], [X(64 + F), -40 + u], [X(70 + F), -18], [X(76 + F), 4], [X(84 + F * .9), -18], [X(98 + F * .5), -68], [X(76), -116], [X(8), -138], [X(-66), -128], [X(-112), -80], [X(-120 + 10 * k), -18], [X(-104 + 24 * k), 26]]);
    shape(cap, HAIR, 2.4);
    ink([[X(m), -86 + u], [X(m * .8), -114 + u * .5], [X(m * .45 - 4), -134]], 4.2, SKD, .5, .2);
    for (const q of [[[m - 9, -90], [m - 46, -77], [-46 + F * .7, -52], [-76 + F * .6, -20]], [[m - 14, -106], [m - 62, -94], [-66 + F * .4, -62], [-96 + F * .5, -18]], [[m - 20, -122], [m - 72, -114], [-88 + F * .3, -82]], [[m + 10, -90], [44 + F, -76], [62 + F * .9, -50]], [[m * .8 + 10, -112], [58 + F * .7, -100], [86 + F * .6, -64]]]) ink(q.map(([a, b], i) => [X(a), b + (i < 2 ? u : 0)]), 3.2, HAIRL, .1, .1); } };
// jasmine, maang tikka along the parting, nose ring (all go over the front hair)
TOPS.radha = { front({ X, k, P, w, fy, c, h }) { const m = 92 * k, u = 6 * P;
    for (const [x, y, r] of [[-97 + 20 * k, -50, 9], [-108 + 18 * k, -27, 10], [-109 + 19 * k, -2, 9.5], [-103 + 22 * k, 21, 8.5]]) RADHA_FLOWER(X(x) + w * .04, y, r);
    const ty = -71 + fy * 1.3; ink([[X(m * .45 - 4), -134], [X(m * .8), -112 + u * .5], [X(m), ty - 8]], 6.5, GOLD, .8, .9);
    shape(ell(X(m), ty, 9.5 * (1 - .2 * k), 10), GOLD, 3.2); fill(ell(X(m), ty, 4), '#D9324B'); fill(ell(X(m), ty + 13, 3.4), '#FFF6DC');
    const nx = X(4 + c * 1.12 - 13 + 14 * (h?.expression?.profile || 0)), ny = 36 + fy * 1.7, r = ell(nx, ny, 4.2, 4.8); line(r, 5.6); line(r, 2.8, GOLD); } };
MARKS.radha = { over() { fill(ell(0, 5, 5.6, 6.6), '#C81E3A'); } };
EARS.radha = (x, y) => { shape(ell(x, y - 7, 6, 6), GOLD, 3); const p = blob([[x - 12, y + 13], [x - 8, y + 1], [x, y - 3], [x + 8, y + 1], [x + 12, y + 13], [x, y + 15]]); shape(p, GOLD, 3.2); for (const d of [-7, 0, 7]) fill(ell(x + d, y + 19, 3), GOLD); };
// the odhni and the braid: behind the body. Both hang on the side away from where she looks and never go under the ground
const RADHA_SIDE = R => clamp(((R.h.yaw ?? .6) + .2) * 4, -1, 1);
EXTRAS.radhaBehind = { behind(R) { const { Q, B, h, at, ta, w } = R, d = RADHA_SIDE(R), sw = R.sash, floor = (p, m) => [p[0], Math.min(p[1], -m)];
    // loose end of the odhni
    const lag = sw * .8 + w * .5, lift = Math.abs(lag) * .3, o = (u, v, dx = 0, dy = 0) => { const p = Q(-d * u, v); return floor([p[0] + dx, p[1] + dy], 30); };
    const a = o(10, .9), b = o(78, .62, lag * .12), c = o(92, .22, lag * .5, -lift * .3), m = o(138, -.04, lag * .8, -lift * .7), e = o(128, -.3, lag * 1.1 - d * 4, -lift);
    const S = tube([[...a, 22], [...b, 34], [...c, 27], [...m, 40], [...e, 30]], { flat1: 1 }); shape(S, '#FFBE45'); inside(S, null, () => { const z = S.hem; line(curve([z[0], [e[0], e[1] - 4], z[1]]), 30, '#FFE08A'); ink([a, [b[0] - d * 8, b[1]], [c[0] - d * 8, c[1]], [m[0] - d * 14, m[1]], [e[0] - d * 12, e[1]]], 4, '#E8902A', .2, .4); ink([b, [c[0] + d * 10, c[1]], [m[0] + d * 16, m[1]], [e[0] + d * 10, e[1]]], 3.6, '#E8902A', .1, .3); });
    const f = [Q(34, .97), Q(78, .72), floor(Q(84, .36), 24), floor([Q(92, .06)[0] + sw * .3, Q(92, .06)[1]], 24)]; shape(tube([[...f[0], 14], [...f[1], 20], [...f[2], 18], [...f[3], 22]], { flat1: 1 }), '#F7A62E');
    // the braid: from the nape, down the back, the tip swinging most
    const s = d, k = Math.abs(h.yaw || 0), n = headPoint(h, B, at, ta, -s * (38 + 30 * k), 44), pt = (u, v, z, up = 0) => { const p = Q(-d * u, v); return floor([p[0] + w * z + sw * z * .35, p[1] - (Math.abs(w) + Math.abs(sw) * .35) * z * z * .3 - up], 26); };
    const P = [n, pt(88, .98, .1), pt(134, .68, .35), pt(148, .38, .7), pt(172, .17, 1.15)], C = sample(P, false, 40), D = [0]; for (let i = 1; i < C.length; i++) D.push(D[i - 1] + len(sub(C[i], C[i - 1])));
    const total = D[D.length - 1], atD = x => { let i = 1; while (i < C.length - 1 && D[i] < x) i++; const q = C[i], p = C[i - 1]; return [q, Math.atan2(q[1] - p[1], q[0] - p[0])]; };
    const N = Math.max(6, Math.round(total / 30)), step = total / N, seg = [];
    for (let i = 0; i < N; i++) { const [p, t] = atD((i + .5) * step), r = lerp(30, 19, i / (N - 1)), side = i % 2 ? 1 : -1; seg.push({ p, t, r, side, path: ell(p[0] - Math.sin(t) * side * r * .2, p[1] + Math.cos(t) * side * r * .2, step * .82, r * .9, t + side * .42) }); }
    under(seg.map(q => q.path));
    for (let i = N - 1; i >= 0; i--) { const q = seg[i]; line(q.path, 3.4); fill(q.path, HAIR); place(q.p[0], q.p[1], q.t, 1, 1, () => ink([[-step * .42, q.side * q.r * .5], [step * .05, q.side * q.r * .22], [step * .4, -q.side * q.r * .2]], 4, HAIRL, .1, .2)); }
    // jasmine near the head, then the gold and red tie
    for (const [i, off] of [[2, -1], [3, 1], [4, -1]]) if (i < N - 2) { const q = seg[i]; RADHA_FLOWER(q.p[0] - Math.sin(q.t) * off * q.r * .45, q.p[1] + Math.cos(q.t) * off * q.r * .45, 9); }
    const [e1, t1] = atD(total); place(e1[0], e1[1], t1 - Math.PI / 2, 1, 1, () => { const tas = blob([[-10, 2], [10, 2], [20, 34], [7, 29], [0, 38], [-7, 29], [-20, 34]]); shape(tas, '#D9324B', 4); shape(tube([[-13, -3, 7], [0, 0, 8], [13, -3, 7]]), GOLD, 3.6); }); },
  // odhni over the far shoulder, and a small necklace
  chest(R) { const { Q } = R, band = tube([[...Q(27, 1.01), 11], [...Q(48, .89), 19], [...Q(46, .58), 17], [...Q(36, .24), 12]]); shape(band, '#FFB43A', 4.4); inside(band, null, () => { ink([Q(30, .99), Q(36, .8), Q(33, .55), Q(30, .26)], 9, '#FFE08A', .5, .5); ink([Q(52, .9), Q(52, .62), Q(42, .3)], 3.4, '#E8902A', .2, .2); });
    const z = curve([Q(-25, .99), Q(-15, .875), Q(0, .825), Q(15, .875), Q(24, .99)]); line(z, 10); line(z, 4.6, GOLD); const p = Q(0, .80); shape(ell(p[0], p[1], 8, 9), GOLD, 3.2); fill(ell(p[0], p[1], 3.4), '#D9324B'); } };
CAST.radha = { title: 'Little Radha', prop: { wide: .94, limb: .92, foot: .92 }, gait: { step: .50, tau: 0.55, amp: 14, dip: 5, lift: 22, lean: 5 }, skin: { c: '#F7C584', d: '#D5904F' }, hair: { style: 'radha', c: '#33201A', l: '#6E4634' }, tops: ['radha'], marks: ['radha'], ear: 'radha',
  face: { round: .45, eye: 1.02, lash: 2, brow: .72, browc: '#3A221A', nose: .85, lip: '#9C2838', blush: .42, blushc: '#EC7468', iris: ['#4A2614', '#7C4A22'] },
  upper: { kind: 'choli', c: '#1C8C8E', fold: '#136C70', band: '#F6B62F', sleeve: .55 }, lower: { kind: 'skirt', c: '#E65F86', fold: '#BC3F66', band: '#F6B62F', band2: '#FFE59A', belt: '#F6B62F', flare: 66, long: .1 },
  extras: ['radhaBehind'], wrist: ['#F6B62F', '#D9324B', '#F6B62F'], ankle: '#F6B62F' };

// ---- src-cartoon/people/balram.js ----
// ---- Balram, Krishna's elder brother: his own parts, then the person. Original design.
// short neat curls: a round cap with small curl bumps, ears left clear
HAIRS.balram = {
  back({ X, k, w }) { const cx = -10 * k, c = [ell(X(cx), -32, 112, 106)];
    for (const [x, y, r] of [[-106, -84, 27], [-122, -44, 27], [-122, -2, 27], [-108, 34, 26], [-84, 56, 22], [-72, -122, 27], [-30, -140, 27], [16, -142, 27], [60, -130, 27], [96, -100, 26], [112, -62, 25], [110, -24, 23], [98, 8, 19]]) c.push(ell(X(x + cx * (x < 0 ? 1.4 : .2)) + w * (x < -60 ? .2 : .06), y, r));
    shape(c, HAIR, 3.2); },
  front({ X, F, k, P }) { const u = 6 * P;
    const cap = blob([[X(-78 + F * .92), 24 + 10 * k], [X(-68 + F), -2], [X(-66 + F), -34], [X(-48 + F), -68 + u], [X(-20 + F), -82 + u], [X(12 + F), -86 + u], [X(44 + F), -76 + u], [X(64 + F), -52 + u], [X(72 + F), -20], [X(84 + F * .9), -20], [X(100 + F * .5), -68], [X(78), -116], [X(8), -136], [X(-68), -128], [X(-112), -82], [X(-118 + 10 * k), -22], [X(-102 + 28 * k), 18]]);
    const curls = [[X(-56 + F), -54 + u, 15], [X(-36 + F), -71 + u, 16], [X(-10 + F), -80 + u, 16], [X(18 + F), -80 + u, 16], [X(44 + F), -69 + u, 15], [X(61 + F * .97), -48 + u, 13]].map(([x, y, r]) => ell(x, y, r, r));
    const all = [cap, ...curls], round = poly([[X(-84 + F), -98 + u], [X(78 + F * .95), -98 + u], [X(84 + F * .9), 34], [X(-84 + F * .92), 40]]);
    inside(round, null, () => under(all, 2.6)); for (const q of all) fill(q, HAIR);                       // outline only round the face, so the curls stay one head of hair
    for (const [x, y, a] of [[-42, -64, .3], [-12, -76, -.2], [22, -76, .4], [-86, -56, 1.2], [-92, -18, 1.5], [-48, -126, -.3], [6, -132, .2], [56, -122, .7], [-88, -100, .9]]) place(X(x + F * (y > -90 ? .9 : .35)), y + (y > -90 ? u : 0), a, 1, 1, () => ink([[-11, 4], [-6, -6], [5, -7], [10, 2], [3, 7]], 3.2, HAIRL, .2, .2)); } };
// gold headband above the tilak, one white lily on its side
TOPS.balram = { front({ X, F, k, P, w }) { const u = 5 * P, pts = [[X(-113 + 8 * k), -56], [X(-84 + F * .3), -93 + u * .5], [X(-34 + F * .7), -112 + u], [X(10 + F * .9), -114 + u], [X(54 + F * .7), -105 + u], [X(96 + F * .4), -79]], p = curve(pts);
    line(p, 22); line(p, 13, GOLD); line(curve(pts.map(([x, y]) => [x, y - 2.5])), 3, '#FFE48A');
    const gx = X(10 + F * .9), gy = -114 + u; shape(ell(gx, gy, 10 * (1 - .2 * k), 11), GOLD, 3.2); fill(ell(gx, gy, 4.5), '#2F6FC4');
    const fx = X(-84 + F * .3), fy = -95 + u * .5;
    for (const a of [-2.5, -1.75, -1, -.2]) place(fx, fy, X(1) < 0 ? Math.PI - a : a, 1, 1, () => shape(blob([[0, -7], [18, -10], [34, 0], [18, 10], [0, 7]]), '#FFFDF4', 3.2));
    shape(ell(fx, fy, 9, 9), '#F7C63C', 3.2); } };
MARKS.balram = { over() { ink([[-9, -30], [-9, 4], [0, 15], [9, 4], [9, -30]], 5.8, '#fff', .9, .9); fill(tube([[0, -31, 3.2], [0, -10, 4.2], [0, 5, 2]]), '#E8413F'); } };
// one gold earring: only the near ear wears it
EARS.balram = (x, y, C, far) => { if (far) return; const r = ell(x, y, 12, 14); line(r, 14); line(r, 7, GOLD); };
EXTRAS.balramBits = {
  arm(R, a) { const p = mix(a.s, a.e, .66), t = Math.atan2(a.e[1] - a.s[1], a.e[0] - a.s[0]), r = 25.5 * R.m;
    place(p[0], p[1], t - Math.PI / 2, 1, 1, () => { shape(tube([[-r, -2, 7], [0, 4, 8.5], [r, -2, 7]]), GOLD, 3.8); fill(ell(0, 4, 4.5), '#2F6FC4'); }); },
  chest(R) { const { Q } = R, z = curve([Q(-25, .99), Q(-15, .85), Q(0, .80), Q(15, .85), Q(24, .99)]); line(z, 11); line(z, 5.4, GOLD); const p = Q(0, .765); shape(ell(p[0], p[1], 9, 10), GOLD, 3.2); fill(ell(p[0], p[1], 3.8), '#2F6FC4'); } };
// a small wooden plough on a pole: x along the fingers, so ia: -90 stands it upright
HELD.plough = () => { const wood = '#B9783C', light = '#DDA05A';
  shape(tube([[-135, 0, 10], [215, 0, 11]]), wood, 4.4); fill(tube([[-128, -4, 2.6], [206, -4, 2.6]]), light);
  shape(tube([[200, -2, 10], [216, -28, 9], [232, -42, 8]]), wood, 4.4);
  const beam = tube([[196, -6, 19], [238, 30, 25], [236, 78, 22], [204, 116, 13]]); shape(beam, wood, 4.6); ink([[212, 6], [228, 46], [216, 92]], 3.6, light, .2, .2);
  shape(blob([[224, 96], [198, 92], [164, 118], [138, 156], [186, 146], [216, 124]]), '#AEB7C4', 4.4); ink([[204, 108], [176, 128], [154, 148]], 3.4, '#E3E8EF', .2, .2);
  for (const x of [186, 200]) line(curve([[x, -13], [x, 13]]), 6, '#F3D9A0'); };
CAST.balram = { title: 'Young Balram', prop: { leg: 1.07, torso: 1.04, arm: 1.05, head: .99, hand: 1.04, wide: 1.13, limb: 1.1, foot: 1.06, scale: 1.05 }, gait: { step: .64, tau: 0.58, amp: 25, dip: 9, sway: 6, lean: 5, flex: 18 }, skin: { c: '#FFD8AC', d: '#D9955F' }, hair: { style: 'balram', c: '#3B2318', l: '#7A4C33' }, tops: ['balram'], marks: ['balram'], ear: 'balram',
  face: { w: 1.02, round: .3, eye: .95, brow: 1.4, browc: '#2E1B12', nose: 1.05, lip: '#93333C', blush: .3, blushc: '#EC7468', iris: ['#3E2414', '#74481F'] },
  lower: { kind: 'dhoti', c: '#3A82D6', fold: '#2660A8', hem: '#F6B62F' }, sash: { c: '#FFF6E2', fold: '#D9C39A' }, extras: ['balramBits'], wrist: ['#F6B62F'], ankle: '#F6B62F' };

// ---- src-cartoon/people/yashoda.js ----
// ---- Yashoda, Krishna's foster mother: her own parts, then the person. Original design.
const YASHODA_SIDE = h => clamp(((h.yaw ?? .6) + .2) * 4, -1, 1);
// smooth hair with a centre parting, a low bun at the nape, sindoor in the parting
HAIRS.yashoda = {
  back({ X, k, w }) { const bx = X(-84 - 14 * k) + w * .06, by = 74; shape([ell(X(-11 * k), -30, 110, 104), ell(X(-50 - 22 * k), 20, 54, 62)], HAIR, 3.2); shape(ell(bx, by, 46, 40), HAIR, 4);
    for (const r of [28, 15]) ink([[bx - r, by], [bx - r * .5, by - r * .7], [bx + r * .6, by - r * .6], [bx + r, by + r * .1]], 3.4, HAIRL, .2, .2); },
  front({ X, F, k, P }) { const u = 6 * P, m = 92 * k;
    const cap = blob([[X(-82 + F * .92), 18 + 40 * k], [X(-70 + F), 4 + 14 * k], [X(-71 + F), -16], [X(-60 + F), -38 + u], [X(-42 + F * .9 + m * .1), -60 + u], [X(m - 22), -73 + u], [X(m), -86 + u], [X(m + 16), -74 + u], [X(46 + F), -62 + u], [X(63 + F), -42 + u], [X(70 + F), -18], [X(78 + F), 6], [X(88 + F * .9), -18], [X(100 + F * .5), -68], [X(76), -118], [X(8), -140], [X(-66), -130], [X(-114), -80], [X(-120 + 10 * k), -18], [X(-102 + 24 * k), 28]]);
    shape(cap, HAIR, 2.4);
    for (const q of [[[m - 10, -92], [m - 46, -78], [-48 + F * .7, -54], [-74 + F * .6, -22]], [[m - 14, -108], [m - 62, -96], [-68 + F * .4, -64], [-94 + F * .5, -16]], [[m + 10, -92], [44 + F, -78], [62 + F * .9, -50]], [[m * .8 + 10, -112], [58 + F * .7, -100], [86 + F * .6, -64]]]) ink(q.map(([a, b], i) => [X(a), b + (i < 2 ? u : 0)]), 3.2, HAIRL, .1, .1);
    ink([[X(m), -87 + u], [X(m * .86), -102 + u * .7], [X(m * .66), -118 + u * .5]], 7, '#D5233A', .8, .3); } };
// the sari end over the head: a soft hood behind, a bordered edge round the hair. It never crosses the face
TOPS.yashoda = {
  back({ X, k, w }) { const dx = -14 * k, lag = w * .3, hood = blob([[X(dx), -170], [X(100 + dx), -140], [X(134 + 8 * k), -40], [X(128 + 12 * k), 70], [X(142), 150], [X(30), 168], [X(-70 + dx), 176], [X(-164 + dx) + lag, 160], [X(-140 + dx) + lag * .5, 70], [X(-146 + dx), -40], [X(-108 + dx), -136]]);
    shape(hood, '#D99A22'); inside(hood, null, () => { ink([[X(-126 + dx), -30], [X(-122 + dx) + lag * .5, 66], [X(-138 + dx) + lag, 154]], 6, '#B8761A', .2, .4); ink([[X(116), -20], [X(112), 70], [X(128), 146]], 5, '#B8761A', .2, .4); }); },
  front({ X, F, k, P, w, fy, c, h }) { const u = 5 * P, f = F * .55, m = 92 * k, n = -10 * k;
    const outer = [[X(-136 + n) + w * .14, 84], [X(-159 + n) + w * .05, -6], [X(-142 + n), -108], [X(-86 + n * .5), -166 + u], [X(2), -186 + u], [X(84 + f * .4), -168 + u], [X(130 + f * .5), -108], [X(139 + f * .6), -30], [X(128 + f * .7), 42], [X(114 + f * .7), 70]];
    const inner = [[X(104 + f * .8), 30], [X(106 + f * .8), -34], [X(92 + f * .8), -92], [X(56 + f), -120 + u], [X(m * .7), -124 + u], [X(-46 + f * .6), -124 + u], [X(-94 + n), -90], [X(-113 + n), -30], [X(-111 + n), 26], [X(-108 + n) + w * .1, 72]];
    const veil = blob([...outer, ...inner]); shape(veil, '#E9AB2B', 4.6);
    const edge = curve(inner.slice().reverse()); inside(veil, null, () => { line(edge, 27, '#9C2A45'); line(edge, 7, '#FFD66B'); for (const [a, b] of [[[-136, -30], [-118, -116]], [[-60, -170], [30, -174]], [[-142, 8], [-128, 66]]]) ink([[X(a[0] + n), a[1]], [X((a[0] + b[0]) / 2 - 8), (a[1] + b[1]) / 2 - 6], [X(b[0]), b[1]]], 4, '#C4861B', .2, .2); });
    line(veil, 4.2);
    const nx = X(4 + c * 1.12 - 13 + 14 * (h?.expression?.profile || 0)), ny = 37 + fy * 1.7, r = ell(nx, ny, 4.4, 5); line(r, 5.8); line(r, 3, GOLD); fill(ell(nx, ny - 5, 3), '#FFF6DC'); } };
MARKS.yashoda = { over() { fill(ell(0, 6, 8.4, 9), '#C81E3A'); } };
EARS.yashoda = (x, y) => { shape(ell(x, y - 7, 6, 6), GOLD, 3); const p = blob([[x - 12, y + 13], [x - 8, y + 1], [x, y - 3], [x + 8, y + 1], [x + 12, y + 13], [x, y + 16]]); shape(p, GOLD, 3.2); for (const d of [-6, 6]) fill(ell(x + d, y + 20, 3.2), GOLD); };
// the loose end falling down the back, and the sari drawn across the blouse
EXTRAS.yashodaSari = {
  // it hangs from the shoulder by its own weight; what reaches the ground lies on it
  behind(R) { const { Q, w } = R, d = YASHODA_SIDE(R.h), sw = R.sash, low = R.G.legN.sit ? .35 : 1, lag = (sw * .7 + w * .5) * low, lift = Math.abs(lag) * .3;
    const a = Q(-d * 24, 1.04), b = Q(-d * 64, .8), hang = (dx, dy) => { const y = b[1] + dy, over = Math.max(0, y + 34); return [b[0] + dx - d * over * .3, y - over]; };
    const c = hang(-d * 22 + lag * .3, 112 - lift * .2), m = hang(-d * 34 + lag * .7, 220 - lift * .7), e = hang(-d * 32 + lag * 1.15, 318 - lift * 1.4);
    const S = tube([[...a, 26], [...b, 36], [...c, 36], [...m, 37], [...e, 38]], { flat1: 1 }); shape(S, '#D99A22');
    inside(S, null, () => { const z = S.hem, back = [Math.cos(S.dir), Math.sin(S.dir)], up = n => curve([z[0], mix(...z, .5), z[1]].map(p => p.map((v, i) => v - back[i] * n))); line(up(2), 36, '#9C2A45'); line(up(24), 6, '#FFD66B'); ink([b, [c[0] - d * 8, c[1]], [m[0] - d * 10, m[1]], [e[0] - d * 12, e[1]]], 4.4, '#B8761A', .2, .4); ink([b, [c[0] + d * 14, c[1]], [m[0] + d * 14, m[1]], [e[0] + d * 12, e[1]]], 4, '#B8761A', .1, .3); }); },
  chest(R) { const { Q } = R, d = YASHODA_SIDE(R.h) < 0 ? -1 : 1, q = (u, v) => Q(d * u, v);
    inside(R.torso, null, () => { const s = blob([q(96, .34), q(30, .50), q(-16, .74), q(-34, 1.08), q(-96, 1.1), q(-92, .66), q(-44, .34), q(10, .12), q(96, .02)]); shape(s, '#E9AB2B', 4.4);
      inside(s, null, () => { const e = curve([q(96, .34), q(30, .50), q(-16, .74), q(-34, 1.08)]); line(e, 30, '#9C2A45'); line(e, 7, '#FFD66B'); ink([q(-62, .96), q(-48, .62), q(-6, .38), q(56, .22)], 4.2, '#B8761A', .2, .3); ink([q(-80, .84), q(-66, .52), q(-30, .28), q(20, .12)], 3.8, '#B8761A', .2, .3); }); });
    const z = curve([Q(-26, .99), Q(-16, .86), Q(0, .815), Q(16, .86), Q(25, .99)]); line(z, 10); line(z, 4.6, GOLD); const p = Q(0, .785); shape(ell(p[0], p[1], 8, 9), GOLD, 3.2); fill(ell(p[0], p[1], 3.4), '#C81E3A'); } };
CAST.yashoda = { title: 'Yashoda', prop: { leg: 1.3, torso: 1.1, arm: 1.16, head: .94, hand: 1.04, wide: 1, limb: .94, foot: .95, neck: 8 }, gait: { step: .48, tau: 0.62, amp: 12, dip: 5, lift: 18, lean: 7, sway: 4 }, skin: { c: '#DFA067', d: '#AE6E3D' }, hair: { style: 'yashoda', c: '#24191A', l: '#57393A' }, tops: ['yashoda'], marks: ['yashoda'], ear: 'yashoda',
  face: { round: .6, eye: .9, lash: 1, brow: .72, browc: '#2C1A16', nose: 1.08, lip: '#96283A', blush: .34, blushc: '#D9604F', iris: ['#3E2010', '#6E3E1C'] },
  upper: { kind: 'choli', c: '#E4532D', fold: '#B93A1E', band: '#FFD66B', sleeve: .62 }, lower: { kind: 'skirt', c: '#9C2A45', fold: '#781C35', band: '#E9AB2B', band2: '#FFD66B', belt: '#E9AB2B', flare: 34, long: .04, pleats: 5 },
  extras: ['yashodaSari'], wrist: ['#F6B62F', '#D9324B', '#F6B62F'], ankle: '#F6B62F' };

// ---- src-cartoon/people/shiva.js ----
// ---- Shiva: his own parts, then the person. Original design.
// HELD.trishul: the tip is at +x, held at its middle, held upright with:
// ['stand', { armF: { w: [176,-530], aw: 1, abs: 0, roll: 0, hand: H.hold, dir: 1, top: 1, item: 'trishul', ia: -90 } }]
HAIRS.shiva = {
  back({ X, k, w }) { const t = (x, y) => [X(x) + w * .5, y];
    shape([ell(X(-12 * k), -30, 110, 105), ell(X(-56 - 16 * k), 20, 50, 66),
      ...[[[-78, -20], [-112, 50], [-112, 130], 24], [[-60, 30], [-84, 90], [-76, 150], 20], [[78, -20], [102, 46], [104, 120], 21], [[64, 30], [72, 90], [64, 136], 16]].map(([a, b, c, r]) => lock([X(a[0]), a[1]], [X(b[0]) + w * .25, b[1]], t(c[0], c[1]), r))], HAIR, 3.2);
    for (const q of [[[-88, -10], [-104, 50], [-108, 112]], [[86, -10], [98, 46], [100, 104]]]) ink(q.map(([a, b], i) => [X(a) + w * .2 * i, b]), 3.4, HAIRL, .1, .2); },
  front({ X, F, k, P, h }) { const u = 5 * P, m = 92 * k, side = h?.expression?.profile || 0;
    const cap = blob([[X(-80 + F * .92), 12 + 44 * k - 47 * side], [X(-70 + F), -4 + 16 * k - 17 * side], [X(-68 + F), -44], [X(-52 + F), -76 + u], [X(m * .5 - 26), -92 + u], [X(m * .6), -96 + u], [X(m * .5 + 28), -92 + u], [X(52 + F), -74 + u], [X(70 + F), -40], [X(78 + F), 0], [X(86 + F * .9), -22], [X(98 + F * .5), -68], [X(74), -116], [X(8), -138], [X(-66), -128], [X(-110), -80], [X(-118 + 10 * k), -18], [X(-102 + 24 * k), 24]]);
    shape(cap, HAIR, 2.6);
    for (const q of [[[-62, -34], [-74, -84], [-34, -124]], [[-30, -80], [-40, -112], [-12, -132]], [[m * .6, -98], [m * .3 - 4, -116], [0, -132]], [[36, -86], [34, -112], [14, -132]], [[64, -56], [70, -96], [42, -122]]]) ink(q.map(([a, b], i) => [X(a + F * (i ? .2 : .8)), b]), 3.4, HAIRL, .1, .1); } };
// the high knot of matted hair, the crescent moon and the little Ganga
TOPS.shiva = { front({ X, k, w }) { const b = X(-16 * k);
    // water: from the crown of the knot, falling on the far side
    const W0 = [[b + 4, -214], [b + X(30) + w * .1, -252], [b + X(72) + w * .3, -234], [b + X(92) + w * .55, -190], [b + X(96) + w * .8, -148]];
    const stream = tube(W0.map((p, i) => [...p, [6, 8, 9, 8, 4][i]])); shape(stream, '#A9DEFB', 3.6); ink(W0.slice(0, 4), 3.4, '#FFFFFF', .2, .2);
    for (const [x, y, r] of [[102, -122, 6], [84, -108, 4]]) shape(ell(b + X(x) + w * .9, y, r, r * 1.25), '#A9DEFB', 3);
    const knot = [ell(b, -142, 58, 30), ell(b - 3, -176, 44, 26), ell(b + 2, -204, 28, 20)]; shape(knot, HAIR, 4.4);
    for (const q of [[[-46, -146], [0, -130], [46, -148]], [[-36, -178], [0, -163], [36, -180]], [[-22, -204], [0, -194], [22, -208]]]) ink(q.map(([a, c]) => [b + a, c]), 4, HAIRL, .2, .2);
    const band = tube([[b - 50, -130, 7], [b, -119, 8.5], [b + 50, -130, 7]]); shape(band, '#8A4A26', 3.6); for (const x of [-32, -10, 12, 34]) shape(ell(b + x, -122 - Math.abs(x) * .1, 8), '#A2572B', 2.6);
    place(b - X(54), -176, -.35 * X(1), X(1), 1, () => { const moon = new Path2D(); moon.moveTo(6, -38); moon.bezierCurveTo(-36, -30, -38, 24, 4, 32); moon.bezierCurveTo(-14, 14, -16, -18, 6, -38); moon.closePath(); shape(moon, '#FFF6C8', 4.2); }); } };
MARKS.shiva = { over() { for (const y of [-15, -25.5, -36]) { ink([[-40, y + 4], [-20, y], [0, y - 1], [20, y], [40, y + 4]], 5.6, '#FFFFFF', .35, .35); }
    const eye = blob([[0, -44], [8, -27], [0, -7], [-8, -27]]); shape(eye, '#A9C2E4', 3); ink([[0, -38], [1.6, -26], [0, -13]], 3.2, INK, .3, .3); fill(ell(0, 0, 3.6), '#D9574A'); } };
EARS.shiva = (x, y) => { const r = ell(x, y + 5, 10, 11); line(r, 11); line(r, 5.6, '#F6B62F'); };
EXTRAS.shivaBeads = (pts, r) => { const c = sample(pts, false, 20); let d = 0, last = c[0]; const out = [c[0]]; for (const p of c) { d += len(sub(p, last)); last = p; if (d >= r * 1.85) { out.push(p); d = 0; } } under(out.map(p => ell(p[0], p[1], r)), 3); for (const p of out) { fill(ell(p[0], p[1], r), '#8E4522'); fill(ell(p[0] - r * .3, p[1] - r * .3, r * .3), '#C4763F'); } };
const SHIVA = { blue: 0, snake: 1 };
EXTRAS.shiva = {
  behind(R) { const { B, h, at, ta, Q, w } = R, lag = w * .6 + R.sash * .25;
    const a = headPoint(h, B, at, ta, -70, 30), b = headPoint(h, B, at, ta, 70, 30), f = p => [p[0], Math.min(p[1], -30)];
    const m = blob([a, b, f(Q(62, .86)), f([Q(56, .60)[0] + lag, Q(56, .60)[1]]), f([Q(24, .70)[0] + lag, Q(24, .70)[1]]), f([Q(-30, .62)[0] + lag, Q(-30, .62)[1]]), f([Q(-70, .68)[0] + lag, Q(-70, .68)[1]]), f(Q(-66, .90))]); shape(m, HAIR, 4); },
  chest(R) { const { Q, C } = R, bead = EXTRAS.shivaBeads;
    // the blue throat: SHIVA.blue 0..1 (the neck only, darkest in the middle)
    if (SHIVA.blue > 0) { const N = R.N, a = R.at, w = Math.sqrt(R.B.wide), nk = tube([[N[0], N[1] + 8, 33 * w], [lerp(N[0], a[0], .45), lerp(N[1], a[1], .45), 29 * w]]); g.save(); g.globalAlpha *= SHIVA.blue; shape(nk, '#3E63C9'); inside(nk, null, () => { fill(ell(lerp(N[0], a[0], .22), lerp(N[1], a[1], .22), 25 * w, 42), '#27429E'); }); g.restore(); }
    inside(R.torso, null, () => { ink([Q(-44, .72), Q(-26, .66), Q(-6, .69)], 3.6, SKD, .2, .2); ink([Q(6, .69), Q(26, .66), Q(44, .72)], 3.6, SKD, .2, .2); ink([Q(0, .40), Q(1, .34)], 3.6, SKD); });
    // two matted locks resting on the shoulders
    for (const [s, v0] of [[-1, .70], [1, .76]]) { const up = clamp((Q(0, .56)[1] - (s < 0 ? R.A.armN : R.A.armF).e[1]) / 50), v = lerp(v0, .94, up), T = tube([[...Q(s * 34, 1.12), 11], [...Q(s * 52, .98), 11], [...Q(s * 50, lerp(.86, .96, up)), 8], [Q(s * 55, v)[0] + R.w * .3, Q(s * 55, v)[1], 3]]); shape(T, HAIR, 3.2); }
    bead([Q(-24, 1.0), Q(-17, .75), Q(0, .65), Q(17, .75), Q(24, 1.0)], 6.4); const p = Q(0, .625); shape(ell(p[0], p[1], 11, 12.5), '#8E4522', 3.6); ink([[p[0] - 5, p[1] - 4], [p[0], p[1] + 8]], 2.6); ink([[p[0] + 5, p[1] - 4], [p[0], p[1] + 8]], 2.6); },
  arm(R, a) { const m = R.m, d = sub(a.e, a.s), l = len(d) || 1, n = [-d[1] / l, d[0] / l], q = mix(a.s, a.e, .66), r = 25 * m; EXTRAS.shivaBeads([[q[0] - n[0] * r, q[1] - n[1] * r], [q[0] + d[0] / l * 6, q[1] + d[1] / l * 6], [q[0] + n[0] * r, q[1] + n[1] * r]], 6);
    if (a.side === 1 && SHIVA.snake) this.cobra(R); },   // over the near shoulder, under that hand
  // the cobra: one loop round the base of the neck, its head raised beside the near shoulder
  cobra(R) { const { Q, w } = R, G0 = '#2F9A72', sway = w * .15;
    const body = tube([[...Q(36, 1.02), 6], [...Q(30, .91), 10], [...Q(12, .85), 12], [...Q(-10, .85), 12], [...Q(-32, .92), 12], [...Q(-46, 1.03), 12], [Q(-66, 1.09)[0] + sway, Q(-66, 1.09)[1], 11]]);
    shape(body, G0, 4.4); inside(body, null, () => { line(curve([Q(30, .885), Q(12, .825), Q(-10, .825), Q(-30, .895), Q(-42, 1.0)]), 8, '#E9D98C'); });
    const n = Q(-66, 1.09), hx = n[0] + sway - 8, hy = n[1] - 34;
    const hood = blob([[hx - 2, hy - 30], [hx + 21, hy - 18], [hx + 24, hy + 6], [hx + 12, hy + 30], [n[0] + sway + 8, n[1] + 4], [n[0] + sway - 14, n[1] + 2], [hx - 16, hy + 26], [hx - 25, hy + 2], [hx - 20, hy - 20]]); shape(hood, G0, 4.4);
    fill(blob([[hx, hy + 2], [hx + 12, hy + 18], [hx + 4, hy + 40], [hx - 6, hy + 40], [hx - 12, hy + 18]]), '#E9D98C');
    for (const x of [-9, 9]) { shape(ell(hx + x, hy - 10, 6.4, 7), '#FFFEFA', 2.4); fill(ell(hx + x + 1, hy - 9, 3.6, 4.2), INK); fill(ell(hx + x + 2.4, hy - 11, 1.4), '#fff'); }
    ink([[hx - 8, hy + 4], [hx, hy + 8], [hx + 8, hy + 4]], 3, INK, .2, .2); ink([[hx, hy + 8], [hx + 1, hy + 16], [hx - 3, hy + 22]], 3, '#D9324B', .6, .3); },
  last(R) { for (const a of [R.A.armN, R.A.armF]) { const d = sub(a.w, a.e), l = len(d) || 1, c = d[0] / l, s = d[1] / l, q = [a.w[0] - c * 11, a.w[1] - s * 11], r = 17 * a.hs; EXTRAS.shivaBeads([[q[0] + s * r, q[1] - c * r], [q[0] + c * 5, q[1] + s * 5], [q[0] - s * r, q[1] + c * r]], 5.6); } } };
// tiger skin wrapped round the hips to the knees: one cloth stretched round the waist and both knees
LOWERS.shiva = {
  stripe(a, b, c, wd = 15) { ink([a, b, c], wd, '#4A2714', 1, .05); },
  far() {},
  near(R) { const { Q, G, m } = R, L2 = [G.legN, G.legF]; shin(R, G.legF); shin(R, G.legN);
    const z = [[...Q(-55, .16), 9], [...Q(55, .16), 9], [...Q(-58, -.02), 14 * m], [...Q(58, -.02), 14 * m]];
    for (const q of L2) z.push([...mix(q.h, q.k, .55), 46 * m], [...mix(q.h, q.k, .97), 39 * m]);
    if (L2.some(q => q.sit)) for (const q of L2) z.push([...mix(q.k, q.a, .1), 36 * m]);
    const T = wrapC(z); shape(T, '#EBA23A');
    inside(T, null, () => { for (const [q, s] of [[G.legN, -1], [G.legF, 1]]) { const at = legAt(q);
        for (const t of [.20, .48, .76]) { const u = t + (s > 0 ? .13 : 0); this.stripe(at(u, -s * 66), at(u + .09, -s * 38), at(u + .07, -s * (u > .5 && u < .7 ? 4 : 16))); }
        if (!q.sit) line(curve([at(1.12, -70), at(1.19, 0), at(1.12, 70)]), 22, '#F7D589'); }
      this.stripe(Q(-30, .12), Q(-22, .03), Q(-8, -.05), 12); this.stripe(Q(34, .12), Q(24, .04), Q(12, -.02), 12);
      if (!L2.some(q => q.sit)) { const a = Q(14, .05), b = mix(G.legN.k, G.legF.k, .62); ink([a, mix(a, b, .5), [b[0], b[1] + 30]], 4.4, '#9A5A1C', .2, .5); } }); },
  front() {} };
HELD.trishul = () => { const gold = '#F2B93A', steel = '#DCE3EE';
  shape(tube([[-340, 0, 8.5], [205, 0, 9]]), '#A8672F', 4.4); fill(tube([[-335, -3.4, 2], [200, -3.4, 2]]), '#D9984E'); shape(ell(-338, 0, 13, 11), gold, 4);
  const side = s => tube([[222, s * 6, 10], [228, s * 40, 11], [256, s * 56, 10], [292, s * 52, 8], [322, s * 58, 1.5]]);
  shape([side(-1), side(1), blob([[212, -10], [262, -9], [288, -19], [350, 0], [288, 19], [262, 9], [212, 10]])], steel, 4.4); ink([[230, 0], [340, 0]], 3.2, '#8E9AB0', .3, .3);
  for (const x of [208, 224]) shape(tube([[x, -16, 6.5], [x, 16, 6.5]]), gold, 3.8);
  // the damaru, tied under the head
  ink([[198, 6], [176, 34], [160, 40]], 4.6, '#D9324B', .7, .7);
  place(138, 44, -.25, 1, 1, () => { const d = poly([[-28, -24], [-22, -26], [0, -8], [22, -26], [28, -24], [28, 24], [22, 26], [0, 8], [-22, 26], [-28, 24]]); shape(d, '#A33A24', 4.4); for (const x of [-25, 25]) { shape(ell(x, 0, 7, 25), '#F6E7C6', 3.6); } shape(tube([[0, -10, 5], [0, 10, 5]]), gold, 3); ink([[0, 8], [8, 30], [2, 46]], 3, INK, .6, .6); shape(ell(2, 48, 6), gold, 2.6); }); };
CAST.shiva = { title: 'Shiva', prop: { leg: 1.36, torso: 1.22, arm: 1.27, head: .93, hand: 1.12, wide: 1.38, limb: 1.2, foot: 1.14, neck: 15 }, gait: { step: .60, tau: 0.70, amp: 15, dip: 5, lean: 2, lift: 26 },
  skin: { c: '#B9CFEE', d: '#7F9CCB' }, hair: { style: 'shiva', c: '#3A2418', l: '#7A5236' }, tops: ['shiva'], marks: ['shiva'], ear: 'shiva',
  face: { w: 1.02, h: 1.17, eye: .72, ey: 0, lash: 0, brow: 1.5, browc: '#2E1C12', nose: 1.5, lip: '#59324A', blush: .1, blushc: '#A77BC4', iris: ['#3A2A20', '#6A4A30'] },
  lower: { kind: 'shiva', belt: '#8A4A26' }, extras: ['shiva'] };

// ---- src-cartoon/people/parvati.js ----
// ---- Parvati: her own parts, then the person. Original design.
HAIRS.parvati = {
  back({ X, k }) { shape([ell(X(-11 * k), -30, 112, 106), ell(X(-54 - 18 * k), 22, 52, 68), ell(X(56 - 30 * k), 20, 44, 62)], HAIR, 3.2); },
  front({ X, F, k, P }) { const u = 6 * P, m = 92 * k;
    const cap = blob([[X(-84 + F * .92), 40 + 30 * k], [X(-70 + F), 20 + 10 * k], [X(-72 + F), -18], [X(-58 + F), -48 + u], [X(m - 38), -74 + u], [X(m), -84 + u], [X(m + 34), -74 + u], [X(58 + F), -50 + u], [X(71 + F), -18], [X(78 + F), 18], [X(90 + F * .8), 0], [X(100 + F * .5), -64], [X(76), -116], [X(8), -138], [X(-66), -128], [X(-112), -80], [X(-122 + 10 * k), -16], [X(-108 + 26 * k), 42]]);
    shape(cap, HAIR, 2.4);
    for (const q of [[[m - 8, -88], [m - 48, -76], [-52 + F * .7, -46], [-70 + F * .8, 6]], [[m - 16, -108], [m - 68, -92], [-82 + F * .4, -48], [-92 + F * .6, 10]], [[m + 10, -88], [46 + F, -72], [64 + F * .9, -40], [74 + F * .9, 4]], [[m * .8 + 8, -112], [58 + F * .7, -98], [84 + F * .6, -60]]]) ink(q.map(([a, b], i) => [X(a), b + (i < 2 ? u : 0)]), 3.2, HAIRL, .1, .1); } };
// small gold crown, a string of flowers, the tikka on the parting, a nose stud
TOPS.parvati = { front({ X, k, w, fy, c, h }) { const m = 92 * k, u = 6 * fy / 12, gold = '#F6B62F';
    const cx = X(m * .45);
    place(cx, -124, 0, 1 - .14 * k, 1, () => { const cr0 = poly([[-48, 8], [-52, -22], [-30, -10], [-20, -40], [-7, -22], [0, -54], [7, -22], [20, -40], [30, -10], [52, -22], [48, 8], [0, 16]]); shape(cr0, gold, 4.4); for (const [x, y] of [[-52, -24], [-20, -42], [0, -56], [20, -42], [52, -24]]) shape(ell(x, y, 5.4), '#FFE08A', 2.6); line(curve([[-46, -2], [0, 6], [46, -2]]), 4); shape(ell(0, -10, 8, 10), '#C81E3A', 3); for (const x of [-27, 27]) shape(ell(x, -4, 4.6), '#1F8A52', 2.4); });
    for (const [x, y, r] of [[-96, -62, 11], [-108, -40, 12], [-113, -15, 11], [-111, 9, 10]]) RADHA_FLOWER(X(x + 22 * k) + w * .04, y, r);
    const ty = -68 + fy * 1.3; ink([[cx, -110], [X(m * .75), -92 + u], [X(m * .94), ty - 8]], 6, gold, .8, .9);
    shape(blob([[X(m * .94), ty - 10], [X(m * .94) + 8, ty + 1], [X(m * .94), ty + 8], [X(m * .94) - 8, ty + 1]]), gold, 3); fill(ell(X(m * .94), ty, 3.6), '#C81E3A');
    const nx = X(4 + c * 1.12 - 13 + 14 * (h?.expression?.profile || 0)), ny = 36 + fy * 1.7; shape(ell(nx, ny, 3.6), gold, 2.4); } };
MARKS.parvati = { over() { fill(ell(0, 9, 7, 7.4), '#B8132F'); } };
EARS.parvati = (x, y) => { shape(ell(x, y - 6, 6.6), '#F6B62F', 3); shape(blob([[x - 11, y + 16], [x - 7, y + 3], [x, y], [x + 7, y + 3], [x + 11, y + 16], [x, y + 19]]), '#F6B62F', 3.2); fill(ell(x, y + 10, 3.6), '#C81E3A'); shape(ell(x, y + 25, 4.6), '#FFF6DC', 2.4); };
EXTRAS.parvatiBehind = { behind(R) { const { Q, B, h, at, ta, w } = R, sw = R.sash, lag = sw * .5 + w * .5, floor = (p, m = 26) => [p[0], Math.min(p[1], -m)], o = (u, v, z = 0) => floor([Q(u, v)[0] + lag * z, Q(u, v)[1]]);
    // the loose end of the sari, from the far shoulder
    const S = tube([[...Q(40, .97), 16], [...o(74, .66, .2), 30], [...o(84, .26, .6), 30], [...o(100, -.14, 1), 36], [...o(98, -.42, 1.3), 34]], { flat1: 1 }); shape(S, '#27A05F'); inside(S, null, () => { const z = S.hem; line(curve([z[0], mix(...z, .5), z[1]]), 34, '#F6B62F'); ink([Q(66, .7), o(72, .28, .6), o(84, -.3, 1.1)], 4, '#166C40', .2, .4); });
    // long loose hair down the back
    const a = headPoint(h, B, at, ta, -84, 6), b = headPoint(h, B, at, ta, 80, 6);
    const hair = blob([a, b, o(58, .93), o(72, .66, .2), o(66, .40, .5), o(78, .22, .8), o(48, .24, .8), o(34, .10, 1), o(8, .22, .8), o(-20, .08, 1), o(-46, .20, .8), o(-82, .08, 1.1), o(-74, .34, .6), o(-82, .60, .3), o(-66, .90)]); shape(hair, HAIR, 4.4);
    for (const q of [[[-56, .88], [-66, .55], [-62, .24]], [[54, .86], [60, .55], [56, .34]]]) ink(q.map(([u, v], i) => o(u, v, i * .4)), 4, HAIRL, .1, .2); } };
EXTRAS.parvati = {
  chest(R) { const { Q } = R, gold = '#F6B62F';
    // necklaces
    const z = curve([Q(-24, 1.0), Q(-14, .885), Q(0, .84), Q(14, .885), Q(24, 1.0)]); line(z, 11); line(z, 5.4, gold); const z2 = curve([Q(-30, .98), Q(-18, .76), Q(0, .68), Q(14, .76), Q(22, .9)]); line(z2, 8.6); line(z2, 3.4, gold); const p = Q(0, .66); shape(ell(p[0], p[1], 9, 11), gold, 3.2); fill(ell(p[0], p[1], 4), '#C81E3A');
    // pallu: from the near hip across to the far shoulder
    const band = tube([[...Q(-52, .14), 24], [...Q(-18, .30), 30], [...Q(14, .55), 31], [...Q(36, .80), 26], [...Q(44, 1.0), 19]]); shape(band, '#2BAA66', 4.4);
    inside(band, null, () => { line(curve([Q(-66, .25), Q(-32, .44), Q(-2, .68), Q(20, .90), Q(28, 1.08)]), 15, gold); ink([Q(-36, .17), Q(8, .36), Q(34, .66), Q(46, .92)], 3.8, '#166C40', .2, .2); ink([Q(-20, .10), Q(24, .28), Q(52, .66)], 7, gold, .4, .4); });
    shape(ell(...Q(44, .99), 11, 12), gold, 3.4); fill(ell(...Q(44, .99), 4.4), '#C81E3A'); },
  arm(R, a) { const m = R.m, d = sub(a.e, a.s), l = len(d) || 1, n = [-d[1] / l, d[0] / l], q = mix(a.s, a.e, .66), r = 23.5 * m; const b = tube([[q[0] - n[0] * r, q[1] - n[1] * r, 6], [q[0] + d[0] / l * 6, q[1] + d[1] / l * 6, 7.5], [q[0] + n[0] * r, q[1] + n[1] * r, 6]]); if (a.side) shape(b, '#F6B62F', 3.6); } };
CAST.parvati = { title: 'Parvati', prop: { leg: 1.3, torso: 1.08, arm: 1.16, head: .94, wide: .98, limb: .9, foot: .92, neck: 8 }, gait: { step: .46, tau: 0.66, amp: 10, dip: 3, lean: 2, lift: 16 },
  skin: { c: '#F4C069', d: '#C98B3C' }, hair: { style: 'parvati', c: '#231611', l: '#5A3A2A' }, tops: ['parvati'], marks: ['parvati'], ear: 'parvati',
  face: { w: .96, h: 1.02, round: .2, eye: .95, lash: 2, brow: .72, browc: '#2C1A12', nose: .92, lip: '#A81F3C', blush: .36, blushc: '#E86A55', iris: ['#3C2012', '#6E3F1E'] },
  upper: { kind: 'choli', c: '#A8142F', fold: '#7E0C22', band: '#F6B62F', sleeve: .6 }, lower: { kind: 'skirt', c: '#1F8F55', fold: '#14663C', band: '#F6B62F', band2: '#C9283E', belt: '#F6B62F', flare: 40, long: 0, pleats: 6 },
  extras: ['parvatiBehind', 'parvati'], wrist: ['#F6B62F', '#B3122E', '#B3122E', '#F6B62F'], ankle: '#F6B62F' };

// ---- src-cartoon/people/ganesha.js ----
// ---- little Ganesha: elephant head, four arms. Original design. His left is the right of the picture.
// HELD.lotus, HELD.axe, HELD.modak: the top of each is at +x, so use ia: -90 to keep it upright.
HEADS.ganesha = {
  // one ear. side -1 left of the picture, 1 right; the tips lag with w
  ear(q, side) { const { k, y, w, h } = q, near = side * y < 0, px = side * (near ? 76 - 40 * k : 76 - 16 * k), sc = near ? 1 : 1 - .42 * k, lag = w * .55 + (h.ring || 0) * .6;
    const P = (x, v, z) => [px + side * x * sc + lag * z, v];
    const out = blob([P(-14, -66, 0), P(30, -98, .3), P(78, -84, .6), P(98, -30, .9), P(86, 28, 1), P(52, 78, 1), P(28, 72, .8), P(12, 46, .3), P(-18, 40, 0)]);
    shape(out, SK, 5); const inr = blob([P(10, -54, 0), P(36, -74, .3), P(66, -62, .6), P(78, -24, .8), P(68, 20, .9), P(46, 52, .9), P(32, 46, .6), P(20, 20, .2), P(6, 2, 0)]); fill(inr, '#EE8C84'); ink([P(12, -46, 0), P(44, -58, .4), P(62, -34, .6), P(56, 4, .7)], 3.6, '#C45F62', .2, .2); },
  back(q) { this.ear(q, -1); this.ear(q, 1); },
  front(q) {
    const { X, k, y, s, h, w, fy, P } = q, E0 = h.eye || {}, c = 84 * k, F = 34 * k, cx = X(c), J = h.jaw || 0;
    if (k >= .4) this.ear({ ...q }, -s);
    const dome = blob([[X(F), -128], [X(F + 58), -112], [X(F + 82), -66], [X(F + 74), -14], [X(F + 82), 30], [X(F + 58), 68], [X(F + 14), 82], [X(F - 28), 80], [X(F - 66), 62], [X(F - 82), 24], [X(F - 76), -16], [X(F - 84), -66], [X(F - 56), -112]]);
    shape(dome, SK);
    // tusks: his right one (left of the picture) is broken
    const ty = 46 + fy;
    shape(tube([[cx - 24, ty - 4, 11], [cx - 37, ty + 12, 9], [cx - 43, ty + 22, 7.5]], { flat1: 1 }), '#FFF7E2', 4.2);
    shape(tube([[cx + 24, ty - 4, 11], [cx + 42, ty + 14, 8.5], [cx + 60, ty + 16, 2]]), '#FFF7E2', 4.2);
    // trunk, swinging a little; it ends curled to his left
    const sw = w * .35, T = tube([[cx, -18, 32], [cx + X(4) * k - 2, 36 + fy, 29], [cx - 6 + sw * .3, 82 + fy, 24], [cx + 8 + sw * .6, 118 + fy * .5, 20], [cx + 42 + sw, 134, 16], [cx + 68 + sw * 1.2, 118, 12.5], [cx + 64 + sw * 1.2, 98, 9.5]], { flat0: 1 });
    line(T, 2 * L); fill(T, SK); fill(blob([[cx - 29, -30], [cx, -48], [cx + 29, -30], [cx + 30, 0], [cx, 14], [cx - 30, 0]]), SK);
    ink([[cx + 30, -14], [cx + 30 + X(2), 16], [cx + 28, 34 + fy]], 4, SKD, .1, .3);
    for (const [x0, y0, x1, y1] of [[-17, 40, 13, 44], [-24, 68, 6, 76], [-22, 96, 8, 100], [-8, 122, 18, 112], [30, 144, 34, 124]]) ink([[cx + x0 + sw * y0 / 160, y0 + fy], [cx + (x0 + x1) / 2 + sw * y0 / 160, (y0 + y1) / 2 + 7 + fy], [cx + x1 + sw * y0 / 160, y1 + fy]], 3.4, SKD, .2, .2);
    // eyes, brows, cheeks
    const far = 1 - .42 * k, big = (E0.big || 1), ex = [X(F * .4 + c * .62) - 49, X(F * .4 + c * .62) + 49], ey = -8 + fy * 1.4, fx = v => s > 0 ? v : v;
    const eN = [s > 0 ? ex[0] : ex[1], ey], eF = [s > 0 ? ex[1] - 6 * k : ex[0] + 6 * k, ey - 2];
    g.save(); g.globalAlpha *= .34; fill(ell(eN[0] - s * 8, ey + 38, 16, 9), '#E4566A'); farFeature(h.expression ? h : {}, eF[0], () => fill(ell(eF[0] + s * 4 * far, ey + 36, 13 * far, 9), '#E4566A')); g.restore();
    const f = { lash: 1, iris: ['#4A2614', '#7C4A22'] };
    eyeDraw(eN[0], eN[1], 20 * big, 21 * big, E0, -s, f); farFeature(h.expression ? h : {}, eF[0], () => eyeDraw(eF[0], eF[1], 20 * far * big, 21 * big, { ...E0, ...(h.eye2 || {}) }, s, f));
    const B = h.brow || {}, br = (p, sd, z, b) => { const u = -34 - (b.up || 0) * 12, a = (b.ang || 0) * 11; fill(tube([[p[0] + sd * 23 * z, p[1] + u + 5 - a, 2.4], [p[0] + sd * 7 * z, p[1] + u - 4, 5], [p[0] - sd * 14 * z, p[1] + u - 2 + a, 4]]), '#7A3D2C'); };
    br(eN, -s, 1, B); farFeature(h.expression ? h : {}, eF[0], () => br(eF, s, far, { ...B, ...(h.brow2 || {}) }));
    // the mouth, beside the trunk
    const m = [cx - 53 - (h.expression && !h.expression.sip ? 6 : 0), 57 + fy * 1.1 + J * .3];
    if (h.mouth !== 'none') { const kind = h.mouth || 'smile', big0 = { laugh: .6, gasp: .7, cry: .7, grin: .65, o: .85 }[kind] || .72; place(m[0], m[1], .12, big0 * (h.expression?.width || 1) * (h.expression ? h.ms || 1 : 1), big0, () => MOUTHS[kind]('#7A2438')); }
    if (h.tears > .01) for (const [p, d] of [[eN, -s], [eF, s]]) if (p === eN || !h.expression || h.expression.far > .5) shape(tube([[p[0] + d * 6, p[1] + 20, 3], [p[0] + d * 9, p[1] + 20 + 30 * h.tears, 6.5]]), '#CFEBFF', 2.4);
    // tilak and crown
    const t = X(F * .5 + c * .5); ink([[t - 12, -82], [t - 10, -56], [t, -46], [t + 10, -56], [t + 12, -82]], 5.4, '#FFF3D6', .7, .7); fill(tube([[t, -80, 3], [t, -62, 6], [t, -54, 3]]), '#D9283C');
    place(X(F * .6), -124, 0, 1, 1, () => { const cr0 = poly([[-52, 16], [-50, -22], [-30, -8], [-20, -44], [0, -30], [20, -44], [30, -8], [50, -22], [52, 16], [0, 4]]); shape(cr0, '#F6B62F', 4.6); shape(ell(0, -44, 14, 17), '#F6B62F', 4); for (const [x, v] of [[-50, -26], [-20, -48], [20, -48], [50, -26], [0, -64]]) shape(ell(x, v, 6), '#FFE08A', 2.8); shape(ell(0, -14, 8, 10), '#D9283C', 3); });
  } };
EXTRAS.ganesha = {
  chest(R) { const { Q } = R, z = curve([Q(46, .96), Q(14, .66), Q(-26, .46), Q(-62, .34)]); inside(R.torso, null, () => { line(z, 7); line(z, 3.6, '#FFF3D6'); ink([Q(-4, .40), Q(2, .385)], 5, SKD); ink([Q(-40, .70), Q(-24, .65), Q(-10, .68)], 3.6, SKD, .2, .2); });
    const n = curve([Q(-30, 1.0), Q(-20, .84), Q(0, .78), Q(20, .84), Q(30, 1.0)]); line(n, 15); line(n, 8, '#F6B62F'); const p = Q(0, .755); shape(ell(p[0], p[1], 9.5, 10.5), '#F6B62F', 3.2); fill(ell(p[0], p[1], 4), '#D9283C'); },
  arm(R, a) { const m = R.m, d = sub(a.e, a.s), l = len(d) || 1, n = [-d[1] / l, d[0] / l], q = mix(a.s, a.e, .62), r = 24 * m; shape(tube([[q[0] - n[0] * r, q[1] - n[1] * r, 5.5], [q[0] + d[0] / l * 6, q[1] + d[1] / l * 6, 7], [q[0] + n[0] * r, q[1] + n[1] * r, 5.5]]), '#F6B62F', 3.6); } };
HELD.lotus = () => { ink([[-48, 4], [-10, -2], [26, 0]], 9, '#2E8B57', .8, .9); place(30, 0, 0, 1, 1, () => { const petal = (a, len0, wd, c) => place(0, 0, a, 1, 1, () => { shape(blob([[0, -6], [len0 * .5, -wd], [len0, 0], [len0 * .5, wd], [0, 6]]), c, 3.4); });
    petal(-1.15, 44, 13, '#E8628F'); petal(1.15, 44, 13, '#E8628F'); petal(-.6, 54, 15, '#F487AC'); petal(.6, 54, 15, '#F487AC'); petal(0, 60, 17, '#FFB3CC'); shape(ell(4, 0, 9, 17), '#F6C84A', 3.2); }); };
HELD.axe = () => { shape(tube([[-48, 0, 7.5], [74, 0, 7]]), '#A8672F', 4.2); const b = blob([[46, -4], [40, -22], [30, -44], [62, -50], [92, -36], [96, -16], [74, -12], [70, -3]]); shape(b, '#DCE3EE', 4.4); ink([[38, -40], [64, -44], [86, -32]], 4, '#FFFFFF', .2, .2); for (const x of [44, 70]) shape(tube([[x, -11, 5], [x, 11, 5]]), '#F6B62F', 3.4); shape(ell(78, 0, 9, 8), '#F6B62F', 3.6); };
HELD.modak = () => place(8, 0, 0, 1.3, 1.3, () => { const p = blob([[-14, -26], [-4, -33], [8, -26], [20, -13], [42, 0], [20, 13], [8, 26], [-4, 33], [-14, 26], [-18, 0]]); shape(p, '#FFF0C4', 4.4); for (const v of [-18, -6, 6, 18]) ink([[-12, v], [8, v * .75], [32, v * .14]], 3, '#D9A95A', .3, .2); });
CAST.ganesha = { title: 'Little Ganesha', head: 'ganesha', prop: { leg: .9, torso: 1.06, arm: 1, head: 1.02, wide: 1.1, belly: 1.6, limb: 1.14, foot: 1.04 }, gait: { step: .46, tau: 0.67, amp: 20, dip: 8, sway: 12, lean: 0, flex: 20 },
  skin: { c: '#F6B089', d: '#CC7760' }, hair: { style: 'tied', c: '#5A2F22', l: '#8A5A40' }, face: {},
  lower: { kind: 'dhoti', c: '#FDCB2E', fold: '#DB9D17', hem: '#D9324B' }, sash: { c: '#E03A3E', fold: '#A8222E' }, extras: ['ganesha'], wrist: ['#F6B62F'], ankle: '#F6B62F',
  arms2: [{ side: 1, w: [-172, -60], hand: H.hold, roll: 30, abs: -150, aw: 1, item: 'lotus', ia: -100 }, { side: -1, w: [172, -60], hand: H.hold, roll: 30, abs: -30, aw: 1, item: 'axe', ia: -80 }] };

// ---- src-cartoon/people/kartikeya.js ----
// ---- young Kartikeya: his own parts, then the person. Original design.
// HELD.vel: the blade is at +x, held a little below the middle, held upright with:
// ['stand', { armF: { w: [176,-515], aw: 1, abs: 0, roll: 0, hand: H.hold, dir: 1, top: 1, item: 'vel', ia: -90 } }]
HAIRS.kartikeya = {
  back({ X, k }) { shape([ell(X(-12 * k), -30, 112, 106), ell(X(-60 - 14 * k), 18, 44, 56), ell(X(64 - 34 * k), 14, 36, 50)], HAIR, 3.2); },
  front({ X, F, k, P }) { const u = 6 * P, m = 88 * k;
    const cap = blob([[X(-80 + F * .92), 20 + 36 * k], [X(-70 + F), -2 + 14 * k], [X(-68 + F), -36 + u], [X(-48 + F), -66 + u], [X(m * .5 - 22), -94 + u], [X(m * .6 + 2), -90 + u], [X(m * .5 + 26), -95 + u], [X(54 + F), -66 + u], [X(70 + F), -34], [X(78 + F), 8], [X(88 + F * .9), -18], [X(98 + F * .5), -68], [X(76), -116], [X(8), -138], [X(-68), -128], [X(-114), -76], [X(-118 + 10 * k), -16], [X(-102 + 24 * k), 26]]);
    shape(cap, HAIR, 2.4);
    for (const q of [[[-60, -34], [-72, -84], [-34, -124]], [[-28, -76], [-36, -110], [-12, -132]], [[m * .6, -82], [m * .3, -112], [2, -132]], [[40, -80], [38, -110], [16, -130]], [[64, -52], [70, -94], [44, -120]]]) ink(q.map(([a, b], i) => [X(a + F * (i ? .2 : .8)), b]), 3.2, HAIRL, .1, .1); } };
// topknot held by a small gold crown
TOPS.kartikeya = { front({ X, k, w }) { const b = X(-12 * k);
    shape([ell(b, -176, 37, 32), ell(b + w * .12, -199, 17, 14)], HAIR, 4.4); ink([[b - 24, -180], [b - 4, -200], [b + 20, -192]], 3.4, HAIRL, .2, .2);
    place(b, -134, 0, 1, 1, () => { const cr0 = poly([[-52, 12], [-54, -20], [-32, -8], [-18, -34], [0, -18], [18, -34], [32, -8], [54, -20], [52, 12], [0, 0]]); shape(cr0, '#F6B62F', 4.6); for (const [x, y] of [[-54, -23], [-18, -37], [18, -37], [54, -23]]) shape(ell(x, y, 5.4), '#FFE08A', 2.6); shape(ell(0, -8, 7.5, 9), '#D9283C', 3); for (const x of [-30, 30]) shape(ell(x, 1, 4.6), '#0E8C8A', 2.4); }); } };
MARKS.kartikeya = { over() { for (const y of [-24, -14, -4]) ink([[-27, y + 3], [-12, y], [0, y - 1], [12, y], [27, y + 3]], 5, '#FFFFFF', .35, .35); fill(ell(0, -15, 5, 6.6), '#D9283C'); } };
EARS.kartikeya = (x, y) => { const r = ell(x, y + 3, 9, 10); line(r, 11); line(r, 5.6, '#F6B62F'); };
EXTRAS.kartikeya = {
  chest(R) { const { Q } = R, gold = '#F6B62F';
    const strap = curve([Q(-46, 1.02), Q(-12, .72), Q(26, .46), Q(68, .26)]); inside(R.torso, null, () => { line(strap, 25); line(strap, 15, gold); line(strap, 4.6, '#C9781E'); ink([Q(8, .72), Q(26, .68), Q(42, .73)], 3.6, SKD, .2, .2); });
    const n = curve([Q(-28, 1.0), Q(-17, .875), Q(0, .835), Q(17, .875), Q(28, 1.0)]); line(n, 13); line(n, 7, gold);
    const p = Q(-6, .665); shape(ell(p[0], p[1], 15, 16), gold, 3.6); shape(ell(p[0], p[1], 6.5, 7), '#D9283C', 2.6); },
  arm(R, a) { const m = R.m, d = sub(a.e, a.s), l = len(d) || 1, n = [-d[1] / l, d[0] / l], q = mix(a.s, a.e, .64), r = 24 * m, b = tube([[q[0] - n[0] * r, q[1] - n[1] * r, 8], [q[0] + d[0] / l * 6, q[1] + d[1] / l * 6, 10], [q[0] + n[0] * r, q[1] + n[1] * r, 8]]); shape(b, '#F6B62F', 3.6); fill(ell(q[0] + d[0] / l * 5, q[1] + d[1] / l * 5, 5), '#D9283C'); } };
HELD.vel = () => { const gold = '#F6B62F';
  shape(tube([[-270, 0, 7.5], [204, 0, 8]]), '#B9462C', 4.4); fill(tube([[-264, -3, 1.8], [198, -3, 1.8]]), '#E07650'); shape(tube([[-286, 0, 2], [-268, 0, 11], [-256, 0, 8]]), gold, 4);
  const blade = blob([[212, -8], [232, -34], [262, -42], [292, -24], [330, 0], [292, 24], [262, 42], [232, 34], [212, 8]]); shape(blade, '#FFCB3D', 4.6); inside(blade, null, () => fill(poly([[200, 0], [340, 0], [340, 60], [200, 60]]), '#EDA81F')); ink([[220, 0], [318, 0]], 3.6, '#B87411', .3, .3); ink([[238, -26], [266, -32], [292, -18]], 4, '#FFF0B0', .2, .2);
  for (const x of [196, 212]) shape(tube([[x, -13, 6], [x, 13, 6]]), gold, 3.6);
  for (const s of [-1, 1]) { ink([[194, s * 8], [176, s * 22], [156, s * 24]], 4, '#D9283C', .7, .7); shape(ell(153, s * 24, 8, 6), '#D9283C', 3); } };
CAST.kartikeya = { title: 'Young Kartikeya', prop: { leg: 1.14, torso: 1.08, arm: 1.1, head: .98, hand: 1.02, wide: 1.1, limb: 1.04, foot: 1.02, neck: 2 }, gait: { step: .62, tau: 0.56, amp: 23, dip: 5, lean: 1, lift: 34 },
  skin: { c: '#EDAA6A', d: '#C0773F' }, hair: { style: 'kartikeya', c: '#201510', l: '#53372A' }, tops: ['kartikeya'], marks: ['kartikeya'], ear: 'kartikeya',
  face: { round: .2, eye: .98, lash: .5, brow: 1.12, browc: '#2A180E', nose: 1.05, lip: '#8E2E2E', blush: .3, blushc: '#DE6650', iris: ['#3C2012', '#6E3F1E'] },
  lower: { kind: 'dhoti', c: '#12898A', fold: '#0B6668', hem: '#F6B62F' }, sash: { c: '#E03A3E', fold: '#A8222E' }, extras: ['kartikeya'], wrist: ['#F6B62F', '#F6B62F'], ankle: '#F6B62F' };

// ---- src-cartoon/people/juno.js ----
CAST.juno = { title: 'Juno', prop: { leg: 1.14, torso: .92, arm: 1.02, head: .98, wide: .92, limb: .92, foot: .92 }, gait: { step: .62, tau: 0.58, amp: 22, dip: 7, lift: 28 }, skin: { c: '#C58358', d: '#A5653F' }, hair: { style: 'tied', c: '#3A2340', l: '#6B4673' }, tops: ['puff'], band: '#E9553E', ear: 'hoop', earc: '#E9553E', face: { round: .5, w: 1.03, lash: 1, blush: .5, blushc: '#E27F62' }, feet: 'shoe', shoe: { c: '#F7E9E4', sole: '#E9553E' },
  upper: { kind: 'top', c: '#F6B62F', fold: '#DC951F', band: '#DC951F', sleeve: 1.62, puff: 2, hem: -.1 }, lower: { kind: 'trousers', c: '#2E7480', dark: '#225963', fold: '#17434B' }, wrist: ['#E9553E'] };

// ---- src-cartoon/people/asuraking.js ----
// ---- The king of the asuras. Original design.
// Also holds the helpers that cast/asura.js uses (load this file first): ASURA.moustache, ASURA.tusks, ASURA.horn, ASURA.mane
const ASURA = {
  // one side of the face: d = -1 / 1 on screen; the far side gets shorter as the head turns
  z: (q, d) => d === q.s ? 1 - .45 * q.k : 1,
  moustache(q, { c = HAIR, big = 1, curl = 1 } = {}) { const [x, y] = q.mouth;
    for (const d of [-1, 1]) { const z = ASURA.z(q, d) * big, T = tube([[x, y - 18, 7.5 * big], [x + d * 21 * z, y - 17, 8.5 * big], [x + d * 41 * z, y - 11 - 2 * curl, 6 * big], [x + d * 55 * z, y - 11 - 9 * curl, 4 * big], [x + d * 54 * z, y - 11 - 21 * curl, 1.6]]);
      shape(T, c, 3.4); ink([[x + d * 8 * z, y - 19], [x + d * 25 * z, y - 18], [x + d * 40 * z, y - 13]], 2.8, HAIRL, .2, .2); } },
  // two fangs that hang from the upper lip, points DOWN (never growing up from the chin). Draw them before the moustache, which covers their roots
  tusks(q, size = 1) { const [x, y] = q.mouth; for (const d of [-1, 1]) { const z = ASURA.z(q, d), bx = x + d * 20 * z, by = y - 6;
    shape(tube([[bx - d * 1, by - 5, 6.4 * size], [bx, by + 7 * size, 5.4 * size], [bx - d * 2 * z, by + 24 * size, .8]]), '#FFF9E6', 3.2); } },
  // a horn from (x, y) on the skull; d = which way it curves on screen
  horn(x, y, d, pts, c = '#EBDDBB', shade = '#B79E74') { const T = tube(pts.map(([a, b, r]) => [x + d * a, y + b, r])); shape(T, c, 4.6);
    inside(T, null, () => { for (let i = 1; i < pts.length - 1; i++) { const [a, b, r] = pts[i], [a0, b0] = pts[i - 1], t = Math.atan2(b - b0, d * (a - a0)) + Math.PI / 2; for (const m of [0]) ink([[x + d * a - Math.cos(t) * r, y + b - Math.sin(t) * r], [x + d * a, y + b + 4], [x + d * a + Math.cos(t) * r, y + b + Math.sin(t) * r]], 3.6, shade, .3, .3); } }); },
  // long wavy hair lying behind the shoulders and down the back
  mane(R, deep = .5, wide = 1) { const { B, h, at, ta, Q, w } = R, lag = w * .6 + R.sash * .22, a = headPoint(h, B, at, ta, -78, 10), b = headPoint(h, B, at, ta, 78, 10);
    const f = (u, v, m = 0) => { const p = Q(u * wide, v); return [p[0] + lag * m, Math.min(p[1], -30)]; };
    const d = deep, pts = [a, b, f(70, 1.04), f(90, .92, .2), f(74, .80, .4), f(86, d + .14, .7), f(58, d + .08, .9), f(48, d - .06, 1), f(20, d + .06, .9), f(2, d - .07, 1), f(-24, d + .05, .9), f(-46, d - .08, 1), f(-62, d + .08, .9), f(-90, d + .12, .8), f(-76, .80, .4), f(-94, .92, .2), f(-72, 1.05)];
    const m = blob(pts); shape(m, HAIR, 4); inside(m, null, () => { for (const [u, k] of [[-66, -1], [-34, 1], [36, -1], [66, 1]]) ink([f(u, 1.0), f(u + 14 * k, .82, .3), f(u - 6 * k, (d + 1) / 2 - .06, .6), f(u + 8 * k, d + .02, 1)], 4.4, HAIRL, .2, .3); }); } };
HAIRS.asuraking = {
  back({ X, k, w }) { shape([ell(X(-12 * k), -30, 116, 108), ...[[-108, -44, 30], [-116, 4, 32], [-112, 50, 30], [-96, 90, 27], [104, -40, 28], [108, 6, 30], [100, 50, 27], [82, 86, 22]].map(([x, y, r]) => ell(X(x - (x < 0 ? 12 * k : 26 * k)) + w * .2, y, r))], HAIR, 3.6); },
  front(q) { HAIRS.tied.front(q); } };
TOPS.asuraking = { front({ X, F, k, P }) { const u = 5 * P;
    // two curved horns from the temples
    for (const [bx, d, sc] of [[-80 + F * .75, -1, 1], [78 + F * .36, 1, 1 - .14 * k]]) ASURA.horn(X(bx), -82 + u, X(d), [[-6, 8, 21], [30 * sc, -14, 18], [52 * sc, -46, 14], [52 * sc, -82, 9], [36 * sc, -112, 1.5]]);
    // heavy dark-gold crown between the horns
    const gold = '#C8922A', dk = '#8C5E17', lit = '#F2CA5A', cx = X(F * .72), half = 66 - 6 * k;
    place(cx, -92 + u, 0, 1, 1, () => { const cr0 = poly([[-half, 4], [-half - 8, -40], [-half + 20, -28], [-34, -72], [-18, -52], [0, -102], [18, -52], [34, -72], [half - 20, -28], [half + 8, -40], [half, 4], [0, -8]]); shape(cr0, gold, 5);
      inside(cr0, null, () => { fill(poly([[-90, -24], [0, -38], [90, -24], [90, -18], [0, -32], [-90, -18]]), dk); ink([[-half + 8, -12], [0, -24], [half - 8, -12]], 3.6, lit, .2, .2); });
      for (const [x, y] of [[-half - 8, -44], [-34, -76], [0, -107], [34, -76], [half + 8, -44]]) shape(ell(x, y, 7), lit, 3);
      shape(blob([[0, -66], [12, -46], [0, -28], [-12, -46]]), '#B01F3C', 3.4); for (const x of [-36, 36]) shape(ell(x, -26, 7, 8), '#1F8A77', 3); });
    const band = curve([[cx - half, -88 + u], [cx, -100 + u], [cx + half, -88 + u]]); line(band, 19); line(band, 10, dk); line(band, 3, lit); } };
BEARDS.asuraking = Object.assign(() => {}, { over(q) { ASURA.tusks(q, 1.05); ASURA.moustache(q, { big: 1.12, curl: 1.15 }); } });
EARS.asura = (x, y) => { const r = ell(x, y + 6, 11, 13); line(r, 13); line(r, 7, '#C8922A'); };
EXTRAS.asuraking = {
  behind(R) { ASURA.mane(R, .42, 1); },
  chest(R) { const { Q } = R, gold = '#C8922A', lit = '#F2CA5A', dk = '#8C5E17';
    inside(R.torso, null, () => { ink([Q(-48, .66), Q(-26, .59), Q(-4, .63)], 4.2, SKD, .2, .2); ink([Q(4, .63), Q(26, .59), Q(48, .66)], 4.2, SKD, .2, .2); ink([Q(0, .52), Q(1, .40)], 4, SKD); });
    // broad collar
    const col = blob([Q(-30, 1.04), Q(-27, .88), Q(-16, .76), Q(0, .71), Q(17, .76), Q(29, .88), Q(33, 1.04), Q(17, .97), Q(0, .92), Q(-16, .97)]); shape(col, gold, 4.4);
    inside(col, null, () => { line(curve([Q(-32, .97), Q(-20, .85), Q(0, .80), Q(20, .85), Q(32, .97)]), 5, dk); });
    for (const [u, v] of [[-20, .84], [-11, .78], [12, .78], [21, .84]]) { const p = Q(u, v); shape(ell(p[0], p[1], 6), lit, 2.6); }
    const p = Q(0, .755); shape(ell(p[0], p[1], 13, 15), lit, 3.4); shape(ell(p[0], p[1], 6, 7), '#B01F3C', 2.6);
    // wide belt
    const belt = blob([Q(-68, .30), Q(0, .25), Q(68, .30), Q(70, .14), Q(0, .08), Q(-70, .14)]); shape(belt, '#3A2430', 4.6);
    inside(belt, null, () => { line(curve([Q(-80, .285), Q(0, .232), Q(80, .285)]), 8, gold); line(curve([Q(-80, .145), Q(0, .097), Q(80, .145)]), 8, gold); });
    const b = Q(0, .17); shape(ell(b[0], b[1], 25, 23), gold, 4.4); shape(ell(b[0], b[1], 10, 11), '#B01F3C', 3); },
  arm(R, a) { const m = R.m, p = mix(a.s, a.e, .64), t = Math.atan2(a.e[1] - a.s[1], a.e[0] - a.s[0]), r = 26 * m;
    place(p[0], p[1], t - Math.PI / 2, 1, 1, () => { shape(tube([[-r, -3, 12], [0, 3, 14], [r, -3, 12]]), '#C8922A', 4); ink([[-r, -3], [0, 3], [r, -3]], 3.6, '#F2CA5A', .3, .3); shape(ell(0, 3, 6.5, 8), '#B01F3C', 2.6); }); } };
CAST.asuraking = { title: 'King of the asuras', prop: { leg: 1.34, torso: 1.22, arm: 1.24, head: .97, hand: 1.18, wide: 1.5, limb: 1.3, foot: 1.22, neck: 4, scale: 1.12 }, gait: { step: .60, tau: 0.74, amp: 16, dip: 6, sway: 8, lean: 0, lift: 28 },
  skin: { c: '#94507F', d: '#642E59' }, hair: { style: 'asuraking', c: '#1D141F', l: '#4C3552' }, tops: ['asuraking'], ear: 'asura', beard: 'asuraking', gold: '#C8922A',
  face: { w: 1.08, h: 1.1, round: .3, eye: .76, ey: 2, lash: 0, brow: 1.9, browc: '#160E18', nose: 1.5, lip: '#3E1430', blush: .18, blushc: '#C0567A', iris: ['#5A1E10', '#B4641C'], neck: 4 },
  lower: { kind: 'dhoti', c: '#3B2A55', fold: '#271B3B', hem: '#C8922A' }, sash: { c: '#8E1F38', fold: '#611226' }, extras: ['asuraking'], wrist: ['#C8922A', '#C8922A'], ankle: '#C8922A' };

// ---- src-cartoon/people/asura.js ----
// ---- Three soldiers of the asura king, made by one function. Original design. Needs cast/asuraking.js first.
const BRONZE = '#B0773A', BRONZE_D = '#7E4F22', BRONZE_L = '#DFAA62', LEATHER = '#4A2E24';
const HORNS = {
  curve: [[-6, 8, 17], [24, -10, 14], [40, -36, 10], [36, -66, 1.5]],
  spike: [[-4, 8, 17], [14, -20, 12], [24, -46, 7], [28, -68, 1.2]],
  ram: [[-10, 0, 19], [28, -24, 17], [56, -4, 13], [52, 28, 8], [34, 32, 1.5]] };
function makeAsura(name, o) {
  HAIRS[name] = {
    back({ X, k, w }) { if (o.hair === 'long') shape([ell(X(-12 * k), -30, 114, 106), ...[[-108, -20, 28], [-110, 26, 30], [-98, 68, 26], [102, -18, 26], [100, 28, 27], [86, 66, 20]].map(([x, y, r]) => ell(X(x - (x < 0 ? 12 : 26) * k) + w * .25, y, r))], HAIR, 3.4);
      else shape([ell(X(-12 * k), -30, 110, 104), ell(X(-56 - 16 * k), 10, 50, 54)], HAIR, 3.2); },
    front(q) { HAIRS.tied.front(q); } };
  TOPS[name] = { front({ X, F, k, P, w }) { const u = 5 * P;
      if (o.hair === 'knot') { const b = X(-14 * k + F * .2); shape([ell(b, -154, 36, 30), ell(b + w * .1, -186, 20, 18)], HAIR, 4.4); ink([[b - 24, -160], [b - 2, -178], [b + 22, -164]], 3.4, HAIRL, .2, .2); shape(tube([[b - 30, -134, 8], [b, -140, 10], [b + 30, -134, 8]]), o.band, 4); }
      for (const [bx, d, sc] of [[-74 + F * .72, -1, 1], [72 + F * .38, 1, 1 - .14 * k]]) ASURA.horn(X(bx), -97 + u, X(d), HORNS[o.horn].map(([a, b, r]) => [a * sc, b, r]), o.hornc, '#8F7A5C');
      const pts = [[X(-98 + 8 * k), -62], [X(-58 + F * .5), -92 + u], [X(F * .85), -100 + u], [X(58 + F * .5), -92 + u], [X(92 + F * .4), -72]], p = curve(pts); line(p, 24); line(p, 15, o.band); line(curve(pts.map(([a, b]) => [a, b - 3])), 3.4, BRONZE_L);
      shape(ell(X(F * .85), -100 + u, 11 * (1 - .2 * k), 12), BRONZE, 3.2); fill(ell(X(F * .85), -100 + u, 4.5), '#B01F3C'); } };
  BEARDS[name] = Object.assign(q => { if (o.beard !== 'full' && o.beard !== 'chin') return; const { X, F, h } = q, J = h.jaw || 0, y = q.mouth[1];
    if (o.beard === 'full') { const P2 = (a, b) => [X(a * 1 + F * (a < -40 ? .94 : a < -10 ? .85 : a < 10 ? .72 : a < 40 ? .8 : .9)), b];
      const bd = blob([P2(-74, 24), P2(-60, 72), P2(-32, 108 + J), P2(0, 122 + J), P2(32, 110 + J), P2(62, 70), P2(72, 22), P2(52, 46), [q.mouth[0] + X(26), y - 18], [q.mouth[0], y - 24], [q.mouth[0] - X(26), y - 18], P2(-52, 48)]); shape(bd, HAIR, 3.4); inside(bd, null, () => { for (const a of [-40, -14, 14, 40]) ink([P2(a, 82), P2(a * .9, 98), P2(a * .7, 114)], 3.2, HAIRL, .2, .2); }); }
    else { const x = q.mouth[0], c = blob([[x - 20, y + 24 + J * .5], [x, y + 20 + J * .5], [x + 20, y + 24 + J * .5], [x + 14, y + 46 + J], [x, y + 62 + J], [x - 14, y + 46 + J]]); shape(c, HAIR, 3.4); } }, { over(q) { if (o.tusk) ASURA.tusks(q, o.tusk); if (o.mous) ASURA.moustache(q, o.mous); } });
  EXTRAS[name] = {
    behind(R) { if (o.hair === 'long') ASURA.mane(R, .60, .92); },
    chest(R) { const { Q } = R;
      inside(R.torso, null, () => { if (o.armour !== 'plate') { ink([Q(-44, .67), Q(-24, .61), Q(-4, .65)], 3.8, SKD, .2, .2); ink([Q(4, .65), Q(24, .61), Q(44, .67)], 3.8, SKD, .2, .2); } });
      if (o.armour === 'plate') { const p = blob([Q(-52, .94), Q(-26, .99), Q(0, .86), Q(26, .99), Q(52, .94), Q(56, .62), Q(48, .34), Q(0, .28), Q(-48, .34), Q(-56, .62)]); shape(p, BRONZE, 4.6); inside(p, null, () => { fill(blob([Q(20, 1.1), Q(70, 1.1), Q(70, .2), Q(16, .2), Q(34, .6)]), BRONZE_D); ink([Q(-44, .66), Q(-24, .58), Q(-4, .65)], 4.2, BRONZE_D, .2, .2); ink([Q(4, .65), Q(22, .58), Q(40, .66)], 4.2, '#5E3815', .2, .2); ink([Q(-40, .82), Q(-28, .72), Q(-16, .70)], 5, BRONZE_L, .2, .2); ink([Q(0, .60), Q(1, .36)], 4, BRONZE_D); });
        for (const u of [-42, 42]) { const c = Q(u, .84); shape(ell(c[0], c[1], 7), BRONZE_L, 2.8); } }
      else { const strap = (a, b) => { const z = curve([a, mix(a, b, .5), b]); line(z, 29); line(z, 19, LEATHER); line(z, 4, BRONZE_D); };
        inside(R.torso, null, () => { strap(Q(-52, 1.04), Q(52, .28)); if (o.armour === 'cross') strap(Q(52, 1.04), Q(-52, .28)); });
        const c = o.armour === 'cross' ? Q(0, .66) : Q(-12, .73); shape(ell(c[0], c[1], 22, 23), BRONZE, 4.2); shape(ell(c[0], c[1], 9, 9.5), BRONZE_L, 2.8); }
      const belt = blob([Q(-64, .26), Q(0, .22), Q(64, .26), Q(66, .13), Q(0, .09), Q(-66, .13)]); shape(belt, LEATHER, 4.4); for (const u of [-38, -13, 13, 38]) { const c = Q(u, .165 + u * u * .00002); shape(ell(c[0], c[1], 8, 9), BRONZE, 3); } },
    arm(R, a) { const m = R.m, d = sub(a.e, a.s), t = Math.atan2(d[1], d[0]), r = 27 * m, p = mix(a.s, a.e, .66);
      place(p[0], p[1], t - Math.PI / 2, 1, 1, () => { shape(tube([[-r * .97, -3, 9], [0, 2, 11], [r * .97, -3, 9]]), BRONZE, 4); });
      if (o.armour === 'plate' || (o.armour === 'strap' && a.side === 1)) { const s = mix(a.s, a.e, .14); place(s[0], s[1], t - Math.PI / 2, m, m, () => { const c = blob([[-35, 24], [-33, -8], [-18, -30], [0, -36], [18, -30], [33, -8], [35, 24], [0, 14]]); shape(c, BRONZE, 4.4); inside(c, null, () => { line(curve([[-44, 17], [0, 6], [44, 17]]), 9, BRONZE_D); ink([[-20, -18], [0, -26], [16, -20]], 4.4, BRONZE_L, .2, .2); }); shape(ell(0, -12, 6), BRONZE_L, 2.6); }); } } };
  CAST[name] = { title: o.title, prop: { leg: 1.34, torso: 1.18, arm: 1.23, head: .95, hand: 1.1, foot: 1.14, neck: 4, ...o.prop }, gait: o.gait, skin: o.skin, hair: { style: name, c: o.hairc[0], l: o.hairc[1] }, tops: [name], ear: 'asura', beard: name, gold: BRONZE,
    face: { h: 1.08, eye: .76, ey: 1, lash: 0, brow: 1.65, browc: o.hairc[0], nose: 1.38, lip: o.lip, blush: .16, blushc: '#B8506A', iris: ['#4A2010', '#96581C'], ...o.face },
    lower: { kind: 'dhoti', c: o.cloth[0], fold: o.cloth[1], hem: BRONZE }, sash: { c: o.sashc[0], fold: o.sashc[1], tail: o.tail }, extras: [name], wrist: [BRONZE, LEATHER], ankle: BRONZE };
}
makeAsura('asura1', { title: 'Asura soldier (teal)', skin: { c: '#3F8E8A', d: '#23605F' }, lip: '#163F42', hair: 'knot', hairc: ['#17161C', '#3D4550'], horn: 'spike', hornc: '#E8DDC0', band: '#8E1F38', armour: 'plate', mous: { big: .82, curl: .5 }, tusk: .8,
  cloth: ['#7A2432', '#561620'], sashc: ['#C77B22', '#94560F'], prop: { wide: 1.34, limb: 1.2 }, gait: { step: .60, tau: 0.68, amp: 18, dip: 6, sway: 6, lift: 28 }, face: { w: .98 } });
makeAsura('asura2', { title: 'Asura soldier (red)', skin: { c: '#B4573C', d: '#7E3222' }, lip: '#57160F', hair: 'long', hairc: ['#231512', '#5A3426'], horn: 'curve', hornc: '#EBDDBB', band: '#2F4A6E', armour: 'cross', beard: 'full', mous: { big: 1, curl: .2 },
  cloth: ['#2F4A6E', '#1F3350'], sashc: ['#D9A23A', '#A8761C'], prop: { wide: 1.46, limb: 1.3, belly: .6, leg: 1.26, scale: 1.04 }, gait: { step: .54, tau: 0.72, amp: 15, dip: 7, sway: 11, lift: 22 }, face: { w: 1.1, round: .7, h: 1.04 } });
makeAsura('asura3', { title: 'Asura soldier (violet)', skin: { c: '#76689E', d: '#4C3F72' }, lip: '#2E2150', hair: 'short', hairc: ['#1B1724', '#48405E'], horn: 'ram', hornc: '#D8C6A0', band: '#1F6A5A', armour: 'strap', beard: 'chin', mous: { big: .7, curl: 1 }, tusk: .72,
  cloth: ['#1F5C50', '#123F37'], sashc: ['#8E1F38', '#611226'], prop: { wide: 1.2, limb: 1.04, leg: 1.42, torso: 1.2, scale: .99 }, gait: { step: .66, tau: 0.64, amp: 21, dip: 5, sway: 3, lift: 32 }, face: { w: .93, h: 1.14 } });

// ---- src-cartoon/people/indra.js ----
// ---- Indra, king of the gods. Original design. Also holds DEVA.mane / DEVA.crown / DEVA.pearls used by cast/deva.js.
const DEVA = {
  gold: '#F6B62F', lit: '#FFE08A',
  pearls(pts, r = 5.2) { const c = sample(pts, false, 24), out = [c[0]]; let d = 0, last = c[0]; for (const p of c) { d += len(sub(p, last)); last = p; if (d >= r * 1.9) { out.push(p); d = 0; } } under(out.map(p => ell(p[0], p[1], r)), 2.6); for (const p of out) { fill(ell(p[0], p[1], r), '#FFF9EC'); fill(ell(p[0] + r * .28, p[1] + r * .32, r * .45), '#DCD3E4'); fill(ell(p[0] - r * .3, p[1] - r * .3, r * .3), '#FFFFFF'); } },
  // hair to the shoulder blades, behind the body
  mane(R, deep = .56) { const { B, h, at, ta, Q, w } = R, lag = w * .6 + R.sash * .2, a = headPoint(h, B, at, ta, -76, 20), b = headPoint(h, B, at, ta, 76, 20), f = (u, v, m = 0) => { const p = Q(u, v); return [p[0] + lag * m, Math.min(p[1], -30)]; };
    const m = blob([a, b, f(66, 1.02), f(78, .84, .3), f(68, deep + .10, .7), f(40, deep, 1), f(4, deep + .06, .9), f(-34, deep - .02, 1), f(-74, deep + .10, .8), f(-86, .84, .3), f(-70, 1.03)]); shape(m, HAIR, 4);
    inside(m, null, () => { for (const [u, k] of [[-64, -1], [-40, 1], [44, -1], [66, 1]]) ink([f(u, 1.0), f(u + 9 * k, .82, .3), f(u - 3 * k, deep + .08, 1)], 3.8, HAIRL, .2, .3); }); },
  // a tapering crown: tall = height, half = half width at the base
  crown(q, tall, half, jewel) { const { X, F, k, P } = q, u = 5 * P, cx = X(F * .66), W = half - 5 * k, gold = this.gold, T = -94 - tall;
    place(cx, u, 0, 1, 1, () => { const body = blob([[-W, -90], [-W * .86, -90 - tall * .34], [-W * .62, -90 - tall * .66], [-W * .34, T + 6], [0, T - 6], [W * .34, T + 6], [W * .62, -90 - tall * .66], [W * .86, -90 - tall * .34], [W, -90], [0, -100]]);
      for (const s of [-1, 1]) shape(blob([[s * (W - 8), -92], [s * (W + 24), -116], [s * (W + 14), -124 - tall * .12], [s * (W - 6), -118]]), gold, 4.2);
      shape(body, gold, 5); inside(body, null, () => { for (const t of [.34, .66]) { const y = -96 - tall * t; line(curve([[-W, y + 6], [0, y - 8], [W, y + 6]]), 11, '#D58E18'); line(curve([[-W, y + 4], [0, y - 10], [W, y + 4]]), 3.4, DEVA.lit); } ink([[-W * .7, -100], [-W * .45, -90 - tall * .6], [-W * .18, T + 12]], 5, DEVA.lit, .2, .2); });
      shape(ell(0, T - 14, 10), DEVA.lit, 3.4); shape(tube([[0, T - 22, 4.5], [0, T - 36, 1]]), gold, 3);
      shape(blob([[0, -96 - tall * .50], [11, -92 - tall * .30], [0, -88 - tall * .14], [-11, -92 - tall * .30]]), jewel, 3.4);
      for (const s of [-1, 1]) shape(ell(s * W * .52, -100 - tall * .17, 5.6), '#FFF9EC', 2.6); });
    const pts = [[X(-100 + 8 * k), -60], [X(-62 + F * .4), -90 + u], [cx, -100 + u], [X(62 + F * .5), -90 + u], [X(94 + F * .4), -70]], p = curve(pts); line(p, 22); line(p, 13, gold); line(curve(pts.map(([x, y]) => [x, y - 3])), 3.2, this.lit);
    shape(ell(cx, -100 + u, 11 * (1 - .2 * k), 12), this.lit, 3.2); fill(ell(cx, -100 + u, 5), jewel);
    DEVA.pearls(pts.slice(1, 4).map(([x, y]) => [x, y + 13]), 3.4); },
  armlet(R, a, jewel) { const p = mix(a.s, a.e, .65), t = Math.atan2(a.e[1] - a.s[1], a.e[0] - a.s[0]), r = 25.5 * R.m;
    place(p[0], p[1], t - Math.PI / 2, 1, 1, () => { shape(tube([[-r, -2, 8], [0, 3, 10], [r, -2, 8]]), this.gold, 3.8); shape(ell(0, 3, 5.6, 6.4), jewel, 2.4); }); },
  // a soft silk stole from the far shoulder round to the near hip
  stole(R, c, fold, edge) { const { Q } = R; inside(R.torso, null, () => { const T = tube([[...Q(52, 1.04), 15], [...Q(24, .76), 20], [...Q(-18, .50), 21], [...Q(-60, .30), 18]]); shape(T, c, 4.4); inside(T, null, () => { ink([Q(48, .99), Q(22, .72), Q(-18, .46), Q(-58, .26)], 5, edge, .5, .5); ink([Q(56, 1.0), Q(30, .80), Q(-10, .56), Q(-56, .36)], 3.4, fold, .2, .2); }); }); } };
HAIRS.indra = {
  back({ X, k, w }) { shape([ell(X(-12 * k), -30, 112, 106), ...[[-100, -16, 28], [-104, 30, 30], [-90, 70, 27], [98, -14, 24], [96, 30, 25], [82, 66, 20]].map(([x, y, r]) => ell(X(x - (x < 0 ? 14 : 28) * k) + w * .22, y, r))], HAIR, 3.4); },
  front(q) { HAIRS.tied.front(q); } };
TOPS.indra = { front(q) { DEVA.crown(q, 100, 58, '#1F5FBF'); } };
BEARDS.indra = Object.assign(() => {}, { over(q) { const [x, y] = q.mouth; for (const d of [-1, 1]) { const z = d === q.s ? 1 - .45 * q.k : 1; fill(tube([[x + d * 2, y - 16, 4], [x + d * 17 * z, y - 16, 4.4], [x + d * 31 * z, y - 11, 2.6], [x + d * 38 * z, y - 14, .8]]), HAIR); } } });
EARS.deva = (x, y) => { const r = ell(x, y + 3, 9, 11); line(r, 11); line(r, 5.6, '#F6B62F'); shape(ell(x, y + 19, 4.6), '#FFF9EC', 2.4); };
EXTRAS.indra = {
  behind(R) { DEVA.mane(R, .56); },
  chest(R) { const { Q } = R; DEVA.stole(R, '#2F6FC4', '#1F4F94', '#FFE08A');
    DEVA.pearls([Q(-27, 1.01), Q(-17, .875), Q(0, .835), Q(17, .875), Q(27, 1.01)], 5.4); DEVA.pearls([Q(-38, 1.0), Q(-28, .73), Q(0, .60), Q(28, .73), Q(38, 1.0)], 5);
    const p = Q(0, .575); shape(ell(p[0], p[1], 12, 14), DEVA.gold, 3.4); shape(ell(p[0], p[1], 5.6, 7), '#1F5FBF', 2.4);
    const belt = [Q(-62, .26), Q(0, .22), Q(62, .26)]; line(curve(belt), 22); line(curve(belt), 12, DEVA.gold); const b = Q(0, .22); shape(ell(b[0], b[1], 14, 13), DEVA.lit, 3.4); fill(ell(b[0], b[1], 5.5), '#1F5FBF'); },
  arm(R, a) { DEVA.armlet(R, a, '#1F5FBF'); } };
CAST.indra = { title: 'Indra', prop: { leg: 1.37, torso: 1.19, arm: 1.24, head: .95, hand: 1.1, wide: 1.28, limb: 1.14, foot: 1.12, neck: 6, scale: 1.02 }, gait: { step: .60, tau: 0.68, amp: 17, dip: 4, lean: 0, lift: 26 },
  skin: { c: '#F2B766', d: '#C6813A' }, hair: { style: 'indra', c: '#22160F', l: '#5A3D2A' }, tops: ['indra'], ear: 'deva', beard: 'indra',
  face: { h: 1.09, eye: .78, ey: 1, lash: .3, brow: 1.3, browc: '#22160F', nose: 1.36, lip: '#8E3430', blush: .2, blushc: '#D96A50', iris: ['#3C2012', '#6E3F1E'] },
  lower: { kind: 'dhoti', c: '#F6F3EA', fold: '#B9BEDB', hem: '#2F6FC4' }, sash: { c: '#2F6FC4', fold: '#1F4F94' }, extras: ['indra'], wrist: ['#F6B62F', '#FFF9EC', '#F6B62F'], ankle: '#F6B62F' };

// ---- src-cartoon/people/deva.js ----
// ---- Three gods of Indra's court, made by one function. Original design. Needs cast/indra.js first.
function makeDeva(name, o) {
  const W = o.woman;
  HAIRS[name] = {
    back({ X, k, w }) { if (W) shape([ell(X(-11 * k), -30, 112, 106), ell(X(-52 - 22 * k), 18, 52, 66), ell(X(-78 - 14 * k) + w * .06, 74, 44, 40)], HAIR, 3.4);
      else shape([ell(X(-12 * k), -30, 112, 106), ...[[-100, -12, 27], [-102, 32, 28], [-88, 68, 24], [96, -12, 23], [92, 30, 23], [78, 62, 18]].map(([x, y, r]) => ell(X(x - (x < 0 ? 14 : 28) * k) + w * .22, y, r))], HAIR, 3.4); },
    front(q) { (W ? HAIRS.radha0 : HAIRS.tied).front(q); } };
  TOPS[name] = { front(q) { DEVA.crown(q, o.tall, o.half, o.jewel); } };
  if (o.mous) BEARDS[name] = Object.assign(q => { if (o.mous !== 'beard') return; const { X, F, h } = q, J = h.jaw || 0, [x, y] = q.mouth, P2 = (a, b) => [X(a + F * (a < -40 ? .94 : a < -10 ? .85 : a < 10 ? .72 : a < 40 ? .8 : .9)), b];
    const bd = blob([P2(-72, 30), P2(-58, 72), P2(-30, 100 + J), P2(0, 112 + J), P2(30, 102 + J), P2(60, 70), P2(70, 28), P2(48, 54), [x + X(24), y - 14], [x, y - 22], [x - X(24), y - 14], P2(-50, 56)]); shape(bd, HAIR, 3.4); }, { over: q => BEARDS.indra.over(q) });
  EXTRAS[name] = {
    behind(R) { if (!W) return DEVA.mane(R, .66);
      const { B, h, at, ta, Q, w } = R, lag = w * .7 + R.sash * .25, a = headPoint(h, B, at, ta, -70, 40), b = headPoint(h, B, at, ta, 40, 40), f = (u, v, m = 0) => { const p = Q(u, v); return [p[0] + lag * m, Math.min(p[1], -30)]; };
      const m = blob([a, b, f(30, 1.0), f(20, .60, .4), f(0, .34, 1), f(-42, .30, 1), f(-72, .50, .8), f(-82, .86, .3)]); shape(m, HAIR, 4); inside(m, null, () => ink([f(-56, .96), f(-60, .70, .3), f(-40, .40, 1)], 3.8, HAIRL, .2, .3)); },
    chest(R) { const { Q } = R;
      if (W) { const t = tube([[...Q(27, 1.01), 11], [...Q(48, .89), 19], [...Q(46, .58), 17], [...Q(36, .24), 12]]); shape(t, o.stole[0], 4.4); inside(t, null, () => ink([Q(30, .99), Q(36, .8), Q(33, .55), Q(30, .26)], 8, o.stole[2], .5, .5)); }
      else DEVA.stole(R, ...o.stole);
      DEVA.pearls([Q(-25, 1.0), Q(-15, .87), Q(0, .825), Q(15, .87), Q(24, 1.0)], 5);
      const z = curve([Q(-34, 1.0), Q(-24, .76), Q(0, .66), Q(24, .76), Q(34, 1.0)]); if (!W) { line(z, 11); line(z, 5.4, DEVA.gold); } const p = Q(0, W ? .80 : .64); shape(ell(p[0], p[1], 9, 11), DEVA.gold, 3.2); fill(ell(p[0], p[1], 4.2), o.jewel); },
    arm(R, a) { if (!W) DEVA.armlet(R, a, o.jewel); } };
  CAST[name] = { title: o.title, prop: o.prop, gait: o.gait, skin: o.skin, hair: { style: name, c: o.hairc[0], l: o.hairc[1] }, tops: [name], ear: 'deva', beard: o.mous ? name : undefined,
    face: { lash: .3, brow: 1.15, browc: o.hairc[0], nose: 1.3, blush: .22, blushc: '#D96A50', iris: ['#3C2012', '#6E3F1E'], ey: 1, ...o.face },
    upper: W ? { kind: 'choli', c: o.blouse[0], fold: o.blouse[1], band: DEVA.gold, sleeve: .55 } : undefined,
    lower: W ? { kind: 'skirt', c: o.cloth[0], fold: o.cloth[1], band: DEVA.gold, band2: DEVA.lit, belt: DEVA.gold, flare: 34, long: .03, pleats: 5 } : { kind: 'dhoti', c: o.cloth[0], fold: o.cloth[1], hem: DEVA.gold },
    sash: W ? undefined : { c: o.sashc[0], fold: o.sashc[1] }, extras: [name], wrist: W ? [DEVA.gold, o.jewel, DEVA.gold] : [DEVA.gold], ankle: DEVA.gold };
}
// smooth centre parting for the goddess (Radha's front hair when she is loaded, else the pulled-back hair)
HAIRS.radha0 = { front(q) { (HAIRS.radha || HAIRS.tied).front(q); } };
const MAN = { leg: 1.32, torso: 1.17, arm: 1.22, head: .95, hand: 1.08, wide: 1.2, limb: 1.08, foot: 1.1, neck: 6 };
makeDeva('deva1', { title: 'God of the court (orange)', skin: { c: '#C98550', d: '#935527' }, hairc: ['#1D1210', '#54342A'], tall: 62, half: 52, jewel: '#1F8A77', mous: 'thin', prop: MAN, gait: { step: .60, tau: 0.66, amp: 18, dip: 5, lift: 28 },
  cloth: ['#EF7F22', '#BE5A0E'], sashc: ['#7A2A6A', '#56184A'], stole: ['#FFD25A', '#D29A1E', '#C8411E'], face: { h: 1.08, eye: .78, lip: '#7A2A26' } });
makeDeva('deva2', { title: 'Goddess of the court (green)', woman: 1, skin: { c: '#F1C08C', d: '#CB8C55' }, hairc: ['#24181A', '#57393A'], tall: 56, half: 46, jewel: '#C81E3A', prop: { leg: 1.3, torso: 1.08, arm: 1.16, head: .94, hand: 1.02, wide: .98, limb: .92, foot: .95, neck: 8 }, gait: { step: .50, tau: 0.64, amp: 11, dip: 3, lift: 18, sway: 3 },
  cloth: ['#1F9460', '#12704A'], blouse: ['#8E2350', '#6A143A'], stole: ['#57C08A', '#2E8B62', '#FFE59A'], face: { h: 1.02, round: .45, eye: .88, lash: 2, brow: .72, nose: 1.06, lip: '#A22A40', blush: .34 } });
makeDeva('deva3', { title: 'God of the court (rose)', skin: { c: '#A8693F', d: '#764122' }, hairc: ['#2A201C', '#6A5A52'], tall: 74, half: 48, jewel: '#7A3FB0', mous: 'beard', prop: { ...MAN, wide: 1.28, limb: 1.1, leg: 1.27, belly: .45 }, gait: { step: .56, tau: 0.72, amp: 13, dip: 5, sway: 5, lift: 22 },
  cloth: ['#E5618C', '#B83A66'], sashc: ['#1F7F8C', '#125A66'], stole: ['#FFF1D8', '#D9C39A', '#E5618C'], face: { w: 1.05, h: 1.06, round: .4, eye: .74, lip: '#6A2226' } });

// ---- src-cartoon/12-epic.js ----
// The churning of the ocean of milk: places svarga, ocean, deep and the great beings (EPIC). Needs ink.js, places.js; HELD needs body.js.
// Everything depends only on the arguments (t, pull ...): frames can be drawn in any order.
const EPIC = {};
(() => {
const { rnd, rect, grad, round, P, cloud, leaf, rock, scatter, hex } = PKIT;
const TAU = Math.PI * 2, sm = v => { v = clamp(v); return v * v * (3 - 2 * v); };
const union = (list, c, w = 5.5) => shape(list, c, w);
const stroke = (pts, w, c) => line(curve(pts), w, c);
const glowAt = (x, y, r, c, a) => { const s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, c); s.addColorStop(.35, c + '99'); s.addColorStop(1, c + '00'); const k = g.globalAlpha; g.globalAlpha = k * a; g.fillStyle = s; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.globalAlpha = k; };
const alpha = (a, f) => { const k = g.globalAlpha; g.globalAlpha = k * a; f(); g.globalAlpha = k; };
const puffs = (x, y, w, h, s, n, c, lw = 4.5, edge) => { const r = rnd(s), l = [ell(x, y, w * .5, h * .42)]; for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1; l.push(ell(x + u * w * .42, y - h * .22 * (1 - u * u) - r() * h * .1, w * (.11 + .05 * r()), h * (.3 + .14 * r()) * (1 - .35 * u * u))); } if (!edge) return union(l, c, lw); for (const p of l) line(p, 2 * lw, edge); for (const p of l) fill(p, c); };
const star = (x, y, r, c) => fill(poly([[x, y - r], [x + r * .25, y - r * .25], [x + r, y], [x + r * .25, y + r * .25], [x, y + r], [x - r * .25, y + r * .25], [x - r, y], [x - r * .25, y - r * .25]]), c);
const lotus = (x, y, s, c = '#F29BB4', d = '#D9708F') => place(x, y, 0, s, s, () => { for (const [a, l] of [[-1.25, 46], [1.25, 46], [-.75, 56], [.75, 56], [-.28, 62], [.28, 62], [0, 66]]) { const p = blob([[0, 4], [-15, -l * .5], [0, -l], [15, -l * .5]]); place(0, 0, a, 1, 1, () => shape(p, Math.abs(a) > 1 ? d : c, 3)); } });

// ====================================================================== places
// ---------- svarga ----------
const dome = (x, y, w, h) => { shape(blob([[x - w * .42, y], [x - w * .56, y - h * .34], [x - w * .34, y - h * .72], [x - w * .08, y - h * .9], [x, y - h * 1.04], [x + w * .08, y - h * .9], [x + w * .34, y - h * .72], [x + w * .56, y - h * .34], [x + w * .42, y], [x, y + h * .03]]), '#F2BE45', 4); for (const k of [-.24, 0, .24]) ink([[x + k * w * 1.5, y - 4], [x + k * w * 1.6, y - h * .45], [x + k * w * .2, y - h * .9]], 5, '#C98A26', .3, .1); fill(ell(x - w * .26, y - h * .5, w * .07, h * .2, .5), '#FFE39A'); round(x - w * .48, y - 6, w * .96, 20, 8, '#E7A93A'); shape(tube([[x, y - h, 9], [x, y - h * 1.35, 3]]), '#F2BE45', 3); shape(ell(x, y - h * 1.2, w * .06), '#F2BE45', 3); };
const column = (x, y, w, h, c = '#FBF3E4') => { const p = poly([[x - w / 2, y], [x - w * .4, y - h], [x + w * .4, y - h], [x + w / 2, y]]); shape(p, c, 3.5); rect(x + w * .12, y - h, w * .22, h, 'rgba(190,140,90,.28)'); shape(poly([[x - w * .72, y - h - 16], [x + w * .72, y - h - 16], [x + w * .48, y - h + 6], [x - w * .48, y - h + 6]]), '#F2BE45', 3); round(x - w * .66, y - 14, w * 1.32, 20, 4, '#F2BE45'); };
const tier = (x, y, w, h, n) => { shape(poly([[x - w / 2, y], [x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y]]), '#E9D3B4', 4); const s = w / n; for (let i = 0; i < n; i++) { const cx = x - w / 2 + s * (i + .5), a = s * .28; fill(blob([[cx - a, y - 4], [cx - a, y - h * .55], [cx, y - h * .82], [cx + a, y - h * .55], [cx + a, y - 4]]), '#B98A74'); } for (let i = 0; i <= n; i++) column(x - w / 2 + s * i, y, s * .17, h - 6); round(x - w / 2 - 22, y - h - 28, w + 44, 30, 6, '#FBF3E4'); rect(x - w / 2 - 22, y - h - 6, w + 44, 8, '#E7A93A'); };
function palace() {
  for (const s of [-1, 1]) { tier(s * 640, -470, 340, 180, 3); dome(s * 640, -678, 220, 170); column(s * 850, -470, 60, 330); dome(s * 850, -825, 90, 100); }
  tier(0, -470, 900, 230, 7); tier(0, -728, 560, 170, 5); for (const s of [-1, 1]) { dome(s * 370, -726, 150, 130); dome(s * 205, -924, 110, 100); }
  round(-190, -1010, 380, 90, 8, '#FBF3E4'); dome(0, -1008, 380, 300);
  for (let x = -760; x <= 760; x += 190) puffs(x, -430 + 24 * Math.sin(x), 420, 190, x + 900, 7, '#FFF0DC', 4);
}
function gate(x) { // a golden gate pillar on the cloud marble
  round(x - 110, -200, 220, 50, 10, '#F2BE45'); round(x - 90, -250, 180, 56, 8, '#FBF3E4');
  const p = poly([[x - 66, -246], [x - 54, -1030], [x + 54, -1030], [x + 66, -246]]); shape(p, '#F2BE45'); inside(p, null, () => { rect(x + 16, -1040, 60, 800, '#D79A2E'); rect(x - 40, -1040, 12, 800, '#FFE08A'); for (let y = -940; y < -300; y += 200) { rect(x - 80, y, 160, 46, '#FBF3E4'); for (let k = -48; k <= 48; k += 32) fill(ell(x + k, y + 23, 9), '#C9453F'); } });
  round(x - 96, -1070, 192, 48, 10, '#FBF3E4'); round(x - 122, -1108, 244, 44, 10, '#F2BE45'); dome(x, -1106, 150, 140);
}
function pond(x, y, w, seed) { // a floating lotus pond on a bed of cloud
  puffs(x, y + 46, w * 1.16, 110, seed, 8, '#FDE6D6', 4); shape(ell(x, y, w * .52, w * .085), '#FBF3E4'); shape(ell(x, y - 2, w * .46, w * .062), '#7FC7CE', 3.5);
  const r = rnd(seed + 3); for (let i = 0; i < 6; i++) { const px = x + (i / 5 - .5) * w * .72 + r() * 24, py = y - 6 + (r() - .5) * w * .06; shape(ell(px, py, 36, 11), '#5E9A6E', 3); if (i % 2 === 0) lotus(px + 6, py, .8 + r() * .3); }
}
const bank = (y, col, seed, p, amp = 70, lw = 4) => ({ p, res: .8, box: [-2900, y - 260, 2900, y + 420], draw: () => { const r = rnd(seed); for (let x = -2800; x < 2900; x += 330 + r() * 260) puffs(x, y + (r() - .5) * amp, 520 + r() * 300, 170 + r() * 90, x + 9000 | 0, 8, col, lw, '#D99A86'); rect(-2900, y + 20, 5800, 400, col); } });
const sparkleAir = (seed, n, col) => ({ p: 1, live: (t, a, b) => { const r = rnd(seed); for (let i = 0; i < n; i++) { const x = -2600 + r() * 5200, y = -1500 + r() * 1300, ph = r() * TAU, s = Math.sin(t * 1.4 + ph); if (s > .2 && x > a - 20 && x < b + 20) star(x, y + Math.sin(t * .4 + ph) * 14, 6 + 14 * (s - .2), col); } } });
const driftClouds = (p, list, col, speed) => ({ p, live: (t, a, b) => { for (const [x, y, w, s] of list) { const X = ((x + t * speed + 3000) % 6000 + 6000) % 6000 - 3000; if (X + w > a && X - w < b) puffs(X, y, w, w * .24, s, 7, col, 3, 'rgba(140,100,130,.45)'); } } });
const marble = () => {
  rect(-3600, -215, 7200, 1200, '#F6E7D6'); rect(-3600, -215, 7200, 30, '#FFF6E8'); rect(-3600, 190, 7200, 800, '#EDD6C8'); rect(-3600, 188, 7200, 8, '#E7B451');
  for (const y of [-130, -20, 110]) stroke([[-3600, y], [0, y], [3600, y]], 3, 'rgba(198,150,110,.4)');
  for (let x = -3600; x <= 3600; x += 300) line(poly([[x, -185], [x * 1.3, 188]], false), 3, 'rgba(198,150,110,.4)');
  scatter(81, -3500, 3500, -190, 620, 90, (x, y, k) => ink([[x - 90 - k * 80, y], [x - 20, y - 8 - k * 12], [x + 40, y + 6], [x + 110 + k * 70, y - 4]], 4 + k * 5, k > .5 ? 'rgba(255,255,255,.8)' : 'rgba(215,165,160,.28)'));
};
addPlace('svarga', () => [
  driftClouds(.05, [[-1500, -1300, 700, 3], [200, -1500, 500, 5], [1300, -1180, 800, 8], [-500, -1050, 420, 9]], '#FFE9C9', 6),
  bank(-560, '#F7CDB4', 13, .15),
  { p: .25, res: 1, box: [-1200, -1550, 1200, -280], draw: palace },
  bank(-350, '#FBDCC4', 27, .4),
  driftClouds(.5, [[-2000, -520, 640, 31], [-300, -330, 500, 32], [1500, -470, 700, 33]], '#FFEBD6', 14),
  { p: .85, res: 1.1, box: [-3200, -520, 3200, -100], draw: () => { const r = rnd(29); for (let x = -3100; x < 3200; x += 300 + r() * 200) puffs(x, -200, 460 + r() * 200, 170 + r() * 80, x + 7000 | 0, 8, '#FFF0DF', 3.5, '#D9A08A'); pond(-900, -300, 520, 4); pond(960, -290, 560, 11); } },
  { p: 1, res: 1.3, box: [-3600, -1350, 3600, 900], draw: () => { marble(); for (const x of [-1660, 1660]) gate(x); for (const x of [-2750, 2750]) gate(x); for (const [x, y, w] of [[-2200, -150, 620], [2200, -140, 640], [-3200, -140, 500], [3200, -150, 520]]) puffs(x, y, w, 180, x + 5000, 8, '#FFF8EE'); } },
  sparkleAir(83, 60, '#FFF6CF'), 'world',
  { p: 1.15, res: .9, box: [-3400, 240, 3400, 900], draw: () => { const r = rnd(67); for (let x = -3300; x < 3400; x += 380 + r() * 300) puffs(x, 620 + r() * 80 - (Math.abs(x) > 1000 ? 110 : 0), 560 + r() * 240, 220, x + 6000 | 0, 8, '#FFF6EA', 4.5); } }
], { sky: [['#8FC3E8', '#F6DEC8', '#FFE7A8'], ['#B493C4', '#F7A995', '#FFC873'], ['#171C48', '#393A75', '#8A6FA0']], tint: [['#FFFFFF', '#FFFFFF', '#FFFFFF'], ['#F6D5DD', '#FFE0B8', '#FACB9C'], ['#6A70B8', '#8883BC', '#8A78AC']] });

// ---------- ocean of milk ----------
// one row of swell: scalloped crests that travel
function swell(t, a, b, y, amp, len, speed, col, edge, lw, bottom = 900) {
  const off = t * speed, top = [], x0 = Math.floor((a - len - off % len) / len) * len + off % len;
  for (let x = x0; x < b + len * 2; x += len) { const k = Math.round((x - off) / len), h = amp * (1 + .35 * Math.sin(k * 2.3 + y)) * (1 + .18 * Math.sin(t * 1.1 + k)); top.push([x, y], [x + len * .35, y - h * .55], [x + len * .62, y - h], [x + len * .78, y - h * .62]); }
  const s = sample(top, false, 4), p = poly([...s, [s[s.length - 1][0], bottom], [s[0][0], bottom]]); fill(p, col);
  if (lw) line(poly(s, false), lw, edge);
  for (let x = x0; x < b + len; x += len) ink([[x + len * .3, y - amp * .12], [x + len * .52, y - amp * .55], [x + len * .66, y - amp * .72]], Math.max(3, amp * .16), '#FFFFFF', .1, .4);
}
const seaStorm = light => sm(light - 1);
const milk = (light, a, b) => hex(a, b, seaStorm(light));
const ROWS = [[-322, 7, 120, 9, '#C6DCEA'], [-292, 11, 170, -14, '#D3E5EF'], [-250, 16, 230, 20, '#C2D9EA'], [-192, 22, 310, -26, '#DCEBF2'], [-115, 30, 390, 34, '#C9DEEC'], [-15, 38, 470, -40, '#E3EFF3']];
const sea = { p: 1, live: (t, a, b, light) => { const st = seaStorm(light);
  rect(a - 50, -330, b - a + 100, 1300, milk(light, '#D8E9F0', '#8E93AC'));
  ROWS.forEach(([y, amp, len, v, c], i) => swell(t, a, b, y, amp * (1 + st * .9), len, v * (1 + st), milk(light, c, ['#77789C', '#8A8DAE', '#6E6F94'][i % 3]), milk(light, i > 2 ? '#5F7FA8' : '#8FAAC6', '#3B3558'), i > 1 ? 3.5 : 2.5));
  const r = rnd(87); for (let i = 0; i < 90; i++) { const x = -2600 + r() * 5200, v = r(), y = -310 + v * 280, s = Math.sin(t * 1.5 + r() * TAU); if (s > .3 && x > a && x < b) star(x, y, (5 + 12 * v) * (s - .2), light > 1.4 ? '#B9E86B' : '#FFFFFF'); }
} };
const frontWater = (t, light) => { g.save(); const p = new Path2D(); p.rect(-432, 0, 864, 1500); g.clip(p);
  swell(t, -500, 500, 72, 22, 230, 30, milk(light, '#CFE3EF', '#7C7FA2'), milk(light, '#4F719C', '#332D50'), 5.5, 1500);
  swell(t, -500, 500, 170, 28, 300, -40, milk(light, '#BAD4E8', '#63658A'), milk(light, '#4F719C', '#332D50'), 5.5, 1500);
  swell(t, -500, 500, 320, 34, 380, 46, milk(light, '#A5C4DF', '#4B4D73'), milk(light, '#45648F', '#282440'), 5.5, 1500);
  swell(t, -500, 500, 500, 36, 420, -52, milk(light, '#93B5D6', '#383A5E'), milk(light, '#45648F', '#282440'), 5.5, 1500);
  swell(t, -500, 500, 720, 40, 460, 58, milk(light, '#82A6CC', '#2A2B4A'), milk(light, '#3D5A84', '#1E1B36'), 5.5, 1500);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) fill(ell(s * (424 - i * 25), 70 + 7 * Math.sin(t * 2.4 + i * 1.7), 24 - i * 3, 12 - i), '#FFFFFF');
  g.restore(); };
function shore(s) { // s -1 left, 1 right
  const X = v => s * v, top = [[X(3700), -40], [X(2400), -52], [X(1500), -34], [X(900), -46], [X(560), -32], [X(446), -24], [X(424), 6]];
  const cliff = [[X(442), 70], [X(418), 150], [X(450), 260], [X(430), 420], [X(468), 620], [X(455), 1000], [X(3700), 1000]];
  const p = poly([...sample(top, false, 6), ...cliff]); shape(p, '#C9A67C');
  inside(p, null, () => {
    rect(Math.min(X(400), X(3800)), 46, 3400, 1000, '#A98A72'); rect(Math.min(X(400), X(3800)), 290, 3400, 800, '#8E7268');
    for (const [y, c] of [[46, '#C3A283']]) { const r = rnd(y + s + 5); for (let v = 430; v < 3500;) { const w = 220 + r() * 300, h = 110 + r() * 110; shape(blob([[X(v), y - 20], [X(v + w * .5), y - 26], [X(v + w), y - 14], [X(v + w * .9), y + h], [X(v + w * .5), y + h + 26], [X(v + w * .12), y + h - 10]]), c, 3.5); v += w * .94; } }
    const r = rnd(s + 9); for (let i = 0; i < 46; i++) { const v = 440 + r() * 3000, y = 240 + r() * 620, w = 90 + r() * 240; ink([[X(v), y], [X(v + w * .4), y + 6 - r() * 20], [X(v + w), y + r() * 14]], 7, i % 3 ? '#765D58' : '#C3A283', .2, .1); }
    const sand = poly([...sample(top, false, 6), [X(424), 30], [X(700), 52], [X(1200), 36], [X(2000), 56], [X(3700), 40], [X(3700), -90]]); fill(sand, '#E9CFA0'); line(sand, 4.5);
    scatter(88 + s, 450, 3400, -20, 34, 130, (v, y, k) => fill(ell(X(v), y, 6 + k * 14, 3 + k * 5), k > .5 ? '#D4B383' : '#F7E3BA'));
  });
  for (const [v, y, w] of [[1980, -24, 300], [2360, 10, 190], [2900, -30, 420], [1560, -34, 120]]) rock(X(v), y, w, w * .62, '#D3BFA6', '#A58F86');
  for (const [v, y, sc] of [[640, -22, .5], [1250, -26, .7], [2150, 6, .8]]) place(X(v), y, 0, sc, sc, () => { shape(blob([[-30, 4], [-34, -22], [0, -40], [34, -22], [30, 4]]), '#F6E3D6', 4); for (const k of [-18, 0, 18]) ink([[0, 2], [k, -30]], 3.5, '#C79A8E'); });
}
function ridge(seed, base, h, col, span) { const r = rnd(seed); for (let x = -span; x < span; x += 500 + r() * 900) { const w = 340 + r() * 500, k = h * (.4 + r() * .6); shape(blob([[x - w / 2, base], [x - w * .26, base - k * .55], [x - w * .05, base - k], [x + w * .12, base - k * .7], [x + w * .28, base - k * .76], [x + w / 2, base], [x, base + 10]]), col, 3.5); } }
const seaBack = () => [
  ((d, st) => ({ ...d, live: (t, x0, x1, light) => { const n = st(light); if (n < .99) alpha(1 - n, () => d.live(t, x0, x1, light)); } }))(driftClouds(.05, [[-1600, -1250, 640, 21], [0, -1420, 420, 22], [900, -1000, 760, 23], [-700, -780, 500, 24]], 'rgba(255,246,236,.85)', 7), l => seaStorm(l)),   // the fair-weather clouds go when the storm comes
  { p: .1, res: .6, box: [-2200, -640, 2200, -300], draw: () => { ridge(91, -326, 190, '#B7BFDB', 2100); for (let x = -2100; x < 2100; x += 260) puffs(x, -346, 420, 90, x + 4000, 7, '#EFE6EE', 2.5); } },
  { p: .02, live: (t, a, b, light) => { const n = seaStorm(light); if (n < .01) return; alpha(n, () => { const r = rnd(95); for (let i = 0; i < 22; i++) { const x = -2400 + i * 230 + r() * 100, y = -1450 + r() * 330 + 20 * Math.sin(t * .3 + i); puffs((x + t * 16 + 2600) % 5200 - 2600, y, 620, 200, i + 40, 8, i % 3 ? '#3B2F5C' : '#2E2647', 4); } glowAt(0, -330, 1100, '#9BE060', .35 + .08 * Math.sin(t * 2)); }); } },
  sea];
const SEAO = { sky: [['#9DB9E6', '#D9DCF2', '#FFF0E2'], ['#9C8CC6', '#F2B4B4', '#FFD49A'], ['#151030', '#3A2A5E', '#6E8A5A'], (e, n) => { if (n >= 1) return; const k = g.globalAlpha; g.globalAlpha = 1 - n; glowAt(1480, lerp(190, 330, e), 430, '#FFEEAF', .8); fill(ell(1480, lerp(190, 330, e), 80 + 20 * e), hex('#FFFBE0', '#FFE7A0', e)); g.globalAlpha = k; }], tint: [['#FFFFFF', '#FFFFFF', '#FFFFFF'], ['#F4D4DE', '#FFDDBC', '#F6CBA8'], ['#B4A6DA', '#CCCFD0', '#AEC0B0']] };
addPlace('ocean', () => [...seaBack(),
  { p: 1, res: 1.2, box: [-3700, -340, 3700, 1000], draw: () => { shore(-1); shore(1); } },
  'world',
  { p: 1, live: (t, a, b, light) => frontWater(t, light) }
], SEAO);
// nothing but water: people stand in it. Draw EPIC.wade last inside `world`
addPlace('sea', () => [...seaBack(), 'world'], SEAO);
// a long natural beach, the sea behind it
const sandTop = x => -84 + 12 * Math.sin(x / 520) + 7 * Math.sin(x / 190 + 1);
addPlace('beach', () => [...seaBack(),
  { p: 1, live: (t, a, b, light) => { const p = [[a - 60, 40], [b + 60, 40]], q = []; for (let x = b + 60; x >= a - 60; x -= 40) q.push([x, sandTop(x) - 30 - 10 * Math.sin(t * .9 + x / 400) - 5 * Math.sin(x / 70 + t)]); fill(poly([...p, ...q]), milk(light, '#F4FAFB', '#A9A8C4')); } },
  { p: 1, res: 1, box: [-3700, -140, 4600, 1000], draw: () => { const top = []; for (let x = -3700; x <= 4600; x += 40) top.push([x, sandTop(x)]); const p = poly([...top, [4600, 1000], [-3700, 1000]]); fill(p, '#E9CFA0'); line(poly(top, false), 4, '#B08D62');
    inside(p, null, () => { fill(poly([...top, ...top.slice().reverse().map(([x, y]) => [x, y + 44 + 12 * Math.sin(x / 260)])]), '#D3B384'); const r = rnd(71);
      for (let i = 0; i < 100; i++) { const x = -3650 + r() * 8200, y = 0 + r() * 900, w = 120 + r() * 260; ink([[x, y], [x + w * .5, y - 8 - r() * 10], [x + w, y]], 6, i % 3 ? '#DCBD8B' : '#F5E1BA', .1, .1); }
      for (let i = 0; i < 135; i++) { const x = -3650 + r() * 8200, y = -20 + r() * 900; fill(ell(x, y, 5 + r() * 9, 4 + r() * 4), r() < .5 ? '#C6A271' : '#F7EBD0'); } }); } },
  'world'], SEAO);
// water in front of people who stand in the sea. xs = [[x, half width]] of the legs; y = the water line
EPIC.wade = (t, cam, light, xs = [], y = -128) => { const a = cam.x - 960 / cam.z - 80, b = cam.x + 960 / cam.z + 80, m = (d, n) => milk(light, d, n), bottom = cam.y + 540 / cam.z + 60, k = 1 + seaStorm(light) * .7;
  g.save(); g.globalAlpha *= .84; swell(t, a, b, y, 13 * k, 250, 26, m('#CFE3EF', '#7C7FA2'), m('#5F86B0', '#332D50'), 4.5, y + 130); g.restore();
  const R = [['#C4DBEA', '#6F7196'], ['#B2CEE4', '#5D5F86'], ['#9CBEDB', '#494B72'], ['#88ADD0', '#383A5E'], ['#789FC6', '#2A2B4A']]; for (let i = 0; i < R.length; i++) { const yy = y + 66 + i * (62 + i * 24); if (yy - 60 < bottom) swell(t, a, b, yy, (18 + i * 5) * k, 290 + i * 60, (i % 2 ? 40 : -36) * (1 + i * .1), m(...R[i]), m('#5478A4', '#2A2545'), 4.8, bottom); }
  for (const [x, w] of xs) { const s = Math.sin(t * 2.3 + x); for (const [q, al] of [[1, .95], [1.75, .5]]) { const e = ell(x + 6 * s, y + 8 + (q - 1) * 14, w * q * (1 + .05 * s), 15 * q); g.save(); g.globalAlpha *= al; if (q < 1.2) { const l = new Path2D(); for (let i = 0; i <= 9; i++) { const u = i / 9 * 2 - 1; l.addPath(ell(x + u * w + 5 * s, y + 9 - 7 * (1 - u * u) + 3 * Math.sin(t * 3 + i * 2), 15 + 7 * Math.abs(Math.sin(i * 2.1 + x)), 9)); } fill(l, m('#FFFFFF', '#C7C6DC')); } else line(e, 4, m('#FFFFFF', '#B9B8D2')); g.restore(); } } };
// drops thrown up by legs that run through water
EPIC.splash = (t, x, y, k = 1, seed = 0) => { for (let i = 0; i < 14; i++) { const u = (t * 2.4 + i / 14 + seed) % 1, h = k => { const v = Math.sin((i + 1) * 91.7 + k * 47.3 + seed * 13) * 9631.7; return v - Math.floor(v); }, vx = (h(1) - .68) * 420, vy = 130 + h(2) * 260; fill(ell(x + vx * u, y - vy * u + 330 * u * u, 10 * (1 - u) * k + 3, 12 * (1 - u) * k + 3), i % 3 ? '#E4EEF6' : '#A9C4DE'); } };

// ---------- under the ocean ----------
const weed = (x, y, h, s, c, t) => { const pts = []; for (let i = 0; i <= 6; i++) { const u = i / 6; pts.push([x + Math.sin(u * 4 + s + t * .9) * 36 * u, y - h * u, 17 * (1 - u * .85)]); } shape(tube(pts), c, 3.5); };
function coral(x, y, s, c, seed) { const r = rnd(seed), parts = []; const grow = (x0, y0, a, l, w, d) => { const x1 = x0 + Math.cos(a) * l, y1 = y0 + Math.sin(a) * l; parts.push(tube([[x0, y0, w], [x1, y1, w * .72]])); if (d) for (const k of [-1, 1]) grow(x1, y1, a + k * (.35 + r() * .3), l * .76, w * .72, d - 1); }; place(x, y, 0, s, s, () => { grow(0, 0, -1.57, 110, 30, 3); union(parts, c, 4); }); }
const fan = (x, y, s, c) => place(x, y, 0, s, s, () => { shape(blob([[0, 0], [-90, -70], [-110, -170], [-40, -240], [50, -235], [115, -160], [90, -65]]), c, 4); for (let i = -4; i <= 4; i++) ink([[0, -4], [i * 14, -90], [i * 27, -205 + Math.abs(i) * 12]], 5, 'rgba(255,235,220,.55)', .5, .1); });
function reefSide(s, p) { const X = v => s * v; rock(X(1900), 760, 900, 700, '#3F7D86', '#2B5A70'); rock(X(1350), 800, 600, 340, '#4A8B8E', '#33677A'); coral(X(1650), 160, 1.5, '#D96A72', 3 + s); coral(X(1280), 500, 1.1, '#E39A55', 8 + s); fan(X(2050), 120, 1.5, '#9C6BB0'); fan(X(1120), 640, .9, '#D9728F'); coral(X(2350), 400, 1.3, '#8E7BC4', 12 + s); rock(X(1050), 860, 420, 220, '#557F8A', '#3B6374'); }
addPlace('deep', () => [
  { p: .25, res: .6, box: [-2600, -500, 2600, 900], draw: () => { const r = rnd(101); for (let x = -2500; x < 2500; x += 240 + r() * 320) { const w = 420 + r() * 420, h = 200 + r() * 460 * (.35 + Math.abs(x) / 2500); rock(x, 640, w, h, '#2F6E80', '#276072'); } rect(-2600, 640, 5200, 300, '#276072'); } },
  { p: .1, live: (t, a, b, light) => { g.globalCompositeOperation = 'lighter'; const r = rnd(103), k = 1 - .65 * sm(light - 1); for (let i = 0; i < 9; i++) { const x = -1800 + i * 450 + r() * 200 + Math.sin(t * .35 + i * 2) * 70, w = 60 + r() * 130, q = .6 + .4 * Math.sin(t * .6 + i * 1.9); const s = g.createLinearGradient(0, -1900, 0, 500); s.addColorStop(0, `rgba(150,235,215,${(.2 * q * k).toFixed(3)})`); s.addColorStop(1, 'rgba(150,235,215,0)'); P(s, [x - w / 2, -1900], [x + w / 2, -1900], [x + w * 2 + 420, 500], [x - w * .6 + 420, 500]); } g.globalCompositeOperation = 'source-over'; } },
  { p: .5, res: .7, box: [-2800, 0, 2800, 1100], draw: () => { rock(-1700, 820, 800, 460, '#356F7C', '#285468'); rock(1750, 850, 900, 520, '#356F7C', '#285468'); for (const [x, y, s, c] of [[-1500, 500, 1, '#8D5F8A'], [1550, 480, 1.1, '#B06A6E'], [-2200, 520, 1.3, '#B06A6E'], [2250, 560, 1, '#8D5F8A']]) coral(x, y, s, c, x + 3000 | 0); const r = rnd(105); for (let x = -2700; x < 2800; x += 380) rock(x, 900 + r() * 60, 520 + r() * 200, 160 + r() * 90, '#2C5F6C', '#23495C'); rect(-2800, 890, 5600, 300, '#23495C'); } },
  { p: 1, res: 1, box: [-3000, -700, 3000, 1100], draw: () => { reefSide(-1); reefSide(1); const r = rnd(107); for (let x = -2900; x < 3000; x += 420) rock(x + r() * 100, 1060, 620, 170 + r() * 80, '#244A5C', '#1C3B4E'); rect(-3000, 1050, 6000, 100, '#1C3B4E'); } },
  { p: 1, live: (t, a, b) => { const r = rnd(109); for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, x = s * (1150 + r() * 1100), y = 500 + r() * 420 - (Math.abs(x) - 1150) * .25, h = 160 + r() * 260; if (x > a - 100 && x < b + 100) weed(x, y + 40, h, i, i % 3 ? '#3E8C6A' : '#5AA06A', t); } } },
  'world',
  { p: 1, live: (t, a, b) => { const r = rnd(111), span = b - a; for (let i = 0; i < 80; i++) { const x0 = -2600 + r() * 5200, y0 = r() * 2600, k = .4 + r() * r() * 1.6, ph = r() * TAU, y = 800 - (y0 + t * (70 + 60 * k)) % 2600, x = x0 + Math.sin(t * 1.5 + ph) * 18; if (x < a - 30 || x > b + 30) continue; alpha(.75, () => { line(ell(x, y, 11 * k), 2.6, '#CFF5EE'); fill(ell(x - 3.5 * k, y - 3.5 * k, 3 * k), '#FFFFFF'); }); } } }
], { sky: [['#3FA9A8', '#1F6B85', '#0D2C47'], ['#5BA49A', '#2C627C', '#14284A'], ['#1C4A62', '#112C48', '#060E20'], () => {}], tint: [['#FFFFFF', '#FFFFFF', '#FFFFFF'], ['#FFEBD0', '#F0E2D0', '#D8D0D8'], ['#8496C0', '#7488B0', '#60709C']] });

// ====================================================================== the mountain
const PEAK = -1250, BASE = 90;
const HW = [[90, 262], [0, 236], [-150, 224], [-330, 196], [-500, 214], [-660, 176], [-800, 168], [-940, 122], [-1080, 108], [-1170, 62], [-1250, 12]]; // y, half width
const hw = y => { if (y >= HW[0][0]) return HW[0][1]; for (let i = 1; i < HW.length; i++) if (y >= HW[i][0]) { const [y0, w0] = HW[i - 1], [y1, w1] = HW[i]; return lerp(w0, w1, (y0 - y) / (y0 - y1)); } return 0; };
const EDGE = s => HW.map(([y, w], i) => [s * (w + (i % 2 ? 12 : -6) * (i && i < HW.length - 1 ? 1 : 0)), y]);
const mountainPath = () => { const l = EDGE(-1), r = EDGE(1).reverse(), jag = a => { const o = []; a.forEach((p, i) => { o.push(p); if (i < a.length - 1) { const q = a[i + 1]; o.push([lerp(p[0], q[0], .45) * 1.08, lerp(p[1], q[1], .45)], [lerp(p[0], q[0], .6) * .95, lerp(p[1], q[1], .6)]); } }); return o; }; return poly([...jag(l), ...jag(r)]); };
// features fixed on the round surface of the mountain, so that they travel and foreshorten as it turns
const round3 = (n, seed, spin, f) => { const r = rnd(seed); for (let i = 0; i < n; i++) { const th = i / n * TAU + r() * .5 + spin, a = r(), b = r(), c = Math.cos(th); if (c > .08) f(Math.sin(th), c, a, b, i); } };
function crag(S, C, y0, y1, w, col, lit) { // a tall rock facet from y0 (bottom) to y1
  const X = (y, o) => S * hw(y) * .96 + o * C, ym = lerp(y0, y1, .55);
  const p = poly([[X(y0, -w * .5), y0], [X(ym, -w * .42), ym + 20], [X(y1, -w * .08), y1], [X(y1 + 46, w * .3), y1 + 46], [X(ym, w * .34), ym - 16], [X(y0, w * .56), y0]]); fill(p, col); line(p, 3.5);
  ink([[X(y1, -w * .08), y1 + 6], [X(ym, -w * .3), ym + 14], [X(y0, -w * .36), y0 - 14]], 9 * C + 2, lit, .7, .1);
}
const tree = (x, y, s, c, fx = 1) => place(x, y, 0, s * fx, s, () => { shape(tube([[0, 8, 8], [0, -30, 6]]), '#6E5340', 3.5); union([ell(0, -58, 36, 32), ell(-30, -38, 27, 22), ell(30, -40, 29, 23)], c, 4); fill(ell(-10, -70, 17, 11, -.4), 'rgba(235,255,170,.34)'); });
function falls(t, S, C, y0, y1, w, seed) {
  const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8, y = lerp(y0, y1, u); pts.push([S * hw(y) * .97 + Math.sin(u * 7 + seed) * 7 * C, y, w * C * (.35 + .65 * u)]); }
  const p = tube(pts); shape(p, '#BFE4F2', 3); inside(p, null, () => { for (let k = 0; k < 14; k++) { const u = ((k / 14 + t * .45) % 1), y = lerp(y0, y1, u), x = S * hw(y) * .97 + ((k % 3) - 1) * w * C * .5; ink([[x, y - 30], [x, y + 26]], 7 * C + 2, '#FFFFFF'); } });
  const x = S * hw(y1) * .97; union([ell(x - 22 * C, y1 + 6, 26 * C, 16), ell(x + 4 * C, y1 - 6 + 4 * Math.sin(t * 6 + seed), 30 * C, 22), ell(x + 30 * C, y1 + 8, 22 * C, 13)], '#FFFFFF', 3);
}
EPIC.mandara = (t, o = {}) => {
  const spin = o.spin || 0, p = mountainPath();
  shape(p, '#8C85A6', 6);
  inside(p, null, () => {
    // bands of light and shade belong to the sun, not to the rock
    P('#9D97B6', [-400, 120], [-400, -1300], [-20, -1270], [-90, -900], [-40, -620], [-130, -260], [-80, 120]);
    P('#716A8E', [400, 120], [400, -1300], [10, -1260], [70, -920], [46, -660], [118, -330], [96, 120]);
    round3(12, 201, spin, (S, C, a, b, i) => crag(S, C, 110 - (i % 2) * 40, -300 - a * 260, 110 + b * 60, S < -.15 ? '#A7A1BE' : S < .4 ? '#8F88A9' : '#6E6789', '#C3BDD6'));
    round3(10, 202, spin, (S, C, a, b) => crag(S, C, -440 - a * 140, -790 - b * 200, 80 + a * 50, S < -.15 ? '#ADA7C3' : S < .4 ? '#918AAB' : '#716A8C', '#C9C3DA'));
    round3(6, 203, spin, (S, C, a, b) => crag(S, C, -860 - a * 60, -1140 - b * 90, 60, S < 0 ? '#B3ADC8' : '#7C7597', '#D2CCE2'));
    // green ledges with trees
    for (const [y, n, sd, s] of [[-150, 8, 211, 1.15], [-500, 9, 212, 1.05], [-800, 7, 213, .9], [-1075, 6, 214, .72]]) {
      round3(n, sd, spin, (S, C, a, b, i) => { const yy = y + (a - .5) * 70, x = S * hw(yy) * (.9 + .08 * b); union([ell(x, yy + 8, 78 * C, 20), ell(x - 40 * C, yy + 2, 36 * C, 20), ell(x + 34 * C, yy + 4, 42 * C, 22)], S < .3 ? '#6FA052' : '#4E7E48', 3.5); if (i % 3 !== 1) tree(x + (b - .5) * 50 * C, yy, s * (.8 + a * .5), S < .3 ? '#5C9A4C' : '#3F7446', .35 + .65 * C); });
    }
  });
  round3(3, 221, spin + .4, (S, C, a, b, i) => falls(t, S * .9, C, [-760, -480, -980][i], [-470, -40, -700][i], 26, i * 3));
  // the crown of the peak
  for (const [x, y, s] of [[-46, -1150, .62], [40, -1125, .7], [-4, -1222, .55]]) tree(x * (1 + .2 * Math.sin(spin)), y, s, '#5C9A4C');
  round3(7, 231, spin, (S, C, a, b) => { const y = -250 - a * 800, x = S * (hw(y) + 4); tree(x, y, .55 + b * .35, S < .2 ? '#5C9A4C' : '#3F7446', .5 + .5 * C); });
  if (o.foam !== 0) { const l = []; for (let i = 0; i <= 14; i++) { const u = i / 14 * 2 - 1, w = Math.sin(t * 3 + i * 1.9); l.push(ell(u * 300 + 10 * w, 40 - 10 * (1 - u * u) + 6 * w, 40 + 12 * Math.sin(i * 2.7 + t * 2), 24 + 7 * w)); } union(l, '#FFFFFF', 4.5); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const u = (t * .7 + i / 4 + (s > 0 ? .13 : 0)) % 1; alpha(1 - u, () => fill(ell(s * (290 + u * 110), 30 - Math.sin(u * 3.14) * 46, 10 - u * 5), '#FFFFFF')); } }
};

// ====================================================================== the great serpent
const VG = '#6E9E3F', VGD = '#4C7A34', VBELLY = '#F1E3AE', VGOLD = '#E9B93C', R0 = 37;
let RT = 0;   // the time, so that the held snake keeps moving a little: a slow wave runs down the body
let SLACK = 0;   // nobody pulls: the rope hangs down into the sea on both sides
const ropeY = x => -430 + SLACK * 345 * sm((Math.abs(x) - 215) / 250) + (9 * Math.cos(x / 95) + 7 * Math.sin(x / 150 - RT * 2.6)) * sm((Math.abs(x) - 250) / 200);
// body through points [x, y, r, s]; s = place along the rope, which the scale marks follow
function body(pts, pull, o = {}) {
  const A = [], B = [], N = pts.length, dir = i => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)]; return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  const off = (i, k) => { const p = pts[i], a = dir(i); return [p[0] - Math.sin(a) * p[2] * k, p[1] + Math.cos(a) * p[2] * k]; }; // drawn left to right: k > 0 = the belly side
  for (let i = 0; i < N; i++) { A.push(off(i, -1)); B.push(off(i, 1)); }
  const path = poly([...A, ...B.slice().reverse()]);
  g.strokeStyle = INK; g.lineWidth = 12; g.lineCap = 'butt'; g.lineJoin = 'round'; g.stroke(poly(A, false)); g.stroke(poly(B, false));
  if (o.cap1) { const c = ell(pts[N - 1][0], pts[N - 1][1], pts[N - 1][2]); line(c, 12); fill(c, VG); }
  fill(path, VG);
  // p[4], p[5] = where the pale belly begins and ends across the body (default .3 to .95, seen from the side); p[6] 0..1 = seen from the front (the hood)
  const bl = i => pts[i][4] ?? .3, bh = i => pts[i][5] ?? .95, fr = i => pts[i][6] || 0;
  const strip = (k0, k1, c) => { const a = [], b = []; for (let i = 0; i < N; i++) { a.push(off(i, k0)); b.push(off(i, k1)); } fill(poly([...a, ...b.reverse()]), c); };
  const strip2 = (f0, f1, c) => { const a = [], b = []; for (let i = 0; i < N; i++) { a.push(off(i, f0(i))); b.push(off(i, f1(i))); } fill(poly([...a, ...b.reverse()]), c); };
  strip2(i => lerp(-.95, -.985, fr(i)), i => lerp(-.62, -.86, fr(i)), '#8CBA4C'); strip2(i => lerp(.97, .56, fr(i)), i => .985, VGD); strip2(bl, bh, VBELLY);
  line(poly(pts.map((_, i) => off(i, bl(i))), false), 3.5, '#8A8A3A'); if (pts.some(p => p[6])) line(poly(pts.map((_, i) => off(i, bh(i))), false), 3.5, '#8A8A3A');
  // marks every 46 px along the body
  const S = 46; for (let m = Math.ceil((pts[0][3] - pull) / S), i = 0; m * S + pull <= pts[N - 1][3]; m++) {
    const s = m * S + pull; while (i < N - 2 && pts[i + 1][3] < s) i++;
    const u = clamp((s - pts[i][3]) / ((pts[i + 1][3] - pts[i][3]) || 1)), x = lerp(pts[i][0], pts[i + 1][0], u), y = lerp(pts[i][1], pts[i + 1][1], u), r = lerp(pts[i][2], pts[i + 1][2], u), a = dir(i), hd = fr(i);
    { const e = off(i, bl(i) + .06), f = off(i, bh(i) - .05), q = [(e[0] + f[0]) / 2 - Math.cos(a) * (7 + 7 * hd), (e[1] + f[1]) / 2 - Math.sin(a) * (7 + 7 * hd)]; ink([e, q, f], 3 + 1.6 * hd, '#C9AE68', .4, .4); }
    if (hd > .5) continue; g.save(); g.globalAlpha *= 1 - hd * 2;
    place(x, y, a, Math.min(1.25, r / R0), Math.min(1.25, r / R0), () => {
      g.beginPath(); for (const [dx, dy] of [[0, -24], [23, -9], [0, 4]]) { g.moveTo(dx - 9, dy - 9); g.quadraticCurveTo(dx + 16, dy, dx - 9, dy + 9); } g.strokeStyle = VGD; g.lineWidth = 3.4; g.lineCap = 'round'; g.stroke();
      if (((m % 3) + 3) % 3 === 0) shape(poly([[-2, -21], [9, -10], [-2, 1], [-13, -10]]), VGOLD, 2.6);
    }); g.restore();
  }
  if (o.shine !== 0) { const q = pts.map((_, i) => i).filter(i => fr(i) < .35); if (q.length > 2) line(poly(q.map(i => off(i, -.5)), false), 5, 'rgba(226,245,150,.55)'); }
  return { off, dir, fr };
}
let GRIPS = [];   // where hands hold the body: it is pressed thinner there and swells a little beside the fist
const press = x => { let k = 1; for (const q of GRIPS) { const d = Math.abs(x - q); if (d < 110) k *= 1 - .17 * Math.exp(-((d / 30) ** 2)) + .07 * Math.exp(-(((d - 58) / 20) ** 2)); } return k; };
const run = (x0, x1, pull, r, step = 14) => { const o = [], n = Math.max(2, Math.ceil(Math.abs(x1 - x0) / step)); for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); o.push([x, ropeY(x), r(x) * press(x), x]); } return o; };
const tailR = pull => x => R0 * (1 - .4 * sm((x - 900) / (1750 + pull - 1160)));
const flick = t => { const u = t % 2.9; return u > .75 ? 0 : Math.sin(u / .75 * Math.PI); };                    // the tongue, now and then
// the head, drawn so that it grows out of the hood: no line at the back of the skull, the pale throat runs on into the belly
function cobraHead(t, x, y, a, o = {}) {
  const fear = o.fear || 0, st = o.strain || 0, T = flick(t), open = clamp(.75 * fear + .22 * st + .1 * T), jaw = open * .34;
  place(x, y, a, 1, 1, () => {
    if (T > .04 || fear > .4) { const l = Math.max(T, fear * .7), w = 9 * Math.sin(t * 21) * l; ink([[128, 24 + 20 * open], [168 + 26 * l, 26 + 24 * open + w], [178 + 52 * l, 18 + 26 * open + w * 1.6]], 6.5, '#B3263E', .5, .3); ink([[166 + 26 * l, 26 + 24 * open + w], [176 + 50 * l, 40 + 26 * open + w * 1.4]], 5, '#B3263E', .5, .2); }
    place(-34, 20, jaw, 1, 1, () => { const J = blob([[-24, -20], [40, -8], [120, -6], [174, -8], [180, 6], [150, 22], [92, 34], [34, 46], [8, 58], [-14, 48], [-20, 10]]); line(curve([[172, -8], [181, 5], [152, 21], [94, 33], [44, 45], [22, 54]]), 2 * L); fill(J, VBELLY); inside(J, null, () => { if (open > .06) fill(blob([[0, -26], [90, -14], [190, -24], [170, 4], [90, 10], [10, 6]]), '#8E2A3C'); ink([[128, 24], [70, 36], [22, 52]], 7, '#DCC68A', .3, .3); }); });
    shape(ell(112, -56, 12, 14), '#83B34A', 4.6); fill(ell(118, -56, 5, 8), '#1A0E08');
    const D = blob([[-104, 26], [-104, -40], [-62, -92], [8, -106], [70, -92], [122, -54], [160, -26], [171, 0], [154, 17], [92, 20], [30, 24], [-30, 40], [-80, 46]]);
    line(curve([[-58, -93], [8, -106], [70, -92], [122, -54], [160, -26], [171, 0], [154, 17], [120, 19]]), 2 * L);
    const G = g.createLinearGradient(-100, 10, 10, -20); G.addColorStop(0, VG); G.addColorStop(1, '#83B34A'); fill(D, G);
    inside(D, null, () => { fill(blob([[-60, -100], [20, -130], [100, -104], [66, -86], [-6, -88], [-50, -70]]), '#9CC95C'); fill(blob([[-20, 60], [-14, 28], [2, 13], [60, 6], [175, 4], [170, 40], [20, 60]]), VBELLY); for (const [u, v] of [[-62, -34], [-40, -58], [-70, -4], [-36, -22], [-14, -44], [-86, -24], [-12, -4]]) ink([[u - 11, v - 6], [u, v + 5], [u + 11, v - 6]], 3, VGD, .3, .3); });
    ink([[162, 12], [120, 15], [70, 13], [26, 18], [-8, 6], [-20, -7]], 5.6, INK, .2, .5);
    if (open > .15) for (const u of [128, 104]) shape(tube([[u, 14, 5], [u - 3, 24, 3.6], [u - 9, 36, .8]]), '#FFF9E6', 2.8);
    const bl = Math.max(0, 1 - Math.abs((t % 3.7) - 3.5) / .09), e = ell(52, -38, 25, 23 + 3 * fear); shape(e, '#FFEFB0', 4.4);
    inside(e, null, () => { fill(ell(58, -37, 19, 19), '#D98A1E'); fill(ell(60, -37, lerp(5.5, 3.4, fear), 16), '#1A0E08'); fill(ell(65, -45, 5), '#FFFFFF'); const lid = -61 + 46 * Math.max(bl, .22 + .16 * st - .22 * fear); P('#5F8E3A', [20, -70], [84, -70], [84, lid + 5], [20, lid - 3]); });
    ink([[24, -52 - 6 * fear], [54, -66 - 8 * fear], [92, -50 - 2 * fear]], 9, '#4C7A34', .4, .2); fill(ell(142, -14, 5.5, 4, .5), '#2C3A18');
    place(0, 0, 0, .92, .92, () => { shape(blob([[-54, -90], [-54, -132], [-32, -116], [-12, -160], [12, -122], [38, -142], [38, -102], [-8, -106]]), '#F6C03E', 4.4); shape(ell(-10, -118, 10, 12), '#D8313F', 3.4); fill(ell(-13, -122, 3, 4), '#FFC9C4'); star(6, -142, 10 + 4 * Math.sin(t * 2.4), '#FFFFFF'); });
  });
}
const keyed = (K, d) => { let i = 0; while (i < K.length - 2 && d > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], u = clamp((d - a[0]) / (b[0] - a[0])), m = j => { const p = K[Math.max(0, j - 1)], q = K[Math.min(K.length - 1, j + 1)]; return (q[1] - p[1]) / ((q[0] - p[0]) || 1); }, h = b[0] - a[0], u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a[1] + (u3 - 2 * u2 + u) * h * (i ? m(i) : 0) + (-2 * u3 + 3 * u2) * b[1] + (u3 - u2) * h * m(i + 1); };
// from the straight rope at `flat` to the top of the hood: ONE body, one outline, no joints
function cobra(t, pull, flat, o = {}) {
  const fear = o.fear || 0, st = o.strain || 0, br = Math.sin(t * 1.5), wide = 1 + .03 * br + .06 * st - .16 * fear, X = -1700 + pull * .72, base = [[X - 4, -1236], [X - 4, -1130], [X - 2, -1010], [X - 4, -890], [X - 22, -790], [X - 62, -700], [-1800 + pull * .86, -610], [-1812 + pull * .92, -530], [-1756 + pull, -462], [-1660 + pull, -432], [-1545 + pull, ropeY(-1545 + pull)], [flat, ropeY(flat)]];
  let q = sample(base, false, 14).map(p => [p[0], p[1]]); for (let k = 0; k < 5; k++) q = q.map((p, i) => i && i < q.length - 1 ? mix(p, mix(q[i - 1], q[i + 1], .5), .6) : p);
  let d = 0; const D = q.map((p, i) => i ? d += len(sub(p, q[i - 1])) : 0), all = D[D.length - 1];
  q = q.map((p, i) => { const up = sm(1 - D[i] / 900); return [p[0] + up * (46 * Math.sin(t * .9 - D[i] / 420) + 10 * Math.sin(t * 2.1 - D[i] / 200)), p[1] + up * 9 * Math.sin(t * 1.5 - D[i] / 300)]; });
  const RW = [[0, 34], [22, 84], [70, 134], [140, 163], [215, 158], [300, 118], [390, 78], [480, 57], [590, 46], [720, 39], [860, R0], [4000, R0]], FR = u => 1 - sm((u - 360) / 330), pts = q.map((p, i) => { const f = FR(D[i]), rr = keyed(RW, D[i]), w = rr > 50 ? lerp(1, wide, clamp((rr - 50) / 60)) : 1, hw_ = lerp(.325, clamp(56 / (rr * w), .3, .46), f), c = lerp(.625, -.14, f); return [p[0], p[1], rr * w, flat - (all - D[i]), c - hw_, c + hw_, f]; });
  glowAt(q[14][0], q[14][1] + 80, 330, '#FFE9A0', .32);
  const last = pts.length - 1, tail = run(flat, -430, pull, () => R0).slice(1), B = body([...pts, ...tail], pull);
  // scales and jewel marks of the hood follow its curve
  for (let dd = 64, row = 0; dd < 560; dd += 27, row++) { let i = 0; while (i < last && D[i] < dd) i++; const r = pts[i][2], a = B.dir(i), f = pts[i][6]; if (r < 47) continue; const n = Math.floor(r * 2 / 30); for (let k = 0; k <= n; k++) { const u = (k + (row % 2) * .5) / n * 2 - 1; if (Math.abs(u) > .88 || (u > pts[i][4] - .1 && u < pts[i][5] + .1)) continue; const c = B.off(i, u); g.save(); g.globalAlpha *= clamp((r - 47) / 14) * .9; place(c[0], c[1], a, 1, 1, () => ink([[-7, -9], [6, 0], [-7, 9]], 3.2, u > .5 ? '#3C672C' : VGD, .3, .3)); g.restore(); } }
  for (const [dd, u, z] of [[84, .74, .8], [132, .79, 1], [184, .8, 1.05], [238, .77, .95], [290, .74, .75], [110, -.82, .7], [165, -.85, .8], [222, -.83, .75]]) { let i = 0; while (D[i] < dd) i++; const c = B.off(i, u); place(c[0], c[1], B.dir(i), z, z * (u < 0 ? .62 : .8), () => { shape(ell(0, 0, 21, 17), VGOLD, 3); fill(ell(0, 0, 10, 8), '#2E7F77'); }); }
  { const n = q[7], c = [pts[9][0], pts[9][1]]; fill(blob([[c[0] - 60, c[1] + 34], [c[0] + 10, c[1] + 58], [c[0] + 74, c[1] + 26], [c[0] + 66, c[1] + 58], [c[0] + 4, c[1] + 92], [c[0] - 52, c[1] + 66]]), 'rgba(92,84,20,.26)'); }
  const tilt = Math.atan2(q[8][0] - q[22][0], q[22][1] - q[8][1]); cobraHead(t, q[8][0] + 8, q[8][1] + 14, tilt * .8 + .07 * Math.sin(t * .9 - .9) + .10 * st - .16 * fear, o);
}
function ends(t, pull, o = {}) {
  // tail: thins away to the right
  const x1 = 1750 + pull, tail = run(430, x1 - 260, pull, tailR(pull)), wag = Math.sin(RT * 2.2), wag2 = Math.sin(RT * 2.2 - .9);
  const y0 = ropeY(x1 - 260), q = sample([[x1 - 260, y0], [x1 - 140, y0 + 6], [x1 - 40 + 8 * wag, y0 - 34 - 8 * wag], [x1 + 14 + 26 * wag, y0 - 110], [x1 - 14 + 46 * wag2, y0 - 176 + 10 * wag], [x1 - 58 + 52 * wag2, y0 - 196]], false, 8);
  q.slice(1).forEach((p, i) => tail.push([p[0], p[1], lerp(R0 * .6, 4, (i + 1) / (q.length - 1)), x1 - 260 + (i + 1) * 12]));
  body(tail, pull, { cap1: 1 });
  cobra(t, pull, -1430 + pull, o);
}
// a band wound round the front of the mountain, from the left edge to the right edge
function coil(yl, yr, pull, s0, join) {
  const wl = hw(yl) + (join > 0 ? -12 : 6), wr = hw(yr) + (join < 0 ? -12 : 6), pts = join < 0 ? run(-470, -wl - 8, pull, () => R0) : []; let s = join < 0 ? -wl : s0, last = join < 0 ? [-wl - 8, yl] : null;
  for (let i = 0; i <= 30; i++) { const u = i / 30, th = -1.42 + 2.84 * u, x = Math.sin(th) / Math.sin(1.42) * lerp(wl, wr, u), y = lerp(yl, yr, u) + 26 * Math.sin(Math.PI * u); if (last) s += len(sub([x, y], last)); last = [x, y]; pts.push([x, y, R0, s]); }
  if (join > 0) { const tail = run(wr + 8, 470, pull, () => R0), d = tail[0][3] - s - 8; for (const p of pts) p[3] += d; pts.push(...tail); }
  alpha(.3, () => line(poly(pts.slice(join < 0 ? 8 : 0, join > 0 ? -8 : undefined).map(p => [p[0], p[1] + 42]), false), 26, INK));
  const B = body(pts, pull);
  // where the coil goes round the edge of the rock: the same stripes run on over a round end, and the whole end turns away from the light
  const bend = (k, sg) => { const p = pts[k], a = B.dir(k), n = pts.length, q = sg > 0 ? pts.slice(n - 7) : pts.slice(0, 7), D = new Path2D(); D.arc(0, 0, R0, -Math.PI / 2, Math.PI / 2, sg < 0);
    place(p[0], p[1], a, 1, 1, () => { g.lineCap = 'round'; line(D, 12); fill(D, VG); g.save(); g.beginPath(); g.arc(0, 0, R0, -Math.PI / 2, Math.PI / 2, sg < 0); g.clip(); const e = (y0, y1, c) => fill(poly([[-2 * sg, y0], [sg * 34, y0 * .72], [sg * 34, y1 * .72], [-2 * sg, y1]]), c); e(-.95 * R0, -.62 * R0, '#8CBA4C'); e(.3 * R0, .97 * R0, VBELLY); line(poly([[-2 * sg, .3 * R0], [sg * 34, .22 * R0]], false), 3.5, '#8A8A3A'); g.restore(); });
    const G = g.createLinearGradient(p[0] - sg * 50, 0, p[0] + sg * R0, 0); G.addColorStop(0, 'rgba(36,58,30,0)'); G.addColorStop(1, 'rgba(36,58,30,.5)'); const all = new Path2D(); all.addPath(D, new DOMMatrix().translate(p[0], p[1]).rotate(a / RAD)); const u = [], d = []; q.forEach((_, m) => { const w = sg > 0 ? n - 7 + m : m; u.push(B.off(w, -1)); d.push(B.off(w, 1)); }); const strip = poly([...u, ...d.reverse()]); fill(strip, G); fill(all, G); };
  if (join < 0) bend(pts.length - 1, 1);
  if (join >= 0) bend(0, -1);
}
EPIC.vasuki = (t, o = {}) => {
  RT = t; SLACK = o.slack ? 1 : 0; GRIPS = o.grips || []; const pull = clamp(o.pull || 0, -160, 160), part = o.part;
  if (part !== 'front') { if (part === 'back') body(run(-186, 186, pull, () => R0 - 3).map(p => [p[0], lerp(-312, -548, (p[0] + 240) / 480), p[2], p[3]]), pull, { shine: 0 }); if (!o.slack) ends(t, pull, o); }
  if (part !== 'back') {
    // each band is one piece with the straight rope it grows from
    coil(-430, -548, pull, -200, -1); coil(-312, -430, pull, 200, 1);
  }
  SLACK = 0;
};
// the piece of the held body round x, painted again: it goes through the closed hand
EPIC.ropePiece = (x, pull, t) => { RT = t; const r = tailR(pull); body(run(x - 66, x + 66, pull, r, 11), pull); };
EPIC.ropeR = (x, pull) => tailR(pull)(x) * press(x);
EPIC.ropeAt = (x, pull = 0, t = 0) => { RT = t; const a = ropeY(x - 2), b = ropeY(x + 2); return [x, ropeY(x), Math.atan2(b - a, 4)]; };

// ====================================================================== the turtle
const SKIN = '#7E9E63', SKIND = '#5F7E52', SKINL = '#C7CF92';
function flipper(x, y, a, sx, col, big = 1) { place(x, y, a, big * sx, big, () => { const p = blob([[-52, -34], [40, -56], [140, -28], [240, 52], [296, 138], [262, 162], [170, 128], [70, 84], [-28, 48]]); shape(p, col, 6); inside(p, null, () => { fill(blob([[-40, 30], [80, 62], [200, 128], [300, 150], [180, 210], [-40, 100]]), SKIND); for (const [u, v, r] of [[10, -12, 25], [66, -6, 29], [118, 18, 26], [164, 52, 22], [204, 86, 18], [238, 118, 14], [44, 34, 19]]) shape(ell(u, v, r, r * .8, .6), col, 3); }); ink([[30, -52], [130, -24], [224, 48]], 6, SKINL, .2, .2); }); }
function tHead(t, strain, shut) {
  const nod = Math.sin(t * .9) * 6;
  place(470 + strain * 26, -132 + nod + strain * 96, strain * .2 - .03, 1, 1, () => {
    shape(tube([[-170, 76, 92], [-70, 40, 76], [30, -10, 84]]), SKIN, 6); for (const k of [0, 1, 2]) ink([[-112 + k * 30, -4 - k * 12], [-92 + k * 30, 50 - k * 10], [-106 + k * 30, 104 - k * 8]], 4.4, SKIND, .2, .2);
    const H = blob([[-34, -92], [42, -128], [128, -112], [184, -56], [236, -12], [244, 30], [214, 66], [140, 90], [60, 92], [-10, 66], [-52, 8]]); shape(H, SKIN, 6);
    inside(H, null, () => { fill(blob([[40, 44], [130, 34], [246, 16], [260, 120], [40, 130], [-10, 76]]), SKINL); fill(blob([[-60, -110], [40, -140], [130, -116], [90, -96], [10, -84], [-40, -40]]), SKIND); for (const [u, v, r] of [[-6, -78, 17], [34, -98, 20], [78, -100, 16], [-28, -40, 13]]) shape(ell(u, v, r, r * .72), SKIN, 2.6); });
    // eyes: the near one large, the far one seen past the brow
    const eyes = [[166, -38, 17, 27], [66, -32, 34, 34]];
    for (const [x, y, rx, ry] of eyes) {
      const e = ell(x, y, rx, ry);
      if (shut > .6) { shape(e, SKIN, 3); ink([[x - rx, y + 4], [x, y + ry * .55], [x + rx, y + 2]], 7, INK, .4, .4); }
      else { shape(e, '#FFFBEC', 4.4); inside(e, null, () => { fill(ell(x + rx * .2, y + 4, rx * .66, ry * .68), '#7A4A1C'); fill(ell(x + rx * .2, y + 5, rx * .36, ry * .4), '#160E0A'); fill(ell(x + rx * .42, y - 6, rx * .2), '#FFFFFF'); const lid = y - ry + ry * 2 * (.2 + shut * 1.05 - strain * .06); P(SKIN, [x - rx - 4, y - ry - 4], [x + rx + 4, y - ry - 4], [x + rx + 4, lid - 2], [x - rx - 4, lid + 3]); ink([[x - rx - 4, lid + 3], [x, lid - 3], [x + rx + 4, lid - 2]], 7, INK, .6, .6); }); }
    }
    // gentle brows, knitted when straining
    ink([[24, -74 - strain * 16], [64, -86 + strain * 6], [110, -72 + strain * 30]], 9 + strain * 3, strain > .4 ? INK : SKIND, .2, .3); ink([[146, -72 + strain * 24], [170, -76 + strain * 8], [192, -64 - strain * 14]], 7 + strain * 2, strain > .4 ? INK : SKIND, .3, .2);
    ink(strain > .5 ? [[244, 34], [190, 40], [130, 36], [104, 42]] : [[244, 30], [204, 46], [146, 48], [108, 32], [98, 20]], 6, INK, .5, .3);
    fill(ell(224, -4, 4, 7, -.5), '#2E3A20'); fill(ell(208, -12, 3, 5, -.5), '#2E3A20'); fill(ell(88, 22, 26, 13), 'rgba(220,130,100,.3)');
    // sacred mark
    ink([[100, -112], [102, -90], [116, -80], [128, -92], [126, -114]], 8, '#F6D67A', .6, .6); ink([[113, -108], [115, -88]], 6, '#C9453F', .5, .5);
  });
}
function carapace() {
  const D = blob([[-500, 40], [-462, -92], [-350, -214], [-180, -292], [10, -310], [190, -282], [330, -206], [418, -90], [442, 30], [220, 70], [-40, 84], [-300, 72]]); shape(D, '#A8702F', 7);
  inside(D, null, () => {
    fill(blob([[-440, -110], [-300, -260], [-80, -330], [150, -300], [40, -268], [-170, -244], [-330, -160]]), '#C8913E');
    const sc = (pts) => { const p = blob(pts); shape(p, '#BE8236', 4.6); const c = pts.reduce((a, q) => [a[0] + q[0] / pts.length, a[1] + q[1] / pts.length], [0, 0]); for (const k of [.68, .36]) { const q = blob(pts.map(v => mix(c, v, k))); fill(q, k > .5 ? '#D79C45' : '#EAB65A'); line(q, 3, '#8A5A24'); } };
    for (const [cx, cy, w, h] of [[-300, -176, 170, 118], [-100, -240, 190, 130], [118, -238, 190, 130], [308, -150, 160, 120], [-398, -50, 150, 110], [412, -20, 120, 100], [-222, -46, 180, 118], [240, -52, 180, 118]]) sc([[cx - w / 2, cy], [cx - w / 4, cy - h / 2], [cx + w / 4, cy - h / 2], [cx + w / 2, cy], [cx + w / 4, cy + h / 2], [cx - w / 4, cy + h / 2]]);
  });
  line(D, 6);
  // the lotus on the side
  place(6, -22, 0, 1, 1, () => { fill(ell(0, -56, 112, 98), '#8A4E22'); line(ell(0, -56, 112, 98), 5); line(ell(0, -56, 96, 82), 5, '#F6CF68'); lotus(0, -12, 1.45, '#FFC1CE', '#EF8FA6'); for (const s of [-1, 1]) shape(blob([[s * 6, -10], [s * 50, -24], [s * 80, -10], [s * 44, 2]]), '#F6CF68', 3); fill(ell(0, -14, 14, 9), '#F6CF68'); });
  // rim of the shell
  const top = [[-500, 40], [-300, 72], [-40, 84], [220, 70], [442, 30]], low = [[470, 62], [240, 126], [-40, 148], [-320, 130], [-522, 80]];
  const rim = poly([...sample(top, false, 10), ...sample(low, false, 10)]); shape(rim, '#E3B45A', 6);
  const a = sample(top, false, 5), b = sample(low.slice().reverse(), false, 5); for (let i = 2; i < a.length - 1; i += 2) { ink([a[i], mix(a[i], b[i], .5), b[i]], 5, '#8A5A24', .7, .7); const c = mix(mix(a[i], b[i], .5), mix(a[i - 2], b[i - 2], .5), .5); fill(ell(c[0], c[1], 10), '#B5523F'); }
}
function rockOnShell(x, y) { // the foot of the mountain standing on the shell, rising out of the picture
  const p = poly([[x - 262, y], [x - 232, y - 200], [x - 246, y - 420], [x - 200, y - 700], [x - 226, y - 1000], [x - 170, y - 1400], [x - 190, y - 2200], [x + 190, y - 2200], [x + 176, y - 1500], [x + 222, y - 1050], [x + 192, y - 720], [x + 250, y - 430], [x + 228, y - 190], [x + 266, y], [x + 120, y + 26], [x, y + 8], [x - 130, y + 28]]);
  shape(p, '#8C85A6', 6); inside(p, null, () => { const r = rnd(241); for (let i = 0; i < 26; i++) { const cx = x - 230 + r() * 460, cy = y + 20 - (i % 7) * 270 - r() * 90, w = 60 + r() * 80, h = 190 + r() * 220; const q = poly([[cx - w / 2, cy], [cx - w * .46, cy - h * .34], [cx - w * .26, cy - h * .6], [cx - w * .28, cy - h * .72], [cx + w * .02, cy - h * 1.14], [cx + w * .14, cy - h * .72], [cx + w * .36, cy - h * .56], [cx + w * .3, cy - h * .3], [cx + w * .56, cy + 10], [cx + w * .08, cy + 34]]); fill(q, cx < x - 60 ? '#A7A1BE' : cx < x + 80 ? '#918AAB' : '#6E6789'); line(q, 3.5); ink([[cx + w * .02, cy - h * 1.06], [cx - w * .2, cy - h * .56], [cx - w * .3, cy - h * .06]], 12, '#C3BDD6', .7, .1); } rect(x + 120, y - 2200, 200, 2300, 'rgba(40,30,70,.22)');
    for (const [dx, dy] of [[-200, -380], [170, -640], [-150, -960], [190, -1300]]) { union([ell(x + dx, y + dy, 80, 24), ell(x + dx - 40, y + dy - 6, 40, 22)], '#5C9A4C', 3.5); tree(x + dx, y + dy - 6, .9, '#4E8A48'); } });
}
EPIC.kurma = (t, o = {}) => {
  const k = o.size || 1, strain = clamp(o.strain || 0), shut = clamp(o.shut || 0), sw = Math.sin(t * 1.1), sw2 = Math.sin(t * 1.1 - 1), ease = 1 - strain * .6;
  const bob = Math.sin(t * .7) * 9 * (1 - strain) + (strain > .5 ? Math.sin(t * 17) * 2 * strain : 0);
  place(o.x || 0, (o.y || 0) + bob * k, 0, k, k, () => {
    if (o.glow !== 0) glowAt(80, -90, 900, '#BFF5D0', .28);
    flipper(150, 80, .1 + sw2 * .28 * ease, 1, SKIND, .82); flipper(-300, 80, .35 - sw * .2 * ease, -1, SKIND, .72);
    shape(blob([[-470, 36], [-570, 66], [-620, 108 + sw * 8], [-540, 104], [-450, 96]]), SKIN, 6);
    const under_ = blob([[-440, 70], [-280, 170], [0, 196], [260, 166], [430, 70], [0, 90]]); shape(under_, SKINL, 6); inside(under_, null, () => { for (let x = -360; x < 400; x += 130) ink([[x, 90], [x + 14, 150], [x + 6, 210]], 5, SKIND, .5, .3); });
    tHead(t, strain, shut);
    if (o.rock) rockOnShell(-20, -268);
    carapace();
    if (o.rock) { union([ell(-250, -266, 58, 26), ell(-170, -296, 46, 24), ell(190, -282, 62, 28), ell(262, -250, 44, 22)], '#8F88A9', 4.6); for (let i = 0; i < 9; i++) { const u = (t * .5 + i / 9) % 1; alpha((1 - u) * (.4 + .6 * strain), () => { line(ell((i % 2 ? 1 : -1) * (230 + u * 150) - 20, -290 - u * 190 - (i % 3) * 30, 9 + i % 3 * 4), 3, '#DFFBF2'); }); } }
    flipper(214, 104, .34 + sw * .36 * ease + strain * .14, 1, SKIN, 1); flipper(-350, 100, .42 - sw2 * .24 * ease, -1, SKIN, .82);
  });
};

// ====================================================================== the poison
const PV = '#4B2370', PK = '#14241E', PA = '#8FD629';
const curl = (x, y, r, a, c, w, d = 1) => { const p = []; for (let i = 0; i <= 14; i++) { const u = i / 14, th = a + d * u * 4.6, q = r * (1 - u * .78); p.push([x + Math.cos(th) * q, y + Math.sin(th) * q]); } ink(p, w, c, .2, .1); };
EPIC.poison = (t, o = {}) => {
  const k = clamp(o.k ?? 1), sz = o.size || 1; if (k <= 0) return;
  place(o.x || 0, o.y || 0, 0, sz, sz, () => {
    const H = 130 + 1380 * sm(k), W = .45 + .55 * sm(k * 1.3), top = sm((k - .45) / .55);
    glowAt(0, -H * .55, 420 + H * .55, '#7BE030', .28 * Math.min(1, k * 3));
    const lobes = [], n = 9; const r = rnd(301);
    for (let i = 0; i <= n; i++) { const u = i / n, y = -H * u, ph = i * 1.9 - t * .9, rad = (lerp(170, 105, sm(u * 1.8)) + 70 * top * sm((u - .6) / .4)) * W; lobes.push([Math.sin(ph) * 66 * W * (.3 + u), y, rad]); for (const s of [-1, 1]) lobes.push([Math.sin(ph) * 66 * W * (.3 + u) + s * rad * (.72 + .12 * Math.sin(t * 1.7 + i * 2 + s)), y + 40 * Math.sin(t * 1.3 + i + s), rad * (.5 + .14 * r())]); }
    for (let i = -4; i <= 4; i++) { if (!top) break; const u = i / 4; lobes.push([u * 440 * top + 26 * Math.sin(t * .8 + i), -H + 66 * u * u * top + 18 * Math.sin(t * 1.4 + i * 2) - 20, (176 - 70 * Math.abs(u)) * W * (.4 + .6 * top)]); }
    for (let i = -3; i <= 3; i++) lobes.push([i * 108 * W, 16 + 10 * Math.sin(t * 2 + i), (104 - 14 * Math.abs(i)) * W]);
    union(lobes.map(([x, y, q]) => ell(x, y, q * 1.08, q)), PV, 7);
    union(lobes.filter((_, i) => i % 2 === 0).map(([x, y, q], i) => ell(x + q * .18 * Math.sin(t + i), y + q * .12, q * .76, q * .7)), PK, 4.5);
    lobes.forEach(([x, y, q], i) => {
      if (i % 3 === 0) curl(x, y, q * .66, t * .9 + i, '#7A3FA8', q * .15, i % 2 ? 1 : -1);
      if (i % 7 === 2) union([ell(x - q * .2, y - q * .1, q * .4, q * .3), ell(x + q * .16, y - q * .24, q * .3, q * .28), ell(x + q * .3, y + q * .08, q * .24, q * .2)], '#5E9E22', 3.5);
      if (i % 4 === 1) curl(x + q * .1, y - q * .1, q * .48, -t * 1.2 + i, PA, q * .12, i % 8 === 1 ? 1 : -1);
    });
    // thin wisps that peel off the sides and coil
    for (let i = 0; i < 6; i++) { const u = .18 + .13 * i, sd = i % 2 ? 1 : -1, x = sd * 170 * W, y = -H * u, l = (190 + 40 * Math.sin(t * 1.3 + i * 2)) * W, q = []; for (let j = 0; j <= 16; j++) { const v = j / 16, th = 1.5708 - v * 5.2 - Math.sin(t + i) * .3 * v, rad = l * .42 * (1 - v * .72); q.push([x + sd * (v * l * .34 + Math.cos(th) * rad), y - l * .34 + Math.sin(th) * rad, 30 * W * (1 - v) + 3]); } shape(tube(q), i % 3 ? PV : '#2C3F22', 4.5); ink(q.map(p => [p[0], p[1]]), 7 * W, PA, .3, .1); }
    for (let i = 0; i < 46; i++) { const a = r(), b = r(), c = r(), u = (c + t * (.1 + .08 * a)) % 1, x = (a - .5) * (700 + 500 * top) * W + 30 * Math.sin(t * 2 + i), y = 40 - u * (H + 260), s = Math.sin(Math.PI * u) * (.6 + .4 * Math.sin(t * 6 + i)); if (s > .25) { glowAt(x, y, 44 * s, '#B8FF4A', .6); star(x, y, 13 * s, b > .7 ? '#F2FFC4' : '#B6F23A'); } }
  });
};
EPIC.stream = (from, to, t, k = 1) => {
  k = clamp(k); if (k <= 0) return;
  const d = sub(to, from), D = len(d) || 1, n = [-d[1] / D, d[0] / D], N = 46, u0 = 1 - sm(k * 1.15), q = Math.sqrt(k);
  const at = (u, ph, amp) => { const w = Math.sin(u * 9 - t * 3.2 + ph) * amp * Math.sin(Math.PI * u), lift = Math.sin(Math.PI * u) * D * .14; return [from[0] + d[0] * u + n[0] * w, from[1] + d[1] * u + n[1] * w - lift]; };
  const strand = (ph, amp, w0, c, lw) => { const A = [], B = [], P2 = []; for (let i = 0; i <= N; i++) P2.push(at(lerp(u0, 1, i / N), ph, amp)); for (let i = 0; i <= N; i++) { const a = P2[Math.max(0, i - 1)], b = P2[Math.min(N, i + 1)], th = Math.atan2(b[1] - a[1], b[0] - a[0]), u = lerp(u0, 1, i / N), r = w0 * q * lerp(1, .16, u) * (.3 + .7 * sm(i / N * 7)) * (1 + .16 * Math.sin(u * 22 - t * 7)); A.push([P2[i][0] + Math.sin(th) * r, P2[i][1] - Math.cos(th) * r]); B.push([P2[i][0] - Math.sin(th) * r, P2[i][1] + Math.cos(th) * r]); } const p = poly([...A, ...B.reverse()]); if (lw) shape(p, c, lw); else fill(p, c); };
  glowAt(to[0], to[1], 110, '#8FE030', .35 * k);
  strand(0, 46, 70, PV, 5.5); strand(0, 46, 38, PK); strand(2.4, 66, 18, PA, 3.5);
  for (let i = 0; i < 12; i++) { const u = lerp(u0, 1, (i / 12 + t * .5) % 1), p = at(u, i * 2, 70); shape(ell(p[0], p[1], (9 - 6 * u) * (1 + i % 3 * .4) * q + 1.5), i % 3 ? PA : '#7A3FA8', 2.6); }
};

// ====================================================================== light, lamp, toy
EPIC.glow = (x, y, r, colour = '#FFE9A0', a = 1) => glowAt(x, y, r, colour, a);
EPIC.rays = (x, y, t, k = 1) => {
  k = clamp(k); if (k <= 0) return; const R = 700 + 900 * k;
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const [n, spin, a, wd, col] of [[14, .09, .24, .09, '255,226,140'], [11, -.06, .16, .05, '255,250,225']]) { const s = g.createRadialGradient(x, y, 40, x, y, R); s.addColorStop(0, `rgba(${col},${a * k})`); s.addColorStop(1, `rgba(${col},0)`); g.fillStyle = s; g.beginPath(); for (let i = 0; i < n; i++) { const q = i / n * TAU + t * spin, w = wd * (1 + .4 * Math.sin(i * 2.3 + t)), l = R * (.75 + .25 * Math.sin(i * 1.7 + t * .8)); g.moveTo(x, y); g.lineTo(x + Math.cos(q - w) * l, y + Math.sin(q - w) * l); g.lineTo(x + Math.cos(q + w) * l, y + Math.sin(q + w) * l); g.closePath(); } g.fill(); }
  g.restore(); glowAt(x, y, 320 * (.4 + .6 * k), '#FFF4C8', k);
};
EPIC.diya = (x, y, t) => {
  const f = 1 + .09 * Math.sin(t * 11) + .06 * Math.sin(t * 17.3), lean = Math.sin(t * 3.1) * 5 + Math.sin(t * 7.7) * 2.5;
  glowAt(x, y - 80, 230 * (.96 + .04 * f), '#FFC85A', .6);
  fill(ell(x, y + 2, 66, 9), 'rgba(60,30,20,.3)');
  shape(blob([[x - 66, y - 40], [x - 46, y - 8], [x, y + 2], [x + 46, y - 8], [x + 62, y - 36], [x + 88, y - 48], [x + 52, y - 46], [x, y - 40]]), '#C0663C', 4.6);
  shape(ell(x - 4, y - 41, 58, 11), '#E08A52', 4); fill(ell(x - 4, y - 41, 46, 6.5), '#8A4A1E'); ink([[x - 44, y - 24], [x, y - 17], [x + 44, y - 26]], 5, '#FBE3B8', .3, .3); for (let i = -2; i <= 2; i++) fill(ell(x + i * 18, y - 9 - (2 - Math.abs(i)) * 1.5, 3.6), '#FBE3B8');
  const fx = x + 66, fy = y - 48; shape(blob([[fx, fy + 4], [fx - 18 / f, fy - 18], [fx - 8 + lean * .5, fy - 44 * f], [fx + lean, fy - 76 * f], [fx + 9 + lean * .4, fy - 42 * f], [fx + 17 / f, fy - 18]]), '#FF9A2E', 3); fill(blob([[fx, fy], [fx - 9, fy - 16], [fx + lean * .5, fy - 48 * f], [fx + 9, fy - 16]]), '#FFD94A'); fill(ell(fx, fy - 11, 4.5, 9), '#FFFDF0');
};
if (typeof HELD !== 'undefined') HELD.toyturtle = () => { // carved wood, about 80 wide, resting on the palm
  const wood = '#C08A4E', dark = '#8E5F32';
  for (const x of [-22, 14]) shape(blob([[x - 9, 2], [x + 9, 2], [x + 11, 16], [x - 11, 16]]), dark, 3.4);
  shape(tube([[-28, 4, 5], [-42, 9, 2]]), dark, 3.4);
  shape(tube([[20, 0, 9], [32, -8, 10]]), wood, 3.4); shape(ell(37, -11, 13, 11), wood, 3.6); fill(ell(40, -14, 2.6), INK); ink([[40, -5], [46, -7], [49, -10]], 2.2);
  const s = blob([[-34, 6], [-28, -16], [-6, -28], [18, -20], [28, 6], [0, 11]]); shape(s, '#A8723C', 3.8); inside(s, null, () => { for (const [a, b] of [[[-16, -24], [-20, 8]], [[8, -26], [12, 8]], [[-34, -6], [30, -6]]]) ink([a, mix(a, b, .5), b], 2.6, '#6E4522', .8, .8); }); ink([[-22, -14], [-8, -22], [6, -22]], 3, '#E8BC7E'); line(curve([[-33, 5], [0, 10], [27, 5]]), 3.4);
};
if (typeof HELD !== 'undefined') HELD.toyturtle.base = 15;
})();

// ---- src-cartoon/13-action.js ----
// Running, fighting, pulling a rope and speaking. Loaded after walk.js.
// ---- how people run: every foot has its place, the body flies between the steps, the first and the last steps are shorter
//   live(C, 0, [['run', 2400], ['do', 'guard', 1]], t)     moods: run, flee (frightened, looking back), charge (attack)
const RUNS = {
  run:    { step: 1.12, tau: .345, amp: 40, flex: 78, lean: 30, fly: 13, kick: .46, hand: 'loose' },
  charge: { step: 1.22, tau: .335, amp: 40, flex: 80, lean: 44, fly: 14, kick: .46, hand: 'fist', face: 'angry' },
  flee:   { step: 1.18, tau: .31, amp: 46, flex: 84, lean: 40, fly: 15, kick: .5, hand: 'loose', face: 'shocked' } };
function planRun(C, dist, mood) { const key = 'run' + C.title + dist.toFixed(1) + JSON.stringify(mood || ''); if (WPLANS.has(key)) return WPLANS.get(key);
  const B = props(C), W = typeof mood === 'object' ? { ...RUNS.run, ...mood } : RUNS[mood || 'run'], D = Math.max(1, dist / B.scale), leg = 290 * B.leg, S = W.step * leg, st = fit(C, POSES.stand), so = [st.legN.a[0], st.legF.a[0]], own = (C.gait?.tau || .6) / .6, tau = W.tau * Math.sqrt(B.leg) * lerp(1, own, .5);
  const share = k => k === 0 ? .55 : k === 1 ? .8 : 1, tail = [.72, .42], sum = n => { let s = 0; for (let k = 0; k < n; k++) s += k >= n - 2 ? tail[k - n + 2] : share(k); return s; };
  let n = 4; while (sum(n + 2) * S < D + S * .5) n += 2; const q = D / sum(n), steps = [0]; for (let k = 0; k < n; k++) steps.push(steps[k] + q * (k >= n - 2 ? tail[k - n + 2] : share(k)));
  const T0 = .2, mid = [0], land = [], off = []; for (let k = 1; k <= n; k++) mid.push(T0 + tau * (k - .2) + (k === n ? .04 : 0)); mid[0] = T0 * .5; const h = .33 * tau;
  for (let k = 1; k <= n; k++) { land.push(mid[k] - h); off.push(mid[k] + h); } const T = mid[n] + .42, ks = [[0, 0, 0], [T0 * .7, -4, 0]];
  for (let k = 1; k <= n; k++) ks.push([mid[k], steps[k] - (k === n ? .04 * S : 0), k === n ? .16 * S / tau : (steps[k + 1] - steps[k - 1]) / (2 * tau)]); ks.push([T, D, 0]);
  const s = t => { t = clamp(t, 0, T); let i = 0; while (i < ks.length - 2 && t > ks[i + 1][0]) i++; const a = ks[i], b = ks[i + 1], d = b[0] - a[0]; return herm(a[1], b[1], a[2], b[2], d, (t - a[0]) / d); };
  // near foot takes the odd steps; both start and end in the standing place
  const feet = [[{ x: so[0], t0: -1, off: T0 * .8 }], [{ x: so[1], t0: -1, off: mid[1] + h * .6 }]]; for (let k = 1; k <= n; k++) feet[(k - 1) % 2].push({ x: steps[k] + (k === n ? so[(k - 1) % 2] : 0), t0: land[k - 1], off: k === n ? 1e9 : off[k - 1] }); { const f = n % 2; feet[f].push({ x: D + so[f], t0: mid[n] + .3, off: 1e9 }); }
  const P = { run: 1, C, B, W, D, L: S, n, T, tau, land, feet, s, st, mid, S: q, V: q / tau }; if (WPLANS.size > 200) WPLANS.clear(); WPLANS.set(key, P); return P; }
function runFoot(P, f, t, hipY) { const { B, s, feet, tau } = P, l = feet[f], leg = 290 * B.leg; let i = 0; while (i < l.length - 1 && t >= l[i].off) i++; const b = l[i], up = f ? -4 * B.foot : 0, at = (x, y, r) => { const c = Math.cos(r * RAD), z = Math.sin(r * RAD), px = r > 0 ? BALL : HEEL; return { x: x + B.foot * (px - (px * c - GROUND * z)), y: up + y - B.foot * (px * z + GROUND * c), r }; };
  if (i && t < b.t0) { const a = l[i - 1], u = clamp((t - a.off) / (b.t0 - a.off)), far = clamp((b.x - a.x) / (1.6 * leg)), r0 = a.x - s(a.off), r1 = b.x - s(b.t0), K = P.W.kick * leg * far;
    const X = [[0, r0], [.28, r0 * .98 - .04 * leg * far], [.55, lerp(r0, r1, .5) + .03 * leg * far], [.82, r1 + .05 * leg * far], [1, r1]], Y = [[0, 0], [.26, .82], [.5, 1], [.78, .46], [1, 0]], R = [[0, 52 * far], [.25, 78 * far], [.55, 34 * far], [.85, -10], [1, -8 * far]];
    const c = (k, u) => { let j = 0; while (j < k.length - 2 && u > k[j + 1][0]) j++; const m = z => z <= 0 || z >= k.length - 1 ? 0 : (k[z + 1][1] - k[z - 1][1]) / (k[z + 1][0] - k[z - 1][0]), d = k[j + 1][0] - k[j][0]; return herm(k[j][1], k[j + 1][1], m(j), m(j + 1), d, (u - k[j][0]) / d); };
    return { ...at(s(t) + c(X, u), -K * Math.max(0, c(Y, u)) - (far < .3 ? 24 * Math.sin(Math.PI * u) : 0), c(R, u)), down: 0 }; }
  const v = clamp((t - (b.off - .3 * tau)) / (.3 * tau)), far = i < l.length - 1 ? clamp((l[i + 1].x - b.x) / (1.6 * leg)) : 0, k = b.t0 < 0 ? 0 : clamp(1 - (t - b.t0) / (.12 * tau)); return { ...at(b.x, 0, b.off < 1e8 ? 52 * far * v ** 1.4 - 8 * k : -6 * k), down: 1 }; }
// height of the hips: as low as a planted leg needs, averaged over a moment so the body never drops or springs in one frame
function runHip(P, t) { const { B, W, st, mid, n, T, tau } = P, x = P.s(t), v = clamp((P.s(t + .03) - P.s(t - .03)) / .06 / P.V, 0, 1.15), on = E.io(clamp(t / .26)) * E.io(clamp((T - t) / .36)), brake = Math.sin(Math.PI * clamp((t - mid[n - 1]) / (T - mid[n - 1])));
  let y = st.hip[1] + (14 * B.leg + W.fly * B.leg * Math.cos((t - mid[1]) / tau * 6.283)) * on * Math.min(1, v + .2) + ((t < .26 ? 20 * Math.sin(Math.PI * clamp(t / .26)) : 0) + 13 * brake) * B.leg; const y0 = y, R = 288 * B.leg;
  for (const f of [0, 1]) { const q = runFoot(P, f, t); if (q.down) y = Math.max(y, q.y - Math.sqrt(Math.max(1, R * R - (q.x - x - (f ? 34 : -34) * B.wide) ** 2)) - .06 * 266 * B.torso); } return Math.min(y, y0 + 46 * B.leg); }
const HIPW = Array.from({ length: 23 }, (_, i) => .5 - .5 * Math.cos((i + 1) / 24 * 6.283)).map(w => w / 12);
function runPose(C, P, t, o = {}) { const { B, W, tau, st, mid, n, T } = P, x = P.s(t), v = clamp((P.s(t + .03) - P.s(t - .03)) / .06 / P.V, 0, 1.15), on = E.io(clamp(t / .26)) * E.io(clamp((T - t) / .36)), ph = (t - mid[1]) / tau, stop = clamp((t - mid[n - 1]) / (T - mid[n - 1])), brake = Math.sin(Math.PI * stop);
  const low = Math.cos(ph * 6.283), fly = W.fly * B.leg, crouch = (t < .26 ? 20 * Math.sin(Math.PI * clamp(t / .26)) : 0) + 13 * brake, lean = lerp(st.neck[0] - st.hip[0], W.lean * B.torso * (.55 + .45 * v), on) * (1 - 1.5 * brake * .7) - 12 * brake;
  const lo_ = E.io(clamp(t / .2)) * E.io(clamp((T - t) / .2)), hipY = HIPW.reduce((q, w, i) => q + w * runHip(P, clamp(t + (i - 11) * .025 * tau * lo_, 0, T)), 0); const N = runFoot(P, 0, t), F = runFoot(P, 1, t), R = 288 * B.leg, hipH = .06 * 266 * B.torso, wide = 34 * B.wide;
  for (const [q, sd] of [[N, -1], [F, 1]]) { const jx = x + sd * wide, jy = hipY + hipH, dx = q.x - jx, dy = q.y - jy, d = Math.hypot(dx, dy); if (d > R) { q.x = jx + dx * R / d; q.y = jy + dy * R / d; } }   // a leg that cannot reach leaves the ground a little early
  const hip = [-W.lean * .2 * on, hipY], neck = [hip[0] + lean, hipY - 262 * B.torso], hr = [hip[0] / B.leg, -(GROUND + (-hip[1] - GROUND * B.foot) / B.leg)], nr = [hr[0] + lean / B.torso, hr[1] - 262], hd = V(POSES.stand.head, W.face ? face(W.face).head : {}), sw = Math.sin((ph + .5) * Math.PI) * on * Math.min(1, v + .1);
  let p = V(POSES.stand, { hip: hr, neck: nr, bend: -5 * on, pleat: 1 - on, tailBack: on > .4 ? 1 : 0, head: { ...hd, yaw: .74, tilt: 3 * on, pitch: (hd.pitch || 0) * .4 - .05 } }); if (o.with) p = V(p, typeof o.with === 'string' ? face(o.with) : o.with); const hp = o.hold && pose(o.hold); if (hp) { p.armN = hp.armN; p.armF = hp.armF; }
  const z = fit(C, p); z.tw = -13 * sw * (hp ? .5 : 1); z.legN = { ...st.legN, a: [N.x - x, N.y], foot: { dir: 1, w: 1, rot: N.r } }; z.legF = { ...st.legF, a: [F.x - x, F.y], foot: { dir: 1, w: 1, rot: F.r } };
  const Q = trunk(z.hip, z.neck, z.bend, B.wide), l1 = 106 * B.arm, l2 = 104 * B.arm, arm = (nm, q) => { const near = nm === 'armN', S = Q((near ? -55 : 55) + (near ? z.tw : -z.tw), .88), th = (W.amp * q - 6) * RAD, fx = (W.flex + 14 * q) * RAD, e = [S[0] + Math.sin(th) * l1, S[1] + Math.cos(th) * l1], w = [e[0] + Math.sin(th + fx) * l2, e[1] + Math.cos(th + fx) * l2], s0 = st[nm], sS = trunk(st.hip, st.neck, 0, B.wide)(near ? -55 : 55, .88), rest = [S[0] + s0.w[0] - sS[0], S[1] + s0.w[1] - sS[1]];
    return { ...z[nm], w: mix(rest, w, on), dir: lerp(s0.dir, 1, on), turn: lerp(s0.turn, 0, on), aw: 0, roll: lerp(118, near ? 160 : 40, on), hand: mixP(H.rest, H[W.hand], on), top: 0 }; };
  if (!hp) { z.armN = arm('armN', sw); z.armF = arm('armF', -sw); } else for (const nm of ['armN', 'armF']) z[nm] = { ...z[nm], w: [z[nm].w[0] + (nm === 'armN' ? 12 : -12) * sw, z[nm].w[1] + 6 * low * on] };
  z.wind = -34 * v * on + 8 * low * on; z.sash = -110 * v * on + 16 * low; z.head = V({ ring: 0, fea: 0, ...z.head }, { ring: 5 * low, fea: .28 }); return { p: z, x: x * B.scale, k: 0, N, F }; }
{ const wp = walkPose; walkPose = (C, P, t, o) => P.run ? runPose(C, P, t, o) : wp(C, P, t, o);                        // live() knows ['run', x, mood, {face, hold}]
  const pw = planWalk, isRun = m => typeof m === 'string' ? RUNS[m] : m && m.kick, gf = gaitOf; planWalk = (C, d, m) => isRun(m) ? planRun(C, d, m) : pw(C, d, m); gaitOf = (C, m) => isRun(m) ? (typeof m === 'object' ? { ...RUNS.run, ...m } : RUNS[m]) : gf(C, m);
  const lp = liveParts; liveParts = (C, x, list, o) => lp(C, x, list.map(q => q[0] === 'run' ? ['go', q[1], q[2] || 'run', q[3]] : q), o); }
// ---- fighting: the weight goes back, then the whole body goes forward and the hand follows. far hand = weapon, near hand = shield or balance
const WEAPON = { aw: 1, abs: -20, roll: 30, turn: 0, hand: H.hold, top: 1 };
def('guard', 'stand', { pleat: 0, tailBack: 1, hip: [-8, -340], neck: [14, -600], bend: -6, head: { ...FACES.angry, mouth: 'pout', eye: { ...EYE, top: -.5, tilt: -.3, px: .5 }, yaw: .74, pitch: .1 }, armN: { w: [-32, -556], dir: 1, hand: H.fist, roll: 200, turn: 0, aw: 0 }, armF: { ...WEAPON, w: [176, -520], dir: 1, abs: -30, ia: -62 }, legN: { a: [-120, -66], foot: { dir: 1, w: 1, rot: 0 } }, legF: { a: [96, -68], foot: { rot: 0 } } }, 'ready to fight, knees soft');
def('windup', 'guard', { hip: [-40, -344], neck: [-46, -602], bend: 12, head: { mouth: 'grit' }, armN: { w: [-20, -520], dir: 1, hand: H.fist, roll: 200 }, armF: { w: [118, -838], dir: 1, abs: -110, ia: -152, roll: 60 }, legF: { a: [84, -80], foot: { rot: -12 } } }, 'the weapon goes up and back');
def('strike', 'guard', { hip: [48, -322], neck: [104, -566], bend: -14, head: { mouth: 'grit', tilt: 6 }, armN: { w: [-112, -478], dir: -1, hand: H.fist, roll: 140 }, armF: { w: [282, -470], dir: 1, abs: 14, ia: 22, roll: 30 }, legN: { a: [-140, -74], foot: { rot: 24 } }, legF: { a: [142, -68], foot: { rot: 0 } }, sash: -60 }, 'the blow, whole body behind it');
def('block', 'guard', { hip: [-26, -330], neck: [-18, -588], bend: 10, head: { mouth: 'grit', eye: { ...EYE, top: -.3, tilt: -.3, py: -.4 }, brow: { up: -.4, ang: .6 } }, armN: { w: [-152, -500], dir: -1, hand: H.fist, roll: 130 }, armF: { w: [168, -720], dir: 1, abs: -50, ia: -104, roll: 30 } }, 'stops a blow above the head');
def('stagger', 'guard', { hip: [-46, -344], neck: [-104, -590], bend: 16, head: { ...FACES.shocked, eye: { ...EYE, size: .6 }, yaw: .5, tilt: -12 }, armN: { w: [-228, -566], dir: -1, hand: H.spread, roll: 40 }, armF: { w: [128, -690], dir: 1, abs: -70, ia: -80 }, legN: { a: [-150, -68], foot: { rot: 0 } }, legF: { a: [66, -112], foot: { rot: -26 } }, sash: 50 }, 'pushed back, off balance');
def('beaten', 'kneel', { neck: [16, -360], head: { ...FACES.sad, eye: { ...EYE, py: .6, top: -.4 }, yaw: .6, pitch: .7, tilt: 12 }, armF: { on: ['onkneeF', 0, -30], hand: H.loose, roll: 200, aw: 1, abs: 30, l2: .9 } }, 'down on the knees, beaten');
def('raise', 'stand', { hip: [0, -372], neck: [-6, -640], head: { ...FACES.laugh, yaw: .55, pitch: -.35 }, armN: { w: [-140, -470], hand: H.fist, dir: 1, roll: 100 }, armF: { ...WEAPON, w: [150, -820], dir: 1, abs: -84, ia: -84, roll: 20 }, legN: { a: [-74, -64] }, legF: { a: [70, -68] } }, 'holds the weapon high, victory');
def('cower', 'stand', { pleat: 0, hip: [-20, -330], neck: [-34, -580], bend: 14, head: { ...FACES.shocked, eye: { ...EYE, size: .55, px: .5, py: -.4 }, yaw: .55, tilt: -6 }, armN: { w: [58, -470], dir: 1, hand: H.soft, roll: 180, top: 1 }, armF: { w: [176, -610], dir: 1, hand: H.soft, roll: 170, top: 1 }, legN: { a: [-96, -66], foot: { dir: 1, w: .9 } }, legF: { a: [54, -68] } }, 'shields the face, frightened');
def('receive', 'stand', { hip: [0, -374], neck: [-2, -642], head: { yaw: .55, pitch: -.12, mouth: 'flat', eye: { top: -.55, px: .5, py: -.15 }, brow: { up: .1, ang: .15 } }, armF: A2([188, -540], -14, 312, 'offer', { dir: 1, top: 1 }) }, 'a calm open palm, waiting');
// ---- which hand holds the weapon. The plain names (guard, windup, strike ..) hold it in the far arm, the names with R in the near arm, the names with 2 in both hands.
// Seen from outside: a person who looks to the right has the RIGHT hand near us, a person who looks to the left (flip) has the LEFT hand near us. So never choose the arm by hand:
//   armed('strike', 'mace', 'right', flip)  'right' | 'left' | 'both'   gives the pose and puts the thing into the correct arm
const FREE = { item: 0, aw: 0, top: 0, turn: 0, hand: H.fist, dir: 1 };
def('guardR', 'guard', { armN: { ...WEAPON, w: [86, -486], dir: 1, abs: -24, ia: -60, roll: 200 }, armF: { ...FREE, w: [190, -548], roll: 20 } }, 'ready, weapon in the near hand');
def('windupR', 'windup', { armN: { ...WEAPON, w: [-96, -808], dir: -1, abs: -100, ia: -158, roll: 200 }, armF: { ...FREE, w: [112, -560], roll: 20 } });
def('strikeR', 'strike', { armN: { ...WEAPON, w: [206, -480], dir: 1, abs: 14, ia: 24, roll: 200 }, armF: { ...FREE, w: [150, -430], roll: 20 } });
def('blockR', 'block', { armN: { ...WEAPON, w: [122, -596], dir: 1, abs: -40, ia: -88, roll: 200 }, armF: { ...FREE, w: [96, -470], roll: 20 } });
def('staggerR', 'stagger', { armN: { ...WEAPON, w: [-60, -716], dir: -1, abs: -96, ia: -104, roll: 200 }, armF: { ...FREE, w: [92, -520], hand: H.spread, roll: 20 } });
def('raiseR', 'raise', { armN: { ...WEAPON, w: [-128, -822], dir: -1, abs: -96, ia: -98, roll: 200 }, armF: { ...FREE, w: [136, -486], dir: -1, roll: 100 } });
const SECOND = { ...WEAPON, item: 0, join: 76, dir: 1, roll: 24, top: 0 };                                    // the other hand, 76 further up the same handle
def('guard2', 'guard', { armN: { ...WEAPON, w: [50, -452], dir: 1, abs: -14, ia: -56, roll: 200 }, armF: { ...SECOND, abs: 0 } }, 'ready, both hands on the handle');
def('windup2', 'windup', { armN: { ...WEAPON, w: [-134, -790], dir: -1, abs: -92, ia: -146, roll: 200 }, armF: { ...SECOND, abs: -120, dir: 1 } });
def('strike2', 'strike', { armN: { ...WEAPON, w: [164, -452], dir: 1, abs: 20, ia: 14, roll: 200 }, armF: { ...SECOND, abs: 24 } });
def('block2', 'block', { armN: { ...WEAPON, w: [70, -600], dir: 1, abs: -30, ia: -84, roll: 200 }, armF: { ...SECOND, abs: -34 } });
def('raise2', 'raise', { armN: { ...WEAPON, w: [10, -806], dir: -1, abs: -88, ia: -84, roll: 200 }, armF: { ...SECOND, abs: -100, dir: 1 } });
function armed(name, thing, hand = 'right', flip = 0) { const n = hand === 'both' ? '2' : (hand === 'right') !== !!flip ? 'R' : ''; return [name + n, { [n ? 'armN' : 'armF']: { item: thing } }]; }
def('startle', 'stand', { pleat: 0, hip: [-12, -362], neck: [-26, -622], bend: 8, head: { ...FACES.shocked, yaw: .6, tilt: -5 }, armN: { w: [12, -486], dir: 1, hand: H.rest, roll: 190, top: 1 }, armF: { w: [150, -588], dir: 1, hand: H.soft, roll: 330 } }, 'starts back, both hands come up');
def('go', 'stand', { pleat: 0, hip: [10, -360], neck: [30, -624], bend: -6, head: { ...FACES.shocked, yaw: .62 }, armN: { w: [-104, -470], dir: -1, hand: H.loose, roll: 150 }, armF: { w: [246, -600], dir: 1, hand: H.soft, roll: 320, top: 1 } }, 'calls and shows the way with the whole arm');
// anything can sit in this hand: { armF: { item: 'cup' } }; is = its size, open 0..1 = a wider hand, flat 0..1 = the fingers open and give it
HELD.cup = () => { shape(poly([[-29, -52], [-29, -6], [-20, 1], [0, 4], [20, 1], [29, -6], [29, -52]]), '#C8622D'); shape(ell(0, -52, 29, 8), '#C8622D'); fill(ell(0, -51, 24, 5), '#7A3312'); };
HELD.butter.base = 22; HELD.pot.base = 72; HELD.flower.base = 26;
def('hold', 'stand', { head: { yaw: .55, pitch: .1, mouth: 'smile', eye: { px: .4, py: .2 } }, armF: A2([164, -478], -8, 330, 'offer', { dir: 1, top: 1, item: 'cup', ia: 0, grip: 'cradle' }) }, 'holds a thing in the palm');
def('drink', 'stand', { neck: [-6, -642], head: { yaw: .52, pitch: -.35, tilt: -7, mouth: 'o', eye: { shut: 1 }, brow: { up: .3, ang: 0 } }, armF: { on: ['mouth', 88, 34], aw: 1, abs: -168, roll: 320, turn: 0, dir: 1, hand: H.offer, l1: .96, l2: .92, top: 1 } }, 'drinks from the palm, head back');
// ---- two people pull a rope: the hands stay on the rope (world points), the feet stay on the ground, the body gives its weight
// k: -1 leaning in with long arms .. 1 thrown back and pulling hard. hands: [[x, y], [x, y]] in the world
// hands: [x, y, angle, radius of the rope] in the world. o.rope(x) paints the piece of rope round x again, so that it lies INSIDE the far fist; o.world = the canvas transform of the world
function pullPose(C, x, size, flip, hands, k, mood = 'effort', o = {}) { const B = props(C), sc = B.scale * size, sg = flip ? -1 : 1, loc = q => [(q[0] - x) * sg / sc, q[1] / sc], u = (k + 1) / 2, f = { effort: { mouth: 'grit', eye: { ...EYE, top: -.4, bot: .8, px: .5 }, brow: { up: -.2, ang: .7 } }, tired: { mouth: 'gasp', eye: { ...EYE, top: -.2 }, brow: { up: .6, ang: -.8 } }, calm: { mouth: 'pout', eye: { ...EYE, px: .5 }, brow: { up: .1, ang: .3 } }, afraid: { ...FACES.shocked, eye: { ...EYE, size: .55, py: -.5 } } }[mood];
  const p = fit(C, V(POSES.stand, { pleat: 0, tailBack: 1, hip: [lerp(16, -92, u), lerp(-338, -300, u)], neck: [lerp(66, -138, u), lerp(-590, -546, u)], bend: lerp(-10, 14, u), head: { ...f, yaw: .72, tilt: lerp(4, -9, u), pitch: lerp(.12, -.1, u) }, legN: { a: [-118, -66], foot: { dir: 1, w: 1, rot: lerp(16, 0, u) } }, legF: { a: [104, -68], foot: { rot: lerp(0, -7, u) } }, sash: lerp(-30, 40, u), wind: lerp(-10, 14, u) }));
  const M0 = o.world, arm = (q, h, e) => { const G = loc(h), w = [G[0] - 60 * B.hand * (1 - .12 * u), G[1] - (20 + 10 * u) * B.hand]; return { ...q, w, aw: 0, turn: 0, hand: H.fist, dir: 1, grip: 'rope', G, rd: sg * (h[2] || 0), rr: (h[3] || 30) / sc, ...e }; };
  p.armN = arm(p.armN, hands[0]); p.armF = arm(p.armF, hands[1], { top: 1, redraw: o.rope && (() => { g.save(); g.setTransform(M0); o.rope(hands[1][0]); g.restore(); }) }); return p; }
// ---- speaking: mouth shapes from the voice. SPEAK = { line: { mouth: [{ t, v }] } }
Object.assign(MOUTHS, { rest: MOUTHS.flat, mbp: c => { ink([[-17, 1], [0, 3], [17, 0]], 6.4, c, .5, .5); }, ah: MOUTHS.talk, wide: MOUTHS.laugh,
  ee: () => { const p = blob([[-24, -5], [0, -7], [24, -5], [19, 7], [0, 10], [-19, 7]]); shape(p, DARK, 4.6); inside(p, null, () => { fill(poly([[-34, -20], [34, -20], [22, 1], [-22, 1]]), '#fff'); fill(ell(0, 12, 12, 5), TONGUE); }); },
  oh: () => { const p = ell(0, 3, 13, 13); shape(p, DARK, 4.6); inside(p, null, () => fill(ell(0, 14, 10, 7), TONGUE)); }, oo: () => { const p = ell(0, 2, 8.5, 9); shape(p, DARK, 5); }, wq: () => { const p = ell(0, 2, 8.5, 9); shape(p, DARK, 5); },
  fv: c => { const p = blob([[-16, -2], [0, -4], [16, -3], [12, 6], [0, 8], [-12, 6]]); shape(p, DARK, 4.6); inside(p, null, () => fill(poly([[-30, -20], [30, -20], [16, 3], [-16, 3]]), '#fff')); }, l: () => { const p = blob([[-17, -5], [0, -7], [17, -5], [13, 7], [0, 11], [-13, 7]]); shape(p, DARK, 4.6); inside(p, null, () => { fill(poly([[-30, -20], [30, -20], [16, -2], [-16, -2]]), '#fff'); fill(ell(0, 5, 8, 6), TONGUE); }); } });
let SPEAK = {}; const sayMouth = (id, u) => { const q = SPEAK[id]; if (!q || u < 0 || u > q.dur) return null; let v = 'rest'; for (const m of q.mouth) if (m.t <= u + .03) v = m.v; else break; return v; };
// moves the head a little with the words, the mouth with the sounds
function speak(p, id, u) { const v = sayMouth(id, u); if (!v) return p; const n = Math.sin(u * 5.1) * .05 + Math.sin(u * 2.3) * .05; p.head = { ...p.head, mouth: v, jaw: { ah: 7, oh: 6, ee: 3, l: 3 }[v] || 0, pitch: (p.head.pitch || 0) + n, tilt: (p.head.tilt || 0) + Math.sin(u * 2.9) * 1.6, brow: { ...p.head.brow, up: (p.head.brow.up || 0) + .12 * Math.sin(u * 3.7) } }; return p; }

// ---- src-cartoon/14-crowd.js ----
// Armies: many blurred copies of the cast behind (or in front of) the actors, like a film lens. Load after action.js and the cast.
// Every step of a movement is drawn once, blurred, and then stamped again and again, so hundreds of people cost almost nothing.
let CLONING = 0; const CLONES = new Map(), BOX = [-700, -1180, 1500, 1330];                       // the space round one person, feet at 0,0
function paintClone(draw, q, blur, haze, cut) {
  const w = Math.ceil(BOX[2] * q), h = Math.ceil(BOX[3] * q), a = document.createElement('canvas'), b = document.createElement('canvas'), g0 = g, L0 = L; a.width = b.width = w; a.height = b.height = h;
  g = a.getContext('2d'); g.scale(q, q); g.translate(-BOX[0], -BOX[1]); L = 7; if (cut) { g.beginPath(); g.rect(BOX[0], BOX[1], BOX[2], -BOX[1] - cut); g.clip(); } CLONING++; try { draw(); } finally { CLONING--; const c = g; g = g0; L = L0; c.setTransform(1, 0, 0, 1, 0, 0); if (haze) { c.globalCompositeOperation = 'source-atop'; c.globalAlpha = haze[1]; c.fillStyle = haze[0]; c.fillRect(0, 0, w, h); } }
  const c = b.getContext('2d'); c.filter = blur ? `blur(${blur}px)` : 'none'; c.drawImage(a, 0, 0); return b; }
const HANDS = C => C === CAST.asura2 ? 'both' : C === CAST.asura3 || C === CAST.deva2 ? 'left' : 'right', isGod = C => C === CAST.deva1 || C === CAST.deva2 || C === CAST.deva3, wp = (n, C) => armed(n, C === CAST.asura2 ? 'mace' : 'sword', HANDS(C), isGod(C)), wArm = p => p.armN.item ? 'armN' : 'armF';   // some fight with the right hand, some with the left, some with both
const DEEDS = {   // n pictures for one round of `per` seconds
  charge: { n: 16, run: 'charge', o: C => ({ hold: wp('guard', C) }) }, flee: { n: 16, run: 'flee', o: () => ({}) },
  fight: { n: 48, per: 3, draw(C, t) { const v = t % 1.5; act(C, t < 1.5 ? [[0, wp('guard', C)], [.2, wp('windup', C), .3, 'io'], [.62, wp('strike', C), .16, 'out'], [1.02, wp('guard', C), .4, 'io']] : [[0, wp('guard', C)], [.4, wp('block', C), .24, 'io'], [1.02, wp('guard', C), .4, 'io']], v, { ones: 1, x: 0, y: 0, blink: 0 }); } },
  cheer: { n: 20, per: 1.5, draw(C, t) { const u = .5 - .5 * Math.cos(t / 1.5 * 6.283); act(C, [[0, wp('raise', C)]], 1, { ones: 1, x: 0, y: 0, blink: 0, add: p => { const n = wArm(p); p[n] = { ...p[n], w: [p[n].w[0], p[n].w[1] + 70 * u] }; return p; } }); } },
  ready: { n: 24, per: 2, draw(C, t) { const u = Math.sin(t * Math.PI); act(C, [[0, wp('guard', C)]], 1, { ones: 1, x: 0, y: 0, blink: 0, add: p => { p.hip = [p.hip[0] + 7 * u, p.hip[1] + 5 * u * u]; p.neck = [p.neck[0] + 12 * u, p.neck[1] + 5 * u * u]; const n = wArm(p); p[n] = { ...p[n], w: [p[n].w[0] + 14 * u, p[n].w[1] - 10 * u] }; return p; } }); } },
  watch: { n: 1, per: 1, draw(C) { act(C, [[0, ['stand', { head: { yaw: .7 } }]]], 1, { ones: 1, x: 0, y: 0, blink: 0 }); } },
  cower: { n: 1, per: 1, draw(C) { act(C, [[0, 'cower']], 1, { ones: 1, x: 0, y: 0, blink: 0 }); } },
  pray: { n: 1, per: 1, draw(C) { act(C, [[0, ['namaste', { legN: POSES.kneel.legN, legF: POSES.kneel.legF, hip: POSES.kneel.hip, neck: [2, -376], bend: 10, pleat: 0, tailBack: 1, sash: -60, head: { yaw: .6, pitch: .2, eye: { shut: 1 }, mouth: 'smile' } }]]], 1, { ones: 1, x: 0, y: 0, blink: 0 }); } } };
const runOf = (C, m) => planRun(C, 9000, m);
function clone(C, deed, t, q, blur, haze, cut) { const D = DEEDS[deed], per = D.run ? runOf(C, D.run).tau * 2 : D.per, k = Math.floor(((t % per + per) % per) / per * D.n) % D.n, key = [C.title, deed, k, q, blur, haze, cut].join('|'); let c = CLONES.get(key); if (c) return c;
  c = paintClone(() => { const u = k / D.n * per; if (!D.run) return D.draw(C, u); const P = runOf(C, D.run), T = P.mid[6] + u, list = [['run', 9000, D.run, D.o(C)]], x = P.s(T) * props(C).scale; g.save(); g.translate(-x, 0); live(C, 0, list, T, { blink: 0, shadow: 0 }); g.restore(); }, q, blur, haze, cut); CLONES.set(key, c); return c; }
const speedOf = (C, m, size) => { const P = runOf(C, m); return P.V * props(C).scale * size; };
// one person of the army: feet at x, y in the world
function stamp(C, deed, t, x, y, size, flip, o = {}) { const c = clone(C, deed, t, o.q || .3, o.blur ?? 1.6, o.haze, o.cut); g.save(); g.translate(x, y); g.scale(flip ? -size : size, size); if (o.a != null) g.globalAlpha *= o.a; if (!o.cut) { g.fillStyle = 'rgba(70,50,60,.16)'; g.beginPath(); g.ellipse(0, 6, 150, 22, 0, 0, 6.3); g.fill(); } g.drawImage(c, BOX[0], BOX[1], BOX[2], BOX[3]); g.restore(); }
// a rank of `n` people from x0, one every `gap`. deed(i) or a name. arrive = they come running and are in place at about that second
function rank(cast, t, { x0, gap, n, y, size, flip = 0, deed = 'fight', arrive, seed = 0, ...o }) { const sg = flip ? -1 : 1; for (let i = n - 1; i >= 0; i--) { const r = k => { const v = Math.sin((i + 1) * 127.1 + seed * 311.7 + k * 74.7) * 43758.5; return v - Math.floor(v); }, C = cast[Math.floor(r(1) * cast.length)], x = x0 - sg * (i * gap + r(2) * gap * .5), yy = y + (r(3) - .5) * 26, ph = r(4) * 3, d = typeof deed === 'function' ? deed(i, r(5)) : deed;
  if (arrive != null) { const T = arrive + r(6) * .5 + i * .05; if (t < T) { stamp(C, 'charge', t + ph, x - sg * speedOf(C, 'charge', size) * (T - t), yy, size, flip, o); continue; } }
  stamp(C, d, t + ph, x, yy, size, flip, o); } }

// ---- src-cartoon/15-check.js ----
// numbers to go with the pictures: foot sliding, knee bend, hand jumps and drawing time
function checkWalk(who, kind) { const C = CAST[who], B = props(C), c = CYCLES[kind], S = c.stride * B.leg * B.scale; let slip = 0, low = 0, knees = [], prev = null; const n = 48;
  for (let i = 0; i <= n; i++) { const d = i / n * S, p = fit(C, c.make(i / n % 1)), P = person(C, { ...p, x: d }), G = P.out.G, soles = ['legN', 'legF'].map(k => { const q = G[k], r = (q.foot.rot || 0) * RAD, f = (x, y) => [d + (q.a[0] + x * Math.cos(r) * B.foot - y * Math.sin(r) * B.foot) * B.scale, (q.a[1] + x * Math.sin(r) * B.foot + y * Math.cos(r) * B.foot) * B.scale]; return { heel: f(-26, 64), ball: f(60, 64), q }; });
    soles.forEach((s, j) => { for (const k of ['heel', 'ball']) { low = Math.max(low, s[k][1]); if (prev && s[k][1] > -1.2 && prev[j][k][1] > -1.2) slip = Math.max(slip, Math.abs(s[k][0] - prev[j][k][0])); } if (s.heel[1] > -9 && s.ball[1] > -9) { const q = s.q, a = sub(q.k, q.h), b = sub(q.a, q.k); knees.push(Math.abs(Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1])) / RAD); } }); prev = soles; }
  return `${who} ${kind}: slide ${slip.toFixed(1)} px a step of 1/48, deepest ${low.toFixed(1)}, supporting knee ${Math.min(...knees).toFixed(0)}-${Math.max(...knees).toFixed(0)} deg`; }
function checkSpeed(who, name) { const C = CAST[who]; act(C, [[0, name]], 0); const a = performance.now(); for (let i = 0; i < 100; i++) act(C, [[0, name]], i / 24, { ones: 1 }); g.getImageData(0, 0, 1, 1); return `${who} ${name}: ${((performance.now() - a) / 100).toFixed(1)} ms`; }
// the planned walk: sliding of planted feet, knee bend of the leg that carries the weight, fastest hand between two frames of 24 a second
function checkGait(who, mood, dist = 900) { const C = CAST[who], B = props(C), P = planWalk(C, dist, mood); let slip = 0, deep = 0, hand = 0, over = 0, prev = null; const mid = [], land = [];
  for (let i = 0; i <= P.T * 48; i++) { const t = i / 48, w = walkPose(C, P, t), R = person(C, { ...w.p, x: w.x }).out, G = R.G, now = { N: w.N, F: w.F, h: ['armN', 'armF'].map(n => [w.x / B.scale + R.A[n].w[0], R.A[n].w[1]]), x: w.x / B.scale };
    const sole = (q, k) => { const z = q.r * RAD, sg = q.w < 0 ? -1 : 1, aw = Math.max(.55, Math.abs(q.w)), px = sg * aw * k * B.foot, gy = GROUND * B.foot; return [q.x + px * Math.cos(z) - gy * Math.sin(z), q.y + px * Math.sin(z) + gy * Math.cos(z)]; };
    for (const [n, L0] of [['N', 'legN'], ['F', 'legF']]) { const q = now[n]; if (q.down) { const k = q.r * q.w > 0 ? BALL : HEEL, a = sole(q, k); deep = Math.max(deep, a[1]); if (prev && prev[n].down) slip = Math.max(slip, Math.abs(a[0] - sole(prev[n], k)[0])); } const l = G[L0], a = sub(l.k, l.h), b = sub(l.a, l.k), ang = Math.abs(Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1])) / RAD, off = (l.a[0] - l.h[0]) / P.L; over = Math.max(over, len(sub(l.a, l.h)) / (290 * B.leg)); if (q.down && w.k > 1 && w.k < P.n) { if (Math.abs(off) < .15) mid.push(ang); if (off > .3) land.push(ang); } }
    if (prev) hand = Math.max(hand, ...now.h.map((h, j) => len(sub([h[0] - now.x, h[1]], [prev.h[j][0] - prev.x, prev.h[j][1]])) * 2)); prev = now; }
  const r = a => a.length ? `${Math.min(...a).toFixed(0)}-${Math.max(...a).toFixed(0)}` : '-'; return `${who} ${mood || 'own'}: ${P.n} steps ${P.T.toFixed(2)} s, slide ${slip.toFixed(2)}, deepest ${deep.toFixed(1)}, knee landing ${r(land)} standing ${r(mid)}, leg reach ${over.toFixed(3)}, hand ${hand.toFixed(0)} px a frame`; }

// ---- src-cartoon/16-api.js ----
// Films from a script: CharCartoon.film(text) reads the lines, plans every footstep, and draws any moment.
const cap_ = s => s[0].toUpperCase() + s.slice(1);
const LIGHTS = { day: 0, evening: .8, night: 2 }, WEAPONS = ['guard', 'windup', 'strike', 'block', 'stagger', 'raise'], HIDDEN = /^(seat|\w+(R|2))$/;
const ACTIONS = () => Object.keys(POSES).filter(n => !HIDDEN.test(n)).sort(), OTHERS = ['walk', 'run', 'turn', 'face', 'say', 'motion'], CAMERA = ['at', 'follow', 'close', 'all'];
const near_ = (w, list) => { const d = (a, b) => { const m = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { let p = m[0]; m[0] = i; for (let j = 1; j <= b.length; j++) { const q = m[j]; m[j] = Math.min(m[j] + 1, m[j - 1] + 1, p + (a[i - 1] !== b[j - 1])); p = q; } } return m[b.length]; }; const s = list.map(x => [d(String(w).toLowerCase(), x.toLowerCase()), x]).sort((a, b) => a[0] - b[0])[0]; return s && s[0] <= 2 ? ` Did you mean "${s[1]}"?` : ''; };
// "wave(face=laugh), say("Hi, you!", for=2)" -> [{ name, args: { 0: ..., face: ... } }]
function calls_(text) { const out = []; let i = 0; const ws = () => { while (/[\s,]/.test(text[i] || '')) i++; };
  for (ws(); i < text.length; ws()) { const m = /^([A-Za-z]\w*)\s*(\()?/.exec(text.slice(i)); if (!m) throw Error(`cannot read "${text.slice(i, i + 20)}"`); i += m[0].length; const c = { name: m[1], args: {} }; let n = 0;
    if (m[2]) for (;;) { ws(); if (text[i] === ')') { i++; break; } if (i >= text.length) throw Error(`${m[1]}( has no closing bracket`); const a = /^(?:([A-Za-z]\w*)\s*=\s*)?(?:"([^"]*)"|([^\s,()"]+))/.exec(text.slice(i)); if (!a) throw Error(`cannot read "${text.slice(i, i + 20)}"`); i += a[0].length; const v = a[2] !== undefined ? a[2] : /^[-+]?\d+(\.\d+)?$/.test(a[3]) ? +a[3] : a[3]; c.args[a[1] || n++] = v; }
    out.push(c); } return out; }
function parse_(text) { const f = { title: '', duration: 0, place: 'grove', light: 0, actors: [], cues: [], problems: [] }, bad = (n, m) => f.problems.push(`line ${n}: ${m}`), num = v => typeof v === 'number' && isFinite(v);
  const known = (n, what, v, list) => list.includes(v) || (bad(n, `there is no ${what} "${v}".${near_(v, list)} Choose from: ${list.join(', ')}`), false);
  String(text || '').replace(/\r/g, '').split('\n').forEach((raw, i) => { const n = i + 1, q = raw.split('"'), s = q.map((p, k) => k % 2 ? p : p.replace(/(^|\s)#.*$/, '$1')).join('"').trim(); let m; if (!s) return;
    if (m = /^film\s+"([^"]*)"\s+([\d.]+)s?$/.exec(s)) { f.title = m[1]; f.duration = +m[2]; if (!(f.duration > 0 && f.duration <= 600)) bad(n, 'the length must be between 0 and 600 seconds'); return; }
    if (m = /^place\s+(\w+)(?:\s+(\w+))?$/.exec(s)) { if (known(n, 'place', m[1], Object.keys(PLACES))) f.place = m[1]; if (m[2] && known(n, 'light', m[2], Object.keys(LIGHTS))) f.light = LIGHTS[m[2]]; return; }
    if (m = /^actor\s+([A-Za-z]\w*)\s*=\s*cartoon\s+(\w+)(?:\s+at\s+(-?[\d.]+))?(?:\s+facing\s+(left|right))?(?:\s+size\s+([\d.]+))?$/.exec(s)) { const ok = known(n, 'cartoon character', m[2], [...Object.keys(CAST), ...Object.keys(BEASTS)]); if (f.actors.some(a => a.id === m[1])) return bad(n, `there are two actors called ${m[1]}`); if (m[1] === 'camera') return bad(n, 'an actor cannot be called camera'); if (ok) f.actors.push({ id: m[1], who: m[2], pet: !CAST[m[2]], x: +(m[3] || 0), dir: m[4] === 'left' ? -1 : 1, size: +(m[5] || 1), line: n, cues: [] }); else f.lost = (f.lost || []).concat(m[1]); return; }
    if (m = /^([\d.]+)\s+([A-Za-z]\w*)\s*:\s*(.+)$/.exec(s)) { const t = +m[1], who = m[2], a = f.actors.find(a => a.id === who); if (!a && who !== 'camera') { if (!(f.lost || []).includes(who)) bad(n, `there is no actor "${who}" above this line`); return; } let list; try { list = calls_(m[3]); } catch (e) { return bad(n, e.message); }
      for (const c of list) { const A = c.args, k = c.name; c.t = t; c.line = n;
        if (who === 'camera') { if (!known(n, 'camera move', k, CAMERA)) continue; if (k === 'follow' || k === 'close') { if (!f.actors.some(a => a.id === A[0])) { bad(n, `camera: ${k}(...) needs the name of an actor`); continue; } } if (k === 'at' && !num(A.x ?? A[0])) { bad(n, 'camera: at(300, zoom=1) needs a place'); continue; } f.cues.push(c); continue; }
        if (a.pet ? !known(n, 'animal action', k, ['walk', 'look', 'sleep', 'stand']) : ![...ACTIONS(), ...OTHERS].includes(k) && !known(n, 'action', k, [...OTHERS, ...ACTIONS()])) continue;
        if ((k === 'walk' || k === 'run') && !num(A.to)) { bad(n, `${k}() needs a place to go to, for example ${k}(to=600)`); continue; } if (!a.pet && k === 'walk' && A.mood !== undefined && !known(n, 'walk', A.mood, Object.keys(GAIT))) continue; if (!a.pet && k === 'run' && A.mood !== undefined && !known(n, 'run', A.mood, Object.keys(RUNS))) continue;
        if (k === 'turn' && !['left', 'right'].includes(A.to)) { bad(n, 'turn(to=left) or turn(to=right)'); continue; } if (k === 'say' && typeof (A.text ?? A[0]) !== 'string') { bad(n, 'say("...") needs words in quotes'); continue; }
        const fc = k === 'face' ? A[0] ?? A.to : A.face; if (fc !== undefined && !known(n, 'face', fc, Object.keys(FACES))) continue; if (A.item !== undefined && !known(n, 'thing to hold', A.item, Object.keys(HELD))) continue; if (A.hold !== undefined && !known(n, 'action', A.hold, ACTIONS())) continue; if (A.hand !== undefined && !known(n, 'hand', A.hand, ['right', 'left', 'both'])) continue;
        if (k === 'motion') {
          const opts = { action: A[0] ?? A.action ?? 'explain' };
          for (const name of ['blend', 'intensity', 'view', 'emotion', 'speed', 'distance', 'fps', 'handFPS', 'faceFPS', 'spread']) if (name in A) opts[name] = A[name];
          if (A.for !== undefined) opts.duration = A.for;
          if (A.shape !== undefined) opts.hand = A.shape;
          if (A.lock !== undefined) opts.locks = String(A.lock).split('+');
          if (A.tx !== undefined || A.ty !== undefined) opts.target = [A.tx, A.ty];
          if (A.easeIn !== undefined || A.easeOut !== undefined) opts.curve = [A.easeIn ?? 0, A.easeOut ?? 1];
          if (A.curl !== undefined) opts.fingerCurl = String(A.curl).split('/').map(Number);
          for (const name of ['secondary','correctives','pickup']) if (name in A) opts[name] = A[name] !== 0;
          try { MotionLab.check(opts); } catch(e) { bad(n, e.message); continue; }
          c.motion = opts;
        }
        a.cues.push(c); } return; }
    bad(n, `cannot read this line: ${s.slice(0, 60)}`); });
  MotionTransfer.prepare(f,bad);
  if (!f.duration) f.problems.unshift('line 1: a film starts with its name and length, for example: film "Hello" 8s'); if (!f.actors.length && !(f.lost || []).length) f.problems.push('there is no actor, for example: actor K = cartoon krishna at 0'); return f; }
// mouth shapes from the letters, when there is no recorded voice
function letters_(s, dur) { const M = [], S = { a: 'ah', e: 'ee', i: 'ee', o: 'oh', u: 'oo', y: 'ee', m: 'mbp', b: 'mbp', p: 'mbp', f: 'fv', v: 'fv', l: 'l', w: 'wq', q: 'wq', ' ': 0, ',': 'rest', '.': 'rest', '?': 'rest', '!': 'rest' }, c = [...s.toLowerCase()], n = c.length || 1; let last = ''; c.forEach((x, i) => { const v = S[x]; if (v && v !== last && (!M.length || i / n * dur - M[M.length - 1].t > .07)) { M.push({ t: i / n * dur, v }); last = v; } }); M.push({ t: dur - .06, v: 'rest' }); return { dur, mouth: M }; }
const sayTime = s => Math.max(1.1, .5 + s.length * .062);
function pose_(c, dir) { const A = c.args, f = A.face || null, w = A.item !== undefined ? A.item : { guard: 0, strike: 0 }[c.name]; if (WEAPONS.includes(c.name) && w) { const [n, x] = armed(c.name, w, A.hand || 'right', dir < 0); return [POSES[n] ? n : c.name, f, x]; } if (c.name === 'hold') return ['hold', f, { armF: { item: w || 'cup' } }]; return [c.name, f, w ? { armF: { item: w } } : null]; }
// a gesture goes back to standing by itself after this many seconds (for=... changes it); every other action stays until the next one
const SHORT = { wave: 2, shrug: 1.7, point: 1.9, call: 1.8, surprised: 1.8, startle: 1.4, jump: .8, strike: .8, block: 1.1, stagger: 1.1, cheer: 2.4, tada: 2.2, bow: 1.7, giggle: 2.2, bellylaugh: 2.6, bless: 2.6, namaste: 2.6, scold: 2.4, whisper: 2.4, eat: 2, drink: 2.2, raise: 1.8, holdup: 2.4, explain: 3, offer: 2.8, giveboth: 2.8 };
const FEELS = ['bellylaugh', 'giggle', 'weep', 'cheer', 'surprised', 'startle', 'cower', 'jump', 'scold', 'doze', 'meditate', 'tada', 'beaten', 'stagger', 'love'];   // these bring their own face
// the lines of one person -> parts for live(): every part has its start, place and direction
function plan_(a, C, end, warn) { const parts = [], says = []; let x = a.x, dir = a.dir, prev = 'stand', held, t = 0, fc = null; const cues = a.cues.slice().sort((p, q) => p.t - q.t), put = (at, pose, move = .4) => { parts.push({ what: 'do', t: at, T: 1, x, dir, pose, move, prev, hold: held }); prev = pose; held = undefined; };
  put(0, 'stand', .01); const faced = p => { const q = Array.isArray(p) ? p : [p]; return fc && !q[1] ? [q[0], fc, q[2] || null] : p; };
  const turn = (at, to, next) => { parts.push({ what: 'turn', t: at, T: .62, x, dir, prev, next, wear: fc }); dir = to; prev = fc ? ['stand', { head: { ...face(fc).head, pitch: 0, tilt: 0 } }] : 'stand'; held = undefined; return at + .62; };
  for (const [i, c] of cues.entries()) { const A = c.args, k = c.name; let s = c.t;
    if (k === 'say') { const text = A.text ?? A[0], d = +(A.for || sayTime(text)); says.push({ t: s, d, text, m: letters_(text, d) }); if (s + d > end + .05) warn(c.line, `${a.id} is still speaking when the film ends; it needs ${(s + d).toFixed(1)} s`); continue; }
    if (s < t - .001) { if (k === 'face') { fc = A[0] ?? A.to; continue; } warn(c.line, `${a.id} is still busy until ${t.toFixed(1)} s, so ${k}() starts then`); s = t; }
    if (k === 'face') { fc = A[0] ?? A.to; const q = Array.isArray(prev) ? prev : [typeof prev === 'string' ? prev : 'stand']; put(s, [prev.feet ? 'stand' : q[0], fc, q[2] || null], .25); continue; }
    if (k === 'motion') {
      const clip = MotionLab.create({ ...c.motion, character: a.who });
      parts.push({ what: 'motion', t: s, T: clip.duration, clip, x, dir, prev, pair:c.pair });
      t = s + clip.duration;
      x += dir * clip.sample(clip.duration).x * a.size;
      prev = clip.rest;
      held = undefined;
      if (t > end + .05) warn(c.line, a.id + ' is still moving when the film ends. It needs ' + t.toFixed(2) + ' s');
      continue;
    }
    if (k === 'turn') { const to = A.to === 'left' ? -1 : 1; if (to !== dir) { t = turn(s, to); put(t, faced('stand'), .3); } continue; }
    if (k === 'walk' || k === 'run') { const to = A.to, d = to < x ? -1 : 1; if (Math.abs(to - x) < 12) continue; const mood = A.mood || (k === 'run' ? 'run' : undefined); if (A.face) fc = A.face; if (d !== dir) s = turn(s, d, mood); const P = planWalk(C, Math.abs(to - x) / a.size, mood); parts.push({ what: 'go', t: s, T: P.T, x, dir, P, prev, with: A.face || (mood ? undefined : fc) || undefined, hold: A.hold }); t = s + P.T; prev = P; held = A.hold; x = to; if (!A.face && mood && mood !== 'calm') { const g = gaitOf(C, mood).face; if (g) fc = g; } put(t, A.hold ? [A.hold, fc, null] : faced('stand'), .4); if (t > end + .05) warn(c.line, `${a.id} is still on the way when the film ends; it needs ${t.toFixed(1)} s`); continue; }
    const mine = FEELS.includes(k) && !A.face; if (mine) fc = null; put(s, mine || A.face ? pose_(c, dir) : faced(pose_(c, dir)), +(A.over || .42)); t = Math.max(t, s);
    const d = +(A.for || SHORT[k] || 0), then = cues.slice(i + 1).find(q => q.name !== 'say'); if (d && (!then || then.t > s + d + .1)) { put(s + d, faced(k === 'sitexplain' ? 'sit' : 'stand'), .42); } }
  return { parts: MotionSequence.connect(parts), says }; }
const ADDS = { dance: (p, v) => { const b = Math.abs(Math.sin(v * 5)), s = Math.sin(v * 5); p.neck = [p.neck[0] + 10 * s, p.neck[1] + 10 * b]; p.hip = [p.hip[0] - 6 * s, p.hip[1] + 6 * b]; }, bellylaugh: (p, v) => { p.neck = [p.neck[0], p.neck[1] + 7 * Math.sin(v * 20)]; }, cheer: (p, v) => { const b = Math.max(0, v - .4) && Math.abs(Math.sin(v * 5.5)); p.neck = [p.neck[0], p.neck[1] - 7 * b]; } };
const PETS = { look: { head: { ear: .35, eye: { size: 1.05, px: .5, py: -.2 } } }, sleep: { head: { eye: { shut: 1 }, ear: -.3 } }, stand: {} };
function petPlan_(a, warn, end) { const go = [], keys = [[0, {}]]; let x = a.x, t = 0, dir = a.dir, d = 0; for (const c of a.cues.slice().sort((p, q) => p.t - q.t)) { let s = c.t; if (c.name !== 'walk') { keys.push([s, PETS[c.name], .35]); continue; } if (s < t) { warn(c.line, `${a.id} is still walking until ${t.toFixed(1)} s, so walk() starts then`); s = t; } const D = Math.abs(c.args.to - x), T = Math.max(.6, D / +(c.args.speed || (a.who === 'mouse' ? 190 : 150))); go.push({ t: s, T, x, to: c.args.to, dir: c.args.to < x ? -1 : 1, d }); d += D; x = c.args.to; t = s + T; if (t > end + .05) warn(c.line, `${a.id} is still walking when the film ends; it needs ${t.toFixed(1)} s`); } return { go, keys }; }
// speed up and slow down softly, so the feet start and stop with the body
const trot_ = (v, T) => { const r = Math.min(.35, T / 3), k = 1 / (T - r); return v <= 0 ? 0 : v >= T ? 1 : v < r ? k * v * v / (2 * r) : v > T - r ? 1 - k * (T - v) ** 2 / (2 * r) : k * (v - r / 2); };
const petAt_ = (P, a, t) => { let q = null; for (const s of P.go) if (t >= s.t) q = s; if (!q) return { x: a.x, dir: a.dir, d: 0, stand: 1 }; const v = t - q.t, u = trot_(v, q.T), D = Math.abs(q.to - q.x); return { x: q.x + (q.to - q.x) * u, dir: q.dir, d: q.d + D * u, stand: 1 - clamp(Math.min(v, q.T - v) / .3) }; };
const placeAt_ = (C, parts, size, t) => { let i = 0; while (i < parts.length - 1 && t >= parts[i + 1].t) i++; const q = parts[i]; if (q.what === 'motion') return q.x + q.dir * q.clip.sample(t - q.t).x * size; return q.what === 'go' ? q.x + q.dir * walkPose(C, q.P, Math.min(q.T, Math.max(0, t - q.t)), q).x * size : q.x; };
function film_(text, o = {}) { const f = parse_(text), W = o.width || 1280, H = o.height || Math.round(W * 9 / 16), notes = [], warn = (n, m) => notes.push(`line ${n}: ${m}`); if (o.place && PLACES[o.place]) f.place = o.place; if (o.light !== undefined) f.light = LIGHTS[o.light] ?? +o.light;
  for (const a of f.actors) { a.C = CAST[a.who]; Object.assign(a, a.pet ? petPlan_(a, warn, f.duration) : plan_(a, a.C, f.duration, warn)); a.at = t => a.pet ? petAt_(a, a, t).x : placeAt_(a.C, a.parts, a.size, t); const B = a.pet ? null : props(a.C); a.tall = a.pet ? 300 : -fit(a.C, POSES.stand).neck[1] * B.scale * a.size + 300 * B.head * B.scale * a.size; if (!a.pet && a.cues.some(c => ['windup', 'raise', 'holdup', 'strike', 'cheer', 'reachup'].includes(c.name))) a.tall += 110 * B.scale * a.size; a.headY = a.pet ? -180 : -a.tall + 200 * B.head * B.scale * a.size; }
  const transfers = MotionTransfer.bind(f,(n,m)=>f.problems.push('line '+n+': '+m));
  for (const c of f.cues) if (c.name === 'at' && c.args.y === undefined) { const z = clamp(+(c.args.zoom || 1), .5, 2), a = f.actors.find(a => 970 / z < a.tall - 60 && Math.abs(a.at(c.t) - +(c.args.x ?? c.args[0])) < 960 / z); if (a) warn(c.line, `zoom=${z} cuts off the head of ${a.id}; use zoom=${(970 / a.tall).toFixed(2)} or less, or close(${a.id})`); }
  // the camera: a spring that follows the action and never leads it
  const wide = z => ({ z, y: -430 / z }), aim = (c, t) => { const A = c && c.args; if (c && c.name === 'at') { const w = wide(clamp(+(A.zoom || 1), .5, 2)); return { x: +(A.x ?? A[0]), ...w, ...(A.y !== undefined ? { y: +A.y } : {}) }; }
    const need = c && c.name !== 'all' ? [f.actors.find(a => a.id === A[0])] : f.actors, xs = need.map(a => a.at(t)); if (c && c.name === 'close') return { x: xs[0], z: clamp(+(A.zoom || 1.7), .8, 2.4), y: need[0].headY + 110 }; const lo = Math.min(...xs), hi = Math.max(...xs), tall = Math.max(...need.map(a => a.tall), 500); if (!xs.length) return { x: 0, ...wide(1) };
    return { x: (lo + hi) / 2, ...wide(clamp(Math.min(1920 / (hi - lo + 760), 880 / tall, +((A && A.zoom) || 1.04)), .5, 2)) }; };
  const cams = f.cues.slice().sort((a, b) => a.t - b.t); let track = null; const HZ = 60, camera = t => { if (!track) { track = []; let p = aim(cams[0] && cams[0].t <= 0 ? cams[0] : null, 0), v = { x: 0, y: 0, z: 0 }; const n = Math.ceil((f.duration || 1) * HZ) + 1; for (let i = 0; i < n; i++) { const t = i / HZ; let c = null; for (const q of cams) if (t >= q.t) c = q; const a = aim(c, t), k = 5.2, cut = c && c.args.cut && t - c.t < 1 / HZ; track.push({ ...p }); for (const j of ['x', 'y', 'z']) { if (cut) { p[j] = a[j]; v[j] = 0; } v[j] += (k * k * (a[j] - p[j]) - 2 * k * v[j]) / HZ; p[j] += v[j] / HZ; } } } const i = clamp(t * HZ, 0, track.length - 1), a = track[Math.floor(i)], b = track[Math.min(track.length - 1, Math.ceil(i))], u = i % 1; return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: lerp(a.z, b.z, u) }; };
  const words = t => { for (const a of f.actors) for (const s of a.says || []) if (t >= s.t && t < s.t + s.d) return s; return null; };
  function paint(t) { const cam = camera(t), wet = f.place === 'sea'; scenery(f.place, cam, t, { light: f.light, world: () => { L = 5.5; if (f.place === 'courtyard' && PLACES.courtyard.pot) PLACES.courtyard.pot(.02 * Math.sin(t * 1.3));
      const exchange = MotionTransfer.sampleAll(transfers,t);
      // Both hands are painted behind the shared prop. Restore foreground
      // fingers inside its outline without switching the actors' layer order.
      for (const {frame} of exchange) {
        for (const h of [frame.from,frame.to]) h.p[h.key].contact.staged = true;
      }
      f.actors.forEach((a, i) => { const ph = i * 1.7; if (a.pet) { const p = petAt_(a, a, t); beast(a.who, a.keys, t, { x: p.x, flip: p.dir < 0, size: a.size, walk: p.d, stand: p.stand }); return; }
        const q = a.parts.filter(q => t >= q.t).pop(), nm = q && q.what === 'do' && (Array.isArray(q.pose) ? q.pose[0] : q.pose), s = a.says.find(s => t >= s.t && t < s.t + s.d); live(a.C, a.x, null, t, { parts: a.parts, ph, size: a.size, exchange: q?.transfer && exchange.find(e=>e.pair===q.transfer)?.frame, add: p => { if (ADDS[nm]) ADDS[nm](p, t - q.t); if (s) { SPEAK.script = s.m; speak(p, 'script', t - s.t); } return p; } }); });
      for (const {pair,frame} of exchange) pair.paint(frame);
      if (wet) EPIC.wade(t, cam, f.light, f.actors.map(a => [a.at(t), 110])); } });
    const s = o.captions === false ? null : words(t); if (s) { g.setTransform(1, 0, 0, 1, 0, 0); g.font = '600 46px "Trebuchet MS", "Segoe UI", sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round'; const rows = ['']; for (const w of s.text.split(' ')) { const r = rows[rows.length - 1]; if (r && g.measureText(r + ' ' + w).width > 1300) rows.push(w); else rows[rows.length - 1] = r ? r + ' ' + w : w; } rows.forEach((r, i) => { const y = 1030 - (rows.length - 1 - i) * 58; g.lineWidth = 11; g.strokeStyle = 'rgba(28,20,34,.9)'; g.strokeText(r, 960, y); g.fillStyle = '#FFF6E2'; g.fillText(r, 960, y); }); g.textAlign = 'left'; } }
  let page; return { title: f.title, duration: f.duration || 1, place: f.place, problems: f.problems, notes, people: f.actors.map(a => ({ id: a.id, who: a.who })), says: f.actors.flatMap(a => (a.says || []).map(s => ({ who: a.id, t: s.t, for: s.d, text: s.text }))).sort((a, b) => a.t - b.t), at: (id, t) => f.actors.find(a => a.id === id).at(t), camera, transfers: t=>MotionTransfer.report(transfers,t),
    draw(canvas, t) { page = page || document.createElement('canvas'); if (page.width !== 1920) { page.width = 1920; page.height = 1080; } const g0 = g, L0 = L; g = page.getContext('2d'); try { paint(clamp(+t || 0, 0, f.duration || 1)); } finally { g = g0; L = L0; } if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; } const x = canvas.getContext('2d'), k = Math.max(W / 1920, H / 1080); x.imageSmoothingQuality = 'high'; x.drawImage(page, (W - 1920 * k) / 2, (H - 1080 * k) / 2, 1920 * k, 1080 * k); } }; }
// names every mistake in a person's file
function checkPerson(name, C) { const m = [], P = `${name}: `, hex = /^#[0-9a-f]{6}$/i, one = (w, v, list) => { if (!list.includes(v)) m.push(`${P}${w} "${v}" does not exist.${near_(v, list)} Choose from: ${list.join(', ')}`); }; if (!/^[a-z]\w*$/.test(name)) m.push(`${P}the name must be small letters and numbers`); if (!C || typeof C !== 'object') return [...m, `${P}this is not a character`]; if (!C.title) m.push(`${P}title is missing`);
  const R = { leg: [.6, 1.7], torso: [.7, 1.6], arm: [.7, 1.7], head: [.7, 1.4], hand: [.7, 1.4], wide: [.7, 1.8], belly: [0, 2.2], limb: [.7, 1.6], foot: [.7, 1.4], neck: [-10, 30], scale: [.5, 1.6] }; for (const [k, v] of Object.entries(C.prop || {})) { if (!R[k]) one('prop.', k, Object.keys(R)); else if (typeof v !== 'number' || v < R[k][0] || v > R[k][1]) m.push(`${P}prop.${k} must be a number from ${R[k][0]} to ${R[k][1]}`); }
  if (!C.skin || !hex.test(C.skin.c) || !hex.test(C.skin.d)) m.push(`${P}skin needs c and d, two colours like #c58358`); if (C.head) one('head', C.head, Object.keys(HEADS)); else if (!C.hair) m.push(`${P}hair is missing`); else one('hair.style', C.hair.style, Object.keys(HAIRS)); for (const t of C.tops || []) one('tops', t, Object.keys(TOPS)); for (const t of C.marks || []) one('marks', t.kind || t, Object.keys(MARKS)); for (const t of C.extras || []) one('extras', t.kind || t, Object.keys(EXTRAS)); if (C.ear) one('ear', C.ear, Object.keys(EARS)); if (C.beard) one('beard', C.beard.kind || C.beard, Object.keys(BEARDS)); if (C.upper) one('upper.kind', C.upper.kind, Object.keys(UPPERS)); if (!C.lower) m.push(`${P}lower is missing`); else one('lower.kind', C.lower.kind, Object.keys(LOWERS)); if (C.feet) one('feet', C.feet, ['bare', 'shoe', ...Object.keys(FEET)].filter((v, i, a) => a.indexOf(v) === i)); return m; }

// ---- src-cartoon/17-acting.js ----
// A gesture is a pure function of local time. Fit the two drawings before
// moving between them, so the same action can use anybody's proportions.
const MotionAct = (() => {
  // Thumb opposition and finger flexion run from open (0) to closed (1).
  // Use the original joint chains as endpoints, including their unequal lengths.
  function shapeHand(curls, fan) {
    return {
      th: mixP(H.open.th, H.fist.th, clamp(curls[0])),
      f: H.palm.f.map((row, i) => mixP(row, H.fist.f[i], clamp(curls[i + 1]))),
      fan
    };
  }
  const hands = {
    ...H,
    running: shapeHand([.72, .56, .68, .76, .8], .25),
    tense: shapeHand([.88, .87, .91, .98, 1], .12),
    two: shapeHand([.85, 0, 0, .96, .98], 2.4),
    three: shapeHand([.92, .01, 0, .02, .96], 1.8),
    four: shapeHand([.98, 0, 0, .01, .03], 1.65),
    thumb: shapeHand([0, .9, .94, .97, .99], .12),
    phone: shapeHand([0, .9, .95, .92, 0], .85),
    promise: shapeHand([.91, .94, .97, .93, .03], .4),
    beckon: shapeHand([.48, .54, .92, .95, .99], .45),
    indicate: shapeHand([.55, .01, .3, .52, .58], 1.3),
    fan: shapeHand([.05, .04, .07, .08, .09], 2.8),
    stop: shapeHand([.28, 0, .01, .01, .01], 1.25),
    cradle: shapeHand([.3, .21, .31, .37, .42], .8),
    claw: shapeHand([.32, .43, .38, .42, .45], 2.45),
    droop: shapeHand([.5, .23, .3, .37, .46], .38),
    hook: shapeHand([.75, .48, .58, .64, .72], .54),
    pinch: { ...shapeHand([.63, .52, .54, .66, .8], .45),
      f: [[32, 63, 48], [39, 55, 26], [51, 66, 34], [59, 70, 39]],
      th: [[10, 12, 5], [29, 24, 15], [44, 26, 25], [56, 26, 32]] }
  };
  hands.ok = { ...hands.pinch, f: [hands.pinch.f[0], [8, 10, 4], [3, 6, 3], [2, 4, 2]], fan: 1.9 };

  // Peak drawing, active arms, arrival and release fractions, body weight
  // shift and vertical accent. Contacts do not overshoot.
  const actions = {
    wave:       ['wave',      'F',  .26, .73,  10,  9],
    point:      ['point',     'F',  .23, .74,  16,  7],
    explain:    ['explain',   'FN', .28, .72,   7,  8],
    sitexplain: ['sitexplain','N',  .19, .79,   0, 16],
    shrug:      ['shrug',     'NF', .28, .62,  -5, 10],
    cheer:      ['cheer',     'FN', .25, .73,   5, 12],
    think:      ['think',     'NF', .34, .76,  -9,  0],
    namaste:    ['namaste',   'NF', .29, .71,   0,  0],
    reach:      ['offer',     'F',  .26, .71,  19,  4],
    give:       ['giveboth',  'NF', .31, .72,  12,  4],
    drink:      ['drink',     'F',  .37, .66,   0,  0],
    surprise:   ['surprised', 'FN', .18, .61, -11, 13],
    listen:     ['listen',    'N',  .31, .73,  12,  0],
    heart:      ['heart',     'N',  .29, .76,  -7,  0],
    scold:      ['scold',     'NF', .25, .72,  12,  6],
    bow:        ['bow',       'NF', .37, .62,   0,  0],
    clap:       ['namaste',   'NF', .23, .75,   0,  0],
    whisper:    ['whisper',   'F',  .31, .74,   9,  0],
    bless:      ['bless',     'F',  .29, .73,   2,  5]
  };
  // Face drawing, speed of attack, accent, head tilt, change in spine height.
  const emotions = {
    calm: ['calm', 1, .75, 0, 0], happy: ['happy', .88, 1.2, -4, -4],
    sad: ['sad', 1.24, .3, 6, 10], angry: ['angry', .76, 1.1, 5, 4],
    nervous: ['worried', .91, .82, -6, 5], confident: ['sly', .93, .88, -3, -5],
    surprised: ['surprised', .71, 1.3, -7, -6]
  };
  function lookup(table, id, kind) {
    if (!Object.prototype.hasOwnProperty.call(table, id)) throw Error('Unknown ' + kind + ' ' + id);
    return table[id];
  }
  function duration(action, o = {}) {
    lookup(actions, action, 'gesture');
    const seconds = o.duration ?? 3.2;
    if (!(Number.isFinite(seconds) && seconds > 0)) throw Error('Gesture duration must be positive');
    return seconds;
  }
  function timing(action, o) {
    const d = duration(action, o), spec = actions[action];
    const mood = lookup(emotions, o.emotion ?? 'calm', 'emotion');
    const peak = spec[2] * mood[1], release = spec[3];
    return { d, spec, mood, prep: peak * .29, peak, settle: peak + .085, release };
  }
  function keys(action, o = {}) {
    const { d, prep, peak, settle, release } = timing(action, o);
    return [[0, 'Rest'], [prep, 'Anticipation'], [peak, 'Accent'], [settle, 'Settle'],
      [lerp(settle, release, .25), 'Hold'], [release, 'Release'], [1, 'Rest']]
      .map(([u, label]) => ({ t: u * d, label }));
  }
  const smooth = (u, a, b) => E.io(clamp((u - a) / (b - a)));
  const pulse = (u, a, b, c) => smooth(u, a, b) * (1 - smooth(u, b, c));
  const shoulder = (p, side, B) => trunk(p.hip, p.neck, p.bend, B.wide)(
    side === 'N' ? -55 : 55, .88 + p['arm' + side].lift);

  // The body and face can be exposed at different frame rates. Sample
  // this score independently at each clock, never from the previous frame.
  // The first beat stresses the main idea. The smaller one adds a thought
  // on the other hand or acknowledges a speaker during a listening pose.
  function phrase(C, action, u, o = {}, times) {
    if (!['explain','sitexplain','shrug','listen','whisper','point'].includes(action)
        || (action === 'point' && o.target)) return null;
    const { prep, peak, settle, release, mood, d } = times || timing(action,o);
    const B = props(C), strength = clamp(o.intensity ?? .75);
    const mass = clamp((B.torso + B.limb - 1.9) * .85);
    const gain = strength * (.4 + .6*mood[2]) * (1 - .23*mass);
    const listening = action === 'listen', question = action === 'shrug';
    const seated = action === 'sitexplain';
    const span = release - peak;
    const answer = peak + span*(listening ? .61 : .49 + .09*mass);
    // On a short line, leave room for one clean gesture and its release.
    const second = smooth(span*d,.32,.92) *
      (action === 'point' ? 0 : question || seated || action === 'whisper' ? .54 : 1);
    const gather = pulse(u,0,prep*.83,peak*.75);
    const load = pulse(u,prep*.45,peak*.62,settle);
    const accent = pulse(u,prep,peak*.83,settle);
    const hand = pulse(u,peak+.14*span,answer,release-.05*span)*second;
    const ribs = pulse(u,peak+.06*span,answer-.09*span,release-.12*span)*second;
    const look = pulse(u,peak+.03*span,answer-.14*span,answer+.13*span)*second;
    const nod = pulse(u,answer-.15*span,answer+.04*span,release-.04*span)*second;
    const easeOut = pulse(u,release-.055,release+.035,.965);
    const bias = listening ? -1 : 1;
    return {
      // Pelvis leads the rib cage, then counters it as support changes.
      hip: gain * (-5*gather + 7*load - 5*ribs),
      lean: gain * ((question ? -1 : 1)*(-6*gather + 12*accent + 7*ribs) - 4*easeOut),
      rise: gain * (-4*gather + (question ? 5 : -2)*accent + 3*nod + 3*easeOut),
      bend: gain * (3*gather - 4*accent + 3*ribs),
      // Relative clavicle height on the trunk, independent of arm length.
      near: gain * (.008*gather + (question ? .037 : seated ? .041 : -.017*bias)*load + .054*ribs),
      far: gain * (.021*gather + (question ? .058 : .049*bias)*load - .022*ribs),
      tilt: gain * (2.8*gather - 3.8*accent + (listening ? 6 : 3.3)*nod - 2*easeOut),
      pitch: gain * (-.18*gather + .13*accent + (listening ? .40 : .21)*nod - .10*easeOut),
      glance: gain*look, syllable: gain*hand,
      attention: gain*(.65*gather + look),
      hand: gain*hand, lead: gain*accent
    };
  }

  function bodyPhrase(p, B, score, locked, action) {
    const seated = action === 'sitexplain';
    const mark = action === 'listen' ? 'earN' : action === 'whisper' ? 'mouth' : null;
    const contact = () => anchor(mark,{ h:p.head, ...headAt(p.neck,p.head,B) },B);
    const before = mark && contact();
    if (!locked('torso')) {
      if (!locked('legs') && !seated) p.hip[0] += B.leg*score.hip;
      p.neck[0] += B.torso*score.lean;
      p.neck[1] += B.torso*score.rise;
      p.bend += B.torso*score.bend;
      if (!locked('near')) p.armN.lift += score.near;
      if (!locked('far') && !seated) p.armF.lift += score.far;
    }
    if (!locked('head')) {
      p.head.tilt += score.tilt;
      p.head.pitch += score.pitch;
    }
    // Follow the moving ear or lips without changing the held hand shape.
    if (mark && !locked(action === 'listen' ? 'near' : 'far')) {
      const arm = action === 'listen' ? p.armN : p.armF;
      const delta = sub(contact(),before);
      arm.w = arm.w.map((v,i) => v + delta[i]*arm.tied);
    }
  }

  // Tween a signed bend, not the IK pole. As an elbow changes sides it
  // straightens, then folds on the other side without a one-frame inversion.
  function sweep(a, b, arm, start, end, pivot, B, u) {
    const arc = (z, s) => {
      const v = sub(z.w, s), l = 106 * z.l1, r = 104 * z.l2;
      const c = ((len(v) / B.arm) ** 2 - l * l - r * r) / (2 * l * r);
      return [Math.atan2(v[1], v[0]), z.dir * Math.acos(clamp(c, -1, 1))];
    };
    const [a0, f0] = arc(a, start), [a1, f1] = arc(b, end);
    const f = lerp(f0, f1, u), l = 106 * arm.l1 * B.arm, r = 104 * arm.l2 * B.arm;
    const max = l + r - 1, minFold = Math.acos((max * max - l * l - r * r) / (2 * l * r));
    const radius = Math.min(max, Math.sqrt(l * l + r * r + 2 * l * r * Math.cos(f)));
    const angle = lerp(a0, near(a1, a0), u);
    arm.dir = clamp(f / minFold, -1, 1);
    arm.w = [pivot[0] + radius * Math.cos(angle), pivot[1] + radius * Math.sin(angle)];
  }

  function configureHand(base, o) {
    const h = o.hand ? lookup(hands, o.hand, 'hand') : base;
    const fan = clamp(h.fan * (o.spread ?? 1), 0, 3.5);
    const curls = o.fingerCurl;
    if (!curls) return { ...h, fan };
    const x = shapeHand(Array.from({ length: 5 }, (_, i) => curls[i] ?? 0), fan);
    return { th: curls[0] == null ? h.th : x.th, fan,
      f: x.f.map((row, i) => curls[i + 1] == null ? h.f[i] : row) };
  }
  function articulate(a, b, weight) {
    const channel = (v, w, i) => v.map((n, j) => lerp(n, w[j], weight(.009 + i * .004 + j * .005)));
    return {
      fan: lerp(a.fan, b.fan, weight(.016)),
      th: a.th.map((row, i) => mixP(row, b.th[i], weight(.012 + i * .006))),
      f: a.f.map((row, i) => channel(row, b.f[i], i))
    };
  }

  // Open silhouettes need daylight between the thumb and index. On a
  // wave each finger also catches up with the palm at a different time.
  function gestureFingers(hand, action, amount, rhythm, force, o) {
    // A hand chosen by the animator retains its own spacing and articulation.
    if (o.hand || o.fingerCurl || o.spread != null) return;
    hand.taper = amount;
    if (action === 'wave' || action === 'surprise') {
      const cycles = action === 'wave' ? 3 : 1;
      hand.fan = clamp(hand.fan + .28*force*rhythm(cycles,.12),0,3.4);
      hand.f.forEach((row,i) => {
        const lag = force * rhythm(cycles,.09 + i*.045);
        row[0] += lag*(2 + i);
        row[1] += lag*(3 + i);
      });
    }
    if (action === 'explain' || action === 'shrug' || action === 'reach') {
      hand.th = mixP(hand.th,H.open.th,(action === 'reach' ? .36 : .86)*amount);
      hand.fan += amount * (action === 'reach' ? .36 : .77);
      hand.f.forEach((row,i) => {
        row[0] += amount*(i-1)*3.1;
        row[1] += amount*i*2;
      });
    }
  }

  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const rotate = ([x, y], r, scale = 1) => [
    scale * (x * Math.cos(r) - y * Math.sin(r)), scale * (x * Math.sin(r) + y * Math.cos(r))
  ];
  // Transform the solid into palm space and seat its lowest support point
  // on the slope of the palm. Pad targets lie on the actual hull. Front
  // fingers project over its surface, while the back two hug the outline.
  function grip(a, amount = 1, itemScale = 1) {
    const profile = GRIP_PROFILE[a.item], open = a.open || 0;
    const flip = a.item !== 'cup' && Math.cos(a.abs * RAD) < 0 ? -1 : 1;
    const theta = flip * ((a.ia - a.abs) * RAD + (flip < 0 ? Math.PI : 0));
    const radius = profile.radius, turn = v => rotate(v, theta);
    const x = 50 + 6 * open;
    const support = radius ? radius * Math.hypot(1,.12)
      : Math.max(...profile.body.map(turn).map(([dx,dy]) => dy - .12 * dx));
    const origin = [x, 5 + .12 * (x - 50) - support];
    const surface = v => add(origin, turn(v));
    const pads = [], chains = [], depths = [], radii = [8.2, 6.4, 6.8, 7, 6.2];
    const bases = [[4,-4,11],[55,2,7],[54,6,7.4],[48,11,8],[42,13,8]];
    const angles = [174 - 14*open, 7 + 14*open, 26 + 13*open, 40 + 14*open, 65 + 10*open];
    const cupSides = [[0,.59],[5,.39],[5,.18],[5,.26],[5,.04]];
    // In a transfer the prop has one world size. Keep the same palm anchor
    // while the lower fingers conform to the effective radius in this hand.
    const drop = radius ? radius * (itemScale - 1) : 0;
    // A waiting palm is still slightly cupped. Group the lower digits,
    // with the longest tips rising just above the line of the knuckles.
    const released = [[43,-16],[91,-5],[96,1],[88,7],[76,13]];
    const rest = [[49,-9],[85,-12],[82,-10],[75,-8],[65,-4]];
    const peel = [.14,.08,.02,0,.06];
    for (let i = 0; i < 5; i++) {
      let point, normal;
      if (radius) {
        normal = rotate([1,0], angles[i] * RAD);
        point = normal.map(v => v * radius * itemScale);
      } else {
        const [k, t] = cupSides[i], v = profile.body[k], w = profile.body[k+1];
        point = mix(v,w,t);
        const [dx,dy] = sub(w,v), length = Math.hypot(dx,dy);
        normal = [-dy/length,dx/length];
      }
      // The thumb and two front pads wrap toward the viewer around the
      // cylinder/sphere. Project their normals into the drawing plane and
      // keep the third component to measure the actual fingertip distance.
      const wrap = [1.05,0,0,.76,.95][i] * (1 - open*.38);
      const depth = Math.sin(wrap), scale = Math.cos(wrap);
      point[0] *= scale;
      normal[0] *= scale;
      if (radius) { point[1] *= scale; normal[1] *= scale; }
      const pad = surface(point), n = turn(normal), r = radii[i];
      const closed = add(pad, n.map(v => v * r));
      const curl = smooth(amount,peel[i],.85 + peel[i]);
      // Let the empty hand curl back in, little finger first, after the
      // object has left the palm. The full grip still uses exact pads.
      const free = a.relax ? mix(released[i],rest[i],smooth(a.relax,(4-i)*.06,1)) : released[i];
      if (i) free[1] += drop;
      const tip = mix(free,closed,curl);
      // Extend outward before curling upward. The index and middle pass
      // behind the fruit, the lower fingers and thumb come toward us.
      const arc = 4 * curl * (1 - curl);
      tip[0] += arc * (i ? 6 : -12);
      tip[1] += arc * (i ? 3 : -5);
      const base = bases[i];
      if (i) base[1] += drop;
      const mid = mix(base,tip,.52);
      mid[0] += i ? 7*curl : -2;
      mid[1] += i ? 7 - 3*curl : -3 - 3*curl;
      pads.push(pad);
      depths.push(r * depth * curl);
      chains.push([base,[...mid,(r + base[2]) / 2],[...tip,r]]);
    }
    return { origin, pads, depths, chains, drop,
      rim: profile.rim ? surface([flip * profile.rim[0],profile.rim[1]]) : surface([0,-radius*itemScale]) };
  }

  function mouth(C, h, B, at, ta) {
    const custom = C.head === 'ganesha';
    const x = custom ? 84*h.yaw - 53 : 93*.92*h.yaw + 9*(h.profile || 0) + (h.mx || 0);
    const y = (custom ? 57 : 30*((C.face?.h || 1) + 1)) + 13.2*h.pitch + .3*h.jaw;
    return headPoint(h, B, at, ta, x*(h.sx || 1), y*(h.sy || 1));
  }

  // Signed horizontal clearance against the chest and upper face. Ignore
  // the intentional contact patch at the mouth. Include the lower forearm
  // so a clear wrist alone cannot pull the elbow through the ribs.
  function clearance(C, p, a, B, at, wrist, center, rim) {
    const s = p.rig?.armF || shoulder(p,'F',B);
    const elbow = a.cupElbow || ik(s,wrist,106*B.arm*a.l1,104*B.arm*a.l2,a.dir);
    const torso = trunk(p.hip,p.neck,p.bend,B.wide);
    const chest = ([x,y], r) => {
      const f = clamp((y - p.hip[1]) / (p.neck[1] - p.hip[1]));
      const neck = smooth(f,.78,1);
      const edge = torso(0,f)[0] + lerp(57*B.wide,18*B.head,neck) + 20*B.belly*(1 - f);
      return x - edge - r + Math.max(0,p.neck[1] - y)*1.4;
    };
    const face = ([x,y],r) => {
      const dy = (y - at[1]) / B.head;
      const edge = at[0] + B.head * (40*p.head.yaw + 69*(C.face?.w || 1) - Math.max(0,dy - 22)*1.65);
      return x - edge - r;
    };
    const mid = mix(elbow,wrist,.56);
    // A cup nearing the lips is intentionally in front of the chin and
    // neckline. Check the part above the rim against the eyes instead.
    const approach = a.sip || 0;
    const vessel = Math.min(chest(center,30*B.hand), face(rim,5*B.hand));
    const eye = rim[1] - at[1] - 31*B.head;
    return Math.min(chest(mid,16*B.limb), chest(wrist,14*B.limb),
      face(wrist,15*B.limb),face(mid,19*B.limb),lerp(vessel,eye,approach));
  }

  // Repeat after the rig/face passes when the head is sampled on a different
  // exposure. Recompute from the uncorrected wrist to avoid accumulating drift.
  function resolveContacts(C, p, o = {}, transfer = false) {
    const a = p.armF;
    if (!a?.carry || !GRIP_PROFILE[a.item]) return p;
    const B = props(C), h = p.head, { at, ta } = headAt(p.neck,h,B);
    const lip = a.item === 'cup' ? mouth(C,h,B,at,ta) : null;
    // A forward mouth needs less wrist flexion than a recessed one.
    // Recompute from the authored angle on every contact solve.
    if (lip && a.sip && p.rig && !o.locks?.includes('far')) {
      const reach = (lip[0]-p.rig.armF[0])/B.arm;
      a.abs = (a.liftAngle ??= a.abs) + 21*a.sip*smooth(reach,-30,40);
    }
    const angle = a.abs * RAD, sign = a.item !== 'cup' && Math.cos(angle) < 0 ? -1 : 1;
    const hand = B.hand * (p.rig ? a.depth ?? 1 : 1);
    const offset = ([x,y]) => rotate([x,sign*y],angle,hand);
    const { hideItem = false, mirrorItem = false, itemScale = 1, amount = 1 } = a.contact || {};
    const geom = grip(a,amount,itemScale), center = offset(geom.origin), rim = offset(geom.rim);
    const raw = transfer ? a.w.slice() : a.contact?.raw || a.w, sip = a.sip || 0;
    const w = lip ? mix(raw, sub(lip,rim),sip) : raw.slice();
    // A folded arm points partly into the scene. When wrist and shoulder
    // coincide in projection, use the grip direction to keep the elbow out.
    if (lip && sip && p.rig && !o.locks?.includes('far')) {
      const s = p.rig.armF;
      const dx = clamp(w[0]-s[0]+34*B.arm,0,87*B.arm);
      const dy = Math.min(90*B.arm,Math.sqrt((106*B.arm)**2-dx*dx));
      const e = [s[0]+dx,s[1]+dy];
      const base = ik(s,w,106*B.arm*a.l1,104*B.arm*a.l2,a.dir);
      a.cupElbow = mix(base,e,smooth(sip,0,.74));
    }
    const measure = () => clearance(C,p,a,B,at,w,add(w,center),add(w,rim));
    const locked = transfer || o.locks?.includes('far');
    const correction = locked ? 0 : Math.max(0, 12*B.hand - measure()) * (1 - sip);
    w[0] += correction;
    if (!transfer) a.w = w;
    const toWorld = v => add(w,offset(v));
    const pads = geom.pads.map(toWorld);
    const errors = geom.chains.map((chain,i) => {
      const tip = chain[chain.length - 1];
      return Math.abs(Math.hypot(...sub(toWorld(tip),pads[i]),geom.depths[i]*hand) - tip[2]*hand);
    });
    a.contact = { item:a.item, raw, origin:geom.origin, chains:geom.chains, center:add(w,center),
      pads, lip, rim:add(w,rim), padDepths:geom.depths.map(z => z*hand),
      hideItem, mirrorItem, itemScale, amount, drop:geom.drop,
      engaged:!!lip && sip === 1, gap:Math.max(...errors),
      clearance:measure(), correction };
    return p;
  }

  // The transfer solves both wrists against one world-space prop. Never
  // reapply reach or collision corrections after those wrists have met.
  function orangeContact(C, p, amount = 1) {
    const a = p.armF;
    a.item = 'orange'; a.grip = 'cradle'; a.carry = 1;
    a.aw = 1; a.ia ??= 0; a.sip = 0;
    a.contact = { ...a.contact, amount:clamp(amount) };
    resolveContacts(C,p,{},true);
    return a.contact;
  }

  function sample(C, action, t, o = {}) {
    const times = timing(action,o);
    const { d, spec, mood, prep, peak, settle, release } = times;
    const [drawing, active, , , shift, accent] = spec;
    const u = clamp(t / d), power = clamp(o.intensity ?? .75);
    const seated = action === 'sitexplain', cup = action === 'drink', give = action === 'give';
    const B = props(C), locked = part => o.locks?.includes(part);
    const start = fit(C, seated ? POSES.sit : cup || give
      ? V(POSES.hold, { armF: { w: cup ? [145, -522] : [156, -504], abs: cup ? -16 : -8,
        item:cup ? 'cup' : 'orange', sip:0, open:0, carry:1 } }) : POSES.stand);
    const rest = mixP(start, start, 0);
    if (!power || u === 0 || u === 1) return resolveContacts(C,rest,o);
    const score = phrase(C,action,u,o,times);

    const ease = o.ease || E.io;
    const ramp = (a, b) => clamp(ease(clamp((u - a) / (b - a))));
    const weight = lag => ramp(prep + lag, peak + lag) * (1 - ramp(release + lag, Math.min(1,.95 + lag)));
    const windup = pulse(u, 0, prep, peak);
    const accentBeat = pulse(u, prep, peak, settle);
    const hold = smooth(u, peak, settle) * (1 - smooth(u, release - .08, release));
    const timeHeld = clamp((u - peak) / (release - peak));
    const rhythm = (n, delay = 0) => hold * Math.sin(2 * Math.PI * (n * timeHeld - delay));
    const force = power * mood[2], body = weight(-prep * .55) * power;
    const lead = weight(-prep * .85) * power;
    const offset = shift * body;
    const target = V(POSES[drawing], {});
    if (cup || give) target.armF = { ...target.armF, grip:'cradle', item:cup ? 'cup' : 'orange',
      abs:cup ? -120 : -3, ia:0, sip:0, open:0, carry:1 };
    if (action === 'reach') target.armF = { ...target.armF, hand: hands.cradle, roll: -53, abs: -7 };
    if (action === 'clap') target.head = V(POSES.stand.head, FACES.happy);
    if (o.emotion && o.emotion !== 'calm' && !cup)
      target.head = V(target.head, V({ eye: EYE }, FACES[mood[0]]));
    const goal = fit(C, target);
    const p = mixP(start, goal, body);
    if (!locked('torso')) {
      p.neck[0] += B.torso * (offset - shift * windup * power * .35 + 2 * rhythm(1) * force);
      p.neck[1] += B.torso * (mood[4] * body + (action === 'cheer' ? 19 : 6) * windup * power - 3 * accentBeat * force);
      p.bend -= offset * B.torso * .31;
    } else { p.neck = rest.neck; p.bend = rest.bend; }
    if (!locked('legs') && !seated && !locked('torso')) {
      p.hip[0] += B.leg * (offset * .49 - shift * windup * power * .3);
      p.hip[1] += B.leg * windup * power * (action === 'cheer' ? 12 : 3);
    } else { p.hip = rest.hip; p.legN = rest.legN; p.legF = rest.legF; }
    if (!locked('head')) {
      p.head = mixP(start.head, goal.head, lead);
      p.head.tilt += mood[3] * body + force * (rhythm(1.2) - 2 * windup);
      p.head.pitch += force * (.11 * windup + .04 * rhythm(1.5));
      p.head.brow.up += force * (.36 * windup + .17 * accentBeat);
      if (o.blink !== false && o.blink !== 0 && action !== 'surprise' &&
          u >= peak + .008 && u < peak + Math.min(.065, .12 / d)) p.head.eye.shut = 1;
    } else p.head = rest.head;

    for (const side of ['N', 'F']) {
      const key = 'arm' + side, nearArm = side === 'N', sign = nearArm ? -1 : 1;
      const a = start[key], b = goal[key];
      if (locked(nearArm ? 'near' : 'far') || !active.includes(side)) {
        p[key] = rest[key];
        // A free resting wrist rides the moving rib cage. A hand resting on a
        // knee or a locked track must instead stay on its original mark.
        if (!locked(nearArm ? 'near' : 'far') && !p[key].tied) {
          const delta = sub(shoulder(p, side, B), shoulder(start, side, B));
          p[key].w = p[key].w.map((v,i) => v + delta[i]);
        }
        continue;
      }
      const prop = !!(b.item || b.grip || b.join || b.gw);
      const paired = ['clap', 'bow', 'namaste'].includes(action);
      const lag = active.indexOf(side) && !paired ? (action === 'explain' ? .027 : .013) : 0;
      const amplitude = prop || b.tied || o.target ? 1 : 1 - (1 - power) ** 2;
      const w = weight(lag), travel = w * amplitude;
      if (action === 'point' && o.target) {
        const s = shoulder(p, side, B), v = sub(o.target, s);
        const angle = Math.atan2(v[1], v[0]);
        const dist = clamp(len(v) - 98 * B.hand, 60 * B.arm, 208 * B.arm);
        b.w = [s[0] + Math.cos(angle) * dist, s[1] + Math.sin(angle) * dist];
        b.aw = 1; b.abs = angle / RAD; b.free = 0;
        if (!locked('head')) {
          p.head.eye.px = Math.cos(angle) * .75 * lead;
          p.head.eye.py = Math.sin(angle) * .75 * lead;
        }
      }
      const z = p[key] = mixP(a, b, travel);
      z.gesture = travel;
      // The spare palm cups upward underneath the offering wrist.
      if (give && nearArm) {
        z.w[1] += 17*B.arm*travel;
        z.w[0] -= 22*B.arm*travel;
        z.free = 1-travel;
      }
      const follow = weight(lag + .012);
      z.roll = lerp(a.roll, near(b.roll * RAD, a.roll * RAD) / RAD, follow);
      if (give && nearArm) z.roll = lerp(a.roll,76,follow);
      z.abs = lerp(a.aw ? a.abs : b.abs, b.abs, follow);
      if (give && nearArm) z.abs += 10*follow;
      z.aw = lerp(a.aw, b.aw, follow);
      z.lift += (windup * .016 + .026 * weight(-prep * .4)) * power;
      if (a.dir !== b.dir) {
        sweep(a, b, z, shoulder(start, side, B), shoulder(goal, side, B), shoulder(p, side, B), B, travel);
      } else {
        z.w[0] += B.arm * (seated ? 24 : sign * 18) * Math.sin(Math.PI * travel);
        z.w[1] += B.arm * (u > release ? 17 : 10) * Math.sin(Math.PI * travel);
      }
      if (prop) {
        // Start tilting just before contact. Keep the rim clear on retreat
        // until the wrist has actually moved away from the mouth.
        z.ia = cup ? -24 * smooth(w,.55,1) : 0;
        if (cup) {
          z.abs = lerp(a.abs,b.abs,smooth(w,0,.96));
          z.l2 *= 1 - .18*smooth(w,.45,1);
        }
        z.sip = cup ? smooth(w, .62, 1) : 0;
        z.open = give ? weight(.032) : 0;
        continue;
      }
      if (seated && nearArm) {
        // In the seated lift the upper arm turns toward the viewer. Shorten
        // its projected length as the forearm passes the chest. The wrist
        // leads horizontally and settles lower after the small upward flick.
        const turn = E.io(clamp(travel));
        z.l1 *= 1 - .27 * turn;
        z.w[0] += B.arm * (17 * Math.sin(Math.PI * travel) - 22 * turn);
        z.w[1] += B.arm * (8 * turn - 12 * force * accentBeat);
      }
      z.hand = articulate(a.hand, configureHand(b.hand, o), delay => weight(lag + delay));
      gestureFingers(z.hand, action, follow, rhythm, force, o);
      z.w[1] -= B.arm * accent * force * accentBeat;
      if (action === 'wave' || (action === 'scold' && !nearArm)) {
        z.w[0] += B.arm * force * 32 * rhythm(3);
        z.abs += force * 42 * rhythm(3, .06);
      } else if (action === 'explain' || seated) {
        // The second palm answers the first. Each wrist follows the earlier
        // shoulder accent and settles before the hands come home.
        const beat = seated ? score.hand*.38
          : nearArm ? score.hand - .44*score.lead : .65*score.lead - .55*score.hand;
        z.w[1] -= B.arm*22*beat;
        z.abs -= 12*beat;
      } else if (action === 'cheer') {
        z.w[1] += B.arm * force * 30 * rhythm(2, nearArm ? .1 : 0);
      } else if (action === 'clap') {
        const gap = hold * (1 - Math.cos(6 * Math.PI * timeHeld)) / 2;
        z.w[0] += sign * (gap * 76 * B.arm - 6 * B.hand * w);
        z.abs += sign * gap * 25;
      }
    }
    if (score) bodyPhrase(p,B,score,locked,action);
    return resolveContacts(C,p,o);
  }
  return { actions: Object.keys(actions), hands: Object.keys(hands), emotions: Object.keys(emotions), sample, keys, duration, resolveContacts, orangeContact, phrase };
})();

// ---- src-cartoon/18-rig.js ----
// Optional pass over fitted cartoon poses. Work entirely in the character's
// local coordinates so the same rig can face either way and scrub in time.
const MotionRig = (() => {
  const shift = (p, dx, dy) => [p[0] + dx, p[1] + dy];
  const contact = a => a.tied || a.gw || a.join || a.item || a.grip;

  // A free hand swings from its shoulder. Sample a signed movement curve
  // at successive delays (seconds) so scrubbing and playback agree. Build
  // the wrist target from two rotating bones for the existing IK pass.
  function followArm(a, socket, hip, B, far, drive, weight = 1) {
    if (weight <= 0 || contact(a)) return a;
    const upper = drive(.045), fore = drive(.115), wrist = drive(.18);
    const tilt = (socket[0] - hip[0]) / B.arm;
    const breadth = clamp((B.wide - B.arm) * 24 + .26 * (tilt + 30), -6, 10);
    const alpha = 124 + breadth + 17 * upper;
    const beta = Math.min(alpha - 14, 104 + breadth + 26 * fore + (far ? 5 : 0));
    const bone = (pt, angle, length) => shift(pt,
      Math.cos(angle * RAD) * length * B.arm, Math.sin(angle * RAD) * length * B.arm);
    const elbow = bone(socket, alpha, 106 * a.l1);
    const w = bone(elbow, beta, 104 * a.l2);
    // Keep the fingertips curving towards the thigh on either side.
    const hand = mixP(H.relax, H.soft, clamp(.32 + .64 * drive(.21)));
    hand.f = H.rest.f.map((row,i) => {
      const ease = clamp(.25 + .72 * drive(.22 + i * .018));
      return mixP(row, H.soft.f[i], ease);
    });
    hand.taper = .85 * weight;
    const pose = { ...a, w, dir:1, hand, aw:1, turn:0, sway:fore*weight,
      abs:98 + 26 * wrist, roll:(far ? -1 : 1) * (112 - 10 * wrist) };
    return weight >= 1 ? pose : mixP(a, pose, weight);
  }

  // Project the two bones separately. Lateral spread disappears in profile,
  // whereas a forward swing is most visible there. Preserve the result as
  // screen coordinates instead of solving full-length IK a second time.
  function project(a, rig, B) {
    if (a.cupElbow && a.item==='cup') a.e = a.cupElbow;
    const q = a.projection;
    if (!q || !rig || a.grip || a.join || a.item || a.gw) return;
    const side = -a.side, yaw = rig.view * Math.PI / 2;
    const lateral = side * Math.cos(yaw), ahead = Math.sin(yaw);
    const limit = (v, length) => {
      const scale = Math.max(1,len(v)/(length*B.arm));
      return [v[0]/scale,v[1]/scale];
    };
    const bone = (length, spread, angle) => {
      const across = Math.sin(spread * RAD);
      const forward = Math.cos(spread * RAD) * Math.sin(angle);
      return [length*B.arm*(across*lateral + forward*ahead),
        length*B.arm*Math.cos(spread*RAD)*Math.cos(angle)];
    };
    const swing = q.sway || 0, lean = .55*rig.lean;
    let upper = bone(106, 19, (-8 - 9*swing)*RAD - lean);
    let fore = bone(104, 9, (12 - 11*swing)*RAD - lean);
    if (a.stride) {
      const {gain,upper:u,fore:v} = a.stride;
      // Let the elbows clear the waist on a head-on stride. A bone
      // aimed straight at the camera would otherwise collapse to a dot.
      const plane = E.io(clamp((rig.view-.28)/.58));
      const pitched = angle => lerp(clamp(angle,-1.03,1.03),angle,plane);
      upper = mix(upper,bone(106,12,pitched(u)),gain);
      fore = mix(fore,bone(104,6,pitched(v)),gain);
    }
    const amount = q.idle + q.open + q.raised + q.paired;
    if (q.open > 0) {
      // Open hands face the listener. At intermediate views the near
      // forearm points towards the camera and the palm turns upwards.
      const up = clamp((a.s[1]-a.w[1])/B.arm + 100,-35,80);
      const elbow = bone(106,15, (side<0 ? 5 : 10)*RAD);
      const x = 104*B.arm*(lateral*.62 + ahead*.77);
      const depth = 1-Math.min(1,Math.abs(x)/(90*B.arm));
      const y = B.arm*(-14 - .43*up - (side<0 ? 11 : 0) - 27*depth);
      // Let the near hand lead as the shoulders overlap. The other
      // hand returns towards the ribs instead of pointing backwards.
      const active = q.open/amount * (side>0 ? 1-.93*ahead**4 : 1);
      upper = mix(upper,elbow,active);
      fore = mix(fore,[x,y],active);
      fore[0] += B.arm*Math.sin(active*Math.PI)*(35*lateral+62*ahead);
      const palm = Math.atan2(y,x)/RAD;
      a.abs = lerp(a.abs, palm, amount);
      a.aw = lerp(a.aw,active,amount);
      if (side>0) a.hand = mixP(a.hand,H.relax,(q.open-active*amount));
      a.pitch = (a.pitch || 0) + active*amount*29*depth;
    }
    if (q.raised > 0) {
      // A two-handed reaction opens across the chest in front view.
      // In profile the elbows come forward and the fists overlap in depth.
      const k = q.raised/amount;
      const high = clamp((a.s[1]-a.w[1])/B.arm/112);
      const across = 75*lateral + 91*ahead;
      // Lower the elbows during a turn so a fist passes under the chin.
      const room = E.io(clamp((Math.abs(across)-42*B.head/B.arm)/49));
      const elbow = [B.arm*across, B.arm*(81 - (32+61*high)*room)];
      upper = mix(upper,elbow,k);
      // Rotate through the lift. A straight interpolation can reverse a
      // bent elbow in one frame when the forearm faces the camera.
      const target = Math.atan2(-69 - 17*high - 6*side*ahead,
        51*lateral + (86+side*6)*ahead);
      const angle = lerp(Math.atan2(fore[1],fore[0]),target+(side<0 ? 2*Math.PI : 0),k);
      const depth = side<0 ? ahead*Math.sin(k*Math.PI) : 0;
      const radius = lerp(len(fore),100*B.arm,k)*(1-.64*depth);
      fore = [radius*Math.cos(angle),radius*Math.sin(angle)];
      a.abs = lerp(a.abs,near(angle,a.abs*RAD)/RAD,k);
    }
    if (q.paired > 0) {
      // The joined palms share a single plane ahead of the sternum.
      // Project the gap between them too, including the opening of a clap.
      const center = rig.palmCenter;
      const wrist = [center + (a.w[0]-center)*Math.cos(yaw) + 103*ahead*B.arm, a.w[1]];
      const elbow = ik(a.s,wrist,106*a.l1*B.arm,104*a.l2*B.arm,1);
      upper = mix(upper,sub(elbow,a.s),q.paired/amount);
      fore = mix(fore,sub(wrist,elbow),q.paired/amount);
    }
    const e = shift(a.s, ...limit(upper,106));
    a.e = mix(a.e,e,amount);
    a.w = mix(a.w,shift(e,...limit(fore,104)),amount);
    if (side>0 && q.behind) a.top=0;
  }

  // A second bend control gives the ribs and pelvis opposing curves. Width
  // is the projected cross section of an ellipse, not the joint separation.
  function trunkAt(p, B) {
    const r = p.rig, Q = trunk(p.hip, p.neck, p.bend, B.wide);
    const span = Math.max(1, len(sub(p.neck, p.hip)));
    const ribs = v => E.io(clamp((v - .06) / .8));
    const project = (u, v) => {
      const t = clamp(v), w = ribs(t);
      const roll = lerp(r.hipRoll, r.ribRoll, w);
      const bend = r.curve * 10 * t * (1 - t) * (2 * t - 1);
      return Q(u * lerp(r.waist, r.chest, w) + bend, v + u * B.wide * roll / span);
    };
    // Outline coordinates stay on the silhouette. Front-facing details
    // travel round the elliptical rib cage and compress on the far side.
    project.surface = (u, v) => {
      const w = ribs(v), angle = Math.PI * .5 * lerp(r.pelvisTurn, r.turn, w);
      const drift = 51 * Math.sin(angle) * lerp(.85, 1, w);
      return project(u + drift * Math.max(0, 1 - Math.abs(u) / 74), v);
    };
    return project;
  }

  // Rotate the foot about its fitted ankle. Signed width is the projected
  // toe direction. The front drawing takes over as the foot faces the lens.
  // Camera yaw, not the oscillating pelvis, sets the resting toe angles.
  function stance(p, o) {
    if (o.view == null || o.locks?.includes('legs') || p.legN.sit || p.legF.sit) return;
    const yaw = clamp(o.view) * Math.PI / 2;
    const turnout = .29 * Math.cos(yaw);
    for (const [key,side] of [['legN',-1],['legF',1]]) {
      const leg = p[key], f = leg.foot;
      if (leg.k || f.hide || f.rot) continue;
      const w = Math.sin(yaw + side * turnout);
      p[key] = { ...leg, foot:{ ...f, dir:1, w } };
    }
  }

  // Keep the planted anchors immobile and move the load between them.
  // The pelvis leads the reach, with a smaller counter-move at the start.
  function balance(p, B, o, t, side) {
    const ease = (a,b,u) => E.io(clamp((u-a)/(b-a)));
    const u = clamp(o.progress ?? t / o.duration);
    const power = clamp(o.intensity ?? .75);
    const r = p.rig;
    let amount = 0, bend = 0;
    if (o.locomotion) {
      amount = p.support ?? 0;
    } else {
      stance(p, o);
      const cue = MotionAct.actions.includes(o.action) && MotionAct.keys(o.action, o);
      const arrive = cue ? cue[2].t / o.duration : .28;
      const release = cue ? cue[5].t / o.duration : .72;
      const prep = arrive * .32;
      const load = ease(prep,arrive,u) * (1 - ease(release,.97,u));
      const wind = ease(0,prep,u) * (1 - ease(prep,arrive,u));
      const drive = ({ give:.72, reach:.92, point:.82, scold:.64, explain:.46,
        wave:-.48, think:-.58, listen:.53, surprise:-.86, whisper:.48,
        bless:-.32, heart:-.26, drink:.2 })[o.action] ?? 0;
      amount = drive * (load - .37 * wind);
      bend = 4 * wind + (o.action === 'bow' || o.action === 'shrug' ? 6 : 2) * load;
    }
    if (o.locks?.includes('torso')) return;
    const load = amount * power;
    const span = Math.abs(p.legF.a[0] - p.legN.a[0]);
    const distance = o.locomotion ? 16 * B.wide * (1 - .86 * side) : Math.min(span * .22, 23 * B.wide);
    const dx = distance * load;
    r.support = load;
    r.hipRoll += .066 * load * (1 - .55 * side);
    p.hip = shift(p.hip, dx, (bend * power + 3 * Math.abs(load)) * B.leg);
  }

  function apply(C, source, t = 0, o = {}) {
    const B = props(C), p = { ...source }, locks = o.locks || [];
    const traveling = o.locomotion, seated = p.legN.sit || p.legF.sit;
    const body = !locks.includes('torso'), lower = !seated && !locks.includes('legs');
    const touch = p.fl?.lip || p.armF.sip || /^(drink|playflute|sitflute)$/.test(o.action || p.name);
    const head = !locks.includes('head') && !touch;
    const v = clamp(o.view ?? .5), yaw = Math.PI * .5 * v;
    const side = Math.sin(yaw);
    const power = clamp(o.intensity ?? 1), moving = traveling ? 0 : power;
    const rig = p.rig = {
      view:v, curve: 0, correctives: o.correctives !== false, secondary: o.secondary !== false
    };
    const Q0 = trunk(p.hip, p.neck, p.bend || 0, B.wide);
    const arms = ['armN', 'armF'].map((key, i) => {
      const a = p[key], sign = i ? 1 : -1, y = .88 + (a.lift || 0);
      const old = Q0(sign * (55 - (p.tw || 0)), y);
      const locked = locks.includes(i ? 'far' : 'near');
      const up = E.io(clamp(.78 - (a.w[1] - old[1]) / (205 * B.arm)));
      const reach = clamp((a.w[0] - old[0]) / (180 * B.arm), -1, 1);
      const lift = E.io(clamp((189 - (a.w[1] - old[1]) / B.arm) / 139));
      const effort = locked ? 0 : lift * (.35 + .65 * Math.abs(reach));
      return { key, sign, locked, old, y, up, reach, effort };
    });
    const [n, f] = arms;
    const drive = moving * (n.up * n.reach + f.up * f.reach);
    const tilt = moving * (f.up - n.up);
    // Yaw uses quarter turns (0 front, .5 three-quarter, 1 profile). The
    // stride's signed shoulder travel already contains its attack and brake.
    // Convert that travel to a turn once, instead of adding it a second time.
    const stride = clamp((p.tw || 0) / 13, -1, 1);
    const lead = n.effort * (1 + .52 * n.reach) - f.effort * (1 - .52 * f.reach);
    // With the hips planted, leave room for the near elbow to tuck below
    // the ribs. The hand can still cross the chest without moving the seat.
    const intent = traveling ? .155 * stride : (seated ? .068 : .19) * lead;
    const swing = body ? clamp(power * intent + (o.turn ?? 0), -.35, .35) : 0;
    rig.turn = body ? v + swing : 0;
    rig.pelvisTurn = !body || !lower ? 0 : v - swing * (traveling ? .6 : .34);
    rig.twist = rig.turn - rig.pelvisTurn;
    const chestAngle = Math.PI * .5 * rig.turn, hipAngle = Math.PI * .5 * rig.pelvisTurn;
    const chestSide = Math.sin(chestAngle), hipSide = Math.sin(hipAngle);
    const shoulderSpan = Math.cos(chestAngle), hipSpan = Math.cos(hipAngle);
    rig.waist = Math.hypot(hipSpan, .86 * hipSide);
    rig.chest = Math.hypot(shoulderSpan, .73 * chestSide);
    rig.ribRoll = body ? .23 * swing + .046 * tilt : 0;
    rig.hipRoll = lower && body ? -.15 * swing + .035 * tilt : 0;
    rig.shoulderDepth = 55 * chestSide * B.wide;
    rig.hipDepth = 34 * hipSide * B.wide;
    // Breathing and follow through are functions of time, never frame deltas.
    // For a cyclic stride the caller can supply a normalized phase.
    const wave = traveling ? (o.phase ?? 0) * 4 * Math.PI : t * 2.18;
    const follow = o.secondary === false || (traveling && o.phase == null) ? 0 : power;
    const inhale = traveling ? 0 : follow * Math.sin(wave);
    if (body && !touch) {
      if (lower && !traveling) p.hip = shift(p.hip, (-6 * drive + 3 * tilt) * B.wide, 0);
      if (head) p.neck = shift(p.neck, (9 * drive + 3 * tilt) * B.torso, -2.6 * inhale * B.torso);
      p.bend = (p.bend || 0) + (4 * drive - 3 * tilt) * B.torso;
      rig.curve = -4 * drive + 4 * tilt + .8 * inhale + 23 * swing;
    }
    if (head) {
      const h = p.head = { ...p.head };
      h.yaw = clamp(v + .48 * ((h.yaw ?? .6) - (traveling ? .74 : .6)) * 4*v*(1-v), -1, 1);
      h.profile = E.io(clamp((Math.abs(h.yaw) - .68) / .29));
      h.tilt = (h.tilt || 0) - 1.8 * tilt - .55 * inhale;
      h.ring = (h.ring || 0) + 3.5 * follow * Math.sin(wave - .86) - 2 * tilt;
    }
    if (o.secondary !== false) {
      p.wind = (p.wind || 0) + 4 * follow * Math.sin(wave - .62) - 5 * drive;
      p.sash = (p.sash || 0) + 7 * follow * Math.sin(wave - 1.25) - 9 * drive;
    }
    if (lower && o.action && o.duration) balance(p, B, o, t, side);
    rig.lean = Math.atan2(p.neck[0]-p.hip[0], p.hip[1]-p.neck[1]);
    rig.palmCenter = (p.armN.w[0]+p.armF.w[0])/2;
    const Q = trunkAt(p, B);
    for (const { key, sign, locked, old, y, up, reach } of arms) {
      const leg = sign < 0 ? 'legN' : 'legF';
      rig[leg] = lower && body ? Q(sign * 34 * lerp(.25, 1, hipSpan) / rig.waist, -.06 + sign * .009 * tilt)
        : Q0(sign * 34, -.06);
      if (locked) { rig[key] = old; continue; }
      const a = p[key] = { ...p[key] };
      if (head && a.tied) {
        const mark = sign < 0 ? (o.action==='listen' && 'earN')
          : ({think:'chin',whisper:'mouth'})[o.action];
        if (mark) {
          const point = pose => anchor(mark,{h:pose.head,...headAt(pose.neck,pose.head,B)},B);
          const delta = sub(point(p),point(source));
          a.w = shift(a.w,delta[0]*a.tied,delta[1]*a.tied);
        }
      }
      const rise = body ? moving * .042 * up : 0;
      const u = sign * 55 * lerp(.12, 1, shoulderSpan) / rig.chest;
      const S = rig[key] = body ? Q(u + 9 * moving * reach * up, y + rise) : old;
      // On an outward offer the far upper arm passes behind the ribs. Keep
      // that layer through the windup and return, including the relaxed pose.
      // Cross-body reaches and face contacts need their authored layer.
      if (sign > 0 && rig.correctives && !o.target &&
          ['give', 'reach', 'explain', 'point', 'shrug'].includes(o.action)) {
        a.top = 0;
        a.elbowEdge = Q(65 + 12 * B.belly, .5)[0] + 15 * B.limb;
      }
      // Solve once to find the upper arm elevation. A high wrist with the
      // elbow tucked in moves the clavicle much less than an overhead reach.
      // The final IK solve uses this socket and the original contact target.
      if (body && rig.correctives && !a.gw && !a.join && !a.grip && !a.item) {
        const hand = traveling ? shift(a.w, S[0] - old[0], S[1] - old[1]) : a.w;
        const e = ik(S, hand, 106 * a.l1 * B.arm, 104 * a.l2 * B.arm, a.dir ?? -sign);
        const bone = sub(e, S), d = len(bone) || 1;
        const axis = sub(p.neck, p.hip), D = len(axis) || 1;
        const lift = E.io(clamp(.58 + .62 * (bone[0] * axis[0] + bone[1] * axis[1]) / (d * D)));
        const slide = power * (bone[0] / d) * (2 + 6 * lift) * B.wide;
        S[0] += slide + 9 * power * lift * axis[0] / D * B.torso;
        S[1] += 9 * power * lift * axis[1] / D * B.torso;
      }
      if (!a.grip && !a.join && !a.item && !a.gw && !(o.target && sign > 0)) {
        // Carry a relaxed arm with its socket. Keep the reach of a high
        // gesture in screen space. A runner's swing is entirely shoulder local.
        const free = 1 - clamp(a.tied || 0);
        const k = free * (traveling ? 1 : 1 - .74 * up);
        a.w = shift(a.w, k * (S[0] - old[0]), k * (S[1] - old[1]));
        // The thumb needs space beside the nose in a profile wave. Move
        // the clavicle forward as well, keeping the hand on its authored arc.
        if (sign > 0 && body && (o.action || p.name) === 'wave') {
          const clear = 29 * B.head * up * side * side * free;
          S[0] += .45 * clear;
          a.w[0] += clear;
        }
        a.depth = 1 - sign * chestSide * .045 * free;
        if (!traveling && rig.correctives) {
          // A raised arm carries the clavicle with it as it nears full
          // extension. Leave targets, planted wrists and locks untouched.
          const delta = sub(a.w,S), distance = len(delta);
          const extra = clamp(distance-209*B.arm,0,25*B.arm)*free;
          if (body && extra>0) {
            S[0] += extra*delta[0]/distance;
            S[1] += extra*delta[1]/distance;
          }
          const shorten = .09 * up * side * (1 - Math.abs(reach)) * power * free;
          a.l1 *= 1 - shorten * .55;
          a.l2 *= 1 - shorten;
        }
      }
    }
    if (rig.secondary && !traveling && !seated && !locks.includes('near') &&
        ['reach','wave','point'].includes(o.action) && o.duration && power) {
      const u = t / o.duration;
      const [,prep,peak,settle,,release] = MotionAct.keys(o.action,o).map(k=>k.t/o.duration);
      const ease = (x,a,b) => E.io(clamp((x-a)/(b-a)));
      const drive = lag => {
        const x = u - Math.min(lag/o.duration, .08);
        return power * (ease(x,prep,peak) * (1 - .4*ease(x,peak,settle)) *
          (1-ease(x,release,.93)) - .14*ease(x,0,prep)*(1-ease(x,prep,peak)));
      };
      p.armN = followArm(p.armN,rig.armN,p.hip,B,false,drive,
        ease(u,0,peak)*(1-ease(u,release,1))*power);
    }
    if (body && !seated && o.action) for (const {key,locked} of arms) {
      const a = p[key];
      if (locked || a.grip || a.item || a.join || a.gw || (o.target && key==='armF')) continue;
      const open = ['explain','shrug'].includes(o.action);
      const active = clamp(a.gesture ?? a.tied ?? 0);
      const raised = ['surprise','cheer'].includes(o.action);
      const paired = ['namaste','clap','bow'].includes(o.action) && !n.locked && !f.locked;
      const profile = E.io(clamp((v-.56)/.44));
      const wave = o.action==='wave' ? profile : 1;
      a.projection = { idle:(1-active)*wave, open:open ? active : 0,
        raised:raised ? active : 0, paired:paired ? active*profile : 0, sway:a.sway || 0,
        behind:!['whisper','think','namaste','clap','bow'].includes(o.action) };
    }
    return p;
  }

  // Resolve projected lengths after flute and two-hand targets have been
  // evaluated. Recover the unprojected length before moving a free wrist.
  function reach(a, l1, l2) {
    const d = len(sub(a.w, a.s)), reach = l1 * a.l1 + l2 * a.l2;
    const target = contact(a) ? d + 1 : Math.min(d + 1, l1 + l2);
    if (reach > 0 && reach < target) {
      a.l1 *= target / reach;
      a.l2 *= target / reach;
    }
    if (a.elbowEdge != null && a.dir > 0 && !a.tied && !a.join && !a.gw) {
      // A bent forearm can also point towards the camera. Project its
      // length instead of forcing the elbow back through the chest. Slide
      // on the upper-arm arc, keeping the wrist and the shoulder fixed.
      const upper = l1 * a.l1, fore = l2 * a.l2;
      const e = ik(a.s, a.w, upper, fore, 1);
      const x = Math.min(a.elbowEdge, a.w[0] - .62 * fore, a.s[0] + .65 * upper);
      if (e[0] < x && e[1] > a.s[1]) {
        const y = a.s[1] + Math.sqrt(upper ** 2 - (x - a.s[0]) ** 2);
        const projected = Math.hypot(a.w[0] - x, a.w[1] - y);
        const limit = Math.max(.64 * fore, d + 1 - upper);
        a.l2 = lerp(fore, Math.min(fore, Math.max(projected, limit)), E.io(a.dir)) / l2;
      }
    }
  }

  // Local drawing coordinates. Along the bone use fractions of its projected
  // length, across it use actual thickness. Even a short, foreshortened bone
  // keeps its full silhouette. Positive offsets lie on the clockwise side.
  function frame(start, end, m) {
    const d = sub(end, start), D = len(d) || 1;
    return (x, y, advance = 0) => shift(start,
      x * d[0] + m * (advance * d[0] + y * d[1]) / D,
      x * d[1] + m * (advance * d[1] - y * d[0]) / D);
  }

  // Two cubic strokes per side. Each side has its own six control values,
  // allowing an S-shaped outer edge and a compressed inner muscle. Round
  // caps overlap with matching winding so fill() erases the internal seam.
  function contour(start, end, m, root, tip, edge, cuff = false) {
    const p = frame(start, end, m), T = new Path2D();
    const path = sign => {
      const [x, a, b, c, d, e] = edge(sign);
      return [p(0, sign * root), p(x * .36, sign * a), p(x * .68, sign * b), p(x, sign * c),
        p(x + (1 - x) * .32, sign * d), p(.83 + .17 * x, sign * e), p(1, sign * tip)];
    };
    const A = path(1), B = path(-1).reverse();
    const stroke = z => {
      T.bezierCurveTo(...z[1], ...z[2], ...z[3]);
      T.bezierCurveTo(...z[4], ...z[5], ...z[6]);
    };
    T.moveTo(...A[0]); stroke(A);
    if (cuff) T.lineTo(...B[0]);
    else T.bezierCurveTo(...p(1, tip, 1.26 * tip), ...p(1, -tip, 1.26 * tip), ...B[0]);
    stroke(B);
    T.bezierCurveTo(...p(0, -root, -1.32 * root), ...p(0, root, -1.32 * root), ...A[0]);
    T.closePath();
    T.hem = [A[6], B[0]];
    T.dir = Math.atan2(end[1] - start[1], end[0] - start[0]);
    return T;
  }

  // Blend continuously through straight rather than switching an elbow or
  // knee drawing when a gesture reverses its bend.
  function flexion(a, b, c) {
    const u = sub(a, b), v = sub(c, b);
    return clamp(.5 + .5 * (u[0] * v[0] + u[1] * v[1]) / (len(u) * len(v) || 1));
  }
  function bendSide(a, b, c) {
    const u = sub(b, a), v = sub(c, b);
    return clamp(3 * (u[1] * v[0] - u[0] * v[1]) / (len(u) * len(v) || 1), -1, 1);
  }
  // Round the inside corner between two bones. Intersect their offset edges,
  // then draw a quadratic tangent to each. Fade the patch away before a
  // tight fold can carry it past the wrist, cuff, or heel.
  function fold(T, a, b, c, r) {
    const u = sub(a, b), v = sub(c, b), U = len(u), V = len(v);
    const k = flexion(a, b, c);
    if (k < .035 || k > .97) return;
    const d = r * Math.sqrt(k / (1 - k));
    const span = Math.min(r * 1.08 * E.io(clamp((k - .035) / .33)), U * .89 - d, V * .89 - d);
    if (span <= 0) return;
    const t = r / (2 * Math.sqrt(k * (1 - k)));
    const corner = shift(b, t * (u[0] / U + v[0] / V), t * (u[1] / U + v[1] / V));
    const p = shift(corner, span * u[0] / U, span * u[1] / U);
    const q = shift(corner, span * v[0] / V, span * v[1] / V);
    const clockwise = u[0] * v[1] > u[1] * v[0];
    T.moveTo(...b);
    T.lineTo(...(clockwise ? p : q));
    T.quadraticCurveTo(...corner, ...(clockwise ? q : p));
    T.closePath();
  }
  function armPath(a, m, cloth) {
    const { s, e, w } = a, k = flexion(s, e, w), side = bendSide(s, e, w);
    const f = cloth?.sleeve, puff = cloth?.puff || 0, cuff = cloth?.cuff || 0;
    if (f && f <= 1) return contour(s, mix(s, e, f), m, 32, 30 + cuff,
      () => [.42, 34 + puff, 34 + puff, 33 + puff, 32, 30 + cuff], true);
    const root = f ? 32 : 29, elbow = f ? 29 : 22;
    const T = contour(s, e, m, root, elbow, sign => {
      const biceps = k * (.5 + .5 * side * sign);
      const bulge = 6 * biceps + puff;
      return [.46, root + 3, root - 4 + bulge, root - 3 + bulge,
        root - 2 + bulge, elbow - 3 - 3 * biceps];
    });
    const fore = contour(e, f ? mix(e, w, f - 1) : w, m, elbow, f ? 26 + cuff : 13.8 * a.hs / m, sign => {
      const swell = (.5 - .5 * side * sign) * 3;
      return f ? [.45, 29, 29 + puff, 28 + puff, 27, 26 + cuff]
        : [.33, 21, 24 + swell, 23 + swell, 21 + swell, 14];
    }, !!f);
    T.addPath(fore);
    fold(T, s, e, f ? mix(e, w, f - 1) : w, (f ? 27 : 21.5) * m);
    return Object.assign(T, { hem: fore.hem, dir: fore.dir });
  }

  function crease(a, m, cloth) {
    const { s, e, w } = a, side = bendSide(s, e, w);
    const k = E.io(clamp((flexion(s, e, w) - .055) / .56));
    const cap = frame(s, e, m), fore = frame(e, w, m);
    const c = cloth?.fold || SKD, r = cloth ? 32 : 28, inner = a.side * -1;
    // Deltoid seam tapers back into the chest at the arm socket.
    inside(cloth ? a.sl : a.T, null, () => {
      if (a.side === 1 && a.grip === 'cradle') {
        // Show where the near arm turns over the chest on a bent offer.
        ink([cap(-.22, 9), cap(-.13, r - 7), cap(.08, r - 2), cap(.32, r - 2)],
          3.6 * m, INK, .1, .25);
      }
      ink([cap(.01, inner * (r - 7)), cap(.20, inner * (r - 6)), cap(.34, inner * r)],
        3.1 * m, c);
      if (!k || (cloth && cloth.sleeve <= 1)) return;
      const z = side * (cloth ? 28 : 22);
      ink([fore(.25 + .26 * k, z * 1.14), fore(.21, z * .64), fore(.12, z * .12)], 4.5 * k * m, c);
      if (k > .45) ink([fore(.33, .81 * z), fore(.31, .49 * z), fore(.28, .32 * z)], 5 * (k - .45) * m, c);
    });
  }
  function trousers(q, e, m) {
    const { h, k, a } = q, bend = flexion(h, k, a), side = bendSide(h, k, a);
    const T = contour(h, k, m, 46, 36, sign => {
      const pull = bend * side * sign;
      return [.5, 47, 46, 43 - 2 * pull, 40 - 4 * pull, 35 - 4 * pull];
    });
    const calf = contour(k, e, m, 36, 32, sign => {
      const bulge = sign * side * 3;
      return [.36, 33, 36 + bulge, 36 + bulge, 36 + bulge, 31];
    }, true);
    T.addPath(calf);
    fold(T, h, k, e, 34 * m);
    return Object.assign(T, { hem: calf.hem, dir: calf.dir });
  }
  function kneeFold(R, q, T) {
    if (q.sit || !R.p.rig?.correctives) return;
    const { h, k, a } = q, bend = E.io(clamp((flexion(h, k, a) - .025) / .5));
    if (!bend) return;
    const p = frame(k, a, R.m), z = bendSide(h, k, a);
    inside(T, null, () => {
      ink([p(.36, 36 * z), p(.18, 19 * z), p(.13, -4 * z)], 5.2 * bend * R.m, R.C.lower.fold);
      ink([p(.27, 29 * z), p(.31, 17 * z), p(.30, 5 * z)], 3.5 * bend * R.m, R.C.lower.fold);
    });
  }
  // At the instant the toes cross the camera the drawing must be symmetric.
  // Interpolate only the compressed part of the turn, keeping the sole down.
  function turnFoot(S, t) {
    if (!S.points) return S;
    const left = [[-35, -24], [-37, 4], [-46, 26], [-55, 46], [-47, 62], [-19, 65]];
    const front = left.concat(left.slice().reverse().map(([x,y]) => [-x,y]));
    const path = blob(S.points.map((point, i) => mix(front[i], point, E.io(t))));
    return { path, c: S.c, over(C) {
      inside(path, null, () => {
        if (S.c) {
          fill(poly([[-70, 52], [140, 52], [140, 80], [-70, 80]]), C.shoe.sole || C.shoe.c);
          line(curve([[-70, 52], [110, 52]]), 3.6);
        } else {
          // Continue the toe creases through the front drawing. Symmetric
          // spacing at zero keeps the mirrored halves of the turn aligned.
          for (const [i,x] of [-30,-10,10,30].entries()) {
            const u = E.io(t), base = lerp(x, 48 + 13 * i, u);
            const y = lerp(51, 47 + i * 1.3, u);
            ink([[base,y],[base+3*u,y+6],[base+2*u,y+13]], 4, INK, .45, .2);
          }
        }
      });
    } };
  }
  return { apply, stance, trunkAt, reach, followArm, project, armPath, crease, trousers, kneeFold, turnFoot };
})();

// ---- src-cartoon/19-stride.js ----
// Cartoon motion uses a step clock. Each integer marks a footfall. The body
// travels in character space, while the sole pivots stay fixed in world space.
const MotionStride = (() => {
  const actions = ['walk', 'run', 'jump'];
  const smooth = x => E.io(clamp(x));
  const key = (t, label) => ({ t, label });
  function plan(C, action, o) {
    if (!actions.includes(action)) throw Error('No stride called ' + action);
    const B = props(C), st = fit(C, POSES.stand), run = action === 'run', jump = action === 'jump';
    MotionRig.stance(st, o);
    const D = Math.max(0, o.distance ?? (jump ? 360 : 1300)) / B.scale;
    const strength = clamp(o.intensity ?? .75), mood = o.emotion || 'calm';
    const walk = gaitOf(C, ({ nervous: 'hurry', confident: 'proud', surprised: 'happy' })[mood] || (GAIT[mood] ? mood : 'calm'));
    const faceName = ({ nervous: 'worried', confident: 'happy' })[mood] || (FACES[mood] ? mood : 'calm');
    const L = 290 * B.leg, energy = .63 + .5 * strength;
    const step = L * (run ? (1.03 + .12 * strength) * clamp(walk.step / .6, .85, 1.07) : clamp(walk.step, .28, .72));
    const n = Math.max(run ? 4 : 2, 2 * Math.ceil((D / step + .5) / 2));
    const tau = (run ? .33 * Math.sqrt(B.leg) * clamp(walk.tau / .6, .88, 1.2) : walk.tau) / Math.sqrt(energy);
    const pre = .2, end = n + 1, natural = jump ? 1.42 * Math.sqrt(B.leg) : pre + end * tau + .26;
    const T = o.duration > 0 ? o.duration : natural;
    // Integrate a trapezoidal speed profile. Both ends have zero velocity.
    function root(q) {
      const u = clamp(q, 0, end), z = Math.min(u, end - u);
      const x = D * (z < 1.5 ? z * z / 3 : z - .75) / (end - 1.5);
      return u > end / 2 ? D - x : x;
    }
    const stance = run ? .64 : 1.18;
    // The feet travel on separate tracks head-on and overlap in profile.
    // Keep a minimum projected sole length for the heel-to-toe roll.
    const front = Math.cos((o.view ?? 1) * Math.PI / 2);
    const lane = (18 + 22 * front * front) * B.wide;
    const width = 1 - .38 * front * front;
    return { B, st, run, jump, D, strength, mood, walk, faceName, L, energy, n, tau, pre, end, natural, T, root, stance, lane, width };
  }
  const jumpKeys = [[0, 'Prepare'], [.19, 'Load'], [.31, 'Take-off'], [.51, 'Apex'], [.71, 'Land'], [.79, 'Absorb'], [.91, 'Recover'], [1, 'Settle']];
  const phases = run => run
    ? [[0, 'Contact'], [.22, 'Compression'], [.49, 'Push-off'], [.64, 'Flight']]
    : [[0, 'Contact'], [.18, 'Down'], [.5, 'Passing'], [.8, 'Rise']];
  function keys(C, action, o = {}) {
    const P = plan(C, action, o);
    if (P.jump) return jumpKeys.map(([f, name]) => key(f * P.T, name));
    const time = q => (P.pre + P.tau * q) / P.natural * P.T;
    const out = [key(0, 'Prepare'), key(time(0), 'Launch')];
    for (let k = 1; k <= P.n; k++) {
      for (const [q, name] of phases(P.run)) {
        if (k === P.n && q > .22) break;
        out.push(key(time(k + q), name + (k % 2 ? ' near' : ' far')));
      }
    }
    return [...out, key(time(P.end), 'Close'), key(P.T, 'Settle')];
  }

  // The toe pivot is near the end of the drawing. BALL is farther back
  // than the tip, so hinging there would push the toes through the floor.
  function planted(P, f, base, angle, width) {
    const scale = P.B.foot, up = f ? -4 * P.B.leg : 0;
    const r = RAD * angle, pivot = angle > 0 ? 94 : HEEL;
    const dx = pivot * width * scale, dy = GROUND * scale;
    return { x: base + dx * (1 - Math.cos(r)) + dy * Math.sin(r),
      y: up - dx * Math.sin(r) - dy * Math.cos(r), r: angle, w: width,
      contact: angle > 0 ? 'toe' : angle < 0 ? 'heel' : 'flat',
      anchor: [base + (angle ? dx : 0), up] };
  }
  function foot(P, f, u) {
    const { B, st, n, end, stance, root, run, energy, walk, L, D } = P;
    const leg = f ? st.legF : st.legN;
    const restWidth = leg.foot.w * leg.foot.dir;
    const first = 1 + f;
    // Previous and next contacts of this foot, with the last one held.
    const k = first + 2 * Math.floor((u - first) / 2);
    const off = k < 1 ? (f ? (run ? 1.02 : stance) : 0) : k >= n ? Infinity : k + stance;
    function support(at, q) {
      if (at < 1 || at >= n) return planted(P, f, leg.a[0] + (at < 1 ? 0 : D), 0, restWidth);
      const base = root(at + stance * (run ? .35 : .47)) + (f ? 1 : -1) * P.lane;
      const phase = (q - at) / stance;
      const roll = run ? 32 : clamp(walk.roll, 17, 42);
      const strike = run ? 10 : walk.strike;
      return planted(P, f, base, roll * smooth((phase - .62) / .38) - strike * smooth(1 - phase / .28), P.width);
    }
    if (u < off) return support(k, u);
    const a = support(k, off), b = support(k + 2, k + 2);
    const z = clamp((u - off) / (k + 2 - off));
    const main = k > 0 && k + 2 < n;
    const h = smooth(z), lift = Math.sin(Math.PI * z);
    let x = lerp(a.x, b.x, h), y = lerp(a.y, b.y, h);
    let r = lerp(a.r, b.r, smooth((z - .08) / .84));
    if (run && main) {
      // The heel folds up behind the thigh. Only then does the knee lead
      // the ankle forward. A small late reach lets the foot brake for impact.
      const reach = clamp(D / ((end - 1.5) * L), .28, 1.15);
      x += L * reach * lift * (-.33 * Math.sin(z * 2 * Math.PI) - .12);
      y -= L * energy * lift * (.39 + .12 * Math.cos(z * Math.PI));
      r += 39 * Math.sin(2 * Math.PI * z) * lift;
    } else {
      y -= B.leg * lift * (run ? 52 : clamp(walk.lift, 18, 60)) * energy;
      r += (run ? 12 : 5) * Math.sin(2 * Math.PI * z);
    }
    return { x, y, r, w: lerp(a.w, b.w, h), contact: 'air', anchor: null };
  }
  function finish(P, x, p, feet, phase, cycle) {
    const { B } = P, contacts = {}, anchors = {};
    for (const [f, name, side] of [[0, 'legN', 'near'], [1, 'legF', 'far']]) {
      const q = feet[f];
      p[name] = { ...p[name], a: [q.x - x, q.y], foot: { dir: 1, w: q.w, rot: q.r } };
      contacts[side] = q.contact;
      anchors[side] = q.anchor ? [q.anchor[0] - x, q.anchor[1]] : null;
    }
    return { p, x: x * B.scale, phase, contacts, anchors, cycle };
  }
  function torso(P, feet, x, gain, drop, lean, bend, twist, tilt) {
    const { B, st, faceName, strength } = P;
    const p = { ...st, hip: [0, st.hip[1] + drop * B.leg], bend: bend * B.torso, tw: twist,
      pleat: 1 - gain, neck: [0, 0] };
    const dx = lerp(st.neck[0], lean * B.torso, gain);
    const dy = -Math.sqrt(Math.max(0, (st.neck[1] - st.hip[1]) ** 2 + st.neck[0] ** 2 - dx ** 2));
    // Lower the pelvis if either target needs more reach. Keep the planted
    // sole fixed in world space, including at the end of a long step.
    const Q = trunk(p.hip, [dx, p.hip[1] + dy], p.bend, B.wide);
    let delta = 0;
    for (const [f, q] of feet.entries()) {
      const h = Q(f ? 34 : -34, -.06);
      const span = Math.sqrt(Math.max(0, (287 * B.leg) ** 2 - (q.x - x - h[0]) ** 2));
      delta = Math.max(delta, q.y - h[1] - span);
    }
    p.hip[1] += delta * gain;
    p.neck = [dx, p.hip[1] + dy];
    const target = V(st.head, face(faceName).head);
    p.head = mixP(st.head, target, gain * (.45 + .55 * strength));
    p.head.yaw += gain * .18;
    p.head.tilt += tilt;
    return p;
  }
  function arm(P, p, f, gain, upper, flex, turn, shape, lift) {
    const { B, st } = P, n = f ? 'armF' : 'armN', side = f ? 1 : -1;
    const a = st[n], rest = trunk(st.hip, st.neck, 0, B.wide)(side * 55, .88);
    const S = trunk(p.hip, p.neck, p.bend, B.wide)(side * (55 - p.tw), .88 + lift);
    const u = RAD * upper, v = RAD * (upper + flex);
    const offset = mix(sub(a.w, rest), [
      B.arm * (106 * Math.sin(u) + 104 * Math.sin(v)),
      B.arm * (106 * Math.cos(u) + 104 * Math.cos(v))
    ], gain);
    p[n] = { ...a, lift, stride:{gain,upper:u,fore:v}, w: [S[0] + offset[0], S[1] + offset[1]],
      dir: lerp(a.dir, 1, gain), turn: lerp(a.turn, turn, gain),
      roll: lerp(a.roll, f ? 48 : 154, gain), hand: mixP(a.hand, H[shape], gain) };
  }
  function stride(P, t) {
    const { run, pre, end, natural, tau, root, n, walk, energy, mood } = P;
    const u = (t - pre) / tau + 1e-10, x = root(u);
    const feet = [foot(P, 0, u), foot(P, 1, u)];
    const gain = smooth(t / (pre + .5 * tau)) * smooth((natural - t) / (.26 + .7 * tau));
    const pace = smooth(u / 1.25) * smooth((end - u) / 1.25);
    const cycle = ((u + 1) % 2 + 2) % 2 / 2;
    const armTime = clamp(u, 0, end) - 1;
    const swing = -Math.cos((armTime - .04) * Math.PI);
    const compression = .5 + .5 * Math.cos((u - .23) * 2 * Math.PI);
    const brake = Math.sin(Math.PI * clamp((u - n + .55) / 1.55));
    const prep = Math.sin(Math.PI * clamp(t / (pre + .5 * tau))) ** 2;
    const drop = run ? (3 + 49 * compression) * pace + 24 * prep + 27 * brake
      : (8 + (10 + walk.dip) * compression) * pace + 9 * prep + 7 * brake;
    const lean = run ? 43 * energy + walk.lean * .4 - 47 * brake : walk.lean + 5 - 10 * brake;
    const p = torso(P, feet, x, gain, drop, lean, -4 * gain, 13 * swing * gain,
      (run ? 2 : 0) * gain + 1.1 * pace * Math.sin((u - .11) * 2 * Math.PI));
    // Shift toward the far leg before the near foot leaves the floor.
    // Change support across contact, then settle into the final two-foot base.
    const loading = smooth(t / pre) * (1 - smooth((u - .15) / .78));
    const settle = smooth((u - n + .15) / .38) * (1 - smooth((u - n - .28) / .93));
    const weight = Math.cos(Math.PI * (u - (run ? .32 : .51)));
    const rhythm = smooth((u - .15) / .78) * (1 - smooth((u - n + .15) / .38));
    p.support = loading + (.98 * weight * rhythm + settle) * (run ? .54 : 1);
    for (const f of [0, 1]) {
      const sign = f ? -1 : 1, s = sign * swing;
      const late = -sign * Math.cos((armTime - .14) * Math.PI);
      const upper = run ? -26 + 54 * s * energy : -6 + walk.amp * s * energy;
      const flex = run ? 76 + 19 * late : clamp(walk.flex + walk.flexF * Math.max(0, late), 13, 58);
      arm(P, p, f, gain, upper, flex, 7 * (late - s), mood === 'angry' ? 'fist' : run ? 'loose' : 'easy', .015 * s * gain);
    }
    p.wind = pace * ((run ? -32 : -11) + 6 * compression);
    p.sash = pace * ((run ? -99 : -32) + 12 * swing);
    p.head.ring = pace * 4 * Math.sin((u - .14) * 2 * Math.PI);
    const phase = u < 0 ? 'Prepare' : u < 1 ? 'Launch' : u >= end ? 'Settle' : u >= n ? 'Brake' :
      phases(run).filter(([at]) => u % 1 >= at).pop()[1];
    return finish(P, x, p, feet, phase, cycle);
  }
  function jump(P, u) {
    const { D, st, B, energy } = P;
    const air = u <= .31 + 1e-10 ? 0 : u >= .71 - 1e-10 ? 1 : (u - .31) / .4, arc = 4 * air * (1 - air), x = D * air;
    const gain = smooth(u / .18) * smooth((1 - u) / .18);
    const load = smooth(u / .19) * smooth((.31 - u) / .12);
    const absorb = smooth((u - .71) / .08) * smooth((.94 - u) / .15);
    const lift = 159 * energy * arc;
    const feet = [0, 1].map(f => {
      const leg = f ? st.legF : st.legN;
      const q = planted(P, f, leg.a[0] + x, 0, leg.foot.w * leg.foot.dir);
      if (air > 0 && air < 1) {
        q.y -= (lift + (f ? 70 : 38) * arc) * B.leg;
        q.x += arc * (f ? 36 : -63) * B.leg;
        q.r = (f ? 16 : -31) * arc;
        q.contact = 'air'; q.anchor = null;
      }
      return q;
    });
    // Match vertical velocity across launch and touchdown.
    const speed = 159 * energy * 4 / .4;
    const drop = u > .19 && u < .31 ? herm(77, 0, 0, -speed, .12, (u - .19) / .12)
      : u > .71 && u < .79 ? herm(0, 65, speed, 0, .08, (u - .71) / .08)
      : 77 * load + 65 * absorb - lift;
    const p = torso(P, feet, x, gain, drop,
      9 + 68 * load + 43 * absorb, -8 * (load + absorb), 0, 5 * load - 4 * arc + 4 * absorb);
    // Begin the backswing before the legs finish loading. Separating the
    // arm and pelvis peaks avoids a single large wrist step at lift-off.
    const back = smooth(u / .15) * smooth((.33 - u) / .18);
    const drive = smooth((u - .155) / .255) * smooth((.8 - u) / .25);
    for (const f of [0, 1]) arm(P, p, f, gain, -52 * back + (f ? 85 : 66) * drive + 26 * absorb,
      23 + 10 * drive, 7 * load - 11 * drive, 'soft', .055 * drive);
    p.wind = -25 * arc; p.sash = -56 * arc; p.head.ring = 8 * (absorb - load);
    return finish(P, x, p, feet, jumpKeys.filter(([at]) => u + 1e-10 >= at).pop()[1], u);
  }
  return { actions, keys, duration: (C, action, o = {}) => plan(C, action, o).T,
    sample(C, action, t, o = {}) {
      const P = plan(C, action, o), u = clamp(t / P.T);
      return P.jump ? jump(P, u) : stride(P, u * P.natural);
    } };
})();

// ---- src-cartoon/20-motion.js ----
// One seekable clock shared by scripts, the inspector and frame exports.
// All distances are in stage units before the actor's optional size multiplier.
const MotionLab = (() => {
  const rates = [12, 24, 30, 48, 60, 120];
  const locks = ['legs', 'torso', 'near', 'far', 'head'];
  function check(o) {
    const action = o.action ?? 'explain';
    if (o.pickup && (action !== 'drink' || o.locks?.includes('far')))
      throw Error('pickup requires drink and a free far arm');
    if (![...MotionAct.actions, ...MotionStride.actions].includes(action)) throw Error('Unknown motion ' + action);
    if (o.emotion != null && !MotionAct.emotions.includes(o.emotion)) throw Error('Unknown emotion ' + o.emotion);
    if (o.hand != null && !MotionAct.hands.includes(o.hand)) throw Error('Unknown hand shape ' + o.hand);
    for (const k of ['fps', 'faceFPS', 'handFPS']) if (o[k] != null && !rates.includes(o[k])) throw Error(k + ' must be one of ' + rates.join(', '));
    for (const [k, min, max] of [['blend', 0, 3], ['duration', .1, 600], ['distance', 0, 50000], ['intensity', 0, 1], ['speed', .1, 4], ['view', 0, 1], ['spread', 0, 2]]) {
      if (o[k] != null && !(Number.isFinite(o[k]) && o[k] >= min && o[k] <= max)) throw Error(k + ' must be between ' + min + ' and ' + max);
    }
    if (o.locks && (!Array.isArray(o.locks) || o.locks.some(k => !locks.includes(k)))) throw Error('Invalid motion lock');
    for (const [k, n] of [['target', 2], ['curve', 2], ['fingerCurl', 5]]) {
      const a = o[k];
      if (a && !(Array.isArray(a) && a.length === n && a.every(v => Number.isFinite(v) && (k === 'target' || v >= 0 && v <= 1)))) throw Error('Invalid ' + k);
    }
  }
  // Cubic Hermite-like ease with two editable Bezier ordinates at x = 1/3 and 2/3.
  const easing = ([a, b]) => u => u * (3 * (1 - u) ** 2 * a + u * (3 * (1 - u) * b + u));
  function create(options = {}) {
    check(options);
    const action = options.action ?? 'explain', C = CAST[options.character ?? 'juno'];
    if (!C || !C.skin) throw Error('Unknown Cartoon character ' + options.character);
    const B = props(C), travel = MotionStride.actions.includes(action), speed = options.speed ?? 1;
    const o = { intensity: .75, view: travel ? .95 : .48, emotion: 'calm', fps: 120, ...options, action, locomotion: travel };
    if (o.curve) o.ease = easing(o.curve);
    if (travel) o.distance ??= action === 'jump' ? 360 : 1300;
    const length = travel ? MotionStride.duration(C, action, o) : MotionAct.duration(action, o);
    const duration = length / speed;
    const keys = (travel ? MotionStride.keys(C, action, o) : MotionAct.keys(action, o)).map(k => ({ ...k, t: k.t / speed }));
    if (o.pickup) {
      for (const k of keys) k.t = .18*duration + .64*k.t;
      keys.unshift({t:0,label:'Approach'},{t:.14*duration,label:'Grip'});
      keys.push({t:.86*duration,label:'Release'},{t:duration,label:'Rest'});
    }
    const stage = t => keys.filter(k => k.t <= t + 1e-7).pop()?.label || 'rest';
    const clock = (t, rate) => t >= duration ? length : Math.floor(Math.max(0, t) * rate + 1e-7) / rate * speed;
    function base(t) {
      const time = rate => o.pickup ? clamp((clock(t,rate)/length-.18)/.64)*length : clock(t,rate);
      const u = time(o.fps);
      const frame = travel ? MotionStride.sample(C, action, u, o) : { p: MotionAct.sample(C, action, u, o), x: 0, phase: stage(u / speed) };
      const p = frame.p;
      if (!travel) {
        const finger = time(o.handFPS ?? o.fps), faceTime = time(o.faceFPS ?? o.fps);
        if (finger !== u) {
          const a = MotionAct.sample(C, action, finger, o);
          for (const k of ['armN','armF']) if (!p[k].item) p[k].hand = a[k].hand;
        }
        if (faceTime !== u) p.head = MotionAct.sample(C, action, faceTime, o).head;
      }
      const timed = { ...o, phase: frame.cycle, progress: u / length, duration: length };
      frame.p = MotionRig.apply(C, p, u, timed);
      const faceTime = travel ? u : time(o.faceFPS ?? o.fps);
      frame.p = MotionExpression.apply(C, frame.p, faceTime, { ...timed, progress: faceTime / length });
      if (!travel) MotionAct.resolveContacts(C, frame.p, timed);
      return frame;
    }
    const start = o.pickup && base(0).p.armF.contact.center;
    function sample(t) {
      const frame = base(t);
      if (o.pickup) {
        const u = clock(t,o.fps)/length;
        MotionCup.position(frame.p,B,start,u,o.locks);
        frame.phase = stage(u*duration);
      }
      return frame;
    }
    const rest = action === 'sitexplain' ? 'sit' : action === 'drink' ? 'hold' : 'stand';
    const original = ({ surprise: 'surprised', reach: 'offer', give: 'giveboth', clap: 'clasp' })[action] || action;
    let plan;
    function draw(ctx, t, opts = {}) {
      const saved = g, width = L;
      g = ctx; L = 5.5;
      try {
        const f = clamp(t / duration), base = !!opts.before, size = opts.size || 1;
        let frame, p;
        if (base && (action === 'walk' || action === 'run')) {
          plan ||= planWalk(C, o.distance, action === 'run' ? 'run' : 'calm');
          frame = walkPose(C, plan, f * plan.T);
        } else if (!base) frame = opts.motionFrame || sample(t);
        const x = frame?.x || 0, origin = opts.follow ? 0 : x;
        const at = { ...opts, x: (opts.x || 0) + (opts.flip ? -1 : 1) * size * origin };
        if (frame) p = opts.measureOnly ? person(C, frame.p, true) : show(C, frame.p, at);
        else {
          const d = duration;
          p = act(C, [[0, rest], [.1*d, original, .28*d, 'io'], [.7*d, rest, .26*d, 'io']], f*d, { ...at, ones: 1 });
        }
        const { A, G, at: head } = p.out;
        const joints = { head, neck: p.neck, pelvis: p.hip };
        const anchors = {}, reach = {};
        for (const [side, id] of [['near','N'], ['far','F']]) {
          const a = A['arm' + id], b = G['leg' + id];
          for (const [name, pt] of Object.entries({ Shoulder:a.s, Elbow:a.e, Wrist:a.w, Hip:b.h, Knee:b.k, Ankle:b.a })) joints[side + name] = pt;
          // Recompute actual pivots from the solved ankle. This catches an
          // accidental change after the stride planner pinned the foot.
          const foot = b.foot || {}, r = (foot.rot || 0) * RAD;
          const sole = d => {
            const dx = d * (foot.w ?? 1) * (foot.dir ?? 1);
            return [b.a[0] + B.foot * (dx * Math.cos(r) - GROUND * Math.sin(r)),
              b.a[1] + B.foot * (dx * Math.sin(r) + GROUND * Math.cos(r))];
          };
          joints[side + 'Toe'] = sole(94);
          const state = frame?.contacts?.[side];
          if (state && state !== 'air') {
            const pivot = sole(state === 'toe' ? 94 : state === 'heel' ? HEEL : 0);
            anchors[side] = [x + pivot[0] * B.scale, pivot[1] * B.scale];
          }
          reach[side] = a.short;
        }
        return { joints, reach, anchors, x, contact: A.armF.contact, phase: frame?.phase || stage(t), contacts: frame?.contacts, p };
      } finally { g = saved; L = width; }
    }
    return { C, B, duration, keys, travel, rest, original, options: o, sample, draw };
  }
  return { create, check, easing, rates, locks,
    sequence: clips => MotionSequence.create(clips.map(create)),
    get actions() { return [...MotionAct.actions, ...MotionStride.actions]; },
    get hands() { return MotionAct.hands.slice(); }, get emotions() { return MotionAct.emotions.slice(); } };
})();

// ---- src-cartoon/21-expression.js ----
// Facial performance for Motion Lab. Each row controls eyelid taper, iris
// size, brow offset, mouth width, chin and the delay of the eyes on a hold.
// Existing character colours, makeup, marks and accessories remain in use.
const MotionExpression = (() => {
  const styles = {
    krishna:   [.12, 1.04, .17, 1.02, -5, .11],
    radha:     [.22, 1.04, .14, .95, -6, .15],
    balram:    [.10, 1.00, .13, 1.05, 1, .16],
    yashoda:   [.32, .98, .11, .93, 3, .24],
    shiva:     [.42, .97, .07, .88, 7, .29],
    parvati:   [.36, .98, .09, .90, 3, .25],
    ganesha:   [.10, 1.06, .18, .92, 0, .14],
    kartikeya: [.20, .99, .17, 1, -2, .16],
    juno:      [.19, 1.03, .25, 1.04, -3, .12],
    indra:     [.38, .92, .12, .95, 8, .25],
    deva1:     [.32, .98, .15, 1.04, 6, .22],
    deva2:     [.27, 1.01, .13, .95, 2, .17],
    deva3:     [.37, .96, .12, 1, 4, .23],
    asuraking: [.42, .92, .24, 1.02, 9, .19],
    asura1:    [.35, .95, .20, 1.1, 7, .17],
    asura2:    [.30, .98, .15, 1.1, 5, .20],
    asura3:    [.37, .92, .26, .97, 8, .15]
  };
  const byPerson = new Map(Object.entries(styles).map(([name, row]) => [CAST[name], row]));
  const ramp = (x, a, b) => E.io(clamp((x - a) / (b - a)));
  const pulse = (x, a, b, c, d) => ramp(x, a, b) * (1 - ramp(x, c, d));
  const gaze = {
    think: [-.32, -.58], drink: [.4, .65], listen: [.58, -.16], bow: [.15, .62],
    heart: [.05, .3], reach: [.62, .35], give: [.56, .44], cheer: [.24, -.55],
    scold: [.56, .13], whisper: [.66, 0], run: [.68, -.08], jump: [.4, -.26]
  };
  function apply(C, p, t, o = {}) {
    if (o.locks?.includes('head')) return p;
    const [taper, iris, asymmetry, width, chin, delay] = byPerson.get(C) || [.2, 1, .15, 1, 0, .18];
    const { action, emotion } = o, d = o.duration || 3.2;
    const h = { ...p.head }, eye = { ...h.eye }, brow = { ...h.brow };
    const u = clamp(o.progress ?? t / d), strength = clamp(o.intensity ?? .75);
    const keys = MotionAct.actions.includes(action) && MotionAct.keys(action, o);
    const phrase = MotionAct.phrase(C,action,u,o);
    const peak = keys ? keys[2].t / d : .21, release = keys ? keys[5].t / d : .83;
    const lead = pulse(u, 0, peak * .45, release, .95) * strength;
    const hit = pulse(u, peak * .28, peak * .8, peak, peak + .13) * strength;
    const settle = pulse(u, peak, peak + .13, release, .96) * strength;
    // Keep the profile visible during authored head turns toward a partner.
    // Contact poses rely on their own yaw and lip coordinates.
    const profile = action === 'drink' ? 0 : ramp(Math.abs(h.yaw || 0), .66, .93);
    const far = 1 - ramp(Math.abs(h.yaw || 0), .53, .855);
    h.expression = { sip: action === 'drink', profile, far, width, chin, hit, settle };
    h.profile = profile;
    const sign = h.yaw < 0 ? -1 : 1;
    if (!(o.target && action === 'point')) {
      const [x, y] = gaze[action] || [.36, 0];
      // Eyes find the listener first. A short glance follows the hand, then
      // attention returns to the listener before the arm comes home.
      // Briefly follow the accent, then reconnect with the listener. On
      // a long hold avoid staring down at the hand for the entire line.
      const check = phrase ? phrase.glance
        : pulse(t, peak * d + delay, peak * d + delay + .08, release * d - .23, release * d);
      const glance = emotion === 'nervous' ? -.63 : action === 'sitexplain' || action === 'explain' ? -.21 : 0;
      const down = emotion === 'sad' ? .36 : action === 'sitexplain' || action === 'explain' ? .21 * check : 0;
      const aim = lerp(x * sign, .61 * sign, profile);
      eye.px = clamp(lerp(eye.px || 0, aim + check * glance, lead) + .26 * sign * profile * (1 - lead), -.9, .9);
      eye.py = clamp(lerp(eye.py || 0, y + down, lead), -.86, .86);
    }
    const alarm = emotion === 'surprised' || action === 'surprise';
    const focus = emotion === 'angry' || action === 'scold';
    eye.taper = alarm ? taper * .35 : taper;
    eye.size = (eye.size || 1) * iris * (1 - (alarm ? .15 : .05) * hit);
    eye.big = (eye.big || 1) * (1 + .055 * hit - (focus ? .055 : .018) * settle);
    if (emotion === 'happy') eye.smile = (eye.smile || 0) + .055 * settle;
    brow.up = (brow.up || 0) + (focus ? -.09 : .21) * hit;
    brow.ang = (brow.ang || 0) + (focus ? .12 : -.07) * hit;
    const lift = asymmetry * (action === 'think' || emotion === 'nervous' ? 2 : 1);
    h.brow2 = { ...h.brow2, up: (h.brow2?.up ?? brow.up) - lift * (hit + .5 * settle) };
    brow.up += lift * (.6 * hit + settle);
    if (phrase) {
      brow.up += .35*phrase.attention;
      h.brow2.up += .21*phrase.attention;
      // The listener's eyes soften slightly as the head nods. Do not
      // overwrite the mouth drawing, which may be controlled by speech.
      if (action === 'listen') eye.bot -= .18*phrase.syllable;
      if (h.mouth === 'talk') {
        h.jaw = (h.jaw || 0) + 5*phrase.syllable;
        h.ms = (h.ms || 1)*(1 + .075*phrase.syllable);
      }
    }
    if (o.blink !== false && o.blink !== 0 && !alarm) {
      // Ease into the keyed shut drawing and release a little more slowly.
      const start = peak * d + .008 * d, end = peak * d + Math.min(.065 * d, .12);
      const lid = keys ? pulse(t, start - .055, start, end, end + .084) : 0;
      // Long holds have their own deterministic blink clock, even on seek.
      const period = 2.3 + delay * 3, beat = (t + delay + .2) % period;
      eye.lid = Math.max(lid, pulse(beat, 0, .06, .103, .193) * pulse(u, 0, .1, .9, 1));
    }
    h.eye = eye; h.brow = brow;
    if (action !== 'drink' && h.mouth !== 'none') {
      h.ms = (h.ms || 1) * (1 + .055 * hit - .025 * settle);
      if (['gasp', 'talk', 'laugh', 'o'].includes(h.mouth)) h.jaw = (h.jaw || 0) + 4 * hit + settle;
    }
    return { ...p, head: h };
  }
  return { apply };
})();

// ---- src-cartoon/22-sequence.js ----
// Link consecutive motion cues without moving either cue or retiming footsteps.
// Both .char and the inspector call the same seekable transition sampler.
const MotionSequence = (() => {
  const item = clip => ({ drink: 'cup', give: 'orange' })[clip.options.action];
  const when = (clip, label) => clip.keys.find(k => k.label === label)?.t;
  const ease = (u, start, end) => E.io(clamp((u-start)/(end-start)));

  // Interpolate in the shoulder frame. A crossing elbow straightens in
  // projection before bending in the opposite direction, avoiding a pole flip.
  function arm(p, left, right, key, B, u) {
    const a = left[key], b = right[key], s = p.rig[key];
    const x = sub(a.w, left.rig[key]), y = sub(b.w, right.rig[key]);
    const w = ease(u,.08,.98), lag = ease(u,.16,1), z = p[key] = mixP(a,b,w);
    // A stride can end partway through a swing. Fade its contribution
    // to zero when blending into a speaking or reaching gesture.
    if (a.stride || b.stride) {
      const still = { ...(a.stride || b.stride), gain:0 };
      z.stride = mixP(a.stride || still,b.stride || still,w);
    }
    if (a.projection || b.projection) {
      const fixed = {idle:0,open:0,raised:0,paired:0,sway:0,behind:false};
      z.projection = mixP(a.projection || fixed,b.projection || fixed,w);
    }
    const angle = (a,b) => lerp(a,near(b*RAD,a*RAD)/RAD,lag);
    z.roll = angle(a.roll,b.roll);
    z.abs = angle(a.abs,b.abs);
    z.hand = mixP(a.hand,b.hand,lag);
    const lift = Math.sin(Math.PI*w);
    if (a.dir*b.dir < 0) {
      const fold = (q,v) => {
        const l = 106*q.l1*B.arm, r = 104*q.l2*B.arm;
        return q.dir * Math.acos(clamp((len(v)**2-l*l-r*r)/(2*l*r),-1,1));
      };
      const start = Math.atan2(x[1],x[0]), finish = near(Math.atan2(y[1],y[0]),start);
      const theta = lerp(start,finish,w), bend = lerp(fold(a,x),fold(b,y),w);
      const l = 106*z.l1*B.arm, r = 104*z.l2*B.arm;
      const limit = l+r-1;
      const radius = Math.min(limit,Math.sqrt(l*l+r*r+2*l*r*Math.cos(bend)));
      const flat = Math.acos(clamp((limit*limit-l*l-r*r)/(2*l*r),-1,1));
      z.dir = clamp(bend/flat,-1,1);
      z.w = [s[0]+radius*Math.cos(theta),s[1]+radius*Math.sin(theta)];
    } else {
      const delta = sub(y,x), n = Math.min(1,len(delta)/(150*B.arm));
      const dx = (key === 'armN' ? -1 : 1)*lift*n*10*B.arm;
      z.w = [s[0]+lerp(x[0],y[0],w)+dx, s[1]+lerp(x[1],y[1],w)+lift*n*14*B.arm];
    }
  }
  function link(left,right) {
    // An absent item or a change in leg topology requires an authored cut.
    if (left.options.pickup || right.options.pickup || left.C !== right.C || left.rest !== right.rest || item(left) !== item(right) || right.options.blend === 0) return null;
    const move = left.travel || right.travel;
    const repeat = item(left) || left.options.action === right.options.action;
    const A = left.duration, B = right.duration;
    const lead = left.travel || repeat ? Math.min(.14,A*.09) : A-when(left,'Release');
    const tail = right.travel || repeat ? Math.min(.16,B*.09) : when(right,'Accent');
    const inTime = Math.min(lead,right.options.blend ?? .66);
    const outTime = Math.min(tail,right.options.blend ?? .66);
    const start = left.sample(A-inTime).p, end = right.sample(outTime).p;
    return { inTime, outTime, sample(dt, raw) {
      if (dt < -inTime || dt >= outTime) return raw;
      const rate = (dt<0 ? left : right).options.fps;
      const u = clamp((Math.floor(dt*rate+1e-7)/rate+inTime)/(inTime+outTime));
      const current = dt<0 ? left : right, p = mixP(start,end,ease(u,.03,.94));
      p.head = mixP(start.head,end.head,ease(u,0,.84));
      p.head.eye = mixP(start.head.eye,end.head.eye,ease(u,0,.61));
      // A blink belongs to its original exposure. Stretching a sampled
      // blink across the bridge creates a half-closed stare.
      p.head.eye.lid = raw.p.head.eye.lid;
      p.head.eye.shut = raw.p.head.eye.shut;
      // Borrow the unmodified stride's feet and root even while facing turns.
      for (const k of ['legN','legF']) {
        p[k] = raw.p[k];
        if (left.options.view === right.options.view || left.options.locks?.includes('legs') ||
            right.options.locks?.includes('legs') || p[k].sit || p[k].foot.rot) continue;
        // Pivot at the planted ankle, one foot at a time. Restore the
        // incoming foot direction before its first swing begins.
        const far = k === 'legF', foot = p[k].foot;
        const turn = ease(u, far ? .03 : .26, far ? .53 : .91);
        const a = start[k].foot, b = end[k].foot;
        const w = lerp(a.dir*a.w,b.dir*b.w,turn);
        p[k] = { ...p[k], foot:{ ...foot, dir:1, w } };
      }
      if (move) {
        p.hip = raw.p.hip;
        p.rig.legN = raw.p.rig.legN;
        p.rig.legF = raw.p.rig.legF;
      }
      for (const k of ['armN','armF']) {
        if (item(left) && k === 'armF') p[k] = raw.p[k];
        else arm(p,start,end,k,left.B,u);
      }
      if (item(left)) MotionAct.resolveContacts(left.C,p,current.options);
      return { ...raw, p, phase:'Transition' };
    }};
  }
  function connect(parts) {
    for (let i=1; i<parts.length; i++) {
      const a = parts[i-1], b = parts[i];
      if (a.pair || b.pair || a.what !== 'motion' || b.what !== 'motion' || Math.abs(a.t+a.T-b.t) > .001) continue;
      a.exit = b.enter = link(a.clip,b.clip);
    }
    return parts;
  }
  function frame(q,u, separate = false) {
    const raw = q.clip.sample(u);
    if (separate) return raw;
    if (q.enter && u < q.enter.outTime) return q.enter.sample(u,raw);
    if (q.exit && u >= q.T-q.exit.inTime) return q.exit.sample(u-q.T,raw);
    return raw;
  }
  function create(clips) {
    if (!clips.length || clips.some(c => c.C !== clips[0].C)) throw Error('A sequence needs one Cartoon character');
    let duration = 0, x = 0;
    const parts = connect(clips.map(clip => {
      const q = { what:'motion', clip, t:duration, T:clip.duration, x };
      duration += q.T;
      x += clip.sample(q.T).x;
      return q;
    }));
    const keys = [];
    for (const q of parts) {
      for (const k of q.clip.keys) {
        if ((q.enter && k.t < q.enter.outTime) || (q.exit && k.t > q.T-q.exit.inTime)) continue;
        keys.push({ t:q.t+k.t, label:k.label });
      }
      if (q.exit) keys.push({t:q.t+q.T,label:'Transition'});
    }
    const at = t => parts.findLast(q => q.t <= t) || parts[0];
    function sample(t,separate) {
      const q = at(t), f = frame(q,Math.max(0,t-q.t),separate);
      return { ...f, x:q.x+f.x };
    }
    function draw(ctx,t,opts = {}) {
      const q = at(t);
      return q.clip.draw(ctx,t-q.t,{ ...opts, before:false, motionFrame:sample(t,opts.before) });
    }
    return { ...clips[0], clips, duration, keys, travel:clips.some(c=>c.travel), sample, draw };
  }
  return { connect, frame, create };
})();

// ---- src-cartoon/23-cloth.js ----
// Fabric follows the solved skeleton. Derive each drawing from the current
// pose and its delayed sash and wind channels so seeking is deterministic.
const MotionCloth = (() => {
  function solve(R) {
    const { A, G, B, H, N, p } = R;
    const load = a => {
      const raised = clamp(1 - (a.e[1] - a.s[1]) / (108 * B.arm));
      const reach = clamp(Math.abs(a.w[0] - a.s[0]) / (208 * B.arm));
      return clamp(.55 * raised + .40 * reach + 3 * (a.lift || 0));
    };
    const near = load(A.armN), far = load(A.armF);
    const lean = clamp((N[0] - H[0]) / (100 * B.torso), -1, 1);
    const twist = clamp((p.rig.twist || 0) + (p.tw || 0) / 30, -1, 1);
    const lag = p.rig.secondary === false ? 0 : clamp((R.sash + .45 * R.w) / 65, -1.6, 1.6);
    const bend = clamp((p.bend || 0) / (12 * B.torso), -1, 1);
    const compression = clamp(1 - len(sub(N, H)) / (266 * B.torso), 0, .28);
    const strain = clamp(.62 * lean + .42 * (far - near) + .3 * twist + .2 * bend, -1, 1);
    const step = clamp((G.legN.k[0] - G.legF.k[0]) / (225 * B.leg), -1, 1);
    const sway = clamp(lag - .35 * lean - .21 * twist, -1.75, 1.75);
    return { near, far, lean, twist, lag, bend, compression, strain, step, sway };
  }
  function shirtPoint(R, x, y) {
    const { Q, belly, cloth: c } = R;
    const side = x < 0 ? -1 : 1, load = x < 0 ? c.near : c.far;
    const edge = clamp(Math.abs(x) / 68), hem = clamp(1 - y / .56);
    const give = Math.sin(Math.PI * clamp(y + .1));
    const tension = (load + .5 * Math.max(0, -side * c.strain)) * edge;
    const dx = side * (belly * clamp(1 - Math.abs(y - .3) * 1.6) +
      hem * (4 + 5 * tension) * edge + 3 * c.compression * give);
    const dy = .04 * tension * (1 - give) + hem * (.017 * c.sway * x / 72 - .012 * give);
    return Q(x + dx + 5 * c.sway * hem, y + dy);
  }
  function shirtFolds(R) {
    const { Q, C, cloth: c } = R, u = C.upper, hem = u.hem ?? -.1;
    if (u.band) {
      const band = [-90, -48, 0, 48, 90].map(x => shirtPoint(R, x, hem + .035 - .028 * (1 - (x / 90) ** 2)));
      line(curve(band), 25, u.band);
    }
    for (const side of [-1, 1]) {
      const pull = side < 0 ? c.near : c.far;
      const strain = side * c.strain, force = clamp(.45 + .48 * pull + .42 * strain);
      const y = .285 + .095 * side + .15 * pull + .07 * strain;
      const a = Q(side * 76, y), b = Q(side * (39 - 7 * pull), y - .079 - .13 * force);
      const tip = Q(side * (26 - 12 * force), y - .086 - .105 * force);
      ink([a, b, tip], 2.8 + 2.8 * force, u.fold || INK, .16, .04);
      if (pull > .08) {
        ink([Q(side * 74, .73 + .05 * pull), Q(side * 49, .64), Q(side * 19, .61 - .09 * pull)],
          4.4 * pull, u.fold || INK, .25, .12);
      }
    }
    // A narrow underside runs toward the side where the cloth gathers.
    const s = c.strain;
    ink([Q(-56, .076 - .05 * s), Q(-10, .051), Q(33, .074 + .05 * s)], 3.8, u.fold || INK, .09, .08);
  }

  // A loose cuff can travel slightly across the lower leg. The knee and
  // ankle remain fixed and the overlap always covers the shin.
  function dhoti(R, q, e) {
    const { cloth: c, m, B } = R;
    const flex = clamp(1 - len(sub(q.a, q.h)) / (290 * B.leg));
    const drift = clamp(10 * c.sway + (q === R.G.legN ? 6 : -6) * c.step, -13, 13);
    const waist = mix(q.h, q.k, .42), knee = mix(q.h, q.k, .82);
    const end = [e[0] + drift * m, e[1] - 12 * flex * m];
    const T = tube([[...q.h, 62 * m], [waist[0] + .22 * drift, waist[1], (71 + 8 * flex) * m],
      [knee[0] + .6 * drift, knee[1], (66 + 9 * flex) * m], [...end, 50 * m]], { flat1: 1 });
    const out = new Path2D(T); out.addPath(ell(...end, 50 * m, 17, T.dir - Math.PI / 2));
    return Object.assign(out, { hem: T.hem, dir: T.dir });
  }
  function pleat(R) {
    const { Q, C, cloth: c, p, G } = R;
    const show = clamp(p.pleat), start = (Q.surface || Q)(10, .02);
    const knees = mix(G.legN.k, G.legF.k, .5);
    const y = lerp(start[1], knees[1] + 51 * R.m, show);
    if (y < start[1] + 29 * R.m || G.legN.sit) return;
    const x = lerp(start[0], knees[0], .32) + 19 * c.sway + 17 * c.step;
    const mid = [lerp(start[0], x, .5) - 9 * c.twist, lerp(start[1], y, .5)];
    const T = tube([[...start, 18], [...mid, 20], [x, y, 22]], { flat1: 1 });
    shape(T, C.lower.c, 3.5);
    ink([start, [mid[0] + 5, mid[1]], [x + 4, y - 7]], 4, C.lower.fold, .15, .1);
  }

  function skirtHem(R, hem) {
    const c = R.cloth, lift = Math.abs(c.sway) * 11, split = c.step * 10;
    return hem.map(([x, y], i) => {
      const s = i - 1, wave = 1 - Math.abs(s);
      return [x + (23 + wave * 7) * c.sway + s * lift,
        y + s * (split + 9 * c.sway) - lift + wave * (3 + 4 * c.twist)];
    });
  }
  function skirtFold(R, u, a) {
    const { hem: h, cloth: c, C } = R, v = 2 * u - 1;
    const x = lerp(h[0][0], h[2][0], u) + Math.sin(u * Math.PI) * c.sway * 7;
    const y = lerp(h[1][1], h[v < 0 ? 0 : 2][1], v * v);
    const b = mix(a, [x, y], .54);
    b[0] += (12 * c.step * v - 16 * c.sway + 9 * c.twist) * R.B.wide;
    ink([a, b, [x, y]], 4.4 + 2 * v * c.strain, C.lower.fold, .12, .4);
  }

  function sash(R) {
    const { Q, C, p, cloth: c, belly, m } = R, S = C.sash;
    const root = Q(62 + belly, .206 + .026 * c.strain);
    const waist = (x, y) => Q(x, y + .025 * c.strain * x / 68 + .008 * c.lag);
    function belt() {
      const z = belly, b = blob([waist(-62 - z, .33), waist(-11 * c.twist, .28), waist(62 + z, .33),
        waist(68 + z, .16), waist(68, -.03), waist(-8 * c.sway, -.08), waist(-72, -.05), waist(-68 - z, .16)]);
      shape(b, S.c);
      inside(b, null, () => {
        ink([waist(-70 - z, .22), waist(-8, .15 + .03 * c.twist), root], 4.3, S.fold, .22, .12);
        ink([waist(-70, .05), waist(1, .018), waist(33, .068), root], 4.5, S.fold, .20, .3);
      });
    }
    function tail() {
      if (S.tail === 0) return;
      const b = p.tailBack ? Q(-52, .2) : root;
      for (const [bias, length, width] of [[.13, 178, 24], [-.075, 153, 21]]) {
        // Build a hanging ribbon as three links of fixed length. Its free
        // end responds more strongly to the delayed cloth channel.
        const free = p.legN.sit ? Math.min(length * m, Math.max(24, -b[1] - 30 * m)) : length * m;
        const points = [[...b, 12 * m]];
        for (let i = 1; i <= 3; i++) {
          const a = bias + c.sway * (.12 + .24 * i) - .18 * c.lean * (3 - i);
          const [x, y] = points[i - 1], d = free / 3;
          points.push([x + Math.sin(a) * d, y + Math.cos(a) * d, (width - (3 - i) * 3) * m]);
        }
        const T = tube(points, { flat1: 1 });
        shape(T, S.c);
        ink(points.map(([x, y], i) => [x + 3 * i * bias, y - i * 3]), 4, S.fold, .2, .15);
      }
    }
    function knot() {
      if (S.tail === 0) return;
      const [x, y] = root;
      shape(ell(x, y, 21 * m, 22 * m, c.strain * .44), S.c);
      ink([[x - 10, y - 8], [x + 2, y - 2 + c.lag], [x + 8, y + 10]], 3.6, S.fold, .2, .2);
    }
    return { tail, belt, knot };
  }
  return { solve, shirtPoint, shirtFolds, dhoti, pleat, skirtHem, skirtFold, sash };
})();

// ---- src-cartoon/24-transfer.js ----
// A paired cue uses one world path and one exposure clock. No ownership state
// survives a sample, so a seek across the exchange works in both directions.
const MotionTransfer = (() => {
  const smooth = (t,a,b) => E.io(clamp((t-a)/(b-a)));
  const pulse = (u,a,b,c,d) => smooth(u,a,b)*(1-smooth(u,c,d));
  const phases = [[0,'Notice'],[.13,'Offer'],[.28,'Reach'],[.46,'Contact'],
    [.5,'Secure'],[.54,'Release'],[.59,'Withdraw'],[.76,'Lift'],[.9,'Settle']];

  function prepare(f, bad) {
    for (const actor of f.actors) for (const cue of actor.cues) {
      if (cue.motion?.action !== 'give' || cue.args.to == null) continue;
      const target = f.actors.find(a=>a.id === cue.args.to);
      if (!target || target === actor || target.pet) {
        bad(cue.line,'give needs a different Cartoon person as its recipient');
        continue;
      }
      const other = target.cues.find(c=>Math.abs(c.t-cue.t)<.001 && c.name !== 'say');
      if (cue.pair || (other && (other.pair || other.motion?.action !== 'reach'))) {
        bad(cue.line,target.id+' already has another action at the exchange');
        continue;
      }
      const receive = other || {name:'motion',args:{},t:cue.t,line:cue.line,motion:{action:'reach'}};
      if (!other) target.cues.push(receive);
      const options = cue.motion;
      const seconds = MotionAct.duration('give',options)/(options.speed || 1);
      if (other && receive.motion.duration && Math.abs(receive.motion.duration/(receive.motion.speed || 1)-seconds)>.001) {
        bad(cue.line,'The offer and reach must have matching durations');
        continue;
      }
      // Inherit the giver's clock when the reach is implicit.
      Object.assign(receive.motion,{duration:options.duration ?? 3.2,speed:options.speed ?? 1,fps:options.fps ?? 120});
      if ([cue,receive].some(c=>c.motion.locks?.includes('far'))) {
        bad(cue.line,'The far hand must be free to pass the orange');
        continue;
      }
      const pair = {giver:actor.id,receiver:target.id,line:cue.line};
      cue.pair = receive.pair = pair;
    }
  }

  function participant(actor, q) {
    const C = actor.C, B = props(C), scale = B.scale*actor.size;
    return {id:actor.id, C, B, scale, q,
      local: p => [(p[0]-q.x)*q.dir/scale,p[1]/scale],
      world: p => [q.x+q.dir*p[0]*scale,p[1]*scale] };
  }

  function plan(giver, receiver) {
    const a = giver.q, b = receiver.q;
    const distance = (b.x-a.x)*a.dir;
    if (distance <= 0 || a.dir === b.dir) throw Error('Face the two actors toward each other to pass the orange');
    const span = v=>v.scale*(204*v.B.arm+52*v.B.hand+26*v.B.wide);
    const fraction = distance/(span(giver)+span(receiver));
    if (fraction < .7 || fraction > 1.035) throw Error('Move the two actors to a reachable separation, about '+Math.round(.95*(span(giver)+span(receiver)))+' stage units');
    const middle = lerp(a.x,b.x,span(giver)/(span(giver)+span(receiver)));
    const height = v => v.world(v.q.clip.sample(0).p.rig.armF)[1]+47*v.B.arm*v.scale;
    // The taller actor spends more of the arm span reaching downward.
    // Shift the meeting point toward that shoulder before solving the wrists.
    const x = middle + .22*a.dir*(height(giver)-height(receiver));
    const y = (height(giver)+height(receiver))*.5;
    if (Math.abs(height(giver)-height(receiver)) > .33*distance) throw Error('The two hands are too far apart vertically. Adjust actor size.');
    const hand = giver.scale*giver.B.hand;
    // Stage the offer across the front of the giver. Keep the same arm
    // throughout the shot. A long reach or a locked pose needs the far arm.
    let nearOffer = fraction < .99 && !a.clip.options.locks?.length &&
      a.clip.options.correctives !== false && (a.clip.options.view ?? .5) >= .35;
    const at = (v,dx,dy)=>v.world([dx*v.B.arm,fit(v.C,POSES.stand).neck[1]+dy*v.B.arm]);
    const home = at(giver,186,96), gift = at(receiver,184,91);
    function path(u) {
      const extend = smooth(u,.13,.465), take = smooth(u,.59,.83);
      const pos = mix(mix(home,[x,y],extend),gift,take);
      // A short shared dip marks loading the receiving palm. A lifted
      // inspection of the fruit follows before it settles into the cradle.
      pos[1] += hand*(10*pulse(u,.04,.13,.13,.23)-14*Math.sin(Math.PI*extend)
        +8*pulse(u,.46,.53,.54,.63)-30*pulse(u,.7,.82,.84,.99));
      return pos;
    }

    function poseAt(v,u,t,center) {
      const giving = v === giver, {C,B,q} = v;
      const near = giving && nearOffer;
      const reach = giving ? pulse(u,.085,.39,.6,.86) : pulse(u,.22,.44,.61,.86);
      const linked = giving ? 1-smooth(u,.59,.825) : smooth(u,.29,.46);
      const close = giving ? 1-smooth(u,.54,.59) : smooth(u,.46,.52);
      const own = giving === (u+1e-9 < .54);
      const options = q.clip.options;
      const strength = options.secondary === false ? 0 : (options.intensity ?? .75);
      // The free arm checks the lean, follows the load and swings through
      // once on recovery. Keep the delay proportional on very short shots.
      const swing = lag => {
        const x = u - lag * Math.min(1/q.T, .32);
        return strength * (giving
          ? -.11*pulse(x,0,.08,.08,.19) + .98*pulse(x,.105,.33,.33,.52)
            + .57*pulse(x,.36,.55,.59,.71) - .17*pulse(x,.63,.75,.75,.87)
            + .17*pulse(x,.76,.86,.86,.95)
          : -.1*pulse(x,.08,.17,.17,.26) + .5*pulse(x,.27,.45,.45,.57)
            + .23*pulse(x,.49,.55,.57,.7));
      };
      const focus = pulse(u,giving ? .05 : .16,giving ? .2 : .33,.7,.92);
      const o = { ...options, action:'give', duration:q.T, progress:u,
        view:clamp((options.view ?? .5)+.135*focus), turn:near ? .28 : .10*reach, locomotion:false };
      const k = giving ? .47*smooth(u,.08,.4)+.53*smooth(u,.61,.88)
        : .47*smooth(u,.2,.45)+.53*smooth(u,.63,.92);
      const p = MotionAct.sample(C,'give',k*q.T,o);
      const nod = giving ? pulse(u,.585,.68,.68,.79) : pulse(u,.74,.83,.84,.95);
      // Arm leading from the shoulder, followed by a smaller shift of weight.
      if (!o.locks?.includes('torso')) {
        p.neck[0] += B.torso*(19*reach+6*nod);
        p.neck[1] += B.torso*(5*reach+8*nod);
        p.bend += 5*reach;
        p.neck[0] += B.torso*(near ? 17 : 9)*(1-reach)*(giving ? linked : 1-linked);
        const lean = strength * (giving ? 1 : .78) * (1-smooth(u,.63,.88));
        p.neck[0] += B.torso*(21*lean + 12*swing(0));
        p.neck[1] += B.torso*7*lean;
        if (!o.locks?.includes('legs')) {
          p.hip[0] += B.leg*((6+15*strength)*reach-3*nod-9*lean);
          p.hip[1] += B.leg*(6+5*reach)*strength;
          p.legN.a[0] -= 43*B.leg*strength;
          p.legF.a[0] += 29*B.leg*strength;
        }
      }
      p.head.tilt += 4*nod-2*reach;
      // The giver relaxes the spare hand toward the hip. The recipient
      // lifts theirs to their heart in thanks.
      const spare = giving ? smooth(u,.6,.86) : smooth(u,.62,.81);
      const rest = fit(C,POSES.stand).armN;
      const finish = fit(C,giving ? POSES.hips : POSES.heart).armN;
      if (!o.locks?.includes('near')) {
        p.armN = mixP(rest,finish,spare);
        p.armN.w[0] += B.arm*(giving ? 21*reach : 14*Math.sin(Math.PI*spare));
        p.armN.w[1] -= B.arm*(giving ? 11*reach : 9*Math.sin(Math.PI*spare));
        p.armN.abs = finish.abs;
      }
      const posed = MotionRig.apply(C,p,t,o);
      const r = MotionExpression.apply(C,posed,t,o);
      if (!near && strength && !o.locks?.includes('near')) {
        const free = MotionRig.followArm(rest,r.rig.armN,r.hip,B,false,swing);
        // Fold the elbow before bringing the fingertips to the chest.
        const lift = smooth(u,.56,.81);
        r.armN = mixP(free,finish,lift);
        r.armN.projection = {idle:1-lift,open:0,raised:0,paired:0,sway:free.sway};
        r.armN.w[0] += B.arm * 19 * Math.sin(Math.PI * lift);
        r.armN.w[1] += B.arm * 17 * Math.sin(Math.PI * lift);
      }
      const h = r.head, a = r.armF;
      h.eye = { ...h.eye, px:.62-.3*focus, py:.04+.49*focus };
      // The underlying give pose is sampled on a warped clock. Schedule
      // blinks on the real beat so neither actor blinks during shared contact.
      const blink = giving ? .68 : .168;
      h.eye.shut = 0;
      h.eye.lid = pulse(t,blink*q.T-.056,blink*q.T,blink*q.T+.042,blink*q.T+.125);
      h.mouth = (!giving && u>.74 && u<.91) ? 'laugh' : 'smile';
      // Present the receiving palm before advancing. The released hand
      // lowers on a separate arc once the other actor has taken the load.
      const key = near ? 'armN' : 'armF';
      const shoulder = r.rig[key];
      if (near) shoulder[0] = Math.min(shoulder[0]+(15+12*reach)*B.wide, r.neck[0]+15*B.wide);
      const empty = (giving ? [72,183] : [106,125]).map((n,i)=>shoulder[i]+n*B.arm);
      if (giving) {
        const settle = strength*smooth(u,.73,.93);
        empty[0] -= 24*settle*B.arm;
        empty[1] += 15*settle*B.arm;
        a.relax = strength*smooth(u,.72,.9);
      }
      a.open = reach;
      a.abs = giving ? lerp(46,-6,linked)+4*reach+29*a.relax : -8-reach-7*nod;
      a.aw = 1; a.ia = 0; a.depth = 1;
      a.contact = {hideItem:!own, mirrorItem:!giving, itemScale:hand/(v.scale*B.hand)};
      // Solve the palm in world space, then recompute each pad from the
      // final wrist. The orange is drawn only inside the owner's hand.
      const grip = MotionAct.orangeContact(C,r,close);
      const target = sub(v.local(center),sub(grip.center,a.w));
      a.w = mix(empty,target,linked);
      a.w[1] += (giving ? 13 : 12)*B.arm*Math.sin(Math.PI*linked);
      if (linked < 1) {
        const offset = sub(a.w,shoulder), d = len(offset);
        if (d > 208*B.arm) a.w = mix(shoulder,a.w,208*B.arm/d);
      }
      MotionAct.orangeContact(C,r,close);
      if (near) {
        // The contact solver uses the prop track. Bind it to the visible
        // arm only once both pads and wrist are final.
        delete a.elbowEdge;
        r.armN = a;
        // Keep the far arm on its own socket. The torso occludes its
        // projected silhouette as the giver turns towards profile.
        const back = r.rig.armF;
        r.armF = MotionRig.followArm({ ...rest,top:0 },back,r.hip,B,true,swing);
        r.armF.projection = {idle:1,open:0,raised:0,paired:0,sway:r.armF.sway,behind:true};
      }
      return {p:r,key,x:0,center:v.world(a.contact.center),owner:own,grip:close,linked,
        reach:len(sub(a.w,shoulder))/(210*B.arm)};
    }

    function sample(seconds) {
      const fps = a.clip.options.fps;
      const t = seconds>=a.T ? a.T : Math.floor(Math.max(0,seconds)*fps+1e-7)/fps;
      const u = t/a.T, center = path(u);
      const phase = phases.findLast(([start])=>u+1e-9>=start)[1];
      const from = poseAt(giver,u,t,center), to = poseAt(receiver,u,t,center);
      // When the giver leaves first the receiver keeps the fruit. Let
      // the eyes follow the departure, then release the thank-you pose.
      if (seconds>a.T && receiver.q.clip.options.secondary !== false) {
        const elapsed=seconds-a.T, p=to.p, locks=b.clip.options.locks || [];
        if (!locks.includes('head')) {
          p.head.eye.px+=.26*smooth(elapsed,0,.36);
          p.head.eye.lid=pulse(elapsed,.38,.47,.49,.6);
          p.head.tilt+=3*Math.sin(2.6*elapsed)*Math.exp(-elapsed);
        }
        if (!locks.includes('near')) {
          const w=smooth(elapsed,.16,1.18);
          p.armN=mixP(p.armN,fit(receiver.C,POSES.stand).armN,w);
          p.armN.projection={idle:w,open:0,paired:0,raised:0,sway:0};
        }
      }
      return {t,phase,center,owner:from.owner?giver.id:receiver.id,from,to};
    }
    function paint(frame) {
      const prev = [SK, SKD, L], [cx,cy] = frame.center;
      const radius = GRIP_PROFILE.orange.radius*hand;
      g.save();
      try {
        L = 5.5*hand;
        place(cx,cy,0,hand*a.dir,hand,()=>HELD.orange());
        g.clip(ell(cx,cy,radius+1.8*hand,radius+1.8*hand));
        for (const [v,h] of [[giver,frame.from],[receiver,frame.to]]) {
          const arm = h.p[h.key];
          SK = v.C.skin.c; SKD = v.C.skin.d;
          place(v.q.x,0,0,v.scale*v.q.dir,v.scale,()=>{
            L = 5.5;
            contactHand(arm.w,arm.abs*RAD,v.B.hand,null,null,{...arm.contact,frontOnly:true});
          });
        }
      } finally { g.restore(); [SK,SKD,L] = prev; }
    }
    const reachable = () => [0,.32,.47,.53,.58,.78,1].every(u=>{
      const frame = sample(u*a.T);
      return Math.max(frame.from.reach,frame.to.reach)<=1.01;
    });
    if (nearOffer && !reachable()) nearOffer = false;
    if (!nearOffer && !reachable()) throw Error('The shared grip is out of reach. Move the actors closer.');
    return {sample,paint,start:a.t,end:a.t+a.T,giver:giver.id,receiver:receiver.id};
  }
  function bind(f, bad) {
    const pairs=[];
    for (const actor of f.actors) for (const q of actor.parts || []) {
      if (!q.pair || q.pair.giver!==actor.id) continue;
      const target = f.actors.find(a=>a.id===q.pair.receiver);
      const b = target.parts.find(p=>p.pair===q.pair);
      if (!b || Math.abs(q.t-b.t)>.001) {
        bad(q.pair.line,'Both actors must be available at the start of the transfer');
        continue;
      }
      try {
        const pair = plan(participant(actor,q),participant(target,b));
        q.transfer = b.transfer = pair;
        q.role='from'; b.role='to';
        pair.until = Math.min(...[actor,target].map(a=>a.parts.find(c=>c.t>q.t)?.t ?? Infinity));
        pairs.push(pair);
      } catch(e) { bad(q.pair.line,e.message); }
    }
    return pairs;
  }
  function sampleAll(pairs,t) {
    return pairs.filter(p=>p.start<=t && t<p.until).map(pair=>({pair,frame:pair.sample(t-pair.start)}));
  }
  function report(pairs,t) {
    return sampleAll(pairs,t).map(({pair,frame})=>{
      const {phase,center,owner,from,to}=frame;
      const grasp = h=>({arm:h.key,center:h.center,grip:h.grip,linked:h.linked,reach:h.reach,draws:!h.p[h.key].contact.hideItem});
      return {item:'orange',giver:pair.giver,receiver:pair.receiver,phase,center,owner,from:grasp(from),to:grasp(to)};
    });
  }
  return {prepare,bind,sampleAll,report};
})();

// ---- src-cartoon/25-cup.js ----
// A stationary support in actor coordinates for a standing drink cue.
// The cup changes parent only while the grip is at the support.
const MotionCup = (() => {
  function position(p,B,home,u,locks=[]) {
    const a=p.armF, c=a.contact, edge=Math.min(u,1-u);
    const ramp=(lo,hi)=>E.io(clamp((edge-lo)/(hi-lo)));
    const lift=ramp(.18,.265), close=ramp(.105,.14);
    const offset=37*B.arm;
    const dock=p.dock={x:home[0],y:home[1]+offset,held:edge>=.14};
    if (lift<1) {
      const shift=[(dock.x-c.center[0])*(1-lift),(dock.y-c.center[1])*(1-lift)];
      const move=v=>[v[0]+shift[0],v[1]+shift[1]];
      a.w=move(a.w);
      c.center=move(c.center);
      c.rim=move(c.rim);
      c.pads=c.pads.map(move);
    }
    if (!dock.held) {
      const reach=ramp(.01,.14);
      const s=p.rig.armF;
      const start=[s[0]+32*B.arm,s[1]+188*B.arm];
      a.w=mix(start,a.w,reach);
      const arc=Math.sin(Math.PI*reach);
      a.w[0]-=25*B.arm*arc;
      a.w[1]-=42*B.arm*arc;
      a.abs=lerp(76,a.abs,ramp(.012,.118));
      a.aw=1;
      // Open the same hand that will grip the cup. The independent cup
      // stays on the stand until the last pad has landed.
      c.hideItem=true;
      c.amount=close;
      c.gap=null;
      const tips=[[46,-24],[96,-9],[99,1],[91,10],[78,16]];
      c.chains=c.chains.map(([base,mid,tip],i)=>{
        const end=mix(tips[i],tip,close);
        const joint=mix(mix(base,end,.5),mid,close);
        return [base,[...joint,mid[2]],[...end,tip[2]]];
      });
    }
    if (close<1 && p.head.eye && !locks.includes('head')) {
      p.head.eye.px=lerp(.58,p.head.eye.px,close);
      p.head.eye.py=lerp(.58,p.head.eye.py,close);
    }
  }
  function paint(p,B) {
    const {x,y,held}=p.dock, top=y+4*B.hand;
    const scale=B.scale*(p.size||1);
    place(p.x,p.y,0,p.flip?-scale:scale,scale,()=>{
      const w=48*B.hand;
      fill(ell(x,0,w*1.35,11),'rgba(48,60,36,.22)');
      shape(poly([[x-18,top],[x+18,top],[x+25,-28],[x+44,-15],[x+44,0],
        [x-44,0],[x-44,-15],[x-25,-28]]),'#995534');
      shape(poly([[x-w*.55,top],[x+w,top],[x+w,top+19],[x-w*.55,top+19]]),'#d0904c');
      line(curve([[x-6,top+25],[x-10,-32]]),5,'#c88049');
      if (!held) place(x,y,0,B.hand,B.hand,()=>HELD.cup());
    });
  }
  return {position,paint};
})();

const API = { film: film_, motion: MotionLab, check: checkPerson, add: (name, C) => { const m = checkPerson(name, C); if (m.length) throw Error(m.join('\n')); CAST[name] = C; },
  people: () => Object.fromEntries(Object.entries(CAST).map(([n, C]) => [n, C.title])), config: n => CAST[n], animals: () => Object.keys(BEASTS), places: () => Object.keys(PLACES), actions: () => [...OTHERS, ...ACTIONS()], faces: () => Object.keys(FACES), walks: () => Object.keys(GAIT), runs: () => Object.keys(RUNS), things: () => Object.keys(HELD),
  // everything a hand-made shot or a new part needs
  kit: { MotionCloth, MotionExpression, MotionAct, MotionRig, MotionStride, CAST, HAIRS, TOPS, MARKS, BEARDS, EARS, HEADS, LOWERS, UPPERS, EXTRAS, HELD, POSES, FACES, GAIT, RUNS, H, V, E, INK, SHIVA, EPIC, BEASTS, PLACES, PKIT, addPlace, scenery, act, go, show, live, liveParts, liveTime, beast, armed, pullPose, speak, SPEAK, rank, stamp, person, props, fit, pose, face, walkPose, planWalk, checkGait, blob, tube, ell, poly, curve, shape, fill, line, ink, inside, place, mix, lerp, clamp, on: ctx => { g = ctx; L = 5.5; } } };
root.CharCartoon = API; if (typeof module === 'object' && module.exports) module.exports = API;
})(typeof globalThis !== 'undefined' ? globalThis : self);
