// actions/dance.js - groove: step-touch side to side. 120 beats a minute, beat 1 at 0.5 s, a round is 4 beats.
// The step goes out wide, the other foot touches in beside it, knees soft on every beat; arms swing against the legs.
(function (g) {
  const O = 0.27, NI = 0.01, F = -0.17, FI = 0.08;   // near / far foot: stepped out, or touching in
  const B = (x, tilt, crouch, near, far, aN, aF) => ({ x, tilt, twist: -0.9 * tilt, crouch, lean: 4, head: 3, footNear: near, footFar: far, armNear: aN, armFar: aF });
  const U = (x, tilt, near, far, aN, aF) => ({ x, tilt, twist: -0.9 * tilt, crouch: 0, lean: 1, head: -1, footNear: near, footFar: far, armNear: aN, armFar: aF });
  const beats = [
    B(0.12, -9, 0.17, [O, 0, 0], [F, 0, 0], [-55, 48, 0], [58, 60, 0]),
    B(0.17, -8, 0.2, [O, 0, 0], [FI, 0, -18], [50, 50, 0], [-56, 46, 0]),
    B(-0.03, 9, 0.17, [O, 0, 0], [F, 0, 0], [48, 50, 0], [-52, 50, 0]),
    B(-0.08, 9, 0.21, [NI, 0, -18], [F, 0, 0], [-60, 46, 0], [64, 60, 0]),
  ];
  const halves = [   // half way to beat 1, 2, 3, 4: a foot in the air
    U(-0.08, 6, [0.13, 0.2, 10], [F, 0, 0], [-58, 52, 0], [58, 62, 0]),
    U(0.15, -8, [O, 0, 0], [-0.05, 0.19, 12], [6, 56, 0], [2, 52, 0]),
    U(0.07, -3, [O, 0, 0], [-0.05, 0.2, 12], [50, 50, 0], [-54, 48, 0]),
    U(-0.09, 7, [0.14, 0.2, 10], [F, 0, 0], [2, 54, 0], [8, 56, 0]),
  ];
  const key = i => i % 2 ? beats[(i - 1) / 2 % 4] : halves[i / 2 % 4];
  // one key each half beat. The first two steps go from standing into the stance, one foot after the other (no sliding);
  // the loop starts after that. for=4, 8, 12 fill exactly that long with dancing: start the next move for= seconds later.
  const keys = Array.from({ length: 16 }, (_, i) => {
    const k = Object.assign({ t: 0.25 + 0.25 * i, hands: 'relaxed' }, key(i));
    if (i === 0) Object.assign(k, { footNear: [0.19, 0.14, 8], footFar: [-0.018, 0, 0] });
    if (i === 1) k.footFar = [-0.018, 0, 0];
    if (i === 2) k.footFar = [-0.13, 0.14, 8];
    return k;
  });
  // the other side first: the far foot steps out, then the near foot touches in; from then on it is two beats ahead
  const other = keys.map((_, i) => Object.assign({ t: 0.25 + 0.25 * i, hands: 'relaxed' }, key(i + 4),
    i < 2 ? { footNear: [0.02, 0, 0] } : {}, i === 0 ? { footFar: [-0.13, 0.14, 8] } : {}));
  (g.CharActions = g.CharActions || {}).dance = {
    channel: 'body', tempo: 'fixed', vary: 1, cane: 'down',   // every body on the same beat, each actor in its own way
    doc: 'dance: a step-touch groove (for = 4, 8, 12 seconds)', face: 'happy', planted: 'none', depth: { out: 0.7 },
    args: { times: 1, for: 0 }, anticipation: 0, loop: [1.5, 3.5], keys, other };
})(typeof self !== 'undefined' ? self : this);
