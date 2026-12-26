/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// skins/athlete.js - A fast, muscular sprinter: red vest, navy shorts, yellow headband and trainers.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'athlete', look: 'v2',
    body: { height: 1.83, weight: 0.12, belly: 0, muscle: 1, shoulders: 1.15, hips: 0.85, arms: 1.04, legs: 1.05, head: 0.96 },
    motion: { weight: 0.4, energy: 0.95, age: 'adult' },
    skin: '#8d5638',
    face: {
      eyes: { color: 'black', w: 0.195, h: 0.235 },
      nose: { bridge: true }, jaw: 0.61, chin: 1.0, cheek: 0.90, smile: 0.75,
      brow: { t: 9, c: '#140d0c' },
    },
    hair: { style: 'buzz', color: '#1b1312' },
    hat: { type: 'headband', color: '#ffd21f' },
    wear: {
      top: { color: '#dc3a2e', sleeves: 0, length: 0.22, collar: 'round', trim: '#ffd21f' },
      legs: { color: '#252a3d', length: 0.7, wide: 0 },
      socks: { color: '#f4f2ea', length: 0.35 },
    },
    shoes: { style: 'sneaker', color: '#ffd21f', sole: '#f7f5ee' },
  };
});
