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
    const frame = q.clip.sample(u), at = q.x + q.dir * frame.x * (o.size || 1);
    // Keep the previous view on the cut, even if the next clip turns to
    // profile. Both poses are fitted. Preserve the new stride's contacts.
    const from = parts[i - 1], blend = Math.min(.22, .14 * q.T);
    if (from?.what === 'motion' && u < blend && from.clip.rest === q.clip.rest) {
      const old = from.clip.sample(from.T).p;
      const e = E.io(u / blend), next = frame.p;
      frame.p = mixP(old, next, e);
      if (q.clip.travel) {
        frame.p.legN = next.legN;
        frame.p.legF = next.legF;
      }
    }
    const p = o.add ? o.add(frame.p, t) : frame.p;
    show(C, p, { ...base, x: at });
    return { ...frame, x: at, part: q };
  }
  if (q.what === 'go') { const w = walkPose(C, q.P, u, q); let p = w.p; if (u < .36 && !q.prev.feet) { const e = E.io(u / .36), a = was(); p = { ...mixP(a, p, e), legN: p.legN, legF: p.legF }; } if ((t + .2 + (o.ph || 0) + 290) % 2.9 < .11 && p.head.eye.shut < .5) p.head = V(p.head, { eye: { shut: 1 } }); if (o.add) p = o.add(p, t); const at = q.x + q.dir * w.x * (o.size || 1); show(C, p, { ...base, x: at }); return { ...w, x: at, part: q }; }
  if (q.what === 'turn') { const a = was(), mood = h => ({ eye: { ...EYE, ...h.eye, px: 0, py: 0 }, brow: h.brow, mouth: h.mouth, tears: h.tears || 0 }), had = mood(a.head), nf = q.wear || (gaitOf(C, q.next).face), gets = nf ? mood(face(nf).head) : mood(POSES.stand.head), half = u < .32, half0 = d => V(POSES.stand, { hip: [0, -372], neck: [2 * d, -636], head: { yaw: -.6 * d }, legN: { a: [-48, -65], foot: { w: d > 0 ? .92 : .8 } }, legF: { a: [48, -65], foot: { w: d > 0 ? .8 : .92 } } }), look = V(half0(1), { head: had }), mir = V(half0(-1), { head: had }), step = (p, v) => { const k = Math.sin(Math.PI * clamp(v / .28)), n = half ? 'legN' : 'legF'; p[n] = { ...p[n], a: [p[n].a[0], p[n].a[1] - 20 * k], k: undefined }; const m = half ? 'legF' : 'legN'; p[m] = { ...p[m], k: undefined }; p.hip = [p.hip[0] + (half ? 5 : -5) * k, p.hip[1]]; p.neck = [p.neck[0] + (half ? 7 : -7) * k, p.neck[1]]; return p; }; act(C, half ? [[0, a], [0, look, .3, 'io']] : [[0, mir], [0, V(POSES.stand, { head: gets }), .3, 'io']], half ? u : u - .32, { ...base, add: step, ones: 1, x: q.x, flip: half ? q.dir < 0 : q.dir > 0 }); return { x: q.x, part: q }; }
  const nm = Array.isArray(q.pose) ? q.pose[0] : q.pose, add = nm === 'wave' ? (p, v) => { const k = E.io(clamp((v - .3) / .2)) * osc(v - .3, 2.1, 1), a = p.armF.w[1] < p.armN.w[1] ? 'armF' : 'armN'; p[a] = { ...p[a], w: [p[a].w[0] + 15 * k, p[a].w[1]], turn: p[a].turn + 9 * k, abs: p[a].abs + 9 * k }; return o.add ? o.add(p, v) : p; } : o.add;
  act(C, [[0, was()], [0, q.pose, q.move, 'io']], u, { ...base, add, ones: 1, x: q.x }); return { x: q.x, part: q }; }
