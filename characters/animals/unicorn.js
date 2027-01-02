/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// puppets/unicorn.js - a slim white unicorn with a spiral horn and a long mane and tail in pink, lilac and sky blue.
// The motion is src/quad.js (body numbers); the look is `v2`, drawn by src-human/8-beast.js. Format: docs/ANIMALS-V2.md.
(function (g) {
  'use strict';
  const Q = g.CharQuad; if (!Q) return;
  (g.CharPuppets = g.CharPuppets || {}).unicorn = Q.make({
    name: 'unicorn', voice: 'neigh', wag: false, seed: 18,
    body: { settle: 1, length: 116, chest: 54, leg: 86, head: 54, neck: 60, tail: 82, tailCarry: 24, tailCurve: -4, tuck: 0.28, thick: 0.98, foot: 'hoof', mass: 300, neckAngle: 58, headAngle: -20, neckThick: 1.15, gallop: 'transverse', canterAt: 6.5, trotAt: 3.6, gallopAt: 10 },
    look: 'v2',
    v2: {
      palette: { coat: '#fdf3f4', cream: '#ffffff', mark: '#b98ac8', muzzle: '#f3c3d2', inner: '#f7b7cc', hoof: '#e0a83e', horn: '#ffd76a' },
      tint: { shade: '#c7a3cf', shade2: '#e8cfe2', rim: '#ffffff' }, tintFar: { shade: '#ad8dbb', rim: '#fff0f6' }, lineC: 'rgba(130,90,150,.7)', shadeOver: '#cbabd6', shadeOver2: '#e8d2e6',
      R: 0.158, hoof: 0.046, neck1: 0.76, legs: 0.94, flow: { n: 8, len: 1.9, w: 0.30, colors: ['#ff9fc6', '#b79cf0', '#8fd3f2'] }, tail: { r: [0.07, 0.07, 0.07, 0.06, 0.06, 0.05], flow: { colors: ['#b79cf0', '#8fd3f2', '#ff9fc6'], w: 0.19 } },
      head: {
        yaw: 44, seat: [0.34, 0.26], skull: [[0, 0, 0, 0.94], [0.28, -0.24, -0.20, 0.70], [0.28, -0.24, 0.20, 0.70]],
        ears: { type: 'leaf', lon: 58, lat: 56, len: 0.66, w: 0.24, dir: [-0.05, 0.92, 0.30], face: [0.9, 0.1, 0.3] },
        horns: { type: 'spiral', lat: 56, size: 1.0 }, forelock: { colors: ['#b79cf0', '#8fd3f2', '#ff9fc6'] },
        muzzle: { long: 1, len: 2.08, w0: 0.56, w1: 0.39, u0: -0.32, u1: -0.54, wide: 0.10, gape: 18, short: 0.5 }, end: { color: 'muzzle', size: 1.0, back: 0.04, drop: 0.2 }, chin: '#f3c3d2',
        nose: { type: 'hoof' }, lip: { w: 4 }, smile: 1,
        eyes: { lon: 42, lat: 12, w: 24, h: 28, c: ['#4a2a7a', '#9a5ad0', '#ffb8e6'], iris: 1.25, pupil: 0.56, brow: { up: 27, w: 7 } },
      },
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
