/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// puppets/snake.js - the snake in the new look: honey scales, plum saddles, a forked tongue. The motion is src/serpent.js.
// The look is `v2`, drawn by src-human/9-wild.js. Format: docs/ANIMALS-V2.md.
(function (g) {
  'use strict';
  const S = g.CharSerpent; if (!S) return;
  (g.CharPuppets = g.CharPuppets || {}).snake = S.make({
    name: 'snake',
    body: { length: 260, thick: 16, head: 23, headWidth: 13, neck: 0.6, taper: 0.42, wave: 0.42, sway: 0.055, rear: 0.42, strike: 0.32 },
    look: 'v2',
    v2: { palette: { coat: '#f2b544', mark: '#7a2f5a', edge: '#fbe3a4', belly: '#fff2cf', tongue: '#ef4a5c', inner: '#f6a9a0' }, headLen: 1.6, pattern: { every: 0.105, width: 0.72, from: 0.17 },
      head: { yaw: 48, pitch: 0, ears: { type: 'none' }, skull: [[0, 0, 0, 0.78], [0.16, -0.10, -0.36, 0.60], [0.16, -0.10, 0.36, 0.60]],
        muzzle: { long: 1, len: 1.86, w0: 0.66, w1: 0.46, u0: -0.10, u1: -0.20, wide: 0.14, gape: 46 }, nose: { type: 'hoof' }, teeth: 1.3, chin: '#fff2cf', smile: 0.9,
        patches: [{ color: 'mark', pts: [[-20, 40], [0, 24, 1], [20, 40], [34, 70], [60, 100], [-60, 100], [-34, 70]] }], lines: [{ w: 0.13, color: 'mark', pts: [[52, 4, 1.03], [74, -4, 1.03], [96, -14, 1.03]] }],
        eyes: { lon: 38, lat: 24, w: 24, h: 25, r: 0.92, min: 0.4, slit: 0.42, pupil: 0.78, iris: 1.15, c: ['#2f7a3a', '#5fbf4a', '#e2f08a'], brow: { up: 20, tilt: 0.5, w: 7 } } } },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
