// actions/playflute.js - both hands bring a flute to the lips and play. for = seconds of playing. A flute in `wear.hold` is used, else one appears.
(function (g) { (g.CharActions = g.CharActions || {}).playflute = {
  channel: 'arms', depth: { flute: 1 }, contact: true, doc: 'play a flute held sideways at the lips (for = seconds)', args: { for: 3 }, release: 0.5, loop: [0.8, 2.8],
  keys: [
    { t: 0.55, armNear: [72, 112, 0], armFar: [78, 92, 0], head: 2, mouth: 'o' },
    { t: 0.8, armNear: [72, 112, 0], armFar: [78, 92, 0], head: 4, lean: 0 },
    { t: 1.4, head: 7, lean: 1.5, turn: 0.10 },
    { t: 2.1, head: 1, lean: -1, turn: -0.08 },
    { t: 2.8, head: 4, lean: 0, turn: 0, armNear: [72, 112, 0], armFar: [78, 92, 0] },
  ] }; })(typeof self !== 'undefined' ? self : this);
