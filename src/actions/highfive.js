// actions/highfive.js - a paired action (docs/PAIRS.md): A: highfive(with=B). Both raise a hand, slap
// it against the other's above the head, swing down. A grown-up keeps the hand low for a child.
(function (g) { (g.CharActions = g.CharActions || {}).highfive = {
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
  // two v2 people: wind up, two flat right palms meet above the shorter one's head, both arms bounce back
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
