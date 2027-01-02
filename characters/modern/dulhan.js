/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// The bride: orange-red sari with a cream flowered border, pink dupatta, red flowers round a low bun, green bangles.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'dulhan', look: 'v2',
    body: { height: 1.66, weight: 0.18, bust: 0.33, hips: 1.08 },
    motion: { weight: 0.35, energy: 0.45, age: 'adult' },
    skin: '#d39566',
    face: { eyes: { color: 'brown', w: 0.23, h: 0.275 }, nose: 0, jaw: 0.48, smile: 0.6, brow: { t: 6, c: '#1e1218' }, lashes: true, lips: '#c4263c', earrings: '#f0b42a', bindi: '#c8242f', tikka: '#d8243c', nosering: '#ffcf5a' },
    hair: { style: 'chignon', color: '#1e1218', tie: '#f0b42a', flowers: '#d81f38' },
    wear: {
      top: { color: '#c22a22', sleeves: 0.6, length: 0.1, collar: 'round', trim: '#ffe9bc' },
      legs: { type: 'skirt', color: '#e8461f', length: 1.9, wide: 0.6, hem: '#ffe9bc' },
      sari: { color: '#e8461f', trim: '#ffe9bc' },
      stole: { color: '#f0609a', trim: '#ffe9bc' },
      necklace: '#f0b42a',
      beads: { color: '#f0b42a', arms: false, wrists: false },
      bangles: { color: '#1f9a52', trim: '#f0b42a' },
    },
    shoes: { style: 'chappal', color: '#c22a22' },
  };
});
