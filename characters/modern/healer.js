/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A gentle healer in a white and mint robe with a gem circlet, a heart emblem and a book of remedies.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'healer', look: 'v2',
    body: { height: 1.66, weight: 0.3, belly: 0, bust: 0.35 },
    motion: { weight: 0.3, energy: 0.25, age: 'adult' },
    skin: '#b57a56',
    face: {
      eyes: { color: 'brown', w: 0.225, h: 0.27 }, nose: 16, jaw: 0.52, cheek: 0.98, smile: 0.55, lashes: true, blush: 1,
      brow: { t: 7, c: '#2e1a12' }, lips: '#a4514a',
    },
    hair: { style: 'braid', color: '#3a2118', length: 1.8, fringe: 'side', tie: '#38b596' },
    hat: { type: 'circlet', color: '#f2c14e', gem: '#ff6f7d' },
    wear: {
      top: { color: '#f8f5ea', sleeves: 1.8, length: 1.6, flare: 1.4, collar: 'round', trim: '#38b596', hem: '#38b596', bell: 1.2, emblem: { type: 'heart', color: '#ef5f6f', back: 'disc' } },
      legs: { color: '#f8f5ea', length: 0.4 },
      shawl: '#7fd6bc', belt: '#38b596',
      hold: { type: 'book', color: '#2f8f78', gem: '#f2c14e' },
    },
    shoes: { style: 'boot', color: '#2f8f78' },
  };
});
