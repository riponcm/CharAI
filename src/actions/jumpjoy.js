// actions/jumpjoy.js - jump for joy on the spot: crouch, spring up with both fists high, land with a squash.
// keep: a sword or staff stays in the hand while both arms swing up past the front (it is not two arms held out to somebody)
(function (g) { (g.CharActions = g.CharActions || {}).jumpjoy = {
  channel: 'body', depth: { out: 1, keep: true }, doc: 'jump for joy, fists in the air', face: 'excited', anticipation: 0, air: [0.52, 0.98], height: 0.45,
  keys: [
    { t: 0.36, crouch: 0.35, lean: 16, armNear: [-32, 30, 0], armFar: [-37, 30, 0], hold: true },
    { t: 0.52, crouch: 0, lean: -2, armNear: [66, 40, 0], armFar: [58, 44, 0], hands: 'fist', squash: [0.95, 1.05], footNear: [0.02, 0, -30], footFar: [-0.018, 0, -30] },
    { t: 0.7, lean: -4, armNear: [190, 4, 0], armFar: [156, 10, 0], footNear: [0.02, 0.1, -15], footFar: [-0.018, 0.1, -15], squash: [1, 1] },
    { t: 0.98, armNear: [190, 6, 0], armFar: [156, 12, 0], footNear: [0.02, 0, 0], footFar: [-0.018, 0, 0] },
    { t: 1.12, crouch: 0.3, lean: 12, squash: [1.06, 0.94], armNear: [172, 16, 0], armFar: [134, 24, 0] },
    { t: 1.42, crouch: 0.05, lean: 4, squash: [1, 1], armNear: [44, 34, 0], armFar: [30, 38, 0] },
  ] }; })(typeof self !== 'undefined' ? self : this);
