(function (g) { (g.CharActions = g.CharActions || {}).tripfall = {
  channel: 'body', doc: 'trip forward and fall flat, staying down', face: 'scared', planted: 'none', end: 'hold', travel: 1.0, anticipation: 0,
  keys: [
    { t: 0.15, x: 0.1, lean: 18, footNear: [0.25, 0.12, -25], armNear: [50, 30, 0], armFar: [45, 30, 0], hands: 'open', mouth: 'o' },
    { t: 0.4, x: 0.4, lean: 50, crouch: 0.3, footNear: [0.3, 0.1, 0], armNear: [110, 10, 0], armFar: [105, 10, 0] },
    { t: 0.7, x: 0.8, lean: 85, crouch: 0.75, footNear: [-0.6, 0.22, 50], footFar: [-0.75, 0.15, 50], handNear: 'ground', handFar: 'ground' },
    { t: 0.95, x: 1.0, y: -0.36, lean: 87, crouch: 1, head: -24, footNear: [-0.93, 0.02, 62], footFar: [-0.97, 0.02, 62], handNear: ['ground', 0.2, 0], handFar: ['ground', 0.32, 0], mouth: null },
    { t: 1.05, x: 1.02, y: -0.33, lean: 85, crouch: 1, head: -20, footNear: [-0.93, 0.02, 62], footFar: [-0.97, 0.02, 62], handNear: ['ground', 0.2, 0], handFar: ['ground', 0.32, 0] },
    { t: 1.2, x: 1.02, y: -0.37, lean: 88, crouch: 1, head: -26, footNear: [-0.93, 0.02, 62], footFar: [-0.97, 0.02, 62], handNear: ['ground', 0.2, 0], handFar: ['ground', 0.32, 0], hold: true },
  ] }; })(typeof self !== 'undefined' ? self : this);
