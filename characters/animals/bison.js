/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// puppets/bison.js - a heavy American bison: a high hump, a shaggy dark front half with a beard, short curved horns and light hindquarters.
// The motion is src/quad.js (body numbers); the look is `v2`, drawn by src-human/8-beast.js. Format: docs/ANIMALS-V2.md.
(function (g) {
  'use strict';
  const Q = g.CharQuad; if (!Q) return;
  (g.CharPuppets = g.CharPuppets || {}).bison = Q.make({
    name: 'bison', seed: 14, voice: 'roar', wag: false,
    body: { length: 150, chest: 84, leg: 74, head: 58, neck: 30, tail: 60, ear: 'none', tuck: 0.30, settle: true, thick: 1.10, paw: 1, foot: 'hoof', mass: 800,
      tailWidth: [0.08, 0.10], tailCarry: -48, tailCurve: 4, neckAngle: 4, headAngle: -18, trotAt: 3.4, gallopAt: 8.5, neckThick: 1.1, hump: { n: 1, size: 0.42, at: 0.80 } },
    look: 'v2',
    v2: {
      palette: { coat: '#b0713f', cream: '#e9c79a', mark: '#4b2a26', robe: '#4b2a26', cape: '#7b472d', inner: '#d59a80', hoof: '#3f2c34', horn: '#e6d2ae', brush: '#4b2a26' },
      tint: { shade: '#7c4236', rim: '#ffcf8e' }, R: 0.215, hoof: 0.052, cloven: 1, hoofHigh: 0.95, hoofWide: 1.1, neck1: 0.90, legs: 0.98,
      tail: { r: [0.075, 0.055, 0.045, 0.04, 0.04, 0.036], brush: 0.34 }, robe: { hump: 0.62 },
      head: {
        yaw: 40, seat: [-0.10, 0.10], down: 22, coat: '#5c342b', skull: [[0, 0, 0, 0.94], [0.28, -0.24, -0.20, 0.70], [0.28, -0.24, 0.20, 0.70]],
        horns: { type: 'curve', lon: 78, lat: 40, size: 1.0 }, mop: { size: 1 }, beard: { size: 1 },
        ears: { type: 'leaf', lon: 92, lat: 16, len: 0.44, w: 0.20, dir: [-0.42, -0.10, 0.80], face: [0.9, 0.1, 0.2] },
        cheek: { n: 4, r: 1.06, spike: 0.26, from: 4, to: -74, color: '#4b2a26' },
        muzzle: { long: 1, len: 1.62, w0: 0.60, w1: 0.50, u0: -0.30, u1: -0.50, wide: 0.13, gape: 20, short: 0.4 }, chin: '#4b2a26',
        nose: { type: 'hoof' }, lip: { w: 5 }, end: { color: '#33222a', size: 0.94, back: 0.02, drop: 0.2 },
        eyes: { lon: 42, lat: 4, w: 19, h: 20, c: ['#1c0f12', '#5a2a18', '#c47a34'], iris: 1.25, pupil: 0.58, brow: { up: 20, tilt: 0.5, w: 9, color: '#2f1a1c' } },
      },
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
