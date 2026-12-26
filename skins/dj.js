/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A DJ in a neon windbreaker with big headphones, shutter shades and a fat gold chain.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'dj', look: 'v2',
    body: { height: 1.72, weight: 0.3, belly: 0.1 },
    motion: { weight: 0.4, energy: 0.85, age: 'adult' },
    skin: '#7a482e',
    face: {
      eyes: { color: 'brown' },
      nose: 20, jaw: 0.56, cheek: 0.96, smile: 0.75,
      beard: 'goatee', beardColor: '#1a1014', sunglasses: '#ff3f8e',
      brow: { t: 10, c: '#1a1014' },
    },
    hair: { style: 'buzz', color: '#1a1014' },
    hat: { type: 'headphones', color: '#f4f2f8', band: '#27d6d0' },
    wear: {
      top: { color: '#8a3ce6', sleeves: 1.8, length: 0.4, loose: 2, collar: 'turtle', trim: '#c8f534', cuff: '#c8f534', hem: '#27d6d0', pockets: true },
      vest: '#17c4c0',
      necklace: '#f8c32c',
      pendant: { color: '#f8c32c', shape: 'star' },
      legs: { color: '#27293a', length: 1.85, wide: 1.1, cuff: '#27d6d0' },
    },
    shoes: { style: 'sneaker', color: '#c8f534', sole: '#ffffff' },
  };
});
