/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// puppets/bear.js - a big chestnut bear with a cream crescent on the chest and long pale claws.
// The motion is src/quad.js (body numbers); the look is `v2`, drawn by src-human/8-beast.js. Format: docs/ANIMALS-V2.md.
(function (g) {
  'use strict';
  const Q = g.CharQuad; if (!Q) return;
  (g.CharPuppets = g.CharPuppets || {}).bear = Q.make({
    name: 'bear', seed: 9, voice: 'roar',
    body: { length: 128, chest: 84, leg: 58, head: 60, neck: 26, tail: 14, ear: 'round', tuck: 0.0, thick: 1.75, paw: 1, mass: 260,
      tailWidth: [0.2, 0.15], tailCarry: -30, neckAngle: 16, headAngle: -4, neckThick: 0.98, gallop: 'rotary', trotAt: 4, gallopAt: 9 },
    look: 'v2',
    v2: {
      palette: { coat: '#8a5136', cream: '#f3dcb2', mark: '#4a2822', inner: '#c98d6a', claw: '#fbeccb' },
      tint: { shade: '#4f2a32', rim: '#f2b878' }, R: 0.245, paw: 0.098, claw: 1.25, toe: 0.92, ankle: 1.0, neck1: 0.86, fat: 1.04, width: 1.12, legs: 1.0,
      tail: { r: [0.12, 0.12, 0.12, 0.11, 0.10, 0.08] },
      crescent: '#f3dcb2',
      head: {
        yaw: 34, seat: [0.34, 0.10], skull: [[0, 0, 0, 0.98], [0.08, -0.30, -0.38, 0.66], [0.08, -0.30, 0.38, 0.66]],
        ears: { type: 'round', lon: 62, lat: 48, len: 0.42, w: 0.31, dir: [-0.10, 0.84, 0.50] },
        cheek: { n: 3, r: 1.05, spike: 0.16, from: 2, to: -66 },
        muzzle: { len: 1.42, w0: 0.50, w1: 0.34, u0: -0.26, u1: -0.30, wide: 0.09, color: '#d9a877', gape: 32, pads: 0 },
        nose: { w: 0.24, h: 0.20, color: '#33202a' }, teeth: 0.8,
        eyes: { lon: 27, lat: 9, w: 17, h: 20, c: ['#1c1014', '#4a2418', '#a8602c'], iris: 1.2, pupil: 0.62, brow: { up: 25, w: 11, color: '#6a3a2a' } },
      },
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
