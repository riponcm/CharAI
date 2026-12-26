/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// puppets/camel.js - a proud sandy camel with a shaggy crown, sleepy lashes and a woven blanket with tassels.
// The motion is src/quad.js (body numbers); the look is `v2`, drawn by src-human/8-beast.js. Format: docs/ANIMALS-V2.md.
(function (g) {
  'use strict';
  const Q = g.CharQuad; if (!Q) return;
  (g.CharPuppets = g.CharPuppets || {}).camel = Q.make({
    name: 'camel', seed: 10,
    body: { length: 146, chest: 76, leg: 128, head: 54, neck: 104, tail: 44, ear: 'none', tuck: 0.35, thick: 1.12, paw: 1, foot: 'hoof', mass: 500,
      tailWidth: [0.1, 0.14], tailCarry: 20, neckAngle: 40, neckBend: 30, headAngle: -12, trot: 'pace', trotAt: 3, gallopAt: 9, neckThick: 0.86, hump: { n: 1, size: 0.85, at: 0.5 } },
    look: 'v2',
    v2: {
      palette: { coat: '#dfae6c', cream: '#f8e3bd', mark: '#8a5534', inner: '#e8b796', hoof: '#6a4a42', brush: '#8a5534' },
      tint: { shade: '#a0644e', rim: '#ffeab8' }, R: 0.122, hoof: 0.046, cloven: 1, hoofHigh: 0.95, hoofWide: 1.1, neck1: 0.86, legs: 0.96,
      tail: { r: [0.08, 0.065, 0.055, 0.05, 0.05, 0.045], brush: 0.34 }, blanket: { color: '#c8403f', trim: '#f2c14e', dot: '#2f9a94', tassel: '#2f9a94', from: 0.24, to: 0.76, deg: 92 },
      head: {
        yaw: 46, seat: [0.34, 0.24], down: 26, skull: [[0, 0, 0, 0.94], [0.30, -0.24, -0.18, 0.70], [0.30, -0.24, 0.18, 0.70]],
        ears: { type: 'leaf', lon: 82, lat: 48, len: 0.46, w: 0.22, dir: [-0.40, 0.74, 0.50], face: [0.9, 0.2, 0.2] },
        tuft: { n: 5, len: 0.40, w: 1.05, color: '#a96d42' }, cheek: { n: 3, r: 1.0, spike: 0.22, from: -14, to: -76, color: '#a96d42' },
        muzzle: { long: 1, len: 1.98, w0: 0.56, w1: 0.44, u0: -0.24, u1: -0.44, wide: 0.12, gape: 20, short: 0.35 }, chin: 1,
        nose: { type: 'hoof' }, lip: { w: 5 }, lid: 0.30,
        eyes: { lon: 40, lat: 12, w: 23, h: 25, c: ['#170c12', '#4a2016', '#b56a30'], iris: 1.3, pupil: 0.62, brow: { up: 25, w: 12, color: '#a96d42' } },
        end: { color: 'cream' },
      },
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
