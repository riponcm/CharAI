/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A short-tempered, wide, bald boss with a big grey moustache, pinstripe suit, red tie and braces.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'grumpyboss', look: 'v2',
    body: { height: 1.7, weight: 0.8, shoulders: 1.12, neck: 0.85, legs: 0.92, head: 1.04 },
    motion: { weight: 0.95, energy: 0.3, age: 'adult' },
    skin: '#e59f82',
    face: {
      eyes: { color: 'black', w: 0.175, h: 0.17 },
      nose: 28, jaw: 0.7, cheek: 1.02, smile: -1,
      moustache: 'big', beardColor: '#6e6a72', wrinkles: true,
      brow: { t: 13, c: '#55515a', tilt: -0.9 },
    },
    hair: { style: 'bald', color: '#6e6a72' },
    wear: {
      top: { color: '#3d4260', sleeves: 1.8, length: 0.35, collar: 'flat', lapel: true, under: '#f6f3ea', pattern: 'check', trim: '#5d648a', buttons: 2 },
      tie: '#d42b2b',
      legs: { color: '#3d4260', length: 1.85, wide: 0.6 },
    },
    shoes: { style: 'shoe', color: '#2a1a16' },
  };
});
