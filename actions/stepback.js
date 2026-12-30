// actions/stepback.js - a quick small step or two backwards (dist = leg lengths, default 0.5; negative =
// forward), still facing the same way. The stage uses it to close or open a short gap before and after
// a paired action instead of a whole walk (docs/PAIRS.md).
(function (g) { (g.CharActions = g.CharActions || {}).stepback = {
  channel: 'body', doc: 'a quick step or two backwards (negative dist: forwards), facing the same way', args: { dist: 0.5, v2: 0 }, planted: 'none', anticipation: 0, settle: 0, end: 'hold',
  keys: [
    { t: 0.14, x: a => -0.35 * a.dist, footFar: a => [-0.018 - 0.6 * a.dist, 0.08, 0] },
    { t: 0.28, x: a => -0.6 * a.dist, footFar: a => [-0.018 - a.dist, 0, 0] },
    { t: 0.42, x: a => -0.85 * a.dist, footNear: a => [0.02 - 0.6 * a.dist, 0.08, 0] },
    { t: 0.56, x: a => -a.dist, footNear: a => [0.02 - a.dist, 0, 0] },
  ],
  // v2 people: the planted foot is held while the other one travels, the knees give a little
  v2: { keys: [
    { t: 0.05, x: a => -0.02 * a.dist, footNear: [0.02, 0, 0], footFar: [-0.018, 0, 0] },
    { t: 0.12, x: a => -0.12 * a.dist, crouch: 0.04, footNear: [0.02, 0, 0], footFar: a => [-0.018 - 0.08 * a.dist, 0.05, 6] },
    { t: 0.24, x: a => -0.4 * a.dist, crouch: 0.05, footNear: [0.02, 0, 0], footFar: a => [-0.018 - 0.97 * a.dist, 0.05, 0] },
    { t: 0.32, x: a => -0.55 * a.dist, footNear: [0.02, 0, 0], footFar: a => [-0.018 - a.dist, 0, 0] },
    { t: 0.38, x: a => -0.66 * a.dist, footNear: [0.02, 0, 0], footFar: a => [-0.018 - a.dist, 0, 0] },
    { t: 0.45, x: a => -0.78 * a.dist, crouch: 0.04, footNear: a => [0.02 - 0.08 * a.dist, 0.05, 6], footFar: a => [-0.018 - a.dist, 0, 0] },
    { t: 0.57, x: a => -0.94 * a.dist, crouch: 0.03, footNear: a => [0.02 - 0.97 * a.dist, 0.05, 0], footFar: a => [-0.018 - a.dist, 0, 0] },
    { t: 0.65, x: a => -a.dist, crouch: 0, footNear: a => [0.02 - a.dist, 0, 0], footFar: a => [-0.018 - a.dist, 0, 0] },
    { t: 0.72, x: a => -a.dist, footNear: a => [0.02 - a.dist, 0, 0], footFar: a => [-0.018 - a.dist, 0, 0] },
  ] } }; })(typeof self !== 'undefined' ? self : this);
