/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'pia', look: 'v2',
    body: { height: 1.55, weight: 0.5, muscle: 0.3, belly: 0, hips: 1.1 },
    motion: { weight: 0.5, energy: 0.95, age: 'child' },
    skin: '#a8673f',
    face: {
      eyes: { color: 'brown', w: 0.23, h: 0.275 },
      nose: 16, jaw: 0.58, cheek: 1.05, cheekLines: true,
      brow: { t: 8, c: '#2a1a14' },
      smile: 0.8, freckles: true, lips: '#8f3f3a',
    },
    hair: { style: 'ponytail', color: '#2a1a14', fringe: 'side', tie: '#ff7a1a' },
    hat: { type: 'headband', color: '#ff7a1a' },
    wear: {
      top: { color: '#1f8a5b', sleeves: 0.6, length: 0.35, stripes: '#f4f1e6', collar: 'round' },
      legs: { type: 'trousers', color: '#1f2440', length: 0.8, wide: 0.5 },
      socks: '#f4f1e6',
    },
    shoes: { style: 'sneaker', color: '#ff7a1a', sole: '#f4f1e6' },
  };
});
