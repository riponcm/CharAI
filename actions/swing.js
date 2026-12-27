// actions/swing.js - a big swing with both hands: lift, strike down in front, hold, and back. The blow lands 0.72 s after the start of each swing, times the body's own pace (up to 1.2 s for the heavy and old).
(function (g) {
  const sm = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
  const REST = [0.30, -0.18, 22], UP = [0.33, 0.10, -30], DOWN = [0.42, -0.24, 102], A = 0.2, L = 1.5;   // [forward, up, lean of the thing in degrees]
  const at = t => t < 0.52 ? mix(REST, UP, sm(t / 0.48)) : t < 0.72 ? mix(UP, DOWN, Math.pow((t - 0.52) / 0.2, 1.7)) : t < 1.02 ? mix(DOWN, [DOWN[0], DOWN[1], DOWN[2] - 5], Math.sin(Math.min(1, (t - 0.72) / 0.16) * Math.PI)) : mix(DOWN, REST, sm((t - 1.02) / 0.6));
  (g.CharActions = g.CharActions || {}).swing = {
    channel: 'arms', contact: true, doc: 'swing the sword, axe, hammer, scythe or stick with both hands (times = swings; hands = 1 for one hand; the blow lands after 0.7 to 1.2 s)', args: { times: 1, hands: 2 }, release: 0.45, loop: [A, A + L], face: 'determined',
    depth: (t, a, len) => { const n = Math.max(1, Math.round(+a.times || 1)), k = (len - 0.45) / (A + n * L), u = t / k, c = u < A + L ? u : A + ((u - A) % L), [x, y, r] = at(u > A + n * L ? 9 : c); return { two: 1, rod: { x, y, a: r, hands: +a.hands } }; },
    keys: [{ t: 0.2, lean: -2, head: -1 }, { t: 0.5, lean: -8, head: -5 }, { t: 0.72, lean: 17, head: 5 }, { t: 1.02, lean: 16, head: 4 }, { t: 1.5, lean: 0, head: 0 }, { t: 1.7, lean: -2, head: -1 }] };
})(typeof self !== 'undefined' ? self : this);
