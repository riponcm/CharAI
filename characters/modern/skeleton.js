/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A dancing gentleman skeleton in a top hat, a bow tie and black clothes printed with bones.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'skeleton', look: 'v2',
    body: { height: 1.74, weight: 0, legs: 1.08, shoulders: 1.02 },
    motion: { weight: 0.05, energy: 0.9, age: 'adult' },
    skin: '#f4f0e4',
    hair: { style: 'bald' },
    face: { kind: 'skull', color: '#f4f0e4', smile: 0.9 },
    hat: { type: 'tophat', color: '#3d3564', band: '#e0364a' },
    wear: {
      top: { color: '#322c4c', sleeves: 1.8, length: 0.35, collar: 'none' },
      legs: { color: '#322c4c', length: 1.85 },
      bones: '#f4f0e4', bowtie: '#e0364a',
    },
    shoes: { style: 'shoe', color: '#e0364a', sole: '#f4f0e4' },
  };
});
