// actions/pat.js - a paired action (docs/PAIRS.md): A: pat(with=B). Pat the partner on the shoulder three
// times; the partner nods. For a child the hand goes on the head.
(function (g) { (g.CharActions = g.CharActions || {}).pat = {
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
  // two v2 people: the hand lies on top of the shoulder, or on the crown of a child's head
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
