/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A small, sharp grandmother in a cream sari with a blue border, round glasses and a silver bun.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'dadi', look: 'v2',
    body: { height: 1.50, weight: 0.38, belly: 0.15, hunch: 0.15 },
    motion: { weight: 0.5, energy: 0.3, age: 'elder' },
    skin: '#b27a54',
    face: { eyes: { color: 'brown', w: 0.18, h: 0.21 }, nose: 18, jaw: 0.56, smile: 0.7, brow: { t: 7, c: '#d6d4da' }, glasses: '#2a2438', wrinkles: true, earrings: '#f2c14e', bindi: '#8a2036' },
    hair: { style: 'bun', color: '#d6d4da' },
    wear: {
      top: { color: '#2f5fa8', sleeves: 0.7, length: 0.1, collar: 'round' },
      legs: { type: 'skirt', color: '#f6ecd6', length: 1.88, wide: 0.5, hem: '#2f5fa8' },
      sari: { color: '#f6ecd6', trim: '#2f5fa8' },
      bangles: { color: '#f2b63c', trim: '#f2b63c' },
      cane: '#7a4a2b',
    },
    shoes: { style: 'slipper', color: '#8a4a34' },
  };
});
