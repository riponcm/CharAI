// actions/disco.js - disco point: near hand on the hip, the far hand points up and forward (beats 1, 3) and sweeps down
// across the body (beats 2, 4) as the weight drops on the other knee. Same beat as dance().
(function (g) {
  const k = (x, tilt, crouch, armFar, more) => Object.assign({ x, tilt, twist: -0.9 * tilt, crouch, armFar, handNear: 'hip',
    footNear: [0.26, 0, 0], footFar: [-0.18, 0, 0] }, more);
  const up = (a, c) => k(0.15, -10, c, a, { lean: -3, head: -5 }), low = (a, c) => k(-0.09, 10, c, a, { lean: 10, head: 7 });
  const beats = [up([150, 8, 0], 0.12), low([28, 30, 0], 0.27), up([156, 6, 0], 0.13), low([20, 34, 0], 0.3)];
  const mid = (x, tilt, a) => k(x, tilt, 0.02, a, { lean: 3, head: 0 });
  const halves = [mid(0.02, -1, [58, 58, 0]), mid(0.04, -2, [70, 56, 0]), mid(0.02, 0, [62, 62, 0]), mid(0.04, -2, [72, 54, 0])];
  const key = i => i % 2 ? beats[(i - 1) / 2 % 4] : halves[i / 2 % 4];
  // one key each half beat. The first two steps go from standing into the stance, one foot after the other (no sliding);
  // the loop starts after that. for=4, 8, 12 fill exactly that long with dancing: start the next move for= seconds later.
  const keys = Array.from({ length: 16 }, (_, i) => {
    const k = Object.assign({ t: 0.25 + 0.25 * i, hands: { near: 'relaxed', far: 'point' } }, key(i)), a = k.armFar;
    k.cane = { handNear: undefined, armNear: [-a[0], a[1], 0], hands: { near: 'point' } };   // the other hand is on a walking stick
    if (i === 0) Object.assign(k, { footNear: [0.19, 0.14, 8], footFar: [-0.018, 0, 0] });
    if (i === 1) k.footFar = [-0.018, 0, 0];
    if (i === 2) k.footFar = [-0.13, 0.14, 8];
    return k;
  });
  (g.CharActions = g.CharActions || {}).disco = {
    channel: 'body', tempo: 'fixed', vary: 1, cane: 'down',   // every body on the same beat, each actor in its own way
    doc: 'disco point: up and across, hand on hip (for = 4, 8, 12 seconds)', face: 'happy', depth: { out: 1 },
    args: { times: 1, for: 0 }, anticipation: 0, loop: [1.5, 3.5], keys };
})(typeof self !== 'undefined' ? self : this);
