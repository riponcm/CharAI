/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Saraswati: white sari with blue and gold trim, veena, scripture and rosary, white flowers in her long hair.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'saraswati', look: 'v2',
    body: { height: 1.71, weight: 0.12, bust: 0.3, hips: 1.02, neck: 1.06 },
    motion: { weight: 0.3, energy: 0.45, age: 'adult' },
    skin: '#e6b48c',
    face: { eyes: { color: 'blue', w: 0.22, h: 0.265 }, nose: 0, jaw: 0.47, chin: 1.0, smile: 0.5, brow: { t: 6, c: '#1a1a2a' }, lashes: true, lips: '#c4506a', earrings: '#f0b42a', bindi: '#2f5fc0', tikka: '#2f5fc0' },
    hair: { style: 'long', length: 2.0, color: '#1c1a2c', fringe: 'none', flowers: '#ffffff' },
    wear: {
      arms: { back: [{ hold: 'scripture', side: 'far' }, { hold: 'rosary', side: 'near' }] },
      top: { color: '#fbfaf4', sleeves: 0.6, length: 0.1, collar: 'round', trim: '#2f6fc4' },
      legs: { type: 'skirt', color: '#fbfaf4', length: 1.9, wide: 0.5, hem: '#2f6fc4' },
      sari: { color: '#fbfaf4', trim: '#e9b23a' },
      necklace: '#f0b42a',
      bangles: { color: '#f0b42a', trim: '#2f6fc4' },
      hold: { type: 'veena', color: '#b5622a' },
    },
    shoes: 'bare',
  };
});
