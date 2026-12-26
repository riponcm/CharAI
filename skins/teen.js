/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// skins/teen.js - a lanky boy of about fifteen: dark quiff, loose green hoodie, dark trousers, big orange trainers.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'teen', look: 'v2',
    body: { height: 1.74, weight: 0, belly: 0, legs: 1.1, arms: 1.06, shoulders: 0.94, hips: 0.9, neck: 1.1, head: 0.98, feet: 1.15, hunch: 0.22 },
    motion: { weight: 0.35, energy: 0.6, age: 'adult' },
    skin: '#dba278',
    face: {
      eyes: { color: 'amber', w: 0.19, h: 0.22 },
      nose: 19, jaw: 0.52, chin: 1.07, cheek: 0.85, smile: 0.15,
      brow: { t: 10.5, c: '#211a26' },
    },
    hair: { style: 'quiff', color: '#241d2b' },
    wear: {
      top: { color: '#4c9a58', sleeves: 1.8, length: 0.52, loose: 1.6, collar: 'hood', trim: '#f4872a', number: '7' },
      legs: { color: '#2c3044', length: 1.82, wide: 0.15 },
      socks: { color: '#f4872a', length: 0.5 },
    },
    shoes: { style: 'sneaker', color: '#f4872a', sole: '#f7f2e6' },
  };
});
