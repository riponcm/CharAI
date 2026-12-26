/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// skins/kai.js - Kai, a lively boy of about ten: cowlick, long red scarf, blue tunic, wooden toy sword.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'kai', look: 'v2',
    body: { height: 1.36, weight: 0.12, head: 1.04 },
    motion: { weight: 0.25, energy: 0.9, age: 'child' },
    skin: '#f2c29b',
    face: {
      eyes: { color: 'brown', w: 0.235, h: 0.285 },
      nose: 13, jaw: 0.56, chin: 0.96, smile: 0.6, freckles: true,
      brow: { t: 9, c: '#2d2433' },
    },
    hair: { style: 'short', color: '#2d2433', fringe: 'side', cowlick: true },
    wear: {
      top: { color: '#3d6fb8', sleeves: 1.35, length: 0.6, flare: 1, collar: 'round', trim: '#2b5392' },
      legs: { color: '#dcc79c', length: 1.85, wide: 0.6 },
      belt: '#6b4226',
      scarf: { color: '#d4372d', length: 1.7 },
      sword: true,
    },
    shoes: { style: 'boot', color: '#8c5a35', sole: '#43291b', cuff: '#b07a4c' },
  };
});
