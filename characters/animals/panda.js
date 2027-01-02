/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// puppets/panda.js - a round black and white panda with drooping eye patches, chewing a sprig of bamboo.
// The motion is src/quad.js (body numbers); the look is `v2`, drawn by src-human/8-beast.js. Format: docs/ANIMALS-V2.md.
(function (g) {
  'use strict';
  const Q = g.CharQuad; if (!Q) return;
  (g.CharPuppets = g.CharPuppets || {}).panda = Q.make({
    name: 'panda', seed: 12, voice: 'bleat',
    body: { settle: 1, length: 112, chest: 84, leg: 48, head: 60, neck: 22, tail: 12, tuck: 0.0, thick: 1.8, paw: 1, mass: 110,
      tailCarry: -20, neckAngle: 22, headAngle: -4, neckThick: 1.0, gallop: 'rotary', trotAt: 4, gallopAt: 9 },
    look: 'v2',
    v2: {
      palette: { coat: '#fdf4e6', cream: '#fffaf0', mark: '#37304a', ear: '#37304a', paw: '#37304a', inner: '#5a4c66', claw: '#e9dcd6' },
      tint: { shade: '#c9a8b8', shade2: '#e8d2d2', rim: '#ffffff' }, tintFar: { shade: '#2a2438', rim: '#6f6286' }, legOver: 1, legColor: '#37304a', lineC: 'rgba(120,104,146,.85)', shadeOver: '#cbaac4', shadeOver2: '#e8d2da',
      R: 0.29, paw: 0.105, toe: 0.86, ankle: 1.0, neck1: 0.84, fat: 1.08, width: 1.14, legs: 1.0,
      tail: { r: [0.13, 0.14, 0.14, 0.13, 0.12, 0.10] }, saddle: { from: 0.60, to: 0.86, deg: 178, color: '#37304a' }, shaggy: 1,
      head: {
        yaw: 30, seat: [0.36, 0.14], skull: [[0, 0, 0, 0.97], [0.06, -0.28, -0.42, 0.68], [0.06, -0.28, 0.42, 0.68]],
        ears: { type: 'round', lon: 64, lat: 46, len: 0.44, w: 0.33, dir: [-0.10, 0.84, 0.50] },
        cheek: { n: 3, r: 1.06, spike: 0.12, from: 0, to: -62 },
        muzzle: { len: 1.24, w0: 0.32, w1: 0.27, u0: -0.34, u1: -0.34, wide: 0.10, color: '#fffaf0', gape: 32, pads: 0 },
        nose: { w: 0.19, h: 0.15, color: '#2c2438' }, sprig: 1, smile: 0.9,
        patches: [{ color: 'mark', pts: [[-19, 17], [-31, 27], [-46, 15], [-55, -11], [-42, -19], [-24, -5]] }, { color: 'mark', pts: [[19, 17], [31, 27], [46, 15], [55, -11], [42, -19], [24, -5]] }],
        eyes: { lon: 32, lat: 6, w: 17, h: 20, c: ['#2a1a1c', '#6a3a22', '#d08a44'], iris: 1.15, pupil: 0.56 },
      },
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
