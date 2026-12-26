/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// puppets/capybara.js - a calm capybara with half-closed eyes and an orange balanced on its head.
// The motion is src/quad.js (body numbers); the look is `v2`, drawn by src-human/8-beast.js. Format: docs/ANIMALS-V2.md.
(function (g) {
  'use strict';
  const Q = g.CharQuad; if (!Q) return;
  (g.CharPuppets = g.CharPuppets || {}).capybara = Q.make({
    name: 'capybara', seed: 15, voice: 'purr', stretch: false,
    body: { settle: 1, length: 112, chest: 74, leg: 38, head: 54, neck: 22, tail: 8, tailCarry: -40, neckAngle: 34, headAngle: -3, neckThick: 1.15, tuck: 0.0, thick: 1.5, mass: 55, gallop: 'transverse', trotAt: 4.4, gallopAt: 10 },
    look: 'v2',
    v2: {
      palette: { coat: '#b0744a', cream: '#e3b684', mark: '#6a4034', inner: '#8a5444', muzzle: '#8a5644', paw: '#6e4a42' }, tint: { shade: '#7a4644', rim: '#f6cf95' },
      R: 0.27, paw: 0.080, toe: 0.96, ankle: 0.9, neck1: 0.92, fat: 1.06, width: 1.05,
      tail: { r: [0.05, 0.05, 0.05, 0.045, 0.04, 0.03] }, shaggy: 1,
      head: {
        yaw: 44, seat: [0.42, 0.18], skull: [[0, 0, 0, 0.92], [0.24, -0.26, -0.22, 0.72], [0.24, -0.26, 0.22, 0.72]],
        ears: { type: 'round', lon: 104, lat: 52, len: 0.32, w: 0.23, dir: [-0.20, 0.84, 0.50] },
        muzzle: { long: 1, len: 1.86, w0: 0.68, w1: 0.60, u0: -0.24, u1: -0.30, wide: 0.12, gape: 16, short: 0.5 }, end: { color: 'muzzle', size: 0.80, back: 0.02, drop: -0.24 }, chin: '#c58c5e',
        nose: { type: 'hoof' }, lip: { w: 4.6 }, lid: 0.46, smile: 1, tuft: { n: 3, len: 0.16, w: 0.5 },
        eyes: { lon: 46, lat: 20, w: 19, h: 22, c: ['#1c1014', '#3c1e1a', '#8a5230'], iris: 1.25, pupil: 0.62, brow: { up: 22, w: 8, color: '#7a4a38' } },
        topping: { type: 'orange' },
      },
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
