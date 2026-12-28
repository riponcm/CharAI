/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// The Scarecrow of the book: painted sack face, pointed blue hat, faded blue clothes stuffed with straw, blue boot tops.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'scarecrow', look: 'v2',
    body: { height: 1.72, weight: 0.24, belly: 0.15, legs: 1.04 },
    motion: { weight: 0.1, energy: 0.85, age: 'adult' },
    skin: '#dcb878',
    face: { kind: 'sack', color: '#e6c78c', painted: '#2f6fb0', straw: true, eyes: { color: 'black', w: 0.2, h: 0.245 }, smile: 0.9, brow: { t: 7, c: '#5a3a2a', tilt: 0.4 } },
    hair: { style: 'bald' },
    hat: { type: 'wizard', color: '#3f74b8', band: '#e8b04a', trim: '#f6d27a' },
    wear: {
      top: { color: '#6c9cca', sleeves: 1.7, length: 0.3, ragged: true, loose: 1.2, buttons: 3, trim: '#3f74b8' },
      legs: { color: '#8aa5bd', length: 1.7, wide: 0.6, waist: true },
      patches: '#d8a24a',
      straw: true,
      belt: '#a8743c',
    },
    shoes: { style: 'tall', color: '#35629c', sole: '#4a3226' },
  };
});
