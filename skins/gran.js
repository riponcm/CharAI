/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// skins/gran.js - Gran, a small stooped old lady: lilac dress, plum shawl, dark beret, round glasses, cane.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'gran', look: 'v2',
    body: { height: 1.5, weight: 0.4, belly: 0.15, bust: 0.1, hunch: 0.45, head: 1.08 },
    motion: { weight: 0.55, energy: 0.35, age: 'elder' },
    skin: '#eebb9a',
    face: {
      eyes: { color: 'blue', w: 0.2, h: 0.24 },
      nose: 16, jaw: 0.56, chin: 0.95, cheek: 1.02, smile: 0.55, wrinkles: true, cheekLines: true,
      brow: { t: 7, c: '#a8a3a6' },
      lips: '#b4586a', glasses: '#3b3350', earrings: '#e8b642',
    },
    hair: { style: 'chignon', color: '#e9e6e1', fringe: 'side' },
    hat: { type: 'beret', color: '#3b3350' },
    wear: {
      top: { color: '#bfa3d9', sleeves: 1.8, length: 1.3, flare: 1.2, collar: 'round', trim: '#f4eef8' },
      legs: { color: '#bfa3d9', length: 0.4 },
      socks: { color: '#efe6f2', length: 0.9 },
      shawl: '#70518f',
      cane: '#7a5230',
    },
    shoes: { style: 'shoe', color: '#3b3350' },
  };
});
