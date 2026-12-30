/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Rip Van Winkle: just woken, huge grey beard, floppy old hat, patched faded green coat, breeches, stockings, walking stick.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'ripvanwinkle', look: 'v2',
    body: { height: 1.7, weight: 0.3, belly: 0.3, hunch: 0.25 },
    motion: { weight: 0.55, energy: 0.2, age: 'elder' },
    skin: '#e8b394',
    face: { eyes: { color: 'grey', w: 0.2, h: 0.2 }, nose: 27, smile: 0.1, bags: true, wrinkles: true, brow: { t: 13, c: '#c9c6c0', tilt: 0.55 }, beard: 'long', beardLength: 2.2, beardColor: '#d6d3cc', moustache: 'big' },
    hair: { style: 'long', color: '#c9c6c0', length: 1.3, fringe: 'none' },
    hat: { type: 'sunhat', color: '#8a6a48', band: '#5a3f2a' },
    wear: {
      top: { color: '#6f9474', sleeves: 1.8, length: 0.9, flare: 0.6, lapel: true, under: '#e8dcc0', buttons: 3, buttonColor: '#a8844f', cuff: '#57775c' },
      patches: '#b8743f',
      legs: { color: '#8a6444', length: 1.15 },
      socks: { color: '#e4dcc6', length: 0.9 },
      belt: '#4a3020',
      cane: '#8a5a34',
    },
    shoes: { style: 'shoe', color: '#4a2e20' },
  };
});
