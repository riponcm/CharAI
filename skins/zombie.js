/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A goofy green zombie office worker with stitches, tired eyes, a torn shirt and a crooked tie.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'zombie', look: 'v2',
    body: { height: 1.74, weight: 0.25, hunch: 0.45, arms: 1.06, shoulders: 0.95 },
    motion: { weight: 0.6, energy: 0.1, age: 'adult' },
    skin: '#9dbc8c',
    face: { eyes: { color: 'grey', white: '#f4f7d0', w: 0.24, h: 0.27 }, nose: 18, jaw: 0.6, chin: 0.92, stitches: true, bags: true, blush: 0, smile: -0.1, brow: { t: 9, c: '#2e3a30' } },
    hair: { style: 'short', color: '#39463c', cowlick: true },
    wear: {
      top: { color: '#dfe3ea', sleeves: 1.35, length: 0.3, ragged: true, collar: 'flat' },
      tie: '#d24a3a', patches: '#b9a377',
      legs: { color: '#6c6a72', length: 1.7, wide: 0.4 },
      belt: '#3a2c28',
    },
    shoes: { style: 'shoe', color: '#6a3f2c' },
  };
});
