// actions/tantrum.js - stamp hard, feet thrown high, fists hammering down, body slamming, face red.
(function (g) { (g.CharActions = g.CharActions || {}).tantrum = {
  channel: 'body', doc: 'stamp both feet in turn, fists shaking', face: 'angry', planted: 'none', loop: [0.25, 0.9], args: { times: 2, for: 0 },
  keys: [
    { t: 0.25, lean: -4, tilt: 6, crouch: 0.05, head: -8, footNear: [0.1, 0.9, 25], footFar: [-0.018, 0, 0], armNear: [120, 90, 0], armFar: [112, 90, 0], hands: 'fist', mouth: 'grit' },
    { t: 0.38, lean: 14, tilt: 0, crouch: 0.3, head: 6, footNear: [0.02, 0, 0], footFar: [-0.018, 0, 0], armNear: [34, 48, 0], armFar: [30, 48, 0], squash: [1.04, 0.95] },
    { t: 0.57, lean: -4, tilt: -6, crouch: 0.05, head: -8, footNear: [0.02, 0, 0], footFar: [0.042, 0.9, 25], armNear: [112, 90, 0], armFar: [120, 90, 0], squash: [1, 1] },
    { t: 0.7, lean: 14, tilt: 0, crouch: 0.3, head: 6, footNear: [0.02, 0, 0], footFar: [-0.018, 0, 0], armNear: [30, 48, 0], armFar: [34, 48, 0], squash: [1.04, 0.95] },
    { t: 0.9, lean: -4, tilt: 6, crouch: 0.05, head: -8, footNear: [0.1, 0.9, 25], footFar: [-0.018, 0, 0], armNear: [120, 90, 0], armFar: [112, 90, 0], hands: 'fist', mouth: 'grit', squash: [1, 1] },   // the same as the first key, so the repeat has no jump
  ] }; })(typeof self !== 'undefined' ? self : this);
