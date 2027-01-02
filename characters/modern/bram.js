/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'bram', look: 'v2',
    body: { height: 1.78, weight: 1, head: 1.1 },
    motion: { weight: 0.75, energy: 0.45, age: 'adult' },
    skin: '#f0ae88',
    face: { eyes: { color: 'blue', w: 0.175, h: 0.215 }, nose: 25, beard: 'full', jaw: 0.70, cheek: 1.0, brow: { t: 13, c: '#b2502a', y: 19 } },
    hair: { style: 'short', color: '#d2652f' }, hat: { type: 'beanie', color: '#e86a3a' },
    wear: {
      top: { color: '#f3ead6', sleeves: 1.35, stripes: '#264270', collar: 'turtle' },
      legs: { color: '#7a6a4c', length: 1.22, wide: 0.9, cuff: '#a3926c' },
      braces: '#d8433f',
    },
    shoes: 'bare',
  }
;
});
