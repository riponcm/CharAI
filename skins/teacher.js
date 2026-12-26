/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A warm teacher with a silver-streaked bun, round glasses, a grey cardigan, plaid skirt, lanyard and book.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'teacher', look: 'v2',
    body: { height: 1.66, weight: 0.35, belly: 0.1, bust: 0.4, hips: 1.06 },
    motion: { weight: 0.45, energy: 0.4, age: 'adult' },
    skin: '#eab892',
    face: {
      eyes: { color: 'green', w: 0.2, h: 0.245 },
      nose: 14, jaw: 0.54, cheek: 0.98, smile: 0.7,
      lashes: true, lips: '#b04a58', glasses: '#c23a40', earrings: '#f2c14e', cheekLines: true,
      brow: { t: 7, c: '#6e5a54' },
    },
    hair: { style: 'chignon', color: '#8a6a5e', fringe: 'side' },
    wear: {
      top: { color: '#8e93a2', sleeves: 1.8, length: 0.55, loose: 1, collar: 'none', lapel: true, under: '#fbf4e6', buttons: 3, pockets: true, cuff: '#7a7f8e' },
      lanyard: '#f2a91e',
      legs: { type: 'skirt', color: '#2f6a5a', length: 1.25, pattern: 'check', trim: '#f2d27a' },
      hold: { type: 'book', color: '#c23a40', gem: '#f2d27a' },
    },
    shoes: { style: 'shoe', color: '#6b3424' },
  };
});
