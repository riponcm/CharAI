// the story told with the hands: raise, open, point, drop, and one small offer to finish
(function (g) { (g.CharActions = g.CharActions || {}).tell = {
  channel: 'arms', doc: 'raise, open, point, drop and offer', contact: false,
  keys: [
    { t: 0.45, armNear: [30, 100, 0], armFar: [-4, 40, 0], hands: 'relaxed' },
    { t: 1.0, armNear: [75, 45, 0], armFar: [50, 60, 0], head: -5, hands: 'open' },
    { t: 1.6, armNear: [68, 55, 0], armFar: [42, 68, 0], hold: true },
    { t: 2.15, armFar: [104, 14, 0], armNear: [6, 40, 0], head: -6, hands: { near: 'relaxed', far: 'point' } },
    { t: 2.45, armFar: [90, 32, 0] },
    { t: 2.7, armFar: [102, 10, 0] },
    { t: 3.4, armNear: [8, 20, 0], armFar: [-6, 24, 0], head: 3, hands: 'relaxed' },
    { t: 3.95, armNear: [42, 82, 0], armFar: [20, 80, 0], head: -4, hands: 'open' },
    { t: 4.5, armNear: [10, 24, 0], armFar: [-4, 26, 0], head: 0, hands: 'relaxed' },
  ] }; })(typeof self !== 'undefined' ? self : this);
