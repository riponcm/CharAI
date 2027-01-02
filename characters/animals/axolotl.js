/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// puppets/axolotl.js - a pink axolotl with six feathery gills, stubby legs, a long finned tail and a smile that never goes away.
// The motion is src/quad.js (body numbers); the look is `v2`, drawn by src-human/8-beast.js. Format: docs/ANIMALS-V2.md.
(function (g) {
  'use strict';
  const Q = g.CharQuad; if (!Q) return;
  (g.CharPuppets = g.CharPuppets || {}).axolotl = Q.make({
    name: 'axolotl', seed: 19, voice: 'squeak', stretch: false,
    body: { settle: 1, length: 78, chest: 32, leg: 16, head: 36, neck: 12, tail: 92, tailCarry: -6, tailCurve: 5, tuck: 0.1, thick: 1.5, paw: 1, mass: 4, neckAngle: 16, headAngle: 2, neckThick: 1.3, gallop: false, trotAt: 5, ramp: 0.4 },
    look: 'v2',
    v2: {
      palette: { coat: '#ffa9bf', cream: '#ffe3e2', mark: '#ee6f96', inner: '#ff7d9c', paw: '#ff95b0' }, tint: { shade: '#d56a94', rim: '#fff0e2' },
      R: 0.62, paw: 0.105, toe: 1.25, ankle: 0.70, line: 0.80, neck1: 0.72, fat: 1.04, legs: 1.05, under: { w: 0.40 }, pattern: { type: 'spots', size: 0.05, rows: [[20, 5], [44, 4]] }, shaggy: 1,
      tail: { r: [0.40, 0.34, 0.26, 0.18, 0.11, 0.05], fin: 0.24, finC: '#ff86a6' },
      head: {
        yaw: 32, seat: [0.46, 0.18], skull: [[0, 0, 0, 0.90], [0.14, -0.20, -0.42, 0.70], [0.14, -0.20, 0.42, 0.70]],
        ears: { type: 'none' }, gills: { color: '#f0557f', stalk: '#ffb7c8', len: 0.92 },
        muzzle: { long: 1, len: 1.22, w0: 0.56, w1: 0.44, u0: -0.24, u1: -0.24, wide: 0.26, gape: 26, short: 0.5 }, nose: { type: 'none' }, smile: 2.4, mouth: { u: -0.46, w: 0.70, f: 1.20, up: 0.26, open: 0.34, line: 5.4 }, chin: '#ffe3e2',
        freckles: '#e0648c', eyes: { lon: 42, lat: 10, w: 16, h: 19, c: ['#1c1018', '#3a1a30', '#a04a78'], iris: 1.3, pupil: 0.66 },
      },
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
