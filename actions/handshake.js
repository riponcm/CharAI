// actions/handshake.js - a paired action (docs/PAIRS.md): A: handshake(with=B). Step up, hands meet
// halfway, three pumps, let go. A grown-up bends down to a child.
(function (g) { (g.CharActions = g.CharActions || {}).handshake = {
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
  // two v2 people: two right hands clasped in the middle, clear air between the faces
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
