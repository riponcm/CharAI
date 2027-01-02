/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Amelia Earhart: tousled light brown hair, freckles, flying cap with goggles, leather jacket, white scarf, tan breeches, tall boots.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'ameliaearhart', look: 'v2',
    body: { height: 1.73, weight: 0.08, bust: 0.15, neck: 1.05 },
    motion: { weight: 0.4, energy: 0.75, age: 'adult' },
    skin: '#f3c19e',
    face: { eyes: { color: 'grey' }, nose: 13, jaw: 0.56, smile: 0.95, freckles: true, lashes: true, lips: '#c8605a', brow: { t: 8, c: '#8a5a34' } },
    hair: { style: 'short', color: '#c8935a', fringe: 'full' },
    hat: { type: 'aviator', color: '#8a5632', trim: '#ead9b8', lens: '#8fd6e4' },
    wear: {
      top: { color: '#8a5230', sleeves: 1.8, length: 0.2, buttons: 3, buttonColor: '#e8c27a', collar: 'flat', trim: '#ead9b8', cuff: '#6a3c22', pockets: true },
      scarf: { color: '#fbf6ea', length: 1.1 },
      legs: { color: '#d8bd8a', length: 1.6, wide: 0.8, waist: true },
      belt: '#4a2c1c',
    },
    shoes: { style: 'tall', color: '#6a3f26' },
  };
});
