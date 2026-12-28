/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Cowgirl: long red-brown plait, coral hat and shirt, denim jeans, big buckle, coral boots, lasso, cheerful.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'cowgirl', look: 'v2',
    body: { height: 1.7, weight: 0.2, bust: 0.35, hips: 1.05 },
    motion: { weight: 0.45, energy: 0.9, age: 'adult' },
    skin: '#e8aa80',
    face: { eyes: { color: 'green' }, nose: 13, jaw: 0.54, smile: 0.95, lashes: true, freckles: true, lips: '#d8584e', brow: { t: 8, c: '#8a3a1c' } },
    hair: { style: 'braid', color: '#a8421f', length: 2.0, tie: '#ffd23f', fringe: 'side' },
    hat: { type: 'cowboy', color: '#f4706a', band: '#fbf0dc' },
    wear: {
      top: { color: '#f4706a', sleeves: 1.35, length: 0.1, collar: 'flat', trim: '#fbf0dc', cuff: '#fbf0dc', buttons: 3, buttonColor: '#fbf0dc' },
      scarf: { color: '#fbf0dc', length: 0.6 },
      legs: { color: '#4a74b0', length: 1.85, wide: 0.2, waist: true, cuff: '#8fb0dc' },
      belt: '#6a3c22',
      pouch: { color: '#8a5230' },
      hold: { type: 'lasso', color: '#e8c478' },
    },
    shoes: { style: 'cowboy', color: '#e4584e', sole: '#7a2c28' },
  };
});
