/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// puppets/orangecat.js - a very fat orange cat with bold stripes, a white tummy and a smug smile.
// The motion is src/quad.js (body numbers); the look is `v2`, drawn by src-human/8-beast.js. Format: docs/ANIMALS-V2.md.
(function (g) {
  'use strict';
  const Q = g.CharQuad; if (!Q) return;
  (g.CharPuppets = g.CharPuppets || {}).orangecat = Q.make({
    name: 'orangecat', seed: 17, voice: 'meow', curl: true,
    body: { settle: 1, length: 72, chest: 52, leg: 30, head: 38, neck: 14, tail: 70, tailCarry: 52, tailCurve: 4, tuck: 0.0, thick: 1.35, mass: 9, neckAngle: 40, headAngle: -2, neckThick: 1.05, gallop: false, trotAt: 5.2, ramp: 0.45 },
    look: 'v2',
    v2: {
      palette: { coat: '#f59a3a', cream: '#fff3df', mark: '#d0602a', inner: '#f6aca0', claw: '#ffffff' }, tint: { shade: '#bd5440', rim: '#ffe49a' },
      R: 0.345, paw: 0.092, line: 0.84, neck1: 0.70, fat: 1.24, width: 1.12, socks: { front: 0.30, hind: 0.24 }, bib: { w: 0.62 }, under: { w: 0.52, up: 0.05 },
      pattern: { type: 'stripes', n: 7, w: 0.10, legs: 1, neck: 2, neckFrom: 0.3, tail: 1 }, tail: { r: [0.11, 0.115, 0.12, 0.125, 0.13, 0.115], tip: '#fff3df' },
      head: {
        yaw: 30, seat: [0.26, 0.18], skull: [[0, 0, 0, 0.95], [0.10, -0.30, -0.44, 0.68], [0.10, -0.30, 0.44, 0.68]],
        ears: { type: 'prick', lon: 58, lat: 54, len: 0.62, w: 0.40, dir: [-0.08, 0.90, 0.42], out: 0.82, fur: '#fff3df' },
        cheek: { n: 2, r: 1.06, spike: 0.20, from: -8, to: -52 },
        muzzle: { len: 1.10, w0: 0.38, w1: 0.27, u0: -0.33, u1: -0.35, wide: 0.13, color: '#fff3df', gape: 44 }, nose: { w: 0.13, h: 0.12, color: '#ef7f7c', rim: '#ffd9d4' }, whiskers: 1, smile: 1.4, lid: 0.22, lip: { w: 3.6 },
        eyes: { lon: 31, lat: 2, w: 22, h: 25, c: ['#3f6a1c', '#8fbf3a', '#f2f7a0'], iris: 1.18, pupil: 0.54, slit: 0.7 },
        lines: [[16, 76, 19, 62, 15, 48], [38, 64, 42, 54, 38, 44], [84, 18, 72, 10, 62, 8], [86, -8, 73, -12, 62, -17]].map(a => ({ w: 0.11, pts: [[a[0], a[1], 1.04], [a[2], a[3], 1.04], [a[4], a[5], 1.04]] })).concat({ one: 1, w: 0.11, pts: [[0, 82, 1.04], [1, 64, 1.04], [0, 42, 1.03]] }),
        patches: [{ color: 'cream', pts: [[-12, -10], [-34, -24], [-64, -34], [-90, -84], [90, -84], [64, -34], [34, -24], [12, -10]] }],
      },
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
