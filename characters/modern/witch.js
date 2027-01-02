/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A young witch with wavy orange hair, a plum dress, striped socks, a pointed hat and a broom.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'witch', look: 'v2',
    body: { height: 1.65, weight: 0.1, bust: 0.3, legs: 1.05 },
    motion: { weight: 0.25, energy: 0.75, age: 'adult' },
    skin: '#f4c9ac',
    face: { eyes: { color: 'violet', w: 0.225, h: 0.27 }, lashes: true, nose: 13, jaw: 0.48, smile: 0.8, freckles: true, lips: '#a93a62', brow: { t: 6, c: '#b4501c' } },
    hair: { style: 'wavy', color: '#f07b25', length: 1.6, fringe: 'side' },
    hat: { type: 'wizard', color: '#4a2450', band: '#ff7a2e', trim: '#ffd166' },
    wear: {
      top: { color: '#5a2b62', sleeves: 1.8, length: 0.95, flare: 2, bell: 0.8, ragged: true, trim: '#ff9a3c', collar: 'round' },
      legs: { color: '#5a2b62', length: 0.4 },
      socks: { color: '#ff8c2e', length: 0.9 }, belt: '#ff7a2e',
      hold: { type: 'broom', color: '#9a6436', gem: '#e8ae3c' },
    },
    shoes: { style: 'curl', color: '#2e2038' },
  };
});
