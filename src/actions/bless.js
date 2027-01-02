// actions/bless.js - the hand of blessing: the near hand raised beside the shoulder, palm to the viewer, fingers up. for = seconds it stays.
(function (g) { (g.CharActions = g.CharActions || {}).bless = {
  channel: 'arms', depth: { bless: 1 }, doc: 'bless: the near hand raised, palm to the viewer, held (for = seconds)', args: { for: 1.6 }, release: 0.5, loop: [0.75, 1.75],
  keys: [
    { t: 0.5, armNear: [62, 104, 0], hands: { near: 'open' }, head: 2 },
    { t: 0.75, armNear: [60, 106, 0], head: 4 },
    { t: 1.25, armNear: [60, 105, 0], head: 6 },
    { t: 1.75, armNear: [60, 106, 0], head: 4 },
  ] }; })(typeof self !== 'undefined' ? self : this);
