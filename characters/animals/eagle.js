/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// puppets/eagle.js - the eagle in the new look: chocolate wings with golden bars, cream hood, hooked beak. The motion is src/wing.js.
// The look is `v2`, drawn by src-human/9-wild.js. Format: docs/ANIMALS-V2.md.
(function (g) {
  'use strict';
  const W = g.CharWing; if (!W) return;
  (g.CharPuppets = g.CharPuppets || {}).eagle = W.make({
    name: 'eagle', seed: 2,
    body: { body: 66, depth: 34, head: 27, tail: 42, leg: 34, wing: [26, 34, 26], primary: 54, secondary: 34, cruise: 170 },
    look: 'v2',
    v2: { palette: { coat: '#8a4f30', flight: '#3f2a44', second: '#653a3a', band: '#e8a94a', head: '#fdf0dc', tail: '#fdf0dc', beak: '#f9b52e', browC: '#f1d9ba' },
      head: { R: 0.60, yaw: 42, beak: { len: 0.78, w: 0.34, h: 0.40, u: -0.14, hook: 1 }, crest: { n: 3, len: 0.26, a0: 104, a1: 168 },
        eyes: { lon: 36, lat: 8, w: 23, h: 24, min: 0.45, iris: 1.05, pupil: 0.5, brow: 12, c: ['#a8641c', '#f0b32c', '#fff08a'] } } },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
