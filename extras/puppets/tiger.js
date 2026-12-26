/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// puppets/tiger.js - the tiger in the new look: gold eyes, cream cheek ruffs, heavy paws with claws.
// The motion is src/quad.js (body numbers); the look is `v2`, drawn by src-human/8-beast.js. Format: docs/ANIMALS-V2.md.
(function (g) {
  'use strict';
  const Q = g.CharQuad; if (!Q) return;
  const CR = '#fbe9cf';
  const tiger = Q.make({
    name: 'tiger', seed: 5, voice: 'roar',
    body: { length: 150, chest: 62, leg: 68, head: 64, neck: 34, tail: 104, ear: 'round', tuck: 0.25, thick: 1.4, paw: 1.0,
      tailWidth: [0.2, 0.15], tailCarry: -46, tailCurve: 11, neckAngle: 30, headAngle: -6, neckThick: 1.25,
      mass: 200, gallop: 'rotary', trotAt: 3.6, gallopAt: 7, hunter: true },
    look: 'v2',
    v2: {
      palette: { coat: '#f08a35', cream: CR, mark: '#2a1a30', inner: '#f6c9b4', claw: '#fff4dc' },
      tint: { shade: '#b04a45', rim: '#ffe0a0' }, R: 0.232, paw: 0.088, claw: 1, neck1: 0.72,
      under: { w: 0.36 }, bib: { w: 0.70 },
      pattern: { type: 'stripes', n: 10, w: 0.10, fork: 1, legs: 1, neck: 3, neckFrom: 0.20, tail: 1 },
      tail: { r: [0.13, 0.115, 0.105, 0.10, 0.10, 0.09], tip: '#2a1a30' },
      head: {
        yaw: 36, seat: [0.24, 0.10], skull: [[0, 0, 0, 0.98], [0.10, -0.30, -0.36, 0.64], [0.10, -0.30, 0.36, 0.64]],
        ears: { type: 'round', lon: 60, lat: 50, len: 0.52, w: 0.34, dir: [-0.12, 0.86, 0.46], tip: 0.42, fur: '#fff2de' },
        cheek: { n: 4, r: 1.05, spike: 0.24, from: 14, to: -72, color: 'cream' },
        muzzle: { len: 1.22, w0: 0.48, w1: 0.36, u0: -0.30, u1: -0.34, wide: 0.13, color: '#fff6e6', gape: 34, bridge: '#f08a35' },
        nose: { w: 0.23, h: 0.20, color: '#e0706c', rim: '#ffc4b4' }, freckles: '#7a4a56', whiskers: 1, teeth: 1,
        eyes: { lon: 30, lat: 5, w: 21, h: 22, c: ['#a8641c', '#f0b32c', '#fff08a'], iris: 1.05, pupil: 0.46, mark: '#fdeed6', liner: 'mark', brow: { up: 19, tilt: 0.7, w: 8 } },
        patches: [{ color: 'cream', pts: [[-44, -20], [-70, -8], [-100, -20], [-100, -80], [100, -80], [100, -20], [70, -8], [44, -20], [18, -40], [-18, -40]] }, { color: '#fdeed6', pts: [[-16, 24], [-28, 32], [-42, 26], [-30, 18]] }, { color: '#fdeed6', pts: [[16, 24], [28, 32], [42, 26], [30, 18]] }],
        lines: [[16, 74, 22, 60, 17, 47], [36, 66, 42, 54, 38, 43], [8, 60, 12, 50, 9, 40], [66, 40, 60, 31, 51, 28], [82, 20, 70, 13, 60, 12], [80, -12, 67, -13, 55, -19], [84, -30, 70, -31, 58, -37]].map(a => ({ w: 0.10, pts: [[a[0], a[1], 1.04], [a[2], a[3], 1.04], [a[4], a[5], 1.04]] })).concat({ one: 1, w: 0.09, pts: [[0, 82, 1.04], [1, 64, 1.04], [0, 46, 1.03]] }),
      },
    },
  });
  (g.CharPuppets = g.CharPuppets || {}).tiger = tiger;
})(typeof globalThis !== 'undefined' ? globalThis : this);
