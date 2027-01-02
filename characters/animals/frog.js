/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// puppets/frog.js - the frog in the new look: leaf green, gold eyes, round toe pads. The motion is src/hopper.js.
// The look is `v2`, drawn by src-human/9-wild.js. Format: docs/ANIMALS-V2.md.
(function (g) {
  'use strict';
  const H = g.CharHopper; if (!H) return;
  (g.CharPuppets = g.CharPuppets || {}).frog = H.make({
    name: 'frog',
    body: { length: 50, thigh: 0.52, shin: 0.5, foot: 0.64, arm: 0.2, fore: 0.21, hand: 0.13, eye: 0.1, sitPitch: 24 },
    look: 'v2',
    v2: { palette: { coat: '#7cc243', mark: '#3f8f3c', belly: '#fff2cf', web: '#f79a4a', stripe: '#d8ee6a', tongue: '#f27a88', eye: ['#a8641c', '#f7b52c', '#fff08a'] } },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
