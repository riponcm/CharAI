// actions/playtrumpet.js - both hands bring a trumpet to the lips and play, fingers on the valves. for = seconds of playing. A trumpet in `wear.hold` is used, else one appears.
(function (g) { (g.CharActions = g.CharActions || {}).playtrumpet = {
  channel: 'arms', depth: { flute: 1, horn: 1 }, contact: true, doc: 'play a trumpet at the lips (for = seconds)', args: { for: 3 }, release: 0.5, loop: [0.8, 2.8],
  keys: [
    { t: 0.55, armNear: [72, 112, 0], armFar: [78, 92, 0], head: 1, mouth: 'o' },
    { t: 0.8, armNear: [72, 112, 0], armFar: [78, 92, 0], head: -3, lean: -2 },
    { t: 1.4, head: -8, lean: -5, turn: 0.06 },
    { t: 2.1, head: 0, lean: 2, turn: -0.05 },
    { t: 2.8, head: -3, lean: -2, turn: 0, armNear: [72, 112, 0], armFar: [78, 92, 0] },
  ] }; })(typeof self !== 'undefined' ? self : this);
