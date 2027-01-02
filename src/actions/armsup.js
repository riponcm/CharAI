// actions/armsup.js - both hands in the air, swaying with the hips, soft knees bouncing on each beat, feet apart.
// Same beat as dance(). At the end the arms come down stretched out, clear of the face.
(function (g) {
  const k = (x, tilt, crouch, aN, eN, aF, eF) => ({ x, tilt, twist: -0.7 * tilt, crouch, lean: -2, head: -3,
    armNear: [aN - 360, eN, 0], armFar: [aF, eF, 0], footNear: [0.25, 0, 0], footFar: [-0.18, 0, 0] });
  const beats = [k(0.13, -9, 0.2, 190, 14, 152, 14), k(-0.1, 10, 0.25, 200, 10, 128, 22),
    k(0.11, -8, 0.19, 192, 18, 148, 16), k(-0.11, 11, 0.27, 200, 8, 124, 20)];
  const mid = k(0.01, 0, 0.02, 196, 12, 138, 16);
  const key = i => i % 2 ? beats[(i - 1) / 2 % 4] : mid;
  // one key each half beat. The first two steps go from standing into the stance, one foot after the other (no sliding);
  // the loop starts after that. for=4, 8, 12 fill exactly that long with dancing: start the next move for= seconds later.
  // shift = 2: the same from the second beat on, so the sway starts to the other side
  const make = shift => Array.from({ length: 16 }, (_, i) => {
    const k = Object.assign({ t: 0.25 + 0.25 * i, hands: 'open' }, key(i < 3 ? i : i + shift));
    // the near arm goes up and down on its own side (angles below 0: out behind the shoulder), so the hand never passes the face
    if (i === 0) Object.assign(k, { footNear: [0.19, 0.14, 8], footFar: [-0.018, 0, 0], armNear: [-48, 34, 0], armFar: [40, 40, 0] });
    if (i === 1) Object.assign(k, { footFar: [-0.018, 0, 0], armNear: [-112, 22, 0], armFar: [98, 24, 0] });
    if (i === 2) k.footFar = [-0.13, 0.14, 8];
    return k;
  });
  const keys = make(0), other = make(2);
  // coming down: straight arms, out to the sides and low, then the usual way back to standing
  [[4.25, 268, 12, 80, 6], [4.5, 328, 10, 28, 8]].forEach(([t, aN, eN, aF, eF]) => [keys, other].forEach(a => a.push(Object.assign(k(0, 0, 0.08, aN, eN, aF, eF), { t, hands: 'relaxed' }))));
  (g.CharActions = g.CharActions || {}).armsup = {
    channel: 'body', tempo: 'fixed', vary: 1, cane: 'down',   // every body on the same beat, each actor in its own way
    doc: 'hands in the air, swaying left and right (for = 4, 8, 12 seconds)', face: 'happy', depth: { out: 1, keep: true },
    args: { times: 1, for: 0 }, anticipation: 0, loop: [1.5, 3.5], back: 0.1, keys, other };
})(typeof self !== 'undefined' ? self : this);
