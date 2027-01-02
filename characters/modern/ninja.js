/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A slim, quick ninja in ink-blue wraps with a face mask, a long red sash and a katana on the back.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'ninja', look: 'v2',
    body: { height: 1.68, weight: 0.05, legs: 1.04 },
    motion: { weight: 0.1, energy: 0.8, age: 'adult' },
    skin: '#e6b08a',
    face: {
      eyes: { color: 'black', w: 0.215, h: 0.215 }, nose: 0, smile: 0, blush: 0,
      brow: { t: 11, c: '#161a2a' }, mask: { type: 'ninja', color: '#2f4270' },
    },
    hair: { style: 'ponytail', color: '#1c1f2e', fringe: 'short', tie: '#d8363a' },
    wear: {
      top: { color: '#2f4270', sleeves: 1.8, length: 0.35, collar: 'none', trim: '#7f93c4' },
      legs: { color: '#27375f', length: 1.6, wide: 0.9 },
      belt: '#d8363a', sash: '#d8363a',
      scarf: { color: '#d8363a', length: 1.7 },
      back: { type: 'katana', color: '#d8363a', gem: '#e8b33c' },
    },
    shoes: { style: 'wrap', color: '#c9c2b4' },
  };
});
