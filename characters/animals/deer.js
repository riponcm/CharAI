/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// puppets/deer.js - a slender russet stag with pale spots, a white throat and branching antlers.
// The motion is src/quad.js (body numbers); the look is `v2`, drawn by src-human/8-beast.js. Format: docs/ANIMALS-V2.md.
(function (g) {
  'use strict';
  const Q = g.CharQuad; if (!Q) return;
  (g.CharPuppets = g.CharPuppets || {}).deer = Q.make({
    name: 'deer', seed: 4,
    body: { length: 108, chest: 46, leg: 88, head: 44, neck: 62, tail: 18, ear: 'leaf', tuck: 0.45, thick: 1.0, paw: 1,
      tailWidth: [0.34, 0.2], tailCarry: -34, neckAngle: 60, headAngle: -10, neckThick: 0.92,
      foot: 'hoof', mass: 70, trotAt: 4, canterAt: 8, gallopAt: 12, gallop: 'transverse', bound: true, flee: 'bound' },
    look: 'v2',
    v2: {
      palette: { coat: '#c4713f', cream: '#fdeed8', mark: '#f7d8ab', inner: '#f2bfa4', horn: '#ecd4a8', hoof: '#45304a' },
      tint: { shade: '#8a4048', rim: '#ffdf9e' }, R: 0.150, hoof: 0.036, cloven: 1, neck1: 0.70, legs: 1.06,
      under: { w: 0.30 }, bib: { w: 0.34 }, pattern: { type: 'spots', size: 0.062, rows: [[20, 7], [46, 7], [70, 5]] },
      tail: { r: [0.14, 0.15, 0.15, 0.14, 0.12, 0.08], under: '#fdeed8' },
      head: {
        yaw: 40, seat: [0.30, 0.30], skull: [[0, 0, 0, 0.94], [0.28, -0.26, -0.18, 0.66], [0.28, -0.26, 0.18, 0.66]],
        ears: { type: 'leaf', lon: 84, lat: 30, len: 1.05, w: 0.34, dir: [-0.22, 0.42, 0.88], face: [0.85, 0.30, -0.2], fur: '#fdeed8' },
        horns: { size: 1.05, points: 3 }, tuft: { n: 3, len: 0.18, w: 0.5 },
        muzzle: { long: 1, len: 1.72, w0: 0.50, w1: 0.32, u0: -0.30, u1: -0.46, wide: 0.05, gape: 18, short: 0.5 }, chin: 1,
        nose: { w: 0.20, h: 0.18, color: '#33202e' },
        eyes: { lon: 40, lat: 12, w: 22, h: 26, c: ['#170c12', '#4a2016', '#b56a30'], iris: 1.3, pupil: 0.62, mark: '#fdeed8' },
        patches: [{ color: 'cream', pts: [[-20, -46, 1.6], [-52, -30, 1.1], [-86, -50], [-60, -88], [60, -88], [86, -50], [52, -30, 1.1], [20, -46, 1.6]] }],
        end: { color: 'cream' },
      },
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
