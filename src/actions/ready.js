// actions/ready.js - hold a long thing in front of the body with both hands, on guard. for = seconds.
(function (g) { (g.CharActions = g.CharActions || {}).ready = {
  channel: 'arms', contact: true, doc: 'hold the staff, sword, axe or broom ready with both hands (for = seconds; hands = 1 for one hand)', args: { for: 2, hands: 2 }, release: 0.5, loop: [0.6, 2.2], face: 'determined',
  depth: (t, a) => ({ two: 1, rod: { x: 0.30, y: -0.20 + 0.008 * Math.sin(t * 3.9), a: 24 + 1.6 * Math.sin(t * 3.9 - 0.8), hands: +a.hands } }),
  keys: [{ t: 0.4, lean: 5, head: -3 }, { t: 0.6, lean: 5, head: -3 }, { t: 1.4, lean: 6.5, head: -4 }, { t: 2.2, lean: 5, head: -3 }] }; })(typeof self !== 'undefined' ? self : this);
