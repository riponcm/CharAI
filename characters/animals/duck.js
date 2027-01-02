/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// puppets/duck.js - a cheerful drake: bottle-green head, white collar, chestnut breast, a blue wing bar and two curled tail feathers.
// The motion is src/biped.js (body numbers); the look is `v2`, drawn by src-human/9-beings.js. Format: docs/ANIMALS-V2.md.
(function (g) {
  'use strict';
  const K = g.CharBiped; if (!K) return;
  (g.CharPuppets = g.CharPuppets || {}).duck = K.make({
    name: 'duck', seed: 33, voice: 'quack',
    body: { feet: 'web', arms: 'wing', hip: 32, stance: [0.14, -0.08], gap: 7.5, cad: [0.80, 0.40], duty: [0.62, 0.50], run: 4, lift: [0.26, 0.42], waddle: 9, sway: 3.2, bob: 1.6, lean: [0, 5], neck: 24, neckAngle: 76, headAngle: 0, head: 30, tailCarry: 24, walk: 2.0, runSpeed: 4.6, ramp: 0.35, height: 96, belly: 21, sit: 0.90, dip: [26, 98, 0.12], quiet: 0 },
    v2: {
      palette: { coat: '#e8dcd2', head: '#2f8f62', breast: '#9a4f3a', belly: '#fff6ea', wing: '#b8968a', flight: '#6a5570', beak: '#ffb72e', collar: '#fffaf0' }, tint: { shade: '#a98a9c', rim: '#fffaf0' }, line: 0.66, sh: 0.20,
      trunk: [[-30, 14, 8.5], [-17, 7, 17], [3, 4, 21], [19, 11, 17]], neck: { at: [20, 14], r: [14, 10.5, 10.5], bend: 0.14, thrust: 3 }, legs: { at: [2, -8], r: [4.4, 3.2], foot: '#ff9436', toe: 9.5, web: 0.60 },
      patches: [{ color: 'belly', wrap: 30, pts: [[-40, -6], [-20, -7], [4, -11], [18, -8], [20, -30], [-40, -30]] }, { color: 'breast', wrap: 24, pts: [[15, 34], [9, 20], [9, 6], [16, -6], [30, -14], [50, 0], [46, 32], [34, 34]] }, { color: 'collar', wrap: 40, pts: [[4, 27, 0], [22, 23, 0], [42, 27, 0], [42, 33, 0], [23, 29.5, 0], [4, 33, 0]] }, { color: 'head', wrap: 40, pts: [[4, 33], [23, 29.5], [42, 33], [46, 70], [4, 70]] }],
      fan: { at: [-30, 15], len: 17, w: 4.6, color: '#fff6ea', curl: 8, curlC: '#3a3a52', spread: 0.26 },
      arms: { at: [6, 12], z: 15, len: 37, w: 8.8, rest: -4, color: '#cdb6aa', bar: '#3f8af0' },
      head: { bird: 1, R: 0.52, yaw: 40, seat: [0.16, 0.42], bill: { len: 0.80, w: 0.34, u: -0.18 },
        eyes: { lon: 36, lat: 19, w: 20, h: 24, c: ['#1c1420', '#4a2a22', '#c07a3a'], iris: 1.25, pupil: 0.62 } },
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
