/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Durga, the warrior goddess: red and pink sari, tall golden crown, third eye, eight arms with her weapons and a lotus.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'durga', look: 'v2',
    body: { height: 1.84, weight: 0.22, muscle: 0.35, bust: 0.35, hips: 1.08, shoulders: 1.04, arms: 1.1 },
    motion: { weight: 0.5, energy: 0.5, age: 'adult' },
    skin: '#e9a86e',
    face: { eyes: { color: 'brown', w: 0.225, h: 0.27 }, nose: 0, jaw: 0.51, smile: 0.35, brow: { t: 8, c: '#24141c' }, lashes: true, lips: '#c0243a', earrings: '#f0b42a', thirdeye: true, nosering: '#ffcf5a' },
    hair: { style: 'long', color: '#1f1420', fringe: 'none', length: 1.9 },
    hat: { type: 'mukut', color: '#f0b42a', gem: '#d8243c', trim: '#2f9e8f', tall: 1.35 },
    wear: {
      arms: { back: ['sabre', { hold: { type: 'lotus', color: '#f46a94' } }, 'discus', 'conch', 'mace', 'shield'] },
      back: { type: 'bow', color: '#8a5a2a', gem: '#f0b42a' },
      top: { color: '#c0185a', sleeves: 0.6, length: 0.1, collar: 'round', trim: '#f0b42a' },
      legs: { type: 'skirt', color: '#cc1f2f', length: 1.9, wide: 0.6, hem: '#f0b42a' },
      sari: { color: '#cc1f2f', trim: '#f0b42a' },
      necklace: '#f0b42a',
      garland: { color: '#fff3dc', second: '#e8487a', length: 1.0 },
      bangles: { color: '#f0b42a', trim: '#cc1f2f' },
      anklets: { color: '#f0b42a' },
      hold: { type: 'trident', hand: 'far', color: '#a8702a' },
    },
    shoes: 'bare',
  };
});
