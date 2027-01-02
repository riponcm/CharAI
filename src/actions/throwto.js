// actions/throwto.js - a paired action with a prop (docs/PAIRS.md, docs/PROPS.md):
// A: throwto(with=B, prop=ball). A throws underarm at the key marked release; the prop flies on an arc;
// B reaches with both hands and catches it at the key marked catch.
(function (g) { (g.CharActions = g.CharActions || {}).throwto = {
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
  // two v2 people: an underarm swing with follow-through; the catcher watches it in, takes it with both hands and gives with the weight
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
