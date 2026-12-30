/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A sleepy teenage gamer in headphones and a numbered hoodie, holding a mug of coffee.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'gamer', look: 'v2',
    body: { height: 1.70, weight: 0.05, hunch: 0.15, head: 1.05, neck: 0.95 },
    motion: { weight: 0.3, energy: 0.3, age: 'adult' },
    skin: '#f0c3a0',
    face: { eyes: { color: 'green', w: 0.22, h: 0.24 }, nose: 14, jaw: 0.52, bags: true, smile: 0.25, freckles: true, brow: { t: 8, c: '#5a3620' } },
    hair: { style: 'short', color: '#7a4a28', cowlick: true, fringe: 'full' },
    hat: { type: 'headphones', color: '#2b2e4a', band: '#38e0d0' },
    wear: {
      top: { color: '#7b55d9', sleeves: 1.8, length: 0.4, loose: 2, collar: 'hood', number: '7', cuff: '#38e0d0', trim: '#38e0d0' },
      legs: { color: '#5b6072', length: 1.85, wide: 0.8, cuff: '#3d4152' },
      hold: { type: 'coffee', color: '#f2b63c' },
    },
    shoes: { style: 'sneaker', color: '#f4f1ea', sole: '#38e0d0' },
  };
});
