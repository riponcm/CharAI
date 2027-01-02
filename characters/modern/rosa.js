/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'rosa', look: 'v2',
    body: { height: 1.72, weight: 0.8, belly: 0.3, bust: 0.9, shoulders: 1.06, hips: 1.1 },
    motion: { weight: 0.75, energy: 0.45, age: 'adult' },
    skin: '#e8b08c',
    face: {
      eyes: { color: 'brown', w: 0.2, h: 0.245 },
      jaw: 0.62, chin: 1.02, cheek: 1.01, smile: 0.55,
      brow: { t: 7, c: '#2a1a1f' },
      lips: '#b81f3d', lashes: true, earrings: '#f2b83c',
    },
    hair: { style: 'bun', color: '#2a1a22', fringe: 'side' },
    wear: {
      top: { color: '#8e1f4f', sleeves: 1.8, length: 1.75, flare: 1.4, collar: 'round', trim: '#f2b83c' },
      legs: { color: '#8e1f4f', length: 0.4 },
      belt: '#f2b83c',
      cape: { color: '#f2b83c', length: 0.5 },
    },
    shoes: { style: 'shoe', color: '#f2b83c' },
  };
});
