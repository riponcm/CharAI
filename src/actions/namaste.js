// actions/namaste.js - palms together in front of the chest, a small bow of the head, hold = seconds the hands stay together.
(function (g) { (g.CharActions = g.CharActions || {}).namaste = {
  channel: 'arms', depth: { in: 1, palms: 1 }, doc: 'palms together at the chest with a small bow (deep = 0.5 a nod .. 2 a real bow)', args: { deep: 1 }, face: 'happy', release: 0.45,
  keys: [
    { t: 0.45, handNear: ['chest', 0.34, -0.02], handFar: ['chest', 0.34, -0.02], hands: 'flat' },
    { t: 0.85, handNear: ['chest', 0.34, 0.0], handFar: ['chest', 0.34, 0.0], lean: a => 9 * a.deep, head: a => 11 * a.deep },
    { t: 1.35, lean: a => 9 * a.deep, head: a => 11 * a.deep, hold: true },
    { t: 1.75, handNear: ['chest', 0.34, 0.0], handFar: ['chest', 0.34, 0.0], lean: 0, head: 0 },
  ] }; })(typeof self !== 'undefined' ? self : this);
