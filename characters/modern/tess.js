/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// skins/tess.js - Tess, a small girl of about seven: chestnut pigtails, yellow tunic, red scarf and trainers.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'tess', look: 'v2',
    body: { height: 1.17, weight: 0.14, head: 1.03 },
    motion: { weight: 0.15, energy: 0.85, age: 'child' },
    skin: '#f7c8a6',
    face: {
      eyes: { color: 'brown', w: 0.24, h: 0.295 },
      nose: 0, jaw: 0.52, chin: 0.93, cheek: 1.02, smile: 0.6, cheekLines: true, lashes: true,
      brow: { t: 6.5, c: '#6a2f22' },
    },
    hair: { style: 'pigtails', color: '#8a3b25', fringe: 'full', tie: '#e2453a' },
    wear: {
      top: { color: '#f6bd35', sleeves: 1.8, length: 0.65, flare: 0.9, collar: 'round', trim: '#d99a1f' },
      legs: { color: '#34406b', length: 1.85, wide: 0.1 },
      scarf: '#e2453a',
    },
    shoes: { style: 'sneaker', color: '#e2453a', sole: '#fbf1dc' },
  };
});
