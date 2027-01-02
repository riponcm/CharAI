// actions/twist.js - the twist: feet apart on the toes, heels swivelling, chest and hips against each other on every
// beat, bent arms swinging across. Sinks for 4 beats, rises for 4 (a round is 8 beats). Same beat as dance().
(function (g) {
  const sink = [0.1, 0.16, 0.23, 0.3, 0.36, 0.3, 0.22, 0.15];   // knees on beats 1..8
  const beat = i => { const j = i % 8, s = j % 2 ? -1 : 1, big = j % 2 ? 1.15 : 1;   // beats 2, 4 bigger
    return { crouch: sink[j], tilt: 9 * s, twist: -18 * s * big, x: -0.08 * s, lean: 6 + 18 * (sink[j] - 0.1), head: 3,
      footNear: [0.24, 0, s > 0 ? -26 : -5], footFar: [-0.19, 0, s > 0 ? -5 : -26],
      armNear: s > 0 ? [-30, 76, 0] : [40 * big, 74, 0], armFar: s > 0 ? [38, 72, 0] : [-32 * big, 74, 0] }; };
  const half = (a, b) => ({ crouch: Math.max(0.02, (a.crouch + b.crouch) / 2 - 0.1), tilt: 0, twist: 0, x: 0, lean: (a.lean + b.lean) / 2 - 2, head: 0,
    footNear: [0.24, 0, -16], footFar: [-0.19, 0, -16], armNear: [6, 74, 0], armFar: [4, 72, 0] });
  const key = i => i % 2 ? beat((i - 1) / 2) : half(beat((i / 2 + 7) % 8), beat(i / 2));
  // one key each half beat. The first two steps go from standing into the stance, one foot after the other (no sliding);
  // the loop starts after that. for=4, 8, 12 fill exactly that long with dancing: start the next move for= seconds later.
  const keys = Array.from({ length: 22 }, (_, i) => {
    const k = Object.assign({ t: 0.25 + 0.25 * i, hands: 'relaxed' }, key(i));
    if (i === 0) Object.assign(k, { footNear: [0.19, 0.14, 8], footFar: [-0.018, 0, 0] });
    if (i === 1) k.footFar = [-0.018, 0, 0];
    if (i === 2) k.footFar = [-0.13, 0.14, 8];
    return k;
  });
  (g.CharActions = g.CharActions || {}).twist = {
    channel: 'body', tempo: 'fixed', vary: 1, cane: 'down',   // every body on the same beat, each actor in its own way
    doc: 'the twist: low and up again (for = 4, 8, 12 seconds)', face: 'happy', planted: 'none', depth: { out: 0.8 },
    args: { times: 1, for: 0 }, anticipation: 0, loop: [1.5, 5.5], back: 0.15, keys };
})(typeof self !== 'undefined' ? self : this);
