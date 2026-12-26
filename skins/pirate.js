/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A swaggering pirate with a tricorn, eyepatch, curled moustache, plum long coat, striped shirt and cutlass.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'pirate', look: 'v2',
    body: { height: 1.78, weight: 0.3, shoulders: 1.06 },
    motion: { weight: 0.55, energy: 0.65, age: 'adult' },
    skin: '#c98a62',
    face: {
      eyes: { color: 'grey', w: 0.205, h: 0.245 }, nose: 24, jaw: 0.6, chin: 1.06, cheek: 0.86, smile: 0.7,
      brow: { t: 11, c: '#2a1a14' }, moustache: 'curl', beard: 'stubble', beardColor: '#2a1a14', eyepatch: '#1d1a22', earrings: '#f2bc3c',
    },
    hair: { style: 'wavy', color: '#33201a', length: 1.2, fringe: 'none' },
    hat: { type: 'tricorn', color: '#34263c', band: '#e8b33c', trim: '#e8b33c', badge: true },
    wear: {
      top: { color: '#f6efe0', sleeves: 1.8, collar: 'round', stripes: '#c8403a' },
      robe: { color: '#7a2b58', trim: '#e8b33c', open: true, length: 1.2, bell: 0.4 },
      legs: { color: '#3b3346', length: 1.5 },
      belt: '#e8b33c', sash: '#d8433f',
      hold: { type: 'sword', gem: '#e8b33c', blade: '#dfe6ee' },
    },
    shoes: { style: 'tall', color: '#3a241a', sole: '#1c120e' },
  };
});
