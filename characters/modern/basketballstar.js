/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Basketball star: very tall, headband, sleeveless crimson-orange kit number 7, long shorts, high sneakers, basketball.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'basketballstar', look: 'v2',
    body: { height: 2.05, weight: 0.14, belly: 0, muscle: 0.55, legs: 1.1, arms: 1.08, shoulders: 1.08, neck: 1.08, head: 0.94, feet: 1.12 },
    motion: { weight: 0.5, energy: 0.85, age: 'adult' },
    skin: '#955c3a',
    face: { eyes: { color: 'brown' }, nose: 20, jaw: 0.56, chin: 1.05, smile: 0.8, lips: '#a85848', brow: { t: 9, c: '#1d1416' }, beard: 'goatee', beardColor: '#1d1416' },
    hair: { style: 'buzz', color: '#1d1416' },
    hat: { type: 'headband', color: '#fbf6ea' },
    wear: {
      top: { color: '#e4482c', sleeves: 0, length: 0.12, number: '7', trim: '#ffd23f', collar: 'round' },
      legs: { color: '#e4482c', length: 0.9, wide: 1.1, cuff: '#ffd23f', waist: true },
      belt: '#ffd23f',
      socks: { color: '#fbf6ea', length: 0.5 },
      hold: { type: 'basketball' },
    },
    shoes: { style: 'sneaker', color: '#e4482c', sole: '#fbf6ea' },
  };
});
