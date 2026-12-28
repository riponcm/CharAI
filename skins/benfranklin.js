/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Benjamin Franklin: stout, bald crown, long grey side hair, round glasses, brown coat, cream waistcoat, white stockings, buckle shoes, kite with a key.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'benfranklin', look: 'v2',
    body: { height: 1.7, weight: 0.6, belly: 0.6 },
    motion: { weight: 0.7, energy: 0.5, age: 'adult' },
    skin: '#f0b996',
    face: { eyes: { color: 'blue', w: 0.19, h: 0.23 }, nose: 19, jaw: 0.66, cheek: 1.02, smile: 0.7, wrinkles: true, glasses: '#8a6a2a', brow: { t: 9, c: '#a89c92' } },
    hair: { style: 'balding', color: '#c9c3bc', length: 1.5 },
    wear: {
      top: { color: '#fbf6ea' },
      tailcoat: { color: '#8f5532', under: '#f0dfb4', cuffs: '#a86a40', buttons: '#f2c14e', frock: true },
      cravat: '#fdfaf2',
      legs: { color: '#5a3c34', length: 1.15, waist: true },
      socks: { color: '#fbf4e4', length: 0.9 },
      hold: { type: 'kite', color: '#d8503c' },
    },
    shoes: { style: 'shoe', color: '#2c2028' },
  };
});
