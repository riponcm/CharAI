/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// John Henry: powerful railroad man, sand work shirt with rolled sleeves, braces, red neckerchief, steel hammer.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'johnhenry', look: 'v2',
    body: { height: 1.98, weight: 0.34, belly: 0, muscle: 1, shoulders: 1.2, hands: 1.08 },
    motion: { weight: 0.9, energy: 0.5, age: 'adult' },
    skin: '#7a4a30',
    face: { eyes: { color: 'brown', w: 0.2, h: 0.24 }, nose: 24, jaw: 0.7, chin: 1.04, cheek: 0.92, smile: 0.55, brow: { t: 12, c: '#1d1416' }, beard: 'stubble', beardColor: '#1d1416', lips: '#8a4438' },
    hair: { style: 'buzz', color: '#1d1416' },
    wear: {
      top: { color: '#e0bd84', sleeves: 1.3, length: 0.1, collar: 'flat', cuff: '#c59a60', buttons: 3, buttonColor: '#7a5230' },
      legs: { color: '#74492f', length: 1.85, wide: 0.35, waist: true },
      braces: '#3a4a6a', belt: '#3a2418',
      scarf: { color: '#c8382f', length: 0.6 },
      hold: { type: 'steelhammer', color: '#b8793f', gem: '#6d788a' },
    },
    shoes: { style: 'boot', color: '#3a261e', sole: '#1c120e' },
  };
});
