// actions/meditate.js - sit down cross-legged in the lotus seat, hands on the knees, and stay there until the next body line.
(function (g) { (g.CharActions = g.CharActions || {}).meditate = {
  channel: 'body', depth: { lotus: 1 }, doc: 'sit down cross-legged, hands on the knees, until the next body line', planted: 'none', end: 'hold', settle: 0,
  keys: [
    { t: 0.45, pose: 'squat', lean: 22, head: 8 },
    { t: 1.05, pose: 'sit', lean: 4, head: 4, armNear: [24, 40, 0], armFar: [24, 40, 0], hands: 'relaxed' },
    { t: 1.45, pose: 'sit', lean: 0, bend: 0, head: 3, neck: 2, armNear: [22, 36, 0], armFar: [22, 36, 0], hold: true },
  ] }; })(typeof self !== 'undefined' ? self : this);
