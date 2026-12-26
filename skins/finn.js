/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'finn', look: 'v2',
    body: { height: 1.27, weight: 0, belly: 0, legs: 1.06, feet: 1.1, shoulders: 0.9 },
    motion: { weight: 0.15, energy: 0.9, age: 'child' },
    skin: '#e9ac82',
    face: {
      eyes: { color: 'green', w: 0.235, h: 0.285 },
      nose: 14, jaw: 0.5, chin: 0.93, cheek: 0.92, smile: 0.7,
      brow: { t: 8, c: '#8a3f1c' },
      freckles: true,
    },
    hair: { style: 'short', color: '#b8541f', cowlick: true, fringe: 'side' },
    wear: {
      top: { color: '#e9dfc4', sleeves: 1.35, length: 0.3, loose: 0.2, collar: 'round', trim: '#d9432f', stripes: '#4f7a4a' },
      legs: { color: '#6e5338', length: 0.95, wide: 0.8, cuff: '#8a7048' },
      socks: { color: '#d9432f', length: 0.62 },
      strap: { color: '#3d2b1f', bag: '#d9432f' },
    },
    shoes: { style: 'sneaker', color: '#4a3526', sole: '#e9dfc4' },
  };
});
