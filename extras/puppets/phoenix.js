/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// puppets/phoenix.js - a phoenix: crimson and gold wings, a crest of flames and five long tail plumes with a teal eye at the end.
// The motion is src/wing.js, as the eagle's; the look is `v2`, drawn by src-human/9-wild.js and 9-beings.js. Format: docs/ANIMALS-V2.md.
(function (g) {
  'use strict';
  const W = g.CharWing; if (!W) return;
  (g.CharPuppets = g.CharPuppets || {}).phoenix = W.make({
    name: 'phoenix', seed: 5,
    body: { body: 60, depth: 30, head: 27, tail: 40, leg: 42, wing: [27, 36, 28], primary: 62, secondary: 38, cruise: 190 },
    look: 'v2',
    v2: { palette: { coat: '#d8362f', flight: '#b8263f', second: '#f7852c', band: '#ffd24a', head: '#ffab35', tail: '#f4632a', beak: '#ffe08a', browC: '#ffd98a' }, headShade: '#d8552f', primTip: '#ffab35', tint: { shade: '#8a1f4c', rim: '#ffc46a' },
      plumes: { len: 165, w: 8.2, set: [[0.30, 0.78, '#a8244c'], [-0.30, 0.82, '#a8244c'], [0.15, 0.92, '#e23f2c'], [-0.14, 0.95, '#e23f2c'], [0, 1.08, '#f58a2c']] },
      head: { R: 0.60, yaw: 42, beak: { len: 0.66, w: 0.30, h: 0.34, u: -0.14, hook: 1 }, flames: { colors: ['#ffc23a', '#f4502c', '#ff8a2c'], size: 1.0 },
        patches: [{ color: '#fff0b8', pts: [[-10, 6], [-34, 22], [-58, 10], [-54, -16], [-30, -24], [-10, -14]] }, { color: '#fff0b8', pts: [[10, 6], [34, 22], [58, 10], [54, -16], [30, -24], [10, -14]] }],
        eyes: { lon: 36, lat: 8, w: 22, h: 25, min: 0.42, iris: 1.12, pupil: 0.52, brow: 10, c: ['#0f5a66', '#2fb6a8', '#c8ffe2'] } } },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
