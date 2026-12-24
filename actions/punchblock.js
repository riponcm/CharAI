// actions/punchblock.js - a paired action (docs/PAIRS.md): A: punchblock(with=B). A play punch at the
// face; B's forearm meets the fist and B rocks back (more when lighter).
(function (g) {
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
      { t: 1.2, pose: 'stand', footNear: [0.12, 0, 0], hands: 'relaxed' },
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
  // two v2 people: a big wind-up, the forearm catches the fist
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
