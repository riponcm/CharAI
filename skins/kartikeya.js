/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Kartikeya: the young warrior, golden skin, peacock-feather crown, red dhoti, green waist cloth and a tall spear.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'kartikeya', look: 'v2',
    body: { height: 1.77, weight: 0.14, belly: 0, muscle: 0.55, shoulders: 1.06, head: 1.03 },
    motion: { weight: 0.35, energy: 0.75, age: 'adult' },
    skin: '#e8b05e',
    face: { eyes: { color: 'amber', w: 0.21, h: 0.24 }, nose: 0, jaw: 0.58, chin: 1.0, blush: 0.4, smile: 0.5, brow: { t: 11, c: '#2a1812', tilt: -0.3 }, earrings: '#f0b42a', bindi: '#c8302c' },
    hair: { style: 'curls', length: 1.1, color: '#2a1812' },
    hat: { type: 'mukut', color: '#f0b42a', gem: '#1f8a55', trim: '#d8332c', tall: 0.85, feather: true },
    wear: {
      legs: { type: 'dhoti', color: '#cf2f28', length: 1.7, wide: 0.5 },
      waistcloth: { color: '#1f8a55', trim: '#f6cf5a' },
      sash: '#1f8a55',
      beads: { color: '#f0b42a' },
      anklets: { color: '#f0b42a' },
      hold: { type: 'spear', hand: 'far', color: '#8a4a22' },
    },
    shoes: 'bare',
  };
});
