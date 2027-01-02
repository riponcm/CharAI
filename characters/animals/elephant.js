/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// puppets/elephant.js - the elephant in the new look: dusk-blue hide, rose ears, ivory tusks. The motion is src/trunk.js.
// The look is `v2`, drawn by src-human/9-wild.js. Format: docs/ANIMALS-V2.md.
(function (g) {
  'use strict';
  const T = g.CharTrunk; if (!T || !g.CharQuad) return;
  (g.CharPuppets = g.CharPuppets || {}).elephant = T.make({
    name: 'elephant', seed: 5,
    body: { length: 172, chest: 128, leg: 128, head: 128, neck: 18, tail: 80, trunk: 1.42, tusk: 0.55, ear: 1.15, walk: 105, charge: 240 },
    look: 'v2',
    v2: { palette: { coat: '#8f9cc0', inner: '#f0a9ac', tusk: '#fff3d8', nail: '#f3e2cf', tuft: '#3a3558', mouth: '#a8405c', eye: ['#3a2418', '#8a4d22', '#e9a24a'] },
      tint: { rim: '#ffe6c0' }, freckle: '#f0a9ac', ear: 1.75, tusk: 1 },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
