/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A very old wizard with a long white beard, a starry midnight robe, a tall hat and a staff.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'wizard', look: 'v2',
    body: { height: 1.75, weight: 0.12, hunch: 0.35 },
    motion: { weight: 0.45, energy: 0.3, age: 'elder' },
    skin: '#e6b093',
    face: { eyes: { color: 'blue', w: 0.18, h: 0.21 }, nose: 26, cheek: 0.9, wrinkles: true, smile: 0.4, beard: 'long', moustache: 'big', beardColor: '#f4f2ec', brow: { t: 13, c: '#f4f2ec' } },
    hair: { style: 'long', color: '#e9e6de', fringe: 'none', length: 1.3 },
    hat: { type: 'wizard', color: '#2c3478', band: '#f2c14e', trim: '#fff0b0', stars: '#f2c14e' },
    wear: {
      top: { color: '#3a4596', sleeves: 1.8, length: 1.7, flare: 1.4, bell: 1.6, emblem: { type: 'star', color: '#f2c14e' }, trim: '#f2c14e', hem: '#f2c14e', cuff: '#f2c14e', collar: 'none' },
      legs: { color: '#2c3478', length: 0.4 },
      belt: '#f2c14e',
      hold: { type: 'staff', color: '#9a6436', gem: '#5fe0e8' },
    },
    shoes: { style: 'curl', color: '#7a4a9c' },
  };
});
