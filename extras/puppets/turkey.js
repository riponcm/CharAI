/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// puppets/turkey.js - a proud turkey: a great fanned tail, a round bronze body, a blue-grey head and a red wattle.
// The motion is src/biped.js (body numbers); the look is `v2`, drawn by src-human/9-beings.js. Format: docs/ANIMALS-V2.md.
(function (g) {
  'use strict';
  const K = g.CharBiped; if (!K) return;
  (g.CharPuppets = g.CharPuppets || {}).turkey = K.make({
    name: 'turkey', seed: 27, voice: 'gobble',
    body: { feet: 'web', arms: 'wing', hip: 46, stance: [0.14, -0.08], gap: 9, cad: [0.92, 0.46], duty: [0.62, 0.50], run: 4, lift: [0.30, 0.46], waddle: 4, sway: 2.4, bob: 1.8, lean: [0, 8], neck: 50, neckAngle: 78, headAngle: 0, head: 34, tailCarry: 30, walk: 1.9, runSpeed: 5.2, ramp: 0.35, height: 158, belly: 36, sit: 0.92, dip: [40, 110, 0.12], quiet: 0 },
    v2: {
      palette: { coat: '#7a412f', head: '#8fb0c4', neck: '#7f9fb8', red: '#d9422f', belly: '#54303a', wing: '#8a4d33', flight: '#e9d3ae', beak: '#f2c45a', scale: '#2f1a26' }, tint: { shade: '#46263a', rim: '#ffb070' }, line: 0.78, sh: 0.20,
      trunk: [[-32, 14, 13], [-14, 10, 25], [8, 9, 31], [25, 17, 25]], neck: { at: [26, 26], r: [19, 9.5, 9], bend: -0.16, thrust: 5 }, legs: { at: [2, -12], r: [7, 3.4], foot: '#e08a6a', toe: 15, bird: 1 },
      tailFan: { at: [-20, 12], len: 92, n: 13, wide: 108 }, scallop: {},
      patches: [{ color: 'red', wrap: 30, pts: [[14, 56], [24, 50], [34, 52, 0], [46, 48], [60, 70], [50, 100], [10, 100]] }, { color: 'neck', wrap: 30, pts: [[8, 66], [26, 63], [50, 66], [60, 80], [50, 110], [8, 110]] }],
      arms: { at: [6, 20], z: 27, len: 56, w: 16, rest: 4, color: '#8d4b31', second: '#6a3630', shingle: ['#f0cf94', '#3b2130'] },
      head: { bird: 1, R: 0.48, yaw: 44, seat: [0.10, 0.44], beak: { len: 0.62, w: 0.30, h: 0.30, u: -0.10, hook: 1 }, wattle: { color: '#e0402f' },
        eyes: { lon: 38, lat: 16, w: 20, h: 23, c: ['#2a1420', '#6a3420', '#d99a4a'], iris: 1.2, pupil: 0.6 } },
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
