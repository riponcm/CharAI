/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A lively schoolgirl in a yellow kurta with a pink scarf, a long plait and jingling bangles.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'priya', look: 'v2',
    body: { height: 1.38, weight: 0.16 },
    motion: { weight: 0.2, energy: 0.9, age: 'child' },
    skin: '#c08055',
    face: { eyes: { color: 'brown', w: 0.235, h: 0.285 }, nose: 0, jaw: 0.50, smile: 0.9, brow: { t: 7, c: '#1e1620' }, lashes: true, bindi: '#d8306a', earrings: '#f2c14e' },
    hair: { style: 'braid', length: 2.2, color: '#1e1620', fringe: 'side', tie: '#e8408a' },
    wear: {
      top: { color: '#f6b52e', sleeves: 1.25, length: 1.12, flare: 0.9, collar: 'round', trim: '#e8408a', hem: '#e8408a', pattern: 'dots' },
      legs: { color: '#1f9a8c', length: 1.85, wide: 1 },
      dupatta: { color: '#e8408a', trim: '#ffe08a' },
      bangles: { color: '#1f9a8c', trim: '#f2b63c' },
    },
    shoes: { style: 'curl', color: '#e8408a', bell: '#f2b63c' },
  };
});
