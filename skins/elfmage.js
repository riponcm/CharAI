/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A serene elf mage with long silver hair, a deep green robe with gold trim, a circlet and a glowing staff.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'elfmage', look: 'v2',
    body: { height: 1.76, weight: 0.02, neck: 1.12, legs: 1.06, shoulders: 0.94 },
    motion: { weight: 0.15, energy: 0.2, age: 'adult' },
    skin: '#f0cdb4',
    face: {
      eyes: { color: 'green', w: 0.21, h: 0.24 }, nose: { bridge: true }, jaw: 0.47, chin: 1.04, cheek: 0.86, smile: 0.2,
      brow: { t: 6, c: '#9aa4b8' }, ears: 'elf', lashes: true,
    },
    hair: { style: 'long', color: '#dfe6f2', length: 2.2, fringe: 'side' },
    hat: { type: 'circlet', color: '#f2c14e', gem: '#4ee0b0' },
    wear: {
      top: { color: '#dcecd2', sleeves: 1.8, length: 1.2, flare: 1, trim: '#f2c14e' },
      legs: { color: '#2c5a46', length: 1.85 },
      robe: { color: '#1f6b4a', trim: '#f2c14e', open: true, length: 1.75, bell: 1.4 },
      belt: '#f2c14e',
      hold: { type: 'staff', color: '#8a5a30', gem: '#5affc4' },
    },
    shoes: { style: 'boot', color: '#6a4526' },
  };
});
