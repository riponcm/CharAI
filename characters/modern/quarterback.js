/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Football quarterback: wide pads, teal and orange jersey 12, helmet with face bars, cream trousers, football.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'quarterback', look: 'v2',
    body: { height: 1.9, weight: 0.34, belly: 0, muscle: 0.8, shoulders: 1.16 },
    motion: { weight: 0.7, energy: 0.8, age: 'adult' },
    skin: '#c98a5e',
    face: { eyes: { color: 'brown' }, nose: 18, jaw: 0.7, smile: 0.6, brow: { t: 11, c: '#3a241c' } },
    hair: { style: 'buzz', color: '#3a241c' },
    hat: { type: 'football', color: '#178a8c', stripe: '#f4861f', trim: '#eef1f4' },
    wear: {
      pads: true,
      top: { color: '#178a8c', sleeves: 0.7, length: 0.14, trim: '#f4861f', number: '12', cuff: '#f4861f' },
      legs: { color: '#f3e8cf', length: 1.3, waist: true },
      socks: { color: '#f4861f', length: 0.85 },
      belt: '#f4861f',
      hold: { type: 'football', color: '#9a4a28' },
    },
    shoes: { style: 'sneaker', color: '#2c2a3a' },
  };
});
