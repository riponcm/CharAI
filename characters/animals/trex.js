/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// puppets/trex.js - a big friendly T. rex: moss green with plum stripes, a toothy grin, tiny arms that wave and a tuft of orange down.
// The motion is src/biped.js (body numbers); the look is `v2`, drawn by src-human/9-beings.js. Format: docs/ANIMALS-V2.md.
(function (g) {
  'use strict';
  const K = g.CharBiped; if (!K) return;
  (g.CharPuppets = g.CharPuppets || {}).trex = K.make({
    name: 'trex', seed: 31, voice: 'roar', call: 'roar',
    body: { feet: 'claw', arms: 'claw', hip: 118, leg: [58, 58, 42], stance: [0.10, -0.06], gap: 23, cad: [0.56, 0.30], duty: [0.64, 0.42], run: 3, lift: [0.17, 0.28], waddle: 4, sway: 6, bob: 5, lean: [1, 7],
      neck: 46, neckAngle: 58, headAngle: -2, head: 100, tail: 190, tailCarry: -6, tailCurve: 4, walk: 1.5, runSpeed: 4.2, ramp: 0.7, height: 238, dip: [30, 78, 0.16], turnTime: 0.5 },
    v2: {
      palette: { coat: '#7fb24a', cream: '#fdeeb8', mark: '#5a4a7c', claw: '#fff0cc', inner: '#fdeeb8' }, tint: { shade: '#3f7a58', shade2: '#5f9a50', rim: '#f0f6a8' }, tintFar: { shade: '#376650' }, shadeOver: '#a3b0c8', shadeOver2: '#ccd6d4',
      trunk: [[-4, 2, 40], [34, 6, 43], [70, 18, 36], [88, 34, 27]], neck: { at: [84, 34], r: [27, 25, 25], bend: 0.10, thrust: 3 }, legs: { at: [2, -4], r: [42, 35, 20, 12.5, 11], toe: 8.8 },
      tail: { at: [-6, 4], r: [39, 32, 25, 18.5, 13, 7.5, 2] }, under: { k: 0.66, at: 0.92, lines: 6 }, stripes: { n: 11, w: 10, from: 0.10, to: 0.95, deg: 66 },
      arms: { at: [78, 14], z: 24, len: 40, r: 7.4 },
      head: {
        R: 0.42, yaw: 36, seat: [0.30, 0.36], skull: [[0, 0, 0, 0.94], [0.30, -0.24, -0.30, 0.72], [0.30, -0.24, 0.30, 0.72]], ears: { type: 'none' }, tuft: { n: 3, len: 0.40, w: 0.72, color: '#f58a3c', f: -0.08 },
        muzzle: { long: 1, len: 2.02, w0: 0.72, w1: 0.56, u0: -0.30, u1: -0.34, wide: 0.16, gape: 30, short: 0.45 }, chin: true, grin: { n: 7, size: 0.86 }, nose: { type: 'hoof' }, smile: 1.8, lip: { w: 5 },
        eyes: { lon: 35, lat: 16, min: 0.30, w: 21, h: 25, c: ['#3a2216', '#8a4a1e', '#f0a844'], iris: 1.2, pupil: 0.58, brow: { up: 22, tilt: -0.2, w: 11, color: '#5a4a7c' } },
      },
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
