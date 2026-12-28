/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// The Lava Giant: a huge angry man of dark stone with glowing cracks, hair of flame and torn rust-red shorts.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'lavagiant', look: 'v2',
    body: { height: 2.2, weight: 0.75, belly: 0.05, muscle: 1, shoulders: 1.3, hands: 1.2, head: 0.98 },
    motion: { weight: 1, energy: 0.9, age: 'adult' },
    skin: '#5d5462',
    face: { eyes: { color: 'amber', w: 0.19, h: 0.2, glow: '#ffb03a' }, nose: 22, jaw: 0.74, smile: -0.7, blush: 0, tusks: true, brow: { t: 14, c: '#2f2a3a', tilt: -0.9 } },
    hair: { style: 'flame', color: '#f0642a', tie: '#ffd257' },
    wear: {
      cracks: '#ff9a2e',
      legs: { color: '#9a4030', length: 0.92, wide: 0.5, waist: true },
      belt: '#2f2a3a',
    },
    shoes: 'bare',
  };
});
