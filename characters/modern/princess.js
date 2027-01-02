/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A princess with long dark braids in a rose ball gown, with a tiara, necklace and gloves.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'princess', look: 'v2',
    body: { height: 1.62, weight: 0.12, bust: 0.3, neck: 1.08, hips: 1.15 },
    motion: { weight: 0.2, energy: 0.5, age: 'adult' },
    skin: '#8a5638',
    face: { eyes: { color: 'brown', w: 0.23, h: 0.28 }, lashes: true, nose: 13, jaw: 0.5, cheek: 0.96, smile: 0.7, lips: '#b83a5c', earrings: '#ffd34e', blush: 0.7, brow: { t: 6, c: '#24140f' } },
    hair: { style: 'locs', color: '#2a1a18', length: 1.8, fringe: 'none', tie: '#ffd34e' },
    hat: { type: 'tiara', color: '#ffd34e', gem: '#3fd6e8' },
    wear: {
      top: { color: '#ec5f8e', sleeves: 0.45, bell: 1.8, length: 1.75, flare: 4, trim: '#ffd9e6', hem: '#ffd9e6', collar: 'round' },
      legs: { color: '#ec5f8e', length: 0.4 },
      belt: '#ffd34e', cape: { color: '#b8336e', length: 0.9 }, necklace: '#ffd34e', gloves: '#fff3f7',
    },
    shoes: { style: 'shoe', color: '#ffd34e' },
  };
});
