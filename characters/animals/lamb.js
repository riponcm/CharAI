/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// puppets/lamb.js - a woolly lamb with a dark face, soft side ears and a bell on a red collar.
// The motion is src/quad.js (body numbers); the look is `v2`, drawn by src-human/8-beast.js. Format: docs/ANIMALS-V2.md.
(function (g) {
  'use strict';
  const Q = g.CharQuad; if (!Q) return;
  (g.CharPuppets = g.CharPuppets || {}).lamb = Q.make({
    name: 'lamb', seed: 11,
    body: { length: 46, chest: 32, leg: 34, head: 26, neck: 14, tail: 14, ear: 'leaf', tuck: 0, thick: 1.0, paw: 1, foot: 'hoof', mass: 18,
      tailWidth: [0.2, 0.15], tailCarry: -50, neckAngle: 52, headAngle: -6, neckThick: 0.9, gallop: false, trotAt: 4.4, bound: true, flee: 'bound', graze: true },
    look: 'v2',
    v2: {
      palette: { coat: '#fbf1e4', cream: '#fbf1e4', mark: '#4b3a4e', inner: '#e79aa0', hoof: '#33263a', face: '#5a465c', legs: '#5a465c' },
      tint: { shade: '#c9a8c0', shade2: '#ead2d8', rim: '#ffffff' }, tintFar: { shade: '#a88aa8', rim: '#fff3e0' }, shadeOver: '#c9a8c6', shadeOver2: '#ead6e0', R: 0.300, hoof: 0.062, cloven: 1, line: 0.78, legs: 0.98, neck1: 0.62,
      wool: { n: 15, r: 0.205, neck: [0.30, 0.48] }, shaggy: 1, legColor: '#5a465c', tail: { r: [0.20, 0.21, 0.21, 0.20, 0.18, 0.15] }, collar: { color: '#d8433f', at: 0.66, bell: 0.22, w: 0.13, fit: 1.12 },
      head: {
        yaw: 32, seat: [0.24, 0.24], coat: '#5a465c', skull: [[0, 0, 0, 0.90], [0.20, -0.26, -0.18, 0.62], [0.20, -0.26, 0.18, 0.62]],
        ears: { type: 'leaf', lon: 86, lat: 22, len: 0.76, w: 0.27, dir: [-0.20, -0.18, 0.95], face: [0.80, 0.55, -0.1], color: '#5a465c' },
        crownWool: '#fbf1e4',
        muzzle: { long: 1, len: 1.34, w0: 0.50, w1: 0.34, u0: -0.28, u1: -0.40, wide: 0.08, gape: 44, short: 0.6 }, chin: '#5a465c',
        nose: { w: 0.13, h: 0.11, color: '#ef9aa0', rim: '#ffd9d4' }, lip: { w: 3.6, color: '#2a1c30' },
        eyes: { lon: 36, lat: 4, w: 23, h: 27, c: ['#20120c', '#7a4a1c', '#f0c060'], iris: 1.2, pupil: 0.60, brow: null },
      },
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
