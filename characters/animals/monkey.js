/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// puppets/monkey.js - the monkey in the new look: chestnut fur, a heart-shaped face, grasping hands and feet. The motion is src/primate.js.
// The look is `v2`, drawn by src-human/9-wild.js. Format: docs/ANIMALS-V2.md.
(function (g) {
  'use strict';
  const P = g.CharPrimate; if (!P) return;
  const F = '#f8cfa4';
  (g.CharPuppets = g.CharPuppets || {}).monkey = P.make({
    name: 'monkey', seed: 9,
    body: { torso: 54, chest: 30, arm: [31, 31, 13], leg: [24, 24, 17], head: 30, neck: 6, tail: 115 },
    look: 'v2',
    v2: { palette: { coat: '#a4582f', belly: '#f3cf9f', skin: '#e2a274', face: F, cream: F, inner: '#f2a78e', mark: '#5a2a24', tip: '#5a2a24', vine: '#6f8f3a', fruit: '#f6a52c' },
      head: { R: 0.70, yaw: 34, seat: [0.30, 0.56], skull: [[0, 0, 0, 1], [0.16, -0.30, -0.30, 0.62], [0.16, -0.30, 0.30, 0.62]],
        ears: { type: 'round', lon: 82, lat: 4, len: 0.56, w: 0.40, dir: [-0.10, 0.22, 0.95], face: [0.95, 0.1, 0.3], out: 0.86, inner: F },
        tuft: { n: 3, len: 0.30, w: 0.95, f: 0.10 },
        muzzle: { len: 1.20, w0: 0.40, w1: 0.36, u0: -0.44, u1: -0.44, wide: 0.12, color: F, gape: 34, pads: 0 },
        nose: { w: 0.15, h: 0.11, color: '#b8644c', up: 0.66 }, blush: 1,
        eyes: { lon: 25, lat: 6, w: 20, h: 25, c: ['#3a1c14', '#8a4a20', '#f0a848'], brow: { up: 27, tilt: 0.0, w: 8, color: '#6e3420' } },
        patches: [{ color: 'face', pts: [[0, 26], [-16, 38], [-38, 36], [-54, 14], [-54, -16], [-60, -50], [0, -88], [60, -50], [54, -16], [54, 14], [38, 36], [16, 38]] }] } },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
