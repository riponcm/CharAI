/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Baseball player: stubble, navy cap, cream kit with navy pinstripes, navy knee socks, bat over the shoulder.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'baseballplayer', look: 'v2',
    body: { height: 1.8, weight: 0.28, muscle: 0.55, shoulders: 1.06 },
    motion: { weight: 0.5, energy: 0.8, age: 'adult' },
    skin: '#b87a50',
    face: { eyes: { color: 'brown' }, nose: 20, jaw: 0.66, smile: 0.7, brow: { t: 11, c: '#1d1416' }, beard: 'stubble', beardColor: '#1d1416' },
    hair: { style: 'short', color: '#1d1416', fringe: 'none' },
    hat: { type: 'cap', color: '#24386c', peak: '#16244a' },
    wear: {
      top: { color: '#f6efda', sleeves: 0.8, length: 0.12, pattern: 'pinstripes', trim: '#24386c', number: '21', cuff: '#24386c', collar: 'round' },
      legs: { color: '#f6efda', length: 1.15, pattern: 'pinstripes', trim: '#24386c', waist: true },
      socks: { color: '#24386c', length: 0.9 },
      belt: '#24386c',
      hold: { type: 'bat', color: '#d9a45c' },
    },
    shoes: { style: 'sneaker', color: '#24386c' },
  };
});
