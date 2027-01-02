// actions/stumble.js - catch a toe, pitch forward, two quick recovering steps, a wobble. One foot is always down:
// every key places the pelvis and both feet, and a foot that two keys leave in the same place is planted between them.
(function (g) { (g.CharActions = g.CharActions || {}).stumble = {
  channel: 'body', doc: 'catch a toe and recover in two quick steps (moves about 0.8 leg lengths)', planted: 'none', travel: 0.8, anticipation: 0,
  keys: [
    { t: 0.1, x: 0.07, lean: 8, hands: 'open', footNear: [0.02, 0, 0], footFar: [-0.018, 0, 0] },
    { t: 0.22, x: 0.2, lean: 26, head: -8, crouch: 0.06, armNear: [70, 30, 0], armFar: [-40, 50, 0], mouth: 'o', footNear: [0.02, 0, 0], footFar: [-0.018, 0, 0] },   // the toe catches
    { t: 0.26, x: 0.24, footNear: [0.02, 0, 0], footFar: [-0.05, 0.09, -20] },
    { t: 0.33, x: 0.33, lean: 34, crouch: 0.12, footNear: [0.02, 0, 0], footFar: [0.27, 0.16, -14] },
    { t: 0.4, x: 0.4, footNear: [0.02, 0, 0], footFar: [0.63, 0.15, -4] },
    { t: 0.45, x: 0.45, lean: 28, crouch: 0.22, squash: [1.03, 0.97], armNear: [30, 60, 0], armFar: [70, 30, 0], footNear: [0.02, 0, 0], footFar: [0.64, 0, 0] },   // first step
    { t: 0.5, x: 0.5, footNear: [0.13, 0.14, -12], footFar: [0.64, 0, 0] },
    { t: 0.57, x: 0.59, lean: 24, crouch: 0.14, footNear: [0.55, 0.17, -6], footFar: [0.64, 0, 0] },
    { t: 0.63, x: 0.66, footNear: [0.94, 0.15, 2], footFar: [0.64, 0, 0] },
    { t: 0.69, x: 0.74, lean: 12, crouch: 0.2, footNear: [0.98, 0, 0], footFar: [0.64, 0, 0] },   // second step
    { t: 0.9, x: 0.86, lean: -9, head: 2, crouch: 0.03, armNear: [55, 25, 0], armFar: [-35, 30, 0], squash: [1, 1], mouth: null, footNear: [0.98, 0, 0], footFar: [0.64, 0, 0] },
    { t: 1.12, x: 0.76, lean: 8, crouch: 0.07, armNear: [-10, 35, 0], armFar: [30, 30, 0], footNear: [0.98, 0, 0], footFar: [0.64, 0, 0] },
    { t: 1.24, x: 0.8, footNear: [0.98, 0, 0], footFar: [0.69, 0.08, 0] },
    { t: 1.36, x: 0.84, lean: -2, crouch: 0, armNear: [8, 18, 0], armFar: [-6, 24, 0], footNear: [0.98, 0, 0], footFar: [0.72, 0, 0] },
  ] }; })(typeof self !== 'undefined' ? self : this);
