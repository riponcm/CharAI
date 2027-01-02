/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A shy giant of the forest, shaggy red-brown fur from head to ankle and big bare feet.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'bigfoot', look: 'v2',
    body: { height: 2.2, weight: 0.5, belly: 0.1, muscle: 0.7, shoulders: 1.15, arms: 1.18, hands: 1.2, feet: 1.25, legs: 0.92, hunch: 0.25 },
    motion: { weight: 1, energy: 0.4, age: 'adult' },
    skin: '#b98a68',
    face: { eyes: { color: 'brown', w: 0.18, h: 0.21, gap: 25 }, nose: 0, smile: 0.4, beast: { type: 'ape', palette: { coat: '#93502c', face: '#c99a78', mark: '#4a2418' } }, brow: { tilt: 0.3 } },
    hair: { style: 'bald', color: '#93502c' },
    wear: {
      fur: { color: '#93502c', full: true },
    },
    shoes: 'bare',
  };
});
