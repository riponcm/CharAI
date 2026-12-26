/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A round old gnome with a tall red hat, a long white beard, a blue tunic and curled shoes.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'gnome', look: 'v2',
    body: { height: 0.95, weight: 0.75, head: 1.08, legs: 0.9, hands: 1.08 },
    motion: { weight: 0.6, energy: 0.6, age: 'elder' },
    skin: '#eba98a',
    face: { eyes: { color: 'blue', w: 0.2, h: 0.23 }, nose: 28, cheek: 1.03, smile: 0.8, blush: 1, wrinkles: true, beard: 'long', moustache: 'big', beardColor: '#f6f4ee', brow: { t: 13, c: '#f6f4ee' } },
    hair: { style: 'balding', color: '#f0ede6' },
    hat: { type: 'gnome', color: '#d9362f' },
    wear: {
      top: { color: '#3473c4', sleeves: 1.8, length: 0.65, flare: 1, trim: '#f2c14e', cuff: '#f2c14e', hem: '#f2c14e' },
      legs: { color: '#6b4a32', length: 1.85 },
      belt: '#3a2418',
    },
    shoes: { style: 'curl', color: '#8a4a24' },
  };
});
