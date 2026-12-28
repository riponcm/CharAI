// actions/throwball.js - one overarm throw of the football, baseball or basketball in `wear.hold`: the ball goes to the hand, leaves it at the front of the swing and flies off.
(function (g) {
  const END = 1.95, OUT = 0.83, LEN = 2.72;   // LEN: how long the whole throw lasts for an ordinary adult, with the settling
  (g.CharActions = g.CharActions || {}).throwball = {
    channel: 'body', doc: 'throw the ball in wear.hold overarm; it leaves the hand and flies off (without a ball the arm only mimes it)', planted: 'none', anticipation: 0.6, settle: 1.2, contact: true, face: 'determined',
    depth: (t, a, len) => { const k = Math.max(0.5, Math.min(2, len / LEN)); return { toss: { t, k, out: OUT * k, end: len - t } }; },
    keys: [
      { t: 0.5, lean: -14, twist: -30, crouch: 0.1, head: -4, footNear: [0.1, 0, 0], armNear: [168, 88, 0], armFar: [82, 12, 0], hands: 'grip' },
      { t: 0.68, lean: 6, twist: 5, crouch: 0.15, footNear: [0.4, 0.1, 0], armNear: [146, 46, 0], armFar: [60, 30, 0] },
      { t: 0.80, lean: 22, twist: 28, crouch: 0.18, head: 6, footNear: [0.45, 0, 0], armNear: [102, 2, 0], armFar: [-15, 40, 0], hands: 'open' },
      { t: 1.0, lean: 28, twist: 22, armNear: [24, 5, 0], armFar: [-10, 45, 0], hold: true },
      { t: 1.45, hold: true, lean: 14, twist: 0, armNear: [30, 10, 0] },
      { t: 1.72, lean: 6, crouch: 0.05, footNear: [0.25, 0.08, 0], armNear: [14, 14, 4], armFar: [-4, 22, 4] },
      { t: END, lean: 0, crouch: 0, head: 0, footNear: [0.05, 0, 0], armNear: [7, 16, 10], armFar: [-9, 24, 4], hands: 'relaxed' },
    ] };
})(typeof self !== 'undefined' ? self : this);
