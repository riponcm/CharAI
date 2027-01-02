// actions/dribble.js - bounce the basketball in `wear.hold` beside the body with the near hand; works standing, walking and running. for = seconds.
(function (g) {
  const P = 0.62, sm = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  (g.CharActions = g.CharActions || {}).dribble = {
    channel: 'arms', contact: true, doc: 'dribble the basketball in wear.hold with the near hand (for = seconds; also while walking or running)', args: { for: 3 }, release: 0.4, loop: [0.4, 1.64], face: 'determined',
    depth: (t, a, len) => { const u = t / P, n = Math.max(1, Math.round((len - 0.3) / P)); return { drib: { p: u < n ? u % 1 : 0, n: Math.floor(u), w: sm(t / 0.25) * (1 - sm((t - len + 0.3) / 0.3)) } }; },
    keys: [{ t: 0.4, lean: 7, head: -4, armNear: [30, 60, 0] }, { t: 0.71, lean: 8.5, head: -3 }, { t: 1.02, lean: 7, head: -4 }, { t: 1.33, lean: 8.5, head: -3 }, { t: 1.64, lean: 7, head: -4, armNear: [30, 60, 0] }] };
})(typeof self !== 'undefined' ? self : this);
