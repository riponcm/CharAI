/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A tiny barefoot fairy with pointed ears, bright wings, a petal-pink dress and a wand.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'fairy', look: 'v2',
    body: { height: 1.10, weight: 0.05, neck: 0.95 },
    motion: { weight: 0.05, energy: 0.95, age: 'child' },
    skin: '#8a5638',
    face: { eyes: { color: 'amber', w: 0.245, h: 0.295 }, lashes: true, nose: 0, jaw: 0.48, smile: 0.9, ears: 'elf', freckles: true, blush: 1, brow: { t: 6, c: '#2a1830' } },
    hair: { style: 'curly', color: '#3a2140' },
    hat: { type: 'circlet', color: '#fff0a8', gem: '#8fe3ff' },
    wear: {
      top: { color: '#e8579a', sleeves: 0, length: 0.8, flare: 2.4, ragged: true, trim: '#ffd3e4' },
      legs: { color: '#e8579a', length: 0.4 },
      belt: '#f2c14e',
      wings: { type: 'fairy', color: '#ffd98a', size: 1.25 },
      hold: { type: 'wand', color: '#f2c14e', gem: '#fff07a' },
    },
    shoes: 'bare',
  };
});
