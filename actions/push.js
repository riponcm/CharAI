// actions/push.js - set both palms on a heavy thing ahead, dig the back foot in, lean on it and shove.
(function (g) { (g.CharActions = g.CharActions || {}).push = {
  channel: 'body', doc: 'lean into a heavy object in front and shove', wall: 0.95, planted: 'none', face: 'angry',
  keys: [
    { t: 0.22, lean: 6, crouch: 0.06, hands: 'open', footFar: [-0.3, 0.08, -12] },
    { t: 0.4, lean: 12, crouch: 0.12, handNear: 'wall', handFar: 'wall', hands: 'open', footFar: [-0.46, 0, 0] },
    { t: 1.2, x: 0.06, lean: 34, crouch: 0.25, head: -6, mouth: 'grit', hold: true },
    { t: 1.9, x: 0.12, lean: 38, crouch: 0.3, hold: true },
  ] }; })(typeof self !== 'undefined' ? self : this);
