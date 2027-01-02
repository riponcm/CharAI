/*! CharAI painted people | https://github.com/riponcm/CharAI
 * Copyright 2026 riponcm and the CharAI contributors | code: Apache License 2.0, people: CC BY 4.0
 * Apps that include this file must keep this notice. */
/* An add-on: load char.js first. Built by tools/painted-build.cjs from src/painted/. */
(function (root) {
if (!root.CharStage && typeof require === 'function') require('./char.js');
if (!root.CharStage) throw Error('char-painted.js needs char.js: load char.js first');
const CharStage = root.CharStage, CharPerform = root.CharPerform;
// the extra actions (src/actions/*.js), kept to ourselves: a film page that uses CharActions is left as it was
const HAD = root.CharActions; root.CharActions = {};
;(function (g) { (g.CharActions = g.CharActions || {}).armscrossed = {
  channel: 'arms', depth: { cross: 1 }, doc: 'cross the arms and hold', contact: true, hold: 2, release: 0.5,
  keys: [
    { t: 0.3, armNear: [30, 90, 0], armFar: [30, 90, 0], lean: -3 },
    { t: 0.7, handNear: ['chest', 0.28, -0.12], handFar: ['chest', 0.0, -0.02], hands: 'fist', lean: -3, head: -3, bob: -0.01 },
    { t: 0.9, hold: true },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) {
  const k = (x, tilt, crouch, aN, eN, aF, eF) => ({ x, tilt, twist: -0.7 * tilt, crouch, lean: -2, head: -3,
    armNear: [aN - 360, eN, 0], armFar: [aF, eF, 0], footNear: [0.25, 0, 0], footFar: [-0.18, 0, 0] });
  const beats = [k(0.13, -9, 0.2, 190, 14, 152, 14), k(-0.1, 10, 0.25, 200, 10, 128, 22),
    k(0.11, -8, 0.19, 192, 18, 148, 16), k(-0.11, 11, 0.27, 200, 8, 124, 20)];
  const mid = k(0.01, 0, 0.02, 196, 12, 138, 16);
  const key = i => i % 2 ? beats[(i - 1) / 2 % 4] : mid;
  const make = shift => Array.from({ length: 16 }, (_, i) => {
    const k = Object.assign({ t: 0.25 + 0.25 * i, hands: 'open' }, key(i < 3 ? i : i + shift));
    if (i === 0) Object.assign(k, { footNear: [0.19, 0.14, 8], footFar: [-0.018, 0, 0], armNear: [-48, 34, 0], armFar: [40, 40, 0] });
    if (i === 1) Object.assign(k, { footFar: [-0.018, 0, 0], armNear: [-112, 22, 0], armFar: [98, 24, 0] });
    if (i === 2) k.footFar = [-0.13, 0.14, 8];
    return k;
  });
  const keys = make(0), other = make(2);
  [[4.25, 268, 12, 80, 6], [4.5, 328, 10, 28, 8]].forEach(([t, aN, eN, aF, eF]) => [keys, other].forEach(a => a.push(Object.assign(k(0, 0, 0.08, aN, eN, aF, eF), { t, hands: 'relaxed' }))));
  (g.CharActions = g.CharActions || {}).armsup = {
    channel: 'body', tempo: 'fixed', vary: 1, cane: 'down',   // every body on the same beat, each actor in its own way
    doc: 'hands in the air, swaying left and right (for = 4, 8, 12 seconds)', face: 'happy', depth: { out: 1, keep: true },
    args: { times: 1, for: 0 }, anticipation: 0, loop: [1.5, 3.5], back: 0.1, keys, other };
})(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).backaway = {
  channel: 'body', doc: 'slow frightened steps backwards, facing forward', face: 'scared', planted: 'none', travel: -1.2, anticipation: 0.5,
  keys: [
    { t: 0.3, x: -0.1, lean: -8, head: -4, crouch: 0.06, footNear: [-0.35, 0.18, 0], armNear: [35, 45, 0], armFar: [30, 50, 0], hands: 'open' },
    { t: 0.6, x: -0.3, lean: -10, crouch: 0.1, footNear: [-0.45, 0, 0] },
    { t: 0.9, x: -0.55, lean: -8, crouch: 0.06, footFar: [-0.65, 0.18, 0] },
    { t: 1.2, x: -0.8, lean: -10, crouch: 0.1, footFar: [-0.7, 0, 0] },
    { t: 1.5, x: -1.05, lean: -8, crouch: 0.06, footNear: [-0.95, 0.18, 0] },
    { t: 1.8, x: -1.2, lean: -8, crouch: 0.08, footNear: [-1.0, 0, 0], hold: true },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).beckon = {
  channel: 'arms', doc: 'come here: palm up, repeated curl of the fingers (times = curls)', args: { times: 3, for: 0 }, loop: [0.5, 0.86], hold: 0.15, release: 0.45, face: 'happy',
  keys: [
    { t: 0.3, armNear: [72, 38, 5], hands: 'cup', head: -4, lean: -1, turn: 0.15 },
    { t: 0.5, armNear: [76, 30, 12], hands: 'cup', lean: -2, head: -5 },
    { t: 0.68, armNear: [70, 52, -28], hands: 'curl', lean: 1, head: 0 },
    { t: 0.86, armNear: [76, 30, 12], hands: 'cup', lean: -2, head: -5 },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).bless = {
  channel: 'arms', depth: { bless: 1 }, doc: 'bless: the near hand raised, palm to the viewer, held (for = seconds)', args: { for: 1.6 }, release: 0.5, loop: [0.75, 1.75],
  keys: [
    { t: 0.5, armNear: [62, 104, 0], hands: { near: 'open' }, head: 2 },
    { t: 0.75, armNear: [60, 106, 0], head: 4 },
    { t: 1.25, armNear: [60, 105, 0], head: 6 },
    { t: 1.75, armNear: [60, 106, 0], head: 4 },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).bow = {
  channel: 'body', doc: 'bow from the waist (deep = 0.5 small nod of a bow .. 1.5 very deep)', args: { deep: 1 },
  keys: [
    { t: 0.4, lean: a => 38 * a.deep, bend: a => 14 * a.deep, head: 12, neck: 6, x: -0.04, armNear: [-4, 8, 0], armFar: [-6, 10, 0] },
    { t: 1.0, lean: a => 40 * a.deep, hold: true },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).carry = {
  channel: 'body', doc: 'hold a heavy load in both arms in front and keep holding', end: 'hold', face: 'scared',
  keys: [
    { t: 0.5, lean: 18, crouch: 0.25, bend: 8, handNear: ['ground', 0, 0], handFar: ['ground', 0, 0], hands: 'grip' },
    { t: 1.2, lean: -14, crouch: 0.15, bend: -6, head: -4, handNear: ['belly', 0.4, 0.05], handFar: ['belly', 0.4, 0.05], mouth: 'grit', hold: true },
    { t: 1.5, lean: -20, crouch: 0.12, bend: -8, head: 2, chest: 1.03 },
    { t: 1.9, lean: -17, crouch: 0.14, hold: true },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).checkwatch = {
  channel: 'arms', doc: 'raise the wrist and look down at it', hold: 1, release: 0.4,
  keys: [
    { t: 0.3, armNear: [30, 90, 0], lean: -1 },
    { t: 0.7, handNear: ['chest', 0.35, 0.2], hands: 'relaxed', head: 20, lean: 4 },
    { t: 0.9, hold: true },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).clap = {
  channel: 'arms', contact: true, doc: 'clap: the hands open and meet in front of the chest (times = claps, or for = seconds; beat = seconds per clap)', args: { times: 4, for: 0, beat: 0.34 }, loop: a => [0.3, 0.3 + Math.max(0.2, Math.min(1.5, +a.beat || 0.34))], release: 0.35, face: 'happy',
  depth: (t, a, len) => { const b = Math.max(0.2, Math.min(1.5, +a.beat || 0.34)), span = Math.max(b, len - 0.65), n = Math.max(1, Math.round(span / b)), q = Math.max(0, Math.min(n, (t - 0.3) / span * n)); return { clap: 1, apart: Math.pow(0.5 - 0.5 * Math.cos(2 * Math.PI * (t < 0.3 ? 0.5 : q + 0.5)), 0.85) * (a.deep || 1) }; },
  keys: [0, 0.5, 1].map(q => ({ t: a => 0.3 + q * Math.max(0.2, Math.min(1.5, +a.beat || 0.34)), handNear: ['chest', q === 0.5 ? 0.32 : 0.35, q === 0.5 ? 0.02 : 0.12], handFar: ['chest', q === 0.5 ? 0.32 : 0.3, q === 0.5 ? 0 : -0.08], hands: 'open' })) }; })(typeof self !== 'undefined' ? self : this);
;(function (g) {
  const N = a => Math.min(5, Math.max(1, Math.round(+a.n || 1)));
  const B = 0.46, T0 = 0.55;                     // seconds per count, first count
  const UP = [42, 108, 10], DN = [36, 116, -8];          // near arm (raw angles, so a short-armed body bends the elbow too): pop / cocked
  const TAP = [50, 98, 30], OFF = [30, 112, 5];          // far arm: index on the new finger / back
  const keys = [{ t: 0.32, armNear: DN, armFar: OFF, hands: { near: 'fist', far: 'relaxed' }, head: 2 }];
  for (let i = 1; i <= 5; i++) {
    const t = T0 + (i - 1) * B, on = a => i <= N(a), after = a => i > N(a);
    keys.push({ t, armNear: UP, armFar: a => (on(a) ? TAP : OFF),
      hands: a => ({ near: 'count' + Math.min(i, N(a)), far: on(a) ? 'point' : 'relaxed' }),
      head: a => (on(a) ? 9 : 5), lean: a => (on(a) ? 1.5 : 0.5), hold: a => i >= N(a) });
    if (i < 5) keys.push({ t: t + 0.24, armNear: a => (i < N(a) ? DN : UP),
      armFar: OFF, hands: a => ({ near: 'count' + Math.min(i, N(a)), far: i < N(a) ? 'point' : 'relaxed' }),
      head: a => (i < N(a) ? 3 : 5), lean: a => (i < N(a) ? 0 : 0.5), hold: a => i >= N(a) });
  }
  (g.CharActions = g.CharActions || {}).count = {
    channel: 'arms', doc: 'count on the fingers, one finger per beat (n = 1..5)', args: { n: 3 }, hold: 0.3, release: 0.5,
    keys };
})(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).cower = {
  channel: 'body', doc: 'shrink down, arms over the head', face: 'scared', end: 'hold', settle: 0.4, anticipation: 0.3,
  keys: [
    { t: 0.15, lean: -10, crouch: 0.05, head: -6, rise: 0.2, armNear: [70, 70, 0], armFar: [65, 70, 0], hands: 'open' },
    { t: 0.5, lean: 26, bend: 20, head: 20, crouch: 0.55, turn: -0.4, armNear: [85, 135, 0], armFar: [80, 135, 0], hands: 'fist', rise: 0, hold: true },
    { t: 0.9, lean: 28, crouch: 0.6, squash: [1.02, 0.97], hold: true },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).cry = {
  channel: 'body', depth: { in: 1 }, doc: 'cry into both hands, shoulders shaking', face: 'sad', end: 'hold', loop: [0.9, 1.2],
  keys: [
    { t: 0.5, lean: 10, bend: 14, head: 18, crouch: 0.06, handNear: ['eye', 0.1, 0], handFar: ['eye', 0.1, 0], hands: 'open' },
    { t: 0.9, lean: 16, bend: 22, head: 28, neck: 10, crouch: 0.1, handNear: 'eye', handFar: 'eye', hold: true },
    { t: 1.05, lean: 16, bend: 26, head: 30, crouch: 0.14, handNear: 'eye', handFar: 'eye' },
    { t: 1.2, lean: 16, bend: 22, head: 28, crouch: 0.1, handNear: 'eye', handFar: 'eye' },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) {
  const O = 0.27, NI = 0.01, F = -0.17, FI = 0.08;   // near / far foot: stepped out, or touching in
  const B = (x, tilt, crouch, near, far, aN, aF) => ({ x, tilt, twist: -0.9 * tilt, crouch, lean: 4, head: 3, footNear: near, footFar: far, armNear: aN, armFar: aF });
  const U = (x, tilt, near, far, aN, aF) => ({ x, tilt, twist: -0.9 * tilt, crouch: 0, lean: 1, head: -1, footNear: near, footFar: far, armNear: aN, armFar: aF });
  const beats = [
    B(0.12, -9, 0.17, [O, 0, 0], [F, 0, 0], [-55, 48, 0], [58, 60, 0]),
    B(0.17, -8, 0.2, [O, 0, 0], [FI, 0, -18], [50, 50, 0], [-56, 46, 0]),
    B(-0.03, 9, 0.17, [O, 0, 0], [F, 0, 0], [48, 50, 0], [-52, 50, 0]),
    B(-0.08, 9, 0.21, [NI, 0, -18], [F, 0, 0], [-60, 46, 0], [64, 60, 0]),
  ];
  const halves = [   // half way to beat 1, 2, 3, 4: a foot in the air
    U(-0.08, 6, [0.13, 0.2, 10], [F, 0, 0], [-58, 52, 0], [58, 62, 0]),
    U(0.15, -8, [O, 0, 0], [-0.05, 0.19, 12], [6, 56, 0], [2, 52, 0]),
    U(0.07, -3, [O, 0, 0], [-0.05, 0.2, 12], [50, 50, 0], [-54, 48, 0]),
    U(-0.09, 7, [0.14, 0.2, 10], [F, 0, 0], [2, 54, 0], [8, 56, 0]),
  ];
  const key = i => i % 2 ? beats[(i - 1) / 2 % 4] : halves[i / 2 % 4];
  const keys = Array.from({ length: 16 }, (_, i) => {
    const k = Object.assign({ t: 0.25 + 0.25 * i, hands: 'relaxed' }, key(i));
    if (i === 0) Object.assign(k, { footNear: [0.19, 0.14, 8], footFar: [-0.018, 0, 0] });
    if (i === 1) k.footFar = [-0.018, 0, 0];
    if (i === 2) k.footFar = [-0.13, 0.14, 8];
    return k;
  });
  const other = keys.map((_, i) => Object.assign({ t: 0.25 + 0.25 * i, hands: 'relaxed' }, key(i + 4),
    i < 2 ? { footNear: [0.02, 0, 0] } : {}, i === 0 ? { footFar: [-0.13, 0.14, 8] } : {}));
  (g.CharActions = g.CharActions || {}).dance = {
    channel: 'body', tempo: 'fixed', vary: 1, cane: 'down',   // every body on the same beat, each actor in its own way
    doc: 'dance: a step-touch groove (for = 4, 8, 12 seconds)', face: 'happy', planted: 'none', depth: { out: 0.7 },
    args: { times: 1, for: 0 }, anticipation: 0, loop: [1.5, 3.5], keys, other };
})(typeof self !== 'undefined' ? self : this);
;(function (g) {
  const k = (x, tilt, crouch, armFar, more) => Object.assign({ x, tilt, twist: -0.9 * tilt, crouch, armFar, handNear: 'hip',
    footNear: [0.26, 0, 0], footFar: [-0.18, 0, 0] }, more);
  const up = (a, c) => k(0.15, -10, c, a, { lean: -3, head: -5 }), low = (a, c) => k(-0.09, 10, c, a, { lean: 10, head: 7 });
  const beats = [up([150, 8, 0], 0.12), low([28, 30, 0], 0.27), up([156, 6, 0], 0.13), low([20, 34, 0], 0.3)];
  const mid = (x, tilt, a) => k(x, tilt, 0.02, a, { lean: 3, head: 0 });
  const halves = [mid(0.02, -1, [58, 58, 0]), mid(0.04, -2, [70, 56, 0]), mid(0.02, 0, [62, 62, 0]), mid(0.04, -2, [72, 54, 0])];
  const key = i => i % 2 ? beats[(i - 1) / 2 % 4] : halves[i / 2 % 4];
  const keys = Array.from({ length: 16 }, (_, i) => {
    const k = Object.assign({ t: 0.25 + 0.25 * i, hands: { near: 'relaxed', far: 'point' } }, key(i)), a = k.armFar;
    k.cane = { handNear: undefined, armNear: [-a[0], a[1], 0], hands: { near: 'point' } };   // the other hand is on a walking stick
    if (i === 0) Object.assign(k, { footNear: [0.19, 0.14, 8], footFar: [-0.018, 0, 0] });
    if (i === 1) k.footFar = [-0.018, 0, 0];
    if (i === 2) k.footFar = [-0.13, 0.14, 8];
    return k;
  });
  (g.CharActions = g.CharActions || {}).disco = {
    channel: 'body', tempo: 'fixed', vary: 1, cane: 'down',   // every body on the same beat, each actor in its own way
    doc: 'disco point: up and across, hand on hip (for = 4, 8, 12 seconds)', face: 'happy', depth: { out: 1 },
    args: { times: 1, for: 0 }, anticipation: 0, loop: [1.5, 3.5], keys };
})(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).dismiss = {
  channel: 'arms', doc: 'a dismissive backhand flick: wave the idea away', args: {}, hold: 0.05, release: 0.4, settle: 1.2,
  keys: [
    { t: 0.2, armNear: [38, 122, 55], hands: 'curl', head: 4, turn: 0.15, lean: 1 },
    { t: 0.34, armNear: [78, 34, -55], hands: 'open', head: -6, turn: -0.45, lean: -3 },
    { t: 0.62, armNear: [30, 22, -20], hands: 'relaxed', head: -4, turn: -0.3, lean: -2, hold: true },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) {
  const P = 0.62, sm = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  (g.CharActions = g.CharActions || {}).dribble = {
    channel: 'arms', contact: true, doc: 'dribble the basketball in wear.hold with the near hand (for = seconds; also while walking or running)', args: { for: 3 }, release: 0.4, loop: [0.4, 1.64], face: 'determined',
    depth: (t, a, len) => { const u = t / P, n = Math.max(1, Math.round((len - 0.3) / P)); return { drib: { p: u < n ? u % 1 : 0, n: Math.floor(u), w: sm(t / 0.25) * (1 - sm((t - len + 0.3) / 0.3)) } }; },
    keys: [{ t: 0.4, lean: 7, head: -4, armNear: [30, 60, 0] }, { t: 0.71, lean: 8.5, head: -3 }, { t: 1.02, lean: 7, head: -4 }, { t: 1.33, lean: 8.5, head: -3 }, { t: 1.64, lean: 7, head: -4, armNear: [30, 60, 0] }] };
})(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).examine = {
  channel: 'arms', doc: 'bring the pinched thing to the eyes and turn it over (for = seconds; after hold(prop, quick=1))', args: { times: 1, for: 0 }, loop: [0.7, 1.4], hold: 0.25, release: 0.5, face: 'surprised',
  keys: [
    { t: 0.3, handNear: ['chest', 0.6, 0.45], wristNear: 25, handFar: ['chest', 0.42, 0.02], hands: { near: 'pinch', far: 'cup' }, head: 8, neck: 4 },
    { t: 0.7, handNear: ['eye', 0.56, -0.3], wristNear: -20, handFar: ['chest', 0.4, 0.06], head: 14, neck: 8, lean: 3 },
    { t: 1.05, handNear: ['eye', 0.6, -0.26], wristNear: 40, handFar: ['chest', 0.42, 0.04], head: 6, neck: 6, lean: 2, turn: 0.15 },
    { t: 1.4, handNear: ['eye', 0.56, -0.3], wristNear: -20, handFar: ['chest', 0.4, 0.06], head: 14, neck: 8, lean: 3 },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) {
  const R = b => Math.max(0.45, Math.min(1, (((b && b.heads) || 7) - 2) / 5));
  const C = (dx, dy) => (a, b) => ['chest', dx * R(b), dy * R(b)];
  (g.CharActions = g.CharActions || {}).explain = {
  channel: 'arms', depth: { out: 0.6 }, doc: 'explain an idea with both hands (offer, size, set down, turn over; for = seconds)', args: { times: 1, for: 0 }, loop: [0.4, 2.3], hold: 0.2, release: 0.55,
  keys: [
    { t: 0.4, handNear: C(0.72, -0.12), handFar: C(0.6, -0.1), hands: 'cup', head: 3, lean: 1 },
    { t: 0.9, handNear: C(0.68, 0.28), handFar: C(0.64, -0.32), hands: { near: 'flat', far: 'cup' }, wristNear: 6, head: -4, lean: -1 },
    { t: 1.2, handNear: C(0.7, 0.32), handFar: C(0.66, -0.36), head: -3, hold: true },
    { t: 1.55, handNear: C(0.72, -0.24), handFar: C(0.58, -0.22), hands: 'flat', head: 9, lean: 3 },
    { t: 1.95, handNear: C(0.76, 0.0), handFar: C(0.52, -0.16), wristNear: 25, hands: { near: 'cup', far: 'relaxed' }, head: 2, turn: 0.15 },
    { t: 2.3, handNear: C(0.72, -0.12), handFar: C(0.6, -0.1), hands: 'cup', head: 3, lean: 1 },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).facepalm = {
  channel: 'arms', depth: { in: 1 }, doc: 'hand slaps onto the face, head drops', contact: true, hold: 1.2, release: 0.5, face: 'sad',
  keys: [
    { t: 0.3, armNear: [40, 100, 0], head: -3, lean: -3 },
    { t: 0.5, handNear: ['eye', 0.02, 0.0], hands: 'open', head: 10, lean: 4 },
    { t: 0.62, handNear: ['eye', -0.02, -0.02], head: 20, lean: 8 },
    { t: 0.9, hold: true },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).fistpump = {
  channel: 'body', depth: { off: 1 }, doc: 'yes! a fist pump', face: 'happy', anticipation: 0.8,
  keys: [
    { t: 0.22, lean: 10, crouch: 0.2, armNear: [-15, 70, 0], armFar: [-10, 50, 0], hands: 'fist' },
    { t: 0.4, lean: -8, crouch: 0, rise: 0.5, armNear: [165, 15, 0], armFar: [15, 50, 0], head: -10, mouth: 'open' },
    { t: 0.52, hold: true },
    { t: 0.68, lean: 8, crouch: 0.12, rise: 0, armNear: [60, 120, 0], head: 4, mouth: null },
    { t: 0.85, lean: -6, rise: 0.3, armNear: [155, 25, 0], head: -8, mouth: 'open' },
    { t: 1.0, hold: true },
    { t: 1.25, lean: 4, rise: 0, crouch: 0.08, armNear: [45, 100, 0], mouth: null },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).gasp = {
  channel: 'body', doc: 'a sharp startle: hands up, body back', face: 'scared', contact: true, anticipation: 0.3, settle: 1.3,
  keys: [
    { t: 0.12, lean: -7, bend: -5, head: 2, crouch: 0.08, chest: 1.06, handNear: ['chin', 0.3, -0.16], handFar: ['chin', 0.3, -0.24], hands: 'open', mouth: 'o' },
    { t: 0.22, lean: -8, head: 3, squash: [0.99, 1.02], handNear: ['chin', 0.3, -0.16], handFar: ['chin', 0.3, -0.24], hold: true },
    { t: 0.9, handNear: ['chin', 0.3, -0.16], handFar: ['chin', 0.3, -0.24], hold: true },
    { t: 1.3, lean: -4, crouch: 0.03, squash: [1, 1], mouth: null },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).getup = {
  channel: 'body', doc: 'get up from lying on the ground (after liedown)', planted: 'none', anticipation: 0,
  keys: [
    { t: 0.35, pose: 'lie', hold: true },
    { t: 1.0, pose: 'sit', lean: 10, handNear: ['ground', -0.6, 0] },
    { t: 1.7, pose: 'squat', handNear: 'ground' },
    { t: 2.4, stand: true },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).give = {
  pair: true, doc: 'hand a held prop to the partner', gap: 0.5, args: { prop: '' },
  a: {
    low: { pose: 'heels', lean: 22 },
    keys: [
      { t: 0.4, lean: 5, handNear: 'partner.hand', hands: 'grip' },
      { t: 0.7, lean: 6, handNear: 'partner.hand', give: true },
      { t: 0.85, lean: 4, handNear: 'partner.hand', hands: 'open' },
      { t: 1.3, pose: 'stand', hands: 'relaxed' },
    ] },
  b: {
    low: { pose: 'heels', lean: 22 },
    keys: [
      { t: 0.45, lean: 4, handNear: 'partner.hand', hands: 'open' },
      { t: 0.7, lean: 5, handNear: 'partner.hand', hands: 'grip', take: true },
      { t: 0.9, lean: 2, handNear: 'partner.hand' },
      { t: 1.3, pose: 'stand' },
    ] },
  v2: {
    face: 0.45, arms: 0.84, release: 1.05, kneel: 0.3,
    a: {
      low: { pose: a => a.drop > 0.75 ? 'heels:' + Math.max(0.24, Math.min(0.5, 1.3 - a.drop)) : undefined, crouch: a => a.drop > 0.75 ? undefined : 0.5 * a.drop, lean: a => a.drop > 0.75 ? 8 : 6 + 12 * a.drop },
      face: [{ from: 0.2, to: 1.8, smile: 0.9, browH: 0.4, mouth: 'smile' }],
      keys: [
        { t: 0.5, lean: 5, head: 2, handNear: 'partner.pass', hands: { near: 'open', far: 'relaxed' } },
        { t: 0.8, lean: 6, head: 4, handNear: 'partner.pass', give: true },
        { t: 1.1, lean: 2, armNear: [34, 46, 0] },
        { t: 1.5, pose: 'stand', hands: 'relaxed' },
      ] },
    b: {
      low: { pose: a => a.drop > 0.75 ? 'heels:' + Math.max(0.24, Math.min(0.5, 1.3 - a.drop)) : undefined, crouch: a => a.drop > 0.75 ? undefined : 0.5 * a.drop, lean: a => a.drop > 0.75 ? 8 : 6 + 12 * a.drop },
      face: [{ from: 0.4, to: 2, smile: 1, browH: 0.7, mouth: 'open', eye: 'happy' }],
      keys: [
        { t: 0.42, lean: 2, armNear: [30, 58, 0], hands: 'open' },
        { t: 0.72, lean: 4, handNear: 'partner.pass', hands: 'open' },
        { t: 0.8, lean: 4, handNear: 'partner.pass', take: true },
        { t: 0.95, lean: 3, handNear: 'partner.pass' },
        { t: 1.2, lean: 0, head: 6, armNear: [25, 75, -6] },
        { t: 1.5, pose: 'stand', armNear: [25, 75, -6] },
      ] },
  },
}; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).handshake = {
  pair: true, doc: 'step up and shake hands: three pumps, let go', gap: 0.55,
  a: {
    low: { pose: 'heels', lean: 22, head: 10 },   // the partner is a child: bend down to the hand
    keys: [
      { t: 0.35, lean: 4, handNear: 'partner.hand', hands: 'open' },
      { t: 0.6, lean: 5, head: 4, handNear: 'partner.hand', hands: 'grip' },
      { t: 0.78, handNear: ['partner.hand', 0, 0.06] },
      { t: 0.96, handNear: ['partner.hand', 0, -0.05] },
      { t: 1.14, handNear: ['partner.hand', 0, 0.05] },
      { t: 1.32, handNear: ['partner.hand', 0, -0.03] },
      { t: 1.5, handNear: 'partner.hand', hands: 'open' },
      { t: 1.95, pose: 'stand', hands: 'relaxed' },
    ] },
  b: {
    low: { pose: 'heels', lean: 22, head: 10 },
    keys: [
      { t: 0.4, lean: 3, handNear: 'partner.hand', hands: 'open' },
      { t: 0.6, lean: 4, head: 4, handNear: 'partner.hand', hands: 'grip' },
      { t: 0.78, handNear: ['partner.hand', 0, 0.06] },
      { t: 0.96, handNear: ['partner.hand', 0, -0.05] },
      { t: 1.14, handNear: ['partner.hand', 0, 0.05] },
      { t: 1.32, handNear: ['partner.hand', 0, -0.03] },
      { t: 1.5, handNear: 'partner.hand', hands: 'open' },
      { t: 1.95, pose: 'stand', hands: 'relaxed' },
    ] },
  v2: {
    face: 0.45, arms: 0.84, right: true, release: 1.6, kneel: 0.3,
    a: {
      low: { pose: a => a.drop > 0.75 ? 'heels:' + Math.max(0.24, Math.min(0.5, 1.3 - a.drop)) : undefined, crouch: a => a.drop > 0.75 ? undefined : 0.5 * a.drop, lean: a => a.drop > 0.75 ? 10 : 6 + 16 * a.drop, head: -4 },
      face: [{ from: 0.2, to: 2.1, smile: 0.9, browH: 0.4, mouth: 'smile' }],
      keys: [
        { t: 0.3, lean: 0, armNear: [18, 62, 0], hands: { near: 'open', far: 'relaxed' } },
        { t: 0.6, lean: 4, head: 2, handNear: 'partner.shake' },
        { t: 0.76, head: 5, handNear: ['partner.shake', 0, 0.09] },
        { t: 0.92, head: 1, handNear: ['partner.shake', 0, -0.07] },
        { t: 1.08, head: 4, handNear: ['partner.shake', 0, 0.07] },
        { t: 1.24, head: 1, handNear: ['partner.shake', 0, -0.05] },
        { t: 1.42, lean: 3, handNear: 'partner.shake' },
        { t: 1.68, lean: 0, armNear: [16, 58, 0], hands: { near: 'open', far: 'relaxed' } },
        { t: 2.0, pose: 'stand', hands: 'relaxed' },
      ] },
    b: {
      low: { pose: a => a.drop > 0.75 ? 'heels:' + Math.max(0.24, Math.min(0.5, 1.3 - a.drop)) : undefined, crouch: a => a.drop > 0.75 ? undefined : 0.5 * a.drop, lean: a => a.drop > 0.75 ? 10 : 6 + 16 * a.drop, head: -4 },
      face: [{ from: 0.3, to: 2.2, smile: 0.9, browH: 0.4, mouth: 'smile' }],
      keys: [
        { t: 0.35, lean: 0, armNear: [16, 58, 0], hands: { near: 'open', far: 'relaxed' } },
        { t: 0.6, lean: 3, head: 2, handNear: 'partner.shake' },
        { t: 0.76, head: 4, handNear: ['partner.shake', 0, 0.09] },
        { t: 0.92, head: 1, handNear: ['partner.shake', 0, -0.07] },
        { t: 1.08, head: 5, handNear: ['partner.shake', 0, 0.07] },
        { t: 1.24, head: 1, handNear: ['partner.shake', 0, -0.05] },
        { t: 1.42, lean: 2, handNear: 'partner.shake' },
        { t: 1.7, lean: 0, armNear: [14, 54, 0], hands: { near: 'open', far: 'relaxed' } },
        { t: 2.0, pose: 'stand', hands: 'relaxed' },
      ] },
  },
}; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).handsonhips = {
  channel: 'arms', depth: { hips: 1 }, doc: 'plant both hands on the hips and hold', contact: true, hold: 2, release: 0.5, face: 'proud',
  keys: [
    { t: 0.25, armNear: [15, 50, 0], armFar: [15, 50, 0], lean: -3, bob: 0.02 },
    { t: 0.6, handNear: 'hip', handFar: 'hip', hands: 'fist', lean: -5, head: -4, twist: 12, bob: 0.015 },
    { t: 0.8, hold: true },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).hi = {
  channel: 'arms', doc: 'a quick hi with one raised hand', face: 'happy', release: 0.35, depth: { off: 1 },
  keys: [
    { t: 0.22, armNear: [135, 30, -15], hands: { near: 'open' }, head: -4, turn: 0.3 },
    { t: 0.4, armNear: [140, 15, -25] },
    { t: 0.58, armNear: [132, 40, -5] },
    { t: 0.76, armNear: [138, 20, -20], hold: true },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).highfive = {
  pair: true, doc: 'raise a hand and slap it against the partner\'s', gap: 0.6,
  a: {
    low: { pose: 'heels', lean: 30 },
    keys: [
      { t: 0.3, lean: -4, handNear: ['up', 0.1, 0], hands: 'open' },
      { t: 0.5, lean: 8, handNear: ['partner.hand', 0, 1.2], hands: 'open', squash: [1.03, 0.97] },
      { t: 0.62, lean: 6, handNear: ['partner.hand', 0, 1.2], squash: [1, 1] },
      { t: 0.95, lean: 2, armNear: [30, 30, 0] },
      { t: 1.3, pose: 'stand', hands: 'relaxed' },
    ] },
  b: {
    low: { pose: 'heels', lean: 30 },
    keys: [
      { t: 0.32, lean: -4, handNear: ['up', 0.1, 0], hands: 'open' },
      { t: 0.5, lean: 7, handNear: ['partner.hand', 0, 1.2], hands: 'open', squash: [1.03, 0.97] },
      { t: 0.62, lean: 5, handNear: ['partner.hand', 0, 1.2], squash: [1, 1] },
      { t: 0.95, lean: 2, armNear: [30, 30, 0] },
      { t: 1.3, pose: 'stand', hands: 'relaxed' },
    ] },
  v2: {
    face: 0.4, arms: 0.68, right: true, release: 0.8, kneel: 0.3,
    a: {
      low: { pose: a => a.drop > 0.75 ? 'heels:' + Math.max(0.24, Math.min(0.5, 1.3 - a.drop)) : undefined, crouch: a => a.drop > 0.75 ? undefined : 0.45 * a.drop, lean: a => a.drop > 0.75 ? 6 : 4 + 10 * a.drop },
      face: [{ from: 0.1, to: 0.45, browH: 0.5, smile: 0.8, mouth: 'smile' }, { from: 0.45, to: 1.4, smile: 1, browH: 0.8, mouth: 'open', eye: 'happy' }],
      keys: [
        { t: 0.3, lean: -5, head: -4, armNear: [74, 122, 0], hands: { near: 'open', far: 'relaxed' }, low: { armNear: [14, 130, 0] } },
        { t: 0.5, lean: 6, rise: 0.3, handNear: 'partner.five', high: { rise: 0.4 }, low: { rise: undefined } },
        { t: 0.64, lean: 5, rise: 0.3, handNear: 'partner.five', high: { rise: 0.4 }, low: { rise: undefined } },
        { t: 0.84, lean: -2, crouch: 0, armNear: [66, 84, 0] },
        { t: 1.02, armNear: [34, 88, 0] },
        { t: 1.25, pose: 'stand', hands: 'relaxed' },
      ] },
    b: {
      low: { pose: a => a.drop > 0.75 ? 'heels:' + Math.max(0.24, Math.min(0.5, 1.3 - a.drop)) : undefined, crouch: a => a.drop > 0.75 ? undefined : 0.45 * a.drop, lean: a => a.drop > 0.75 ? 6 : 4 + 10 * a.drop },
      face: [{ from: 0.15, to: 0.5, browH: 0.5, smile: 0.8, mouth: 'smile' }, { from: 0.5, to: 1.45, smile: 1, browH: 0.8, mouth: 'open', eye: 'happy' }],
      keys: [
        { t: 0.32, lean: -4, head: -4, armNear: [70, 124, 0], hands: { near: 'open', far: 'relaxed' }, low: { armNear: [14, 130, 0] } },
        { t: 0.5, lean: 5, rise: 0.3, handNear: 'partner.five', high: { rise: 0.4 }, low: { rise: undefined } },
        { t: 0.64, lean: 4, rise: 0.3, handNear: 'partner.five', high: { rise: 0.4 }, low: { rise: undefined } },
        { t: 0.86, lean: -2, crouch: 0, armNear: [62, 86, 0] },
        { t: 1.04, armNear: [32, 88, 0] },
        { t: 1.25, pose: 'stand', hands: 'relaxed' },
      ] },
  },
}; })(typeof self !== 'undefined' ? self : this);
;(function (g) {
  const knee = a => Math.max(0.24, Math.min(0.5, 1.18 - a.drop)).toFixed(2);   // how low the pelvis goes, in leg lengths
  (g.CharActions = g.CharActions || {}).hug = {
  pair: true, doc: 'walk up to someone, arms round each other, a squeeze, let go', gap: 0,
  a: {
    low: { pose: 'heels', lean: 20 },   // partner under 0.6 of my height (a child): sit back on the heels
    keys: [
      { t: 0.45, lean: 4, handNear: ['front', -0.15, 0.05], handFar: ['front', -0.15, 0.12], hands: 'open' },
      { t: 0.9, lean: 9, head: 6, handNear: 'partner.around', handFar: ['partner.around', 0, 0.1], hands: 'open' },
      { t: 1.25, lean: 14, head: 12, chest: 0.96, low: { lean: 18 }, handNear: 'partner.around', handFar: ['partner.around', 0, 0.1] },   // squeeze
      { t: 1.6, lean: 10, head: 9, chest: 1, handNear: 'partner.around', handFar: ['partner.around', 0, 0.1] },
      { t: 1.95, lean: 9, head: 6, handNear: 'partner.around', handFar: ['partner.around', 0, 0.1] },
      { t: 2.45, pose: 'stand', hands: 'relaxed' },
    ] },
  b: {
    low: { pose: 'heels', lean: 12 },
    keys: [
      { t: 0.55, lean: 3, handNear: ['front', -0.15, 0.05], handFar: ['front', -0.15, 0.12], hands: 'open' },
      { t: 1.0, lean: 8, head: 6, handNear: 'partner.around', handFar: ['partner.around', 0, 0.1], hands: 'open' },
      { t: 1.3, lean: 12, head: 10, chest: 0.96, low: { lean: 18 }, handNear: 'partner.around', handFar: ['partner.around', 0, 0.1] },
      { t: 1.65, lean: 9, head: 8, chest: 1, handNear: 'partner.around', handFar: ['partner.around', 0, 0.1] },
      { t: 1.95, lean: 8, head: 5, handNear: 'partner.around', handFar: ['partner.around', 0, 0.1] },
      { t: 2.4, pose: 'stand', hands: 'relaxed' },
    ] },
  v2: {
    face: -0.2, body: -0.12, part: 0.5, release: 2.2, kneel: 0.2, kneelAt: 0.35,
    a: {
      upright: 20,
      low: { pose: a => a.drop > 0.35 ? 'heels:' + knee(a) : undefined, crouch: a => a.drop > 0.35 ? undefined : a.drop, lean: a => a.drop > 0.35 ? 14 : 10 },
      high: { rise: 0.35, lean: 4, head: -8 },
      face: [{ from: 0.3, to: 2.6, smile: 1, browH: 0.5, mouth: 'smile' }, { from: 0.95, to: 1.95, blink: 1, eye: 'happy' }],
      keys: [
        { t: 0.4, lean: -3, armNear: [34, 34, 0], armFar: [72, 24, 0], hands: 'open', turn: 0.2 },
        { t: 0.85, lean: 5, head: 6, turn: 0.7, handNear: ['partner.hug', 0, 0.1], handFar: 'partner.hug', hands: 'open', high: { handNear: 'partner.neck', handFar: 'partner.neck' } },
        { t: 1.2, lean: 7, head: 10, turn: 0.85, chest: 0.97, handNear: ['partner.hug', 0, 0.1], handFar: 'partner.hug', high: { handNear: 'partner.neck', handFar: 'partner.neck' } },
        { t: 1.6, lean: 5, head: 8, turn: 0.85, chest: 1, handNear: ['partner.hug', 0, 0.1], handFar: 'partner.hug', high: { handNear: 'partner.neck', handFar: 'partner.neck' } },
        { t: 2.0, lean: 5, head: 6, turn: 0.6, handNear: ['partner.hug', 0, 0.1], handFar: 'partner.hug', high: { handNear: 'partner.neck', handFar: 'partner.neck' } },
        { t: 2.35, lean: 0, head: 0, turn: 0.2, armNear: [24, 44, 0], armFar: [28, 40, 0], high: { armNear: [20, 34, 0], armFar: [26, 30, 0] }, low: { armNear: [-4, 26, 0], armFar: [-10, 24, 0] } },
        { t: 2.7, pose: 'stand', hands: 'relaxed', turn: 0 },
      ] },
    b: {
      upright: 20,
      low: { pose: a => a.drop > 0.35 ? 'heels:' + knee(a) : undefined, crouch: a => a.drop > 0.35 ? undefined : a.drop, lean: a => a.drop > 0.35 ? 14 : 10 },
      high: { rise: 0.35, lean: 4, head: -8 },
      face: [{ from: 0.4, to: 2.7, smile: 1, browH: 0.5, mouth: 'smile' }, { from: 1.05, to: 2.0, blink: 1, eye: 'happy' }],
      keys: [
        { t: 0.45, lean: -2, armNear: [30, 34, 0], armFar: [68, 24, 0], hands: 'open', turn: 0.2 },
        { t: 0.9, lean: 5, head: 6, turn: 0.7, handNear: ['partner.hug', 0, -0.35], handFar: 'partner.hug', hands: 'open', high: { handNear: 'partner.neck', handFar: 'partner.neck' } },
        { t: 1.25, lean: 7, head: 9, turn: 0.85, chest: 0.97, handNear: ['partner.hug', 0, -0.35], handFar: 'partner.hug', high: { handNear: 'partner.neck', handFar: 'partner.neck' } },
        { t: 1.65, lean: 5, head: 7, turn: 0.85, chest: 1, handNear: ['partner.hug', 0, -0.35], handFar: 'partner.hug', high: { handNear: 'partner.neck', handFar: 'partner.neck' } },
        { t: 2.0, lean: 5, head: 5, turn: 0.6, handNear: ['partner.hug', 0, -0.35], handFar: 'partner.hug', high: { handNear: 'partner.neck', handFar: 'partner.neck' } },
        { t: 2.35, lean: 0, head: 0, turn: 0.2, armNear: [22, 44, 0], armFar: [26, 40, 0], high: { armNear: [20, 34, 0], armFar: [26, 30, 0] }, low: { armNear: [-4, 26, 0], armFar: [-10, 24, 0] } },
        { t: 2.7, pose: 'stand', hands: 'relaxed', turn: 0 },
      ] },
  },
}; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).jumpjoy = {
  channel: 'body', depth: { out: 1, keep: true }, doc: 'jump for joy, fists in the air', face: 'excited', anticipation: 0, air: [0.52, 0.98], height: 0.45,
  keys: [
    { t: 0.36, crouch: 0.35, lean: 16, armNear: [-32, 30, 0], armFar: [-37, 30, 0], hold: true },
    { t: 0.52, crouch: 0, lean: -2, armNear: [66, 40, 0], armFar: [58, 44, 0], hands: 'fist', squash: [0.95, 1.05], footNear: [0.02, 0, -30], footFar: [-0.018, 0, -30] },
    { t: 0.7, lean: -4, armNear: [190, 4, 0], armFar: [156, 10, 0], footNear: [0.02, 0.1, -15], footFar: [-0.018, 0.1, -15], squash: [1, 1] },
    { t: 0.98, armNear: [190, 6, 0], armFar: [156, 12, 0], footNear: [0.02, 0, 0], footFar: [-0.018, 0, 0] },
    { t: 1.12, crouch: 0.3, lean: 12, squash: [1.06, 0.94], armNear: [172, 16, 0], armFar: [134, 24, 0] },
    { t: 1.42, crouch: 0.05, lean: 4, squash: [1, 1], armNear: [44, 34, 0], armFar: [30, 38, 0] },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).knock = {
  channel: 'body', doc: 'knock on a door in front, three raps', wall: 0.95, planted: 'both',
  keys: [
    { t: 0.3, lean: 2, head: -3, handNear: ['wall', -0.2, 0.05], hands: 'fist', handFar: ['hip', 0, 0] },
    { t: 0.45, lean: 7, head: 2, handNear: 'wall' },
    { t: 0.58, lean: 4, handNear: ['wall', -0.2, 0.1] },
    { t: 0.7, lean: 7, handNear: 'wall' },
    { t: 0.82, lean: 4, handNear: ['wall', -0.2, 0.1] },
    { t: 0.94, lean: 7, handNear: 'wall' },
    { t: 1.2, lean: 4, head: 4, handNear: ['wall', -0.2, 0.0] },
    { t: 1.7, hold: true },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).lean = {
  channel: 'body', doc: 'lean one hand on a wall in front and rest there', wall: 0.9, end: 'hold',
  keys: [
    { t: 0.45, lean: 14, x: 0.06, handNear: 'wall', hands: 'open', head: -4 },
    { t: 0.9, lean: 18, x: 0.08, bend: 6, handNear: ['wall', 0, -0.1], hold: true },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).liedown = {
  channel: 'body', doc: 'go from standing down to lying on the back', planted: 'none', end: 'lie', anticipation: 0.5,
  keys: [
    { t: 0.5, pose: 'squat', lean: 20, handNear: 'ground', hands: 'open', hold: true },
    { t: 1.0, pose: 'sit', lean: 8, handNear: 'ground', hold: true },
    { t: 1.8, pose: 'lie', head: -8, hold: true },
    { t: 2.3, hold: true },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).lookaround = {
  channel: 'body', doc: 'look around, up and about', anticipation: 0.5,
  keys: [
    { t: 0.4, twist: 14, neck: -10, head: -14, lean: -3, hold: true },
    { t: 1.0, twist: -12, neck: 4, head: 8, lean: 3, hold: true },
    { t: 1.5, twist: 6, neck: -6, head: -10 },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).meditate = {
  channel: 'body', depth: { lotus: 1 }, doc: 'sit down cross-legged, hands on the knees, until the next body line', planted: 'none', end: 'hold', settle: 0,
  keys: [
    { t: 0.45, pose: 'squat', lean: 22, head: 8 },
    { t: 1.05, pose: 'sit', lean: 4, head: 4, armNear: [24, 40, 0], armFar: [24, 40, 0], hands: 'relaxed' },
    { t: 1.45, pose: 'sit', lean: 0, bend: 0, head: 3, neck: 2, armNear: [22, 36, 0], armFar: [22, 36, 0], hold: true },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).namaste = {
  channel: 'arms', depth: { in: 1, palms: 1 }, doc: 'palms together at the chest with a small bow (deep = 0.5 a nod .. 2 a real bow)', args: { deep: 1 }, face: 'happy', release: 0.45,
  keys: [
    { t: 0.45, handNear: ['chest', 0.34, -0.02], handFar: ['chest', 0.34, -0.02], hands: 'flat' },
    { t: 0.85, handNear: ['chest', 0.34, 0.0], handFar: ['chest', 0.34, 0.0], lean: a => 9 * a.deep, head: a => 11 * a.deep },
    { t: 1.35, lean: a => 9 * a.deep, head: a => 11 * a.deep, hold: true },
    { t: 1.75, handNear: ['chest', 0.34, 0.0], handFar: ['chest', 0.34, 0.0], lean: 0, head: 0 },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).offerhand = {
  channel: 'arms', doc: 'hold a hand out for a handshake and keep it there', face: 'happy', hold: 1.5, release: 0.4,
  keys: [
    { t: 0.25, armNear: [30, 70, 0], lean: -2 },
    { t: 0.6, handNear: ['front', 0, -0.25], hands: 'open', lean: 4, head: -3 },
    { t: 0.8, hold: true },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).pat = {
  pair: true, doc: 'pat the partner on the shoulder (a child: on the head) three times', gap: 0.45,
  a: {
    low: { lean: 18, head: 8 },
    keys: [
      { t: 0.35, lean: 4, handNear: ['partner.shoulder', 0, -0.45], hands: 'open', low: { handNear: ['partner.top', 0, 0.14] }, high: { handNear: 'partner.front' } },
      { t: 0.5, handNear: ['partner.shoulder', 0, -0.6], low: { handNear: 'partner.top' }, high: { handNear: 'partner.front' } },
      { t: 0.66, handNear: ['partner.shoulder', 0, -0.48], low: { handNear: ['partner.top', 0, 0.1] }, high: { handNear: 'partner.front' } },
      { t: 0.8, handNear: ['partner.shoulder', 0, -0.6], low: { handNear: 'partner.top' }, high: { handNear: 'partner.front' } },
      { t: 0.96, handNear: ['partner.shoulder', 0, -0.48], low: { handNear: ['partner.top', 0, 0.1] }, high: { handNear: 'partner.front' } },
      { t: 1.1, handNear: ['partner.shoulder', 0, -0.6], low: { handNear: 'partner.top' }, high: { handNear: 'partner.front' } },
      { t: 1.6, pose: 'stand', hands: 'relaxed' },
    ] },
  b: {
    keys: [
      { t: 0.5, head: 8, lean: 1 },
      { t: 0.8, head: 2 },
      { t: 1.1, head: 9 },
      { t: 1.6, pose: 'stand' },
    ] },
  v2: {
    face: 0.2, hats: 0.2, arms: 0.78, body: -0.25, kneel: 0.4, kneelAt: 0.3,
    a: {
      upright: 22,
      split: [0.72, 1.25],
      low: { lean: a => 5 + 20 * Math.max(0, a.drop - 0.25), crouch: a => 0.45 * Math.max(0, a.drop - 0.45) },
      face: [{ from: 0.2, to: 1.9, smile: 1, browH: 0.3, mouth: 'smile' }],
      keys: [
        { t: 0.4, lean: 5, handNear: ['partner.pat', 0, 0.34], hands: { near: 'open', far: 'relaxed' }, low: { handNear: ['partner.crown', 0, 0.3] } },
        { t: 0.56, handNear: 'partner.pat', low: { handNear: 'partner.crown' } },
        { t: 0.74, handNear: ['partner.pat', 0, 0.2], low: { handNear: ['partner.crown', 0, 0.17] } },
        { t: 0.9, handNear: 'partner.pat', low: { handNear: 'partner.crown' } },
        { t: 1.08, handNear: ['partner.pat', 0, 0.18], low: { handNear: ['partner.crown', 0, 0.15] } },
        { t: 1.24, handNear: 'partner.pat', low: { handNear: 'partner.crown' } },
        { t: 1.42, handNear: 'partner.pat', low: { handNear: 'partner.crown' } },
        { t: 1.6, lean: 3, handNear: ['partner.pat', -0.5, 0.3], low: { handNear: ['partner.crown', -0.9, 0.25] } },   // up and back, not down over the face
        { t: 1.82, lean: 0, armNear: [-10, 62, 0] },
        { t: 2.1, pose: 'stand', hands: 'relaxed' },
      ] },
    b: {
      upright: 22,
      low: { pose: a => a.drop > 0.3 ? 'heels:' + Math.max(0.24, Math.min(0.5, 1.1 - a.drop)) : undefined, crouch: a => a.drop > 0.3 ? undefined : 0.02, lean: a => a.drop > 0.3 ? 16 : 12, head: a => a.drop > 0.3 ? -4 : 0, armNear: a => a.drop > 0.3 ? [16, 62, 0] : undefined, armFar: a => a.drop > 0.3 ? [20, 60, 0] : undefined },   // a grown-up gets down to be patted by a child
      face: [{ from: 0.45, to: 1.9, smile: 1, browH: 0.4, mouth: 'smile' }, { from: 0.6, to: 1.45, blink: 1, eye: 'happy', still: true }],
      keys: [
        { t: 0.3, head: 0, lean: 0 },
        { t: 0.58, head: 5, lean: 1, crouch: 0.03 },
        { t: 0.74, head: 1, crouch: 0 },
        { t: 0.92, head: 5, crouch: 0.03 },
        { t: 1.08, head: 1, crouch: 0 },
        { t: 1.26, head: 5, crouch: 0.03 },
        { t: 1.7, head: 0, crouch: 0 },
        { t: 2.1, pose: 'stand' },
      ] },
  },
}; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).pickup = {
  channel: 'body', doc: 'pick something up from the ground in front and hold it at the chest', end: 'hold',
  keys: [
    { t: 0.45, crouch: (a, B) => B.human ? 0.85 : 0.75, lean: (a, B) => B.human ? 24 : 34, bend: (a, B) => B.human ? 8 : 14, head: 14, handNear: 'ground', handFar: ['ground', -0.05, 0], hands: 'open' },
    { t: 0.75, hold: true, hands: 'grip' },
    { t: 1.3, crouch: 0, lean: 2, bend: 0, head: 4, handNear: ['chest', 0.3, -0.05], handFar: ['chest', 0.28, -0.08] },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).playflute = {
  channel: 'arms', depth: { flute: 1 }, contact: true, doc: 'play a flute held sideways at the lips (for = seconds)', args: { for: 3 }, release: 0.5, loop: [0.8, 2.8],
  keys: [
    { t: 0.55, armNear: [72, 112, 0], armFar: [78, 92, 0], head: 2, mouth: 'o' },
    { t: 0.8, armNear: [72, 112, 0], armFar: [78, 92, 0], head: 4, lean: 0 },
    { t: 1.4, head: 7, lean: 1.5, turn: 0.10 },
    { t: 2.1, head: 1, lean: -1, turn: -0.08 },
    { t: 2.8, head: 4, lean: 0, turn: 0, armNear: [72, 112, 0], armFar: [78, 92, 0] },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).playtrumpet = {
  channel: 'arms', depth: { flute: 1, horn: 1 }, contact: true, doc: 'play a trumpet at the lips (for = seconds)', args: { for: 3 }, release: 0.5, loop: [0.8, 2.8],
  keys: [
    { t: 0.55, armNear: [72, 112, 0], armFar: [78, 92, 0], head: 1, mouth: 'o' },
    { t: 0.8, armNear: [72, 112, 0], armFar: [78, 92, 0], head: -3, lean: -2 },
    { t: 1.4, head: -8, lean: -5, turn: 0.06 },
    { t: 2.1, head: 0, lean: 2, turn: -0.05 },
    { t: 2.8, head: -3, lean: -2, turn: 0, armNear: [72, 112, 0], armFar: [78, 92, 0] },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).pluck = {
  channel: 'body', doc: 'pinch a small thing off a table in front (ahead, up = head heights from the hip; lean = how far to bow, 1 = 22 deg)', args: { ahead: 1.1, up: 0.1, lean: 1 },
  keys: [
    { t: 0.38, lean: a => 20 * a.lean, bend: a => 8 * a.lean, head: 16, neck: 6, handNear: a => ['hip', a.ahead, a.up + 0.12], wristNear: 30, hands: 'open' },
    { t: 0.65, lean: a => 22 * a.lean, bend: a => 9 * a.lean, head: 18, neck: 7, handNear: a => ['hip', a.ahead, a.up], wristNear: 22, hands: 'pinch', grab: true, hold: true },
    { t: 1.0, lean: a => 8 * a.lean, bend: a => 2 * a.lean, head: 10, neck: 3, handNear: a => ['hip', a.ahead * 0.9, a.up + 0.7], wristNear: -10, hands: 'pinch' },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).pointbeckon = {
  channel: 'arms', doc: 'point straight ahead, then beckon with the same hand (times = curls)', args: { times: 2, for: 0 }, loop: [1.12, 1.46], hold: 0.15, release: 0.45,
  keys: [
    { t: 0.16, armNear: [62, 75, 10], hands: 'fist', twist: -4, head: 2 },
    { t: 0.36, armNear: [88, 6, -4], hands: 'point', twist: 8, head: -3, lean: 2 },
    { t: 0.78, armNear: [86, 8, -2], hands: 'point', twist: 6, head: -2, lean: 1, hold: true },
    { t: 0.96, armNear: [74, 34, 8], hands: 'cup', twist: 0, head: -5, lean: -2, turn: 0.15 },
    { t: 1.12, armNear: [76, 30, 12], hands: 'cup', lean: -2, head: -5 },
    { t: 1.29, armNear: [70, 52, -28], hands: 'curl', lean: 1, head: 0 },
    { t: 1.46, armNear: [76, 30, 12], hands: 'cup', lean: -2, head: -5 },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).pull = {
  channel: 'body', doc: 'grip something in front and haul back with the body weight', planted: 'none', travel: -0.2, face: 'angry',
  keys: [
    { t: 0.4, lean: 18, crouch: 0.2, armNear: [80, 10, 0], armFar: [80, 10, 0], hands: 'grip', footNear: [0.3, 0, 0], footFar: [-0.2, 0, 0] },
    { t: 1.2, x: -0.12, lean: -20, crouch: 0.3, bend: -4, head: 4, mouth: 'grit', armNear: [55, 95, 0], armFar: [55, 95, 0], hold: true },
    { t: 1.9, x: -0.2, lean: -24, crouch: 0.3, hold: true },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) {
  const s = a => Math.max(0.35, Math.min(2.2, +a.push || 1));
  const dp = a => Math.max(0.24, Math.min(0.42, 1.3 - a.drop)), shin = a => Math.sqrt(0.25 - dp(a) * dp(a)) - 0.5;   // v2: how low the pelvis is on the knees, and where the feet lie then
  (g.CharActions = g.CharActions || {}).punchblock = {
  pair: true, doc: 'a play punch at the face, blocked by the partner\'s forearm', gap: 0.7,
  a: {
    low: { pose: 'heels', lean: 40, head: 6, footNear: null },   // a child: get down to its height
    keys: [
      { t: 0.25, lean: -6, twist: -8, armNear: [25, 125, 0], armFar: [30, 110, 0], hands: 'fist' },
      { t: 0.42, lean: 12, twist: 6, handNear: ['partner.face', -0.3, 0], footNear: [0.3, 0, 0], high: { handNear: ['partner.front', -0.15, 0] } },
      { t: 0.55, lean: 9, handNear: ['partner.face', -0.35, -0.02], high: { handNear: ['partner.front', -0.15, 0] } },
      { t: 0.8, lean: 2, twist: 0, armNear: [25, 110, 0] },
      { t: 1.2, pose: 'stand', footNear: [0.02, 0, 0], hands: 'relaxed' },
    ] },
  b: {
    planted: 'none',
    keys: [
      { t: 0.28, lean: -3, handNear: ['face', 0.3, -0.1], hands: 'fist' },
      { t: 0.42, lean: -5, head: -6, x: 0, handNear: 'partner.hand' },
      { t: 0.55, lean: a => -5 - 5 * s(a), head: -8, x: a => -0.08 * s(a), handNear: 'partner.hand' },
      { t: 0.8, lean: -2, x: a => -0.1 * s(a), handNear: ['face', 0.35, -0.15] },
      { t: 1.2, pose: 'stand', x: a => -0.1 * s(a), hands: 'relaxed' },
    ] },
  v2: {
    face: 0.6, arms: 0.94, kneel: 0.4,
    a: {
      low: { pose: a => a.drop > 0.75 ? 'heels:' + Math.max(0.24, Math.min(0.5, 1.3 - a.drop)) : undefined, crouch: a => a.drop > 0.75 ? undefined : 0.5 * a.drop, lean: a => a.drop > 0.75 ? 8 : 6 + 12 * a.drop },
      face: [{ from: 0, to: 0.62, browA: -0.9, browH: -0.4, mouth: 'grit' }, { from: 0.7, to: 1.6, smile: 0.8, mouth: 'smile', browH: 0.6 }],
      keys: [
        { t: 0.3, lean: -9, twist: -14, crouch: 0.1, armNear: [-32, 112, 0], armFar: [44, 104, 0], hands: 'fist' },
        { t: 0.46, lean: 11, twist: 10, handNear: 'partner.guard', armFar: [16, 118, 0] },
        { t: 0.62, lean: 9, twist: 8, handNear: 'partner.guard' },
        { t: 0.86, lean: 0, twist: 0, armNear: [30, 96, 0], armFar: [30, 96, 0] },
        { t: 1.25, pose: 'stand', hands: 'relaxed' },
      ] },
    b: {
      low: { pose: a => a.drop > 0.6 ? 'heels:' + dp(a) : undefined, crouch: a => a.drop > 0.6 ? undefined : 0.45 * a.drop, lean: a => a.drop > 0.6 ? 6 : 4 + 10 * a.drop },   // a grown-up gets down to spar with a child
      face: [{ from: 0.2, to: 0.75, browA: -0.6, browH: -0.2, lid: 0.8, mouth: 'grit' }, { from: 0.8, to: 1.7, smile: 1, browH: 0.5, mouth: 'smile' }],
      keys: [
        { t: 0.16, low: { pose: undefined, crouch: a => a.drop > 0.6 ? 0.45 : 0.2 * a.drop, footNear: a => a.drop > 0.6 ? [-0.1, 0.03, 40] : undefined, footFar: a => a.drop > 0.6 ? [-0.18, 0.03, 40] : undefined } },   // the feet come off the ground on the way to the knees
        { t: 0.3, lean: -3, armNear: [24, 112, 0], armFar: [40, 96, 0], hands: 'fist' },
        { t: 0.44, lean: -4, head: -2, armNear: [22, 116, 0], armFar: [50, 96, 0], crouch: 0.04 },
        { t: 0.58, lean: -9, head: -4, armNear: [22, 116, 0], armFar: [46, 104, 0], crouch: 0.08 },
        { t: 0.86, lean: -2, armNear: [24, 104, 0], armFar: [50, 90, 0], crouch: 0 },
        { t: 1.05, low: { pose: undefined, crouch: a => a.drop > 0.6 ? 0.45 : 0, footNear: a => a.drop > 0.6 ? [shin(a) + 0.03, 0.03, 30] : undefined, footFar: a => a.drop > 0.6 ? [shin(a), 0.03, 30] : undefined } },
        { t: 1.25, pose: 'stand', hands: 'relaxed' },
      ] },
  },
}; })(typeof self !== 'undefined' ? self : this);
;(function (g) {
  const s = a => Math.max(0.35, Math.min(2.2, +a.push || 1));
  const back = a => -Math.max(0.72 * s(a), 1.75 - (+a.legs || 1));   // v2: far enough that the feet land clear of the puncher
  (g.CharActions = g.CharActions || {}).punchfall = {
  pair: true, doc: 'a cartoon punch to the chest; the partner falls on the back and stays down', gap: 0.65,
  a: {
    low: { pose: 'heels', lean: 40, head: 6, footNear: null },   // a child: kneel, a bop on the nose
    keys: [
      { t: 0.25, lean: -6, twist: -8, armNear: [25, 125, 0], hands: 'fist' },
      { t: 0.42, lean: 14, twist: 6, handNear: ['partner.chest', 0.05, 0], footNear: [0.3, 0, 0], low: { handNear: 'partner.face' }, high: { handNear: ['partner.front', -0.15, 0] } },
      { t: 0.5, lean: 15, handNear: ['partner.chest', 0.05, 0], low: { handNear: 'partner.face' }, high: { handNear: ['partner.front', -0.15, 0] } },
      { t: 0.8, lean: 4, twist: 0, armNear: [20, 100, 0] },
      { t: 1.3, pose: 'stand', footNear: [0.02, 0, 0], hands: 'relaxed' },
    ] },
  b: {
    planted: 'none', end: 'hold', anticipation: 0, face: 'surprised',
    keys: [
      { t: 0.48, lean: 0, x: 0 },
      { t: 0.6, lean: a => -18 - 6 * s(a), head: -14, x: a => -0.2 * s(a), armNear: [70, 20, 0], armFar: [80, 20, 0], hands: 'open', mouth: 'o', footNear: a => [0.02 - 0.1 * s(a), 0.1, -10] },
      { t: 0.8, lean: -50, x: a => -0.45 * s(a), crouch: 0.35, footNear: a => [0.3, 0.3, -30], footFar: a => [-0.2 * s(a), 0, 0] },
      { t: 1.0, pose: 'lie', x: a => -0.6 * s(a), squash: [1.06, 0.94] },
      { t: 1.2, pose: 'lie', x: a => -0.6 * s(a), squash: [1, 1], mouth: null, hold: true },
    ] },
  v2: {
    face: 0.5, arms: 0.92, hit: 1, kneel: 0.3, kneelB: 0,
    a: {
      upright: 22,
      low: { pose: a => a.drop > 0.75 ? 'heels:' + Math.max(0.24, Math.min(0.5, 1.3 - a.drop)) : undefined, crouch: a => a.drop > 0.75 ? undefined : 0.5 * a.drop, lean: a => a.drop > 0.75 ? 8 : 6 + 12 * a.drop },
      face: [{ from: 0, to: 0.62, browA: -0.9, browH: -0.4, mouth: 'grit' }, { from: 0.85, to: 2.2, mouth: 'o', eye: 'wide', browH: 1, lid: 1.2 }],
      keys: [
        { t: 0.34, lean: -10, twist: -16, crouch: 0.12, armNear: [-38, 112, 0], armFar: [48, 100, 0], hands: 'fist' },
        { t: 0.5, lean: 15, twist: 14, handNear: 'partner.ribs', armFar: [10, 118, 0], high: { lean: 24, head: -14 } },
        { t: 0.57, lean: 16, twist: 14, handNear: 'partner.ribs', high: { lean: 25, head: -14 } },
        { t: 0.86, lean: 6, twist: 0, armNear: [58, 40, 0], armFar: [22, 96, 0], high: { armNear: [24, 44, 0] } },
        { t: 1.35, pose: 'stand', hands: 'relaxed' },
      ] },
    b: {
      planted: 'none', end: 'hold', anticipation: 0,
      face: [{ from: 0.48, to: 1.15, mouth: 'o', eye: 'wide', browH: 1, lid: 1.3 }, { from: 1.15, to: 9, browA: 0.4, browH: 0.4, lid: 0.7, mouth: 'worried', look: [0, 1] }],
      keys: [
        { t: 0.5, lean: 0, x: 0, footNear: [0.02, 0, 0], footFar: [-0.018, 0, 0] },
        { t: 0.6, lean: a => -14 - 4 * s(a), head: 10, x: a => -0.16 * s(a), armNear: [-22, 40, 0], armFar: [-40, 30, 0], hands: 'open', footNear: [0.02, 0.06, -10], footFar: [-0.018, 0.02, 0] },
        { t: 0.8, lean: -48, head: 12, x: a => 0.66 * back(a), crouch: 0.35, armNear: [60, 14, 0], armFar: [84, 10, 0], footNear: a => [0.62 + 0.66 * back(a), 0.24, -36], footFar: a => [0.30 + 0.66 * back(a), 0.04, -8] },
        { t: 0.92, pose: 'lie', x: back, footNear: a => [0.96 + back(a), 0.1, 55], footFar: a => [0.88 + back(a), 0.08, 55], armNear: [96, 14, 0], armFar: [110, 14, 0] },
        { t: 1.04, pose: 'lie', x: back, squash: [1, 0.95], armNear: [100, 14, 0], armFar: [112, 14, 0] },
        { t: 1.2, pose: 'lie', x: back, squash: [1, 1], hands: 'relaxed', hold: true },
      ] },
  },
}; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).push = {
  channel: 'body', doc: 'lean into a heavy object in front and shove', wall: 0.95, planted: 'none', face: 'angry',
  keys: [
    { t: 0.22, lean: 6, crouch: 0.06, hands: 'open', footFar: [-0.3, 0.08, -12] },
    { t: 0.4, lean: 12, crouch: 0.12, handNear: 'wall', handFar: 'wall', hands: 'open', footFar: [-0.46, 0, 0] },
    { t: 1.2, x: 0.06, lean: 34, crouch: 0.25, head: -6, mouth: 'grit', hold: true },
    { t: 1.9, x: 0.12, lean: 38, crouch: 0.3, hold: true },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).putdown = {
  channel: 'body', doc: 'bend and set something on the ground', keys: [
    { t: 0.45, lean: -4, handNear: ['belly', 0.35, 0], handFar: ['belly', 0.35, 0], hands: 'grip' },
    { t: 1.0, lean: (a, B) => B.human ? 24 : 34, crouch: (a, B) => B.human ? 0.82 : 0.7, bend: (a, B) => B.human ? 8 : 14, head: 14, handNear: 'ground', handFar: ['ground', -0.05, 0] },
    { t: 1.4, hold: true, hands: 'open' },
    { t: 1.9, lean: 4, crouch: 0, bend: 0, handNear: ['chest', 0, -0.4], handFar: ['chest', 0, -0.4] },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).ready = {
  channel: 'arms', contact: true, doc: 'hold the staff, sword, axe or broom ready with both hands (for = seconds; hands = 1 for one hand)', args: { for: 2, hands: 2 }, release: 0.5, loop: [0.6, 2.2], face: 'determined',
  depth: (t, a) => ({ two: 1, rod: { x: 0.30, y: -0.20 + 0.008 * Math.sin(t * 3.9), a: 24 + 1.6 * Math.sin(t * 3.9 - 0.8), hands: +a.hands } }),
  keys: [{ t: 0.4, lean: 5, head: -3 }, { t: 0.6, lean: 5, head: -3 }, { t: 1.4, lean: 6.5, head: -4 }, { t: 2.2, lean: 5, head: -3 }] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).salute = {
  channel: 'arms', doc: 'salute: hand to brow, held, snapped down', contact: true, hold: 0.8, release: 0.2,
  keys: [
    { t: 0.22, armNear: [75, 80, 10], lean: -2, head: -2, bob: 0.01 },
    { t: 0.4, handNear: ['forehead', 0.45, -0.3], wristNear: 25, hands: 'open', lean: -4, head: -4, bob: 0.02 },
    { t: 0.55, hold: true },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).scratchhead = {
  channel: 'arms', depth: { top: 1 }, doc: 'scratch the top of the head, puzzled', contact: true, face: 'scared', release: 0.4,
  keys: [
    { t: 0.35, handNear: ['top', -0.15, -0.08], hands: { near: 'open' }, head: 10, lean: 3 },
    { t: 0.5, handNear: ['top', -0.02, -0.06] },
    { t: 0.65, handNear: ['top', -0.15, -0.08] },
    { t: 0.8, handNear: ['top', -0.02, -0.06] },
    { t: 1.0, handNear: ['top', -0.1, -0.08], hold: true },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).shakehead = {
  channel: 'arms', doc: 'no: head swings side to side (times = extra swings)', loop: [0.2, 0.37], args: { times: 1, for: 0 }, hold: 0.05, release: 0.3,
  keys: [
    { t: 0.08, head: 4, lean: -1, turn: 0.2 },
    { t: 0.2, turn: -0.85, head: 7, twist: 9 },
    { t: 0.37, turn: 0.8, head: 7, twist: -9 },
    { t: 0.53, turn: -0.55, head: 6, twist: 6 },
    { t: 0.68, turn: 0.2, head: 3, twist: -2 },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).shiver = {
  channel: 'body', doc: 'hug the arms, trembling', face: 'scared', end: 'hold', loop: [0.5, 0.62], args: { times: 6, for: 0 },
  keys: [
    { t: 0.4, lean: 8, bend: 14, head: 10, crouch: 0.1, handNear: ['chest', 0.1, 0.1], handFar: ['chest', 0.1, -0.1], hands: 'grip' },
    { t: 0.5, lean: 10, bend: 16, head: 10, crouch: 0.12, squash: [1.01, 0.98], hold: true },
    { t: 0.56, lean: 6, bend: 12, crouch: 0.08, squash: [0.99, 1.01] },
    { t: 0.62, lean: 10, bend: 16, crouch: 0.12, squash: [1.01, 0.98] },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) {
  const s = a => Math.max(0.35, Math.min(2.2, +a.push || 1));   // the reaction scale
  const r = a => Math.min(1.1, s(a));   // v2: a few real steps, never a split
  (g.CharActions = g.CharActions || {}).shove = {
  pair: true, doc: 'shove the partner in the chest; they stagger back (further when lighter)', gap: 0.3,
  a: {
    low: { pose: 'heels', lean: 40, head: 6, footNear: null },   // a child: kneel, push the shoulders
    keys: [
      { t: 0.22, lean: -6, handNear: ['chest', 0.12, -0.05], handFar: ['chest', 0.1, 0.02], hands: 'open' },
      { t: 0.4, lean: 16, handNear: 'partner.chest', handFar: ['partner.chest', 0, 0.08], footNear: [0.35, 0, 0], low: { handNear: 'partner.shoulder', handFar: ['partner.shoulder', 0, 0.1] }, high: { handNear: 'partner.front', handFar: ['partner.front', 0, 0.1] } },
      { t: 0.55, lean: 20, handNear: 'partner.chest', handFar: ['partner.chest', 0, 0.08], low: { handNear: 'partner.shoulder', handFar: ['partner.shoulder', 0, 0.1] }, high: { handNear: 'partner.front', handFar: ['partner.front', 0, 0.1] } },
      { t: 0.75, lean: 8, armNear: [40, 30, 0], armFar: [45, 30, 0] },
      { t: 1.2, pose: 'stand', footNear: [0.02, 0, 0], hands: 'relaxed' },
    ] },
  b: {
    planted: 'none',
    keys: [
      { t: 0.4, lean: 0, x: 0 },
      { t: 0.55, lean: a => -10 - 6 * s(a), head: -10, x: a => -0.12 * s(a), armNear: [45, 30, 0], armFar: [55, 25, 0], hands: 'open', mouth: 'o' },
      { t: 0.72, lean: a => -8 - 5 * s(a), x: a => -0.3 * s(a), footFar: a => [-0.018 - 0.35 * s(a), 0.12, 0] },
      { t: 0.88, x: a => -0.42 * s(a), footFar: a => [-0.018 - 0.42 * s(a), 0, 0] },
      { t: 1.02, lean: a => -4 - 3 * s(a), x: a => -0.5 * s(a), footNear: a => [0.02 - 0.5 * s(a), 0.1, 0] },
      { t: 1.18, footNear: a => [0.02 - 0.55 * s(a), 0, 0], lean: 2, head: 0 },
      { t: 1.6, x: a => -0.55 * s(a), lean: 0, armNear: [0, 10, 0], armFar: [0, 10, 0], hands: 'relaxed', mouth: null },
    ] },
  v2: {
    face: 0.4, arms: 0.88, hit: 1, kneel: 0.3, kneelB: 0,
    a: {
      upright: 22,
      low: { pose: a => a.drop > 0.75 ? 'heels:' + Math.max(0.24, Math.min(0.5, 1.3 - a.drop)) : undefined, crouch: a => a.drop > 0.75 ? undefined : 0.5 * a.drop, lean: a => a.drop > 0.75 ? 14 : 8 + 14 * a.drop },
      face: [{ from: 0, to: 0.7, browA: -0.7, browH: -0.4, smile: 0.1 }, { from: 0.75, to: 1.9, smile: 0.9, browA: -0.4, mouth: 'smile' }],
      keys: [
        { t: 0.26, lean: -7, head: -2, crouch: 0.08, armNear: [18, 128, 0], armFar: [24, 122, 0], hands: 'open', low: { pose: undefined } },
        { t: 0.44, lean: 14, head: -6, handNear: 'partner.push', handFar: 'partner.push' },
        { t: 0.52, lean: 17, head: -8, handNear: 'partner.push', handFar: 'partner.push' },
        { t: 0.82, lean: 9, armNear: [70, 22, 0], armFar: [76, 18, 0], low: { armNear: [40, 22, 0], armFar: [44, 18, 0] } },
        { t: 1.3, pose: 'stand', hands: 'relaxed' },
      ] },
    b: {
      planted: 'none',
      face: [{ from: 0.44, to: 1.35, mouth: 'o', eye: 'wide', browH: 1, lid: 1.25 }, { from: 1.45, to: 2.4, browA: -0.6, browH: -0.3, smile: -0.5, mouth: 'worried' }],
      keys: [
        { t: 0.44, lean: 0, x: 0, footNear: [0.02, 0, 0], footFar: [-0.018, 0, 0] },
        { t: 0.52, lean: a => -9 - 4 * r(a), head: 8, x: a => -0.12 * r(a), armNear: [-18, 40, 0], armFar: [-34, 30, 0], hands: 'open', footNear: [0.02, 0, 0], footFar: a => [-0.018 - 0.07 * r(a), 0.06, 8] },
        { t: 0.68, lean: a => -10 - 4 * r(a), head: 6, x: a => -0.43 * r(a), armNear: [-46, 30, 0], armFar: [-62, 20, 0], footNear: [0.02, 0, 0], footFar: a => [-0.018 - 0.61 * r(a), 0.05, 0] },
        { t: 0.76, x: a => -0.55 * r(a), footNear: [0.02, 0, 0], footFar: a => [-0.018 - 0.64 * r(a), 0, 0] },
        { t: 0.8, x: a => -0.61 * r(a), crouch: 0.08, footNear: [0.02, 0, 0], footFar: a => [-0.018 - 0.64 * r(a), 0, 0] },
        { t: 0.88, lean: a => -5 - 3 * r(a), x: a => -0.70 * r(a), footNear: a => [0.02 - 0.07 * r(a), 0.07, 6], footFar: a => [-0.018 - 0.64 * r(a), 0, 0] },
        { t: 1.04, lean: 2, head: 0, x: a => -0.81 * r(a), armNear: [28, 46, 0], armFar: [40, 40, 0], footNear: a => [0.02 - 0.77 * r(a), 0.05, 0], footFar: a => [-0.018 - 0.64 * r(a), 0, 0] },
        { t: 1.12, x: a => -0.81 * r(a), crouch: 0.1, footNear: a => [0.02 - 0.80 * r(a), 0, 0], footFar: a => [-0.018 - 0.64 * r(a), 0, 0] },
        { t: 1.35, x: a => -0.72 * r(a), lean: 6, crouch: 0.04, armNear: [20, 40, 0], armFar: [24, 40, 0], hands: 'relaxed', footNear: a => [0.02 - 0.80 * r(a), 0, 0], footFar: a => [-0.018 - 0.64 * r(a), 0, 0] },
        { t: 1.7, x: a => -0.72 * r(a), lean: 0, crouch: 0, armNear: [0, 14, 0], armFar: [4, 14, 0], footNear: a => [0.02 - 0.80 * r(a), 0, 0], footFar: a => [-0.018 - 0.64 * r(a), 0, 0] },
      ] },
  },
}; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).shrug = {
  channel: 'arms', depth: { out: 0.9 }, doc: 'shrug, palms up', release: 0.4,
  keys: [
    { t: 0.25, armNear: [8, 95, -55], armFar: [4, 90, -55], hands: 'open', head: 10, lean: -3, bob: 0.04 },
    { t: 0.75, hold: true },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).sigh = {
  channel: 'body', doc: 'shoulders rise, then drop, head sinks', face: 'sad', settle: 0.6,
  keys: [
    { t: 0.6, lean: -4, bend: -6, head: -4, rise: 0.15, chest: 1.04, armNear: [6, 10, 0], armFar: [6, 10, 0] },
    { t: 0.9, hold: true },
    { t: 1.5, lean: 12, bend: 16, head: 22, neck: 8, rise: 0, crouch: 0.06, chest: 0.97, armNear: [-4, 5, 0], armFar: [-4, 5, 0], hold: true },
    { t: 2.0, hold: true },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).skip = {
  channel: 'body', doc: 'skip forward happily (about 1.5 leg lengths)', travel: 1.5, face: 'happy', anticipation: 0,
  keys: [
    { t: 0.2, x: 0.2, y: 0.13, footNear: [0.5, 0.38, 15], footFar: [-0.05, 0.04, -25], armNear: [-35, 50, 0], armFar: [55, 55, 0] },
    { t: 0.38, x: 0.4, y: 0, footNear: [0.5, 0, 0], footFar: [0.15, 0.08, -10] },
    { t: 0.58, x: 0.75, y: 0.13, footFar: [1.0, 0.38, 15], footNear: [0.5, 0.04, -25], armNear: [55, 55, 0], armFar: [-35, 50, 0] },
    { t: 0.76, x: 0.95, y: 0, footFar: [1.0, 0, 0], footNear: [0.7, 0.08, -10] },
    { t: 0.96, x: 1.3, y: 0.13, footNear: [1.55, 0.38, 15], footFar: [1.0, 0.04, -25], armNear: [-35, 50, 0], armFar: [55, 55, 0] },
    { t: 1.08, x: 1.46, y: 0.02, footNear: [1.55, 0.02, 0], footFar: [1.39, 0.05, -8] },
    { t: 1.14, x: 1.5, y: 0, footNear: [1.55, 0, 0], footFar: [1.4, 0, 0], armNear: [7, 16, 10], armFar: [-9, 24, 4] },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).slump = {
  channel: 'body', doc: 'slump sadly and stay slumped', face: 'sad', end: 'hold', settle: 0.5,
  keys: [
    { t: 0.8, lean: 18, bend: 26, head: 26, neck: 16, crouch: 0.12, armNear: [-3, 4, 0], armFar: [-5, 4, 0], hold: true },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).standup = {
  channel: 'body', doc: 'stand up from sitting on the ground (after sit)', planted: 'none', anticipation: 0,
  keys: [
    { t: 0.25, pose: 'sit', hold: true },
    { t: 0.7, pose: 'squat', lean: 34, handNear: 'ground', hands: 'open' },
    { t: 1.3, stand: true },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).stepback = {
  channel: 'body', doc: 'a quick step or two backwards (negative dist: forwards), facing the same way', args: { dist: 0.5, v2: 0 }, planted: 'none', anticipation: 0, settle: 0, end: 'hold',
  keys: [
    { t: 0.14, x: a => -0.35 * a.dist, footFar: a => [-0.018 - 0.6 * a.dist, 0.08, 0] },
    { t: 0.28, x: a => -0.6 * a.dist, footFar: a => [-0.018 - a.dist, 0, 0] },
    { t: 0.42, x: a => -0.85 * a.dist, footNear: a => [0.02 - 0.6 * a.dist, 0.08, 0] },
    { t: 0.56, x: a => -a.dist, footNear: a => [0.02 - a.dist, 0, 0] },
  ],
  v2: { keys: [
    { t: 0.05, x: a => -0.02 * a.dist, footNear: [0.02, 0, 0], footFar: [-0.018, 0, 0] },
    { t: 0.12, x: a => -0.12 * a.dist, crouch: 0.04, footNear: [0.02, 0, 0], footFar: a => [-0.018 - 0.08 * a.dist, 0.05, 6] },
    { t: 0.24, x: a => -0.4 * a.dist, crouch: 0.05, footNear: [0.02, 0, 0], footFar: a => [-0.018 - 0.97 * a.dist, 0.05, 0] },
    { t: 0.32, x: a => -0.55 * a.dist, footNear: [0.02, 0, 0], footFar: a => [-0.018 - a.dist, 0, 0] },
    { t: 0.38, x: a => -0.66 * a.dist, footNear: [0.02, 0, 0], footFar: a => [-0.018 - a.dist, 0, 0] },
    { t: 0.45, x: a => -0.78 * a.dist, crouch: 0.04, footNear: a => [0.02 - 0.08 * a.dist, 0.05, 6], footFar: a => [-0.018 - a.dist, 0, 0] },
    { t: 0.57, x: a => -0.94 * a.dist, crouch: 0.03, footNear: a => [0.02 - 0.97 * a.dist, 0.05, 0], footFar: a => [-0.018 - a.dist, 0, 0] },
    { t: 0.65, x: a => -a.dist, crouch: 0, footNear: a => [0.02 - a.dist, 0, 0], footFar: a => [-0.018 - a.dist, 0, 0] },
    { t: 0.72, x: a => -a.dist, footNear: a => [0.02 - a.dist, 0, 0], footFar: a => [-0.018 - a.dist, 0, 0] },
  ] } }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).stepup = {
  channel: 'body', doc: 'step up onto a step ahead (height = step height in leg lengths); stays up', args: { height: 0.25 },
  step: { ahead: 0.35, height: 0.25 }, end: 'hold',
  keys: [
    { t: 0.3, lean: 10, footNear: ['step', 0] },
    { t: 0.6, x: 0.45, y: 0.25, lean: 14, footFar: [-0.018, 0, -30], armNear: [-25, 30, 0], armFar: [30, 35, 0] },
    { t: 0.9, x: 0.55, y: 0.25, lean: 4, footFar: ['step', -0.2] },
    { t: 1.2, x: 0.55, y: 0.25, lean: -2, armNear: [7, 16, 10], armFar: [-9, 24, 4], hold: true },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).stomp = {
  channel: 'body', doc: 'stamp a foot in anger', face: 'angry', planted: 'far',
  keys: [
    { t: 0.22, footNear: [0.2, 0.5, 15], crouch: 0.05, lean: -4, armNear: [20, 70, 0], armFar: [12, 75, 0], hands: 'fist' },
    { t: 0.34, footNear: [0.18, 0, 0], crouch: 0.22, lean: 10, bend: 8, head: 6, squash: [1.05, 0.95], hold: true },
    { t: 0.7, crouch: 0.05, lean: 4, squash: [1, 1] },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).stumble = {
  channel: 'body', doc: 'catch a toe and recover in two quick steps (moves about 0.8 leg lengths)', planted: 'none', travel: 0.8, anticipation: 0,
  keys: [
    { t: 0.1, x: 0.07, lean: 8, hands: 'open', footNear: [0.02, 0, 0], footFar: [-0.018, 0, 0] },
    { t: 0.22, x: 0.2, lean: 26, head: -8, crouch: 0.06, armNear: [70, 30, 0], armFar: [-40, 50, 0], mouth: 'o', footNear: [0.02, 0, 0], footFar: [-0.018, 0, 0] },   // the toe catches
    { t: 0.26, x: 0.24, footNear: [0.02, 0, 0], footFar: [-0.05, 0.09, -20] },
    { t: 0.33, x: 0.33, lean: 34, crouch: 0.12, footNear: [0.02, 0, 0], footFar: [0.27, 0.16, -14] },
    { t: 0.4, x: 0.4, footNear: [0.02, 0, 0], footFar: [0.63, 0.15, -4] },
    { t: 0.45, x: 0.45, lean: 28, crouch: 0.22, squash: [1.03, 0.97], armNear: [30, 60, 0], armFar: [70, 30, 0], footNear: [0.02, 0, 0], footFar: [0.64, 0, 0] },   // first step
    { t: 0.5, x: 0.5, footNear: [0.13, 0.14, -12], footFar: [0.64, 0, 0] },
    { t: 0.57, x: 0.59, lean: 24, crouch: 0.14, footNear: [0.55, 0.17, -6], footFar: [0.64, 0, 0] },
    { t: 0.63, x: 0.66, footNear: [0.94, 0.15, 2], footFar: [0.64, 0, 0] },
    { t: 0.69, x: 0.74, lean: 12, crouch: 0.2, footNear: [0.98, 0, 0], footFar: [0.64, 0, 0] },   // second step
    { t: 0.9, x: 0.86, lean: -9, head: 2, crouch: 0.03, armNear: [55, 25, 0], armFar: [-35, 30, 0], squash: [1, 1], mouth: null, footNear: [0.98, 0, 0], footFar: [0.64, 0, 0] },
    { t: 1.12, x: 0.76, lean: 8, crouch: 0.07, armNear: [-10, 35, 0], armFar: [30, 30, 0], footNear: [0.98, 0, 0], footFar: [0.64, 0, 0] },
    { t: 1.24, x: 0.8, footNear: [0.98, 0, 0], footFar: [0.69, 0.08, 0] },
    { t: 1.36, x: 0.84, lean: -2, crouch: 0, armNear: [8, 18, 0], armFar: [-6, 24, 0], footNear: [0.98, 0, 0], footFar: [0.72, 0, 0] },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { const P = 0.95;
  (g.CharActions = g.CharActions || {}).sweep = {
    channel: 'arms', contact: true, doc: 'sweep the floor with the broom, both hands on the stick (for = seconds)', args: { for: 2.85 }, release: 0.5, loop: [0.5, 0.5 + P],
    depth: t => { const q = ((t / P) % 1 + 1) % 1, push = q < 0.55, u = push ? q / 0.55 : (q - 0.55) / 0.45, e = 0.5 - 0.5 * Math.cos(Math.PI * u), s = push ? e : 1 - e; return { two: 1, rod: { x: 0.32, y: -0.24, a: 112 + 22 * s, floor: 0.42 + 0.30 * s, side: -0.34 + 0.40 * s, lift: push ? 0 : 0.045 * Math.sin(Math.PI * u), gap: 0.38 } }; },
    keys: [{ t: 0.3, lean: 9, head: 9 }, { t: 0.5, lean: 9, head: 9 }, { t: 0.5 + P / 2, lean: 12, head: 8 }, { t: 0.5 + P, lean: 9, head: 9 }] };
})(typeof self !== 'undefined' ? self : this);
;(function (g) {
  const sm = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
  const REST = [0.30, -0.18, 22], UP = [0.33, 0.10, -30], DOWN = [0.42, -0.24, 102], A = 0.2, L = 1.5;   // [forward, up, lean of the thing in degrees]
  const at = t => t < 0.52 ? mix(REST, UP, sm(t / 0.48)) : t < 0.72 ? mix(UP, DOWN, Math.pow((t - 0.52) / 0.2, 1.7)) : t < 1.02 ? mix(DOWN, [DOWN[0], DOWN[1], DOWN[2] - 5], Math.sin(Math.min(1, (t - 0.72) / 0.16) * Math.PI)) : mix(DOWN, REST, sm((t - 1.02) / 0.6));
  (g.CharActions = g.CharActions || {}).swing = {
    channel: 'arms', contact: true, doc: 'swing the sword, axe, hammer, scythe or stick with both hands (times = swings; hands = 1 for one hand; the blow lands after 0.7 to 1.2 s)', args: { times: 1, hands: 2 }, release: 0.45, loop: [A, A + L], face: 'determined',
    depth: (t, a, len) => { const n = Math.max(1, Math.round(+a.times || 1)), k = (len - 0.45) / (A + n * L), u = t / k, c = u < A + L ? u : A + ((u - A) % L), [x, y, r] = at(u > A + n * L ? 9 : c); return { two: 1, rod: { x, y, a: r, hands: +a.hands } }; },
    keys: [{ t: 0.2, lean: -2, head: -1 }, { t: 0.5, lean: -8, head: -5 }, { t: 0.72, lean: 17, head: 5 }, { t: 1.02, lean: 16, head: 4 }, { t: 1.5, lean: 0, head: 0 }, { t: 1.7, lean: -2, head: -1 }] };
})(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).tantrum = {
  channel: 'body', doc: 'stamp both feet in turn, fists shaking', face: 'angry', planted: 'none', loop: [0.25, 0.9], args: { times: 2, for: 0 },
  keys: [
    { t: 0.25, lean: -4, tilt: 6, crouch: 0.05, head: -8, footNear: [0.1, 0.9, 25], footFar: [-0.018, 0, 0], armNear: [120, 90, 0], armFar: [112, 90, 0], hands: 'fist', mouth: 'grit' },
    { t: 0.38, lean: 14, tilt: 0, crouch: 0.3, head: 6, footNear: [0.02, 0, 0], footFar: [-0.018, 0, 0], armNear: [34, 48, 0], armFar: [30, 48, 0], squash: [1.04, 0.95] },
    { t: 0.57, lean: -4, tilt: -6, crouch: 0.05, head: -8, footNear: [0.02, 0, 0], footFar: [0.042, 0.9, 25], armNear: [112, 90, 0], armFar: [120, 90, 0], squash: [1, 1] },
    { t: 0.7, lean: 14, tilt: 0, crouch: 0.3, head: 6, footNear: [0.02, 0, 0], footFar: [-0.018, 0, 0], armNear: [30, 48, 0], armFar: [34, 48, 0], squash: [1.04, 0.95] },
    { t: 0.9, lean: -4, tilt: 6, crouch: 0.05, head: -8, footNear: [0.1, 0.9, 25], footFar: [-0.018, 0, 0], armNear: [120, 90, 0], armFar: [112, 90, 0], hands: 'fist', mouth: 'grit', squash: [1, 1] },   // the same as the first key, so the repeat has no jump
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).think = {
  channel: 'body', depth: { in: 0.8 }, doc: 'hand to chin, weight on one leg, head tilted', end: 'hold', planted: 'both',
  keys: [
    { t: 0.4, lean: -3, head: -4, tilt: 4, handNear: ['front', 0, -0.2] },
    { t: 0.9, tilt: 6, lean: 3, head: 8, handNear: ['chin', 0.02, -0.08], hands: 'relaxed', handFar: ['belly', 0.05, 0.1], hold: true },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).throw = {
  channel: 'body', doc: 'wind up and throw overarm', planted: 'none', anticipation: 0.6, settle: 1.2,
  keys: [
    { t: 0.5, lean: -16, twist: -30, crouch: 0.1, head: -4, footNear: [0.1, 0, 0], armNear: [170, 90, 0], armFar: [85, 15, 0], hands: 'grip' },
    { t: 0.68, lean: 8, twist: 5, crouch: 0.15, footNear: [0.4, 0.1, 0], armNear: [140, 40, 0], armFar: [60, 30, 0] },
    { t: 0.78, lean: 26, twist: 28, crouch: 0.18, head: 8, footNear: [0.45, 0, 0], armNear: [95, 0, 0], armFar: [-15, 40, 0], hands: 'open' },
    { t: 1.0, lean: 30, twist: 22, armNear: [20, 5, 0], armFar: [-10, 45, 0], hold: true },
    { t: 1.5, hold: true, lean: 16, twist: 0, armNear: [30, 10, 0] },
    { t: 1.75, lean: 6, crouch: 0.05, footNear: [0.25, 0.08, 0], armNear: [14, 14, 4], armFar: [-4, 22, 4] },
    { t: 1.95, lean: 0, crouch: 0, head: 0, footNear: [0.05, 0, 0], armNear: [7, 16, 10], armFar: [-9, 24, 4], hands: 'relaxed' },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) {
  const END = 1.95, OUT = 0.83, LEN = 2.72;   // LEN: how long the whole throw lasts for an ordinary adult, with the settling
  (g.CharActions = g.CharActions || {}).throwball = {
    channel: 'body', doc: 'throw the ball in wear.hold overarm; it leaves the hand and flies off (without a ball the arm only mimes it)', planted: 'none', anticipation: 0.6, settle: 1.2, contact: true, face: 'determined',
    depth: (t, a, len) => { const k = Math.max(0.5, Math.min(2, len / LEN)); return { toss: { t, k, out: OUT * k, end: len - t } }; },
    keys: [
      { t: 0.5, lean: -14, twist: -30, crouch: 0.1, head: -4, footNear: [0.1, 0, 0], armNear: [168, 88, 0], armFar: [82, 12, 0], hands: 'grip' },
      { t: 0.68, lean: 6, twist: 5, crouch: 0.15, footNear: [0.4, 0.1, 0], armNear: [146, 46, 0], armFar: [60, 30, 0] },
      { t: 0.80, lean: 22, twist: 28, crouch: 0.18, head: 6, footNear: [0.45, 0, 0], armNear: [102, 2, 0], armFar: [-15, 40, 0], hands: 'open' },
      { t: 1.0, lean: 28, twist: 22, armNear: [24, 5, 0], armFar: [-10, 45, 0], hold: true },
      { t: 1.45, hold: true, lean: 14, twist: 0, armNear: [30, 10, 0] },
      { t: 1.72, lean: 6, crouch: 0.05, footNear: [0.25, 0.08, 0], armNear: [14, 14, 4], armFar: [-4, 22, 4] },
      { t: END, lean: 0, crouch: 0, head: 0, footNear: [0.05, 0, 0], armNear: [7, 16, 10], armFar: [-9, 24, 4], hands: 'relaxed' },
    ] };
})(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).throwto = {
  pair: true, doc: 'throw a held prop to the partner, who catches it', gap: 4, args: { prop: '' },
  a: {
    keys: [
      { t: 0.35, lean: -8, crouch: 0.15, armNear: [-40, 20, 0], hands: 'grip' },
      { t: 0.6, lean: 10, crouch: 0.05, armNear: [100, 10, 0], hands: 'open', release: true },
      { t: 0.8, lean: 6, armNear: [120, 15, 0] },
      { t: 1.4, pose: 'stand', hands: 'relaxed' },
    ] },
  b: {
    keys: [
      { t: 0.5, lean: -2, handNear: ['front', -0.1, 0.25], handFar: ['front', -0.1, 0.3], hands: 'open' },
      { t: 1.15, lean: -4, handNear: ['front', -0.15, 0.2], handFar: ['front', -0.15, 0.25], hands: 'grip', catch: true },
      { t: 1.3, lean: -8, crouch: 0.1, handNear: ['chest', 0.3, -0.05], handFar: ['chest', 0.28, -0.02] },
      { t: 1.8, pose: 'stand' },
    ] },
  v2: {
    face: 0.6, apart: 4.4,
    a: {
      face: [{ from: 0, to: 0.7, browH: 0.3, smile: 0.4 }, { from: 0.75, to: 2.2, smile: 1, browH: 0.5, mouth: 'smile' }],
      keys: [
        { t: 0.38, lean: 9, crouch: 0.16, armNear: [-46, 12, 0], hands: { near: 'grip', far: 'relaxed' } },
        { t: 0.6, lean: -2, crouch: 0.02, armNear: [84, 14, 0], hands: 'open', release: true },
        { t: 0.76, lean: -5, head: -3, armNear: [126, 16, 0] },
        { t: 1.05, lean: -2, armNear: [104, 34, 0] },
        { t: 1.6, pose: 'stand', hands: 'relaxed' },
      ] },
    b: {
      face: [{ from: 0.2, to: 1.1, browH: 0.7, lid: 1.15, mouth: 'o' }, { from: 1.2, to: 2.6, smile: 1, browH: 0.6, mouth: 'open', eye: 'happy' }],
      keys: [
        { t: 0.5, lean: 3, crouch: 0.08, armNear: [40, 58, 0], armFar: [46, 54, 0], hands: 'open' },
        { t: 1.0, lean: 2, crouch: 0.04, handNear: ['front', -0.12, 0.2], handFar: ['front', -0.12, 0.2], hands: 'open' },
        { t: 1.15, lean: 0, handNear: ['front', -0.12, 0.2], handFar: ['front', -0.12, 0.2], hands: 'grip', catch: true },
        { t: 1.32, lean: -4, crouch: 0.12, handNear: ['front', -0.02, 0.04], handFar: ['front', -0.02, 0.04] },
        { t: 1.9, pose: 'stand', armNear: [25, 75, -6] },
      ] },
  },
}; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).thumbsup = {
  channel: 'arms', doc: 'thumbs up with a nod', face: 'happy', hold: 0.9, release: 0.4,
  keys: [
    { t: 0.25, armNear: [35, 100, 0], head: -3, lean: -2 },
    { t: 0.5, handNear: ['chest', 0.55, 0.3], hands: { near: 'thumb' }, head: 8, lean: 3 },
    { t: 0.62, handNear: ['chest', 0.6, 0.32], head: -3, lean: 1 },
    { t: 0.8, head: -2, hold: true },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).tripfall = {
  channel: 'body', doc: 'trip forward and fall flat, staying down', face: 'scared', planted: 'none', end: 'hold', travel: 1.0, anticipation: 0,
  keys: [
    { t: 0.15, x: 0.1, lean: 18, footNear: [0.25, 0.12, -25], armNear: [50, 30, 0], armFar: [45, 30, 0], hands: 'open', mouth: 'o' },
    { t: 0.4, x: 0.4, lean: 50, crouch: 0.3, footNear: [0.3, 0.1, 0], armNear: [110, 10, 0], armFar: [105, 10, 0] },
    { t: 0.7, x: 0.8, lean: 85, crouch: 0.75, footNear: [-0.6, 0.22, 50], footFar: [-0.75, 0.15, 50], handNear: 'ground', handFar: 'ground' },
    { t: 0.95, x: 1.0, y: -0.36, lean: 87, crouch: 1, head: -24, footNear: [-0.93, 0.02, 62], footFar: [-0.97, 0.02, 62], handNear: ['ground', 0.2, 0], handFar: ['ground', 0.32, 0], mouth: null },
    { t: 1.05, x: 1.02, y: -0.33, lean: 85, crouch: 1, head: -20, footNear: [-0.93, 0.02, 62], footFar: [-0.97, 0.02, 62], handNear: ['ground', 0.2, 0], handFar: ['ground', 0.32, 0] },
    { t: 1.2, x: 1.02, y: -0.37, lean: 88, crouch: 1, head: -26, footNear: [-0.93, 0.02, 62], footFar: [-0.97, 0.02, 62], handNear: ['ground', 0.2, 0], handFar: ['ground', 0.32, 0], hold: true },
  ] }; })(typeof self !== 'undefined' ? self : this);
;(function (g) {
  const sink = [0.1, 0.16, 0.23, 0.3, 0.36, 0.3, 0.22, 0.15];   // knees on beats 1..8
  const beat = i => { const j = i % 8, s = j % 2 ? -1 : 1, big = j % 2 ? 1.15 : 1;   // beats 2, 4 bigger
    return { crouch: sink[j], tilt: 9 * s, twist: -18 * s * big, x: -0.08 * s, lean: 6 + 18 * (sink[j] - 0.1), head: 3,
      footNear: [0.24, 0, s > 0 ? -26 : -5], footFar: [-0.19, 0, s > 0 ? -5 : -26],
      armNear: s > 0 ? [-30, 76, 0] : [40 * big, 74, 0], armFar: s > 0 ? [38, 72, 0] : [-32 * big, 74, 0] }; };
  const half = (a, b) => ({ crouch: Math.max(0.02, (a.crouch + b.crouch) / 2 - 0.1), tilt: 0, twist: 0, x: 0, lean: (a.lean + b.lean) / 2 - 2, head: 0,
    footNear: [0.24, 0, -16], footFar: [-0.19, 0, -16], armNear: [6, 74, 0], armFar: [4, 72, 0] });
  const key = i => i % 2 ? beat((i - 1) / 2) : half(beat((i / 2 + 7) % 8), beat(i / 2));
  const keys = Array.from({ length: 22 }, (_, i) => {
    const k = Object.assign({ t: 0.25 + 0.25 * i, hands: 'relaxed' }, key(i));
    if (i === 0) Object.assign(k, { footNear: [0.19, 0.14, 8], footFar: [-0.018, 0, 0] });
    if (i === 1) k.footFar = [-0.018, 0, 0];
    if (i === 2) k.footFar = [-0.13, 0.14, 8];
    return k;
  });
  (g.CharActions = g.CharActions || {}).twist = {
    channel: 'body', tempo: 'fixed', vary: 1, cane: 'down',   // every body on the same beat, each actor in its own way
    doc: 'the twist: low and up again (for = 4, 8, 12 seconds)', face: 'happy', planted: 'none', depth: { out: 0.8 },
    args: { times: 1, for: 0 }, anticipation: 0, loop: [1.5, 5.5], back: 0.15, keys };
})(typeof self !== 'undefined' ? self : this);
;(function (g) { (g.CharActions = g.CharActions || {}).yawn = {
  channel: 'body', depth: { in: 0.6 }, doc: 'big yawn with a two-arm stretch', keys: [
    { t: 0.35, lean: -4, head: 4, armNear: [30, 40, 0], armFar: [30, 40, 0] },
    { t: 0.9, lean: -10, bend: -10, head: -22, chest: 1.06, rise: 0.3, mouth: 'o', handNear: ['up', 0, 0], handFar: ['up', 0, 0], hold: true },
    { t: 1.8, hold: true },
    { t: 2.4, lean: 3, bend: 6, head: 8, chest: 0.97, rise: 0, mouth: null, armNear: [10, 20, 0], armFar: [10, 20, 0] },
  ] }; })(typeof self !== 'undefined' ? self : this);
const ACTS = root.CharActions; if (HAD) root.CharActions = HAD; else delete root.CharActions;
// ---- src/painted/1-brush.js ----
// The paint box: hand-cut edges, tapering lines, dry brush, folds. X is the canvas context being painted on.
// Every skin tone goes through PAL while a hand is painted. The hook sits on our own contexts only, never on the page's.
let PAL = null; const own = c => { if (c && !c._painted) { for (const p of ['fillStyle', 'strokeStyle']) { const d = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(c), p); if (!d || !d.set) continue; Object.defineProperty(c, p, { configurable: true, get() { return d.get.call(this); }, set(v) { d.set.call(this, PAL && typeof v === 'string' ? PAL(v) : v); } }); } Object.defineProperty(c, '_painted', { value: 1 }); } return c; };
let X; const TAU = Math.PI * 2;
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const lerp = (a, b, u) => a + (b - a) * u, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const n1 = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u) * 2 - 1; };
const hex = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const mix = (a, b, u) => { a = hex(a); b = hex(b); return '#' + a.map((v, i) => Math.round(lerp(v, b[i], u)).toString(16).padStart(2, '0')).join(''); };
const rgba = (c, a) => { const h = hex(c); return `rgba(${h[0]},${h[1]},${h[2]},${a})`; };
// points [x, y] are smooth, [x, y, 1] are corners -> a dense polyline
function trace(p, closed = true, step = 3) {
  const n = p.length, at = i => closed ? p[(i + n) % n] : p[clamp(i, 0, n - 1)], out = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), k = 1 / 5.2;
    const t1 = b[2] ? [(c[0] - b[0]) * .3, (c[1] - b[1]) * .3] : [(c[0] - a[0]) * k, (c[1] - a[1]) * k], t2 = c[2] ? [(c[0] - b[0]) * .3, (c[1] - b[1]) * .3] : [(d[0] - b[0]) * k, (d[1] - b[1]) * k];
    const m = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let j = 0; j < m; j++) { const u = j / m, v = 1 - u, x = q => v * v * v * b[q] + 3 * v * v * u * (b[q] + t1[q]) + 3 * v * u * u * (c[q] - t2[q]) + u * u * u * c[q]; out.push([x(0), x(1)]); }
  }
  if (!closed) out.push(p[n - 1].slice(0, 2));
  return out;
}
const area = q => q.reduce((s, a, i) => { const b = q[(i + 1) % q.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
function rough(q, amp, closed = true, s0 = 0) {   // hand-cut edge
  return q.map((a, i) => { const b = q[(i + 1) % q.length], c = q[(i - 1 + q.length) % q.length], dx = b[0] - c[0], dy = b[1] - c[1], d = Math.hypot(dx, dy) || 1, k = amp * (n1(i * .23 + s0) * .7 + n1(i * .9 + s0 * 3) * .3); return [a[0] - dy / d * k, a[1] + dx / d * k]; });
}
const path = q => { const P = new Path2D(); q.forEach((a, i) => i ? P.lineTo(a[0], a[1]) : P.moveTo(a[0], a[1])); P.closePath(); return P; };
let ids = 0;
function patch(p, col, amp = 2.2, a = 1) { X.save(); X.globalAlpha *= a; X.fillStyle = col; X.fill(path(rough(trace(p), amp, true, ++ids * 9.7))); X.restore(); }
// one swelling line: w = widest width; ends taper
function ink(p, w, col, o = {}) {
  const q = rough(trace(p, false, 2.5), o.wob === undefined ? .7 : o.wob, false, ++ids * 5.3), n = q.length, L = [], R = [];
  q.forEach((a, i) => { const b = q[Math.min(n - 1, i + 1)], c = q[Math.max(0, i - 1)], dx = b[0] - c[0], dy = b[1] - c[1], d = Math.hypot(dx, dy) || 1, u = i / (n - 1);
    const tp = (o.t0 === undefined ? .1 : o.t0), te = (o.t1 === undefined ? .1 : o.t1), pk = o.peak || .45, s = u < pk ? lerp(tp, 1, Math.pow(u / pk, .8)) : lerp(1, te, Math.pow((u - pk) / (1 - pk), 1.3)), k = w / 2 * s * (1 + .28 * n1(i * .17 + ids));
    L.push([a[0] - dy / d * k, a[1] + dx / d * k]); R.unshift([a[0] + dy / d * k, a[1] - dx / d * k]); });
  X.save(); X.globalAlpha *= o.a || 1; X.fillStyle = col; X.fill(path([...L, ...R])); X.restore();
}
// dry brush: many thin bristles with gaps along a path
function dry(p, w, col, a = .35, o = {}) {
  const q = trace(p, false, 4), n = q.length, N = Math.ceil(w / (o.gap || 2.1)); X.save(); X.strokeStyle = col; X.lineCap = 'round';
  for (let j = 0; j < N; j++) { const off = (j / (N - 1 || 1) - .5) * w, s = rnd() * 99; X.lineWidth = lerp(.7, 2.4, rnd()); X.globalAlpha = a * lerp(.35, 1, rnd()); let on = false; X.beginPath();
    for (let i = 0; i < n; i++) { const u = i / (n - 1), b = q[Math.min(n - 1, i + 1)], c = q[Math.max(0, i - 1)], d = Math.hypot(b[0] - c[0], b[1] - c[1]) || 1, nx = -(b[1] - c[1]) / d, ny = (b[0] - c[0]) / d;
      const show = n1(i * .16 + s) > lerp(-.75, .55, Math.pow(u, 1.5)) - (o.wet || 0) && u > hash(s) * .12, x = q[i][0] + nx * off, y = q[i][1] + ny * off; if (show) { on ? X.lineTo(x, y) : X.moveTo(x, y); } on = show; }
    X.stroke(); }
  X.restore();
}
// a painted form: base, patches clipped to it, brush grain, then a line that is heavy on the shadow side and breaks in the light
const LIGHT = [.62, -.78];
function form(p, o) {
  const q = rough(o.raw ? p : trace(p), o.amp === undefined ? 1.3 : o.amp, true, ++ids * 3.1), P = path(q), sg = Math.sign(area(q));
  X.save(); X.fillStyle = o.c; X.fill(P); X.clip(P);
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of q) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const dark = o.s || mix(o.c, '#2a1d3a', .42), lite = o.l || mix(o.c, '#fff0c8', .3);
  if (o.grain !== 0) { const A = (o.dir === undefined ? 80 : o.dir) * Math.PI / 180, W = Math.hypot(x1 - x0, y1 - y0), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, k = Math.max(2, Math.round((x1 - x0) * (y1 - y0) / 5200));
    for (let i = 0; i < Math.min(k, 26); i++) { const mx = lerp(x0, x1, rnd()), my = lerp(y0, y1, rnd()), l = W * lerp(.12, .3, rnd()), b = lerp(-14, 14, rnd()); dry([[mx - Math.cos(A) * l, my - Math.sin(A) * l], [mx + b, my], [mx + Math.cos(A) * l, my + Math.sin(A) * l]], lerp(12, 34, rnd()), rnd() < .5 ? mix(o.c, dark, .5) : mix(o.c, lite, .6), .2 * (o.grain || 1)); } }
  if (o.in) o.in(dark, lite);
  X.restore();
  if (o.w !== 0) { const w = o.w || 3.4, n = q.length, col = o.ink || mix(dark, '#17101f', .6), s = ++ids, K = [];
    for (let i = 0; i < n; i++) { const a = q[i], b = q[(i + 2) % n], c = q[(i - 2 + n) % n], dx = b[0] - c[0], dy = b[1] - c[1], d = Math.hypot(dx, dy) || 1, li = (dy * LIGHT[0] - dx * LIGHT[1]) / d * sg;
      K.push(o.skip && o.skip(a[0], a[1]) ? 0 : w * clamp(.66 - .6 * li + .3 * n1(i * .045 + s * 7), 0, 1.25)); }
    X.save(); X.strokeStyle = col; X.lineCap = 'round'; const m = i => { let t = 0; for (let j = -4; j < 5; j++) t += K[(i + j + n) % n]; return t / 9; };
    for (let i = 0; i < n; i++) { const k = m(i); if (k < .34) continue; const a = q[i], b = q[(i + 1) % n]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 14 && o.raw) continue; X.lineWidth = k * 1.3; X.beginPath(); X.moveTo(a[0], a[1]); X.lineTo(b[0], b[1]); X.stroke(); } X.restore(); }
  return P;
}
const at = (x, y, deg, s, f) => { X.save(); X.translate(x, y); X.rotate(deg * Math.PI / 180); X.scale(s, s); f(); X.restore(); };
// a tapering limb from centre points [x, y, radius]; round = rounded end
function limb(c, round = true, step = 3) {
  const q = trace(c.map(a => [a[0], a[1]]), false, step), n = q.length, m = c.length - 1, L = [], R = [], per = [];
  let k = 0; for (let i = 0; i < m; i++) { const cnt = Math.max(2, Math.ceil(Math.hypot(c[i + 1][0] - c[i][0], c[i + 1][1] - c[i][1]) / step)); for (let j = 0; j < cnt; j++) { const u = j / cnt, s = u * u * (3 - 2 * u); per[k++] = lerp(c[i][2], c[i + 1][2], s); } } per[k] = c[m][2];
  let ex, ey; q.forEach((a, i) => { const b = q[Math.min(n - 1, i + 1)], d0 = q[Math.max(0, i - 1)], dx = b[0] - d0[0], dy = b[1] - d0[1], d = Math.hypot(dx, dy) || 1, r = per[i]; L.push([a[0] - dy / d * r, a[1] + dx / d * r]); R.unshift([a[0] + dy / d * r, a[1] - dx / d * r]); ex = dx / d; ey = dy / d; });
  const cap = []; if (round) { const e = q[n - 1], r = per[k], a0 = Math.atan2(ex, -ey); const s = Math.atan2(L[n - 1][1] - e[1], L[n - 1][0] - e[0]); for (let j = 1; j < 9; j++) { const t = s - Math.PI * j / 9; cap.push([e[0] + Math.cos(t) * r, e[1] + Math.sin(t) * r]); } }
  return [...L, ...cap, ...R];
}
const glow = (x, y, r, c, a) => { const gr = X.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(c, a)); gr.addColorStop(1, rgba(c, 0)); X.fillStyle = gr; X.fillRect(x - r, y - r, 2 * r, 2 * r); };

// a cloth fold: a dark wedge that starts wide at a pinch and dies out, with a light edge beside it
const fold = (p, w, dark, lite) => { ink(p, w, dark, { t0: .75, t1: .02, peak: .12, wob: 1 }); if (lite) ink(p.map(a => [a[0] + w * .42, a[1] - w * .5]), w * .5, lite, { t0: .3, t1: .02, peak: .25, a: .75, wob: .8 }); };

// ---- src/painted/2-hands.js ----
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

// ---- src/painted/3-kit.js ----
// Measures, the camera, and shapes that keep the same edge from frame to frame.
const D = Math.PI / 180, ANK = 0.08, BALL = 0.125;   // ankle height and ball of the foot, metres
function footFrame(l, i) {
  const q = l.foot, a = q.th * D, side = i ? 1 : -1, out = (5 + (q.out || 0)) * D * (i ? -1 : 1), c = Math.cos(a), n = Math.sin(a), co = Math.cos(out), so = Math.sin(out);      // toes point slightly outward
  const put = (f, u, s) => { const x = f * c + u * n, y = -f * n + u * c, z = s * side; return [q.x + x * co - z * so, q.y + y, q.z + x * so + z * co]; };
  const B = BALL, bend = (q.toe - q.th) * D, tc = Math.cos(a - q.toe * D);                                        // past the ball the toes bend on their own
  const toe = (f, u, s) => { const d = f - B, b = q.toe * D, f2 = B + d * Math.cos(b) - (u + ANK) * Math.sin(b) * 1, u2 = -ANK + (u + ANK) * Math.cos(b) + d * Math.sin(b); return put(f2, u2, s); };
  return { put, toe, a };
}

const S = { b: '#c67a52', s: '#8a4538', d: '#5b2a30', l: '#e6a273', h: '#f6c795', r: '#cf5440' };   // skin
const LINE = '#22151d', HL = HandLib;
let A = null;   // the person being painted
const D2 = Math.PI / 180, SC = 800, TIP = 9 * D2, cT = Math.cos(TIP), sT = Math.sin(TIP), GY = 1500; let PSI = 40 * D2, cP = Math.cos(PSI), sP = Math.sin(PSI); const view = a => { PSI = a * D2; cP = Math.cos(PSI); sP = Math.sin(PSI); };
let camx = 0;
const pj = p => { const x = p[0] - camx, z = p[2]; return [600 + (x * cP - z * sP) * SC, GY - (p[1] * cT - (x * sP + z * cP) * sT) * SC, x * sP + z * cP]; };
const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), sub = (a, b) => a.map((v, i) => v - b[i]), at3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u)), nrm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
// the number of points on every edge is remembered from the first frame, so brush edges do not crawl
let MEMO = {}, sc = 0, call = 0; const scope = () => { sc++; call = 0; }; { const raw = trace; trace = function (p, closed = true, step = 3) { const k = sc + '.' + call++ + '.' + p.length, n = p.length, segs = closed ? n : n - 1; let m = MEMO[k]; if (!m) m = MEMO[k] = Array.from({ length: segs }, (_, i) => { const b = p[i], c = p[(i + 1) % n]; return Math.max(3, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step)); });
  trace.last = m; const at = i => closed ? p[(i + n) % n] : p[clamp(i, 0, n - 1)], out = []; for (let i = 0; i < segs; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), q = 1 / 5.2, t1 = b[2] ? [(c[0] - b[0]) * .3, (c[1] - b[1]) * .3] : [(c[0] - a[0]) * q, (c[1] - a[1]) * q], t2 = c[2] ? [(c[0] - b[0]) * .3, (c[1] - b[1]) * .3] : [(d[0] - b[0]) * q, (d[1] - b[1]) * q];
    for (let j = 0; j < m[i]; j++) { const u = j / m[i], v = 1 - u, x = e => v * v * v * b[e] + 3 * v * v * u * (b[e] + t1[e]) + 3 * v * u * u * (c[e] - t2[e]) + u * u * u * c[e]; out.push([x(0), x(1)]); } } if (!closed) out.push(p[n - 1].slice(0, 2)); return out; }; }
// hair and other tapering shapes: the thickness uses the same remembered points, so tips are never cut
limb = function (c, round = true, step = 3) { const q = trace(c.map(a => [a[0], a[1]]), false, step), M2 = trace.last, n = q.length, m = c.length - 1, L = [], R = [], per = []; for (let i = 0; i < m; i++) for (let j = 0; j < M2[i]; j++) { const u = j / M2[i]; per.push(lerp(c[i][2], c[i + 1][2], u * u * (3 - 2 * u))); } per.push(c[m][2]);
  q.forEach((a, i) => { const b = q[Math.min(n - 1, i + 1)], d0 = q[Math.max(0, i - 1)], dx = b[0] - d0[0], dy = b[1] - d0[1], d = Math.hypot(dx, dy) || 1, r = per[i]; L.push([a[0] - dy / d * r, a[1] + dx / d * r]); R.unshift([a[0] + dy / d * r, a[1] - dx / d * r]); });
  const cap = []; if (round) { const e = q[n - 1], r = per[n - 1], s = Math.atan2(L[n - 1][1] - e[1], L[n - 1][0] - e[0]); for (let j = 1; j < 9; j++) { const t = s - Math.PI * j / 9; cap.push([e[0] + Math.cos(t) * r, e[1] + Math.sin(t) * r]); } } return [...L, ...cap, ...R]; };
// a limb with a fixed number of points
function lim(c, k = 14, sq = 1) { const n = c.length - 1, L = [], R = [], pt = (i, u) => { const a = c[Math.max(0, i - 1)], b = c[i], d = c[i + 1], e = c[Math.min(n, i + 2)]; return [0, 1, 2].map(q => .5 * (2 * b[q] + (d[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * d[q] - e[q]) * u * u + (3 * b[q] - a[q] - 3 * d[q] + e[q]) * u ** 3)); }, S = []; for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) S.push(pt(i, j / k)); S.push(c[n].slice(0, 3));
  S.forEach((s, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; L.push([s[0] - dy / d * s[2], s[1] + dx / d * s[2]]); R.unshift([s[0] + dy / d * s[2], s[1] - dx / d * s[2]]); });
  const cap = (p, q, o) => { const x = p[0] - o[0], y = p[1] - o[1], r = []; for (let j = 1; j < 8; j++) { const c = Math.cos(Math.PI * j / 8), n = Math.sin(Math.PI * j / 8) * sq; r.push([o[0] + x * c + y * n, o[1] + y * c - x * n]); } return r; }; return [...L, ...cap(L[L.length - 1], 0, S[S.length - 1]), ...R, ...cap(R[R.length - 1], 0, S[0])]; }
function hull(P, n = 48) { P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const x = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = A => { const h = []; for (const p of A) { while (h.length > 1 && x(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; }, H = [...half(P), ...half(P.slice().reverse())];
  const l = H.map((a, i) => Math.hypot(a[0] - H[(i + 1) % H.length][0], a[1] - H[(i + 1) % H.length][1])), T = l.reduce((a, b) => a + b, 0), o = []; let i = 0, acc = 0; for (let k = 0; k < n; k++) { const w = T * k / n; while (acc + l[i] < w) acc += l[i++]; o.push(at3(H[i].slice(0, 2), H[(i + 1) % H.length].slice(0, 2), (w - acc) / l[i])); } return o; }
const balls = L => { const o = []; for (const [p, r] of L) { const q = pj(p); for (let i = 0; i < 20; i++) o.push([q[0] + r * SC * Math.cos(i * Math.PI / 10), q[1] + r * SC * Math.sin(i * Math.PI / 10)]); } return hull(o); };
const B3 = (p, r) => { const q = pj(p); return [q[0], q[1], r * SC]; }, p2 = p => pj(p).slice(0, 2);
// several shapes painted as one form: one outline, one shadow, one light
function mass(polys, o) {
  const orient = q => area(q) < 0 ? q.slice().reverse() : q, U = (dx, dy, amp, tag) => { const P = new Path2D(); polys.forEach((q, i) => { q = orient(q); P.addPath(path(rough(q, amp, true, 11 * i + tag).map(a => [a[0] + dx, a[1] + dy]))); }); return P; }, tag = (++ids % 400) * 3.7, A = U(0, 0, o.am === undefined ? 1 : o.am, tag);
  const dk = o.far ? c => mix(c, '#4a2f45', o.far) : c => c, c = dk(o.c), s = dk(o.s || mix(o.c, '#2a1d3a', .42)), l = dk(o.l || mix(o.c, '#fff0c8', .3)), sh = o.sh === undefined ? 22 : o.sh, w = o.w || 3.4;
  X.save(); X.lineJoin = 'round'; X.strokeStyle = o.ink || mix(s, '#17101f', .6); X.lineWidth = w * 1.25; X.stroke(A); X.translate(-1.3, 1.5); X.lineWidth = w * 1.6; X.stroke(A); X.restore();
  X.save(); X.fillStyle = s; X.fill(A); X.clip(A); X.save(); X.clip(U(LIGHT[0] * sh, LIGHT[1] * sh * .5, o.am === undefined ? 2 : o.am, tag + 5)); X.fillStyle = l; X.fillRect(-200, -200, 1700, 2200); X.fillStyle = c; X.fill(U(-LIGHT[0] * (o.rim === undefined ? 8 : o.rim), -LIGHT[1] * (o.rim === undefined ? 8 : o.rim) * .5, o.am === undefined ? 2.2 : o.am, tag + 9)); X.restore(); if (o.in) o.in(s, l, c); X.restore();
}
// every part of a person gets its own number from its name, so the brush marks are the same whichever frame is drawn first
let KEY = {}, USED = {}; const keyOf = id => { if (!KEY[id]) { let n = 7; for (const c of id) n = (n * 31 + c.charCodeAt(0)) % 8191; while (USED[n]) n = (n + 1) % 8191; USED[n] = 1; KEY[id] = n + 1; } return KEY[id]; };
// ---------- the world: far hills stand still, the middle ground and the path slide by
const strips = {}; function strip(name, w, h, f) { const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; const o = X; X = own(c.getContext('2d')); X.scale(2, 2); seed = 91; ids = 9000; sc = 90000 + name.length; call = 0; for (const s of [-w, 0, w]) { X.save(); X.translate(s, 0); const a = ids, b = seed, d = sc; f(); ids = a; seed = b; sc = d; call = 0; X.restore(); } X = o; strips[name] = c; }
let PATH = 4136, MID = 1500;
function world() {
  strip('far', 1200, 1700, () => { X.fillStyle = '#f1e3c4'; X.fillRect(0, 0, 1200, 1700); for (let i = 0; i < 16; i++) dry([[60 + rnd() * 900, 120 + i * 55], [300 + rnd() * 600, 100 + i * 55], [700 + rnd() * 500, 90 + i * 55]], 90, i % 2 ? '#f8eed6' : '#ecd6ad', .5, { wet: .2, gap: 1.7 }); });
  { const c = strips.far, o = X; X = own(c.getContext('2d')); patch([[-20, 1010], [140, 930], [300, 965], [470, 860], [640, 950], [820, 890], [980, 960], [1220, 900], [1220, 1300], [-20, 1300]], '#c9c3a6', 5);   X = o; }
  strip('mid', MID, 500, () => { patch([[-10, 150, 1], [180, 95], [390, 140], [600, 80], [860, 130], [1120, 90], [1330, 140], [1510, 150, 1], [1510, 520, 1], [-10, 520, 1]], '#a3ab79', 5); patch([[-10, 260, 1], [260, 215], [520, 250], [800, 205], [1100, 250], [1510, 260, 1], [1510, 520, 1], [-10, 520, 1]], '#8f9c66', 5); for (const [x, y, k] of [[210, 120, 1], [250, 135, .7], [700, 105, 1.2], [770, 125, .8], [1180, 110, .9], [1390, 145, .7]]) { patch([[x - 46 * k, y + 8], [x - 38 * k, y - 34 * k], [x - 6 * k, y - 62 * k], [x + 30 * k, y - 44 * k], [x + 46 * k, y + 4], [x, y + 14]], '#66784c', 4); patch([[x - 6 * k, y - 50 * k], [x + 24 * k, y - 38 * k], [x + 34 * k, y - 8 * k], [x + 8 * k, y - 18 * k]], '#8fa35f', 3); } for (let i = 0; i < 26; i++) { const x = rnd() * 1500, y = 260 + rnd() * 200; dry([[x - 80, y + 8], [x, y], [x + 80, y - 6]], 30, i % 2 ? '#a9b178' : '#7d8b58', .5, { gap: 1.8 }); } });
  strip('path', Math.round(PATH), 560, () => { const W = PATH, n = 24, e = (y, a, k) => Array.from({ length: n + 1 }, (_, i) => [i * W / n, y + a * Math.sin(i * TAU / n * k) + a * .6 * Math.sin(i * TAU / n * (k + 3))]); patch([[-5, 60, 1], ...e(60, 8, 3), [W + 5, 60, 1], [W + 5, 600, 1], [-5, 600, 1]], '#cfae7f', 4); patch([[-5, 330, 1], ...e(330, 12, 5), [W + 5, 330, 1], [W + 5, 600, 1], [-5, 600, 1]], '#7f8f55', 4); patch([[-5, 385, 1], ...e(385, 14, 4), [W + 5, 385, 1], [W + 5, 600, 1], [-5, 600, 1]], '#66784c', 5);
    for (let i = 0; i < 70; i++) { const x = rnd() * W, y = 90 + rnd() * 210; dry([[x - 90, y + 4], [x, y], [x + 90, y - 4]], 22, i % 2 ? '#dcc096' : '#b8946a', .6, { gap: 1.8 }); } for (let i = 0; i < 26; i++) { const x = 60 + rnd() * (W - 120), y = 80 + rnd() * 230, r = 5 + rnd() * 15; patch([[x - r * 1.4, y + r * .5], [x - r, y - r * .5], [x + r * .2, y - r * .8], [x + r * 1.3, y - r * .1], [x + r * 1.2, y + r * .6]], '#8b7665', 1.2); patch([[x - r * .2, y - r * .6], [x + r * .8, y - r * .3], [x + r * .7, y], [x - r * .1, y - r * .15]], '#c7b294', .8); }
    for (let i = 0; i < 170; i++) { const back = i < 60, x = rnd() * W, y = back ? 66 + rnd() * 10 : 345 + rnd() * 40, h = (back ? 14 : 26) + rnd() * (back ? 22 : 46), b = -10 - rnd() * 22; ink([[x, y + 8], [x + b * .4, y - h * .5], [x + b, y - h]], back ? 4 : 6, ['#5d7348', '#8fa35f', '#a5a75c'][i % 3], { t0: .8, t1: .05, peak: .2 }); } });
}

const LAYERS = { bag(p = {}) {
form([[424, 800], [492, 786], [506, 800], [512, 896], [496, 916], [440, 926], [422, 908]], { c: '#8a5a36', w: 3.8, dir: 90, in: (d, l) => { patch([[410, 790], [452, 790], [456, 930], [410, 930]], d, 3); patch([[424, 850], [470, 872], [512, 846], [512, 858], [470, 888], [424, 864]], '#3d2424', 2); patch([[470, 800], [496, 796], [502, 838], [476, 850]], l, 2.5); } });
form([[463, 858], [480, 855], [482, 882], [465, 885]], { c: '#c29a4e', w: 2.6, grain: 0 });

},
map(p = {}) {
// ---------------------------------------------------------------- map roll behind the shoulder
at(735, 392, 24, 1, () => { form([[-24, 130, 1], [-25, -70, 1], [24, -72, 1], [25, 130, 1]], { c: '#dcc79c', w: 3, dir: 88, in: (d, l) => { patch([[-30, 140], [-30, -80], [-8, -80], [-10, 140]], '#a98a66', 2); patch([[12, 130], [13, -80], [19, -80], [19, 130]], '#f3e5c2', 1.5); } });
  form([[-25, -70], [0, -80], [24, -72], [2, -62]], { c: '#8d6c50', w: 2.4, grain: 0 }); ink([[-10, -71], [2, -75], [10, -70], [0, -67]], 2.6, '#4c3730'); form([[-27, -18], [26, -21], [26, -6], [-27, -3]], { c: '#b5432c', w: 2.4, grain: 0, in: d => patch([[-30, -22], [-8, -22], [-10, 0], [-30, 0]], d, 1) }); });

},
cowl(p = {}) {
form([[474, 440], [520, 404], [560, 398], [600, 430], [650, 398], [690, 402], [730, 436], [742, 486], [700, 530], [640, 566], [590, 574], [530, 552], [474, 516], [458, 476]], { c: '#b5432c', s: '#6e2329', l: '#dd6e3e', w: 4.4, dir: 14, in: (d, l) => {
  patch([[440, 440], [500, 430], [516, 490], [570, 540], [640, 560], [600, 590], [520, 570], [440, 510]], d, 4); patch([[700, 430], [730, 450], [734, 484], [690, 516], [640, 540], [668, 506], [702, 474]], l, 3.4);
  patch([[494, 432], [540, 486], [600, 504], [670, 480], [712, 430], [700, 470], [660, 506], [604, 526], [540, 508], [500, 470]], '#5a1b26', 3); patch([[470, 470], [530, 526], [590, 546], [660, 530], [610, 556], [530, 546], [474, 500]], '#5a1b26', 2.6); patch([[560, 500], [610, 506], [650, 494], [612, 516], [570, 512]], l, 2, .7); } });
form([[508, 430], [530, 396], [560, 386], [596, 430], [640, 388], [676, 392], [694, 424], [676, 462], [630, 488], [590, 492], [540, 474]], { c: '#c24b30', s: '#7a282b', l: '#ea8148', w: 4, dir: 10, in: (d, l) => {
  patch([[500, 420], [536, 420], [560, 460], [610, 480], [570, 500], [500, 480]], d, 3); patch([[660, 404], [684, 416], [672, 446], [634, 470], [650, 440]], l, 2.6); patch([[530, 398], [562, 392], [598, 440], [644, 392], [668, 394], [640, 436], [602, 460], [558, 440]], '#4a1621', 2.4); } });

} };

// ---- src/painted/4-paint.js ----
// The painter: reads a person (body, skin, face, hair, wear) and the solved joints, paints the figure.
let CV = null, MELT = null;   // the canvas being painted, and a spare one for the turn of the head
const TW = { d: '#5b2a30', s: '#8a4538', b: '#c67a52', l: '#e6a273', h: '#f6c795', r: '#cf5440' }, mulc = (c, k) => '#' + hex(c).map((v, i) => Math.round(clamp(v * k[i], 0, 255)).toString(16).padStart(2, '0')).join(''), lumi = a => .3 * a[0] + .59 * a[1] + .11 * a[2];
const ramp = b => b === TW.b ? { ...TW } : { b, s: mulc(b, [.71, .60, .70]), d: mulc(b, [.46, .36, .585]), l: mulc(b, [1.15, 1.27, 1.33]), h: mulc(b, [1.25, 1.52, 1.68]), r: mix(b, '#d8402c', .62) };
const conv = f => { const M = {}; return v => M[v] || (M[v] = (() => { if (v[0] === '#' && v.length === 7) return '#' + f(hex(v)).map(x => Math.round(clamp(x, 0, 255)).toString(16).padStart(2, '0')).join(''); const m = /^rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(.*)$/.exec(v); return m ? (m[4] ? 'rgba(' : 'rgb(') + f([+m[1], +m[2], +m[3]]).map(x => Math.round(clamp(x, 0, 255))).join(',') + m[4] : v; })()); };
// the approved hand is painted in the traveller's colours: move every tone to the same step of this person's skin
function skinPal(R) { if (R.b === TW.b) return null; const K = [[0, [0, 0, 0], [0, 0, 0]], ...['d', 's', 'b', 'l', 'h'].map(k => [lumi(hex(TW[k])), hex(TW[k]), hex(R[k])]), [255, [255, 255, 255], [255, 255, 255]]]; return conv(c => { const l = lumi(c); let i = 0; while (i < K.length - 2 && l > K[i + 1][0]) i++; const u = clamp((l - K[i][0]) / (K[i + 1][0] - K[i][0])); return c.map((v, j) => v + lerp(K[i][2][j], K[i + 1][2][j], u) - lerp(K[i][1][j], K[i + 1][1][j], u)); }); }
const tint = (from, to) => { if (!to || to === true || from === to) return null; const la = lumi(hex(from)), b = hex(to), lb = lumi(b); return conv(c => { const l = lumi(c), g = Math.pow((l + 6) / (la + 6), lb > la ? .8 : .95), o = b.map(v => v * g), t = clamp((g - 1) * .5, 0, .5); return o.map(v => Math.min(250, lerp(v, 235, t * .5))); }); };
function measure(w) {   // body words -> metres, for the engine's skeleton and for the painter
  const b = w.body, kid = b.age === 'child', old = b.age === 'old', H = b.height, k = H / 1.69, W = b.weight === undefined ? .12 : b.weight, dw = W - .12, hs = (b.head || 1) * (kid ? .9 : 1) * (old ? .97 : 1) * (1 + .05 * dw), foot = (b.feet || 1) * (kid ? .76 : lerp(1, k, .8)), hand = (b.hands || 1) * (kid ? .74 : .98 * lerp(1, k, .8) * (1 + .1 * dw)), headY = H - .138 * hs, sh = headY - (kid ? .166 : .192) * hs - .012 * dw, hip = H * (b.legs || 1) * (kid ? .478 : old ? .522 : .5355), ank = .08 * foot, leg = hip - ank;
  const dims = { hip, headY, sh, R: .14 * hs, ank, leg, thigh: leg * .503, shin: leg * .491, up: (kid ? .152 : .1627) * H, fo: (kid ? .138 : .145) * H, shW: .165 * k * (1 + .22 * dw) * (old ? .92 : 1) * (kid ? 1.02 : 1), hipW: .088 * k * (1 + .5 * dw), foot, hand };
  const wf = 1 + .55 * dw, B = b.belly || 0; return { dims, H, k, hs, W, wf, foot, hand, belly: B, kid, old, LT: k * (1 + .42 * dw) * (kid ? 1.02 : 1), AT: k * (1 + .42 * dw) * (kid ? 1.0 : 1), NT: k * (1 + .45 * dw) * (kid ? .92 : 1) * (old ? .9 : 1),
    prof(u) { const T = [[0, .100, .127], [.08, .100, .127], [.20, .102, .130], [.34, .115, .150], [.44, .075, .135], [.5, .05, .07]]; let i = 0; while (i < T.length - 2 && u > T[i + 1][0]) i++; const v = clamp((u - T[i][0]) / (T[i + 1][0] - T[i][0])), g = Math.exp(-Math.pow((u - .12) / .14, 2)) * B; return { a: (lerp(T[i][1], T[i + 1][1], v) * wf + .075 * g) * k, b: (lerp(T[i][2], T[i + 1][2], v) * wf + .035 * g) * k, c: .06 * g * k + (old ? .008 : 0) }; } };
}
function person(w) { const m = measure(w), R = ramp(w.skin); return Object.assign(w, { m, R, pal: skinPal(R), face: Object.assign({ cheek: 1, jaw: 1, chin: 1, chinW: 1, temple: 1, fore: 1, blush: 1, lines: 0 }, w.face) }); }
const skinFor = w => ({ name: w.name, look: 'v2', painted: true, body: { height: w.body.height, weight: w.body.weight || .12, belly: w.body.belly || 0, hunch: w.body.hunch || 0 }, motion: { weight: w.manner.weight, energy: w.manner.energy, ...(w.body.age === 'old' ? { age: 'elder' } : w.body.age === 'child' ? { age: 'child' } : {}) }, skin: w.skin, face: {}, hair: { style: 'short' }, wear: { top: { color: '#777777', sleeves: 1.2, length: .3 }, legs: { color: '#555555' } }, shoes: { style: 'boot', color: '#74482f' }, dims: w.m.dims });
const RING = Array.from({ length: 28 }, (_, i) => i * TAU / 28), VIS0 = 0;   // at 50 degrees, the angles round the body the camera can see: 0 = front, 90 = his right side

function figure(t) {
  const w = A.who, m = w.m, k = m.k, wr = w.wear, R = w.R; Object.assign(S, R);
  const q = A.pose(t), W0 = 2 * Math.PI * t / A.dur, PD = PSI / D2, BK = PD < 0, FRONT = Math.abs(PD) > 68, BS = BK ? -1 : 1, TS = BK ? Math.min(-PD * 2.4, 70 - PD) : 0, VIS = [178 - PD, 2 - PD], vc = (a, e = 4) => clamp(a, VIS[1] - e, VIS[0] + e), FAR = .3 * clamp((96 - Math.abs(PD)) / 46), TR = A.trail(t), ph = 2 * Math.PI * A.ph(t), ch = q.T3, lag = clamp(q.lag || 0, -.035, .035), cam = { psi: PSI, tip: TIP, s: SC, o: [600, GY] }; camx = 0;
  let LK = 'shadow', ln = 0; const tag = n => { LK = n; ln = 0; }, part = f => { const id = A.id + LK + ln++; sc = keyOf(id) * 200; call = 0; ids = sc * 40; PAL = null; f(); PAL = null; }, group = (n, f) => { const a = LK, b = ln; tag(n); f(); LK = a; ln = b; };
  // where things are on this body
  const surf3 = (u, deg, e = 0) => { const p = m.prof(u), a = deg * D2; return ch(u, p.c + (p.a + e) * Math.cos(a), (p.b + e) * Math.sin(a)); }, surfR = (u, deg, e) => p2(surf3(u, deg, e)), surf = (u, deg, e) => surfR(u, vc(deg, 10), e), surfT = (u, deg, e) => surf(u, deg + TS, e), surfM = (u, deg, e) => surf(u, BK ? 180 - deg : deg, e), ring = (u, e = 0) => RING.map(a => surfR(u, a / D2, e));
  const LP = (i, s) => { const l = q.legs[i]; return s <= 1 ? at3(l.hip, l.knee, s) : at3(l.knee, l.ank, s - 1); }, LD = (i, s) => { const l = q.legs[i], a = nrm(sub(l.knee, l.hip)), b = nrm(sub(l.ank, l.knee)); return nrm(at3(a, b, clamp((s - .8) / .4))); };
  const drape = (len, r0, r1) => { const r = s => lerp(r0, r1, Math.pow(clamp(s / len), .8)) * k, ax = d => nrm([-d[1], d[0], 0]), disc = (i, s) => { let c = LP(i, s), a = ax(LD(i, s)); if (BK) { const o = LP(1 - i, s), g = .30 * clamp(s / len); c = [lerp(c[0], o[0], g), lerp(c[1], o[1], g), c[2]]; a = nrm(at3(a, ax(LD(1 - i, s)), g)); } const z = r(s); return RING.map(g => p2(add(add(c, a, z * Math.cos(g)), [0, 0, z * Math.sin(g)]))); };
    const pt3 = (s, deg) => { const a0 = LP(0, s), a1 = LP(1, s), c = at3(a0, a1, .5), a = ax(nrm(add(LD(0, s), LD(1, s)))), sp = sub(a0, a1), z = r(s), g = deg * D2; return add(add(c, a, (z + Math.abs(sp[0] * a[0] + sp[1] * a[1]) / 2) * Math.cos(g)), [0, 0, (z + Math.abs(sp[2]) / 2) * Math.sin(g)]); };
    return { disc, pt3, pt: (s, deg) => p2(pt3(s, vc(deg, 14))), r }; };
  // ---- shadow
  part(() => { for (const l of q.legs) { const g = p2([l.ank[0] + .06 * k, 0, l.ank[2]]), h = clamp(1 - (l.ank[1] - .08) * 3, .3, 1) * m.foot; patch(Array.from({ length: 10 }, (_, i) => [g[0] - 10 + 128 * h * Math.cos(i * TAU / 10), g[1] + 8 + 26 * h * Math.sin(i * TAU / 10)]), '#5f4640', 2, .42 * clamp(h)); } const g = p2([q.P.x, 0, 0]), z = k * m.wf; patch(Array.from({ length: 12 }, (_, i) => [g[0] - 40 * k + 250 * z * Math.cos(i * TAU / 12), g[1] + 12 + 36 * z * Math.sin(i * TAU / 12)]), '#6f5148', 3, .3); });
  tag('map'); if (wr.map && !BK) part(() => { const a = p2(ch(.47, -.13 * k, .06 * k)); X.save(); X.translate(a[0], a[1] + lag * 500); X.scale(-k, k); X.translate(-716, -470); LAYERS.map(); X.restore(); });
  tag('cloak'); if (wr.cloak && !BK) part(() => { const N = 9, Q = 6, cA = p2(ch(.455, -.085 * k, .155 * k)), cB = p2(ch(.455, -.06 * k, -.10 * k)), P = (j, v) => { const u = j / N, o = 1 - u, w1 = Math.sin(ph * 2 - 3.4 * v - j * .55) * 13 * v + Math.sin(6 * W0 - 4.2 * v + j * .9) * 9 * v; return [lerp(cA[0] - 26, cB[0] + 30, u) - o * (120 * v + 95 * v * v) * TR - u * 22 * v * TR + w1 * (1 - .45 * u), lerp(cA[1], cB[1], u) - 6 + v * (655 - 60 * o) * k + lag * SC * v * .8 - 14 * v * o * Math.sin(ph * 2 - 2.6)]; };
    const tear = [-.05, .03, -.02, .05, .0, -.03, .04, -.01, .03, -.05], col = j => Array.from({ length: Q + 1 }, (_, i) => P(j, i / Q)), hem = Array.from({ length: N + 1 }, (_, j) => [...P(j, 1 + tear[j]), 1]), poly = [...col(0).slice(0, Q), ...hem, ...col(N).slice(0, Q).reverse()], c = wr.cloak;
    form(poly, { c, s: mulc(c, [.63, .62, .69]), l: mix(c, '#cfd6e8', .22), w: 4, grain: 0, in: (d, l) => { for (let j = 0; j < N; j++) { if (j === 3 || j === 6) continue; const a = col(j + [0, .2, 0, 0, .1, .3, 0, 0, .2][j]), b = col(j + [.45, .85, .3, 0, .75, .7, 0, .9, .6][j]); patch([...a, P(j, 1.12), P(j + .55, 1.12), ...b.reverse()], j % 3 === 1 ? mulc(c, [.5, .47, .57]) : d, 2.4); if (j % 3 === 0) { const e = col(j + .62), f = col(j + .85); patch([...e, P(j + .7, 1.12), ...f.reverse()], l, 2, .8); } } } }); });
  const HB = () => { const h = HAIRS[w.hair.style]; if (!h || !h.far) return; const f0 = A.face(t, ph, lag), side = (f0.sv || 0) >= .5; tag('hback'); part(() => { const h0 = p2(q.head); X.save(); X.translate(h0[0] + 2, h0[1] - 4); X.scale(m.hs, m.hs); X.translate(-604, -288); drawHead({ ...f0, only: 'far', side: side ? 1 : 0, yaw: side ? 0 : f0.yaw }); X.restore(); }); }; if (!BK) HB();
  const cD = wr.coat && drape(Math.max(.3, wr.coat.length), .100 * m.wf, (.112 + .026 * wr.coat.length) * m.wf * (wr.coat.flare || 1));
  if (wr.coat && wr.coat.length > .25) { tag('coatback'); part(() => { const L = wr.coat.length, c = mulc(wr.coat.color, [.42, .4, .52]); mass(BK ? [hull([...ring(.10, .002), ...[.3, .5].flatMap(v => [0, 45, 90, 135, 180, 225, 270, 315].map(g => p2(cD.pt3(L * v, g))))]), hull([.3, .6, .97].flatMap(v => [0, 45, 90, 135, 180, 225, 270, 315].map(g => p2(cD.pt3(L * v, g)))))] : [hull([...ring(.10, .006), ...cD.disc(0, L * .5), ...cD.disc(1, L * .5)]), hull([...cD.disc(0, L * .5), ...cD.disc(1, L * .5), ...cD.disc(0, L * .97), ...cD.disc(1, L * .97)])], { c, am: .4, sh: 10, w: 3.4 }); }); }
  // ---- one leg: skin or stocking, shoe on the approved foot, trousers
  const LEG = i => { const l = q.legs[i], far = i ? FAR : 0, H = l.hip, K = l.knee, N = l.ank, Z = u => at3(K, N, u), T = u => at3(H, K, u), dn = nrm(sub(N, K)), bk0 = nrm([dn[1], -dn[0], 0]), back = bk0[0] > 0 ? bk0.map(v => -v) : bk0, r = m.LT, fs = m.foot, tr = wr.trousers, so = wr.socks;
    const shin = (a, z) => { const P = [[.05, .050, 0], [.28, .054, .012], [.52, .046, .007], [.76, .037, 0], [.94, .034, 0]].filter(p => p[0] >= a - .13 && p[0] <= z + .05); return P.map(p => B3(add(Z(p[0]), back, p[2] * r), p[1] * r)); };
    if (!tr || tr.length !== 'long') part(() => { const bare = !wr.wraps && !(so && so.length >= 1), c = bare ? [B3(T(.5), .072 * r), B3(T(.82), .058 * r), B3(add(K, back, -.004), .052 * r), ...shin(.1, 1)] : shin(0, 1), col = bare ? { c: R.b, s: R.s, l: R.l, ink: '#4a1f26' } : { c: wr.wraps || so.color };
      mass([lim(c)], { ...col, far, sh: 24 * r, w: 3.4, in: d => { if (bare && !BK) { const kp = [add(K, back, -.05 * r), add(K, back, -.03 * r)].map((p, j) => p2(add(p, dn, j ? .02 * r : -.02 * r))); ink([[kp[0][0] - 12 * r, kp[0][1]], [kp[1][0], kp[1][1] + 6 * r], [kp[1][0] + 14 * r, kp[0][1] + 4]], 3, R.d, { a: .5 }); } if (wr.wraps) for (let j = 0; j < 6; j++) { const u = .22 + j * .115, a = B3(add(Z(u), back, .01), .052), n = p2(Z(u + .1)), o = p2(Z(u)), dx = n[0] - o[0], dy = n[1] - o[1], D = Math.hypot(dx, dy) || 1, nx = -dy / D, ny = dx / D, tl = j % 2 ? 12 : -10, e = [dx / D, dy / D], pt = s => [a[0] + nx * a[2] * 1.1 * s + e[0] * (tl * s + 9 * (1 - s * s)), a[1] + ny * a[2] * 1.1 * s + e[1] * (tl * s + 9 * (1 - s * s))]; ink([pt(-1), pt(0), pt(1)], 4.2, i ? '#33283a' : '#4b3c48', { t0: .6, t1: .4, wob: .6 }); } if (bare && BK) { const z = .03 * r, P = (u, f) => p2(add(Z(u), [0, 0, f * r])); ink([P(-.02, -.034), P(.012, -.004), P(-.006, .032)], 4.4, R.d, { a: .55 }); ink([P(.10, -.022), P(.26, -.030), P(.42, -.012)], 3.6, R.s, { a: .8, t0: .1, t1: .05 }); ink([P(.12, .020), P(.28, .034), P(.44, .016)], 4, R.l, { a: .8, t0: .1, t1: .05 }); } } }); });
    if (so && so.length < 1) part(() => { const a = 1 - so.length, c = [a, lerp(a, 1, .4), 1].map((u, j) => B3(add(Z(u), back, .006 * r), [.050, .044, .038][j] * r)); mass([lim(c, 10, .3)], { c: so.color, far, sh: 18, w: 3.2 }); });
    const SHOE = foot => part(() => { const F0 = footFrame(l, i), o = [l.foot.x, l.foot.y, l.foot.z], sz = p => add(o, sub(p, o), fs), pt = (...a) => sz(F0.put(...a)), toe = (...a) => sz(F0.toe(...a)), kk = -ANK, up = u => add(N, nrm(sub(K, N)), u * fs), bl = a => balls(a.map(([p, x]) => [p, x * fs])), sc0 = wr.shoes.color, dk = mulc(sc0, [.45, .43, .55]), low = wr.shoes.style === 'shoe', thick = Math.min(1.18, r / fs), B = (p, x) => B3(p, x * fs * thick);
      const rear = bl([low ? [pt(-.014, kk + .058, 0), .037] : [pt(-.004, .0, 0), .043], [pt(-.028, kk + .046, 0), .040], [pt(.055, kk + .052, 0), .036], [pt(.112, kk + .040, .014), .032], [pt(.105, kk + .036, -.018), .030]]), front = bl([[pt(.105, kk + .038, .014), .033], [pt(.100, kk + .036, -.018), .030], [toe(.165, kk + .036, .016), .031], [toe(.150, kk + .033, -.018), .028]]), shaft = low ? bl([[pt(-.012, kk + .062, 0), .035], [pt(.03, kk + .056, 0), .034]]) : lim([...(foot ? [] : [B(up(.155), .046), B(up(.07), .043)]), ...(foot ? [B(up(.03), .042)] : []), B(up(0), .043)]);
      if (low && !foot) { const sc = wr.socks ? wr.socks.color : w.skin; mass([lim([B3(up(.07), .031 * fs), B3(up(.02), .031 * fs), B3(up(-.02), .033 * fs)]), bl([[pt(-.004, -.012, 0), .034], [pt(.035, kk + .062, 0), .030]])], { c: sc, far, sh: 12 * fs, rim: .01, w: .01 }); }
      const sole = [bl([[pt(-.052, kk + .010, .016), .013], [pt(-.052, kk + .010, -.016), .013], [pt(.11, kk + .010, .036), .013], [pt(.10, kk + .010, -.038), .013]]), bl([[pt(.11, kk + .010, .036), .013], [pt(.10, kk + .010, -.038), .013], [toe(.183, kk + .011, .026), .013], [toe(.165, kk + .011, -.026), .013]])];
      const SOLE = () => mass(sole, { c: '#33222a', far, sh: 4, rim: 3, w: 3 }), sn = BK ? nrm(sub(F0.put(0, -1, 0), F0.put(0, 0, 0))) : 0, under = BK && dep(sn) > .42; if (!under) SOLE(); mass([shaft, rear, front], { c: sc0, far, sh: 26 * fs, w: 3.6, in: (d, l2) => { if (BK) { const hp = (u, f) => p2(pt(-.055 + .01 * u / .05, kk + u, f)); ink([hp(.018, 0), hp(.05, 0), hp(.085, 0)], 3.4 * fs, dk, { a: .8 }); ink([hp(.050, -.036), hp(.060, -.012), hp(.060, .012), hp(.050, .036)], 4 * fs, dk, { a: .7 }); const lz = i ? 1 : -1; patch([hp(.030, .012 * lz), hp(.045, .030 * lz), hp(.075, .028 * lz), hp(.075, .012 * lz)], l2, 1.2, .7); return; } for (const [a, b] of low ? [[pt(.06, -.018, .045), pt(.08, -.028, -.045)]] : [[pt(.02, .012, .045), pt(.045, -.002, -.045)], [pt(.045, -.012, .045), pt(.07, -.022, -.045)], [pt(.075, -.026, .045), pt(.095, -.034, -.045)]]) { const o2 = add(at3(a, b, .5), [.012, .014, 0]); fold([p2(a), p2(o2), p2(b)], 8 * fs, dk); } const h = p2(toe(.15, kk + .055, .012)); patch([[h[0] - 20 * fs, h[1] + 2], [h[0], h[1] - 9 * fs], [h[0] + 19 * fs, h[1] - 2], [h[0] + 12 * fs, h[1] + 9 * fs], [h[0] - 10 * fs, h[1] + 11 * fs]], l2, 1.2, .75); } });
      if (!low && !foot) mass([lim([B(up(.20), .054), B(up(.17), .055), B(up(.135), .051)], 8, .22)], { c: mulc(sc0, [.94, .93, .92]), far, sh: 26 * fs, w: 3 }); if (under) { mass(sole, { c: '#4a343a', far, sh: 6, rim: 3, w: 3 }); for (const f of [-.01, .03, .09, .12]) ink([p2(pt(f, kk - .004, -.026)), p2(pt(f + .006, kk - .004, 0)), p2(pt(f, kk - .004, .026))], 4 * fs, '#2b1a22', { t0: .6, t1: .6 }); } }), up0 = BK && dep(sub(N, K)) > .10 * k, kick = BK && dep(sub(N, K)) > .16 * k; tuck = up0 && tr && tr.length === 'long'; if (!up0 || tuck) BK ? group('shoe' + i, SHOE) : SHOE();
    if (tr && BK) group('trs' + i, () => part(() => { const long = tr.length === 'long', DK = mulc(tr.color, [.42, .37, .55]), kc = add(K, back, -.004), P = (p, z, f = 0) => p2(add(p, [-.05 * r, 0, z * r])), c1 = [B3(add(H, [0, .01, 0]), .086 * r), B3(T(.32), .083 * r), B3(T(.7), .066 * r), B3(kc, .057 * r)], c2 = [B3(kc, .057 * r), ...(long ? [B3(add(Z(.28), back, .013 * r), .058 * r), B3(add(Z(.58), back, .006 * r), .051 * r), B3(Z(.8), .051 * r)] : [B3(add(Z(.13), back, .004), .063 * r), B3(add(Z(.2), back, .006), .058 * r)])], op = { c: tr.color, s: mulc(tr.color, [.58, .55, .7]), far, sh: 30 * r, rim: 9, w: 3.8 };
      mass([lim(c1, 14, 1), lim(c2, 14, long ? .3 : 1)], { ...op, in: (d, l2) => { fold([P(K, -.066), P(add(K, dn, .008), -.01), P(add(K, dn, -.004), .05)], 12 * r, DK, l2); fold([P(T(.90), .060), P(T(.93), .01), P(T(.90), -.04)], 9 * r, DK, l2); if (long) { fold([P(Z(.74), .06), P(Z(.71), .01), P(Z(.73), -.05)], 10 * r, DK, l2); fold([P(Z(.62), -.05), P(Z(.59), 0), P(Z(.55), .04)], 8 * r, DK); dry([P(Z(.10), .016), P(Z(.4), .02), P(Z(.72), .014)], 22 * r, l2, .4, { gap: 1.9, wet: .15 }); } dry([P(T(.3), .02), P(T(.6), .02), P(T(.88), .018)], 26 * r, l2, .4, { gap: 1.9, wet: .15 }); } });
      if (kick && long) mass([lim(c2, 14, .3)], { ...op, in: (d, l2) => { if (long) fold([P(Z(.5), -.05), P(Z(.46), 0), P(Z(.5), .05)], 9 * r, DK, l2); } }); }));
    if (up0) group('shob' + i, () => SHOE(tuck));
    if (tr && !BK) part(() => { const long = tr.length === 'long', hv = nrm(sub(K, H)), bend = clamp(Math.hypot(...sub(at3(H, N, .5), K)) / .16), kc = add(K, back, -.004), c = [B3(add(H, [0, .01, 0]), .086 * r), B3(T(.32), .083 * r), B3(T(.7), .066 * r), B3(kc, .057 * r), ...(long ? [B3(add(Z(.28), back, .013 * r), .058 * r), B3(add(Z(.58), back, .006 * r), .051 * r), B3(Z(.8), .051 * r)] : [B3(add(Z(.13), back, .004), .063 * r), B3(add(Z(.2), back, .006), .058 * r)])];
      mass([lim(c, 14, long ? .3 : 1)], { c: tr.color, s: mulc(tr.color, [.58, .55, .7]), far, sh: 30 * r, rim: 9, w: 3.8, in: (d, l2) => { const DK = mulc(tr.color, i ? [.31, .28, .48] : [.42, .37, .55]), fx = back.map(v => -v), F2 = (p, f, z = 0) => FRONT ? p2(add(p, [.05 * r, 0, (i ? -1 : 1) * f * r])) : p2(add(add(p, fx, f * r), [0, 0, z * r]));
        fold([F2(K, -.066, .02), F2(add(K, dn, .012), -.02, .05), F2(add(K, dn, .03), .045, .03)], (13 + 8 * bend) * r, DK, l2); fold([F2(Z(.03), -.066, .02), F2(T(.93), -.02, .05), F2(T(.86), .03, .04)], (8 + 9 * bend) * r, DK, l2);
        if (long) { fold([F2(Z(.74), .06, .02), F2(Z(.70), .01, .05), F2(Z(.72), -.05, .02)], 10 * r, DK, l2); fold([F2(Z(.64), -.06), F2(Z(.60), -.01, .05), F2(Z(.55), .04, .02)], 9 * r, DK); } else { fold([F2(Z(.17), -.07), F2(Z(.12), -.01, .05), F2(Z(.13), .05, .02)], 11, DK, l2); fold([F2(Z(.15), .07), F2(Z(.19), .02, .05), F2(Z(.17), -.03, .03)], 9, DK); }
        dry([F2(T(.12), .01, .05), F2(T(.5), .015, .05), F2(T(.85), .02, .05)], 26 * r, l2, .4, { gap: 1.9, wet: .15 }); if (long) dry([F2(Z(.12), .005, .05), F2(Z(.4), .005, .05), F2(Z(.72), .005, .05)], 20 * r, l2, .35, { gap: 1.9, wet: .15 });
        patch([F2(add(K, hv, -.03 * r), .03, .02), F2(add(K, hv, -.012 * r), .056, .01), F2(add(K, dn, .012 * r), .05, .02), F2(K, .025, .04)], l2, 1.4, .16); } }); });
  };
  // ---- one arm: the approved hand, then the sleeve
  const st = wr.shirt, ct = wr.coat, sa = ct && !ct.sleeveless ? { color: ct.color, sleeves: ct.sleeves || 'long' } : st, brush = (P, w, c, a = .42) => dry(P, w * k, c, a, { gap: 1.9, wet: .15 }), seam = !wr.cowl && !wr.shawl;
  const ARM = (i, fore) => { const a = q.arms[i], far = i ? FAR : 0, V = u => at3(a.sh, a.el, u), E = u => at3(a.el, a.wr, u), r = m.AT, lift = q.lift ? q.lift[i] : 0, sl = sa.sleeves;
    part(() => { PAL = w.pal; HL.arm(X, { el: sl === 'short' ? a.el : E(sl === 'long' ? .5 : .14), wr: a.wr, sh: sl === 'short' && fore !== 2 ? V(.25) : null, i, turn: q.turn[i], hand: q.hand[i], flex: q.flex[i], size: m.hand, fat: r / m.hand, cam, dark: i ? FAR * .93 : 0 }); });
    if (!i && wr.bracer) part(() => { const c = [B3(E(.54), .040), B3(E(.72), .036), B3(E(.92), .031)]; mass([lim(c, 10, .2)], { c: wr.bracer, sh: 18, w: 3.3, in: () => { for (const u of [.6, .72, .84]) { const o = B3(E(u), .037), n = p2(E(u + .1)), dx = n[0] - o[0], dy = n[1] - o[1], d = Math.hypot(dx, dy) || 1; ink([[o[0] - dy / d * o[2], o[1] + dx / d * o[2]], [o[0] + dx / d * 7, o[1] + dy / d * 7], [o[0] + dy / d * o[2], o[1] - dx / d * o[2]]], 3, '#2c1a1c', { t0: .5, t1: .5, wob: .4 }); } } }); });
    if (fore) { ln++; } if (fore === 2 && sl === 'short') return;
    part(() => { const sag = [-.004, lag * .5, 0], S0 = B3(add(a.sh, [0, -.13 * Math.max(0, r - 1), 0]), .066 * lerp(1, r, .72)), end = sl === 'short' ? [B3(add(V(.3), sag), .068 * r), B3(add(V(.62), sag), .070 * r)] : [B3(add(V(.38), sag), .061 * lerp(1, r, .9)), B3(add(V(.75), sag), .053 * r), B3(a.el, .050 * r), ...(sl === 'long' ? [B3(E(.3), .049 * r), B3(E(.65), .043 * r), B3(E(.84), .039 * r)] : [B3(E(.2), .048 * r)])], c = fore && sl !== 'short' ? (wr.shawl || fore === 2 ? [B3(E(-.07), .056 * r), B3(E(.18), .055 * r), ...end.slice(3)] : [B3(V(.62), .058 * r), B3(V(.85), .057 * r), ...end.slice(2)]) : sl === "short" ? [B3(add(a.sh, [0, -.014, (i ? 1 : -1) * .062 * k]), .034 * r), B3(add(a.sh, [0, -.026, (i ? 1 : -1) * .010 * k]), .054 * r), ...end] : [B3(add(a.sh, [0, -.026 - .035 * Math.max(0, r - 1), (i ? 1 : -1) * .062 * k]), .040 * lerp(1, r, .6)), B3(add(a.sh, [0, -.043 - .10 * Math.max(0, r - 1), (i ? 1 : -1) * .010 * k]), .057 * lerp(1, r, .72)), ...end];
      const cs = sa.color, DK = mulc(cs, i ? [.40, .36, .46] : [.55, .48, .6]), op = { c: cs, s: mulc(cs, [.70, .65, .75]), far };
      mass([...(sl === 'short' || fore === 2 ? [] : [lim([B3(a.el, .050 * r), B3(E(.22), .048 * r)], 10, 1)]), lim(c, 14, fore && sl !== 'short' ? (wr.shawl || fore === 2 ? .5 : .1) : sl === 'rolled' ? 1 : .25)], { ...op, sh: 26 * r, rim: 10, w: 3.8, in: (d, l2) => { const v = nrm(sub(a.el, a.sh)), f = nrm([v[1], -v[0], 0]), FF = (p, z, y = .04) => FRONT ? p2(add(p, [.06 * r * BS, 0, (i ? 1 : -1) * BS * z * r * .92])) : p2(add(add(p, f, z * r), [0, 0, y * r])), fz = (1 - clamp(lift * 1.6)) * clamp((80 - PD) / 18);
        if (sa.stripes) for (let u = .02; u < .7; u += .14) { const b = at3(a.sh, a.el, u), n = p2(at3(a.sh, a.el, u + .1)), o = p2(b), dx = n[0] - o[0], dy = n[1] - o[1], D = Math.hypot(dx, dy) || 1, R0 = .075 * r * SC; ink([[o[0] - dy / D * R0, o[1] + dx / D * R0], [o[0] + dx / D * 9 * r, o[1] + dy / D * 9 * r], [o[0] + dy / D * R0, o[1] - dx / D * R0]], 11 * r, i ? mix(sa.stripes, '#4a2f45', FAR) : sa.stripes, { t0: .9, t1: .9, wob: .5 }); }
        brush([FF(V(.15), .02, .05), FF(V(.5), .03, .05), FF(V(.95), .02, .05)], 26 * r, l2, .45);
        if (sl !== 'short') { fold([FF(V(.98), .07), FF(V(.93), 0), FF(V(.80), -.05)], 15 * r, DK, l2); fold([FF(E(.03), .07), FF(E(.05), .0), FF(V(1), -.05)], 12 * r, DK, l2); if (sl === 'long') { fold([FF(E(.5), .06), FF(E(.46), 0), FF(E(.38), -.05)], 10 * r, DK, l2); } }
        if (fz > .05) { fold([FF(V(.18), -.05), FF(V(.42), -.01), FF(V(.6), .03)], 11 * fz * r, i ? DK : mulc(cs, [.62, .57, .68]), l2); if (sl !== 'short') fold([FF(V(.72), .07), FF(V(.66), .02), FF(V(.55), -.02)], 9 * fz * r, DK); } } });
      const cuff = sl === 'rolled' ? [[E(.10), .055], [E(.24), .055], [E(.38), .050]] : sl === 'long' ? [[E(.80), .042], [E(.88), .042], [E(.95), .039]] : [[add(V(.56), sag), .071], [add(V(.62), sag), .073], [add(V(.68), sag), .071]];
      mass([lim(cuff.map(([p, x]) => B3(p, x * r)), 8, .22)], { ...op, sh: 22 * r, w: 3.5, in: () => { if (sl !== 'rolled') return; const a1 = B3(E(.27), .06 * r), n = p2(E(.4)), dx = n[0] - a1[0], dy = n[1] - a1[1], d = Math.hypot(dx, dy) || 1; ink([[a1[0] - dy / d * a1[2], a1[1] + dx / d * a1[2]], [a1[0] + dx / d * 8, a1[1] + dy / d * 8], [a1[0] + dy / d * a1[2], a1[1] - dx / d * a1[2]]], 3, DK, { t0: .5, t1: .4, wob: .5 }); } });
      // the shoulder grows out of the chest: no line between them
      if ((!i || FRONT) && !(BK && i && wr.drape) && !fore && seam && (ct ? ct.color : bodyC) === cs && !sa.stripes) { const zs = i ? -1 : 1, cz = BK ? .74 : ct ? .62 : wr.drape && i ? .7 : .42, n0 = ch(.405, 0, zs * m.dims.shW * cz), n1 = ch(.345, .0, zs * m.dims.shW * Math.max(.56, cz)); X.save(); X.fillStyle = far ? mix(cs, '#4a2f45', far) : cs; X.fill(path(hull([...balls([[add(n0, [0, -.014 * r, 0]), .026 * r], [add(a.sh, [0, -.032 - .06 * Math.max(0, r - 1), -zs * .055 * k]), .034 * r], [add(V(.22), [0, -.01, 0]), .034 * r]])]))); X.restore(); } });
  };
  // ---- cloth round the hips and legs
  const sk = wr.skirt, bodyC = sk && sk.bodice ? sk.color : st.color, dr = drape(sk ? sk.length : 1, (sk ? .080 : .092) * m.wf, sk ? (sk.length > 1.2 ? .165 : m.kid ? .150 : .112) * (sk.wide || 1) : .09), hang = [-.02 * TR, lag * .5, 0];
  const RP = BK || q.gone ? rearParts({ q, w, m, k, wr, R, VIS, PD, part, tag, surf, surf3, ring, ch, LP, LD, drape, cD, dr, lag, ph, W0, TR, TRAP: lo => TRAP(lo), bodyC, brush, FAR, nk: () => nk }) : null;
  const dep = p => p[0] * sP + p[2] * cP, early = i => BK && (q.hid[i] || (i === 1 && !FRONT)); if (BK) { for (const i of [1, 0]) if (early(i)) group('arm' + i, () => ARM(i)); } else if (q.gone) { for (const i of [1, 0]) if (q.gone[i]) group('arm' + i, () => ARM(i)); } else if (!FRONT) group('arm1', () => ARM(1)); if (BK && wr.apron) RP.apronIn(); if (PD > 58 && wr.cowl) TAIL(); { const d = i => q.legs[i].ank[0] * sP + q.legs[i].ank[2] * cP, o = (FRONT || BK) && d(1) > d(0) + .03 ? [0, 1] : [1, 0]; for (const i of o) group('leg' + i, () => LEG(i)); } if (BK && A.seat) A.seat();
  tag('skirt'); if (sk) part(() => { const L = sk.length, lv = Array.from({ length: Math.max(3, Math.ceil(L / .22) + 1) }, (_, i, a) => L * i / Math.max(2, Math.ceil(L / .22))), top = ring(.10, .004), polys = [hull([...top, ...dr.disc(0, 0), ...dr.disc(1, 0)])]; for (let i = 0; i + 1 < lv.length; i++) polys.push(hull([...dr.disc(0, lv[i]), ...dr.disc(1, lv[i]), ...dr.disc(0, lv[Math.min(i + 2, lv.length - 1)]), ...dr.disc(1, lv[Math.min(i + 2, lv.length - 1)])]));
    const n = 12, hem = i => lerp(VIS[0] + 8, VIS[1] - 8, i / n), dn = nrm(add(LD(0, L), LD(1, L)));
    if (sk.hem === 'torn') { const J = [0, .012, .03, .008, .042, .004, .022, .046, .008, .032, .002, .016, 0]; polys.push([...Array.from({ length: n + 1 }, (_, i) => dr.pt(L * .8, hem(i))), ...Array.from({ length: n + 1 }, (_, i) => p2(add(dr.pt3(L, hem(n - i)), dn, J[n - i] * k)))]); }
    mass(polys, { c: sk.color, am: .25, s: mulc(sk.color, [.64, .63, .72]), sh: 38 * k, rim: 10, w: 4, in: (d, l) => { const deep = mulc(sk.color, [.45, .44, .55]), strip = (a, d0, d1, c, o) => { a += TS; const s = lv.slice(1), sway = 5 * Math.sin(ph * 2 - a * .05); patch([surf(.10, a + d0 * .4), ...s.map(v => dr.pt(v, a + lerp(d0 * .4, d0, v / L) + sway * v / L)), dr.pt(L * 1.12, a + d0 + sway), dr.pt(L * 1.12, a - d1 + sway), ...s.slice().reverse().map(v => dr.pt(v, a - lerp(d1 * .3, d1, v / L) + sway * v / L)), surf(.10, a - d1 * .3)], c, 2.2, o); };
      const wedge = (a, z, v0, v1, c, o) => { a += TS; const P = [0, .35, .7, 1].map(u => lerp(v0, v1, u)), W2 = u => z * (v1 > v0 ? u : 1), sw = v => 4 * Math.sin(ph * 2 - a * .05) * v / L; patch([...P.map((v, i) => dr.pt(v, a + W2([0, .35, .7, 1][i]) + sw(v))), ...P.slice().reverse().map((v, i) => dr.pt(v, a - W2([1, .7, .35, 0][i]) + sw(v)))], c, 2.2, o); };
      strip(114, 24, 18, d); if (L < 1.2) { strip(66, 4, 6, deep, .85); strip(36, 5, 5, d); strip(10, 4, 5, deep, .85); strip(-38, 4, 12, d, .9); strip(24, 4, 3, l, .7); strip(-6, 3, 2, l, .5); }
      else { wedge(74, 7, .1, L * 1.1, d); wedge(52, 4, .75, L * 1.1, deep, .8); wedge(28, 6, .3, L * 1.1, d); wedge(4, 4, .9, L * 1.1, deep, .7); wedge(-20, 6, .2, L * 1.1, d); wedge(-44, 8, .5, L * 1.1, deep, .6); wedge(40, 4, .5, L * 1.1, l, .6); wedge(-8, 3, .6, L * 1.1, l, .5); for (const [a, b] of [[60, 48], [20, 14], [-12, -16]]) fold([surfT(.09, a), dr.pt(.12, a - 2 + TS), dr.pt(.42, b + TS)], 9 * k, deep); }
      brush([dr.pt(L * .12, 20 + TS), dr.pt(L * .5, 21 + TS), dr.pt(L * .94, 22 + TS)], 34, l); brush([dr.pt(L * .2, 86 + TS), dr.pt(L * .6, 88 + TS), dr.pt(L * .95, 90 + TS)], 30, deep, .3);
      if (sk.dots) for (let v = .16, r0 = 0; v < L * .93; v += .115, r0++) for (let g = VIS[1] + 4 + (r0 % 2) * 11; g < VIS[0]; g += 22) { const c = dr.pt(v, g); X.fillStyle = sk.dots; X.beginPath(); X.ellipse(c[0], c[1], 5.5 * k, 6 * k, 0, 0, TAU); X.fill(); }
      for (const [v, c, z] of sk.bands || []) ink(Array.from({ length: 13 }, (_, i) => dr.pt(L * v, hem(i))), (z || 14) * k, c, { t0: .9, t1: .9, wob: .8 });
      if (BK && !sk.hem && Array.from({ length: 13 }, (_, i) => dr.pt(L, hem(i))).some((p, i) => p2(dr.pt3(L, 180 - hem(i)))[1] > p[1] + 14)) patch([...Array.from({ length: 13 }, (_, i) => dr.pt(L * 1.0, hem(i))), p2(add(dr.pt3(L, hem(12)), [0, -.3, 0])), p2(add(dr.pt3(L, hem(0)), [0, -.3, 0]))], mulc(sk.color, [.45, .4, .52]), 2);
      if (sk.trim) ink(Array.from({ length: 13 }, (_, i) => dr.pt(L * .955, hem(i))), 13 * k, sk.trim, { t0: .9, t1: .9, wob: .8 }); if (sk.laces && !BK) for (const v of [.2, .42, .64, .84]) cross2(dr.pt(L * v, 6)); } }); });
  function cross2([x, y]) { ink([[x - 8, y - 5], [x + 8, y + 5]], 4, '#e6d7ae', { t0: .5, t1: .5, wob: .2 }); ink([[x - 8, y + 5], [x + 8, y - 5]], 3.4, '#cdb888', { t0: .5, t1: .5, wob: .2 }); }
  const hd = p2(q.head), nk = p2(ch(.47, .02 * k, 0)), nr = m.NT, hs = m.hs;
  const NECK = () => part(() => mass([lim([[nk[0], nk[1] + 20 * k, 50 * nr], [lerp(nk[0], hd[0], .5), lerp(nk[1], hd[1], .5) + 10 * hs, 40 * nr], [hd[0] - 4, hd[1] + 40 * hs, 38 * nr]], 10)], { c: R.b, s: R.s, l: R.l, sh: 40 * nr, w: 3.2, ink: '#4a1f26' }));
  const fb = BK ? A.face(t, ph, lag) : null, RHEAD = stage => { tag('r' + stage); part(() => { X.save(); X.translate(hd[0] + 2, hd[1] - 4); X.scale(hs, hs); rearHead(fb, stage); X.restore(); }); }; if (BK && fb.rear > 0) RHEAD('skin');
  if (seam || BK) { tag('neck'); NECK(); }
  const TRAP = lo => [0, 1].map(i => { const z = i ? -1 : 1, a = q.arms[i].sh, r = m.AT; return balls([lo ? [ch(.462, -.02 * k, z * .058 * k), .014 * k] : [ch(.492, -.012 * k, z * .046 * k), .012 * k], [ch(lo ? .415 : .44, 0, z * .06 * k), .05 * k], [add(a, [0, -.030 - .05 * Math.max(0, r - 1), -z * .026 * k]), .034 * r], [ch(.36, 0, z * .06 * k), .06 * k]]); });
  tag('torso'); part(() => { const e = .003, polys = [...(wr.cowl || wr.shawl || w.body.belly > .5 ? [] : TRAP()), ...(BK && !wr.cowl && !wr.shawl ? [balls([[ch(.486, -.02 * k, .046 * k), .013 * k], [ch(.486, -.02 * k, -.046 * k), .013 * k], [ch(.43, -.01 * k, .06 * k), .03 * k], [ch(.43, -.01 * k, -.06 * k), .03 * k]])] : []), hull([...ring(.45, e), ...ring(.34, e)]), hull([...ring(.34, e), ...ring(.24, e)]), hull([...ring(.24, e), ...ring(.14, e)]), hull([...ring(.14, e), ...ring(.05, e)])]; if (!sk) polys.push(hull([...ring(.05, .010), ...dr.disc(0, .12), ...dr.disc(1, .12)]));
    mass(polys, { c: bodyC, am: .5, s: mulc(bodyC, [.66, .63, .72]), sh: 40 * k * m.wf, rim: 10, w: 4, in: (d, l) => { const deep = mulc(bodyC, [.46, .45, .56]);
      if (st.stripes && !(sk && sk.bodice)) for (let u = wr.bib ? .115 : .06; u < .47; u += .055) ink([.09, .27, .44, .62, .80, 1.0].map(v => surf(u, lerp(VIS[0], VIS[1], v) + (v === 1 ? 3 : 0), .004)), 11 * k, st.stripes, { t0: .9, t1: .9, wob: .6 });
      if (wr.strap || m.belly > .5) patch([surfT(.12, 20), surfT(.2, 60), surfT(.36, 100), surfT(.30, 112), surfT(.15, 72), surfT(.08, 30)], m.belly > .5 ? d : deep, 2, m.belly > .5 ? .7 : 1); else patch([surfT(.44, 78), surfT(.36, 84), surfT(.22, 80), surfT(.06, 74), surfT(.03, 130), surfT(.44, 130)], d, 2.4, .8); if (m.belly < .5 && !wr.strap) { fold([surfT(.31, 104), surfT(.285, 66), surfT(.29, 38)], 11 * k, d, l); fold([surfT(.155, 96), surfT(.135, 52), surfT(.15, 16)], 10 * k, d, l); fold([surfT(.10, -40), surfT(.12, -12), surfT(.10, 14)], 8 * k, d); } if (m.belly < .5 && wr.strap) patch([surfT(.30, -30), surfT(.24, 10), surfT(.13, 40), surfT(.13, 20), surfT(.2, -10), surfT(.24, -40)], d, 2);
      else if (m.belly >= .5) { fold([surfT(.30, 100), surfT(.27, 60), surfT(.28, 25)], 12, d, l); fold([surfT(.10, 112), surfT(.07, 70), surfT(.08, 30)], 13, deep); }
      if (!wr.apron && !wr.bib && !wr.shawl) { brush([surfT(.38, 14), surfT(.25, 18), surfT(.09, 14)], 44, l); brush([surfT(.33, 74), surfT(.2, 70), surfT(.08, 66)], 26, deep, .3); }
      if (BK) RP.back(d, l, deep);
      if (st.knit) { for (const g of BK ? [96, 122, 148, 174, 200, 226, 252] : [96, 66, 38, 12, -14, -42]) { if (g < VIS[1] - 2 || g > VIS[0]) continue; for (let u = .10; u < .42; u += .026) { const c0 = surf(u, g), c1 = surf(u + .013, g + 4), c2 = surf(u + .013, g - 4); ink([c1, c0, c2], 3, u > .26 ? d : deep, { t0: .5, t1: .5, wob: .3, a: .8 }); } } }
      if (st.pattern) for (let u = .10; u < .44; u += .075) for (let g = VIS[1] + 6, n = 0; g < VIS[0]; g += 24, n++) { const c = surf(u + (n % 2) * .037, g); X.fillStyle = st.pattern; X.beginPath(); X.ellipse(c[0], c[1], 5 * k, 5.5 * k, 0, 0, TAU); X.fill(); }
      if (BK) {} else if (sk && sk.laces) { ink([surf(.42, 8), surf(.28, 4), surf(.1, 2)], 4, deep, { t0: .5, t1: .5, wob: .5 }); for (const u of [.17, .215, .26]) cross2(surf(u, 4)); } else if (!wr.bib && !wr.shawl) ink([surf(.45, 2), surf(.30, 2), surf(.1, 2)], 3.4, deep, { t0: .5, t1: .5, wob: .5 }); } }); });
  tag('front');
  if (wr.bib && BK) RP.bib(); else if (wr.bib) part(() => { const c = sk.color, dk = mulc(c, [.45, .44, .55]); for (const [a, b] of [[30, 1], [-32, -1]]) { const p = [surf(.33, a, .010), surf(.40, a * 1.15, .012), p2(ch(.465, .01, b * m.dims.shW * .52))].map(v => [v[0], v[1], 15 * k]); mass([lim(p, 10, .5)], { c, sh: 9, rim: 4, w: 3.4 }); }
    form([surf(.345, 42, .008), surf(.352, 5, .010), surf(.345, -42, .008), surf(.22, -56, .010), [...surf(.085, -74, .010), 1], surf(.075, 10, .012), [...surf(.085, 74, .010), 1], surf(.22, 56, .010)], { c, s: mulc(c, [.64, .63, .72]), w: 3.6, grain: 0, in: (d, l) => { patch([surf(.36, 60), surf(.36, 30), surf(.24, 34), surf(.05, 48), surf(.05, 90), surf(.2, 70)], d, 2); patch([surf(.32, -6), surf(.32, -24), surf(.2, -30), surf(.2, -14)], l, 2, .7); ink([surf(.325, 40, .01), surf(.332, 5, .012), surf(.325, -36, .01)], 5, sk.trim || l, { t0: .8, t1: .8 }); } });
    for (const a of [30, -32]) { if (a < VIS[1] + 4) continue; const b = surf(.325, a, .012); X.save(); X.translate(b[0], b[1]); form([[0, -9], [9, 0], [0, 9], [-9, 0]], { c: '#f3e6c4', s: '#b99c68', w: 2.4, grain: 0 }); X.restore(); }
    const bl = Array.from({ length: 9 }, (_, i) => [...surf(.085, lerp(VIS[0], VIS[1], i / 8), .012), 13 * k]); mass([lim(bl, 6, .25)], { c, sh: 6, rim: 4, w: 3.2, in: () => {} }); });
  if (wr.apron && BK) RP.apron(); else if (wr.apron) part(() => { const o = wr.apron, c = o.color, dk = mulc(c, [.45, .43, .5]), e = .012, L = o.length, d2 = drape(L, .092 * m.wf, .118 * m.wf), sway = lag * .5, lo = [.25, .5, .75, 1].map(v => v * L);
    { const p = [surf(.35, 24, e), surf(.42, 34, e), p2(ch(.47, 0, m.dims.shW * .42))].map(v => [v[0], v[1], 10 * k]); mass([lim(p, 10, .5)], { c: dk, sh: 6, rim: 3, w: 3 }); }
    const near = [surf(.365, 30, e), surf(.30, 46, e), surf(.20, 86, e), surf(.10, 112, e), ...lo.map((v, i) => d2.pt(v, [112, 108, 104, 100][i]))], far = [surf(.365, -26, e), surf(.30, -34, e), surf(.20, -62, e), surf(.10, -84, e), ...lo.map((v, i) => d2.pt(v, vc([-78, -72, -68, -66][i], 2)))]; near[7] = [...near[7], 1]; far[7] = [...far[7], 1];
    form([...near, d2.pt(L * 1.02, 10), ...far.reverse()], { c, s: mulc(c, [.62, .56, .64]), w: 4, grain: 0, in: (d, l) => { patch([surf(.38, 40), surf(.36, 12), surf(.26, 26), surf(.14, 62), surf(.06, 74), ...lo.map(v => d2.pt(v * 1.05, 66)), d2.pt(L * 1.1, 116), ...lo.slice().reverse().map(v => d2.pt(v, 124)), surf(.14, 122)], d, 3, .9); dry([surf(.31, -6, e), surf(.2, -8, e), surf(.1, -8, e)], 46 * k, l, .55, { gap: 1.7, wet: .3 }); fold([surf(.14, 60, e), surf(.17, 38, e), surf(.18, 18, e)], 12, d, l); fold([d2.pt(L * .64, 36), d2.pt(L * .82, 31), d2.pt(L * 1, 34)], 11, d, l); fold([d2.pt(L * .66, -14), d2.pt(L * .85, -18), d2.pt(L * 1, -16)], 9, d);
      if (o.pocket) { const P = (v, a) => d2.pt(v * L, a); ink([P(.28, 34), P(.60, 32), P(.62, 6), P(.60, -20), P(.28, -20)], 4, dk, { t0: .8, t1: .8, wob: .6 }); ink([P(.28, 35), P(.31, 8), P(.28, -21)], 5, dk, { t0: .8, t1: .8, wob: .6 }); } } });
    const tie = Array.from({ length: 7 }, (_, i) => [...surf(.10, lerp(Math.max(VIS[0] + 2, 116), 104, i / 6), e), 9]); mass([lim(tie, 6, .3)], { c: dk, sh: 5, rim: 3, w: 2.8 }); });
  if (ct && BK) RP.coat(); else if (ct) { if (!wr.cowl && !wr.shawl && m.belly <= .5) { tag('yoke'); part(() => mass(TRAP(1), { c: ct.color, s: mulc(ct.color, [.64, .61, .7]), sh: 16, rim: 8, w: 3.8 })); part(() => { form([surf(.475, 30), surf(.475, 0), surf(.475, -30), surf(.36, -16), surf(.30, 0), surf(.36, 16)], { c: bodyC, s: mulc(bodyC, [.66, .63, .72]), w: 1, grain: 0 }); }); } tag('coat'); const L = ct.length, e = .013, c = ct.color, dk = mulc(c, [.45, .43, .54]), op = ct.closed ? 2 : 17, lv = L > .1 ? [.2, .45, .72, 1].map(v => v * L) : [], P = (sd, v) => sd * (op + (ct.closed ? 3 : 12) * v);
    for (const sd of [-1, 1]) { const out = sd > 0 ? VIS[0] + 9 : VIS[1] - 9; if (sd < 0 && VIS[1] > -op - 6) continue; part(() => { const top = sd * m.dims.shW, U = [.40, .30, .19, .07], N0 = p2(ch(.470, .012 * k, top * .34)), edge = [N0, ...U.map((u, i) => surf(u, sd * op * [1.5, 1, 1, 1.05][i], e)), ...lv.map(v => cD.pt(v, P(sd, v)))], back = [p2(ch(.468, -.02 * k, top * .58)), surf(.42, out, e), ...U.slice(1).map(u => surf(u, out, e)), ...lv.map(v => cD.pt(v, out))]; if (!lv.length) { edge.push([...surf(.015, sd * op * 1.6, e), 1]); back.push(surf(.035, out, e)); } else edge[edge.length - 1] = [...edge[edge.length - 1], 1];
      const mid = lv.length ? [cD.pt(L * 1.015, lerp(P(sd, L), out, .35)), cD.pt(L * 1.015, lerp(P(sd, L), out, .7))] : [surf(.02, lerp(sd * op, out, .5), e)];
      form([...edge, ...mid, ...back.reverse()], { c, s: mulc(c, [.64, .61, .7]), w: 3.8, grain: 0, in: (d, l) => { const g = (u, a) => surf(u, a, e), Q = (v, a) => cD.pt(v, a);
        if (sd > 0) { patch([g(.47, 96), g(.36, 92), g(.22, 96), g(.08, 92), ...lv.map(v => Q(v, 90)), ...lv.slice().reverse().map(v => Q(v * 1.06, 200)), g(.08, 200), g(.47, 200)], d, 3, .9); fold([g(.20, 104), g(.16, 74), g(.15, 40)], 12 * k, dk, l); fold([g(.30, 98), g(.26, 70)], 10 * k, dk); if (lv.length) { for (const [a, z] of [[124, 13], [72, 12], [44, 9]]) fold([g(.08, a - 4), Q(L * .4, a), Q(L * .98, a + 4)], z * k, dk, l); } brush([g(.36, 48), g(.2, 50), g(.06, 48), ...lv.slice(0, 3).map(v => Q(v, 54))], 40, l, .45); }
        else { patch([g(.36, -40), g(.2, -50), g(.05, -46), ...lv.map(v => Q(v, -52)), ...lv.slice().reverse().map(v => Q(v * 1.05, -40)), g(.05, -34)], d, 2.4, .7); brush([g(.36, -34), g(.2, -34), g(.06, -34)], 24, l, .4); }
        ink(edge.map(q => [q[0] + sd * 0, q[1]]), 7, l, { t0: .8, t1: .8, a: .6 }); if (ct.trim) { ink(edge.slice(1).map(q => q.slice(0, 2)), 13 * k, ct.trim, { t0: .9, t1: .9 }); if (lv.length) ink(Array.from({ length: 8 }, (_, i) => Q(L * .97, lerp(P(sd, L), out, i / 7))), 13 * k, ct.trim, { t0: .9, t1: .9 }); }
        if (ct.pockets && Math.abs(out) > 60) { const a = sd * 62, v = lv.length ? null : .1; ink(v ? [g(.10, a - 16), g(.105, a + 14)] : [Q(L * .16, a - 14), Q(L * .15, a + 15)], 8 * k, dk, { t0: .8, t1: .8 }); } } });
      if (ct.lapel !== undefined ? ct.lapel : !ct.sleeveless) form([p2(ch(.478, .0, top * .34)), surf(.44, sd * 58, .018), [...surf(.385, sd * 46, .020), 1], surf(.33, sd * (op + 9), .018), [...surf(.27, sd * op, .014), 1], surf(.38, sd * op * 1.35, .014)], { c: ct.lapel || mix(c, '#fff0c8', .1), s: mulc(c, [.62, .6, .7]), w: 3, grain: 0 }); }); }
    if (ct.buttons) part(() => { for (const u of [.24, .165, .09]) { const b = surf(u, ct.closed ? 0 : op + 7, .018); X.save(); X.translate(b[0], b[1]); X.scale(k, k); form(Array.from({ length: 8 }, (_, i) => [7 * Math.cos(i * TAU / 8), 7 * Math.sin(i * TAU / 8)]), { c: ct.buttons, w: 2.4, grain: 0 }); X.restore(); } }); }
  if (wr.tie && !BK) { tag('tie'); part(() => { const c = wr.tie; form([surf(.445, 9, .008), surf(.44, -9, .008), surf(.41, -5, .012), surf(.41, 6, .012)], { c, w: 2.8, grain: 0 }); form([surf(.41, 5, .012), surf(.41, -5, .012), surf(.24, -13, .014), [...surf(.19, 0, .014), 1], surf(.24, 13, .014)], { c, s: mulc(c, [.62, .58, .68]), w: 2.8, grain: 0, in: d => patch([surf(.4, 12), surf(.4, 4), surf(.2, 6), surf(.2, 16)], d, 1) }); }); }
  if (wr.drape && BK) RP.drape(); else if (wr.drape && !FRONT) DRAPE();
  if (wr.sash) { tag('sash'); part(() => { const c = wr.sash, dk = mulc(c, [.5, .46, .57]), n = 9, bl = Array.from({ length: n }, (_, i) => [...surfR(.105, lerp(VIS[0] - 6, VIS[1] + 6, i / (n - 1)), .010), 30 * k]), K0 = surf(.10, 30, .022), sw = 9 * Math.sin(ph - .6) - 26 * TR;
    mass([lim(bl, 6, .25)], { c, sh: 12, rim: 5, w: 3.6, in: (d, l) => { for (const o of [-10, 3, 14]) ink(bl.map(a => [a[0], a[1] + o * k]), 4, o === 3 ? l : dk, { t0: .8, t1: .8, wob: .8 }); } });
    if (!BK) for (const [x, y, z] of [[-26, 190, 21], [14, 150, 19]]) form(limb([[K0[0], K0[1], z * k * .7], [K0[0] + (x * .5 + sw * .4) * k, K0[1] + y * .5 * k, z * k], [K0[0] + (x + sw) * k, K0[1] + y * k, z * k]], false, 3), { raw: 1, c, s: mulc(c, [.66, .62, .7]), w: 3.4, grain: 0, in: (d, l) => { ink([[K0[0] - 4, K0[1]], [K0[0] + (x + sw - 6) * k, K0[1] + y * k]], 5, dk, { t0: .6, t1: .3 }); } });
    if (!BK) form([[K0[0] - 20 * k, K0[1] - 16 * k], [K0[0] + 14 * k, K0[1] - 20 * k], [K0[0] + 22 * k, K0[1] + 12 * k], [K0[0] - 12 * k, K0[1] + 20 * k]], { c, s: mulc(c, [.66, .62, .7]), w: 3.2, grain: 0 }); }); }
  tag('belt'); if (wr.strap) part(() => { const a = [ch(.46, .05 * k * BS, -.10 * k), ch(.38, .108 * k * BS, -.05 * k), ch(.27, .122 * k * BS, .02 * k), ch(.17, .095 * k * BS, .09 * k), ch(.08, .03 * k * BS, .138 * k)].map(p => [...p2(p), 11.5]); mass([lim(a, 10)], { c: wr.strap, sh: 7, rim: 4, w: 3.2 }); });
  if (wr.belt) part(() => { const bl = Array.from({ length: 9 }, (_, i) => [...surfR(.095, lerp(VIS[0] - 4, VIS[1] + 4, i / 8), .010), 20 * k]); mass([lim(bl, 6, .25)], { c: wr.belt, s: '#38211f', l: '#93613c', sh: 7, rim: 4, w: 3.6, in: () => { for (let i = 1; i < 8; i++) if (i !== 6) patch([[bl[i][0] - 2.5, bl[i][1] - 3], [bl[i][0] + 2.5, bl[i][1] - 3], [bl[i][0] + 2.5, bl[i][1] + 2.5], [bl[i][0] - 2.5, bl[i][1] + 2.5]], '#c29a4e', .3); } });
    if (wr.buckle === 'compass' && !BK) { const b = surf(.095, 0, .026); X.save(); X.translate(b[0], b[1]); X.scale(Math.max(.2, sP + .014), 1); form([[0, -34], [24, -24], [34, 0], [24, 24], [0, 34], [-24, 24], [-34, 0], [-24, -24]], { c: '#b98c41', s: '#6f4a2c', l: '#f0cf80', w: 3.6, grain: 0, in: (d, l) => { patch([[-40, -10], [-20, 0], [-6, 20], [26, 26], [0, 44], [-40, 30]], d, 2); patch([[4, -34], [26, -24], [34, -4], [28, -4], [18, -20], [2, -28]], l, 1.5); } }); form([[0, -22], [16, -16], [22, 0], [16, 16], [0, 22], [-16, 16], [-22, 0], [-16, -16]], { c: '#e9e2cb', w: 2.6, grain: 0, in: () => patch([[-24, -24], [10, -24], [-8, -8], [-14, 24], [-26, 20]], '#9aa9a4', 1.5) }); X.rotate(.25 * Math.sin(ph + .6)); patch([[-3, 1, 1], [8, -16, 1], [4, 2, 1]], '#b33a26', .3); patch([[-3, 0, 1], [-7, 15, 1], [4, 1, 1]], '#2c3142', .3); X.restore(); } });
  tag('bag'); if (wr.bag) part(() => { const h = p2(ch(.07, 0, .150 * k)); PAL = tint('#8a5a36', wr.bag); X.save(); X.translate(h[0], h[1] + lag * 500); X.rotate(.07 * Math.sin(ph - .9)); X.scale(1.12 * k * (wr.bagSize || 1) * (BK ? lerp(1, .62, clamp((-PD - 30) / 50)) : 1), 1.12 * k * (wr.bagSize || 1)); X.translate(-466, -794); LAYERS.bag(); X.restore(); });
  if (PD <= 58 && !BK && wr.cowl) TAIL();
  function TAIL() { tag('tail'); part(() => { const c = Array.from({ length: 7 }, (_, i) => { const u = i / 6, n = ch(.49, -.06, .05), p = p2([n[0] - (.50 - .30 * Math.max(0, 1 - TR)) * u, n[1] - .02 - (.10 + .34 * Math.max(0, 1 - TR)) * u + lag * 1.4 * u + u * (.045 * Math.sin(ph * 2 - 4.2 * u) + .03 * Math.sin(W0 * 8 - 3.4 * u)), n[2] + .06 * u + .05 * u * Math.sin(W0 * 6 - 3 * u)]); return [p[0], p[1], lerp(30, 40, u) * (u > .9 ? .92 : 1)]; }), L = lim(c, 9), n = c.length - 1, d = nrm([c[n][0] - c[n - 1][0], c[n][1] - c[n - 1][1]]), e = [c[n][0] + d[0] * 8, c[n][1] + d[1] * 8], nx = [-d[1], d[0]], K = 9 * n + 1, end = [[e[0] + nx[0] * 38 + d[0] * 34, e[1] + nx[1] * 38 + d[1] * 34], [e[0] - d[0] * 6, e[1] - d[1] * 6], [e[0] - nx[0] * 38 + d[0] * 26, e[1] - nx[1] * 38 + d[1] * 26]];
    PAL = tint('#b5432c', wr.cowl); mass([[...L.slice(0, K), ...end, ...L.slice(K + 7, 2 * K + 7)]], { c: '#a93c28', s: '#6a222a', l: '#d5663a', sh: 24, rim: 9, w: 3.8, in: (d2, l2) => { fold(c.map((a, i) => [a[0], a[1] + 6 + 5 * Math.sin(i)]), 12, '#5a1b26', l2); fold(c.slice(1, 5).map((a, i) => [a[0], a[1] - 14 + 3 * i]), 7, d2); } }); }); }
  const HOLE = i => { if (!ct || !ct.sleeveless || wr.cowl || wr.shawl || wr.apron) return; const zs = i ? -1 : 1, sh = q.arms[i].sh, up = clamp((q.arms[i].el[1] - sh[1] + .02 * k) / (-.16 * k)), c = i && !FRONT ? mix(ct.color, '#4a2f45', FAR) : ct.color, O = [p2(ch(.474, .004 * k, zs * m.dims.shW * .30)), p2(add(sh, [-.004 * k, .014, -zs * .034 * k])), p2(add(sh, [.004 * k, .006, -zs * .004 * k])), p2(add(sh, [.036 * k * BS, -.040, -zs * .002 * k])), p2(add(sh, [.050 * k * BS, -.092, -zs * .016 * k])), p2(add(sh, [.050 * k * BS, -.145, -zs * .024 * k])), surfM(.215, zs * (BK ? 72 : 86), .012)], I = [surfM(.225, zs * 60, .012), surfM(.30, zs * 26, .012), surfM(.36, zs * 20, .012), p2(ch(.415, .055 * k * BS, zs * m.dims.shW * .25)), p2(ch(.455, .03 * k * BS, zs * m.dims.shW * .24))]; if (BK) { const a = q.arms[i], g = clamp((a.sh[1] - a.el[1]) / (.16 * k)) * clamp(2.2 - Math.abs(a.el[2] - a.sh[2]) / (.06 * k)), V = (u, z) => p2(add(at3(a.sh, a.el, u), [0, 0, -zs * z * m.AT])), to = (p, v) => [lerp(p[0], v[0], g), lerp(p[1], v[1], g)]; O[4] = to(O[4], V(.25, .036)); O[5] = to(O[5], V(.44, .050)); O[6] = to(O[6], V(.66, .060)); I[0] = to(I[0], V(.60, .075)); } part(() => { X.fillStyle = c; X.fill(path(trace([...O, ...I]))); patch([O[2], O[3], O[4], O[5], O[6], p2(add(sh, [.050 * k * BS, -.14, -zs * .038 * k])), p2(add(sh, [.050 * k * BS, -.09, -zs * .031 * k])), p2(add(sh, [.034 * k * BS, -.04, -zs * .018 * k]))], mulc(c, [.72, .68, .76]), 1.6, i ? .5 : .85); ink(trace(O.slice(0), false), 4.4, mulc(c, [.36, .34, .44]), { t0: .5, t1: .5, wob: .5 }); if (ct.trim) ink(trace(O.slice(2), false), 8 * k, ct.trim, { t0: .9, t1: .7 }); }); };
  if (BK) { for (const i of [1, 0]) { const g = 'arm' + i; if (!early(i)) group(g, () => ARM(i)); else if (FRONT || !i) group('u' + g, () => RP.upper(i, sa)); if (PD < -24 && (FRONT || !i)) group('hole' + i, () => HOLE(i)); } } else {
  const armF = i => q.gone && q.gone[i] ? group('uarm' + i, () => RP.upper(i, sa)) : group('arm' + i, () => ARM(i)); if (FRONT) armF(1); if (FRONT) HOLE(1); armF(0); if (PD > 24) HOLE(0); if (!seam) NECK(); }
  if (wr.hood) { tag('hood'); part(() => { const c = wr.hood, r0 = (u, a, e) => p2(ch(u, -.015 * k + (m.prof(.47).a * .62 + e) * Math.cos(a * D2), (m.prof(.47).b * .74 + e) * Math.sin(a * D2))), A1 = [], n = 12; for (let i = 0; i <= n; i++) { const a = lerp(VIS[0] + 12, VIS[1] - 12, i / n); A1.push([a, r0(.505, a, .006)]); } const bk = a => clamp(((a > 180 ? 360 - a : Math.abs(a)) - 60) / 90), tp = i => Math.pow(Math.sin(Math.PI * clamp(VIS[0] > 140 && !BK ? .5 + i / n * .5 : i / n, .03, .97)), .6); form([...A1.map(q => q[1]), ...A1.slice().reverse().map(([a], i) => r0(lerp(.485, .425 - .055 * bk(a), tp(n - i)), a, (.008 + (.026 + .045 * bk(a)) * tp(n - i)) * k))], { c, s: mulc(c, [.64, .6, .7]), w: 3.6, grain: 0, in: (d, l) => { const L = v => A1.map(([a]) => r0(lerp(.50, .43, v), a, lerp(.01, .032, v) * k)); ink(L(.45), 5, mulc(c, [.5, .46, .57]), { t0: .4, t1: .4 }); ink(L(.2), 5, l, { t0: .5, t1: .5, a: .7 }); } }); for (const a of [16, -14]) if (a > VIS[1]) ink([r0(.44, a, .036 * k), surf(.36, a, .012), surf(.29, a * .9, .012)], 5, '#efe6d2', { t0: .9, t1: .7 }); }); }
    function DRAPE() { tag('drape'); const lim0 = FRONT ? VIS[0] - 20 : 400; part(() => { const o = wr.drape, c = o.color, dk = mulc(c, [.5, .46, .57]), e = .012, z = -m.dims.shW, lo = [surf(.045, Math.min(118, lim0), e), surf(.075, 66, e), surf(.135, 26, e), surf(.23, -20, e), surf(.33, -58, e), p2(ch(.455, -.01 * k, z * .80))], up = [p2(ch(.478, .02 * k, z * .34)), surf(.425, -4, e), surf(.355, 34, e), surf(.28, Math.min(76, lim0), e), surf(.235, Math.min(122, lim0), e)];
    form([...lo, ...up], { c, s: mulc(c, [.66, .62, .7]), w: 3.8, grain: 0, in: (d, l) => { patch([surf(.24, 130), surf(.27, 80), surf(.2, 60), surf(.1, 58), surf(.03, 60), surf(.03, 130)], d, 2.4, .85); for (const [u, w0, x] of [[.25, 12, dk], [.5, 10, d], [.75, 12, dk]]) { const L0 = lo.slice(0, 5), U0 = up.slice().reverse(); fold(L0.map((a, i) => [lerp(a[0], U0[i][0], u), lerp(a[1], U0[i][1], u)]), w0 * k, x, l); } brush([surf(.16, 60), surf(.24, 20), surf(.34, -20)], 26, l, .45); ink(lo.map(a => a.slice(0, 2)), 22 * k, o.trim || dk, { t0: .95, t1: .95, wob: .5 }); } }); }); }
  if (wr.drape && FRONT && !BK) DRAPE();
  tag('collar');
  if (BK && !st.collar) RP.coatCollar(); if (st.collar && BK) { const under = ct && ct.sleeveless; if (under) RP.coatCollar(); RP.collar(); if (!under) RP.coatCollar(); } else if (st.collar) part(() => { const c = st.collar === 'round' ? mix('#fbf3e2', st.color, st.stripes ? 0 : .3) : st.color, P = (u, a, e) => surf(u, a, e), r0 = (u, a, e) => p2(ch(u, .02 * k + (m.prof(.47).a * .5 + e) * Math.cos(a * D2), (m.prof(.47).b * .62 + e) * Math.sin(a * D2)));
    if (st.collar === 'round') for (const [a, b] of [[Math.min(VIS[0], 150), 8], [-4, VIS[1]]]) { if (a - b < 12) continue; const A1 = Array.from({ length: 5 }, (_, i) => r0(.475, lerp(a, b, i / 4), .0)), A2 = Array.from({ length: 7 }, (_, i) => r0(.428 - .012 * Math.sin(Math.PI * i / 6), lerp(b, a, i / 6), (.018 + .026 * Math.pow(Math.sin(Math.PI * i / 6), .5)) * k)); form([...A1, ...A2], { c, s: '#c9b8b4', w: 3.2, grain: 0 }); }
    else form([r0(.48, 44, .002), r0(.475, 0, .002), r0(.48, -46, .002), surf(.40, -20, .004), [...surf(.335, 0, .004), 1], surf(.40, 26, .004)], { c: R.b, s: R.s, l: R.l, w: 2.4, grain: 0, ink: '#4a1f26', in: (d, l) => { patch([surf(.5, 60), surf(.43, 40), surf(.42, -10), surf(.44, -50), surf(.52, -50), surf(.52, 60)], R.s, 1.5, .9); ink([surf(.42, 14), surf(.40, 4), surf(.37, 2)], 2.4, R.d, { a: .5 }); } });
    if (st.collar !== 'round') for (const [a, b] of [[Math.min(VIS[0] - 8, 140), 16], [-8, VIS[1]]]) { if (a - b < 10) continue; form([r0(.49, a, .004), r0(.485, (a + b) / 2, .004), [...r0(.455, b, .008), 1], [...r0(.385, b + (a > 0 ? 14 : -4), .040 * k), 1], r0(.415, lerp(a, b, .45), .045 * k), r0(.44, a, .035 * k)], { c, s: mulc(c, [.66, .63, .72]), w: 3.4, grain: 0 }); } });
  if (wr.shawl && BK) RP.shawl(); else if (wr.shawl) part(() => { const o = wr.shawl, c = o.color, a0 = q.arms[0], a1 = q.arms[1], V = (a, u) => at3(a.sh, a.el, u), r = m.AT, sag = [0, lag * .4, 0], dk = mulc(c, [.45, .36, .5]), nb = u => ring(.49, .012 * k);
    const eN = add(V(a0, .74), sag), eF = add(V(a1, .62), sag), tip = add(surf3(.13, 6, .035 * k), [.006 * Math.sin(ph), 0, 0]), bk = add(surf3(.20, 150, .03 * k), sag), polys = [hull([...nb(), ...balls([[a0.sh, .066 * r], [V(a0, .4), .074 * r], [eN, .072 * r], [bk, .03]]), ...ring(.34, .014)]), hull([...nb(), ...balls([[a1.sh, .062 * r], [V(a1, .35), .068 * r], [eF, .062 * r]]), ...ring(.34, .014)]), hull([...ring(.36, .014), ...balls([[tip, .012], [at3(eN, tip, .3), .05 * k], [at3(eF, tip, .3), .045 * k]])])];
    const low = [add(eN, [-.075 * r, -.02, .02]), add(eN, [0, -.076 * r, .03]), at3(add(eN, [.05, -.07 * r, .03]), tip, .45), add(tip, [0, -.012, 0]), at3(add(eF, [0, -.066 * r, 0]), tip, .45), add(eF, [.02, -.066 * r, 0])], lp = low.map(p2), tr2 = trace(lp, false, 9);
    for (let i = 2; i < tr2.length - 1; i += 1) { const p = tr2[i], z = 22 * k * (1 + .2 * Math.sin(i * 1.9)), sw = 5 * Math.sin(ph * 2 - i * .3); ink([[p[0], p[1] - 6], [p[0] + sw * .4, p[1] + z * .5], [p[0] + sw, p[1] + z]], 4.4, i % 3 ? c : o.trim, { t0: .9, t1: .35, wob: .3 }); }
    mass(polys, { c, s: mulc(c, [.66, .55, .62]), sh: 40 * k, rim: 11, w: 4, in: (d, l) => { const n = a => surf(.485, a, .012 * k); for (const [a, b, z, x] of [[112, .06, 15, d], [84, .24, 13, dk], [58, .42, 15, d], [30, .58, 11, dk], [4, .72, 13, d], [-26, .86, 10, dk]]) { const e = tr2[Math.min(tr2.length - 1, Math.round(b * (tr2.length - 1)))], s0 = n(a); fold([s0, [lerp(s0[0], e[0], .45) - 5, lerp(s0[1], e[1], .45) - 4], [lerp(s0[0], e[0], .94), lerp(s0[1], e[1], .94)]], z * k, x, l); }
      const cx = lp.reduce((s, p) => s + p[0], 0) / lp.length, T2 = lp.map((p, i) => [lerp(p[0], cx, .06), p[1] - [6, 15, 17, 17, 16, 10][i] * k]); ink(T2, 8 * k, o.trim, { t0: .9, t1: .9, wob: .8 }); const A1 = n(-34), B1 = n(20); patch([A1, B1, surf(.40, 14, .02), p2(add(tip, [0, .05, 0])), surf(.36, -20, .02)], mix(c, d, .35), 1.6, .55); ink([n(24), surf(.42, 16, .02), surf(.28, 4, .03), p2(add(tip, [0, .03, 0]))], 5, dk, { t0: .8, t1: .4 }); } });
    const b = surf(.435, 12, .022); X.save(); X.translate(...b); X.scale(k * clamp(Math.cos((90 - PD - 12) * D2) + .1, .3, 1), k); form([[0, -15], [13, -9], [15, 4], [6, 15], [-8, 14], [-15, 3], [-12, -10]], { c: '#a9b3b4', s: '#5f6674', l: '#eef2ec', w: 3, grain: 0 }); form([[0, -7], [7, 0], [0, 7], [-7, 0]], { c: o.trim, w: 2, grain: 0 }); X.restore(); });
  if (BK) { if (wr.cloak) RP.cloak(); if (wr.cowl) { RP.cowl(0); TAIL(); RP.cowl(1); } }
  if (wr.cowl && !BK) part(() => { PAL = tint('#b5432c', wr.cowl); X.save(); X.translate(nk[0] - 4, nk[1] + lag * 260); X.rotate(.03 * Math.sin(ph) + .03); X.scale(.94 * k, .95 * k); X.translate(-600, -462); LAYERS.cowl(); X.restore(); });
  const fc = A.face(t, ph, lag), HEAD = side => { tag(side ? 'side' : 'head'); part(() => { X.save(); X.translate(hd[0] + 2, hd[1] - 4); X.scale(hs, hs); X.translate(-604, -288); drawHead(side ? { ...fc, side: 1, yaw: 0 } : fc); X.restore(); }); };
  // during a turn the two head drawings melt into each other for a few frames
  const sv = fc.sv || 0; if (BK && fb.rear > 0) { RHEAD('hair'); if (wr.map) RP.map(); if (fb.rear < 1) OVER(1, 1 - fb.rear); } else if (sv <= 0) HEAD(0); else if (sv >= 1) HEAD(1); else for (const [side, a] of [[0, clamp(2 - 2 * sv)], [1, clamp(2 * sv)]]) OVER(side, a); group('fore1', () => { if (q.over1) ARM(1, q.over1 === 2 ? 2 : 1); }); group('fore0', () => { if (q.over0) ARM(0, 1); });
  function OVER(side, a) { const o = X, L = MELT = MELT || document.createElement('canvas'); if (L.width !== CV.width || L.height !== CV.height) { L.width = CV.width; L.height = CV.height; } X = own(L.getContext('2d')); X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, L.width, L.height); X.setTransform(o.getTransform()); HEAD(side); X = o; X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = a; X.drawImage(L, 0, 0); X.restore(); }
}

// ---- src/painted/4-rear.js ----
// The body from behind: what the clothes look like from the back. figure() hands over its measures (o) and calls these one by one.
function rearParts(o) {
  const { q, w, m, k, wr, R, VIS, PD, part, tag, surf, surf3, ring, ch, LP, LD, drape, cD, dr, lag, ph, W0, TR, TRAP, bodyC, brush, FAR, nk } = o, r0 = m.AT, shW = m.dims.shW;
  const sees = (a, e = 6) => a > VIS[1] + e && a < VIS[0] - e, L0 = VIS[0], L1 = VIS[1], al = u => lerp(L0, L1, u);   // al(0) = the left edge of the picture, al(1) the right edge
  const neckR = (u, a, e) => p2(ch(u, -.004 * k + (m.prof(.47).a * .55 + e) * Math.cos(a * D2), (m.prof(.47).b * .64 + e) * Math.sin(a * D2))), dot = (c, r, col) => form(Array.from({ length: 8 }, (_, i) => [c[0] + r * Math.cos(i * TAU / 8), c[1] + r * Math.sin(i * TAU / 8)]), { c: col, w: 2.4, grain: 0 });
  // a collar seen from behind: one band round the neck
  const band = (c, hi, lo, e0, e1, o2 = {}) => { const n = 10, a = i => lerp(L0 - 2, L1 + 2, i / n); form([...Array.from({ length: n + 1 }, (_, i) => neckR(hi, a(i), e0)), ...Array.from({ length: n + 1 }, (_, i) => neckR(lo - .012 * Math.sin(Math.PI * (1 - i / n)), a(n - i), e1 * k))], { c, s: mulc(c, [.66, .63, .72]), w: 3.3, grain: 0, ...o2 }); };
  // a bow: two loops, a knot, two hanging ends
  const bow = (c0, c, dk, z = 1) => { const sw = 7 * Math.sin(ph - .6) + 4 * Math.sin(W0 * 5), P = (x, y) => [c0[0] + x * k * z, c0[1] + y * k * z], o2 = { c, s: mulc(c, [.66, .62, .7]), l: mix(c, '#fff0c8', .25), w: 3, grain: 0 };
    for (const [s, y] of [[-1, 128], [1, 112]]) form([P(s * 2, 2), P(s * 14 + sw * .2, y * .45), P(s * 20 + sw * .7 - 9, y, 1), P(s * 20 + sw * .7 + 10, y - 5), P(s * 24 + sw * .2, y * .42), P(s * 9, 0)], { ...o2, in: () => ink([P(s * 6, 4), P(s * 19 + sw * .2, y * .5), P(s * 20 + sw * .6, y - 8)], 3, dk, { a: .6 }) });
    for (const s of [-1, 1]) form([P(0, -4), P(s * 22, -22), P(s * 46, -18), P(s * 50, 4), P(s * 36, 16), P(s * 14, 8)], { ...o2, in: () => { ink([P(s * 5, 0), P(s * 22, -7), P(s * 36, -4)], 4, dk, { t0: .7, t1: .1 }); ink([P(s * 5, 2), P(s * 20, 6), P(s * 32, 8)], 3, dk, { a: .6, t0: .7, t1: .1 }); } });
    form([P(-8, -9), P(7, -10), P(10, 6), P(-7, 9)], { ...o2 }); };
  const A1 = q.arms[1], A0 = q.arms[0];
  return {
    // folds that only a back has: between the shoulder blades, at the waist
    back(d, l, deep) { if (wr.coat || wr.shawl) return; fold([surf(.36, 140), surf(.335, 158), surf(.33, 174)], 9 * k, d, l); fold([surf(.36, 222), surf(.335, 204), surf(.33, 188)], 9 * k, d, l); if (sees(180)) { ink([surf(.43, 180), surf(.30, 181), surf(.17, 180)], 5 * k, d, { t0: .2, t1: .1, a: .8 }); if (wr.skirt && wr.skirt.bodice) { ink([surf(.455, 180, .004), surf(.28, 180, .004), surf(.06, 180, .004)], 3.4, deep, { t0: .5, t1: .5, wob: .4 }); if (!wr.shawl) for (const u of [.40, .34, .28, .22, .16]) { const c = surf(u, 180, .006); X.fillStyle = mulc(bodyC, [1.15, 1.1, 1.05]); X.beginPath(); X.ellipse(c[0] + 5 * k, c[1], 3.4 * k, 3.6 * k, 0, 0, TAU); X.fill(); ink([[c[0] + 2 * k, c[1] + 3 * k], [c[0] + 6 * k, c[1] + 4 * k], [c[0] + 9 * k, c[1] + 1 * k]], 2, deep, { t0: .5, t1: .5, wob: .2 }); } } } },
    // the apron hangs in front of the legs: its inner side shows beside and between them
    apronIn() { const L = wr.apron.length, d2 = drape(L, .092 * m.wf, .112 * m.wf); tag('rapin'); part(() => mass([hull([.05, .4, .75, 1].flatMap(v => [-96, -60, -30, 0, 30, 60, 96].map(g => p2(d2.pt3(v * L, g)))))], { c: mulc(wr.apron.color, [.66, .6, .68]), am: .5, sh: 14, rim: 4, w: 3.4 })); },
    bib() { const c = wr.skirt.color; tag('rbib'); part(() => { for (const b of [1, -1]) { const p = [surf(.085, 180 + b * 26, .010), surf(.19, 180 + b * 15, .012), surf(.29, 180 - b * 3, .012), surf(.39, 180 - b * 26, .010), p2(ch(.468, -.01 * k, b * shW * .52))].map(v => [v[0], v[1], 15 * k]); mass([lim(p, 8, .5)], { c, sh: 9, rim: 4, w: 3.4 }); } for (const b of [1, -1]) if (sees(180 + b * 26, 2)) dot(surf(.11, 180 + b * 25, .014), 7 * k, '#f3e6c4'); });
      part(() => { const bl = Array.from({ length: 9 }, (_, i) => [...surf(.085, lerp(L0, L1, i / 8), .012), 13 * k]); mass([lim(bl, 6, .25)], { c, sh: 6, rim: 4, w: 3.2 }); }); },
    apron() { const c = wr.apron.color, dk = mulc(c, [.62, .58, .66]), dd = mulc(c, [.45, .43, .5]), e = .012, L = wr.apron.length, d2 = drape(L, .092 * m.wf, .118 * m.wf), lo = [.25, .5, .75, 1].map(v => v * L), edge = 108; tag('rapron');
      if (L1 < edge - 24) part(() => { const a = Math.max(L1 - 8, 40), nr = [surf(.20, 92, e), surf(.10, edge, e), ...lo.map((v, i) => d2.pt(v, [edge, 106, 103, 100][i]))], fr = [surf(.20, a, e), surf(.10, a, e), ...lo.map(v => d2.pt(v, a))]; nr[5] = [...nr[5], 1]; form([...nr, ...fr.reverse()], { c, s: mulc(c, [.62, .56, .64]), w: 3.8, grain: 0, in: (d, l) => { dry([surf(.1, L1 + 14, e), d2.pt(L * .5, L1 + 14), d2.pt(L, L1 + 14)], 26 * k, l, .5, { gap: 1.7, wet: .3 }); } }); });
      if (!wr.skirt || !wr.skirt.bodice) part(() => { for (const b of [1, -1]) { const p = [surf(.10, 180 + b * 12, e), surf(.24, 180 - b * 10, e), surf(.36, 180 - b * 30, e), p2(ch(.468, -.012 * k, b * shW * .46))].map(v => [v[0], v[1], 9.5 * k]); mass([lim(p, 9, .5)], { c, s: dk, sh: 6, rim: 3, w: 3 }); } });
      part(() => { const t = Array.from({ length: 9 }, (_, i) => [...surf(.10, lerp(Math.min(L0 + 2, 276), Math.max(L1 - 2, 100), i / 8), e), 9 * k]); mass([lim(t, 6, .3)], { c, s: dk, sh: 5, rim: 3, w: 2.8 }); }); if (sees(180, -4)) { tag('rbow'); part(() => bow(surf(.10, 180, e + .012), c, dd, 1)); } },
    coat() { const ct = wr.coat, L = ct.length, e = .013, c = ct.color, dk = mulc(c, [.45, .43, .54]), lv = L > .1 ? [.2, .45, .72, 1].map(v => v * L) : [], a0 = L0 + 9, a1 = L1 - 9, U = [.42, .30, .19, .07], g = (u, a) => surf(u, a, e), Q = (v, a) => cD.pt(v, a), low = (v, a) => lv.length ? Q(L * v, a) : g(.10 - .075 * v, a);
      if (!wr.cowl && !wr.shawl && m.belly <= .5) { tag('ryoke'); part(() => mass([...TRAP(0), balls([[ch(.486, -.02 * k, .046 * k), .014 * k], [ch(.486, -.02 * k, -.046 * k), .014 * k], [ch(.40, -.01 * k, .09 * k), .03 * k], [ch(.40, -.01 * k, -.09 * k), .03 * k]])], { c, s: mulc(c, [.64, .61, .7]), sh: 16, rim: 8, w: 3.8 })); }
      if (L > .3) { tag('rhip'); const RA = [0, 45, 90, 135, 180, 225, 270, 315]; part(() => mass([hull([...ring(.13, .010), ...RA.map(a => p2(cD.pt3(L * .15, a))), ...RA.map(a => p2(cD.pt3(L * .3, a))), ...q.legs.flatMap(l => balls([[add(l.hip, [0, .01, 0]), .092 * m.LT], [at3(l.hip, l.knee, .25), .090 * m.LT]]))])], { c, s: mulc(c, [.64, .61, .7]), sh: 16, rim: 8, w: 3.8 })); }
      tag('rcoat'); part(() => { const sd = (a, z) => [p2(ch(.468, -.02 * k, z * shW * .58)), ...U.map(u => g(u, a)), ...(lv.length ? lv.map(v => Q(v, a)) : [g(.03, a)])], lf = sd(a0, -1), rt = sd(a1, 1), n = 8; if (lv.length) for (const s of [lf, rt]) s[s.length - 1] = [...s[s.length - 1], 1];
        const hem = Array.from({ length: n - 1 }, (_, i) => { const a = lerp(a0, a1, (i + 1) / n); return lv.length ? Q(L * 1.012, a) : g(.022, a); });
        form([p2(ch(.474, -.03 * k, -shW * .36)), ...lf, ...hem, ...rt.reverse(), p2(ch(.474, -.03 * k, shW * .36)), p2(ch(.468, -.05 * k, 0))], { c, s: mulc(c, [.64, .61, .7]), w: 3.8, grain: 0, in: (d, l) => {
          patch([g(.47, L0 + 12), g(.44, al(.16)), g(.34, al(.10)), g(.20, al(.17)), g(.08, al(.12)), ...lv.map(v => Q(v, al(.14))), ...lv.slice().reverse().map(v => Q(v * 1.06, L0 + 14)), g(.06, L0 + 14)], d, 3, .9);
          fold([g(.37, 138), g(.335, 158), g(.33, 172)], 10 * k, dk, l); fold([g(.37, 224), g(.335, 204), g(.335, 190)], 10 * k, dk, l);
          if (sees(180, 2)) ink([g(.455, 180), g(.30, 180), g(.10, 180), ...lv.slice(0, 2).map(v => Q(v, 180))], 3.6, dk, { t0: .6, t1: .4, wob: .4 });
          if (lv.length) { if (L > .5 && sees(180, 2) && Q(L, 180)[1] - Q(L * .34, 180)[1] > .52 * L * SC * m.dims.shin) { patch([Q(L * .34, 180), Q(L * .7, 183), Q(L * 1.06, 186), Q(L * 1.06, 177), Q(L * .7, 179)], dk, 1.2); ink([Q(L * .34, 179), Q(L * .7, 177.5), Q(L * 1.0, 176)], 4, l, { t0: .4, t1: .4, a: .8 }); } for (const [a, z] of [[206, 12], [150, 12], [122, 10], [240, 10]]) fold([g(.07, a * .9 + 18), Q(L * .4, a), Q(L * .97, a + (a > 180 ? 5 : -5))], z * k, dk, l); }
          else { fold([g(.16, 128), g(.13, 152), g(.135, 170)], 9 * k, dk, l); fold([g(.16, 232), g(.13, 208), g(.135, 192)], 9 * k, dk, l); }
          brush([g(.38, al(.76)), g(.2, al(.74)), g(.06, al(.76)), ...lv.slice(0, 3).map(v => Q(v, al(.78)))], 40, l, .45);
          if (ct.trim) ink(Array.from({ length: 11 }, (_, i) => low(.97, lerp(a0, a1, i / 10))), 13 * k, ct.trim, { t0: .9, t1: .9 });
          if (!wr.belt && !wr.sash && sees(180, 14)) { const H = [[.115, 158], [.118, 180], [.115, 202], [.085, 202], [.082, 180], [.085, 158]].map(([u, a]) => g(u, a)); form(H, { c: mix(c, '#fff0c8', .06), s: mulc(c, [.64, .61, .7]), w: 3, grain: 0 }); for (const a of [164, 196]) dot(g(.10, a), 5.5 * k, ct.buttons || dk); } } }); }); },
    coatCollar() { const ct = wr.coat; if (!ct || wr.cowl || wr.shawl || wr.hood || wr.shirt.collar === 'round') return; const c = ct.lapel || mix(ct.color, '#fff0c8', .1); if (ct.lapel !== undefined ? ct.lapel : !ct.sleeveless) { tag('rcoll'); part(() => band(c, .502, .425, .012 * k, .036)); } else if (ct.trim) { tag('rcoll'); part(() => ink(Array.from({ length: 9 }, (_, i) => p2(ch(.470 - .010 * Math.sin(Math.PI * i / 8), -.03 * k, lerp(-.36, .36, i / 8) * shW))), 9 * k, ct.trim, { t0: .9, t1: .9 })); } },
    collar() { const st = wr.shirt; if (!st.collar) return; tag('rcol'); part(() => { if (st.collar === 'round') band(mix('#fbf3e2', st.color, st.stripes ? 0 : .3), wr.coat ? .506 : .486, .426, wr.coat ? .010 * k : 0, .040, { s: '#c9b8b4' }); else band(st.color, wr.coat && !wr.coat.sleeveless ? .514 : .498, .436, wr.coat ? .010 * k : .004, .032); }); },
    drape() { const o2 = wr.drape, c = o2.color, dk = mulc(c, [.5, .46, .57]), e = .012, tr = o2.trim || dk, sh = mulc(c, [.66, .62, .7]); tag('rdrape');
      part(() => { const n = 8, a = i => lerp(L0 + 8, L1 - 8, i / n), s = g => clamp((g - 110) / 150), up = g => lerp(.235, .11, s(g)), lo = g => lerp(.05, -.01, s(g)); form([...Array.from({ length: n + 1 }, (_, i) => surf(up(a(i)), a(i), e)), ...Array.from({ length: n + 1 }, (_, i) => surf(lo(a(n - i)), a(n - i), e))], { c, s: sh, w: 3.6, grain: 0, in: (d, l) => { for (const [v, z, x] of [[.25, 10, dk], [.5, 9, d], [.75, 10, dk]]) fold(Array.from({ length: 6 }, (_, i) => { const g = lerp(L1 - 4, L0 + 4, i / 5); return surf(lerp(up(g), lo(g), v), g, e); }), z * k, x, l); } }); });
      part(() => { const sw = lag * 300 + 5 * Math.sin(ph - .5), P = (v, u) => { const a = lerp(238, 190, u), b = lerp(246, 186, u); return v < 1 ? (v < .01 ? p2(ch(lerp(.452, .476, u), -.024 * k, -shW * lerp(.88, .34, u))) : surf(lerp(.44, .02, v), lerp(lerp(236, 206, u), a, v), e + .006)) : dr.pt(.10 + (v - 1) * .62, b).map((x, j) => x + (j ? 0 : sw * (v - 1))); }, V = [0, .12, .35, .6, .85, 1.1, 1.4, 1.75, 2.0], bt = [0, .2, .4, .6, .8, 1].map(u => P(2.03 - .03 * u, u));
        form([...V.map(v => P(v, 0)), [...bt[0], 1], ...bt.slice(1, 5), [...bt[5], 1], ...V.slice().reverse().map(v => P(v, 1))], { c, s: sh, w: 3.8, grain: 0, in: (d, l) => { patch([...V.map(v => P(v, -.1)), ...V.slice().reverse().map(v => P(v, .2))], d, 2.4, .85); for (const [u, z, x] of [[.3, 12, dk], [.52, 9, d], [.74, 11, dk]]) fold(V.map(v => P(v, u)), z * k, x, l); brush(V.slice(1, 7).map(v => P(v, .88)), 16, l, .5); ink([0, .25, .5, .75, 1].map(u => P(1.96, u)), 20 * k, tr, { t0: .95, t1: .95, wob: .5 }); ink([0, .25, .5, .75, 1].map(u => P(1.80, u)), 6 * k, tr, { t0: .95, t1: .95, wob: .5 }); for (const u of [.02, .98]) ink(V.map(v => P(v, u)), 9 * k, tr, { t0: .95, t1: .95, wob: .5 }); } }); }); },
    shawl() { const o2 = wr.shawl, c = o2.color, V = (a, u) => at3(a.sh, a.el, u), r = r0, sag = [0, lag * .4, 0], dk = mulc(c, [.45, .36, .5]), nb = u => ring(.49, .012 * k), eR = add(V(A0, .74), sag), eL = add(V(A1, .74), sag), tip = add(surf3(.02, 181, .035 * k), [.004 * Math.sin(ph), 0, .006 * Math.sin(ph)]); tag('rshawl');
      const polys = [hull([...nb(), ...balls([[A1.sh, .066 * r], [V(A1, .4), .074 * r], [eL, .072 * r]]), ...ring(.34, .014)]), hull([...nb(), ...balls([[A0.sh, .066 * r], [V(A0, .4), .074 * r], [eR, .072 * r]]), ...ring(.34, .014)]), hull([...ring(.34, .016), ...balls([[tip, .012], [at3(eR, tip, .3), .05 * k], [at3(eL, tip, .3), .05 * k]])])];
      const lp = [add(eL, [.03, -.03, -.06 * r]), add(eL, [-.01, -.074 * r, -.01]), at3(add(eL, [-.05, -.07 * r, .03]), tip, .45), add(tip, [0, -.012, 0]), at3(add(eR, [-.05, -.07 * r, -.03]), tip, .45), add(eR, [-.01, -.074 * r, .01]), add(eR, [.03, -.03, .06 * r])].map(p2);
      part(() => { const T = trace(lp, false, 9); for (let i = 1; i < T.length - 1; i++) { const p = T[i], z = 22 * k * (1 + .2 * Math.sin(i * 1.9)), sw = 5 * Math.sin(ph * 2 - i * .3); ink([[p[0], p[1] - 6], [p[0] + sw * .4, p[1] + z * .5], [p[0] + sw, p[1] + z]], 4.4, i % 3 ? c : o2.trim || dk, { t0: .9, t1: .35, wob: .3 }); }
        mass(polys, { c, s: mulc(c, [.66, .55, .62]), sh: 40 * k, rim: 11, w: 4, in: (d, l) => { for (const [a, b, z, x] of [[.02, .08, 15, d], [.16, .24, 13, dk], [.32, .38, 15, d], [.5, .5, 10, dk], [.68, .62, 13, d], [.84, .76, 13, dk], [.97, .92, 11, d]]) { const e = T[Math.round(b * (T.length - 1))], s0 = surf(.485, al(a), .012 * k); fold([s0, [lerp(s0[0], e[0], .45) + (b - .5) * 24, lerp(s0[1], e[1], .45) - 6], [lerp(s0[0], e[0], .94), lerp(s0[1], e[1], .94)]], z * k, x, l); }
          const cx = lp.reduce((s, p) => s + p[0], 0) / lp.length, edge = (e, z, col) => ink(lp.map((p, i) => [lerp(p[0], cx, e), p[1] - [4, 12, 17, 22, 17, 12, 4][i] * k * (e / .06)]), z * k, col, { t0: .9, t1: .9, wob: .8 }); edge(.06, 8, o2.trim || dk); edge(.13, 4, o2.trim || dk); const n = Array.from({ length: 8 }, (_, i) => surf(.475, al(i / 7), .014 * k)); ink(n, 7 * k, dk, { t0: .3, t1: .3, a: .7 }); } }); }); },
    cowl(top) { tag(top ? 'rcowl2' : 'rcowl'); part(() => { PAL = tint('#b5432c', wr.cowl); X.save(); X.translate(nk()[0], nk()[1] + lag * 260); X.rotate(.02 * Math.sin(ph)); X.scale(.94 * k, .95 * k); X.translate(-600, -462); const o2 = { c: '#b5432c', s: '#6e2329', l: '#dd6e3e', w: 4.3, dir: 8 };
      if (!top) form([[466, 448], [508, 412], [600, 400], [692, 410], [736, 444], [746, 492], [706, 538], [600, 556], [496, 540], [456, 494]], { ...o2, in: (d, l) => { patch([[430, 430], [492, 424], [486, 480], [520, 530], [620, 552], [600, 580], [430, 570]], d, 4); patch([[690, 424], [732, 448], [736, 490], [700, 520], [660, 530], [700, 490]], l, 3.2); ink([[462, 482], [520, 512], [600, 520], [680, 510], [742, 476]], 12, '#5a1b26', { t0: .3, t1: .2 }); ink([[476, 516], [540, 538], [620, 542], [700, 524]], 7, '#5a1b26', { t0: .3, t1: .2 }); ink([[500, 498], [600, 507], [690, 494]], 6, l, { t0: .2, t1: .2, a: .8 }); } });
      else form([[500, 436], [528, 402], [600, 388], [672, 400], [702, 432], [692, 470], [600, 492], [508, 474]], { ...o2, c: '#c24b30', s: '#7a282b', l: '#ea8148', in: (d, l) => { patch([[480, 410], [528, 404], [520, 450], [560, 480], [480, 500]], d, 3); ink([[504, 446], [560, 462], [640, 462], [698, 440]], 9, '#4a1621', { t0: .3, t1: .2 }); ink([[540, 424], [600, 416], [664, 424]], 8, '#4a1621', { t0: .2, t1: .2 }); ink([[540, 446], [610, 452], [676, 440]], 6, l, { t0: .2, t1: .2, a: .9 }); } }); X.restore(); }); },
    cloak() { const c = wr.cloak; tag('rcloak'); part(() => { const N = 9, Qn = 6, cA = p2(ch(.462, -.085 * k, -.150 * k)), cB = p2(ch(.462, -.085 * k, .150 * k)), cM = p2(ch(.475, -.09 * k, 0)), P = (j, v) => { const u = j / N, o2 = 2 * u - 1, w1 = Math.sin(ph * 2 - 3.4 * v - j * .7) * 11 * v + Math.sin(6 * W0 - 4.2 * v + j * .9) * 8 * v; return [lerp(cA[0] - 16 * k, cB[0] + 16 * k, u) + o2 * (20 * v + 62 * v * v) * k * (1 + .35 * TR) - cP * (110 * v + 80 * v * v) * TR * k + w1, lerp(lerp(cA[1], cB[1], u), cM[1], (1 - o2 * o2)) - 4 + 22 * k * Math.pow(o2, 4) * (1 - v) + v * (655 - 46 * TR) * k + lag * SC * v * .8 - 10 * v * Math.abs(o2)]; };
      const tear = [-.05, .03, -.02, .05, .0, -.03, .04, -.01, .03, -.05], col = j => Array.from({ length: Qn + 1 }, (_, i) => P(j, i / Qn)), top = [1, 2, 3, 4, 5, 6, 7, 8].map(j => P(j, 0)), hem = Array.from({ length: N + 1 }, (_, j) => [...P(j, 1 + tear[j]), 1]);
      form([...col(0).slice(0, Qn), ...hem, ...col(N).slice(0, Qn).reverse(), ...top.reverse()], { c, s: mulc(c, [.63, .62, .69]), l: mix(c, '#cfd6e8', .22), w: 4, grain: 0, in: (d, l) => { for (let j = 0; j < N; j++) { if (j === 3 || j === 6) continue; const a = col(j + [0, .2, 0, 0, .1, .3, 0, 0, .2][j]), b = col(j + [.6, .75, .3, 0, .62, .6, 0, .8, .5][j]); patch([...a, P(j, 1.12), P(j + .55, 1.12), ...b.reverse()], j % 3 === 1 ? mulc(c, [.5, .47, .57]) : d, 2.4); if (j % 3 === 0) { const e = col(j + .68), f = col(j + .88); patch([...e, P(j + .7, 1.12), ...f.reverse()], l, 2, .8); } } } }); }); },
    map() { tag('rmap'); part(() => { const a = p2(ch(.47, -.13 * k, .06 * k)); X.save(); X.translate(a[0], a[1] + lag * 500); X.scale(k, k); X.translate(-716, -470); LAYERS.map(); X.restore(); const s0 = p2(ch(.43, -.17 * k, -.02 * k)), s1 = p2(ch(.43, -.17 * k, .07 * k)); ink([s0, [(s0[0] + s1[0]) / 2, s0[1] + 9 * k], s1], 7 * k, '#6d432b', { t0: .8, t1: .8 }); }); },
    // the upper arm again, over the body, when the lower arm is hidden in front of it
    upper(i, sa) { const a = q.arms[i], V = u => at3(a.sh, a.el, u), r = r0, sl = sa.sleeves, far = i ? FAR : 0, c = sa.color, op = { c, s: mulc(c, [.70, .65, .75]), far }, zs = i ? 1 : -1, sgn = i ? 1 : -1;
      if (sl === 'short') part(() => mass([lim([B3(V(.3), .044 * r), B3(V(.65), .043 * r), B3(a.el, .037 * r)])], { c: R.b, s: R.s, l: R.l, far, sh: 18 * r, w: 3.2, ink: '#4a1f26' }));
      part(() => { const end = sl === 'short' ? [B3(V(.3), .068 * r), B3(V(.62), .070 * r)] : [B3(V(.38), .061 * lerp(1, r, .9)), B3(V(.75), .053 * r), B3(a.el, .050 * r)];
        mass(sl === 'short' ? [balls([[add(a.sh, [0, -.030, zs * .008 * k]), .056 * r], [V(.3), .064 * r]]), lim([B3(V(.12), .062 * r), ...end], 14, .25)] : [lim([B3(add(a.sh, [0, -.040 - .11 * Math.max(0, r - 1), zs * .010 * k]), .061 * lerp(1, r, .72)), ...end], 14, 1)], { ...op, sh: 26 * r, rim: 10, w: 3.8, in: (d, l2) => { const DK = mulc(c, [.55, .48, .6]), F = (u, z) => p2(add(V(u), [-.05 * r, 0, sgn * z * r])); if (sa.stripes) for (let u = .02; u < .7; u += .14) { const o3 = p2(V(u)), n = p2(V(u + .1)), dx = n[0] - o3[0], dy = n[1] - o3[1], D3 = Math.hypot(dx, dy) || 1, R1 = .075 * r * SC; ink([[o3[0] - dy / D3 * R1, o3[1] + dx / D3 * R1], [o3[0] + dx / D3 * 9 * r, o3[1] + dy / D3 * 9 * r], [o3[0] + dy / D3 * R1, o3[1] - dx / D3 * R1]], 11 * r, sa.stripes, { t0: .9, t1: .9, wob: .5 }); } brush([F(.15, .02), F(.5, .03), F(.95, .02)], 26 * r, l2, .45); if (sl !== 'short') { fold([F(.96, .06), F(.90, 0), F(.80, -.05)], 12 * r, DK, l2); fold([F(.2, -.05), F(.42, -.01), F(.6, .03)], 9 * r, DK, l2); } } });
        if (sl === 'short') mass([lim([[V(.56), .071], [V(.62), .073], [V(.68), .071]].map(([p, x]) => B3(p, x * r)), 8, .22)], { ...op, sh: 22 * r, w: 3.5 }); });
      if (!wr.coat || (wr.coat && !wr.coat.sleeveless)) this.merge(i, sa); },
    merge(i, sa) { if (wr.cowl || wr.shawl || wr.cloak || (wr.drape && i) || sa.stripes || (wr.coat ? wr.coat.color : bodyC) !== sa.color) return; part(() => { const a = q.arms[i], r = r0, zs = i ? -1 : 1, far = i ? FAR : 0, n0 = ch(.405, 0, zs * shW * .74), n1 = ch(.345, 0, zs * shW * .76); X.fillStyle = far ? mix(sa.color, '#4a2f45', far) : sa.color; X.fill(path(hull([...balls([[add(n0, [0, -.014 * r, 0]), .026 * r], [add(a.sh, [0, -.032 - .06 * Math.max(0, r - 1), -zs * .055 * k]), .034 * r], [add(at3(a.sh, a.el, .22), [0, -.01, 0]), .034 * r]])]))); }); },
  };
}

// ---- src/painted/5-parts.js ----
// Hair, hats and the parts of the face that change from person to person.
// Hair, hats, beards and small face things for painted people. Head space: x right, y down, face from the front is centred on x = 8,
// top of the skull y = -150, brows -30, eyes 5, chin 110. From the side the face looks right: nose x = 98, ear x = -22, back of the head x = -105.
// Every hairstyle has up to four drawings: far (behind the body), fb / sb (behind the face, front / side), ff / sf (over the face, front / side).
const SH = (a, k, sy) => a.map(q => [q[0] + k * sy, ...q.slice(1)]), MIR = (a, c = 8) => a.map(q => [2 * c - q[0], ...q.slice(1)]);
const cloud = (H, cx, cy, rx, ry, sd, o = {}) => H.fix(() => { const { hP, W } = H, n = 78, nb = o.n || 6.5, P = Array.from({ length: n }, (_, i) => { const a = i * TAU / n, k = .93 + .12 * Math.sqrt(Math.abs(Math.sin(a * nb + .4 * Math.sin(a * 2 + sd)))) + .02 * Math.sin(a * 3 + sd); return [cx + rx * k * Math.cos(a) + W(.35, sd), cy + ry * k * Math.sin(a) + W(.25, sd + 1)]; });
  form(P, { raw: 1, amp: .8, c: o.c || hP.a, s: hP.k, l: hP.c, ink: hP.i, w: o.w || 3.2, grain: 0, in: () => { patch([[cx - rx * 1.2, cy - ry * .5], [cx - rx * .4, cy - ry * .1], [cx, cy + ry * .4], [cx + rx * .5, cy + ry * .66], [cx + rx, cy + ry * 1.2], [cx - rx * 1.3, cy + ry * 1.2]], hP.k, 5, .85); const N = o.curls || Math.round(rx * ry / 130); for (let j = 0; j < N; j++) { const a = rnd() * TAU, d = .92 * Math.sqrt(rnd()), u = cx + rx * d * Math.cos(a), v = cy + ry * d * Math.sin(a), z = 6 + 7 * rnd(), lit = u > cx - rx * .3 && v < cy + ry * .2; ink([[u - z, v + z * .3], [u - z * .3, v - z * .8], [u + z * .7, v - z * .3], [u + z * .5, v + z * .6]], 4, lit ? (j % 3 ? hP.b : hP.c) : (o.c ? hP.a : hP.b), { t0: .4, t1: .2, wob: .4, a: lit ? 1 : .55 }); } } }); });
// a rope of plaited hair: v-shaped links from c[0] to the last point
const plait = (H, c, r, tie) => H.fix(() => { const { hP } = H, q = trace(c.map(p => p.slice(0, 2)), false, 8), L = [0]; for (let i = 1; i < q.length; i++) L[i] = L[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); const T = L[L.length - 1], at = s => { let i = 1; while (i < q.length - 1 && L[i] < s) i++; const u = clamp((s - L[i - 1]) / (L[i] - L[i - 1] || 1)); return [lerp(q[i - 1][0], q[i][0], u), lerp(q[i - 1][1], q[i][1], u)]; }, st = r * .86, n = Math.floor((T - r) / st);
  form(limb(c.map((p, i) => [p[0], p[1], r * lerp(.98, .62, i / (c.length - 1))]), false, 2.5), { raw: 1, c: hP.k, amp: 1, w: 3.2, grain: 0, ink: hP.i });
  for (let i = 0; i < n; i++) for (const sd of [-1, 1]) { const s = i * st + (sd > 0 ? st * .5 : 0), a = at(s), b = at(s + st * 1.25), dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, e = [dx / d, dy / d], m = [-e[1] * sd, e[0] * sd], z = r * lerp(1, .64, s / T); form([[a[0] + m[0] * z * .5, a[1] + m[1] * z * .5], [a[0] + m[0] * z * 1.08 + e[0] * z * .3, a[1] + m[1] * z * 1.08 + e[1] * z * .3], [a[0] + m[0] * z * .95 + e[0] * z * .95, a[1] + m[1] * z * .95 + e[1] * z * .95], [a[0] - m[0] * z * .12 + e[0] * z * 1.35, a[1] - m[1] * z * .12 + e[1] * z * 1.35], [a[0] - m[0] * z * .1 + e[0] * z * .5, a[1] - m[1] * z * .1 + e[1] * z * .5]], { c: m[0] > 0 ? hP.b : hP.a, s: hP.k, l: hP.c, w: 2, grain: 0, ink: hP.i }); }
  const e0 = c[c.length - 2], e1 = c[c.length - 1], d = Math.hypot(e1[0] - e0[0], e1[1] - e0[1]), e = [(e1[0] - e0[0]) / d, (e1[1] - e0[1]) / d], z = r * .66, m = [-e[1], e[0]], P = (u, v) => [e1[0] + e[0] * u * z + m[0] * v * z, e1[1] + e[1] * u * z + m[1] * v * z]; form([P(.2, -.8), P(1.4, -1.1), P(3, -.4, 1), P(3.4, .2), P(2.6, .8), P(1.2, 1.1), P(.2, .8)], { c: hP.a, s: hP.k, l: hP.c, w: 2.6, grain: 0, ink: hP.i }); form([P(-.4, -.85), P(.6, -.85), P(.6, .85), P(-.4, .85)], { c: tie || '#b5432c', w: 2.6, grain: 0 }); });
const sheet = (H, P, o = {}) => H.fix(() => form(P, { c: o.c || H.hP.a, s: H.hP.k, l: H.hP.c, ink: H.hP.i, w: 3.2, grain: 0, in: () => { if (o.shade) patch(o.shade, H.hP.k, 2.4, .85); (o.lines || []).forEach((l, i) => ink(l, 3.6, i % 3 === 0 ? H.hP.k : i % 3 === 1 ? H.hP.b : H.hP.c, { t0: .3, t1: .15, wob: .7 })); if (o.gloss) dry(o.gloss, o.gw || 26, H.hP.c, .55, { gap: 1.9, wet: .2 }); } }));
const locks = (H, L, dep) => { for (const [c, t] of L) H.lock(c, H.hP[t], { dep }); };
const HAIRS = {
  crop: { fb: H => sheet(H, SH(H.cap0.map(q => [8 + (q[0] - 8) * .97, q[1] > 10 ? 16 : q[1] * .97]), -10, H.sy), { c: H.hP.k }),
    ff: H => { H.capF([[74, -30], [64, -62], [46, -84], [12, -90], [-26, -84], [-54, -62], [-70, -30]], H.hP.a); locks(H, [[[[-46, -112, 17], [-10, -128, 18], [34, -122, 12], [70, -96, .6]], 'b'], [[[-30, -134, 13], [14, -146, 13], [54, -134, 9], [84, -104, .6]], 'a'], [[[-48, -96, 12], [-20, -100, 12], [14, -96, 8], [44, -82, .6]], 'c']], 30); for (const [a, t] of [[[[-60, -110], [-80, -84], [-84, -44]], 'c'], [[[-52, -90], [-72, -66], [-78, -30]], 'k'], [[[76, -100], [86, -74], [82, -36]], 'k']]) H.strand(a, 4, H.hP[t]); },
    sf: H => { H.cap([[70, -96], [56, -84], [36, -70], [16, -56], [8, -30], [4, 2, 1], [-10, -14], [-34, -24], [-44, 0]], H.hP.a); H.earS(); locks(H, [[[[-20, -132, 15], [20, -142, 15], [54, -130, 11], [82, -98, .6]], 'b'], [[[0, -114, 13], [30, -118, 13], [54, -106, 9], [74, -86, .6]], 'c']], 0); for (const [a, t] of [[[[-30, -126], [-70, -100], [-90, -50]], 'c'], [[[-10, -104], [-50, -84], [-76, -40]], 'k'], [[[0, -70], [-40, -62], [-66, -20]], 'b'], [[[-92, -30], [-84, 10], [-66, 40]], 'k']]) H.st2(a, 4, H.hP[t]); } },
  curly: { fb: H => { const z = H.HR.size || 1; cloud(H, 6 - 14 * H.sy, -62 - 10 * (z - 1), 108 * z, 96 * z, 1); },
    ff: H => { const z = H.HR.size || 1, q = z > 1.15 ? 1.12 : .9; H.capF([[76, -24], [66, -58], [46, -78], [8, -84], [-30, -78], [-56, -58], [-70, -24]], H.hP.a); for (const [x, y, r, s] of [[-86, -44, 26, 1], [96, -48, 24, 2], [-74, -84, 34, 3], [86, -90, 33, 4], [-44, -112, 38, 5], [56, -116, 38, 6], [8, -124, 42, 7], [-14, -96, 27, 8], [32, -98, 27, 9]]) cloud(H, 8 + (x - 8) * (z > 1 ? 1 + (z - 1) * .55 : z) + 16 * H.sy, y - 26 * (z - 1), r * q, r * q * .94, s, { n: 3.5, w: 2.6 }); },
    sb: H => { const z = H.HR.size || 1; cloud(H, -30 - 30 * (z - 1), -72 - 22 * (z - 1), 98 * z, 88 * z, 2, { curls: 60 }); },
    sf: H => { const z = H.HR.size || 1, q = z > 1.15 ? 1.14 : .9; H.cap([[66, -92], [48, -80], [28, -62], [14, -36], [8, -4, 1], [-8, -20], [-32, -24], [-44, 0]], H.hP.a); for (const [x, y, r, s] of [[-52, -30, 32, 11], [-44, -78, 36, 12], [-8, -84, 32, 13], [44, -108, 30, 1], [24, -88, 27, 2], [8, -62, 23, 3], [-2, -34, 17, 4], [18, -130, 34, 5], [-24, -138, 36, 6], [-68, -118, 36, 7], [-96, -76, 32, 8], [-98, -30, 28, 9], [-80, 12, 26, 10]]) cloud(H, x < -20 ? -20 + (x + 20) * (1 + (z - 1) * .5) : x, y < -100 ? y - 40 * (z - 1) : y, r * q, r * q * .94, s, { n: 3.5, w: 2.6 }); H.earS(); } },
  bob: { fb: H => sheet(H, SH([[-60, -128], [4, -152], [66, -128], [104, -72], [112, 0], [110, 66], [92, 96, 1], [40, 92], [-28, 92], [-78, 98, 1], [-98, 66], [-100, 0], [-92, -72]], -10, H.sy), { c: H.hP.k }),
    ff: H => { const s = H.sy, fr = [[-88, -40], [-62, -36], [-34, -42], [-4, -46], [26, -46], [56, -42], [80, -38], [92, -44]]; H.capF([[80, -20], [72, -40], [44, -46], [8, -48], [-30, -44], [-60, -38], [-72, -20]], H.hP.a); for (const [P, L] of [[[[-66, -76], [-60, -30], [-62, 30], [-54, 84, 1], [-84, 98, 1], [-104, 64], [-107, -4], [-100, -66]], [[[-74, -60], [-72, 10], [-68, 78]], [[-86, -60], [-86, 10], [-80, 84]], [[-96, -50], [-98, 10], [-92, 70]]]], [[[84, -76], [76, -30], [80, 30], [72, 82, 1], [98, 96, 1], [115, 62], [116, -4], [108, -66]], [[[90, -60], [88, 10], [84, 78]], [[102, -50], [102, 10], [96, 78]]]]]) sheet(H, SH(P, 4, s), { lines: L.map(l => SH(l, 4, s)) }); for (const [i, [x, y]] of fr.entries()) H.strand([[8 + (x - 8) * .45, -146], [8 + (x - 8) * .86, -104], [x, y]], 4.4, H.hP[i % 3 === 0 ? 'k' : i % 3 === 1 ? 'b' : 'c']); H.fix(() => dry(SH([[-70, -92], [-24, -104], [30, -104], [80, -90]], 20, s), 20, H.hP.c, .6, { gap: 1.8, wet: .2 })); },
    sf: H => { sheet(H, [[74, -86], [77, -60], [72, -42, 1], [50, -44], [30, -46], [20, -20], [22, 30], [12, 86, 1], [-30, 100], [-82, 98, 1], [-112, 66], [-120, 0], [-112, -76], [-68, -138], [-6, -153], [46, -138]], { shade: [[-130, -160], [-70, -160], [-88, -90], [-92, -20], [-80, 40], [-60, 110], [-140, 110]], gloss: [[58, -98], [10, -112], [-40, -104], [-88, -78]], gw: 22, lines: [[[-10, -146], [36, -110], [54, -48]], [[-14, -146], [18, -104], [24, -44]], [[-20, -146], [0, -80], [6, 0], [2, 84]], [[-30, -146], [-24, -60], [-20, 20], [-26, 94]], [[-40, -142], [-52, -60], [-52, 20], [-54, 96]], [[-52, -138], [-80, -60], [-84, 20], [-80, 92]], [[-60, -132], [-98, -50], [-104, 20], [-98, 74]]] }); } },
  long: { far: H => sheet(H, H.side ? [[-10, -140], [-80, -122], [-124, -40], [-138, 80], [-146, 190], [-126, 262, 1], [-92, 246], [-64, 268, 1], [-34, 200], [-24, 60], [-10, -20]] : SH([[-70, -120], [4, -150], [80, -120], [114, -30], [126, 80], [134, 190], [112, 252, 1], [60, 240], [10, 256], [-46, 240], [-92, 254, 1], [-118, 190], [-110, 80], [-98, -30]], -14, H.sy), { c: H.hP.k, lines: H.side ? [[[-70, -60], [-100, 80], [-104, 230]], [[-50, 0], [-70, 120], [-74, 240]]] : [] }),
    ff: H => { H.capF([[74, 0], [68, -36], [46, -70], [8, -98, 1], [-32, -70], [-58, -36], [-66, 0]], H.hP.a); const L = [[[[-30, -122, 22], [-72, -76, 24], [-86, 10, 19], [-82, 90, 17], [-96, 170, 9], [-90, 214, .6]], 'a'], [[[-58, -100, 14], [-92, -40, 15], [-102, 40, 13], [-102, 120, 9], [-114, 180, .6]], 'b']]; for (const [c, t] of L) { H.lock(c, H.hP[t], { dep: 20 }); H.lock(MIR(c, 6), H.hP[t], { dep: 20 }); } for (const [a, t] of [[[[4, -100], [-26, -116], [-58, -92], [-74, -50]], 'k'], [[[6, -118], [-32, -132], [-70, -104], [-86, -60]], 'c'], [[[12, -100], [42, -116], [74, -92], [86, -50]], 'k'], [[[12, -118], [48, -132], [84, -104], [96, -60]], 'b']]) H.strand(a, 4, H.hP[t]); H.strand([[8, -98], [6, -124], [2, -148]], 3.6, H.hP.k); },
    sf: H => sheet(H, [[70, -92], [54, -80], [34, -60], [18, -20], [10, 30], [6, 90], [-14, 150, 1], [-34, 128], [-60, 160, 1], [-96, 130], [-118, 60], [-120, -20], [-110, -82], [-66, -138], [-6, -152], [46, -138]], { shade: [[-140, -160], [-70, -160], [-92, -80], [-94, 20], [-70, 170], [-150, 170]], gloss: [[44, -106], [0, -116], [-46, -106], [-90, -76]], lines: [[[40, -132], [14, -80], [-4, 0], [-10, 100]], [[20, -140], [-10, -80], [-24, 10], [-26, 120]], [[0, -144], [-36, -80], [-48, 10], [-46, 130]], [[-20, -144], [-62, -80], [-72, 10], [-68, 130]], [[-40, -140], [-86, -70], [-96, 10], [-90, 110]]] }) },
  braid: { fb: H => sheet(H, SH(H.cap0.map(q => [q[0], q[1] > 20 ? 30 : q[1]]), -10, H.sy), { c: H.hP.k }),
    ff: H => { H.capF([[72, -26], [62, -58], [40, -80], [8, -96, 1], [-26, -80], [-52, -58], [-66, -26]], H.hP.a); for (const [a, t] of [[[[2, -100], [-30, -114], [-62, -90], [-78, -40]], 'k'], [[[4, -120], [-36, -132], [-72, -104], [-88, -50]], 'c'], [[[-8, -88], [-34, -92], [-58, -70], [-72, -30]], 'b'], [[[14, -100], [44, -114], [74, -90], [86, -40]], 'k'], [[[12, -120], [50, -132], [84, -104], [94, -50]], 'b'], [[[22, -88], [46, -92], [68, -70], [80, -30]], 'c']]) H.strand(a, 4, H.hP[t]); H.strand([[8, -96], [6, -124], [2, -148]], 4.4, H.HR.part || S.s); const s = H.sy, w = H.W(.5, 1); plait(H, SH([[-82, 22], [-92, 74], [-84, 140], [-66 + w * .5, 220], [-62 + w, 306]], 8, s), 22, H.HR.ties); },
    sf: H => { H.cap([[66, -90], [50, -82], [28, -66], [12, -42], [6, -12, 1], [-8, -24], [-30, -28], [-42, 0]], H.hP.a, .6); for (const [a, t] of [[[[58, -98], [16, -114], [-34, -100], [-72, -40]], 'k'], [[[40, -76], [6, -90], [-34, -76], [-66, -10]], 'c'], [[[22, -58], [-4, -66], [-38, -48], [-62, 20]], 'k'], [[[34, -136], [-20, -138], [-70, -106], [-94, -40]], 'b']]) H.st2(a, 4, H.hP[t]); H.earS(); const w = H.W(.5, 1); plait(H, [[-62, 34], [-56, 84], [-34, 140], [-14 + w * .5, 220], [-8 + w, 306]], 22, H.HR.ties); } },
  ponytail: { far: H => { const w = H.W(1, 1); if (H.side) return; H.fix(() => H.lock([[-40, -132, 24], [-104, -128, 28], [-142, -50, 26], [-136, 50, 17], [-116 + w * 0, 128, .6]].map(q => [q[0] + 10, ...q.slice(1)]), H.hP.a, { dep: -50 })); },
    fb: H => sheet(H, SH(H.cap0.map(q => [q[0], q[1] > 20 ? 26 : q[1]]), -10, H.sy), { c: H.hP.k }),
    sb: H => { H.lock([[-84, -116, 24], [-142, -124, 28], [-178, -40, 27], [-168, 60, 17], [-184, 136, .6]], H.hP.a, { dep: 0 }); H.lock([[-90, -120, 14], [-150, -110, 16], [-166, -20, 14], [-150, 60, 8], [-156, 110, .6]], H.hP.b, { dep: 0 }); },
    ff: H => { H.capF([[72, -30], [60, -62], [38, -84], [8, -90], [-26, -84], [-52, -62], [-68, -30]], H.hP.a); for (const [a, t] of [[[[60, -56], [54, -98], [10, -132], [-36, -146]], 'k'], [[[34, -84], [18, -114], [-14, -134], [-44, -142]], 'c'], [[[6, -90], [-10, -114], [-32, -130], [-52, -136]], 'k'], [[[-24, -84], [-38, -106], [-52, -122], [-60, -130]], 'b'], [[[-50, -62], [-66, -88], [-72, -108], [-66, -124]], 'k']]) H.strand(a, 4, H.hP[t]); locks(H, [[[[58, -84, 8], [82, -56, 8], [86, -14, 5], [76, 26, .6]], 'b'], [[[-46, -84, 7], [-72, -54, 7], [-78, -16, 4], [-70, 20, .6]], 'b']], 34); },
    sf: H => { H.cap([[66, -90], [50, -84], [28, -70], [12, -46], [6, -14, 1], [-8, -26], [-30, -28], [-42, 0]], H.hP.a, .55); H.earS(); for (const [a, t] of [[[[60, -96], [16, -124], [-40, -134], [-88, -118]], 'k'], [[[40, -80], [2, -102], [-46, -116], [-90, -112]], 'c'], [[[20, -62], [-14, -82], [-56, -98], [-92, -106]], 'k'], [[[-34, -26], [-56, -50], [-78, -78], [-94, -100]], 'b'], [[[-60, 34], [-82, -4], [-96, -54], [-98, -96]], 'k']]) H.st2(a, 4, H.hP[t]); H.lock([[24, -70, 8], [14, -40, 7], [10, 0, 5], [18, 40, .6]], H.hP.b, { dep: 0 }); H.fix(() => form([[-84, -132], [-104, -128], [-112, -106], [-98, -96], [-82, -104]], { c: H.HR.ties || '#b5432c', w: 3, grain: 0 })); } },
  locs: { fb: H => { sheet(H, SH(H.cap0.map(q => [q[0], q[1] > 20 ? 30 : q[1]]), -10, H.sy), { c: H.hP.k }); for (let i = 0; i < 9; i++) { const x = -88 + i * 24; ROPE(H, [[8 + (x - 8) * .8, -90], [x, -10], [x + 3 * Math.sin(i * 2), 70 + 14 * Math.sin(i * 1.7)]], 12, 'k', -18); } },
    ff: H => { H.capF([[74, -26], [62, -60], [42, -82], [8, -90], [-30, -82], [-54, -60], [-70, -26]], H.hP.a); for (const [c, t] of [[[[10, -136], [-30, -142], [-66, -112], [-88, -50], [-92, 30]], 'a'], [[[20, -140], [54, -142], [84, -108], [100, -48], [102, 34]], 'a'], [[[2, -122], [-34, -124], [-62, -90], [-76, -36], [-80, 56]], 'b'], [[[22, -122], [52, -122], [76, -88], [88, -34], [88, 58]], 'b'], [[[0, -106], [-26, -104], [-50, -78], [-62, -52]], 'a'], [[[24, -108], [46, -102], [62, -76], [72, -48]], 'a'], [[[12, -112], [6, -100], [2, -84], [-6, -62]], 'b']]) ROPE(H, c, 12, t, 24); },
    sb: H => { for (let i = 0; i < 5; i++) ROPE(H, [[-70 + i * 14, -60], [-96 + i * 18, 20], [-100 + i * 18, 78 + 10 * Math.sin(i * 2)]], 12, 'k', 0); },
    sf: H => { H.cap([[66, -88], [48, -80], [26, -62], [12, -38], [6, -8, 1], [-8, -22], [-30, -26], [-42, 0]], H.hP.a); H.earS(); for (const [c, t] of [[[[20, -142], [-30, -142], [-80, -108], [-110, -40], [-112, 40]], 'a'], [[[34, -130], [-14, -126], [-62, -92], [-90, -30], [-92, 56]], 'b'], [[[44, -116], [6, -108], [-40, -76], [-66, -20], [-70, 66]], 'a'], [[[52, -102], [24, -92], [-10, -66], [-38, -40], [-48, 60]], 'b'], [[[40, -124], [62, -108], [70, -88], [66, -66]], 'a'], [[[26, -80], [12, -56], [6, -30], [8, 6]], 'a']]) ROPE(H, c, 12, t, 0); } },
  messy: { fb: H => { sheet(H, SH(H.cap0.map(q => [q[0], q[1] > 10 ? 14 : q[1]]), -10, H.sy), { c: H.hP.k }); },
    ff: H => { H.capF([[74, -24], [60, -56], [40, -70], [8, -76], [-28, -70], [-56, -52], [-70, -22]], H.hP.a); locks(H, [[[[-56, -96, 17], [-86, -90, 13], [-106, -70, 7], [-116, -46, .6]], 'a'], [[[74, -96, 16], [100, -90, 12], [116, -68, 7], [122, -44, .6]], 'a'], [[[-30, -128, 18], [-58, -148, 13], [-84, -150, 7], [-104, -140, .6]], 'b'], [[[10, -134, 18], [2, -164, 13], [-18, -178, 7], [-40, -180, .6]], 'a'], [[[44, -130, 17], [58, -158, 12], [54, -178, 6], [40, -190, .6]], 'b'], [[[-20, -122, 18], [-38, -92, 16], [-48, -66, 9], [-46, -38, .6]], 'a'], [[[2, -126, 18], [-10, -94, 16], [-16, -68, 9], [-10, -40, .6]], 'b'], [[[26, -126, 18], [24, -94, 16], [20, -66, 9], [28, -42, .6]], 'a'], [[[50, -120, 16], [58, -90, 14], [56, -66, 8], [66, -40, .6]], 'c']], 44); },
    sf: H => { H.cap([[66, -84], [46, -74], [26, -56], [12, -30], [6, 0, 1], [-8, -16], [-32, -24], [-44, 0]], H.hP.a); H.earS(); locks(H, [[[[-70, -30, 16], [-104, -14, 11], [-118, 10, 6], [-116, 36, .6]], 'a'], [[[-60, -76, 18], [-104, -78, 13], [-130, -60, 7], [-142, -34, .6]], 'b'], [[[-40, -114, 18], [-84, -130, 14], [-116, -122, 7], [-138, -102, .6]], 'a'], [[[0, -128, 18], [-24, -158, 13], [-54, -170, 7], [-80, -166, .6]], 'b'], [[[38, -124, 17], [32, -156, 12], [14, -176, 6], [-8, -182, .6]], 'a'], [[[4, -112, 17], [4, -82, 14], [-2, -56, 8], [6, -30, .6]], 'a'], [[[30, -116, 17], [36, -86, 14], [32, -62, 8], [40, -38, .6]], 'b'], [[[54, -112, 15], [70, -86, 12], [70, -64, 7], [80, -44, .6]], 'c']], 0); } },
};
function ROPE(H, c, r, t, k) { H.fix(() => { const q = c.map((p, i) => { const u = i / (c.length - 1); return [p[0] + k * H.sy + H.W(.6 * u * u, i), p[1], r * lerp(1, .72, u * u)]; }); form(limb(q, false, 2.5), { raw: 1, c: H.hP[t], amp: .9, w: 2.8, grain: 0, ink: H.hP.i, in: () => { const s = trace(q.map(p => p.slice(0, 2)), false, 6); for (let i = 1; i < s.length - 1; i += 2) { const a = s[i], b = s[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / d * r, (b[0] - a[0]) / d * r]; ink([[a[0] - n[0], a[1] - n[1]], [a[0] + 2, a[1] + 3], [a[0] + n[0], a[1] + n[1]]], 2.6, i % 4 === 1 ? H.hP.k : H.hP.c, { a: .7, t0: .4, t1: .4 }); } } }); }); }
// ---- hats: drawn last. o: { style, color, band }
const HAT = (H, P, c, o = {}) => H.fix(() => form(P, { c, s: mulc(c, [.6, .56, .68]), l: mix(c, '#fff0c8', .32), w: 3.6, grain: 0, in: () => { const dk = mulc(c, [.45, .42, .54]); if (o.shade) patch(o.shade, mulc(c, [.6, .56, .68]), 2.4, .9); for (const l of o.lines || []) ink(l, o.lw || 3.6, dk, { t0: .5, t1: .4, wob: .6, a: o.la || .8 }); if (o.gloss) dry(o.gloss, 28, mix(c, '#fff0c8', .5), .5, { gap: 1.8, wet: .2 }); } }));
const HATS = {
  beanie: { f: (H, o) => { const s = 10 * H.sy, P = a => a.map(q => [q[0] + s, ...q.slice(1)]), rib = Array.from({ length: 13 }, (_, i) => { const u = -1 + i / 6, x = 6 + 106 * Math.sin(u * 1.45); return [[6 + (x - 6) * .98, -96 + 10 * u * u], [x, -52 + 6 * u * u]]; }); HAT(H, P([[-98, -60], [-102, -96], [-82, -146], [-42, -178], [6, -187], [54, -178], [92, -146], [112, -96], [108, -60]]), o.color, { shade: P([[-120, -50], [-110, -190], [-50, -190], [-66, -130], [-62, -60]]), lines: [P([[-40, -174], [-58, -130], [-62, -90]]), P([[6, -184], [4, -130], [4, -90]]), P([[50, -176], [66, -130], [70, -90]])], gloss: P([[40, -160], [62, -130], [70, -100]]) }); HAT(H, P([[-104, -46], [-109, -78], [-104, -94], [-50, -104], [6, -107], [62, -104], [114, -94], [119, -78], [114, -46], [62, -58], [6, -62], [-50, -58]]), o.band || mulc(o.color, [.86, .84, .88]), { lines: rib.map(P), lw: 3 }); },
    s: (H, o) => { HAT(H, [[80, -76], [78, -112], [50, -156], [4, -183], [-52, -176], [-98, -134], [-118, -74], [-112, -30], [0, -64]], o.color, { shade: [[-130, 0], [-120, -190], [-60, -190], [-84, -120], [-80, -30]], lines: [[[10, -180], [40, -130], [50, -90]], [[-10, -180], [-12, -120], [-14, -70]], [[-40, -174], [-68, -110], [-76, -50]]] }); HAT(H, [[86, -66], [88, -104], [50, -108], [-20, -92], [-80, -68], [-122, -58], [-120, -16], [-100, -6], [-50, -30], [10, -52]], o.band || mulc(o.color, [.86, .84, .88]), { lines: Array.from({ length: 12 }, (_, i) => { const u = i / 11; return [[lerp(78, -112, u), lerp(-104, -56, u)], [lerp(76, -106, u), lerp(-64, -12, u)]]; }), lw: 3 }); } },
  flatcap: { f: (H, o) => { const s = 12 * H.sy, P = a => a.map(q => [q[0] + s, ...q.slice(1)]); HAT(H, P([[-96, -66], [-112, -100], [-88, -146], [-30, -170], [40, -170], [98, -146], [122, -102], [106, -66], [6, -84]]), o.color, { shade: P([[-130, -60], [-120, -180], [-60, -180], [-76, -120], [-60, -60]]), lines: [P([[6, -170], [0, -130], [-2, -90]]), P([[-34, -166], [-60, -120], [-70, -80]]), P([[46, -168], [72, -120], [82, -80]])], gloss: P([[-20, -146], [20, -150], [70, -132]]) }); HAT(H, P([[-80, -74], [-30, -90], [10, -93], [52, -90], [98, -74], [86, -48], [44, -40], [8, -38], [-30, -40], [-70, -48]]), mulc(o.color, [.84, .82, .86]), { shade: P([[-90, -54], [8, -52], [100, -54], [90, -30], [-90, -30]]) }); },
    s: (H, o) => { HAT(H, [[88, -84], [80, -124], [30, -160], [-40, -164], [-100, -130], [-124, -80], [-112, -46], [-50, -62], [30, -82]], o.color, { shade: [[-140, -30], [-130, -170], [-70, -170], [-90, -110], [-70, -40]], lines: [[[60, -140], [10, -130], [-60, -110], [-108, -70]], [[70, -110], [10, -106], [-60, -86]]], gloss: [[40, -146], [-10, -148], [-50, -136]] }); HAT(H, [[52, -88], [90, -96], [124, -78], [134, -56, 1], [100, -60], [72, -62], [50, -66]], mulc(o.color, [.84, .82, .86]), {}); } },
  straw: { f: (H, o) => { const s = 10 * H.sy, P = a => a.map(q => [q[0] + s, ...q.slice(1)]), E = (rx, ry, y, a0 = 0, a1 = TAU, n = 26) => Array.from({ length: n }, (_, i) => { const a = lerp(a0, a1, i / (n - (a1 - a0 < 6 ? 1 : 0))); return [6 + rx * Math.cos(a), y + ry * Math.sin(a) + 6 * Math.cos(2 * a)]; }); HAT(H, P(E(186, 40, -92)), o.color, { shade: P([[-200, -88], [-60, -76], [6, -70], [80, -78], [210, -92], [200, -30], [-200, -30]]), lines: [P(E(160, 32, -92)), P(E(130, 24, -92))], lw: 2.4, la: .6 }); HAT(H, P([[-88, -92], [-84, -140], [-60, -186], [6, -198], [72, -186], [96, -140], [100, -92], [60, -80], [6, -76], [-48, -80]]), o.color, { shade: P([[-110, -60], [-100, -210], [-40, -210], [-54, -140], [-46, -70]]), lines: [P([[-82, -150], [6, -138], [94, -150]]), P([[-72, -172], [6, -162], [82, -172]])], lw: 2.6, gloss: P([[40, -180], [58, -150], [62, -120]]) }); HAT(H, P([[-90, -92], [-89, -122], [-40, -112], [6, -109], [54, -112], [101, -122], [102, -92], [60, -80], [6, -76], [-48, -80]]), o.band || '#a3432f', {}); },
    s: (H, o) => { const E = (rx, ry) => Array.from({ length: 26 }, (_, i) => { const a = i * TAU / 26; return [-14 + rx * Math.cos(a), -84 + ry * Math.sin(a) - .1 * rx * Math.cos(a)]; }); HAT(H, E(196, 30), o.color, { shade: [[-220, -70], [-10, -64], [190, -90], [180, -20], [-220, -20]], lines: [E(166, 22), E(136, 15)], lw: 2.4, la: .6 }); HAT(H, [[92, -100], [84, -150], [44, -190], [-20, -198], [-80, -178], [-114, -128], [-118, -78], [-60, -72], [20, -82]], o.color, { shade: [[-130, -50], [-130, -210], [-70, -210], [-84, -140], [-76, -60]], lines: [[[88, -150], [0, -142], [-108, -132]], [[74, -174], [0, -166], [-96, -156]]], lw: 2.6 }); HAT(H, [[92, -100], [90, -130], [20, -114], [-60, -104], [-118, -108], [-118, -78], [-60, -72], [20, -82]], o.band || '#a3432f', {}); } },
  headwrap: { f: (H, o) => { const s = 12 * H.sy, P = a => a.map(q => [q[0] + s, ...q.slice(1)]); HAT(H, P([[-94, -26], [-108, -80], [-104, -150], [-60, -204], [10, -220], [78, -204], [118, -150], [120, -80], [104, -26], [72, -58], [8, -76], [-58, -58]]), o.color, { shade: P([[-130, 0], [-130, -230], [-70, -230], [-84, -140], [-68, -40]]), lines: [P([[-104, -70], [-40, -110], [40, -120], [118, -150]]), P([[-108, -110], [-40, -150], [40, -164], [104, -184]]), P([[-90, -44], [-30, -84], [40, -92], [118, -112]]), P([[-84, -176], [-20, -196], [40, -204]])], lw: 5, gloss: P([[20, -150], [60, -156], [96, -166]]) }); if (o.band) for (const l of [[[-100, -56], [-36, -96], [40, -105], [119, -132]], [[-108, -96], [-40, -134], [40, -146], [112, -170]]]) H.fix(() => ink(P(l), 8, o.band, { t0: .9, t1: .9, wob: .6 })); HAT(H, P([[-40, -186], [-14, -238], [30, -246], [64, -222], [58, -184], [10, -172]]), o.color, { lines: [P([[-20, -190], [6, -220], [30, -240]]), P([[20, -182], [36, -206], [56, -222]])] }); },
    s: (H, o) => { HAT(H, [[78, -72], [86, -118], [62, -178], [4, -212], [-70, -204], [-124, -150], [-134, -80], [-112, -10], [-76, 20], [-50, 6], [-38, -22], [0, -34], [44, -56]], o.color, { shade: [[-150, 40], [-150, -220], [-80, -220], [-100, -130], [-70, 30]], lines: [[[82, -86], [20, -84], [-50, -50], [-90, 6]], [[84, -120], [10, -122], [-70, -86], [-118, -20]], [[72, -158], [0, -164], [-80, -130], [-130, -70]]], lw: 5, gloss: [[56, -140], [6, -146], [-50, -122]] }); if (o.band) for (const l of [[[84, -102], [16, -102], [-60, -68], [-104, -6]], [[80, -138], [6, -142], [-74, -108], [-126, -44]]]) H.fix(() => ink(l, 8, o.band, { t0: .9, t1: .9, wob: .6 })); HAT(H, [[-50, -196], [-46, -240], [-90, -250], [-124, -220], [-114, -176], [-80, -172]], o.color, { lines: [[[-60, -200], [-80, -220], [-100, -234]], [[-80, -180], [-100, -200], [-118, -212]]] }); } },
};
// ---- small things on the face
function FACEBITS_F(H) { const { FC, EY, p, fix, F, sy } = H; if (FC.bindi) fix(() => { const c = F([[8, -36]], 104)[0]; X.fillStyle = FC.bindi; X.beginPath(); X.ellipse(c[0], c[1], 5.5, 6, 0, 0, TAU); X.fill(); });
  if (FC.earring) for (const sd of [-1, 1]) { if (sd * sy > .34) continue; fix(() => { const x = 6 + sd * 82 - 6 * sy, y = 48; form(Array.from({ length: 10 }, (_, i) => [x + 7 * Math.cos(i * TAU / 10), y + 9 * Math.sin(i * TAU / 10)]), { c: FC.earring, w: 2.4, grain: 0 }); }); }
  if (FC.glasses) fix(() => { const g = FC.glasses, y = 6 + EY.y, L = (cx, rx, ry) => { const P = Array.from({ length: 22 }, (_, i) => { const a = i * TAU / 22; return [cx + rx * Math.cos(a), y + ry * Math.sin(a)]; }); X.save(); X.globalAlpha *= .16; X.fillStyle = '#eaf6ff'; X.fill(path(P)); X.restore(); ink([...P, P[0], P[1]], 5, g, { t0: .9, t1: .9, wob: .3 }); ink([[cx - rx * .5, y - ry * .5], [cx - rx * .1, y - ry * .72]], 3, '#ffffff', { a: .6 }); }, a = H.M(-29 - EY.gap, 98), b = H.M(43 + EY.gap, 98), ra = 27 * EY.size * clamp(Math.cos(H.Y - .3), .6, 1), rb = 27 * EY.size * clamp(Math.cos(H.Y + .42), .55, 1); L(a, ra, 26 * EY.size); L(b, rb, 26 * EY.size); ink([[a + ra, y - 3], [(a + ra + b - rb) / 2, y - 9], [b - rb, y - 3]], 5, g, { t0: .8, t1: .8 }); ink([[a - ra, y - 4], [-78, y - 8]], 4.4, g, { t0: .8, t1: .6 }); if (sy < .3) ink([[b + rb, y - 4], [90, y - 8]], 4.4, g, { t0: .8, t1: .6 }); }); }
function FACEBITS_S(H) { const { FC, EY, fix, cy } = H; if (FC.bindi) fix(() => { X.fillStyle = FC.bindi; X.beginPath(); X.ellipse(70, cy(-37), 3, 6, .1, 0, TAU); X.fill(); });
  if (FC.earring) fix(() => form(Array.from({ length: 10 }, (_, i) => [-26 + 7 * Math.cos(i * TAU / 10), 46 + 9 * Math.sin(i * TAU / 10)]), { c: FC.earring, w: 2.4, grain: 0 }));
  if (FC.glasses) fix(() => { const g = FC.glasses, y = cy(5 + EY.y), P = Array.from({ length: 20 }, (_, i) => { const a = i * TAU / 20; return [60 + 15 * Math.cos(a), y + 25 * EY.size * Math.sin(a)]; }); X.save(); X.globalAlpha *= .16; X.fillStyle = '#eaf6ff'; X.fill(path(P)); X.restore(); ink([...P, P[0], P[1]], 4.6, g, { t0: .9, t1: .9, wob: .3 }); ink([[46, y - 5], [10, y - 8], [-22, y - 4], [-30, y + 10]], 4.6, g, { t0: .8, t1: .6 }); ink([[74, y - 4], [80, y - 7]], 4.6, g, { t0: .8, t1: .8 }); }); }

// ---- src/painted/6-head.js ----
// The head: front, three-quarter and side.
// the head, drawn again for every frame. p: yaw (degrees from the still picture), tilt, dy, blink, look [x, y], brow, smile, wind, drag, t
const ez = u => { u = clamp(u); return u * u * (3 - 2 * u); };
const IRIS = { green: ['#26323a', '#5f8a80', '#a9cdb2'], brown: ['#24140f', '#6b3c20', '#b97c42'], blue: ['#22344a', '#4d7fa6', '#a8d0dc'], grey: ['#2b303c', '#6d7c8c', '#b9c6cc'] };
const hairSet = c => { const l = lumi(hex(c)), pale = l > 120, b = pale ? mix(c, '#fff8ea', .35) : mulc(c, [1.43, 1.41, 1.12]), d = pale ? mix(c, '#fffaf0', .7) : mulc(c, [1.8, 1.86, 1.31]); return { a: c, b, c: d, l: pale ? '#fffaf2' : mix(d, '#ffd9a0', .4), k: pale ? mix(c, '#5a4a66', .45) : mulc(c, [.62, .58, .8]), i: pale ? mix(c, '#2a1c30', .8) : mulc(c, [.38, .35, .6]) }; };
function drawHead(p) { const LP = A.who.face.lips ? [mulc(A.who.face.lips, [.72, .64, .72]), A.who.face.lips, mix(A.who.face.lips, '#ffd2b0', .4)] : S.b === TW.b ? ['#94403a', '#c9614c', '#eda084'] : [mix(S.s, '#9a3838', .45), mix(S.b, '#c24a44', .5), mix(S.l, '#f0a088', .4)];
  const FC = A.who.face, HR = A.who.hair, hP = hairSet(HR.color), EY = Object.assign({ size: 1, y: 0, gap: 0, lid: 0, color: 'green' }, FC.eyes), NO = Object.assign({ w: 1, l: 1, y: 0 }, FC.nose), MO = Object.assign({ w: 1, y: 0 }, FC.mouth), BR = Object.assign({ t: 1, y: 0 }, FC.brow), IR = IRIS[EY.color];
  const wk = y => { const T = [[-130, FC.crown || FC.temple], [-46, FC.temple], [26, FC.cheek], [68, FC.jaw], [114, FC.chinW]]; let i = 0; while (i < 3 && y > T[i + 1][0]) i++; return lerp(T[i][1], T[i + 1][1], ez((y - T[i][0]) / (T[i + 1][0] - T[i][0]))); }, wp = q => [q[0] * wk(q[1]), q[1] * (q[1] > 0 ? FC.chin : FC.fore), ...q.slice(2)];
  p = { mad: 0, sad: 0, wide: 0, open: 0, grit: 0, squint: 0, freckles: 1, tear: 0, round: 0, ...p }; p.blink = EY.lid + (1 - EY.lid) * clamp(p.blink) - .1 * p.wide * EY.lid; const hair = f => f();
  const Y = p.yaw * Math.PI / 180, sy = Math.sin(Y);
  const M = (x, r = 88) => r * Math.sin(Math.asin(clamp(x / r, -.985, .985)) + Y), F = (a, r) => a.map(q => [M(q[0], r), ...q.slice(1)]), vis = (x, r = 88) => Math.cos(Math.asin(clamp(x / r, -.985, .985)) + Y);
  const J = a => a.map(wp).map(q => [q[0] + 46 * sy * ez((q[1] - 10) / 95) + 5 * sy, q[1] + 15 * p.open * ez((q[1] - 45) / 60), ...q.slice(2)]);
  const W = (k, ph) => p.wind * (Math.sin(2 * Math.PI * 7 * p.t / 5 - ph) * .6 + Math.sin(2 * Math.PI * 11 * p.t / 5 - ph * 1.7) * .4) * 7 * k - p.gust * 15 * k + p.drag * k;
  let ln = 0; const sway = (c, dep) => { const ph = ++ln * 1.31, n = c.length - 1; return c.map((q, i) => { const k = Math.pow(i / n, 1.5), x = q[0], z = Math.sqrt(Math.max(.05, 1 - Math.pow(clamp(Math.abs(x) / 130), 2))); return [x + sy * dep * z + W(k, ph + i * .5), q[1] + W(k, ph + 2 + i * .5) * .55 + p.gust * 4 * k, ...q.slice(2)]; }); };
  function lock(c, col, o) { hair(() => lock2(c, col, o)); }
  function lock2(c, col, o = {}) { c = sway(c, o.dep === undefined ? 92 : o.dep); const a0 = c[0], a1 = c[1], dd = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]), ux = (a0[0] - a1[0]) / dd, uy = (a0[1] - a1[1]) / dd; c = [[a0[0] + ux * a0[2] * 1.5, a0[1] + uy * a0[2] * 1.5, .8], ...c]; const q = limb(c, false, 2.5);
    form(q, { raw: 1, c: col, amp: 1, w: 3, grain: 0, ink: hP.i, skip: (x, y) => Math.hypot(x - a0[0], y - a0[1]) < a0[2] * 1.7, in: () => { const B = c.map(p => [p[0] - p[2] * .1, p[1]]), A = c.map(p => [p[0] - p[2] * 1.4, p[1] + p[2] * .5]); patch([...A, ...B.reverse()], mix(col, '#1a0b1a', .5), 1.4); dry(c.map(p => [p[0] + p[2] * .4, p[1] - p[2] * .25]), c[2][2] * .7, o.l || mix(col, '#f0a45c', .5), .75, { gap: 1.3, wet: .3 }); } }); }
  function eyeAt(x0, y, w0, h, look, sd) { h *= 1 + .30 * p.wide; w0 *= 1 + .05 * p.wide; const inn = i => { const k = sd < 0 ? i / 4 : 1 - i / 4; return p.mad * h * .85 * k * k - p.sad * h * .15 * k + p.sad * h * .32 * (1 - k); };
    const a = M(x0 - w0), b0 = M(x0 + w0), x = (a + b0) / 2, w = (b0 - a) / 2, b = clamp(p.blink), dn = [y + 6, y + h * .5, y + h * .62, y + h * .5, y + 5];
    const up = [[x - w, y + 4 - sd], [x - w * .55, y - h * .72], [x + w * .05, y - h], [x + w * .62, y - h * .62], [x + w, y + 2 + sd]].map((q, i) => [q[0], Math.min(lerp(q[1] + inn(i), dn[i], b), dn[i])]), sq = .45 * p.squint * h, lo = [[x + w * .6, y + h * .62 - sq * .8], [x, y + h * .84 - sq], [x - w * .55, y + h * .64 - sq * .8]];
    patch([[x - w * 1.35, y - h * .7], [x, y - h * 1.75], [x + w * 1.3, y - h * .8], [x + w * 1.2, y + h * .3], [x, y + h * 1.35], [x - w * 1.3, y + h * .8]], S.s, 1, .5);
    if (b > .02) patch([[x - w, y + 4 - sd], [x - w * .55, y - h * .8], [x + w * .05, y - h * 1.1], [x + w * .62, y - h * .7], [x + w, y + 2 + sd], [x + w * .6, y + h * .55], [x, y + h * .75], [x - w * .55, y + h * .55]], mix(S.b, S.s, .3), .5);
    if (b < .93) { const P = path(trace([...up, ...lo], true, 1)); X.save(); X.fillStyle = '#f2e6d6'; X.fill(P); X.clip(P); const ty = y - h + b * h * 1.5; patch([[x - w * 1.2, ty - h * .3], [x + w * 1.2, ty - h * .3], [x + w * 1.1, ty + h * .65], [x, ty + h * .48], [x - w * 1.1, ty + h * .9]], '#a58d92', .4);
      const ix = x + look[0], iy = y + look[1], r = h * .84 / (1 + .36 * p.wide), rx = Math.min(1, w / 17); X.fillStyle = IR[0]; X.beginPath(); X.ellipse(ix, iy, r * rx, r * 1.04, 0, 0, TAU); X.fill(); X.fillStyle = IR[1]; X.beginPath(); X.ellipse(ix, iy + .5, r * .82 * rx, r * .86, 0, 0, TAU); X.fill(); patch([[ix - r * .7, iy + r * .1], [ix, iy + r * .3], [ix + r * .7, iy], [ix + r * .4, iy + r * .7], [ix - r * .3, iy + r * .75]], IR[2], .3); patch([[ix - r, iy - r], [ix + r, iy - r], [ix + r * .9, iy - r * .25], [ix - r * .9, iy - r * .2]], mix(IR[0], '#0c0a12', .4), .3, .7);
      X.fillStyle = '#140d16'; X.beginPath(); X.ellipse(ix, iy, r * .42 * rx, r * .46, 0, 0, TAU); X.fill(); X.fillStyle = '#fffaf0'; X.beginPath(); X.ellipse(ix + r * .36, iy - r * .42, r * .22, r * .26, 0, 0, TAU); X.fill(); X.restore(); } else ids += 3;
    if (EY.lashes) for (const [u, v] of sd < 0 ? [[-1.05, -.05], [-.86, -.42]] : [[1.05, -.05], [.86, -.42]]) { const lx = x + w * u, ly = y + h * v + b * h * 1.0; ink([[lx, ly], [lx + sd * 6, ly - 5 + b * 6], [lx + sd * 11, ly - 10 + b * 14]], 3.4, LINE, { t0: .9, t1: .1 }); } ink([[x - w * 1.05, y + 5], ...up.slice(1, 4), [x + w * 1.08, y + 3]], 5, LINE, { t0: .3, t1: .3, wob: .25, peak: sd < 0 ? .4 : .6 }); ink([[x - w * .85, y - h * .95 + b * 4], [x, y - h * 1.5 + b * 5], [x + w * .9, y - h * .85 + b * 4]], 2, S.d, { a: .75, wob: .3 }); ink([[x - w * .6, y + h * .8 - sq * .5], [x + w * .1, y + h * 1.02 - sq * .4], [x + w * .75, y + h * .66 - sq * .5]], 1.9 + 1.4 * p.squint, S.d, { a: .7, wob: .2 }); }
  const fix = f => { const a = ids, b = seed; if (scope) scope(); f(); ids = a + 400; seed = b; };   // the same brush marks in every frame
  X.save(); X.translate(604, 288 + p.dy); X.translate(2, 104); X.rotate((p.tilt + (p.side ? clamp(p.pitch || 0, -14, 16) : 0)) * Math.PI / 180); X.translate(-2, -104);
  // ---------- the same person from the side, looking right
  if (p.only === 'far') { const h = HAIRS[HR.style]; if (h && h.far) h.far({ hP, HR, FC, EY, p, fix, W, sy, Y, M, F, J, lock: (c, ...o) => { if (HR.hat && Math.min(...c.map(q => q[1])) < -98) { ln++; return; } fix(() => lock(c, ...o)); }, side: !!p.side }); X.restore(); return; }
  if (p.side) { const cy = y => y * (y > 0 ? FC.chin : FC.fore), jr = 9 * D2 * p.open, jc = Math.cos(jr), js = Math.sin(jr), PV = [-14, 34], np = lerp(1, clamp(NO.l * 1.15, .5, 1.2), .8) * .86, nq = Math.min(1.25, NO.w);
    const Q = a => a.map(q => [q[0] + (q[1] > 98 ? (FC.chinW - 1) * 26 : 0), cy(q[1]), ...q.slice(2)]), jaw = a => a.map(q => { const x = q[0] - PV[0], y = q[1] - PV[1]; return [PV[0] + x * jc - y * js, PV[1] + x * js + y * jc, ...q.slice(2)]; }), JQ = a => jaw(Q(a)), PI = (a, w, c, o) => ink(Q(a), w, c, o), rdx = 5 * p.round * clamp(p.talk || 0), NS = q => [70 + (q[0] - 70) * np, 48 + (q[1] - 48) * lerp(1, NO.l, .5) + NO.y, ...q.slice(2)];
    const puff = (cx, y, r, sd) => { const n = 65, P = Array.from({ length: n }, (_, i) => { const a = i * TAU / n, k = r * (.93 + .13 * Math.sqrt(Math.abs(Math.sin(a * 6.5 + .4 * Math.sin(a * 2)))) + .03 * Math.sin(a * 3 + sd)); return [cx + k * Math.cos(a) + W(.5, sd), y + k * .96 * Math.sin(a) + W(.4, sd + 1)]; }); form(P, { raw: 1, amp: .8, c: hP.b, s: hP.k, l: hP.c, ink: hP.i, w: 3.4, grain: 0, in: () => { patch([[cx - r * 1.2, y - 32], [cx - r * .3, y - 12], [cx - r * .1, y + 28], [cx + r * .4, y + 48], [cx + r, y + 78], [cx - r * 1.3, y + 78]], hP.k, 5, .9); for (let j = 0; j < 30; j++) { const a = rnd() * TAU, d = r * .92 * Math.sqrt(rnd()), u = cx + d * Math.cos(a), v = y + d * Math.sin(a), z = 6 + 7 * rnd(), lit = u > cx - 14 && v < y + 18; ink([[u - z, v + z * .3], [u - z * .3, v - z * .8], [u + z * .7, v - z * .3], [u + z * .5, v + z * .6]], 4.2, lit ? (j % 3 ? hP.a : hP.c) : hP.a, { t0: .4, t1: .2, wob: .4 }); } } }); };
    if (HR.style === 'puffs') fix(() => puff(-10, -146, 50, 2)); const HS = HAIRS[HR.style] || {}, HX = { hP, HR, FC, EY, p, fix, W, sy, Y, M, F, J, lock: (c, ...o) => { if (HR.hat && Math.min(...c.map(q => q[1])) < -98) { ln++; return; } fix(() => lock(c, ...o)); }, side: !!p.side, cy, Q }; if (HS.sb) HS.sb(HX);
    if (HR.style === 'bun') fix(() => { const x = -96, y = -134, P = Array.from({ length: 16 }, (_, i) => { const a = i * TAU / 16, k = 44 * (1 + .04 * Math.sin(i * 3)); return [x + k * Math.cos(a), y + k * .96 * Math.sin(a)]; }); form(P, { c: hP.a, s: hP.k, l: hP.c, ink: hP.i, w: 3.4, grain: 0, in: () => { patch([[x - 60, y - 10], [x - 20, y + 4], [x + 10, y + 30], [x + 50, y + 34], [x, y + 60], [x - 60, y + 50]], hP.k, 3); for (const z of [34, 24, 14]) ink(Array.from({ length: 9 }, (_, i) => { const a = -2.6 + i * .5; return [x + 2 + z * Math.cos(a), y + z * .85 * Math.sin(a)]; }), 4, z === 24 ? hP.c : hP.k, { t0: .3, t1: .1 }); } }); });
    // skull, face line, nose, lips and chin in one outline
    const lipU = [[77 + rdx, 64], [82 + rdx, 70.5], [81.5 + rdx, 75], [76 + rdx * .6, 77.5]], lipD = [[76 + rdx * .6, 78.5], [80.5 + rdx, 83], [78.5 + rdx, 90], [72.5, 95]], nose = [[71, -14], [76, 6], [88, 27], [98, 39], [97, 47], [89, 53.5], [77, 56]].map(NS);
    fix(() => form([...Q([[-40, 12], [-70, 22], [-94, -6], [-103, -48], [-90, -94], [-52, -122], [-6, -130], [34, -118], [58, -96], [70, -70], [75, -46], [75, -32]]), ...nose.map(q => [q[0], cy(q[1]), ...q.slice(2)]), ...Q(lipU), ...JQ(lipD), ...JQ([[77, 101], [78, 110], [70, 120], [50, 122], [22, 115], [-6, 99], [-23, 72], [-31, 38]])], { c: S.b, w: 3.4, amp: .5, grain: 0, ink: '#4a1f26', in: () => {
      patch(JQ([[-70, -30], [-26, -20], [-8, 16], [-2, 44], [18, 74], [36, 96], [58, 111], [76, 126], [-60, 150]]), S.s, 2.2, .95); patch(JQ([[-60, 44], [-22, 60], [-4, 86], [22, 104], [58, 118], [30, 140], [-60, 130]]), S.d, 2, .6); patch(Q([[-110, -150], [-40, -150], [-52, -90], [-44, -30], [-40, 20], [-110, 40]]), S.s, 2, .8);
      if (HR.style !== 'bald') patch(Q([[-60, -140], [80, -120], [70, -84], [50, -76], [28, -62], [14, -40], [6, -14], [-20, -10]]), S.s, 2, .85); patch(Q([[50, -88], [64, -74], [71, -50], [62, -46], [50, -60]]), S.l, 1.6, .9); patch(Q([[34, 27], [50, 22], [62, 28], [58, 44], [42, 50], [32, 40]]), S.l, 1.8, .9); patch(Q([[44, 27], [54, 26], [54, 35], [45, 38]]), S.h, 1, .7);
      patch(Q([[34, -20], [60, -22], [72, -18], [68, -2], [62, 8], [44, -10], [30, -6]]), S.s, 1.4, .75); glow(34, cy(36), 34, S.r, .5 * FC.blush); patch(JQ([[62, 100], [72, 100], [73, 109], [64, 113]]), S.l, 1, .9);
      patch([[73, -8], [78, 6], [90, 27], [96, 39], [88, 38], [77, 20]].map(NS), S.l, .8, .95); patch([[88, 32], [95, 38], [94, 45], [87, 42]].map(NS), NO.red ? mix(S.h, S.r, .3) : S.h, .5, .95); patch([[70, 44], [80, 47], [91, 50], [88, 57], [76, 58], [66, 54]].map(NS), S.d, .6, .7); if (NO.red) glow(86, 42, 18, S.r, .5); } }));
    fix(() => { ink([[70, 36], [64, 45], [69, 54], [76, 53]].map(NS), 3, S.d, { t0: .4, t1: .3, wob: .3 }); ink([[79, 52], [84, 48.5], [90, 50]].map(NS), 3.6, '#3a141c', { wob: .2 }); });
    // ear
    const earS = () => fix(() => { const e = (x, y) => [x - 22, y]; form([e(8, -6), e(-2, -18), e(-18, -14), e(-22, 4), e(-16, 24), e(-4, 38), e(6, 32), e(6, 14)], { c: mix(S.b, S.s, .2), w: 3, grain: 0, ink: '#4a1f26', in: () => { patch([e(-14, -4), e(-2, -8), e(2, 6), e(-4, 24), e(-14, 14)], S.d, 1, .55); ink([e(-16, 6), e(-10, -8), e(0, -8), e(1, 4), e(-6, 10)], 2.4, S.d); } }); });
    // mouth: from the corner to the lips
    fix(() => { const sm = p.smile, o = p.open, cx = 50 + 9 * p.round * clamp(p.talk || 0) - 4 * Math.max(0, sm) - 3 * ((p.wide2 || 1) - 1) * clamp(p.talk || 0) * 4, c0 = [cx, cy(77 - 5 * sm) + 5 * o], U = Q(lipU), D = JQ(lipD), a = U[3], b = D[0]; const inU = [[lerp(cx, a[0], .5), lerp(c0[1], a[1], .5) - 1 - 2 * o], a], inD = [[lerp(cx, b[0], .55), lerp(c0[1], b[1], .55) + 5 * o], b];
      if (o > .015) { const P = path(trace([c0, ...inU, ...inD.slice().reverse()], true, 1)); X.save(); X.fillStyle = '#4a141d'; X.fill(P); X.clip(P); const H = b[1] - a[1], tg = clamp(p.tongue || 0); patch([[cx, b[1] + 6], [cx + 10, lerp(b[1], a[1], .2 + .5 * tg)], [b[0] - 6, lerp(b[1], a[1], .16 + .55 * tg)], [b[0] - 1, b[1] + 6]], '#b8493f', .3); const tz = clamp(p.teeth === undefined ? .4 : p.teeth), h1 = Math.max(2, H * lerp(.28, .55, tz) * (1 - .7 * p.round)); patch([[cx + 8, a[1] - 6], [a[0] + 4, a[1] - 6], [a[0] - 2, a[1] + h1], [cx + 10, a[1] + h1 * .6]], '#f2e8d6', .2); X.restore(); } else ids += 3;
      patch([[c0[0] + 6, c0[1] - 2], [66, U[0][1] + 4], U[0], U[1], U[2], a, ...inU.slice(0, 1)], LP[0], .3, .95); patch([[c0[0] + 9, c0[1] + 1], inD[0], b, D[1], D[2], [D[3][0] - 3, D[3][1] - 3], [64, D[2][1]]], LP[1], .3, .92); patch([[D[1][0] - 10, D[1][1]], [D[1][0] - 2, D[1][1]], [D[1][0] - 3, D[1][1] + 3], [D[1][0] - 9, D[1][1] + 3]], LP[2], .3, .8);
      ink([c0, ...inU], 2.8, '#3f141d', { t0: .3, t1: .5, wob: .3 }); if (o > .015) ink([c0, ...inD], 2.2, '#5d2028', { t0: .3, t1: .5, wob: .2 }); else ids++; ink([[cx - 1, c0[1] - 6], [cx - 4, c0[1]], [cx, c0[1] + 7]], 2.2, S.d, { a: .65 }); ink(JQ([[62, 95], [69, 98], [73, 97]]), 2.4, S.d, { a: .5 }); });
    // eye: a wedge, open to the front
    fix(() => { const z = EY.size, ex = 53, ey = 4 + EY.y, E = (x, y) => [ex + (x - 53) * z, cy(ey) + y * z * (1 + .3 * p.wide)], b = clamp(p.blink), dn = 7, L = (x, y) => E(x, lerp(y, dn - (x < 44 ? 1 : 0), b)), up = [E(33, 4), L(41, -7), L(52, -12), L(61, -8)], fr2 = [L(64, -2), E(62.5, 6)], lo = [E(60, 10), E(48, 12), E(38, 9)];
      patch([E(28, -10), E(48, -22), E(68, -16), E(70, 8), E(56, 21), E(34, 16)], S.s, 1, .5); if (b > .02) patch([E(32, 4), E(41, -9), E(52, -14), E(62, -10), E(65, 0), E(60, 11), E(46, 12)], mix(S.b, S.s, .3), .4);
      if (b < .93) { const P = path(trace([...up, ...fr2, ...lo], true, 1)); X.save(); X.fillStyle = '#f2e6d6'; X.fill(P); X.clip(P); patch([E(28, -20), E(68, -20), E(68, lerp(-7, 6, b)), E(50, lerp(-7, 6, b)), E(32, 4)], '#a58d92', .4); const c = E(57.5 + .2 * p.look[0], -1 + .6 * p.look[1]), r = 12.5 * z; for (const [k, q, col] of [[.62, 1.02, IR[0]], [.51, .85, IR[1]]]) { X.fillStyle = col; X.beginPath(); X.ellipse(c[0], c[1], r * k, r * q, 0, 0, TAU); X.fill(); } patch([[c[0] - r * .3, c[1] + r * .1], [c[0] + r * .3, c[1] + r * .1], [c[0] + r * .2, c[1] + r * .7], [c[0] - r * .2, c[1] + r * .6]], IR[2], .3); X.fillStyle = '#140d16'; X.beginPath(); X.ellipse(c[0] + 1, c[1], r * .29, r * .48, 0, 0, TAU); X.fill(); X.fillStyle = '#fffaf0'; X.beginPath(); X.ellipse(c[0] + 1.5, c[1] - r * .42, r * .13, r * .22, 0, 0, TAU); X.fill(); X.restore(); } else ids += 3;
      ink([...up, L(65, -5)], 5, LINE, { t0: .2, t1: .7, wob: .2, peak: .7 }); if (EY.lashes) for (const [x, y, u, v] of [[63, -7, 11, -8], [58, -11, 9, -10]]) { const s = L(x, y); ink([s, [s[0] + u * .6, s[1] + v * .5 + b * 6], [s[0] + u, s[1] + v + b * 14]], 3.4, LINE, { t0: .9, t1: .1 }); } ink([L(36, -9), L(48, -18), L(62, -15)], 2, S.d, { a: .75, wob: .3 }); ink([E(38, 12), E(48, 15.5), E(59, 13)], 1.9 + 1.4 * p.squint, S.d, { a: .7, wob: .2 }); });
    fix(() => { const br = p.brow, a = Q([[73, -27 - 3 * br + 12 * p.mad - 10 * p.sad], [62, -37 - 6 * br + 9 * p.mad - 5 * p.sad], [46, -37 - 6 * br + 2 * p.mad + 2 * p.sad], [29, -25 - 2 * br - 5 * p.mad + 6 * p.sad]]).map(q => [q[0], q[1] + BR.y - 24 * (EY.size - 1) + EY.y * .6]), w = 9.5 * BR.t; ink(a, w, mix(hP.a, hP.k, .5), { t0: .45, t1: .08, peak: .3, wob: .8 }); dry(a.map(q => [q[0], q[1] - 1]), w * .8, hP.c, .6, { gap: 1.2 }); });
    if (FC.lines) fix(() => { const g = FC.lines, L = (q, w, a) => PI(q, w, S.d, { a: a * g, t0: .15, t1: .1, wob: .5 }); L([[70, -62], [48, -68], [22, -62]], 3, .5); L([[62, -78], [42, -82], [24, -78]], 2.6, .4); L([[29, 2], [19, -3], [11, -8]], 2.4, .7); L([[29, 8], [17, 9], [9, 8]], 2.4, .7); L([[31, 14], [21, 20], [14, 24]], 2.2, .6); L([[38, 24], [49, 29], [59, 25]], 2.6, .65); if (!FC.beard) { L([[64, 44], [52, 56], [46, 72], [50, 86]], 3.2, .8); L([[34, 48], [28, 64], [34, 82], [46, 94]], 2.8, .5); } });
    if (FC.freckles) for (const [x, y, r] of [[44, 26, 1.7], [52, 30, 1.5], [38, 31, 1.5], [57, 24, 1.3], [48, 37, 1.6], [34, 38, 1.4], [60, 33, 1.3], [42, 43, 1.3]]) { X.fillStyle = rgba('#7c3529', .75); X.beginPath(); X.ellipse(x, cy(y), r, r, 0, 0, TAU); X.fill(); }
    if (FC.beard && FC.beardCut === 'stubble') fix(() => patch(JQ([[-26, 40], [-6, 52], [20, 72], [40, 66], [60, 60], [74, 62], [72, 94], [77, 106], [70, 118], [50, 120], [22, 113], [-6, 97], [-22, 70]]), FC.beard, 2, .34));
    if (FC.beard && FC.beardCut !== 'stubble') { const bP = hairSet(FC.beard); bP.b = mix(bP.a, bP.b, .3); bP.c = mix(bP.a, bP.b, .9); const bl = (c, col, j = 1) => fix(() => { c = j ? JQ(c) : Q(c); form(limb(c, false, 2.5), { raw: 1, c: col, amp: .8, w: 2.6, grain: 0, ink: bP.i, skip: (x, y) => Math.hypot(x - c[0][0], y - c[0][1]) < c[0][2] * 1.6, in: () => dry(c.map(q => [q[0] + q[2] * .3, q[1]]), c[1][2] * .9, mix(col, '#ffc98a', .4), .6, { gap: 1.4, wet: .3 }) }); });
      if (FC.beardCut === 'long') { const w = W(.6, 3); fix(() => form(JQ([[10, 90], [14, 140], [28, 200], [54, 250], [70 + w, 280, 1], [86, 240], [98, 180], [98, 110]]), { c: bP.a, s: bP.k, l: bP.c, ink: bP.i, w: 3.4, grain: 0, in: () => { patch(JQ([[0, 80], [44, 120], [48, 200], [66, 270], [0, 260]]), bP.k, 3, .9); for (const [a, k] of [[[[40, 130], [48, 190], [64, 250]], 'b'], [[[62, 130], [66, 200], [70, 262]], 'c'], [[[84, 130], [84, 190], [76, 246]], 'b']]) ink(JQ(a), 5, bP[k], { t0: .4, t1: .1, wob: .8 }); } })); }
      if (FC.beardCut !== 'moustache') {
      fix(() => form(JQ([[6, -26, 1], [12, 14], [26, 40], [44, 56], [54, 70], [62, 90], [74, 95], [86, 100], [97, 122], [94, 146], [74, 164], [46, 162], [18, 144], [-8, 114], [-24, 78], [-28, 40], [-14, 26], [-8, 0], [-8, -26, 1]]), { c: bP.a, s: bP.k, l: bP.c, ink: bP.i, w: 3.6, grain: 0, in: () => patch(JQ([[-40, 20], [-2, 40], [12, 86], [40, 120], [70, 140], [60, 180], [-40, 170]]), bP.k, 3, .95) }));
      for (const [c, z] of [[[[-8, 40, 10], [-14, 74, 10], [-6, 104, 7], [8, 122, .6]], 'k'], [[[10, 62, 12], [8, 98, 12], [20, 128, 8], [36, 146, .6]], 'a'], [[[34, 80, 13], [36, 116, 12], [48, 144, 7], [62, 162, .6]], 'b'], [[[58, 98, 12], [62, 128, 11], [68, 150, 6], [78, 168, .6]], 'c'], [[[78, 104, 9], [84, 128, 8], [86, 148, 5], [92, 162, .6]], 'b']]) bl(c, bP[z]);
      }
      bl([[86, 60, 6], [94, 67, 6], [98, 78, 3.5], [98, 90, .7]], bP.a, 0); bl([[84, 60, 8], [66, 65, 10.5], [50, 76, 8.5], [40, 92, 4.5], [36, 104, .7]], bP.b, 0); }
    // hair
    const cap = (f, col, k = .9) => fix(() => form([...f, [-44, 34], [-50, 54], [-70, 54], [-94, 24], [-111, -28], [-106, -92], [-64, -138], [-6, -151], [44, -138], [68, -110]], { c: col, s: hP.k, l: hP.c, ink: hP.i, w: 3, grain: 0, in: () => patch([[-130, -160], [-60, -160], [-78, -100], [-80, -50], [-58, 0], [-40, 70], [-130, 80]], hP.k, 2.4, k) })), st2 = (c, w, col) => fix(() => ink(c, w, col, { t0: .3, t1: .15, wob: .6 }));
    if (HR.style === 'swept') { cap([[66, -82, 1], [44, -72], [22, -54], [10, -28], [4, 4, 1], [-10, -14], [-34, -24], [-44, 0]], hP.a); earS(); const L = (...a) => fix(() => lock(...a)), H1 = hP.a, H2 = hP.b, H3 = hP.c;
      for (const [c, col] of [[[[-42, 12, 12], [-64, 34, 9], [-74, 56, 5], [-70, 78, .6]], H2], [[[-46, -16, 16], [-84, 4, 11], [-104, 32, 6], [-108, 58, .6]], H1], [[[-42, -50, 20], [-92, -42, 14], [-126, -16, 7], [-138, 14, .6]], H2], [[[-32, -80, 22], [-90, -84, 16], [-132, -66, 8], [-156, -38, .6]], H1], [[[-10, -110, 22], [-68, -124, 17], [-114, -116, 9], [-150, -96, .6]], H2], [[[20, -120, 22], [-32, -148, 18], [-80, -154, 10], [-118, -142, .6]], H1], [[[46, -112, 20], [8, -152, 17], [-38, -174, 9], [-76, -178, .6]], H2], [[[62, -102, 15], [54, -138, 11], [30, -162, 6], [8, -172, .6]], H3], [[[28, -106, 18], [28, -76, 14], [20, -50, 8], [8, -28, .7]], H1], [[[44, -108, 18], [52, -82, 14], [50, -58, 8], [40, -40, .7]], H2], [[[56, -106, 15], [74, -84, 11], [80, -62, 6], [74, -42, .7]], H1]]) L(c, col, { dep: 0 });
      if (HR.streak) L([[50, -116, 10], [12, -110, 10], [-28, -98, 6], [-64, -84, .6]], HR.streak, { l: mix(HR.streak, '#fff0c0', .5), dep: 0 }); }
    if (HR.style === 'puffs') { cap([[64, -86], [44, -78], [24, -60], [12, -36], [8, -8, 1], [-8, -22], [-30, -26], [-42, 0]], hP.a); earS(); for (const [c, l] of [[[[60, -92], [28, -112], [-8, -116]], 1], [[[44, -78], [20, -94], [-4, -100]], 0], [[[24, -60], [8, -76], [-10, -84]], 1], [[[12, -34], [2, -52], [-14, -64]], 0], [[[-62, 40], [-58, 0], [-46, -34]], 1], [[[-92, 14], [-84, -20], [-64, -50]], 0], [[[-108, -40], [-92, -58], [-72, -70]], 1]]) st2(c, 4.6, l ? hP.c : hP.k); fix(() => { for (const [x, y] of [[62, -82], [44, -76], [26, -58], [14, -34]]) ink([[x - 5, y + 4], [x - 1, y - 6], [x + 6, y - 2], [x + 3, y + 5]], 3.6, hP.a, { t0: .5, t1: .2 }); });  fix(() => form([[-20, -92], [-44, -100], [-52, -84], [-34, -70], [-20, -76]], { c: HR.ties || '#c0392b', w: 3, grain: 0 })); fix(() => puff(-54, -140, 66, 1)); }
    if (HR.style === 'bun') { cap([[66, -88], [50, -84], [28, -70], [12, -46], [6, -14, 1], [-8, -26], [-30, -28], [-42, 0]], hP.a, .55); earS(); for (const [c, w, l] of [[[[62, -92], [20, -122], [-36, -136], [-74, -132]], 4.4, 'k'], [[[44, -82], [6, -106], [-40, -122], [-78, -124]], 3.4, 'l'], [[[24, -66], [-10, -88], [-50, -108], [-80, -118]], 4, 'k'], [[[12, -44], [-18, -66], [-54, -92], [-84, -112]], 3.4, 'c'], [[[-34, -26], [-54, -50], [-74, -82], [-90, -108]], 4, 'k'], [[[-52, 30], [-72, -10], [-88, -54], [-96, -98]], 3.4, 'l'], [[[-84, 34], [-100, -8], [-106, -50], [-102, -92]], 4, 'k']]) st2(c, w, hP[l]); fix(() => lock([[8, -34, 7], [0, -6, 6], [-2, 20, 4], [6, 46, .6]], hP.b, { dep: 0, l: hP.l })); st2([[40, -84], [52, -66], [52, -50]], 2.4, hP.c); }
    if (HR.style === 'bald') { fix(() => { const sh = a => a.map(q => [q[0], q[1] * FC.fore]); patch(sh([[4, -120], [32, -110], [52, -92], [62, -70], [48, -74], [24, -96]]), S.l, 2, .9); patch(sh([[28, -106], [42, -98], [50, -84], [38, -88]]), S.h, 1.4, .9); }); fix(() => form([[6, -28, 1], [-14, -40], [-50, -46], [-84, -44], [-103, -34], [-102, 2], [-86, 34], [-68, 54], [-48, 54], [-38, 24], [-26, -6], [-6, -10], [-2, 10], [6, 16]], { c: hP.a, s: hP.k, l: hP.c, ink: hP.i, w: 2.6, grain: 0, in: () => { for (let i = 0; i < 9; i++) ink([[-14 - i * 9, -40 + i], [-26 - i * 8, -8 + i * 2], [-34 - i * 6, 40 - i]], 4, i % 2 ? hP.k : hP.b, { t0: .3, wob: 1 }); } })); earS(); }
    if (HS.sf) HS.sf(Object.assign(HX, { cap, earS, st2 })); if (HR.hat) HATS[HR.hat.style].s(HX, HR.hat); FACEBITS_S(HX);
    X.restore(); return; }
  if (HR.style === 'swept') { fix(() => { const bk = [[-60, 40], [-96, 20], [-122, 34, 1], [-108, -2], [-138, -6, 1], [-112, -38], [-136, -66, 1], [-104, -84], [-108, -122, 1], [-70, -120], [-44, -160, 1], [-14, -134], [30, -156, 1], [46, -126], [92, -122, 1], [84, -84], [106, -50, 1], [86, -10], [90, 30, 1], [60, 20], [0, -20]].map((q, i) => { const k = q[2] ? .8 : .15; return [q[0] - sy * 12 + W(k, i * .7), q[1] + W(k, i + 2) * .4, ...q.slice(2)]; }); hair(() => form(bk, { c: hP.k, w: 3.4, grain: 0 })); });
  for (const [c, col] of [[[[50, -104, 17], [84, -112, 13], [106, -100, 6], [116, -80, .6]], hP.b], [[[56, -74, 17], [92, -76, 12], [108, -56, 6], [110, -32, .6]], hP.a], [[[58, -36, 15], [84, -24, 11], [94, -2, 5], [90, 26, .6]], hP.b], [[[50, -10, 12], [70, 8, 9], [78, 28, 4], [72, 46, .6]], hP.a]]) fix(() => lock(c, col, { dep: -62 })); }
  const cap0 = [[-58, 44], [-88, 14], [-100, -40], [-90, -98], [-50, -140], [2, -152], [54, -142], [88, -102], [94, -50], [84, 4], [40, 30]];
  if (HR.style === 'puffs') { for (const sd of [1, -1]) fix(() => { const an = sd * 96 * Math.PI / 180 + Y * 1.4, x = 122 * Math.sin(an) + W(.5, sd), y = -84 + W(.4, sd + 1), r = 66, n = 65, cx = x + sd * 14, P = Array.from({ length: n }, (_, i) => { const a = i * TAU / n, k = r * (.93 + .13 * Math.sqrt(Math.abs(Math.sin(a * 6.5 + .4 * Math.sin(a * 2)))) + .03 * Math.sin(a * 3 + sd)); return [cx + k * Math.cos(a), y - 8 + k * .96 * Math.sin(a)]; });
      form(P, { raw: 1, amp: .8, c: hP.b, s: hP.k, l: hP.c, ink: hP.i, w: 3.4, grain: 0, in: () => { patch([[cx - r * 1.2, y - 40], [cx - r * .3, y - 20], [cx - r * .1, y + 20], [cx + r * .4, y + 40], [cx + r, y + 70], [cx - r * 1.3, y + 70]], hP.k, 5, .9); for (let j = 0; j < 30; j++) { const a = rnd() * TAU, d = r * .92 * Math.sqrt(rnd()), u = cx + d * Math.cos(a), v = y - 8 + d * Math.sin(a), z = 6 + 7 * rnd(), lit = u > cx - 14 && v < y + 10; ink([[u - z, v + z * .3], [u - z * .3, v - z * .8], [u + z * .7, v - z * .3], [u + z * .5, v + z * .6]], 4.2, lit ? (j % 3 ? hP.a : hP.c) : hP.a, { t0: .4, t1: .2, wob: .4 }); } } });
      const tx = x - sd * 34, ty = y + 14; form([[tx - 12, ty - 20], [tx + 10, ty - 22], [tx + 14, ty + 2], [tx + 6, ty + 20], [tx - 12, ty + 18]], { c: HR.ties || '#c0392b', w: 3, grain: 0 }); }); fix(() => form(cap0.map(q => [q[0] - sy * 10, q[1]]), { c: hP.k, w: 3, grain: 0, ink: hP.i })); }
  if (HR.style === 'bun') { fix(() => { const x = clamp(-56 * (p.yaw + 4) / 18, -100, 0), y = -158 - 6 * clamp(1 - (p.yaw + 4) / 18), P = Array.from({ length: 16 }, (_, i) => { const a = i * TAU / 16, k = 46 * (1 + .04 * Math.sin(i * 3)); return [x + k * 1.05 * Math.cos(a), y + k * .92 * Math.sin(a)]; }); form(P, { c: hP.a, s: hP.k, l: hP.c, ink: hP.i, w: 3.4, grain: 0, in: () => { patch([[x - 60, y - 10], [x - 20, y + 4], [x + 10, y + 30], [x + 50, y + 34], [x, y + 60], [x - 60, y + 50]], hP.k, 3); for (const z of [36, 26, 15]) ink(Array.from({ length: 9 }, (_, i) => { const a = -2.6 + i * .5; return [x + 2 + z * Math.cos(a), y + z * .85 * Math.sin(a)]; }), 4, z === 26 ? hP.c : hP.k, { t0: .3, t1: .1 }); } }); form(cap0.map(q => [q[0] * .97 - sy * 14, q[1]]), { c: hP.k, w: 3, grain: 0, ink: hP.i }); }); }
  if (HR.style === 'bald') fix(() => { const d = 1.6 * (p.yaw + 4); form([[-58, 58], [-86, 40], [-97, 6], [-91, -34], [-70, -40], [-50, 10]].map(q => [8 - q[0] * FC.temple - d, q[1]]), { c: hP.a, s: hP.k, w: 3.2, grain: 0, ink: hP.i, in: () => { for (let i = 0; i < 6; i++) ink([[70 + i * 6 - d, -36 + i * 4], [84 + i * 4 - d, 0], [80 + i * 3 - d, 46]], 4, i % 2 ? hP.k : hP.b, { t0: .4 }); } }); });
  if (HR.style === 'bald') fix(() => form([[-60, 60], [-88, 40], [-98, 6], [-92, -34], [-70, -40], [-50, 10]].map(q => [q[0] * FC.temple - sy * 12, q[1]]), { c: hP.a, s: hP.k, w: 3.2, grain: 0, ink: hP.i, in: () => { for (let i = 0; i < 6; i++) ink([[-60 - i * 6, -36 + i * 4], [-74 - i * 4, 0], [-70 - i * 3, 46]], 4, i % 2 ? hP.k : hP.b, { t0: .4 }); } }));
  const HS = HAIRS[HR.style] || {}, HX = { hP, HR, FC, EY, p, fix, W, sy, Y, M, F, J, lock: (c, ...o) => { if (HR.hat && Math.min(...c.map(q => q[1])) < -98) { ln++; return; } fix(() => lock(c, ...o)); }, side: !!p.side, cap0 }; if (HS.fb) HS.fb(HX);
  const ear = (sd, top) => fix(() => { const lo = (sd * 90 + 9 + p.yaw) * Math.PI / 180, out = Math.cos(lo); if (out < -.12 || (out > .3) !== top) return; const ox = sd * (84 * Math.abs(Math.sin(lo)) - 84 + 76 * (wk(10) - 1)), m = q => [(q[0] + 82) * -sd - (-82) * -sd * 1 * -1 * -1 + 0, q[1]];
    const E = [[-70, -6], [-86, -12], [-94, 4], [-88, 26], [-76, 40], [-66, 34]].map(q => [sd * -q[0] + ox, q[1]]), e = (x, y) => [sd * -x + ox, y];
    form(E, { c: sd < 0 ? mix(S.b, S.s, .3) : mix(S.b, S.l, .15), w: 3, grain: 0, ink: '#4a1f26', in: () => { patch([e(-90, 2), e(-80, 0), e(-74, 14), e(-76, 36), e(-92, 30)], S.d, 1, sd < 0 ? .7 : .4); ink([e(-86, 0), e(-78, -4), e(-74, 6), e(-78, 18)], 2.4, S.d); } }); }); ear(-1, false); ear(1, false);
  fix(() => form(J([[-74, -40], [-77, -4], [-73, 28], [-61, 64], [-36, 94], [-8, 110], [18, 111], [40, 96], [60, 66], [72, 32], [75, 0], [73, -40], [54, -96], [0, -116], [-54, -96]]), { c: S.b, w: 3.4, amp: .8, grain: 0, ink: '#4a1f26', in: () => {
    const H = a => a.map(q => [q[0] + 24 * sy, ...q.slice(1)]);
    patch(J([[-90, -120], [-46, -120], [-56, -60], [-62, -20], [-58, 14], [-40, 38], [-44, 62], [-26, 88], [6, 100], [30, 112], [-90, 130]]), S.s, 2.2, .95); patch(J([[-90, 30], [-64, 40], [-50, 70], [-24, 98], [10, 114], [-60, 120]]), S.d, 2, .6);
    if (HR.style === "bald") patch(J([[-96, -150], [-40, -150], [-56, -100], [-64, -60], [-66, -10], [-96, 0]]), S.s, 2, .8); else patch([[-90, -130], [90, -130], [84, -62], [50, -54], [20, -66], [-10, -52], [-40, -60], [-62, -30], [-90, -20]], S.s, 2, .85); patch(H([[24, -48], [56, -46], [64, -30], [40, -30], [22, -36]]), S.l, 1.6, .9); patch(H([[36, 26], [62, 20], [66, 34], [54, 56], [40, 48]]), S.l, 1.8, .95); patch(H([[46, 26], [60, 23], [61, 33], [50, 40]]), S.h, 1, .8); patch(J([[4, 92], [22, 90], [26, 100], [12, 105]]), S.l, 1, .9);
    glow(M(-34), 38, 34, S.r, .5 * FC.blush); glow(M(54), 36, 26, S.r, .42 * FC.blush); glow(M(14, 100), 46, 22, S.r, .5); } }));
  ear(-1, true); ear(1, true);
  X.save(); X.translate(0, clamp(p.pitch || 0, -9, 12) * 1.1);
  fix(() => eyeAt(-29 - EY.gap, 5 + EY.y, 19 * EY.size, 13.5 * EY.size, p.look, -1)); fix(() => eyeAt(43 + EY.gap, 4 + EY.y, 16.5 * EY.size, 13 * EY.size, [p.look[0] * .9, p.look[1]], 1));
  const br = p.brow, brow = (q, w) => { w *= BR.t; q = F(q.map(a => [a[0] * (1 + .5 * (EY.size - 1)), a[1] + BR.y - 6 * (EY.size - 1) * 4 + EY.y * .6, ...a.slice(2)]), 92); hair(() => ink(q, w, mix(hP.a, hP.k, .5), { t0: .45, t1: .08, peak: .3, wob: .8 })); hair(() => dry(q.map(a => [a[0], a[1] - 1]), w * .8, hP.c, .6, { gap: 1.2 })); };
  fix(() => brow([[-10 + 7 * p.mad, -21 - br * 3 + 13 * p.mad - 13 * p.sad], [-26 + 3 * p.mad, -29 - br * 6 + 10 * p.mad - 7 * p.sad], [-46, -26 - br * 5 + 1 * p.mad + 4 * p.sad], [-58, -14 - br * 2 - 6 * p.mad + 7 * p.sad]], 9.5 + 1.5 * p.mad)); fix(() => brow([[25 - 6 * p.mad, -27 - br * 3 + 18 * p.mad - 9 * p.sad], [40 - 2 * p.mad, -37 - br * 6 + 16 * p.mad - 3 * p.sad], [56, -34 - br * 5 + 6 * p.mad + 5 * p.sad], [68, -20 - br * 2 - 5 * p.mad + 7 * p.sad]], 8.5 + 1.5 * p.mad));
  const N = 108; X.save(); { const nx = M(9, 108); X.translate(nx, 50 + NO.y); X.scale(NO.w, NO.l); X.translate(-nx, -50); } fix(() => { if (NO.w > 1.2) { patch(F([[-14, 34], [6, 26], [30, 32], [35, 44], [24, 54], [-4, 55], [-16, 46]], N), mix(S.b, S.r, NO.red ? .42 : .1), 1, .95); patch(F([[12, 31], [24, 33], [25, 42], [14, 42]], N), S.h, .6, .9); ink(F([[-15, 36], [-18, 46], [-10, 55]], N), 3.4, S.d, { a: .8 }); ink(F([[33, 36], [36, 46], [29, 53]], N), 3, S.d, { a: .7 }); } patch(F([[1, -14], [8, -10], [6, 20], [2, 40], [-6, 50], [-9, 42], [-3, 22], [-2, 0]], N), S.s, .8, .8); patch(F([[9, -8], [16, -6], [19, 26], [23, 40], [14, 42], [11, 22]], N), S.l, .8, .95); patch(F([[13, 32], [21, 32], [23, 40], [15, 42]], N), S.h, .5, .95);
    patch(F([[-8, 48], [2, 46], [14, 50], [26, 46], [29, 50], [20, 55], [10, 58], [-2, 55]], N), S.d, .6, .75); ink(F([[-6, 50], [-1, 47], [4, 51]], N), 3.6, '#3a141c'); ink(F([[18, 51], [23, 48], [27, 50]], N), 3.2, '#3a141c'); ink(F([[-9, 38], [-13, 46], [-8, 52]], N), 2.4, S.d); ink(F([[27, 40], [31, 46], [28, 51]], N), 2, S.d); }); X.restore();
  // age: lines where a face folds
  if (FC.lines) fix(() => { const g = FC.lines, L = (q, w, a, r = 96) => ink(F(q.map(wp), r), w, S.d, { a: a * g, t0: .15, t1: .1, wob: .5 }), nl = FC.nose;
    L([[-44, -60], [-10, -66], [28, -63], [54, -54]], 3, .55, 104); L([[-40, -76], [-4, -82], [34, -78]], 2.6, .45, 104); L([[-34, -46], [-14, -49], [2, -46]], 2.2, .35, 104);
    L([[-56, 2], [-66, -3], [-74, -8]], 2.4, .7); L([[-56, 8], [-68, 9], [-76, 8]], 2.4, .7); L([[-54, 14], [-64, 20], [-71, 24]], 2.2, .6); L([[62, 0], [68, -5]], 2, .6); L([[62, 9], [70, 11]], 2, .55);
    L([[-44, 25], [-31, 31], [-17, 27]], 2.8, .7); L([[34, 24], [44, 29], [56, 23]], 2.4, .6); if (!FC.beard) { L([[-13, 42], [-26, 54], [-31, 70], [-27, 82]], 3.4, .8); L([[34, 42], [44, 53], [46, 66], [42, 76]], 3, .7); L([[-46, 46], [-50, 62], [-44, 80], [-32, 92]], 2.8, .5); L([[-2, 95], [10, 98], [22, 94]], 2.4, .5); }
    if (g > .8) { L([[-22, 72], [-26, 80], [-24, 90]], 2.6, .55); patch(F([[-60, 50], [-44, 58], [-38, 78], [-46, 88], [-58, 74]].map(wp), 96), S.s, 1.2, .5); } });

  if (FC.beard && FC.beardCut === 'stubble') fix(() => { patch(J([[-70, 20], [-56, 40], [-34, 62], [-20, 50], [8, 46], [34, 50], [44, 62], [60, 40], [72, 20], [60, 66], [40, 94], [18, 108], [-8, 107], [-36, 91], [-60, 62]]), FC.beard, 2, .34); });
  if (FC.beard && FC.beardCut !== 'moustache' && FC.beardCut !== 'stubble') { const bP = hairSet(FC.beard); bP.b = mix(bP.a, bP.b, .3); bP.c = mix(bP.a, bP.b, .9); if (FC.beardCut === 'long') { const w = W(.6, 3); fix(() => form(J([[-60, 80], [-58, 130], [-44, 190], [-18, 240], [4 + w, 276, 1], [24, 240], [48, 190], [64, 130], [68, 80]]), { c: bP.a, s: bP.k, l: bP.c, ink: bP.i, w: 3.4, grain: 0, in: () => { patch(J([[-80, 60], [-30, 90], [-24, 170], [0, 260], [-80, 260]]), bP.k, 3, .9); for (const [a, k] of [[[[-34, 110], [-28, 170], [-8, 236]], 'b'], [[[-10, 120], [-6, 190], [2, 256]], 'c'], [[[14, 120], [16, 190], [8, 250]], 'b'], [[[38, 110], [34, 170], [18, 230]], 'c']]) ink(J(a), 5, bP[k], { t0: .4, t1: .1, wob: .8 }); } })); } fix(() => form(J([[-70, -34, 1], [-84, 0], [-82, 44], [-70, 88], [-48, 124], [-20, 146], [8, 154], [34, 146], [54, 120], [68, 82], [75, 40], [74, 0], [67, -16, 1], [64, 14], [55, 38], [40, 50], [26, 55], [10, 55], [-10, 56], [-28, 52], [-46, 42], [-58, 18], [-62, -10]]), { c: bP.a, s: bP.k, l: bP.c, ink: bP.i, w: 3.6, grain: 0, in: () => { patch(J([[-96, -10], [-70, 10], [-62, 60], [-36, 100], [-4, 126], [30, 134], [10, 170], [-60, 150], [-96, 80]]), bP.k, 3, .95); } }));
    const bl = (c, col) => fix(() => { c = J(c); form(limb(c, false, 2.5), { raw: 1, c: col, amp: .8, w: 2.6, grain: 0, ink: bP.i, skip: (x, y) => Math.hypot(x - c[0][0], y - c[0][1]) < c[0][2] * 1.6, in: () => dry(c.map(p => [p[0] + p[2] * .3, p[1]]), c[1][2] * .9, mix(col, '#ffc98a', .4), .6, { gap: 1.4, wet: .3 }) }); });
    for (const [c, z] of [[[[-70, 30, 9], [-82, 62, 9], [-80, 92, 6], [-70, 112, .6]], 'k'], [[[-60, 62, 11], [-66, 96, 11], [-56, 124, 7], [-42, 142, .6]], 'a'], [[[62, 40, 8], [72, 70, 8], [70, 96, 5], [62, 114, .6]], 'a'], [[[50, 68, 10], [56, 100, 10], [48, 126, 6], [36, 144, .6]], 'b'], [[[-40, 84, 13], [-40, 120, 12], [-28, 146, 7], [-12, 162, .6]], 'b'], [[[30, 86, 12], [32, 122, 11], [24, 148, 6], [10, 164, .6]], 'a'], [[[-12, 100, 13], [-12, 134, 12], [-2, 158, 7], [10, 172, .6]], 'c'], [[[12, 102, 11], [14, 134, 9], [12, 154, 5], [4, 168, .6]], 'b']]) bl(c, bP[z]); }

  let sm = p.smile; X.save(); { const mx = M(10, 96), my = 73 * FC.chin + MO.y; X.translate(mx, my); X.scale(MO.w, Math.sqrt(MO.w)); X.translate(-mx, -73); }
  const  m = a => F(a.map(q => { const u = (q[0] - 10) / 27; return [q[0] + u * 5 * sm, q[1] - Math.abs(u) ** 1.6 * 7 * sm + (1 - Math.abs(clamp(Math.abs(u)))) * 2 * sm]; }), 96);
  function openMouth() { const o = p.open, w = 27 + 5 * Math.max(0, sm) - 11 * p.round, dn = 15 * o, cv = u => -(Math.abs(u) ** 1.7) * 9 * sm, top = [-1, -.6, -.2, .2, .6, 1].map(u => [10 + u * w, 73 + cv(u) - (1 - u * u) * (3 + 6 * p.round * o)]), bot = [1, .6, .2, -.2, -.6, -1].map(u => [10 + u * w * .96, 74 + cv(u) + (1 - Math.abs(u) ** 2.6) * (5 + 31 * o * (1 - .45 * p.grit))]), T = F(top, 96), B = F(bot, 96), md = (a, b, k) => a.map((q, i) => [lerp(q[0], b[i][0], k), lerp(q[1], b[i][1], k)]), Br = B.slice().reverse();
    fix(() => { patch([...T.map(q => [q[0], q[1] - 6]), ...B.map(q => [q[0], q[1] + 9])], S.s, .8, .55); patch([...T.map((q, i) => [q[0], q[1] - (i > 0 && i < 5 ? 5.5 : 1)]), ...T.slice().reverse().map(q => [q[0], q[1] + 2])], LP[0], .5, .95); patch([...B, ...Br.map((q, i) => [q[0], q[1] + (i > 0 && i < 5 ? 7 : 1)])], LP[1], .6, .95); });
    fix(() => { const P = path(trace([...T, ...B], true, 1)); X.save(); X.fillStyle = '#4a141d'; X.fill(P); X.clip(P); if (p.grit > .5) { patch([...T.map(q => [q[0], q[1] - 4]), ...B.map(q => [q[0], q[1] + 4])], '#efe4d0', .3); ink(md(T, Br, .52), 2.6, '#7a4a45', { t0: .5, t1: .5, wob: .2 }); for (const u of [1, 2, 3, 4]) ink([[T[u][0] + 3, T[u][1]], [Br[u][0] + 3, Br[u][1]]], 1.6, '#b59a8c', { t0: .4, t1: .4, wob: .1 }); }
      else { patch([[T[1][0], B[2][1] + 12], [T[2][0], B[2][1] - 6 - 4 * o], [T[3][0], B[2][1] - 7 - 4 * o], [T[4][0], B[2][1] + 12]], '#b8493f', .6); patch([...T.map(q => [q[0], q[1] - 5]), ...T.slice().reverse().map((q, i) => [q[0], q[1] + (4 + 5 * o) * (1 - .55 * p.round)])], '#f2e8d6', .3); } if (FC.gap && p.grit < .5 && o > .12) patch([[10, 60], [15, 60], [15, T[2][1] + (4 + 5 * o)], [10, T[2][1] + (4 + 5 * o)]], '#4a141d', .2); X.restore(); ink([...T, ...B, T[0]], 2.6, '#3f141d', { t0: .8, t1: .8, wob: .2 }); });
    fix(() => { ink(F([[10 - w - 4, 68 + cv(1)], [10 - w - 6, 74 + cv(1)], [10 - w - 3, 80 + cv(1)]], 96), 2.4, S.d, { a: .7 }); ink(F([[10 + w + 3, 67 + cv(1)], [10 + w + 5, 72 + cv(1)], [10 + w + 2, 78 + cv(1)]], 96), 2.2, S.d, { a: .6 }); }); }
  // the talking mouth: two lips, teeth, tongue, all moved by the engine's mouth shapes. At rest it is the approved mouth.
  function lipsAt() { const s0 = sm; sm *= 1 - .75 * p.round; const o = p.open, tk = clamp(p.talk || 0), rd = p.round, W = lerp(1, clamp(p.wide2 || 1, .5, 1.2), tk), press = tk * clamp(p.press || 0), fv = tk * clamp(p.fv || 0), U = [-1, -.72, -.4, -.05, .3, .66, 1], at = (T, u) => { let i = 0; while (i < T.length - 2 && u > T[i + 1][0]) i++; return lerp(T[i][1], T[i + 1][1], clamp((u - T[i][0]) / (T[i + 1][0] - T[i][0]))); };
    const mid = u => at([[-1, 73], [-.6, 75], [0, 76], [.5, 74], [1, 70]], u), up = u => at([[-1, 73], [-.3, 69], [0, 71], [.3, 68], [1, 70]], u), dn = u => at([[-1, 74], [-.66, 78], [-.4, 84], [0, 87], [.42, 84], [.66, 77], [1, 71]], u);
    const X1 = u => 10 + lerp(u, Math.sin(u * Math.PI / 2), rd) * 27 * W, bow = u => lerp(1 - Math.pow(Math.abs(u), 2.3), Math.pow(Math.max(0, Math.cos(u * Math.PI / 2)), .55), rd), gapU = u => (2 + 7 * o + 12 * rd * o) * bow(u) * clamp(o * 9), gapD = u => (24 + 6 * rd) * o * bow(u) * 1.12, th = 1 + .35 * rd - .45 * press;
    const pt = (u, y) => m([[X1(u), y]])[0], iu = U.map(u => pt(u, mid(u) - gapU(u))), id = U.map(u => pt(u, mid(u) + gapD(u) * (1 - .35 * fv))), ou = U.map(u => pt(u, mid(u) - gapU(u) - lerp(mid(u) - up(u), 5.5, rd) * th * (1 + .15 * o))), od = U.map(u => pt(u, mid(u) + gapD(u) * (1 - .35 * fv) + lerp(dn(u) - mid(u), 9, rd) * th * (1 - .22 * o) * (1 - .3 * fv)));
    const sh = U.map((u, i) => [od[i][0], od[i][1] + 5 * bow(u)]); fix(() => { patch([...od.slice(1, 6), ...sh.slice(1, 6).reverse()], S.s, .5, .75); });
    fix(() => { patch([...ou, ...iu.slice().reverse().map(q => [q[0], q[1] + 1])], LP[0], .3, .97); patch([...id.map(q => [q[0], q[1] - 1]), ...od.slice().reverse()], LP[1], .3, .95); const a = id[3], b = od[3], c = od[4], y = lerp(a[1], b[1], .35), hh = Math.max(1.2, (b[1] - a[1]) * .22); patch([[a[0] - 1, y], [c[0] - 4, y - 1], [c[0] - 7, y + hh], [a[0], y + hh * 1.3]], LP[2], .3, .8 * (1 - .6 * press)); });
    if (o > .015) fix(() => { const P = path(trace([...iu, ...id.slice(1, 6).reverse()], true, 1)); X.save(); X.fillStyle = '#4a141d'; X.fill(P); X.clip(P); const H = u => gapU(u) + gapD(u) * (1 - .35 * fv), tz = clamp(p.teeth === undefined ? .4 : lerp(.4, p.teeth, tk)), h1 = H(0) * lerp(.17, .6, tz) * (1 - .75 * rd) + 1.5 * tz, tg = clamp(p.tongue || 0) * tk;
      const ty = iu[3][1] + H(0) * lerp(.72, .24, tg); patch([[iu[1][0], id[3][1] + 12], [lerp(iu[1][0], iu[3][0], .5), ty + 3], [iu[3][0], ty], [lerp(iu[3][0], iu[5][0], .5), ty + 2], [iu[5][0], id[3][1] + 12]], '#b8493f', .4); patch([...iu.map(q => [q[0], q[1] - 5]), ...iu.slice().reverse().map((q, i) => [q[0], q[1] + h1 * (i > 0 && i < 6 ? 1 : .5)])], '#f2e8d6', .2); if (tz > .7) patch([...id.map((q, i) => [q[0], q[1] - H(0) * .2 * (i > 0 && i < 6 ? 1 : 0)]), ...id.slice().reverse().map(q => [q[0], q[1] + 5])], '#dccdbd', .2);
      if (FC.gap && o > .1) patch([[iu[3][0] + 1, iu[3][1] - 5], [iu[3][0] + 6, iu[3][1] - 5], [iu[3][0] + 6, iu[3][1] + h1 + 1], [iu[3][0] + 1, iu[3][1] + h1 + 1]], '#4a141d', .2); X.restore(); ink([...iu], 2.6, '#3f141d', { t0: .5, t1: .4, wob: .2 }); ink([...id], 2, '#5d2028', { t0: .4, t1: .4, wob: .2 }); }); else { ids += 6; fix(() => ink(iu.map((q, i) => [q[0], (q[1] + id[i][1]) / 2]), 3 + press, '#3f141d', { t0: .5, t1: .3, wob: .3 })); }
    const cl = iu[0], cr = iu[6]; fix(() => { ink([[cl[0] - 2, cl[1] - 4], [cl[0] - 4, cl[1] + 1], [cl[0] - 1, cl[1] + 6]], 2, S.d, { a: .6 }); ink([[cr[0] + 1, cr[1] - 4], [cr[0] + 3, cr[1] + 1], [cr[0], cr[1] + 6]], 2, S.d, { a: .6 * clamp(sm) + .1 }); }); }
  if (p.grit > .5) { if (p.open < .04) {
  fix(() => { patch(m([[-14, 74], [2, 69], [10, 71], [18, 68], [34, 71], [20, 76], [8, 77]]), LP[0], .5, .95); patch(m([[-8, 77], [10, 78], [28, 75], [22, 84], [10, 87], [-1, 84]]), LP[1], .6, .9); patch(m([[8, 79], [22, 78], [18, 82], [9, 83]]), LP[2], .4, .8); patch(m([[-2, 89], [10, 91], [22, 88], [16, 94], [4, 94]]), S.s, .7, .9);
    if (FC.gap && 0) {} ink(m([[-17, 73], [-6, 75], [10, 76], [24, 74], [37, 69]]), 3, '#3f141d', { t0: .5, t1: .3, wob: .3 }); ink(m([[-19, 69], [-20, 75], [-17, 79]]), 2, S.d, { a: .6 }); ink(m([[39, 65], [41, 70], [38, 75]]), 2, S.d, { a: .6 * clamp(sm) + .01 }); });
  } else openMouth(); } else lipsAt(); X.restore();
  if (FC.beard && FC.beardCut !== 'stubble') { const bP = hairSet(FC.beard); bP.b = mix(bP.a, bP.b, .3); const ms = (c, col) => fix(() => { c = F(c.map(q => [q[0], q[1] - 5 * sm * clamp(Math.abs(q[0] - 10) / 40), q[2]]), 104); form(limb(c, false, 2.5), { raw: 1, c: col, amp: .7, w: 2.8, grain: 0, ink: bP.i, skip: (x, y) => Math.hypot(x - c[0][0], y - c[0][1]) < c[0][2] * 1.2, in: () => { dry(c.map(p => [p[0], p[1] - p[2] * .4]), c[1][2] * 1.1, mix(col, '#ffc98a', .45), .7, { gap: 1.4, wet: .3 }); } }); });
    ms([[8, 60, 8], [-14, 64, 11], [-34, 74, 9], [-48, 90, 4.5], [-54, 102, .7]], bP.b); ms([[12, 60, 8], [30, 64, 10], [46, 72, 8], [58, 88, 4], [63, 98, .7]], bP.a); }

  for (const [x, y, r] of [[-40, 30, 1.7], [-31, 26, 1.4], [-26, 34, 1.8], [-46, 38, 1.4], [-34, 41, 1.5], [-19, 30, 1.3], [0, 30, 1.4], [18, 30, 1.2], [40, 30, 1.5], [49, 34, 1.6], [57, 28, 1.3], [46, 42, 1.3], [60, 38, 1.4]]) { const v = vis(x); if (v < .42 || !FC.freckles) continue; X.fillStyle = rgba('#7c3529', .75 * clamp((v - .42) * 4)); X.beginPath(); X.ellipse(M(x), y, r * 1.15 * v, r, .4, 0, TAU); X.fill(); }
  if (p.mad > .4) fix(() => { ink(F([[4, -26], [6, -18], [5, -10]], 100), 2.6, S.d, { a: .8 * p.mad }); ink(F([[16, -26], [15, -19], [16, -12]], 100), 2.2, S.d, { a: .7 * p.mad }); });
  if (p.tear > .02) fix(() => { const y = 24 + 52 * p.tear, x = M(-34 - 5 * p.tear, 92); ink([[M(-31, 92), 20], [x, y - 6]], 3, '#cfe6ea', { a: .7, t0: .2, t1: .8 }); patch([[x, y - 9, 1], [x + 5, y + 1], [x, y + 6], [x - 5, y + 1]], '#bfe0e8', .2); patch([[x - 2, y], [x, y - 3], [x + 1, y + 2]], '#ffffff', .1); });
  X.restore();
  if (HR.style === 'swept') { const H1 = hP.a, H2 = hP.b, H3 = hP.c;
  fix(() => hair(() => form([[-78, 14, 1], [-92, -20], [-94, -70], [-66, -116], [-10, -142], [46, -132], [80, -96], [84, -50], [78, -10, 1], [68, -44], [52, -74], [16, -78], [-20, -66], [-52, -58], [-70, -34]].map((q, i) => [q[0] + (i > 8 ? 30 : 6) * sy, ...q.slice(1)]), { c: H1, w: 3, grain: 0, in: () => patch([[-100, 20], [-84, -10], [-76, -60], [-50, -96], [0, -110], [-20, -80], [-50, -56], [-66, -20]], hP.k, 2.4) })));
  const L = (...a) => fix(() => lock(...a)), sd = { dep: 34 };
  L([[-40, -112, 22], [-88, -124, 18], [-126, -112, 9], [-152, -92, .6]], H1, sd); L([[-62, -90, 20], [-104, -84, 15], [-134, -62, 7], [-150, -36, .6]], H2, sd); L([[-72, -58, 17], [-104, -40, 12], [-124, -14, 6], [-130, 12, .6]], H1, sd); L([[-74, -30, 13], [-92, -4, 9], [-98, 22, 5], [-94, 46, .6]], H2, sd);
  L([[-10, -124, 22], [-46, -156, 17], [-86, -166, 9], [-116, -158, .6]], H2, sd); L([[24, -124, 20], [4, -160, 15], [-28, -182, 8], [-60, -186, .6]], H1, sd); L([[52, -112, 18], [46, -146, 13], [24, -170, 6], [2, -178, .6]], H3, sd); L([[72, -92, 14], [86, -120, 10], [82, -144, 5], [70, -160, .6]], H1, sd);
  L([[78, -64, 11], [92, -40, 8], [92, -14, 5], [82, 10, .6]], H1, sd); L([[72, -84, 14], [100, -76, 9], [112, -54, 4], [114, -36, .6]], H2, sd);
  L([[42, -112, 21], [6, -98, 20], [-34, -72, 13], [-62, -34, .7]], H2, { dep: 60 }); L([[50, -110, 19], [30, -84, 17], [0, -56, 10], [-22, -34, .7]], H1, { dep: 60 }); L([[58, -106, 16], [50, -78, 13], [34, -54, 8], [18, -42, .7]], H3, { dep: 60 }); L([[64, -98, 13], [70, -70, 10], [68, -46, 6], [60, -30, .7]], H1, { dep: 60 });
  if (HR.streak) L([[34, -118, 11], [-4, -112, 10], [-40, -92, 6], [-66, -62, .6]], HR.streak, { l: mix(HR.streak, '#fff0c0', .5), dep: 60 });
  const thin = (a, w, c, k) => fix(() => hair(() => ink(sway(a, k), w, c))); thin([[-60, -128], [-110, -140], [-146, -128]], 3, H1, 34); thin([[60, -130], [70, -166], [56, -188]], 2.6, H1, 34); thin([[-20, -64], [-44, -44], [-50, -22]], 2.4, hP.k, 60); }
  const strand = (c, w, col, k = 0) => fix(() => ink(k ? sway(c, k) : c.map(q => [q[0] + 24 * sy * (1 - Math.abs(q[0]) / 130), q[1]]), w, col, { t0: .3, t1: .15, wob: .6 }));
  const capF = (inner, col) => fix(() => form([[-80, 16, 1], [-95, -24], [-97, -74], [-70, -122], [-12, -148], [48, -138], [84, -100], [88, -50], [81, -4, 1], ...inner].map((q, i) => [q[0] + (i > 8 ? 26 : 6) * sy, ...q.slice(1)]), { c: col, s: hP.k, l: hP.c, ink: hP.i, w: 3, grain: 0, in: () => patch([[-104, 24], [-86, -12], [-78, -62], [-50, -100], [0, -116], [-16, -160], [-110, -150]], hP.k, 2.4, HR.style === 'bun' ? .55 : .9) }));
  if (HR.style === 'puffs') { capF([[70, -30], [54, -58], [30, -78], [8, -90, 1], [-18, -80], [-48, -60], [-68, -30]], hP.a); strand([[8, -90], [4, -118], [-6, -146]], 5, S.s); strand([[8, -90], [5, -116], [-4, -142]], 2.4, S.b);
    for (const [c, l] of [[[[-14, -84], [-40, -104], [-74, -104]], 0], [[[-34, -72], [-62, -84], [-92, -78]], 1], [[[-54, -52], [-74, -60], [-94, -54]], 0], [[[22, -84], [48, -108], [74, -104]], 1], [[[44, -68], [66, -80], [86, -72]], 0], [[[-2, -100], [-34, -128], [-60, -124]], 1], [[[14, -102], [40, -128], [60, -120]], 0]]) strand(c, 4.6, l ? hP.c : hP.k);
    fix(() => { for (const [x, y] of [[-62, -34], [-46, -60], [-24, -78], [26, -80], [52, -60], [68, -34]]) { const u = x + 24 * sy; ink([[u - 5, y + 4], [u - 1, y - 6], [u + 6, y - 2], [u + 3, y + 5]], 3.6, hP.a, { t0: .5, t1: .2 }); } }); }
  if (HR.style === 'bun') { capF([[72, -34], [58, -66], [34, -86], [6, -93], [-24, -86], [-52, -66], [-70, -34]], hP.a);
    for (const [c, w, l] of [[[[68, -46], [66, -92], [30, -132], [-16, -148]], 4.4, 'k'], [[[52, -70], [42, -112], [8, -138], [-28, -148]], 3.4, 'c'], [[[32, -84], [18, -116], [-10, -138], [-36, -146]], 4, 'k'], [[[8, -92], [-6, -118], [-26, -136], [-42, -144]], 3, 'l'], [[[-16, -88], [-30, -112], [-44, -130], [-50, -140]], 4, 'k'], [[[-42, -74], [-56, -98], [-62, -118], [-58, -134]], 3.4, 'c'], [[[-62, -48], [-76, -78], [-78, -104], [-68, -126]], 4, 'k']]) strand(c, w, hP[l]);
    fix(() => lock([[-70, -36, 7], [-84, -8, 6], [-86, 22, 4], [-78, 46, .6]], hP.b, { dep: 34, l: hP.l })); fix(() => lock([[70, -36, 6], [80, -10, 5], [78, 16, 3], [72, 34, .6]], hP.a, { dep: 60, l: hP.l })); strand([[-20, -90], [-34, -72], [-36, -56]], 2.4, hP.c, 60); }
  if (HR.style === 'bald') { fix(() => { const z = FC.temple; const sh = a => a.map(q => [q[0] + 18 * sy, q[1] * FC.fore]); patch(sh([[8, -100], [34, -98], [54, -84], [62, -66], [46, -70], [22, -84]]), S.l, 2, .9); patch(sh([[30, -93], [44, -88], [52, -78], [40, -80]]), S.h, 1.4, .9); form([[-78, -34], [-70, -36], [-66, -14], [-65, 16, 1], [-74, 20], [-84, -2], [-84, -24]].map(q => [q[0] * z + 4 * sy, q[1]]), { c: hP.a, s: hP.k, ink: hP.a, w: 1.6, amp: 2.4, grain: 0, in: () => { for (let i = 0; i < 5; i++) ink([[-64 - i * 5, -42], [-69 - i * 4, -18], [-67 - i * 4, 8]], 3, i % 2 ? hP.k : mix(hP.a, hP.b, .4), { t0: .3, wob: 1 }); } }); }); }
  if (HS.ff) HS.ff(Object.assign(HX, { capF, strand })); if (HR.hat) HATS[HR.hat.style].f(HX, HR.hat); FACEBITS_F(HX);
  X.restore();
}

// ---- src/painted/6-rear.js ----
// The head from behind. The skull is a round body in space, so hair, hats, ears and ties keep their place while the head turns.
// B: 0 = straight from behind, 40 = three-quarter from behind (the face looks away to the right), 90 = the side drawing.
// Head space: x right, y down, as in 6-head.js. In space: f forward (nose 98, back of the head -105), z his right side (+) or left (-), y down.
function rearHead(p, stage) {
  const w = A.who, FC = w.face, HR = w.hair, hP = hairSet(HR.color), style = HR.style, hat = HR.hat, CX = -16;
  const B = clamp(p.psi + 90 + 12 * clamp(p.look[0] / 9 - .3, -1, 1) * clamp(-(p.psi + 20) / 40), 0, 96) * D2, cB = Math.cos(B), sB = Math.sin(B), ND = ez((B / D2 - 12) / 14);
  const P3 = (f, z, y) => [f * sB + z * cB, y + (z * sB - f * cB) * .094], depth = a => Math.cos(a * D2 - B);
  const tab = (T, y) => { let i = 0; while (i < T.length - 2 && y > T[i + 1][0]) i++; return lerp(T[i][1], T[i + 1][1], clamp((y - T[i][0]) / (T[i + 1][0] - T[i][0]))); };
  const HT = [[-152, 0], [-149, 24], [-138, 56], [-120, 76], [-98, 90], [-70, 97], [-40, 99], [-6, 96], [16, 91], [34, 84], [52, 72], [70, 60], [92, 46]], hr = y => tab(HT, y);
  // a point on the hair: a = degrees round the head (0 = middle of the back, 90 = his right ear), y = height, g = how far out
  const E = (a, y, g = 1) => { const r = hr(y) * g; return P3(CX - r * .96 * Math.cos(a * D2), r * Math.sin(a * D2), y); }, R0 = (a, y, r) => P3(CX - r * .96 * Math.cos(a * D2), r * Math.sin(a * D2), y);
  const wk = y => tab([[-130, FC.crown || FC.temple], [-46, FC.temple], [26, FC.cheek], [68, FC.jaw], [114, FC.chinW]], y), J3 = (f, z, y) => P3(f, z * wk(y), y * (y > 0 ? FC.chin : FC.fore));
  const fix = f => { const a = ids, b = seed; scope(); f(); ids = a + 400; seed = b; };
  const W = (k, ph) => p.wind * (Math.sin(2 * Math.PI * 7 * p.t / 5 - ph) * .6 + Math.sin(2 * Math.PI * 11 * p.t / 5 - ph * 1.7) * .4) * 7 * k - p.gust * 15 * k * sB + p.drag * k;
  const H = { hP, HR, FC, p, fix, W, sy: 0, cap0: [] };
  const hairline = a => 84 - 50 * Math.pow(Math.min(1, Math.abs(a) / 84), 2.2), span = (a0, a1, n, f) => Array.from({ length: n + 1 }, (_, i) => f(lerp(a0, a1, i / n)));
  // strokes that follow the head; only the part that faces us is painted
  const line = (c, lw, col, o = {}) => fix(() => { const q = c.filter(a => depth(a[0]) > (o.cut === undefined ? .1 : o.cut)).map(a => E(a[0], a[1], a[2] || .985)); if (q.length > 1) ink(q, lw, col, { t0: .3, t1: .15, wob: .6, ...o }); });
  const shape = (pts, o = {}) => fix(() => form(hull(pts), { c: o.c || hP.a, s: hP.k, l: hP.c, ink: hP.i, w: 3.2, amp: o.amp === undefined ? 1.2 : o.amp, grain: 0, in: () => { if (o.in) o.in(); } }));
  const shade = (k = .85, lo = 40) => patch([[-150, -170], [-62 - 8 * sB, -160], [-74, -110], [-82, -60], [-74, -10], [-50, lo - 14], [0, lo + 2], [60, lo + 6], [90, lo + 60], [-150, lo + 60]], hP.k, 3, k), gloss = (k = .5) => dry([E(B / D2 - 28, -118), E(B / D2 + 6, -112), E(B / D2 + 40, -96)], 24, hP.c, k, { gap: 1.9, wet: .2 });
  const capPts = (g = 1) => [...[-150, -144, -132, -112, -90, -66, -44].flatMap(y => span(-180, 180, 24, a => Math.abs(a) < 134 ? E(a, y, g) : E(134, y, g))), ...[-20, 4].flatMap(y => span(-104, 104, 14, a => E(a, y, g))), ...span(-84, 84, 14, a => E(a, hairline(a), g))];
  const tuft = (c, col, o = {}) => fix(() => { const a0 = c[0], a1 = c[1], dd = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]) || 1, n = c.length - 1, q = c.map((v, i) => { const k = Math.pow(i / n, 1.5); return [v[0] + W(k * .7, i + a0[0] * .03), v[1] + W(k * .4, i + 2), v[2]]; }), d = [[a0[0] - (a1[0] - a0[0]) / dd * a0[2], a0[1] - (a1[1] - a0[1]) / dd * a0[2], .8], ...q];
    form(limb(d, false, 2.5), { raw: 1, c: col, amp: 1, w: 3, grain: 0, ink: hP.i, skip: (x, y) => Math.hypot(x - a0[0], y - a0[1]) < a0[2] * 1.6, in: () => { patch([...d.map(v => [v[0] - v[2] * 1.4, v[1] + v[2] * .5]), ...d.map(v => [v[0] - v[2] * .1, v[1]]).reverse()], mix(col, '#1a0b1a', .5), 1.4, .8); dry(d.map(v => [v[0] + v[2] * .4, v[1] - v[2] * .25]), d[2][2] * .7, o.l || mix(col, '#f0a45c', .5), .7, { gap: 1.3, wet: .3 }); } }); });
  // a lock that grows at (a, y) and falls to (a2, y2)
  const fall = (a, y, a2, y2, r, col, g = 1.08) => { if (depth(a) < -.05 || (hat && y < -98)) return; const b = E(a, y, .96), e = E(a2, Math.min(y2, 62), g), m = [lerp(b[0], e[0], .5) + (e[0] - b[0]) * .12, lerp(b[1], y2, .42)], n = [lerp(b[0], e[0], .92), lerp(b[1], y2, .78)]; tuft([[...b, r], [...m, r * .92], [...n, r * .5], [e[0], y2, .6]], col); };
  const hats = !hat ? null : hat.style, tint2 = (c, k) => mulc(c, k);
  // the back of an ear: a narrow shell with the rim towards us
  const ear = sd => fix(() => { const z = lerp(97, 84, ez(sB * 1.4)), e = (f, q, y) => P3(f, sd * q * (1 + .8 * (wk(10) - 1)), y), c = mix(S.b, S.s, sd < 0 ? .45 : .1); form([e(-10, 79, -8), e(-28, z - 3, -19), e(-44, z + 1, -8), e(-46, z, 12), e(-36, z - 4, 30), e(-22, 86, 42), e(-12, 80, 32)], { c, w: 3, grain: 0, ink: '#4a1f26', in: () => { patch([e(-8, 76, -10), e(-26, z - 9, -14), e(-32, z - 8, 8), e(-20, 82, 34), e(-6, 74, 30)], S.s, 1, .7); patch([e(-38, z + 1, -14), e(-47, z + 2, 0), e(-45, z + 1, 14), e(-41, z, 2)], S.l, .6, .7); } });
    if (FC.earring) { const c0 = e(-22, 87, 50); form(Array.from({ length: 10 }, (_, i) => [c0[0] + 6.5 * Math.cos(i * TAU / 10), c0[1] + 9 * Math.sin(i * TAU / 10)]), { c: FC.earring, w: 2.4, grain: 0 }); } });
  const showEar = !['bob', 'long', 'curly', 'locs'].includes(style) && hats !== 'headwrap', loose = FC.earring && !showEar;

  X.save(); X.translate(2, 104 + clamp(p.pitch || 0, -14, 16) * .55 * cB); X.rotate((p.tilt * (2 * ez(sB) - 1) + clamp(p.pitch || 0, -14, 16) * sB) * D2); X.translate(-2, -104);
  if (stage === 'skin') {   // what the neck and the clothes cover: skull, jaw, cheek, beard, the ears at the sides
    if (style === 'puffs') for (const sd of [-1, 1]) if (sd < 0 || B < .5) puff(sd);
    if (showEar) { ear(-1); if (ND < .5) ear(1); } else if (loose) for (const sd of [-1, 1]) fix(() => { const c0 = P3(-16, sd * 82, 50); form(Array.from({ length: 10 }, (_, i) => [c0[0] + 7 * Math.cos(i * TAU / 10), c0[1] + 9 * Math.sin(i * TAU / 10)]), { c: FC.earring, w: 2.4, grain: 0 }); });
    const face = [...[-150, -144, -136, -122, -110, -80, -50, -20, 10, 34].flatMap(y => span(0, 345, 23, a => { const r = hr(Math.min(y, 20)) * .93; return J3(CX - r * .96 * Math.cos(a * D2), r * Math.sin(a * D2) * .95, y); })), ...[-1, 1].flatMap(s => [[-22, 62, 64], [14, 52, 88], [44, 26, 110], [60, 12, 114], [62, 40, 34], [70, 30, -28], [70, 26, 60], [74, 12, 84]].map(([f, z, y]) => J3(f, s * z, y)))];
    fix(() => form(hull(face), { c: S.b, w: 3.4, amp: .6, grain: 0, ink: '#4a1f26', in: () => { patch([[-130, -170], [-50, -170], [-62, -60], [-58, 10], [-40, 60], [0, 92], [40, 130], [-130, 150]], S.s, 2.2, .95); patch([[-110, 46], [-50, 52], [-10, 84], [30, 112], [30, 150], [-110, 150]], S.d, 2, .6); const c = J3(50, 58, 30); if (sB > .3) { glow(c[0], c[1], 32, S.r, .45 * FC.blush * ez((sB - .3) * 2.5)); patch([J3(40, 62, 6), J3(60, 46, 10), J3(64, 40, 30), J3(46, 58, 34)], S.l, 1.6, .8); } } }));
    if (FC.glasses) fix(() => ink([P3(-30, 86, 2), P3(0, 86, -6), P3(40, 78, -5), P3(74, 62, -4)], 4.6, FC.glasses, { t0: .8, t1: .8, a: ND || .01 }));
    if (FC.beard && FC.beardCut !== 'moustache' && FC.beardCut !== 'stubble') { const bP = hairSet(FC.beard), lg = FC.beardCut === 'long', L = [[-10, 84, 20], [-6, 84, 44], [0, 76, 88], [20, 54, 124], [50, 30, 146], [64, 0, 154], [80, 34, 60], [92, 20, 110], [84, 14, 146], ...(lg ? [[24, 60, 130], [30, 46, 190], [54, 24, 240], [66, 0, 276]] : [])];
      fix(() => form(hull(L.flatMap(([f, z, y]) => [J3(f, z, y), J3(f, -z, y)])), { c: bP.a, s: bP.k, l: bP.c, ink: bP.i, w: 3.6, amp: 2.2, grain: 0, in: () => { patch([[-130, 0], [-60, 10], [-56, 70], [-20, 120], [40, 160], [-130, 180]], bP.k, 3, .95); for (const [f, z, y, u] of [[10, 78, 40, 90], [30, 70, 50, 112], [50, 56, 64, 130], [-4, -80, 40, 84], [10, -72, 60, 112]]) ink([J3(f, z, y), J3(f + 8, z * .96, lerp(y, u, .5)), J3(f + 20, z * .76, u)], 4.4, z > 0 ? mix(bP.a, bP.b, .6) : bP.k, { t0: .3, t1: .1, wob: .8 }); } })); }
    X.restore(); return; }

  // ---- hair, lying over the neck and the collar
  const lines = (L, o) => { for (const [c, t, k] of L) line(c, k || 4, hP[t], o); }, comb = (to, yt) => { for (let a = -130, i = 0; a <= 130; a += 20, i++) line(yt < -60 ? [[a, Math.min(-8, hairline(a) - 6)], [lerp(a, to, .22), lerp(-20, yt, .36)], [lerp(a, to, .55), lerp(-20, yt, .74)], [lerp(a, to, .9), yt]] : [[a * .5, -140], [lerp(a, to, .1), -84], [lerp(a, to, .34), lerp(-84, yt, .52)], [lerp(a, to, .9), yt]], 4, hP[i % 3 === 0 ? 'k' : i % 3 === 1 ? 'b' : 'c']); if (yt < -60) for (const a of [-44, -22, 0, 22, 44]) line([[a, hairline(a) - 4], [lerp(a, to, .3), 10], [lerp(a, to, .7), lerp(10, yt, .5)]], 3.6, hP[a % 4 ? 'b' : 'k']); };
  function puff(sd) { fix(() => { const r = 66, c0 = P3(lerp(-20, -44, sB), sd * 120, lerp(-94, -128, sB)), cx = c0[0] + W(.4, sd), y = c0[1], n = 65, P = Array.from({ length: n }, (_, i) => { const a = i * TAU / n, k = r * (.93 + .13 * Math.sqrt(Math.abs(Math.sin(a * 6.5 + .4 * Math.sin(a * 2)))) + .03 * Math.sin(a * 3 + sd)); return [cx + k * Math.cos(a), y + k * .96 * Math.sin(a)]; });
    form(P, { raw: 1, amp: .8, c: hP.b, s: hP.k, l: hP.c, ink: hP.i, w: 3.4, grain: 0, in: () => { patch([[cx - r * 1.2, y - 32], [cx - r * .3, y - 12], [cx - r * .1, y + 28], [cx + r * .4, y + 48], [cx + r, y + 78], [cx - r * 1.3, y + 78]], hP.k, 5, .9); for (let j = 0; j < 30; j++) { const a = rnd() * TAU, d = r * .92 * Math.sqrt(rnd()), u = cx + d * Math.cos(a), v = y + d * Math.sin(a), z = 6 + 7 * rnd(), lit = u > cx - 14 && v < y + 18; ink([[u - z, v + z * .3], [u - z * .3, v - z * .8], [u + z * .7, v - z * .3], [u + z * .5, v + z * .6]], 4.2, lit ? (j % 3 ? hP.a : hP.c) : hP.a, { t0: .4, t1: .2, wob: .4 }); } } }); }); }
  const tie = (q, c, r = 1) => fix(() => form([[-12, -18], [11, -20], [15, 2], [7, 18], [-12, 16]].map(a => [q[0] + a[0] * r, q[1] + a[1] * r]), { c, w: 3, grain: 0 }));
  const cap = (o = {}) => shape(capPts(o.g), { amp: o.amp, c: o.c, in: () => { shade(o.k, o.lo); gloss(o.gl); } });
  if (style === 'crop') { cap({ amp: 1.8 }); const q = B / D2; for (let a = -150, i = 0; a < 150; a += 17, i++) line([[a * .5, -140], [a * .86, -100], [a, -50], [a * .96, 0], [a * .9, hairline(a) - 6]], 4, hP[i % 3 === 0 ? 'k' : i % 3 === 1 ? 'b' : 'c']); for (let a = -76; a <= 76; a += 15) line([[a, hairline(a) - 20], [a * .97, hairline(a) - 6], [a * .9, hairline(a) + 7]], 5, hP.a, { t0: .8 }); if (!hat) { lines([[[[q - 30, -126], [q - 4, -138], [q + 26, -128], [q + 44, -108]], 'c'], [[[q - 40, -104], [q - 20, -120], [q + 4, -118]], 'k']]); } }
  if (style === 'bald') { const top = a => -36 + 5 * Math.cos(a * D2), a0 = B / D2 - 96, a1 = Math.min(106, B / D2 + 96), g = 1.0;
    fix(() => { const q = B / D2; patch([J3(CX - 60, -10, -112), E(q + 8, -124, .9), E(q + 46, -100, .9), E(q + 52, -74, .9), E(q + 24, -92, .9)], S.l, 2, .9); patch([E(q + 24, -112, .9), E(q + 42, -98, .9), E(q + 46, -84, .9), E(q + 30, -94, .9)], S.h, 1.4, .9); });
    fix(() => form([...span(a0, a1, 16, a => E(a, top(a), g)), ...[-8, 14].map(y => E(a1, y, g)), ...span(Math.min(a1, 84), Math.max(a0, -84), 12, a => E(a, hairline(a), g)), ...[14, -8].map(y => E(a0, y, g))], { c: hP.a, s: hP.k, l: hP.c, ink: hP.i, w: 2.8, amp: 2, grain: 0, in: () => patch([[-150, -60], [-66, -50], [-72, 0], [-30, 34], [60, 44], [60, 80], [-150, 80]], hP.k, 2.4, .8) }));
    for (let a = -100, i = 0; a < 104; a += 13, i++) line([[a, top(a) + 3], [a * .98, 0], [a * .9, hairline(a) - 5]], 4, hP[i % 2 ? 'k' : 'b'], { wob: 1 }); }
  if (style === 'messy' || style === 'swept') { const sw = style === 'swept'; cap({ amp: 2.4, k: .9, c: sw ? hP.k : hP.a });
    const side = sw ? [[-96, -112, -44, 6, 20], [-100, -74, -52, 24, 19], [-98, -36, -40, 42, 16], [96, -96, 34, 10, 16], [98, -58, 34, 26, 16], [98, -20, 24, 40, 14]] : [[-96, -92, -34, 22, 17], [-96, -50, -24, 38, 14], [96, -88, 34, 20, 16], [96, -46, 22, 38, 14]];
    for (const [i, [a, y, dx, dy, r]] of side.entries()) { if (hat && y < -50) continue; const b = E(a + B / D2, y, .9); tuft([[...b, r], [b[0] + dx * .5, b[1] + dy * .3, r * .8], [b[0] + dx * .86, b[1] + dy * .7, r * .42], [b[0] + dx * 1.05, b[1] + dy * 1.25, .6]], hP[i % 2 ? 'a' : 'b']); }
    if (!hat) for (const [i, [a, y, dx, dy, r]] of (sw ? [[-52, -132, -50, -16, 20], [-22, -138, -34, -34, 19], [14, -140, -14, -40, 17], [44, -132, 16, -34, 14]] : [[-44, -132, -30, -18, 17], [-8, -140, -22, -36, 17], [26, -138, 10, -40, 16], [56, -124, 30, -22, 15]]).entries()) { const b = E(a + B / D2, y, .9); tuft([[...b, r], [b[0] + dx * .55, b[1] + dy * .7, r * .74], [b[0] + dx * .95, b[1] + dy * 1.05, r * .4], [b[0] + dx * 1.3, b[1] + dy * 1.1, .6]], hP[i % 2 ? 'b' : 'a']); }
    const row = (y, y2, st, r, off, n) => { let i = n; for (let a = -98 + off; a <= 100; a += st, i++) fall(a, y, a * 1.02 + 7 * Math.sin(i * 2.3), y2 + 9 * Math.sin(i * 1.9), r, hP[['a', 'b', 'a', 'c', 'b'][i % 5]]); };
    row(-10, sw ? 82 : 66, 24, 14, 6, 0); row(-58, sw ? 34 : 18, 25, 17, 0, 2); row(-104, sw ? -18 : -34, 29, 19, 10, 1); if (!hat) row(-138, sw ? -66 : -84, 38, 19, 22, 3);
    if (sw && HR.streak && !hat) fix(() => { const b = E(40, -128, .98), e = E(64, -52, 1.06); if (depth(50) > .1) form(limb([[...b, .8], [lerp(b[0], e[0], .14), lerp(b[1], e[1], .1), 7], [lerp(b[0], e[0], .5), lerp(b[1], e[1], .42), 10], [lerp(b[0], e[0], .88), lerp(b[1], e[1], .78), 6], [...e, .6]], false, 2.5), { raw: 1, c: HR.streak, amp: 1, w: 2.8, grain: 0, ink: hP.i }); }); }
  if (style === 'curly') { const z = HR.size || 1, cx = -12 * sB, up = y => y - 24 * (z - 1); cloud(H, cx, up(-50), 110 * z, 104 * z, 2, { curls: 90 }); for (const [i, [a, y, r]] of [[-96, -44, 28], [92, -50, 27], [-70, 4, 30], [72, 2, 30], [-30, 34, 30], [34, 34, 31], [2, 44, 30], [-66, -84, 34], [66, -90, 34], [-24, -106, 38], [32, -112, 38], [-34, -44, 32], [30, -46, 34], [0, -8, 32], [-2, -74, 34]].entries()) { const q = E(a + B / D2, y, 1); if (hat && y < -60) continue; cloud(H, cx + (q[0] - cx) * (z > 1 ? 1 + (z - 1) * .6 : z), up(y), r * (z > 1.15 ? 1.14 : .95), r * (z > 1.15 ? 1.08 : .9), i + 3, { n: 3.5, w: 2.6 }); } }
  if (style === 'locs') { cap({ c: hP.k }); for (const [y0, t0, r, st, off] of [[-60, 'k', 12, 15, 4], [-134, 'a', 12, 17, 0], [-142, 'b', 12, 26, 9]]) for (let a = -126 + off, i = 0; a <= 130; a += st, i++) { const d = depth(a); if (d < -.12) continue; const end = (Math.abs(a) > 86 ? 44 : 84) + (t0 === 'b' ? -26 : 0) + 12 * Math.sin(i * 1.9 + off), b = t0 === 'k' ? E(a, y0, .9) : R0(a, -138, 14), m = E(a * .92, -70, 1.05), n = E(a, -12, 1.08), e = R0(a, end, t0 === 'k' ? 92 : 100); ROPE(H, [b, m, n, e], r, t0 === 'a' && i % 3 === 1 ? 'b' : t0, 0); } }
  if (style === 'bob' || style === 'long') { const lg = style === 'long', pts = [...[-150, -144, -132, -112, -90, -66, -44].flatMap(y => span(-132, 132, 20, a => E(a, y, 1.03))), ...[-10, 30, 66].flatMap(y => span(-110, 110, 16, a => R0(a, y, 104)))];
    if (!lg) { pts.push(...span(-108, 108, 16, a => R0(a, 92 + 5 * Math.cos(a * D2), 95))); shape(pts, { in: () => { shade(.85, 84); gloss(.6); } }); }
    else { const w1 = W(.5, 1), y2 = [248, 262, 250, 268, 254, 266, 246], bt = y2.map((y, i) => { const z = lerp(-104, 104, i / 6); return [...P3(-84 + 40 * Math.abs(z / 104), z, y).map((v, j) => j ? v : v + w1), 1]; }), L = [[-112, 90], [-116, 170]].map(([z, y]) => P3(-50, z, y)), Rr = [[116, 170], [112, 90]].map(([z, y]) => P3(-50, z, y)), T = hull(pts, 40), lo = T.reduce((a, q) => Math.min(a, q[0]), 1e9), hi = T.reduce((a, q) => Math.max(a, q[0]), -1e9), dome = T.filter(q => q[1] < 40).sort((a, b) => Math.atan2(a[1] + 20, a[0] - (lo + hi) / 2) - Math.atan2(b[1] + 20, b[0] - (lo + hi) / 2)); fix(() => form([...dome.filter(q => q[0] < (lo + hi) / 2 && q[1] >= -20), ...dome.filter(q => q[1] < -20), ...dome.filter(q => q[0] >= (lo + hi) / 2 && q[1] >= -20), ...Rr, ...bt.slice().reverse(), ...L.slice().reverse()], { c: hP.a, s: hP.k, l: hP.c, ink: hP.i, w: 3.2, grain: 0, in: () => { patch([[-170, -170], [-62, -160], [-80, -60], [-84, 60], [-70, 180], [-60, 290], [-170, 290]], hP.k, 3, .85); gloss(.6); } })); }
    for (let a = -120, i = 0; a <= 124; a += 15, i++) { const d = depth(a); if (d < .1) continue; const e = lg ? P3(-84 + 40 * Math.abs(a / 120), a * .84, 236 - 8 * (i % 3)) : R0(a, 84, 96), m = R0(a, 20, 103); fix(() => ink([E(a * .45, -142), E(a * .9, -86, 1.01), E(a, -40, 1.02), m, e], 4, hP[i % 3 === 0 ? 'k' : i % 3 === 1 ? 'b' : 'c'], { t0: .3, t1: .2, wob: .7 })); } }
  if (style === 'braid') { cap({ k: .7 }); comb(52, 40); line([[8, -146], [4, -120], [0, -96]], 4.4, HR.part || S.s);
    const w1 = W(.4, 1), c = [E(40, 44, 1.02), P3(-82, 66, 84), P3(-62, 84, 122), P3(-26, 90 + w1 * .2, 160), P3(-8, 76 + w1, 240), P3(0, 66 + w1, 300)]; X.save(); const cut = lerp(150, 420, clamp((B / D2 - 50) / 20)), G = new Path2D(); G.moveTo(-300, -400); G.lineTo(300, -400); G.lineTo(300, cut + 24); G.lineTo(60, cut - 6); G.lineTo(-300, cut); G.closePath(); X.clip(G); plait(H, c, 24, HR.ties); X.restore(); if (cut < 200) fix(() => { const q = P3(-36, 89, cut); ink([[q[0] - 27, q[1] + 1], [q[0] - 4, q[1] + 3], [q[0] + 24, q[1] - 1]], 5, '#2a1a24', { a: .6, t0: .3, t1: .3 }); }); }
  if (style === 'ponytail') { cap({ k: .6 }); const T = P3(-88, 0, -112); comb(0, -106); const w1 = W(1, 1), sw = 7 * Math.sin(2 * Math.PI * 3 * p.t / 5), L = (q, r, col) => tuft(q.map(([f, y, x], i) => { const a = P3(f, x, y); return [a[0] + sw * i * i * .22, a[1], r[i]]; }), col); L([[-92, -116, 0], [-138, -112, 5], [-172, -36, 10], [-164, 56, 2], [-176, 138, -8]], [24, 37, 36, 23, .6], hP.a); L([[-96, -120, -6], [-146, -108, -6], [-162, -20, -10], [-150, 60, -14], [-156, 116, -20]], [13, 17, 15, 9, .6], hP.b); L([[-96, -120, 9], [-150, -100, 18], [-166, -24, 20], [-156, 46, 14], [-160, 92, 8]], [7, 10, 10, 6, .6], hP.b); tie([T[0], T[1] - 8], HR.ties || '#b5432c', 1.2); }
  if (style === 'puffs') { cap({ k: .7 }); for (const sd of [-1, 1]) for (const [i, [a, y]] of [[10, -132], [8, -92], [8, -50], [10, -8], [16, 34]].entries()) line([[sd * a, y], [sd * 40, lerp(y, -84, .4)], [sd * 74, lerp(y, -84, .84)]], 4.4, hP[i % 2 ? 'k' : 'c']); for (const [lw, c] of [[6, S.s], [2.6, S.b]]) line([[3, -148], [0, -110], [1, -60], [0, -10], [0, 44]], lw, c, { t0: .6, t1: .4 }); if (B >= .5) puff(1); for (const sd of [-1, 1]) { const q = P3(lerp(-30, -44, sB), sd * 92, lerp(-82, -110, sB)); if (sd > 0 || B < .6) tie(q, HR.ties || '#c0392b', 1); } }
  if (style === 'bun') { cap({ k: .6 }); comb(0, -112); fix(() => { const c = P3(-88, 0, -136), x = c[0], y = c[1] - 8, P = Array.from({ length: 16 }, (_, i) => { const a = i * TAU / 16, k = 47 * (1 + .04 * Math.sin(i * 3)); return [x + k * 1.05 * Math.cos(a), y + k * .94 * Math.sin(a)]; }); form(P, { c: hP.a, s: hP.k, l: hP.c, ink: hP.i, w: 3.4, grain: 0, in: () => { patch([[x - 60, y - 10], [x - 20, y + 6], [x + 10, y + 32], [x + 50, y + 36], [x, y + 60], [x - 60, y + 50]], hP.k, 3); for (const z of [37, 27, 16, 7]) ink(Array.from({ length: 11 }, (_, i) => { const a = -2.9 + i * .52 + z * .05; return [x + 1 + z * Math.cos(a), y + z * .88 * Math.sin(a)]; }), 4, z === 27 || z === 7 ? hP.c : hP.k, { t0: .3, t1: .1 }); } }); }); for (const [a, e] of [[-30, 74], [22, 78]]) line([[a, hairline(a) - 6, 1], [a * 1.05, 62, 1.04], [a * .9, e, 1]], 3.4, hP.a); }
  if (showEar && ND >= .5) ear(1);
  // ---- hats: rings in space, lower at the back of the head than over the brow
  if (hat) { const c = hat.color, dk = mulc(c, [.45, .42, .54]), sh = mulc(c, [.6, .56, .68]), q = B / D2, tl = (lo, hi) => a => lerp(hi, lo, .5 + .5 * Math.cos(a * D2)), ringP = (y, r, t = 0) => span(0, 345, 23, a => R0(a, y + t * Math.cos(a * D2), r));
    const solid = (pts, col, o = {}) => fix(() => form(hull(pts), { c: col, s: mulc(col, [.6, .56, .68]), l: mix(col, '#fff0c8', .32), w: 3.6, grain: 0, in: () => { patch(o.shade || [[-240, -260], [-58, -260], [-74, -150], [-70, -80], [-50, -10], [-60, 60], [-240, 60]], mulc(col, [.6, .56, .68]), 2.4, .9); if (o.gloss) dry([R0(q + 20, o.gloss - 24, 70), R0(q + 36, o.gloss, 92), R0(q + 44, o.gloss + 26, 104)], 26, mix(col, '#fff0c8', .5), .5, { gap: 1.8, wet: .2 }); if (o.in) o.in(); } }));
    const on = (L, lw, col, o) => { const v = L.filter(a => depth(a[0]) > .06).map(a => R0(...a)); if (v.length > 1) ink(v, lw, col, { t0: .5, t1: .4, wob: .6, a: .8, ...o }); }, bandP = (lo, hi, r) => { const a0 = q - 92, a1 = q + 92; return [...span(a0, a1, 14, a => R0(a, hi(a), r)), ...span(a1, a0, 14, a => R0(a, lo(a), r))]; };
    const strip = (lo, hi, r, col, f) => fix(() => form(bandP(lo, hi, r), { c: col, s: mulc(col, [.6, .56, .68]), l: mix(col, '#fff0c8', .32), w: 3.4, grain: 0, in: () => { patch([[-240, -200], [-66, -200], [-70, 60], [-240, 60]], mulc(col, [.6, .56, .68]), 2.4, .8); if (f) f(); } }));
    if (hats === 'beanie') { const lo = tl(-8, -62), hi = a => lo(a) - 46; solid([...ringP(-184, 22), ...ringP(-174, 56), ...ringP(-146, 86), ...ringP(-108, 104), ...ringP(-76, 106, 26)], c, { gloss: -136, in: () => { for (let a = -150; a < 170; a += 30) on([[a * .6, -180, 20], [a * .9, -150, 82], [a, -112, 102], [a, -70, 106]], 3.6, dk); } }); strip(lo, hi, 111, hat.band || mulc(c, [.86, .84, .88]), () => { for (let a = -170; a < 180; a += 12) on([[a, hi(a) + 3, 111], [a + 1, lo(a) - 3, 111]], 3, mulc(hat.band || c, [.45, .42, .54])); }); }
    if (hats === 'flatcap') { const lo = tl(-38, -76); solid([...ringP(-168, 40), ...ringP(-160, 74), ...ringP(-140, 100), ...ringP(-104, 120), ...ringP(-74, 116, 8), ...span(-100, 100, 14, a => R0(a, lo(a), 104))], c, { gloss: -128, in: () => { for (const a of [-120, -60, 0, 60, 120]) on([[a * .5, -164, 20], [a * .9, -142, 92], [a, -100, 119], [a, lo(a) - 20, 110]], 3.4, dk); } }); strip(lo, a => lo(a) - 20, 106, hat.band || mulc(c, [.84, .82, .86])); fix(() => { const b = R0(0, -169, 6); form(Array.from({ length: 8 }, (_, i) => [b[0] + 9 * Math.cos(i * TAU / 8), b[1] + 5 * Math.sin(i * TAU / 8)]), { c, w: 2.4, grain: 0 }); }); }
    if (hats === 'straw') { solid([...ringP(-92, 190), ...ringP(-86, 182, 6)], c, { shade: [[-240, -84], [-60, -74], [20, -66], [90, -72], [240, -86], [240, -10], [-240, -10]], in: () => { for (const r of [164, 136]) ink(span(q - 88, q + 88, 16, a => R0(a, -90, r)), 2.4, dk, { a: .6 }); } }); solid([...ringP(-198, 54), ...ringP(-188, 74), ...ringP(-144, 90), ...ringP(-92, 97)], c, { gloss: -150, in: () => { for (const [y, r] of [[-172, 82], [-150, 89], [-134, 91]]) ink(span(q - 86, q + 86, 12, a => R0(a, y, r)), 2.6, dk, { a: .7 }); } }); strip(() => -86, () => -118, 97, hat.band || '#a3432f'); fix(() => { const b = R0(34, -98, 99); if (depth(34) > .2) for (const [x, y] of [[-10, 26], [12, 30]]) form([[b[0] - 6, b[1] - 6], [b[0] + 6, b[1] - 6], [b[0] + x + 7, b[1] + y, 1], [b[0] + x - 7, b[1] + y - 2, 1]], { c: hat.band || '#a3432f', w: 2.6, grain: 0 }); }); }
    if (hats === 'headwrap') { const lo = tl(30, -62); solid([...ringP(-214, 34), ...ringP(-202, 64), ...ringP(-150, 110), ...ringP(-84, 115), ...span(-180, 180, 24, a => R0(a, lo(a), lerp(104, 98, .5 + .5 * Math.cos(a * D2))))], c, { gloss: -140, in: () => { for (const s of [-1, 1]) for (const [i, [y0, y1, y2]] of [[-176, -120, -60], [-140, -84, -22], [-104, -44, 14]].entries()) { on([[s * -70, y0, 108], [s * -24, lerp(y0, y1, .6), 114], [s * 20, y1 + 6, 114], [s * 62, lerp(y1, y2, .6), 110]], s > 0 ? 5 : 4, dk, { a: s > 0 ? .85 : .5 }); if (s > 0 && hat.band && i < 2) on([[-76, y0 + 14, 110], [-24, lerp(y0, y1, .6) + 14, 115], [20, y1 + 20, 115], [66, lerp(y1, y2, .6) + 14, 111]], 8, hat.band, { t0: .9, t1: .9, a: 1 }); } } });
      fix(() => { const b = P3(-62, 0, -206), K = a => a.map(v => [b[0] + v[0], b[1] + v[1]]); form(K([[-46, 20], [-54, -12], [-26, -40], [8, -46], [44, -30], [52, 4], [38, 24], [0, 30]]), { c, s: sh, l: mix(c, '#fff0c8', .32), w: 3.6, grain: 0, in: () => { patch(K([[-70, -40], [-22, -50], [-26, 0], [-4, 40], [-70, 40]]), sh, 2.4, .9); for (const l of [[[-30, 14], [-22, -16], [0, -36]], [[6, 20], [10, -12], [24, -34]], [[28, 16], [34, 0], [40, -14]]]) ink(K(l), 4.4, dk, { a: .8, t0: .5, t1: .4 }); } }); }); } }
  X.restore();
}

// ---- src/painted/7-joints.js ----
// Takes the joints CharAI solved for every frame and makes them right for a painted person: posture, arms, turning, waving, ways to stand.
const FPS = 60, PX = 300, ik2 = (S, T, a, b, pole) => { const d = sub(T, S), L0 = Math.hypot(...d), L = Math.min(L0, (a + b) * .997), n = d.map(v => v / L0), m = (a * a - b * b + L * L) / (2 * L), h = Math.sqrt(Math.max(0, a * a - m * m)), kd = pole.reduce((s, v, i) => s + v * n[i], 0), k = nrm(pole.map((v, i) => v - kd * n[i])); return [S.map((v, i) => v + n[i] * m + k[i] * h), S.map((v, i) => v + n[i] * L)]; };
const headOf = v => v < .45 ? lerp(10, 50, v / .45) : lerp(50, 90, (v - .45) / .55); AWAY = z => z ? 8 / (8 + Math.max(-5, z)) : 1, psiOf = o => { const b = o.pose.back || 0; return b > 0 ? (b < .45 ? lerp(10, -50, b / .45) : lerp(-50, -90, (b - .45) / .55)) : headOf(o.VW); }; let GOT = {};   // AWAY: how small somebody gets who walked z metres away (the camera stands 8 m off)
{ const P = CharPerform, d0 = P.draw; P.draw = (sk, smp) => { if (!sk.painted || smp._marks) return d0(sk, smp); d0(sk, Object.assign({}, smp, { _paint: o => { GOT[sk.name] = Object.assign(o, { wx: smp.x / PX, wy: (smp.y + (smp.lift || 0) - 1000) / PX, facing: smp.facing, z: smp.z, stride: smp.stride }); return ''; } })); return ''; }; }
// Everybody is solved 60 times a second and a frame shows the nearest of those poses. Motion blur needs the moments in between:
// while BETWEEN is on, a pose is the mix of its two neighbours (not across a change of side, where nothing lies in between).
let BETWEEN = false; const both = (a, b, u) => { if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * u; if (typeof a === 'function' && typeof b === 'function') return (...v) => both(a(...v), b(...v), u); if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) return a.map((v, i) => both(v, b[i], u)); if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a)) { const o = {}; for (const k in a) o[k] = k === 'q' || k === 'pose' ? a[k] : both(a[k], b[k], u); return o; } return a; };
function solve(film, people) { const n = Math.ceil(film.duration * FPS), rows = []; for (let i = 0; i <= n; i++) { GOT = {}; film.frame(i / FPS); rows.push(GOT); }
  return Object.keys(rows[0]).map(name => { const w = people[name], T = rows.map(r => r[name]), m = w.m, v = T.map((_, i) => (T[Math.min(n, i + 1)].wx - T[Math.max(0, i - 1)].wx) * FPS / 2); { const deep = T.some(o => o.z); if (deep) T.forEach((_, i) => { const A = T[Math.min(n, i + 1)], B = T[Math.max(0, i - 1)]; v[i] = Math.hypot(v[i], ((A.z || 0) - (B.z || 0)) * FPS / 2); }); }   // z: metres away from the camera line, when the engine says it
    let a = 0, b = 0, dist = 0; T.forEach((o, i) => { a += (Math.abs(v[i]) - a) * .07; b += (a - b) * .07; o.spd = b; dist += Math.abs(v[i]) / FPS; o.ph = dist / (1.35 * m.k) + i / FPS * .16; });
    const soft = (get, set, r) => { let a = T.map(get); for (let p = 0; p < 2; p++) a = a.map((_, i) => { let v = 0; for (let j = -r; j <= r; j++) v += a[clamp(i + j, 0, n)]; return v / (2 * r + 1); }); T.forEach((o, i) => set(o, a[i])); }, hs = m.hs, sitY = m.dims.hip * .82;
    for (const i of [0, 1]) soft(o => { const gs = o.pose.gest || {}, own = Math.max(gs.face || 0, gs.top || 0, gs.mouth || 0, gs.palms || 0, gs.clap || 0); return clamp((o.arms[i].wr[1] - (o.headC[1] - .34 * hs)) / (.16 * hs)) * (1 - own); }, (o, v) => (o.out = o.out || [])[i] = v, 9);
    soft(o => clamp((sitY - o.root[1]) / (.13 * m.k)) * clamp((o.legs[0].knee[0] - o.legs[0].hip[0]) / (.2 * m.k)), (o, v) => o.rest = v, 10);
    const near = t => T[clamp(Math.round(t * FPS), 0, T.length - 1)], pair = t => { const x = clamp(t * FPS, 0, T.length - 1), a = T[Math.floor(x)], b = T[Math.ceil(x)], u = x % 1; return u < 1e-6 || a.facing !== b.facing ? null : [a, b, u]; }, row = t => { const p = BETWEEN && pair(t); return p ? both(...p) : near(t); }, lagAt = t => row(t - .09).headC[1] - row(t).headC[1];
    soft(psiOf, (o, v) => o.psi = v, 7); // the engine can throw a hand very fast at the start of a wave: ease it, keep the arm's length
    for (const i of [0, 1]) { T.forEach(o => { const a = o.arms[i]; a.L = [Math.hypot(...sub(a.el, a.sh)), Math.hypot(...sub(a.wr, a.el))]; a.re = sub(a.el, a.sh); a.rw = sub(a.wr, a.sh); }); for (const n of ['re', 'rw']) for (const x of [0, 1, 2]) soft(o => o.arms[i][n][x], (o, v) => (o.arms[i][n + 'S'] = o.arms[i][n + 'S'] || [])[x] = v, 4); T.forEach(o => { const a = o.arms[i]; a.el = add(a.sh, a.reS.map(v => v * a.L[0] / Math.hypot(...a.reS))); const d = sub(add(a.sh, a.rwS), a.el); a.wr = add(a.el, d.map(v => v * a.L[1] / Math.hypot(...d))); }); } { const y = [0]; for (let i = 1; i <= n; i++) y[i] = 0; } let px = 0, py = 0, pz = 0; T.forEach((o, i) => { if (i) { const d = T[i].wx - T[i - 1].wx, a = o.psi * D2; if (T[i].facing === T[i - 1].facing) { px += d * Math.cos(a) * AWAY(pz); if (pz > 0 || (o.psi < 0 && d)) pz = Math.max(0, pz - d * o.facing * Math.sin(a)); else py += d * o.facing * Math.sin(a) * sT; } } if (o.z !== undefined) { pz = o.z; px = o.wx - T[0].wx; py = 0; } o.gx = px; o.gs = AWAY(pz); o.gy = pz ? py - 8 * sT * (1 - o.gs) : py; });
    soft(o => clamp(1 - o.spd / .3) * clamp(1 - Math.abs(o.legs[0].ank[1] - o.legs[1].ank[1]) / .03) * clamp((o.root[1] - o.wy - m.dims.hip * .93) / (.04 * m.k)), (o, v) => o.ease = v, 22);
    // how free an arm is: 1 when it only hangs there while the person stands
    for (const i of [0, 1]) soft(o => { const a = o.arms[i]; return o.ease * clamp((-a.rw[1] / (a.L[0] + a.L[1]) - .84) / .08) * clamp((90 - Math.abs(a.turn || 0)) / 30); }, (o, v) => (o.free = o.free || [])[i] = v, 16);
    // a wave: from hanging to beside the cheek and back in one soft movement
    for (const i of [0, 1]) { const near = T.map((o, j) => T.slice(Math.max(0, j - 24), j + 25).some(p => p.out[i] > .4)); T.forEach((o, j) => o.ti = j / FPS); T.forEach((o, j) => o['w' + i] = ((o.pose.gest || {}).off || 0) * (near[j] ? 1 : 0)); soft(o => o['w' + i], (o, v) => (o.wave = o.wave || [])[i] = v, 9); const wide = T.map((o, j) => T.slice(Math.max(0, j - 34), j + 35).some(p => p['w' + i] > .3) ? 1 : 0); T.forEach((o, j) => o['d' + i] = wide[j]); soft(o => o['d' + i], (o, v) => (o.down = o.down || [])[i] = v, 7); }
    // feet step round when the body turns on the spot
    T.forEach((o, i) => { const v = Math.abs(T[Math.min(n, i + 1)].psi - T[Math.max(0, i - 1)].psi) * FPS / 2; o.tv = o.spd < .15 && Math.abs(T[Math.min(n, i + 1)].wx - T[Math.max(0, i - 1)].wx) * FPS / 2 < .1 ? v : 0; }); { let i = 0; while (i <= n) { if (T[i].tv < 4) { i++; continue; } let j = i; while (j < n && T[j + 1].tv >= 4) j++; for (let k = i; k <= j; k++) { const u = (k - i) / Math.max(1, j - i); T[k].hop = [Math.sin(Math.PI * clamp(u / .56)), Math.sin(Math.PI * clamp((u - .44) / .56))]; } i = j + 1; } }
    // somebody who turns away steps round: a foot keeps its direction on the ground until it is lifted
    { let i = 0; while (i <= n) { if (T[i].tv < 4) { i++; continue; } let j = i; while (j < n && T[j + 1].tv >= 4) j++; const p0 = T[i].psi, p1 = T[j].psi; if (Math.min(p0, p1) < 0) { const N = Math.abs(p1 - p0) > 75 ? 4 : 2, at = u => T[clamp(Math.round(i + (j - i) * clamp(u)), i, j)].psi, goal = s => s >= N - 2 ? p1 : at((s + 1.5) / N), first = p1 < p0 ? 1 : 0, hold = [p0, p0]; let s0 = 0, from = p0;
      for (let k = i; k <= j; k++) { const u = (k - i) / Math.max(1, j - i), s = Math.min(N - 1, Math.floor(u * N)), f = (s + first) % 2, v = u * N - s; if (s !== s0) { hold[(s0 + first) % 2] = goal(s0); s0 = s; from = hold[f]; } const h = hold.slice(); h[f] = lerp(from, goal(s), v * v * (3 - 2 * v)); T[k].yaw = h.map(x => x - T[k].psi); T[k].hop = [0, 1].map(x => x === f ? 2.2 * Math.sin(Math.PI * clamp(v)) : 0); } } i = j + 1; } }
    // walking away or toward the viewer the solved joints already carry the weight shift (stride); otherwise:
    // from behind, the weight goes over the foot on the ground at every step
    soft(o => o.psi < 0 ? clamp((o.legs[1].ank[1] - o.legs[0].ank[1]) / (.07 * m.k), -1, 1) * clamp(o.spd / .6) * clamp((10 - o.psi) / 50) * .018 * m.k * (1 - (o.stride ? o.stride.w : 0)) : 0, (o, v) => o.side = v, 5);
    const headTurn = t => { const h = row(t + .08).psi, a = Math.min(h, 90), mv = Math.abs(row(t + .13).psi - row(t + .03).psi) > .6; return { sv: clamp((36 - a) / 6), yaw: a >= 50 ? lerp(14, -4, (a - 50) / 40) : lerp(14, 40, (50 - a) / 26), nap: mv ? clamp(1 - Math.abs(a - 33) / 13) : 0 }; }, lipKind = f => { const v = f.viseme || [], w = k => (v[0] === k ? 1 - (v[2] || 0) : 0) + (v[1] === k ? (v[2] || 0) : 0); return f.speaking ? { press: w('mbp'), fv: w('fv') } : {}; };
    const face = (t, ph, lag) => { const o = row(t), h = o.hd, f = o.pose.face || {}, talk = f.speaking, ps = row(t + .08).psi; return { psi: ps, rear: clamp((-6 - ps) / 14), t: t * 5 / film.duration * Math.round(film.duration / 5) , ...headTurn(t), pitch: h.pitch || 0, talk: talk ? 1 : 0, teeth: f.teeth, tongue: f.tongue, wide2: f.wide, ...lipKind(f), tilt: -h.roll * .75 + 1 + (o.ease || 0) * (w.lean === undefined ? (w.name.length % 2) : w.lean ? 1 : -1) * 2.2, dy: 0, blink: Math.max(h.blink, headTurn(t).nap), look: [h.look[0] * 9, -h.look[1] * 6], brow: clamp(h.brow - .25, -1, 1.4), smile: clamp(h.smile * (talk ? .8 : 1), -.6, 1), open: h.open * (talk ? 1.05 : 1), round: (h.round || 0) * (talk ? 1 : .8), wide: (h.wide || 0) * .6, squint: (h.happy || 0) * .7, mad: clamp(-(f.browA || 0) / 14), sad: clamp((f.browA || 0) / 14), wind: .35 + .5 * clamp(o.spd), gust: .1 + .8 * clamp(o.spd / 1.3) + clamp(lag * 7, -.4, .4), drag: 0 }; };
    return { id: name, who: w, T, row, px: t => row(t), dur: film.duration, trail: t => .15 + .8 * clamp(row(t).spd / 1.25), ph: t => row(t).ph, face, pose: t => { const p = BETWEEN && pair(t); if (!p) return toQ(near(t), w, lagAt(t)); const at = o => toQ(o, w, lagAt(T.indexOf(o) / FPS)); return both(at(p[0]), at(p[1]), p[2]); } }; }); }
const smooth = v => v * v * (3 - 2 * v), LOOSE = { ...HL.mixH(HL.H3.relax, HL.H3.fist, .24), fan: .3 }, GRIP = HL.mixH(HL.H3.relax, HL.H3.fist, .86), OPEN = { ...HL.H3.relax, f: [[4, 11, 6], [6, 13, 8], [9, 17, 9], [13, 20, 11]], fan: 1 }, SOFT = { ...HL.mixH(HL.H3.relax, HL.H3.fist, .2), fan: .2 };
// ways to stand: what a free arm does. [wrist place on the body: height, forward, side; elbow direction; hand; turn; flex]
const STAND = { hang: () => null,
  strap: (i, m, s) => i ? [.335, m.prof(.335).a - .012 * m.k, s * .070 * m.k, [-.35, -1, s * .75], GRIP, 60, -6] : null,
  belt: (i, m, s) => i ? [.105, m.prof(.10).a * .72 + .030 * m.k, s * (m.prof(.10).b * .92 + .03 * m.k), [.1, -.4, s * 1.1], GRIP, 40, -10] : null,
  hip: (i, m, s) => i ? [.075, .010 * m.k, s * (m.prof(.10).b + .045 * m.k), [-.7, -.35, s * .8], GRIP, 40, -10] : null,
  clasp: (i, m, s, side) => [.055 - .02 * side, m.prof(.06).a + lerp(i ? .040 : .072, i ? .012 : .030, side) * m.k, s * .060 * m.k, i ? [.25, -.5, s * 1.2] : [-.6, -.4, s * .8], SOFT, 70, 0] };
function stance(q, o, w, i, a, U, F, s, k, T3) { const p = (STAND[w.stance || 'hang'] || STAND.hang)(i, w.m, s, clamp((42 - o.psi) / 26)), v = p ? smooth(clamp(o.free[i])) * (w.stance === 'strap' ? smooth(clamp((o.psi - 8) / 28)) : 1) : 0; (q.st = q.st || [])[i] = v; if (v < .001) return; const t = T3(p[0], p[1], p[2]); [a.el, a.wr] = ik2(a.sh, at3(a.wr, t, v), U, F, at3(sub(a.el, at3(a.sh, a.wr, .5)), p[3], v)); q.hand[i] = HL.mixH(q.hand[i], p[4], v); q.turn[i] = lerp(q.turn[i], p[5], v); q.flex[i] = lerp(q.flex[i], p[6], v); }
// something to sit on, drawn where a person sits down
function stump(x, z, h, r, K) { sc = 60000 + Math.round(x * 40) * 50; call = 0; ids = 9000; const gx = x, gy = z; X.save(); X.translate(gx, gy); X.scale(K, K); const s = -h * cT * SC, w = r; form([[-w * 1.12, 6], [-w * .96, s / 2], [-w, s, 1], [w, s, 1], [w * .97, s / 2], [w * 1.16, 8], [40, 34], [-60, 32]], { c: '#7a5a43', s: '#4b3533', l: '#a98058', w: 4, grain: 0 }); form(Array.from({ length: 14 }, (_, i) => [w * Math.cos(i * TAU / 14), s + 34 * Math.sin(i * TAU / 14)]), { c: '#d2ab78', s: '#b08a60', l: '#ecd0a0', w: 3.6, grain: 0 }); for (const k of [.68, .4, .16]) ink(Array.from({ length: 13 }, (_, i) => [-4 + w * k * Math.cos(i * TAU / 12), s + 1 + 34 * k * Math.sin(i * TAU / 12)]), 2.4, '#9a7350', { t0: .6, t1: .6, wob: .5 }); X.restore(); }
function toQ(o, w, lag) { if (o.q) return o.q; const m = w.m, k = m.k, off = p => [p[0], p[1] - o.wy, p[2]], E = o.ease || 0, wl = w.lean === undefined ? (w.name.length % 2) : w.lean, ws = wl ? -1 : 1, hy = o.root[1] - o.wy, sway = (p, u) => { u = clamp(u, 0, 1.2); const z = ws * k * E * lerp(.036, .010, u); return [p[0], p[1] + p[2] / (.1 * k) * ws * k * E * lerp(.009, -.011, u), p[2] + z + o.side]; }, T3 = (u, f, s) => sway(off(o.T(u / .455, f, s)), u / .455), wd = .008 * k * (1 + .35 * (m.W - .12));
  const q = { P: { x: o.root[0], y: o.root[1] - o.wy, z: 0 }, T3, lift: o.out, lag, head: add(off(o.headC), [0, 0, ws * .014 * k * E + o.side * .7]), legs: o.legs.map((l, i) => { const z = (i ? -1 : 1) * wd; const fre = i !== wl, dz = z + (fre ? (i ? -1 : 1) * .016 * k : -(i ? -1 : 1) * .006 * k), hip = sway(off(l.hip), 0), ank = off([l.ank[0], l.ank[1], l.ank[2] + dz]), k0 = off([l.knee[0], l.knee[1], l.knee[2] + z * .5]), T0 = Math.hypot(...sub(l.knee, l.hip)), S0 = Math.hypot(...sub(l.ank, l.knee)), pl = sub(k0, at3(off(l.hip), off(l.ank), .5)); return { hip, knee: E > .002 || fre || o.side ? ik2(hip, ank, T0, S0, [Math.max(.02, pl[0]), 0, pl[2] + (fre ? (i ? -1 : 1) * .01 * E : 0)])[0] : k0, ank, foot: { ...l.foot, y: l.foot.y - o.wy, z: l.foot.z + dz, out: fre ? 11 : 0 } }; }), arms: o.arms.map(a => { const h = off(a.sh), g = sub(sway(h, 1), h); return { sh: add(h, g), el: add(off(a.el), g), wr: add(off(a.wr), g) }; }), hand: o.arms.map(a => a.hand || HL.H3.relax), turn: o.arms.map(a => a.turn), flex: o.arms.map(a => a.dev) };
  q.arms.forEach((a, i) => { const v = o.out[i], s = i ? -1 : 1, U = Math.hypot(...sub(a.el, a.sh)), F = Math.hypot(...sub(a.wr, a.el)); { const g = clamp(((a.sh[1] - a.el[1]) / U - .8) / .15) * clamp(((a.el[1] - a.wr[1]) / F - .6) / .25), f = 1 - g * (.62 - .42 * m.belly), n = [a.el[0], a.el[1], a.sh[2] + (a.el[2] - a.sh[2]) * f], w1 = [a.wr[0], a.wr[1], n[2] + lerp(a.wr[2] - a.el[2], s * .012 * k, g)]; a.el = at3(a.sh, n, U / Math.hypot(...sub(n, a.sh))); a.wr = at3(a.el, add(a.el, sub(w1, n)), F / Math.hypot(...sub(w1, n))); }
    if (v > .001) { const g = s * (i ? .5 : 1.25) * v, c = Math.cos(g), n = Math.sin(g), rt = p => { const x = p[0] - a.sh[0], z = p[2] - a.sh[2]; return [a.sh[0] + x * c - z * n, p[1], a.sh[2] + x * n + z * c]; }; a.el = rt(a.el); a.wr = rt(a.wr); q.turn[i] = lerp(q.turn[i], 95, v); q.flex[i] *= 1 - v * .6; }
    const wv = smooth(clamp(o.wave[i])), dn = smooth(clamp(o.down[i])); if (dn > .001) { const h = add(a.sh, [.045 * k, -(U + F) * .985, s * .03 * k]); [a.el, a.wr] = ik2(a.sh, at3(a.wr, h, dn), U, F, at3(sub(a.el, at3(a.sh, a.wr, .5)), [-.6, -.1, s * .5], dn)); q.turn[i] = lerp(q.turn[i], 10, dn); q.flex[i] = lerp(q.flex[i], 4, dn); q.hand[i] = HL.mixH(q.hand[i], LOOSE, dn); } if (wv > .001) { const sw = Math.sin(o.ti * 2 * Math.PI * 1.7) * smooth(clamp(wv * 2 - 1)), t = add(a.sh, [.05 * k, (.02 - .012 * sw * sw) * k, s * k * (.28 + .05 * sw)]); [a.el, a.wr] = ik2(a.sh, add(at3(a.wr, t, wv), [-.05 * k * Math.sin(Math.PI * wv), 0, s * .20 * k * Math.sin(Math.PI * wv)]), U, F, at3(sub(a.el, at3(a.sh, a.wr, .5)), [-.12, -1, s * .35], wv)); q.turn[i] = lerp(q.turn[i], 95, wv); q.flex[i] = lerp(q.flex[i], 0, wv); q.hand[i] = HL.mixH(LOOSE, OPEN, clamp(wv * 1.5 - .4)); }
    { const hang = clamp((-(a.wr[1] - a.sh[1]) / (U + F) - .45) / .25) * (1 - v) * (1 - wv) * (1 - (o.rest || 0)), go1 = hang * (1 - E); if (go1 > .001) { const f = 1 - .2 * go1, e1 = sub(a.el, a.sh), e2 = sub(a.wr, a.el), n1 = [e1[0] * f, e1[1], e1[2]], n2 = [e2[0] * f + .05 * k * go1, e2[1], e2[2]]; a.el = add(a.sh, n1.map(x => x * U / Math.hypot(...n1))); a.wr = add(a.el, n2.map(x => x * F / Math.hypot(...n2))); } if (hang > .001) { q.hand[i] = HL.mixH(q.hand[i], LOOSE, hang); q.turn[i] = lerp(q.turn[i], 10, hang); } }
    stance(q, o, w, i, a, U, F, s, k, T3);
    if (o.rest > .001) { const l = q.legs[i], d = nrm(sub(l.knee, l.hip)), T = add(add(at3(l.hip, l.knee, i ? .70 : .58), [0, .098 * m.LT, 0]), [0, 0, s * .01]), t = at3(a.wr, T, o.rest); [a.el, a.wr] = ik2(a.sh, t, U, F, at3(sub(a.el, at3(a.sh, a.wr, .5)), [-.25, -.35, s * .5], o.rest)); q.turn[i] = lerp(q.turn[i], 70, o.rest); const f = nrm(sub(a.wr, a.el)); q.flex[i] = lerp(q.flex[i], clamp((Math.asin(d[1]) - Math.asin(f[1])) / D2 - 6, -60, 60), o.rest); q.hand[i] = HL.mixH(q.hand[i], HL.H3.relax, o.rest); } });
  // running away: an arm that swings back passes beside the hips, it does not cross behind them
  if (o.psi < 0) q.arms.forEach((a, i) => { const U = Math.hypot(...sub(a.el, a.sh)), F = Math.hypot(...sub(a.wr, a.el)), run = clamp(-o.psi / 30) * smooth(clamp(o.spd / .25)) * smooth(clamp((.94 - Math.hypot(...sub(a.wr, a.sh)) / (U + F)) / .10)) * clamp((a.sh[1] - a.wr[1]) / (.1 * k)); if (run > .001) { q.turn[i] = lerp(q.turn[i], -105, run * clamp((a.sh[0] - a.wr[0] + .10 * k) / (.12 * k))); q.flex[i] *= 1 - run; q.hand[i] = HL.mixH(q.hand[i], HL.H3.fist, run * .8); } const s = i ? -1 : 1, v = clamp(-o.psi / 30) * smooth(clamp((a.sh[1] - a.wr[1] - .22 * k) / (.14 * k))) * run, z = s * (m.prof(.10).b + .075 * k); if (v < .001 || s * (z - a.wr[2]) <= 0) return; [a.el, a.wr] = ik2(a.sh, [a.wr[0], a.wr[1], lerp(a.wr[2], z, v)], U, F, add(sub(a.el, at3(a.sh, a.wr, .5)), [0, 0, s * .05 * k * v])); });
  const dep = p => p[0] * sP + p[2] * cP, hd = dep(q.head); q.arms.forEach((a, i) => { q['over' + i] = a.wr[1] > T3(w.wear.shawl ? .12 : .28, 0, 0)[1] && dep(a.wr) > hd - .02; if (i && (w.stance === 'strap' || w.stance === 'belt' || w.stance === 'clasp') && q.st[i] > .3) q.over1 = o.psi > 28 && o.psi < 69 ? 2 : 0; });  if (o.hop) q.legs.forEach((l, i) => { const z = m.dims.ank + .014 * k * o.hop[i] - l.ank[1]; if (Math.abs(z) < .0005 && !o.yaw) return; l.ank = [l.ank[0], l.ank[1] + z, l.ank[2]]; l.foot = { ...l.foot, y: l.foot.y + z, th: 0 }; const T0 = Math.hypot(...sub(l.knee, l.hip)), S0 = m.dims.shin; let pole = [1, 0, 0]; if (o.yaw) { const a = o.yaw[i] * D2, c = Math.cos(a), s = Math.sin(a), rt = (x, z) => [q.P.x + (x - q.P.x) * c - z * s, (x - q.P.x) * s + z * c], n1 = rt(l.ank[0], l.ank[2]), n2 = rt(l.foot.x, l.foot.z); l.ank = [n1[0], l.ank[1], n1[1]]; l.foot = { ...l.foot, x: n2[0], z: n2[1], out: (l.foot.out || 0) + o.yaw[i] * (i ? -1 : 1) }; pole = [Math.cos(a * .6), 0, Math.sin(a * .6)]; } l.knee = ik2(l.hip, l.ank, T0, S0, pole)[0]; });
  // running: the hand in front of the body is hidden from behind, the hand behind it from the front
  const RUN = i => o.stride && o.stride.w > .12 && o.stride.run > .3 && o.stride.free[i] > .6; if (o.psi > 72 && (RUN(0) || RUN(1))) q.gone = [0, 1].map(i => RUN(i) && o.stride.arms[i] < -.1);
  // from behind: is the lower arm hidden by the body or the head?
  if (o.psi < 0) { const a = o.psi * D2, c = Math.cos(a), s = Math.sin(a), sx = p => p[0] * c - p[2] * s, dz = p => p[0] * s + p[2] * c; q.hid = q.arms.map((r, i) => { const u = clamp((r.wr[1] - q.P.y) / (q.head[1] - q.P.y), -.3, 1), b = [lerp(q.P.x, q.head[0], u), 0, lerp(0, q.head[2], u)]; if (RUN(i)) return o.stride.arms[i] > -.6; return dz(r.wr) < dz(b) - lerp(.10, .03, clamp(u * 3)) * k && Math.abs(sx(r.wr) - sx(b)) < lerp(.20 * m.wf, .15, u) * k; }); }
  return o.q = q; }

// ---- src/painted/8-check.js ----
// Checks a painted person. Every mistake is named, with the words or numbers that are allowed.
const check = (() => {
const hexOk = v => /^#[0-9a-f]{6}$/i.test(v);
const HS = ['swept', 'puffs', 'bun', 'bald', 'crop', 'curly', 'bob', 'long', 'braid', 'ponytail', 'locs', 'messy'], HATS = ['beanie', 'flatcap', 'straw', 'headwrap'];
const col = v => hexOk(v) ? '' : 'must be a colour like "#a34a27"', num = (a, b) => v => typeof v === 'number' && v >= a && v <= b ? '' : `must be a number from ${a} to ${b}`, one = (...o) => v => o.includes(v) ? '' : 'must be one of: ' + o.join(', '), yes = v => typeof v === 'boolean' ? '' : 'must be true or false', opt = f => Object.assign(v => f(v), { opt: 1 }), any = opt(() => '');
const C = opt(col), N = (a, b) => opt(num(a, b)), O = (...o) => opt(one(...o)), Y = opt(yes), S = (o, need) => Object.assign(o, { need });
const SCHEMA = { name: v => /^[a-z][a-z0-9]*$/.test(v) ? '' : 'must be lower-case letters', note: any, lean: O(0, 1), stance: O('hang', 'strap', 'belt', 'hip', 'clasp'), body: S({ age: one('child', 'teen', 'adult', 'old'), height: num(.9, 2.05), weight: num(0, 1), belly: N(0, 1), hunch: N(0, .2), head: N(.9, 1.25), legs: N(.94, 1.06), hands: N(.9, 1.12), feet: N(.9, 1.12) }), manner: { energy: num(0, 1), weight: num(0, 1) }, skin: col,
  face: { cheek: N(.88, 1.15), jaw: N(.85, 1.2), chin: N(.8, 1.2), chinW: N(.75, 1.2), temple: N(.92, 1.1), fore: N(.95, 1.2), crown: N(.95, 1.15), blush: N(0, 1.6), lines: N(0, 1), freckles: Y, gap: Y, lips: C, beard: C, beardCut: O('full', 'long', 'moustache', 'stubble'), glasses: C, earring: C, bindi: C, eyes: { color: O('green', 'brown', 'blue', 'grey'), size: N(.82, 1.25), y: N(-4, 10), gap: N(-3, 4), lid: N(0, .3), lashes: Y }, nose: { w: N(.75, 1.55), l: N(.6, 1.2), y: N(-3, 6), red: Y }, mouth: { w: N(.8, 1.15), y: N(-3, 5) }, brow: { t: N(.5, 1.5), y: N(-4, 5) } },
  hair: { style: one(...HS), color: col, streak: C, ties: C, part: C, size: N(.85, 1.35), hat: S({ style: O(...HATS), color: C, band: C }, 0) },
  wear: { shirt: { color: col, sleeves: one('short', 'rolled', 'long'), collar: O('round', 'open'), stripes: C, knit: Y, pattern: C }, trousers: { color: C, length: O('knee', 'long') }, skirt: { color: C, length: N(.5, 1.85), wide: N(.8, 1.3), bodice: Y, trim: C, dots: C, bands: any, laces: Y, hem: O('torn') }, coat: { color: C, length: N(0, 1.6), sleeveless: Y, sleeves: O('rolled', 'long'), closed: Y, buttons: C, trim: C, pockets: Y, flare: N(.9, 1.4), lapel: opt(v => v === false || hexOk(v) ? '' : 'must be false or a colour') }, apron: { color: C, length: N(.6, 1.3), pocket: Y }, shawl: { color: C, trim: C }, drape: { color: C, trim: C }, socks: { color: C, length: N(.2, 1) }, shoes: { style: one('boot', 'shoe'), color: col }, bib: Y, wraps: C, belt: C, buckle: O('compass'), strap: C, bag: opt(v => v === true || hexOk(v) ? '' : 'must be true or a colour'), bagSize: N(.8, 1.8), bracer: C, map: Y, cloak: C, cowl: C, sash: C, tie: C, hood: C } };
const walk = (o, s, at, bad) => { for (const k in o) { if (!(k in s) || k === 'need') { bad.push(`${at}.${k} is not a known word. Known here: ${Object.keys(s).filter(x => x !== 'need').join(', ')}`); continue; } if (typeof s[k] === 'function') { const e = s[k](o[k]); if (e) bad.push(`${at}.${k} = ${JSON.stringify(o[k])}: ${e}`); } else if (!o[k] || typeof o[k] !== 'object') bad.push(`${at}.${k} must be { ... } with: ${Object.keys(s[k]).join(', ')}`); else walk(o[k], s[k], at + '.' + k, bad); } for (const k in s) if (typeof s[k] === 'function' && !s[k].opt && !(k in o)) bad.push(`${at}.${k} is missing: it ${s[k](undefined)}`); };
function check(o) {
  const bad = []; if (!o || typeof o !== 'object' || Array.isArray(o)) return ['a person must be { "name": ..., "body": ..., ... }'];
  const n = typeof o.name === 'string' && o.name ? o.name : 'person'; for (const k of ['body', 'manner', 'face', 'hair', 'wear']) if (!o[k] || typeof o[k] !== 'object') bad.push(`${n}.${k} is missing`); if (bad.length) return bad;
  const c = o.wear; if (!c.shirt) bad.push(`${n}.wear.shirt is missing`); if (!c.shoes) bad.push(`${n}.wear.shoes is missing`); if (!c.trousers && !c.skirt) bad.push(`${n}.wear needs trousers or a skirt`); if (c.bib && !c.skirt) bad.push(`${n}.wear.bib needs a skirt`); if ([c.cowl, c.shawl, c.hood].filter(Boolean).length > 1) bad.push(`${n}.wear: use only one of cowl, shawl, hood`); if (c.bag && !c.strap) bad.push(`${n}.wear.bag needs a strap`);
  walk(o, SCHEMA, n, bad); return bad; }
return check; })();

// ---- src/painted/9-api.js ----
// The public part: CharPainted.film(script) solves a .char script with painted people, draw(canvas, t) paints one moment.
const PEOPLE = {}, METRE = 300, SCALE = 98.58;   // in a painted script 300 stage units are one metre
const clone = o => JSON.parse(JSON.stringify(o));
function add_(w) { const bad = check(w); if (bad.length) throw Error(bad.join('\n')); PEOPLE[w.name] = clone(w); return w.name; }

// Every actor gets a copy of their person, so one person can play two parts and nothing is shared between films.
function cast(script, own_, notes) {
  const lines = String(script).replace(/\r\n?/g, '\n').split('\n'), who = {}, skins = {}; let stage = -1, head = -1;
  lines.forEach((l, i) => {
    if (/^\s*film\b/.test(l) && head < 0) head = i;
    if (/^\s*stage\b/.test(l)) stage = i;
    const m = /^(\s*actor\s+)([A-Za-z][\w-]*)(\s*=\s*)(?:skin|painted)\s+([\w-]+)(.*)$/.exec(l); if (!m) { if (/^\s*actor\b/.test(l)) { notes.push(`line ${i + 1}: write "actor Name = painted person at 300"`); lines[i] = ''; } return; }
    const src = own_[m[4]] || PEOPLE[m[4]]; if (!src) { notes.push(`line ${i + 1}: there is no painted person "${m[4]}". People: ${Object.keys({ ...PEOPLE, ...own_ }).join(', ')}`); lines[i] = ''; return; }
    const bad = check(src); if (bad.length) { notes.push(...bad.map(b => `line ${i + 1}: ${b}`)); lines[i] = ''; return; }
    const id = 'painted_' + m[2], w = clone(src); if (w.lean === undefined) w.lean = src.name.length % 2; w.name = id; who[id] = Object.assign(person(w), { actor: m[2], from: src.name }); skins[id] = skinFor(who[id]);
    lines[i] = `${m[1]}${m[2]}${m[3]}skin ${id}${m[5]}`; });
  const line = `stage width=12000 ground=1000 scale=${SCALE}`; if (stage >= 0) lines[stage] = line; else if (head >= 0) lines[head] += '\n' + line; else notes.push('line 1: start with: film "Name" 8s');
  return { text: lines.join('\n'), who, skins, shift: stage < 0 ? head + 1 : Infinity };
}

// the solving runs with our own set of actions, then the page's set is put back
function withActs(f) { const g = globalThis, had = g.CharActions; g.CharActions = Object.assign({}, ACTS, had); try { return f(); } finally { if (had) g.CharActions = had; else delete g.CharActions; } }
const film = (script, o) => withActs(() => makeFilm(script, o || {}));
function makeFilm(script, o) {
  const notes = [], c = cast(script, o.people || {}, notes), W = o.width || 1920, H = o.height || 1080; let run = null, C = [];
  if (Object.keys(c.who).length) { try { run = CharStage.compile(c.text, { skins: c.skins, props: {}, sets: {}, puppets: {} }, {}); } catch (e) { notes.push(e.message); } } else if (!notes.length) notes.push('there is nobody in this film: add a line like "actor Meera = painted meera at 300"');
  if (run) { for (const d of run.diagnostics || []) { const m = d.message || String(d); if (/set line/.test(m)) continue; const n = d.line ? (d.line > c.shift ? d.line - 1 : d.line) : 0; notes.push((n ? `line ${n}: ` : '') + m.replace(/painted_/g, '')); } if (run.duration > 0) C = solve(run, c.who); }
  // where everybody is on the page: metres from the left actor, then a view that keeps all of them in the frame
  for (const p of C) p.x0 = p.T[0].wx; const px = (p, r) => p.x0 + r.gx, xs = C.flatMap(p => p.T.filter((_, i) => !(i % 15)).map(r => px(p, r))), lo = Math.min(...xs), hi = Math.max(...xs), tall = Math.max(1, ...C.map(p => p.who.m.H)), V = o.view || {}, lead = o.follow && C.find(p => p.who.actor === o.follow), zoom = V.zoom || Math.min(H * .78 / tall, W * .92 / ((lead ? 0 : hi - lo) + 1.3)), at0 = V.at === undefined ? (lo + hi) / 2 : V.at / METRE, back = o.background === undefined ? 'hills' : o.background, feet = V.ground === undefined ? H * (back !== 'hills' && tall * zoom < H * .7 ? .5 + tall * zoom / H / 2 + .02 : .9) : V.ground, K = zoom / SC;
  // a tree stump under everybody who sits on something: sit(on=130) is a seat 43 cm high (seats: false leaves it out)
  const seats = o.seats === false ? [] : C.filter(p => new RegExp('\\b' + p.who.actor + '\\s*:.*\\bsit\\(\\s*on\\s*=').test(c.text)).flatMap(p => { const L = []; let i = 0; while (i < p.T.length) { if (p.T[i].rest < .5) { i++; continue; } let j = i; while (j < p.T.length && p.T[j].rest >= .5) j++; const m = p.T.slice(i, j).reduce((a, b) => b.rest > a.rest ? b : a), last = L[L.length - 1], s = { x: px(p, m) + m.facing * m.root[0] * Math.cos(m.psi * D), h: m.root[1] - m.wy - .095 * p.who.m.k, r: 175 * p.who.m.k, p }; if (s.h > .18 && (!last || Math.abs(last.x - s.x) > .2)) L.push(s); i = j; } return L; });
  let memo = {}, key = {}, used = {}, primed = false; 
  function paint(ctx, t, s, between) {
    const keep = [X, CV, A, MEMO, KEY, USED, BETWEEN]; BETWEEN = !!between; X = own(ctx); CV = ctx.canvas; MEMO = memo; KEY = key; USED = used; PAL = null;
    try {
      X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, CV.width, CV.height); X.setTransform(s, 0, 0, s, 0, 0);
      const near = u => px(lead, lead.row(u)), cam = o.camera ? o.camera(t) : lead ? { x: W / 2 + ([-.4, -.2, 0, .2, .4].reduce((a, d) => a + near(t + d), 0) / 5 - at0) * zoom, y: H / 2, z: 1 } : null; view(50);
      if (back === 'hills') { if (!strips.far) { PATH = 4000; world(); X = ctx; } X.fillStyle = '#f1e3c4'; X.fillRect(0, 0, W, H); } else if (back !== 'none') { X.fillStyle = back === 'paper' ? '#f1e3c4' : back; X.fillRect(0, 0, W, H); }
      if (back === 'hills') { const b = H / 1080, g = feet / b - 985, w = W / b, shift = cam ? (cam.x - W / 2) / b : 0;   // the far hills hardly move with the camera, the bushes at half speed
        X.save(); X.scale(b, b); X.drawImage(strips.far, 0, -400 + g, Math.max(w, 1200), 1700); for (let x = 60 - MID - ((shift / 2) % MID + MID) % MID; x < w; x += MID) X.drawImage(strips.mid, x, 560 + g, MID, 500); X.restore(); }
      if (cam) { X.translate(W / 2, H / 2); X.scale(cam.z || 1, cam.z || 1); X.translate(-cam.x, -cam.y); }
      if (back === 'hills') { const b = H / 1080, w = Math.round(PATH); X.save(); X.scale(b, b); const from = (cam ? cam.x - W / (cam.z || 1) / 2 : 0) / b, to = (cam ? cam.x + W / (cam.z || 1) / 2 : W) / b; for (let x = -300 + w * Math.floor((from + 300) / w); x < to; x += w) X.drawImage(strips.path, x, 860 + feet / b - 985, w + 1, 570); X.restore(); }
      const turned = q => q.p.row(t).psi < 0;   // somebody who sits with their back to us: the seat hides the legs, so it is painted after them
      for (const q of seats) if (!turned(q)) stump(W / 2 + (q.x - at0) * zoom, feet - 6 * K / .56, q.h, q.r, K);
      C.map((p, i) => { const r = p.row(t); return { p, r, x: W / 2 + (px(p, r) - at0) * zoom, y: feet + r.gy * zoom + (i % 2) * 12 * K / .56 }; }).sort((a, b) => a.y - b.y).forEach(({ p, r, x, y }) => {
        const m = 350 * K / .5; if (!cam && (x < -m || x > W + m)) return; A = p; seed = 7; view(r.psi); const mine = seats.filter(q => q.p === p && turned(q)), M = mine.length && X.getTransform(); p.seat = M ? () => { const old = [sc, call, ids, PAL]; X.save(); X.setTransform(M); for (const q of mine) stump(W / 2 + (q.x - at0) * zoom, feet - 6 * K / .56, q.h, q.r, K); X.restore(); [sc, call, ids, PAL] = old; } : null; X.save(); X.translate(x, y); X.scale(K * r.gs * (r.facing < 0 ? -1 : 1), K * r.gs); X.translate(-600, -GY); figure(Math.min(t, p.dur)); X.restore(); });
    } finally { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; PAL = null; [X, CV, A, MEMO, KEY, USED, BETWEEN] = keep; }
  }
  return { duration: run ? run.duration : 0, problems: notes, width: W, height: H, people: C.map(p => ({ actor: p.who.actor, person: p.who.from })),
    // paints the moment t (seconds). target: a canvas (it is sized for you) or a 2D context. scale 2 paints at double size.
    // between: for motion blur (tools/blur.cjs), also show the movement between two of the 60 solved poses a second
    draw(target, t, scale, between) { const cv = target.getContext ? target : target.canvas, s = scale || 1; if (target.getContext) { const w = Math.round(W * s), h = Math.round(H * s); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } } const ctx = target.getContext ? target.getContext('2d') : target;
      // the first look at a pose fixes how many points an edge has: take that look in the same order every time, so a frame is the same however you reach it
      if (!primed) { primed = true; const c0 = document.createElement('canvas'); c0.width = c0.height = 8; for (let i = 0, d = run ? run.duration : 0, n = Math.min(16, Math.ceil(d)); i <= n; i++) paint(c0.getContext('2d'), d * i / (n || 1), 8 / W); } paint(ctx, Math.max(0, Math.min(t, run ? run.duration : 0)), s, between); return cv; },
    // the solved joints of one actor in metres, for tests and for tools that want to attach something
    joints(actor, t) { const p = C.find(q => q.who.actor === actor); if (!p) return null; const q = p.pose(t), r = p.row(t); return { x: px(p, r), turn: r.psi, scale: r.gs, rise: r.gy, head: q.head, legs: q.legs.map(l => ({ hip: l.hip, knee: l.knee, ankle: l.ank })), arms: q.arms.map(a => ({ shoulder: a.sh, elbow: a.el, wrist: a.wr })), size: { height: p.who.m.H, head: p.who.m.hs } }; } };
}

for (const w of [
{"name":"amara","note":"a healer in a purple dress and orange headwrap","stance":"clasp","lean":0,"body":{"age":"adult","height":1.74,"weight":0.45},"manner":{"energy":0.4,"weight":0.6},"skin":"#6b4030","face":{"cheek":1.08,"jaw":1.02,"chinW":1.05,"earring":"#e2b03c","eyes":{"color":"brown","size":1.04,"lashes":true},"nose":{"w":1.25,"l":0.95},"mouth":{"w":1.08},"lips":"#8d3a35","lines":0.25},"hair":{"style":"curly","color":"#1d1416","size":0.9,"hat":{"style":"headwrap","color":"#d2662c","band":"#f0c65a"}},"wear":{"shirt":{"color":"#5a2f6b","sleeves":"long"},"skirt":{"color":"#5a2f6b","length":1.75,"bodice":true,"bands":[[0.7,"#f0c65a",14],[0.78,"#d2662c",10],[0.9,"#f0c65a",14]]},"sash":"#d2662c","shoes":{"style":"shoe","color":"#4a3028"}}},
{"name":"amos","note":"an old farmer of 70, thin, weathered, kind and stubborn","stance":"belt","body":{"age":"old","height":1.76,"weight":0.14,"hunch":0.08,"hands":1.07},"manner":{"energy":0.25,"weight":0.6},"skin":"#b0714a","face":{"cheek":0.89,"jaw":1.08,"chin":1.15,"chinW":1.12,"temple":0.93,"fore":1.08,"lines":1,"eyes":{"color":"blue","size":0.84,"lid":0.2,"gap":-1},"nose":{"w":1.2,"l":1.2,"y":2,"red":true},"mouth":{"w":0.95,"y":2},"brow":{"t":1.45,"y":3},"beard":"#d8d0c6","beardCut":"moustache"},"hair":{"style":"crop","color":"#cfc6bc","hat":{"style":"straw","color":"#d2ae62","band":"#7a4a2e"}},"wear":{"shirt":{"color":"#cdbb98","sleeves":"rolled"},"coat":{"color":"#5f6b45","length":0,"sleeveless":true,"buttons":"#3f2f26"},"trousers":{"color":"#6e5440","length":"long"},"belt":"#3f2a22","shoes":{"style":"boot","color":"#40302a"}}},
{"name":"bram","note":"a big baker with a ginger beard","body":{"age":"adult","height":1.84,"weight":0.85,"belly":0.8,"head":1.13},"manner":{"energy":0.4,"weight":0.85},"skin":"#dc9b76","face":{"cheek":1.1,"jaw":1.12,"chin":1,"chinW":1.12,"temple":1.07,"fore":1.17,"blush":1.5,"eyes":{"color":"blue","size":0.86,"y":0},"nose":{"w":1.5,"l":1.08,"y":2,"red":true},"mouth":{"w":1.02,"y":2},"brow":{"t":1.35,"y":2},"beard":"#b0522a","lines":0.35,"crown":1.12},"hair":{"style":"bald","color":"#a34a27"},"wear":{"shirt":{"color":"#5b7f98","sleeves":"rolled","collar":"open"},"trousers":{"color":"#4b4148","length":"long"},"shoes":{"style":"boot","color":"#4d3a34"},"apron":{"color":"#a8764a","length":0.95,"pocket":true}}},
{"name":"emil","note":"an old clockmaker with a long white beard","stance":"clasp","lean":1,"body":{"age":"old","height":1.68,"weight":0.26,"hunch":0.1},"manner":{"energy":0.25,"weight":0.4},"skin":"#e0a885","face":{"beard":"#e4ded6","beardCut":"long","lines":1,"glasses":"#3a2c2a","eyes":{"color":"blue","size":0.9,"lid":0.14},"nose":{"w":1.15,"l":1.12},"brow":{"t":1.4},"blush":0.9},"hair":{"style":"crop","color":"#dcd6cf","hat":{"style":"flatcap","color":"#6f6a52"}},"wear":{"shirt":{"color":"#e8dcc0","sleeves":"long","collar":"open"},"coat":{"color":"#5a4636","length":0,"sleeveless":true,"buttons":"#d0a24a"},"trousers":{"color":"#4a5048","length":"long"},"shoes":{"style":"shoe","color":"#3f2c28"}}},
{"name":"finn","note":"a lighthouse keeper in a yellow coat","stance":"hang","lean":0,"body":{"age":"adult","height":1.8,"weight":0.5,"belly":0.3},"manner":{"energy":0.35,"weight":0.75},"skin":"#e3a57e","face":{"cheek":1.06,"jaw":1.1,"lines":0.55,"beard":"#8d8378","beardCut":"full","eyes":{"color":"blue","size":0.92},"nose":{"w":1.35,"red":true},"brow":{"t":1.4}},"hair":{"style":"crop","color":"#8d8378","hat":{"style":"beanie","color":"#b5432c"}},"wear":{"shirt":{"color":"#2f4a5c","sleeves":"long","knit":true},"coat":{"color":"#d9a02e","length":1,"pockets":true,"buttons":"#3a2c2a"},"trousers":{"color":"#4a4a52","length":"long"},"shoes":{"style":"boot","color":"#2f4038"}}},
{"name":"kofi","note":"a young musician, tall and easy-going","stance":"hip","lean":1,"body":{"age":"adult","height":1.86,"weight":0.18,"legs":1.03},"manner":{"energy":0.6,"weight":0.3},"skin":"#77493a","face":{"cheek":0.95,"jaw":0.95,"chin":1.08,"beard":"#1d1416","beardCut":"stubble","eyes":{"color":"brown","size":0.98,"lid":0.08},"nose":{"w":1.3},"mouth":{"w":1.08},"brow":{"t":1.2},"lips":"#8a4a42"},"hair":{"style":"locs","color":"#2a1a1b"},"wear":{"shirt":{"color":"#e3cfa4","sleeves":"rolled","collar":"open"},"coat":{"color":"#b5532f","length":0,"sleeveless":true,"trim":"#f0c65a","lapel":false},"trousers":{"color":"#39465c","length":"long"},"belt":"#5a3a2a","shoes":{"style":"shoe","color":"#5a3a2c"}}},
{"name":"leo","note":"a boy of 8 who climbs every tree","lean":1,"body":{"age":"child","height":1.24,"weight":0.14,"head":1.12},"manner":{"energy":0.9,"weight":0.15},"skin":"#d99c6c","face":{"cheek":0.98,"jaw":0.95,"chin":0.86,"gap":true,"freckles":true,"eyes":{"color":"green","size":1.16,"y":8},"nose":{"w":0.88,"l":0.65,"y":4},"mouth":{"w":0.95,"y":2},"brow":{"t":0.9,"y":-2}},"hair":{"style":"messy","color":"#9a5a2a"},"wear":{"shirt":{"color":"#e6d8b4","sleeves":"short","stripes":"#c9503a"},"trousers":{"color":"#4f6a4a","length":"knee"},"socks":{"color":"#e8dcc0","length":0.4},"shoes":{"style":"shoe","color":"#7a4a30"}}},
{"name":"mara","note":"a ship captain in a long red coat","stance":"hip","lean":1,"body":{"age":"adult","height":1.76,"weight":0.24},"manner":{"energy":0.6,"weight":0.55},"skin":"#d99a72","face":{"cheek":0.98,"jaw":1.02,"chin":1.05,"chinW":0.95,"freckles":true,"eyes":{"color":"grey","lashes":true,"lid":0.06},"nose":{"l":1.08,"w":0.95},"lips":"#a8463f","brow":{"t":1.15},"lines":0.15},"hair":{"style":"ponytail","color":"#7a3a20","ties":"#2f3f63"},"wear":{"shirt":{"color":"#efe4cc","sleeves":"long","collar":"open"},"coat":{"color":"#7d2a34","length":1.35,"buttons":"#d9b45a","trim":"#d9b45a"},"sash":"#2c5a6a","trousers":{"color":"#3a3440","length":"long"},"shoes":{"style":"boot","color":"#3d2a28"}}},
{"name":"meera","note":"a teacher in a teal sari","stance":"clasp","lean":0,"body":{"age":"adult","height":1.63,"weight":0.28},"manner":{"energy":0.5,"weight":0.4},"skin":"#b87a50","face":{"cheek":1.03,"jaw":0.93,"chinW":0.88,"bindi":"#b3202c","earring":"#e2b03c","eyes":{"color":"brown","size":1.1,"lashes":true},"nose":{"w":0.92,"l":0.92},"lips":"#a63d3d","brow":{"t":1.15}},"hair":{"style":"braid","color":"#21161a","ties":"#e0a030"},"wear":{"shirt":{"color":"#c8553a","sleeves":"short"},"skirt":{"color":"#1f7a78","length":1.8,"trim":"#e2b03c"},"drape":{"color":"#1f7a78","trim":"#e2b03c"},"shoes":{"style":"shoe","color":"#7a4a33"}}},
{"name":"oda","note":"a woman of 72 who sells apples","stance":"clasp","body":{"age":"old","height":1.52,"weight":0.38,"belly":0.2,"hunch":0.12,"head":1.12},"manner":{"energy":0.35,"weight":0.55},"skin":"#cf9570","face":{"cheek":1,"jaw":1.04,"chin":0.95,"chinW":1,"temple":0.97,"lines":1,"eyes":{"color":"grey","size":0.94,"y":2,"lid":0.17},"nose":{"w":1.16,"l":1.12,"y":3},"mouth":{"w":0.92,"y":0},"brow":{"t":0.72,"y":0},"lips":"#a8514b"},"hair":{"style":"bun","color":"#d3cbc6"},"wear":{"shirt":{"color":"#8a6d84","sleeves":"long"},"skirt":{"color":"#574a68","length":1.74,"bodice":true,"trim":"#b79a6a"},"shoes":{"style":"shoe","color":"#4a3634"},"socks":{"color":"#7d6a6e","length":1},"shawl":{"color":"#c0862f","trim":"#7f3a34"}}},
{"name":"pip","note":"a girl of 7 with two hair puffs","body":{"age":"child","height":1.18,"weight":0.2,"head":1.12},"manner":{"energy":0.85,"weight":0.15},"skin":"#8a5236","face":{"cheek":1.08,"jaw":1,"chin":0.86,"chinW":1.05,"blush":1.3,"gap":true,"eyes":{"color":"brown","size":1.2,"y":9,"lashes":true},"nose":{"w":0.9,"l":0.62,"y":4},"mouth":{"w":0.86,"y":2},"brow":{"t":0.62,"y":2},"lips":"#a8503f"},"hair":{"style":"puffs","color":"#2b1a1c","ties":"#e0533a"},"wear":{"shirt":{"color":"#f0e4cc","stripes":"#5c8f96","sleeves":"short","collar":"round"},"skirt":{"color":"#dd9a2e","length":0.82,"trim":"#f3cf7a"},"bib":true,"socks":{"color":"#efe4d0","length":0.45},"shoes":{"style":"boot","color":"#b5402f"}}},
{"name":"raj","note":"a cheerful tea seller with a big moustache","stance":"hip","lean":0,"body":{"age":"adult","height":1.7,"weight":0.55,"belly":0.55},"manner":{"energy":0.6,"weight":0.6},"skin":"#a96c44","face":{"cheek":1.1,"jaw":1.1,"chin":0.92,"beard":"#2a1c1c","beardCut":"moustache","eyes":{"color":"brown","size":0.96},"nose":{"w":1.3,"l":1.05},"brow":{"t":1.4},"lines":0.35,"blush":1},"hair":{"style":"crop","color":"#2a1c1c"},"wear":{"shirt":{"color":"#ece2c8","sleeves":"rolled","collar":"open"},"apron":{"color":"#3f6f5c","length":1,"pocket":true},"trousers":{"color":"#6a4a3a","length":"long"},"shoes":{"style":"shoe","color":"#3f2a24"}}},
{"name":"rosa","note":"a dancer in a spotted dress","lean":1,"body":{"age":"adult","height":1.68,"weight":0.22},"manner":{"energy":0.85,"weight":0.25},"skin":"#a3683f","face":{"cheek":1.02,"jaw":0.9,"chin":0.95,"chinW":0.85,"earring":"#c9372c","eyes":{"color":"green","size":1.12,"lashes":true},"nose":{"w":1.02,"l":0.9},"mouth":{"w":1.1},"lips":"#b8342f","brow":{"t":1.1}},"hair":{"style":"curly","color":"#3a2018","size":1.28},"wear":{"shirt":{"color":"#c23b2e","sleeves":"short"},"skirt":{"color":"#c23b2e","length":1.2,"bodice":true,"dots":"#fbeccb","wide":1.15},"belt":"#3a2622","shoes":{"style":"shoe","color":"#3a2622"}}},
{"name":"suki","note":"a schoolgirl of 10, neat and curious","stance":"hang","lean":0,"body":{"age":"child","height":1.36,"weight":0.2,"head":1.1},"manner":{"energy":0.75,"weight":0.2},"skin":"#edbb94","face":{"cheek":1.05,"chin":0.88,"eyes":{"color":"brown","size":1.15,"y":7},"nose":{"w":0.8,"l":0.7,"y":3},"mouth":{"w":0.85,"y":2},"brow":{"t":0.7},"blush":1.2},"hair":{"style":"bob","color":"#241a22"},"wear":{"shirt":{"color":"#f2ecdf","sleeves":"long","collar":"round"},"tie":"#a3342f","coat":{"color":"#2f3f63","length":0.1,"buttons":"#d9b45a"},"skirt":{"color":"#7b2f3a","length":0.85,"bands":[[0.85,"#d9b45a",8]]},"socks":{"color":"#f2ecdf","length":0.7},"shoes":{"style":"shoe","color":"#2c2226"}}},
{"name":"tilda","note":"a cheerful postwoman of 35 who walks many miles a day","stance":"strap","body":{"age":"adult","height":1.68,"weight":0.62,"legs":1.04},"manner":{"energy":0.8,"weight":0.55},"skin":"#e0a885","face":{"cheek":1.1,"jaw":1.04,"chin":0.9,"chinW":1.1,"temple":1.04,"fore":1,"blush":1.3,"freckles":true,"gap":true,"eyes":{"color":"green","size":1.08,"gap":1,"lashes":true},"nose":{"w":0.95,"l":0.82,"y":1},"mouth":{"w":1.15,"y":1},"brow":{"t":0.85,"y":-2},"lips":"#b0524a","earring":"#d9b24c"},"hair":{"style":"braid","color":"#9a4a26","ties":"#b5432c","hat":{"style":"flatcap","color":"#2f4265","band":"#b5432c"}},"wear":{"shirt":{"color":"#a9bfd0","sleeves":"long"},"coat":{"color":"#2f4265","length":0.3,"closed":true,"lapel":"#3b5278","buttons":"#d9b24c","trim":"#b5432c","pockets":true},"trousers":{"color":"#27314a","length":"long"},"belt":"#b5432c","strap":"#6d432b","bag":"#8a5a32","shoes":{"style":"boot","color":"#3a2a28"}}},
{"name":"wren","note":"a young map-maker who travels on foot","stance":"strap","body":{"age":"teen","height":1.69,"weight":0.12},"manner":{"energy":0.6,"weight":0.35},"skin":"#c67a52","face":{"freckles":true,"eyes":{"color":"green"}},"hair":{"style":"swept","color":"#4a2520","streak":"#c98f56"},"wear":{"shirt":{"color":"#e3d3b0","sleeves":"rolled"},"skirt":{"color":"#3f6a5c","length":0.62,"hem":"torn","bodice":true,"laces":true},"trousers":{"color":"#4a3a35","length":"knee"},"wraps":"#a3947f","shoes":{"style":"boot","color":"#74482f"},"belt":"#5d3826","buckle":"compass","strap":"#6d432b","bracer":"#6d432b","bag":true,"map":true,"cloak":"#363743","cowl":"#b5432c"}}
]) add_(w);
const API = { film, check, add: add_, people: () => clone(PEOPLE), METRE };
root.CharPainted = API; if (typeof module === 'object' && module.exports) module.exports = API;
})(typeof globalThis !== 'undefined' ? globalThis : self);
