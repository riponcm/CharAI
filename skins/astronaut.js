/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A bright-eyed woman astronaut in a white space suit with ember-orange trim and a bubble helmet.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'astronaut', look: 'v2',
    body: { height: 1.76, weight: 0.2, shoulders: 1.02 },
    motion: { weight: 0.5, energy: 0.6, age: 'adult' },
    skin: '#a96b47',
    face: { eyes: { color: 'brown', w: 0.22, h: 0.27 }, nose: 14, jaw: 0.52, smile: 0.8, lashes: true, brow: { t: 8, c: '#2b1b16' }, lips: '#a5453f' },
    hair: { style: 'bob', color: '#2b1b16', fringe: 'side' },
    hat: { type: 'bubble', color: '#e8632c', trim: '#e8632c', lens: '#bfe6ff' },
    wear: {
      top: { color: '#eef0f3', sleeves: 1.8, length: 0.2, collar: 'none' },
      legs: { color: '#eef0f3', length: 1.9, wide: 0.6 },
      suit: { color: '#eef0f3', trim: '#e8632c', pack: true },
      gloves: '#e8632c',
      belt: '#3a4766',
    },
    shoes: { style: 'boot', color: '#e3e6ec', sole: '#e8632c', cuff: '#e8632c' },
  };
});
