// actions/punchfall.js - a paired action (docs/PAIRS.md): A: punchfall(with=B). A cartoon punch to the
// chest; B is knocked back off the feet and lands on the back, staying down. Lighter partners fly further.
(function (g) {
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
  // two v2 people: a cartoon wallop on the chest, the partner sails back and lands flat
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
