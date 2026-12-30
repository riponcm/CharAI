/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'otto', look: 'v2',
    body: { height: 2.02, weight: 0, hunch: 0.4, arms: 1.08, shoulders: 0.85, hips: 0.85 },
    motion: { weight: 0.3, energy: 0.2, age: 'elder' },
    skin: '#e0b091',
    face: {
      eyes: { color: 'grey', w: 0.175, h: 0.215 },
      nose: 20, jaw: 0.5, chin: 1.03, cheek: 0.84,
      brow: { t: 11, c: '#d9d7d2' },
      wrinkles: true, cheekLines: true,
      glasses: '#c8901e',
      moustache: true, beardColor: '#e4e2dc',
    },
    hair: { style: 'balding', color: '#e4e2dc' },
    wear: {
      top: { color: '#e9e2cc', sleeves: 1.35, length: 0.1, collar: 'flat' },
      legs: { type: 'trousers', color: '#2f3b52', length: 1.95, wide: 0.3 },
      apron: '#7a4a2b',
    },
    shoes: { style: 'boot', color: '#3a241c', sole: '#e3a21f' },
  };
});
