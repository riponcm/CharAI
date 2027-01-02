// actions/shove.js - a paired action (docs/PAIRS.md): A: shove(with=B). A playful two-handed shove to the
// chest; B staggers back. How far B goes grows with push (A's weight over B's): a child flies, a giant sways.
(function (g) {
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
  // two v2 people: both palms flat on the chest, the partner staggers back in real steps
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
