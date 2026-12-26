/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Lakshmi: red and gold sari, crown and golden aura, four arms with two lotuses, a pot of gold and blessing.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'lakshmi', look: 'v2',
    body: { height: 1.68, weight: 0.2, bust: 0.35, hips: 1.08 },
    motion: { weight: 0.35, energy: 0.4, age: 'adult' },
    skin: '#eab58a',
    face: { eyes: { color: 'brown', w: 0.225, h: 0.27 }, nose: 0, jaw: 0.48, smile: 0.6, brow: { t: 6, c: '#2a1614' }, lashes: true, lips: '#c8202e', earrings: '#f6c23a', bindi: '#c8242f', nosering: '#ffcf5a', aura: { color: '#f8cc52', rays: true } },
    hair: { style: 'wavy', length: 1.7, color: '#2a1614', fringe: 'none' },
    hat: { type: 'mukut', color: '#f6b92c', gem: '#d81f36', trim: '#1f8a6a', tall: 0.95 },
    wear: {
      arms: { back: [{ hold: { type: 'lotus', color: '#f58cb0' }, side: 'far' }, { hold: { type: 'lotus', color: '#f58cb0' }, side: 'near' }] },
      top: { color: '#c4162c', sleeves: 0.6, length: 0.1, collar: 'round', trim: '#f6b92c' },
      legs: { type: 'skirt', color: '#d01c30', length: 1.9, wide: 0.6, hem: '#f6b92c' },
      sari: { color: '#d01c30', trim: '#f6b92c' },
      necklace: '#f6c23a',
      bangles: { color: '#f6b92c', trim: '#c4162c' },
      hold: { type: 'goldpot', hand: 'far' },
    },
    shoes: 'bare',
  };
});
