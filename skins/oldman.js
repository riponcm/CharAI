/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// skins/oldman.js - The Old Man, thin and very stooped, slow and wise: long white hair, pointed beard, long olive coat, orange sash, cane.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'oldman', look: 'v2',
    body: { height: 1.74, weight: 0, hunch: 0.85, head: 1.02, shoulders: 0.9, arms: 1.05 },
    motion: { weight: 0.3, energy: 0.15, age: 'elder' },
    skin: '#bd805a',
    face: {
      eyes: { color: 'black', w: 0.175, h: 0.205 },
      nose: 23, jaw: 0.47, chin: 1.08, cheek: 0.84, smile: 0.2,
      brow: { t: 12, c: '#f6f4ee' },
      beard: 'goatee', moustache: true, beardColor: '#f6f4ee', wrinkles: true,
    },
    hair: { style: 'long', color: '#f6f4ee', length: 1.5, fringe: 'none' },
    wear: {
      top: { color: '#6d7336', sleeves: 1.8, length: 1.35, flare: 0.7, loose: 0.6, collar: 'flat', trim: '#aab06a', cuff: '#aab06a' },
      legs: { color: '#4d3b30', length: 1.85, wide: 0.2 },
      belt: '#e0672a',
      scarf: { color: '#e0672a', length: 1 },
      cane: '#5d3a22',
    },
    shoes: { style: 'sandal', color: '#4d2e1e' },
  };
});
