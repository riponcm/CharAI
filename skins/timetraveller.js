/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A Victorian lady time traveller in a brown long coat and top hat with a brass clock on a chain.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'timetraveller', look: 'v2',
    body: { height: 1.74, weight: 0.15, bust: 0.35 },
    motion: { weight: 0.4, energy: 0.6, age: 'adult' },
    skin: '#f0c2a0',
    face: { eyes: { color: 'green', w: 0.22, h: 0.27 }, nose: 14, jaw: 0.5, smile: 0.6, lashes: true, lips: '#b0454a', brow: { t: 7, c: '#7a3318' }, monocle: '#e0a63a', freckles: true },
    hair: { style: 'wavy', color: '#a84a22', fringe: 'side', length: 1.6 },
    hat: { type: 'tophat', color: '#3c2a24', band: '#2f8f86', trim: '#e0a63a' },
    wear: {
      top: { color: '#f3ead6', sleeves: 1.8, length: 0.1, collar: 'flat' },
      vest: '#2f8f86',
      robe: { color: '#80502f', trim: '#c98f3c', open: true, length: 1.6 },
      legs: { color: '#4a3540', length: 1.85, wide: 0.1 },
      pendant: { color: '#f2c14e', shape: 'gear' },
      belt: '#3c2a24',
    },
    shoes: { style: 'tall', color: '#3c2a24', cuff: '#c98f3c' },
  };
});
