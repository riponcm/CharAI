/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A tiny mischievous red devil child with little horns, fangs, a pointed tail and a trident.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'littledevil', look: 'v2',
    body: { height: 1.05, weight: 0.3 },
    motion: { weight: 0.15, energy: 0.95, age: 'child' },
    skin: '#e4544a',
    face: {
      eyes: { color: 'amber', w: 0.235, h: 0.28 }, nose: 12, jaw: 0.5, chin: 0.93, smile: 0.9,
      brow: { t: 9, c: '#2a1620' }, fangs: true, ears: 'elf', horns: 'small', hornColor: '#f6e3b0',
    },
    hair: { style: 'spiky', color: '#33202e', fringe: 'short' },
    wear: {
      top: { color: '#2e2a3c', sleeves: 0, length: 0.2, collar: 'none', trim: '#f2b63c', emblem: { type: 'flame', color: '#ffc53d' } },
      legs: { color: '#2e2a3c', length: 0.7, wide: 0.7, cuff: '#f2b63c' },
      belt: '#f2b63c',
      tail: { type: 'devil', color: '#b8323a', tip: '#7a1f30' },
      hold: { type: 'trident', color: '#4a3550', blade: '#f2b63c' },
    },
    shoes: 'bare',
  };
});
