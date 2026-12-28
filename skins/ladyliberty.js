/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Lady Liberty come alive: copper green all over, rayed diadem, pleated long gown with a drape, torch and tablet.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'ladyliberty', look: 'v2',
    body: { height: 2.05, weight: 0.2, bust: 0.35, neck: 1.05 },
    motion: { weight: 0.9, energy: 0.3, age: 'adult' },
    skin: '#8fd0b8',
    face: { eyes: { color: 'green' }, nose: 16, jaw: 0.54, smile: 0.25, lashes: true, blush: 0.15, blushColor: '#4a9a88', lips: '#4f9c86', brow: { t: 8, c: '#3f8a78' } },
    hair: { style: 'wavy', color: '#5fa890', length: 1.1, fringe: 'none' },
    hat: { type: 'liberty', color: '#6fb9a0' },
    wear: {
      top: { color: '#72bda4', sleeves: 0.7, length: 1.8, flare: 1.3, trim: '#4f9c86', collar: 'round' },
      legs: { type: 'skirt', color: '#72bda4', length: 1.7 },
      toga: { color: '#94d4bd', trim: '#4f9c86' },
      belt: '#4f9c86',
      hold: { type: 'torch', color: '#4f9c86', gem: '#f2c14e', hand: 'far', raise: true },
      hold2: { type: 'tablet', color: '#a6dcc8', hand: 'near' },
    },
    shoes: { style: 'sandal', color: '#4f9c86' },
  };
});
