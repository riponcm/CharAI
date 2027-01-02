/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A curious storybook girl in a sunny yellow dress with a big teal bow, knee socks and a book under her arm.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'alice', look: 'v2',
    body: { height: 1.45, weight: 0.12, neck: 1.05 },
    motion: { weight: 0.2, energy: 0.6, age: 'child' },
    skin: '#d79a72',
    face: {
      eyes: { color: 'green', w: 0.235, h: 0.29 },
      nose: 0, jaw: 0.5, chin: 0.94, cheek: 0.96, smile: 0.25,
      lashes: true, brow: { t: 6, c: '#2a1c2a' },
    },
    hair: { style: 'long', color: '#33222e', fringe: 'full', length: 1.4 },
    hat: { type: 'bow', color: '#1f9e9a' },
    wear: {
      top: { color: '#f7c22c', sleeves: 0.6, length: 1.0, flare: 2.4, collar: 'flat', trim: '#fff8e4', hem: '#fff8e4', buttons: 3 },
      belt: '#1f9e9a',
      legs: { color: '#f7c22c', length: 0.4 },
      socks: { color: '#1f9e9a', length: 0.9 },
      hold: { type: 'book', color: '#8a3f8f', gem: '#f7c22c' },
    },
    shoes: { style: 'shoe', color: '#2b2230' },
  };
});
