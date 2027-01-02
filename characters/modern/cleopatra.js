/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A queen of the Nile with a glossy black bob, a gold cobra circlet, a broad gold and turquoise collar and a white gown.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'cleopatra', look: 'v2',
    body: { height: 1.68, weight: 0.15, bust: 0.35, neck: 1.1 },
    motion: { weight: 0.35, energy: 0.35, age: 'adult' },
    skin: '#a9663c',
    face: {
      eyes: { color: 'amber', w: 0.23, h: 0.24 },
      nose: { bridge: true }, jaw: 0.49, chin: 0.98, cheek: 0.9, smile: 0.3,
      lashes: true, lips: '#a32e3c', earrings: '#f4bc2c', blush: 0.5,
      brow: { t: 7, c: '#171220' },
    },
    hair: { style: 'bob', color: '#1b1626', fringe: 'full' },
    hat: { type: 'circlet', color: '#f4bc2c', gem: '#17a7a0' },
    wear: {
      top: { color: '#fbf5e6', sleeves: 0, length: 1.75, flare: 1.1, collar: 'none', trim: '#f4bc2c', hem: '#f4bc2c' },
      shawl: '#17a7a0',
      necklace: '#f4bc2c',
      pendant: { color: '#17a7a0', shape: 'ankh' },
      armor: { color: '#f4bc2c', trim: '#17a7a0', style: 'gold', parts: ['bracers', 'belt'] },
      sash: '#17a7a0',
      legs: { color: '#fbf5e6', length: 0.4 },
    },
    shoes: { style: 'sandal', color: '#d99a1e' },
  };
});
