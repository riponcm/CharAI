// actions/give.js - a paired action with a prop (docs/PAIRS.md, docs/PROPS.md): A: give(with=B, prop=loaf).
// A holds the prop out, B's hand meets it, it changes hands at the keys marked give / take.
(function (g) { (g.CharActions = g.CharActions || {}).give = {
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
  // two v2 people: held out on an open palm, taken with the partner's hand, a small nod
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
