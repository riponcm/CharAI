// actions/hug.js - a paired action (docs/PAIRS.md): A: hug(with=B). Walk up, open the arms, arms round
// each other's back, a squeeze, let go. The taller kneels when the other is a child.
(function (g) {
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
  // two v2 people: heads side by side, faces open to the viewer; a grown-up gets down to a child's height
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
