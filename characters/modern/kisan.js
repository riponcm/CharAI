/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A village farmer: bright red turban, white moustache, plain shirt and dhoti, and a long bamboo stick.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'kisan', look: 'v2',
    body: { height: 1.76, weight: 0.14, shoulders: 1.05 },
    motion: { weight: 0.5, energy: 0.45, age: 'adult' },
    skin: '#96603c',
    face: { eyes: { color: 'brown', w: 0.185, h: 0.225 }, nose: 22, jaw: 0.58, cheek: 0.88, smile: 0.5, brow: { t: 11, c: '#e4e0dc' }, moustache: 'big', beardColor: '#e4e0dc', wrinkles: true },
    hair: { style: 'short', color: '#d6d2cf' },
    hat: { type: 'turban', color: '#d8283a', band: '#f2b63c', plain: true },
    wear: {
      top: { color: '#fbf4e0', sleeves: 1.5, length: 0.7, flare: 0.3, buttons: 2, collar: 'round' },
      legs: { type: 'dhoti', color: '#f1e4c6', length: 1.6, wide: 2 },
      hold: { type: 'pole', color: '#c9964a' },
    },
    shoes: { style: 'curl', color: '#8a4a2b', bell: '#8a4a2b' },
  };
});
