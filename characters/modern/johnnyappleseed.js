/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Johnny Appleseed: thin and merry, tin pot hat, long brown hair and beard, sacking shirt, ragged trousers, bare feet, seed sack.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'johnnyappleseed', look: 'v2',
    body: { height: 1.74, weight: 0.04, neck: 1.08 },
    motion: { weight: 0.3, energy: 0.75, age: 'adult' },
    skin: '#e8ab80',
    face: { eyes: { color: 'green' }, nose: 20, jaw: 0.52, cheek: 0.86, smile: 0.85, brow: { t: 9, c: '#6a3c20' }, beard: 'full', beardColor: '#8a4e2a' },
    hair: { style: 'long', color: '#8a4e2a', length: 1.3, fringe: 'none' },
    hat: { type: 'pot', color: '#93a1ad' },
    wear: {
      top: { color: '#cda971', sleeves: 1.4, length: 0.45, ragged: true, collar: 'round', trim: '#8a6a40', cuff: '#a8844f' },
      patches: '#c8503a',
      legs: { color: '#5d7a45', length: 1.35, cuff: '#7d9a5a' },
      belt: '#e8d29a',
      hold: { type: 'sack', color: '#a8743f', hand: 'far' },
    },
    shoes: 'bare',
  };
});
