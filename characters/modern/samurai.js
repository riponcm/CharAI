/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A sturdy, calm samurai in crimson lamellar armour and a gold-crested helmet, holding a katana.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'samurai', look: 'v2',
    body: { height: 1.76, weight: 0.42, belly: 0.1, muscle: 0.4, shoulders: 1.12, legs: 0.94 },
    motion: { weight: 0.75, energy: 0.25, age: 'adult' },
    skin: '#dba57c',
    face: {
      eyes: { color: 'brown', w: 0.19, h: 0.19 }, nose: 16, jaw: 0.66, cheek: 0.9, smile: -0.15, blush: 0,
      brow: { t: 12, c: '#221a18' }, moustache: 'big', beardColor: '#2a201e',
    },
    hair: { style: 'short', color: '#221a18', fringe: 'none' },
    hat: { type: 'kabuto', color: '#a8262c', trim: '#f2bc3c' },
    wear: {
      top: { color: '#3a3346', sleeves: 1.8, collar: 'round' },
      legs: { color: '#3a3346', length: 1.85, wide: 1.2 },
      armor: { color: '#c42f34', trim: '#f2bc3c', style: 'lamellar' },
      hold: { type: 'katana', color: '#2a2030', gem: '#f2bc3c', blade: '#dfe6ee' },
    },
    shoes: { style: 'wrap', color: '#e8dcc0' },
  };
});
