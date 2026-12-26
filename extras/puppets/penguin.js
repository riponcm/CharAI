/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// puppets/penguin.js - a little penguin in a striped winter scarf that waddles, and slides on its tummy when it is in a hurry.
// The motion is src/biped.js (body numbers); the look is `v2`, drawn by src-human/9-beings.js. Format: docs/ANIMALS-V2.md.
(function (g) {
  'use strict';
  const K = g.CharBiped; if (!K) return;
  (g.CharPuppets = g.CharPuppets || {}).penguin = K.make({
    name: 'penguin', seed: 32, voice: 'honk',
    body: { feet: 'web', arms: 'flipper', hip: 26, stance: [0.10, -0.10], gap: 9.5, cad: [0.80, 0.42], duty: [0.62, 0.52], run: 4, lift: [0.30, 0.46], waddle: 9, sway: 3.5, bob: 1.6, lean: [0, 8], neck: 10, neckAngle: 84, headAngle: 0, head: 40, walk: 2.2, runSpeed: 4.8, ramp: 0.35, height: 122, belly: 25, slide: 10, dip: [40, 40, 0.1], quiet: 0 },
    v2: {
      palette: { coat: '#3a4a7c', head: '#3a4a7c', belly: '#fff6e8', cheek: '#ffc94a', beak: '#ff9a3c' }, tint: { shade: '#26305c', shade2: '#303e70', rim: '#a9c4f2' }, shadeOver: '#a3a2d2', shadeOver2: '#cfcfe8', line: 0.80, sh: 0.26,
      trunk: [[-2, 4, 19], [-1, 18, 25.5], [1, 38, 24], [2, 54, 19]], neck: { at: [2, 54], r: [19, 18, 17] }, legs: { at: [1, -2], r: [6, 5], foot: '#ff9a3c', toe: 11, web: 0.62 },
      patches: [{ color: 'belly', wrap: 17, pts: [[10, 64], [2, 50], [0, 32], [2, 12], [9, -4], [20, -14], [44, -10], [44, 60], [24, 70]] }], fan: { at: [-18, 6], len: 15, w: 4.6, color: '#2c3866', n: 1 },
      arms: { at: [-3, 50], z: 17, len: 38, w: 8.4 }, scarf: { at: [2, 59], h: 5.5, r: 18.2, w: 9, l: 25, color: '#e2474f', stripe: '#fff1dc' },
      head: { bird: 1, R: 0.54, yaw: 36, turn: 1, seat: [0.04, 0.42], beak: { len: 0.44, w: 0.26, h: 0.20, u: -0.16, gape: 40 }, blush: 'rgba(255,120,120,.55)',
        patches: [{ color: 'belly', pts: [[0, 22], [-14, 34], [-36, 36], [-56, 16], [-54, -14], [-34, -40], [0, -52], [34, -40], [54, -14], [56, 16], [36, 36], [14, 34]] }, { color: 'cheek', pts: [[-52, 26], [-66, 14], [-72, -8], [-62, -26], [-54, -10], [-52, 8]] }, { color: 'cheek', pts: [[52, 26], [66, 14], [72, -8], [62, -26], [54, -10], [52, 8]] }],
        eyes: { lon: 33, lat: 8, w: 18, h: 22, c: ['#1c1426', '#3a2a4a', '#8a6ab0'], iris: 1.25, pupil: 0.64 } },
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
