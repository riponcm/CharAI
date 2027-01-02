/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A brave young adventurer with tousled hair, a sunny red tunic, sword and round shield.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'swordhero', look: 'v2',
    body: { height: 1.66, weight: 0.15, head: 1.05 },
    motion: { weight: 0.35, energy: 0.8, age: 'adult' },
    skin: '#c98a5c',
    face: {
      eyes: { color: 'brown', w: 0.23, h: 0.28 }, nose: 12, jaw: 0.52, chin: 0.95, smile: 0.5,
      brow: { t: 9, c: '#241a26' },
    },
    hair: { style: 'short', color: '#2f2430', cowlick: true },
    wear: {
      top: { color: '#c8442f', sleeves: 1.35, length: 0.6, flare: 1, collar: 'round', trim: '#ffd978', hem: '#ffd978', cuff: '#ffd978' },
      legs: { color: '#efe2c2', length: 1.85 },
      belt: '#6a3f22', strap: { color: '#6a3f22', bag: '#a8682f' },
      back: { type: 'shield', color: '#2f8f7a', gem: '#ffd978' },
      hold: { type: 'sword', gem: '#f2bc3c', blade: '#e4ebf2' },
    },
    shoes: { style: 'boot', color: '#7a4724', cuff: '#a8682f' },
  };
});
