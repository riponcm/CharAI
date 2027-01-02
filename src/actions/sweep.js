// actions/sweep.js - sweep the floor with a broom (or any long stick) in both hands. for = seconds.
(function (g) { const P = 0.95;
  (g.CharActions = g.CharActions || {}).sweep = {
    channel: 'arms', contact: true, doc: 'sweep the floor with the broom, both hands on the stick (for = seconds)', args: { for: 2.85 }, release: 0.5, loop: [0.5, 0.5 + P],
    depth: t => { const q = ((t / P) % 1 + 1) % 1, push = q < 0.55, u = push ? q / 0.55 : (q - 0.55) / 0.45, e = 0.5 - 0.5 * Math.cos(Math.PI * u), s = push ? e : 1 - e; return { two: 1, rod: { x: 0.32, y: -0.24, a: 112 + 22 * s, floor: 0.42 + 0.30 * s, side: -0.34 + 0.40 * s, lift: push ? 0 : 0.045 * Math.sin(Math.PI * u), gap: 0.38 } }; },
    keys: [{ t: 0.3, lean: 9, head: 9 }, { t: 0.5, lean: 9, head: 9 }, { t: 0.5 + P / 2, lean: 12, head: 8 }, { t: 0.5 + P, lean: 9, head: 9 }] };
})(typeof self !== 'undefined' ? self : this);
