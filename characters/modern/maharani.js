/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A queen in a red and gold sari, with a jewel in her parting, a nose ring and stacks of bangles.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'maharani', look: 'v2',
    body: { height: 1.68, weight: 0.2, bust: 0.35, hips: 1.08 },
    motion: { weight: 0.4, energy: 0.45, age: 'adult' },
    skin: '#c98a5c',
    face: { eyes: { color: 'brown', w: 0.215, h: 0.26 }, nose: 0, jaw: 0.49, smile: 0.5, brow: { t: 7, c: '#1e1620' }, lashes: true, lips: '#b8283a', earrings: '#f2c14e', bindi: '#c8242f', tikka: '#2fae7a', nosering: '#ffcf5a' },
    hair: { style: 'chignon', color: '#1e1620', tie: '#fbf6ea' },
    wear: {
      top: { color: '#1f7a5c', sleeves: 0.6, length: 0.1, collar: 'round', trim: '#f2b63c' },
      legs: { type: 'skirt', color: '#c8243c', length: 1.9, wide: 0.5, hem: '#f2b63c' },
      sari: { color: '#c8243c', trim: '#f2b63c' },
      necklace: '#f2c14e',
      bangles: { color: '#f2b63c', trim: '#c8243c' },
    },
    shoes: { style: 'slipper', color: '#f2b63c' },
  };
});
