/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// puppets/zebra.js - a sturdy zebra with bold wrapped stripes, a brush mane and a dark muzzle.
// The motion is src/quad.js (body numbers); the look is `v2`, drawn by src-human/8-beast.js. Format: docs/ANIMALS-V2.md.
(function (g) {
  'use strict';
  const Q = g.CharQuad; if (!Q) return;
  (g.CharPuppets = g.CharPuppets || {}).zebra = Q.make({
    name: 'zebra', seed: 7,
    body: { length: 128, chest: 66, leg: 78, head: 62, neck: 54, tail: 58, ear: 'none', tuck: 0.12, thick: 1.12, paw: 1, foot: 'hoof', mass: 330,
      tailWidth: [0.1, 0.16], tailCarry: 12, neckAngle: 48, headAngle: -20, neckThick: 1.28, gallop: 'transverse', canterAt: 6.5, trotAt: 3.6, gallopAt: 10 },
    look: 'v2',
    v2: {
      palette: { coat: '#fdf3e6', cream: '#fffaf2', mark: '#2c2338', muzzle: '#4a3a4c', inner: '#e9b8b0', hoof: '#3a2c40', brush: '#2c2338' },
      tint: { shade: '#c3a0ba', shade2: '#e3c8d0', rim: '#ffffff' }, tintFar: { shade: '#a88aa8', rim: '#fff3e0' }, lineC: 'rgba(90,60,90,.7)', shadeOver: '#c5a5c4', shadeOver2: '#e6d0dc',
      R: 0.150, hoof: 0.050, neck1: 0.80,
      pattern: { type: 'stripes', full: 1, n: 8, to: 0.79, w: 0.115, lean: 0.03, legs: 1, neck: 4, wn: 0.105, neckFrom: 0.42, tail: 1 },
      crest: { h: 0.30, n: 8, from: 0.24, color: '#fdf3e6', bars: 7 }, tail: { r: [0.09, 0.075, 0.065, 0.06, 0.055, 0.05], brush: 0.46 },
      head: {
        yaw: 46, seat: [0.36, 0.26], skull: [[0, 0, 0, 0.94], [0.30, -0.26, -0.22, 0.74], [0.30, -0.26, 0.22, 0.74]],
        ears: { type: 'leaf', lon: 54, lat: 58, len: 0.78, w: 0.27, dir: [-0.05, 0.92, 0.30], face: [0.9, 0.1, 0.3], tip: 0.26 },
        tuft: { n: 3, len: 0.44, w: 0.42, color: '#2c2338', f: 0.2 },
        muzzle: { long: 1, len: 2.30, w0: 0.62, w1: 0.44, u0: -0.34, u1: -0.62, wide: 0.10, gape: 18, short: 0.5 }, end: { color: 'muzzle', size: 1.12, back: 0.16, drop: 0.1 }, chin: '#4a3a4c',
        nose: { type: 'hoof' }, lip: { w: 4 },
        eyes: { lon: 44, lat: 14, w: 22, h: 25, c: ['#170c12', '#3c1c1a', '#9a5a30'], iris: 1.3, pupil: 0.62, brow: { up: 24, w: 9 } },
        lines: [{ w: 0.13, pts: [[14, 82, 1.0], [16, 50, 1.02], [10, 20, 1.25], [6, 2, 1.6]] }, { w: 0.13, pts: [[34, 72], [36, 50], [26, 26, 1.15], [16, 0, 1.6]] }, { w: 0.12, pts: [[90, 34], [72, 8], [58, -10, 1.1], [44, -20, 1.35]] }, { w: 0.13, pts: [[100, 8], [82, -14], [64, -28, 1.1], [48, -34, 1.4]] }, { w: 0.13, pts: [[104, -20], [84, -40], [64, -50, 1.1]] }],
      },
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
