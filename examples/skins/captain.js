// examples/skins/captain.js - the same person as skins/captain.js, kept here because a film folder may carry its own people
// (a skin in this folder wins over the library skin of the same name). The classic drawing is skins/classic-captain.js.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'captain', look: 'v2',
    body: { height: 1.76, weight: 0.6, hunch: 0.25, head: 1.08, shoulders: 1.1 },
    motion: { weight: 0.8, energy: 0.3, age: 'elder' },
    skin: '#dd9c78',
    face: {
      eyes: { color: 'blue', w: 0.175, h: 0.215 },
      nose: 26, jaw: 0.66, cheek: 0.98, smile: 0,
      brow: { t: 13, c: '#eceae4' },
      beard: 'full', moustache: true, beardColor: '#f4f2ec', wrinkles: true,
    },
    hair: { style: 'short', color: '#eceae4', fringe: 'none' },
    hat: { type: 'peaked', color: '#22386a', band: '#e8ae2c', peak: '#15161c' },
    wear: {
      top: { color: '#22386a', sleeves: 1.8, length: 0.7, collar: 'none', lapel: true, under: '#f6f3ea', double: true, trim: '#e8ae2c', cuff: '#e8ae2c' },
      legs: { color: '#8b909c', length: 1.85, wide: 0.4 },
      cane: '#8a5327',
    },
    shoes: { style: 'boot', color: '#241a17' },
  };
});
