/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// An elf king with long pale hair, pointed ears, a gold leaf crown and an emerald robe.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'elfking', look: 'v2',
    body: { height: 1.86, weight: 0.08, shoulders: 1.08, neck: 1.1, legs: 1.06 },
    motion: { weight: 0.4, energy: 0.25, age: 'adult' },
    skin: '#f3d3bd',
    face: { eyes: { color: 'green', w: 0.2, h: 0.215 }, nose: { bridge: true }, jaw: 0.5, chin: 1.07, cheek: 0.86, ears: 'elf', smile: 0.1, brow: { t: 8, c: '#9a7a3a' } },
    hair: { style: 'long', color: '#fbeaa0', length: 2.0, fringe: 'none' },
    hat: { type: 'laurel', color: '#ffc62e', gem: '#3fd68a' },
    wear: {
      top: { color: '#f1e4b0', sleeves: 1.8, length: 1.7, flare: 1, collar: 'none', trim: '#e8ae2c', hem: '#e8ae2c' },
      legs: { color: '#1f7a54', length: 0.4 },
      robe: { color: '#17805a', trim: '#f2c14e', open: true, length: 1.7, bell: 1.4 },
      highcollar: '#f2c14e', belt: '#e8ae2c',
      pendant: { color: '#3fd68a', shape: 'diamond' },
    },
    shoes: { style: 'tall', color: '#6b4a2c', cuff: '#e8ae2c' },
  };
});
