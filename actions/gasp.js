// actions/gasp.js - sharp startle: a small jolt back, knees give, both hands fly up in front of the open mouth, held, then slow release.
(function (g) { (g.CharActions = g.CharActions || {}).gasp = {
  channel: 'body', doc: 'a sharp startle: hands up, body back', face: 'scared', contact: true, anticipation: 0.3, settle: 1.3,
  keys: [
    { t: 0.12, lean: -7, bend: -5, head: 2, crouch: 0.08, chest: 1.06, handNear: ['chin', 0.3, -0.16], handFar: ['chin', 0.3, -0.24], hands: 'open', mouth: 'o' },
    { t: 0.22, lean: -8, head: 3, squash: [0.99, 1.02], handNear: ['chin', 0.3, -0.16], handFar: ['chin', 0.3, -0.24], hold: true },
    { t: 0.9, handNear: ['chin', 0.3, -0.16], handFar: ['chin', 0.3, -0.24], hold: true },
    { t: 1.3, lean: -4, crouch: 0.03, squash: [1, 1], mouth: null },
  ] }; })(typeof self !== 'undefined' ? self : this);
