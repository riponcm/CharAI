/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Cheerleader: pigtails with a bow, violet and yellow outfit with pleated skirt, pompoms, white sneakers.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'cheerleader', look: 'v2',
    body: { height: 1.64, weight: 0.12, bust: 0.25 },
    motion: { weight: 0.3, energy: 1, age: 'adult' },
    skin: '#e0a47c',
    face: { eyes: { color: 'blue', w: 0.225, h: 0.275 }, nose: 11, jaw: 0.5, smile: 1, lashes: true, lips: '#d8504a', brow: { t: 7, c: '#8a5a24' } },
    hair: { style: 'pigtails', color: '#e8b04a', tie: '#7a4ab8' },
    hat: { type: 'bow', color: '#7a4ab8' },
    wear: {
      top: { color: '#7a4ab8', sleeves: 0, length: 0.14, chevron: '#ffd23f', collar: 'round', trim: '#ffd23f' },
      legs: { waist: true, type: 'skirt', color: '#7a4ab8', length: 0.6, wide: 1.2, pleats: true, hem: '#ffd23f' },
      belt: '#ffd23f',
      socks: { color: '#fbf6ea', length: 0.4 },
      hold: { type: 'pompoms', color: '#ffd23f' },
    },
    shoes: { style: 'sneaker', color: '#fbf6ea' },
  };
});
