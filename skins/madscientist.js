/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A wild-haired old scientist with goggles, a white lab coat, green gloves and a bubbling flask.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'madscientist', look: 'v2',
    body: { height: 1.72, weight: 0.08, hunch: 0.15, head: 1.08 },
    motion: { weight: 0.3, energy: 0.95, age: 'adult' },
    skin: '#eab592',
    face: {
      eyes: { color: 'green', w: 0.22, h: 0.27 }, nose: 24, jaw: 0.48, chin: 1.04, cheek: 0.86, smile: 0.9,
      brow: { t: 12, c: '#eef0f4' }, wrinkles: true,
    },
    hair: { style: 'heroic', color: '#eef0f4', fringe: 'none' },
    hat: { type: 'goggles', color: '#7a4a2c', lens: '#8fe3f0', band: '#4a3326', trim: '#e0a63a' },
    wear: {
      top: { color: '#7b55a8', sleeves: 1.8, length: 0.1, collar: 'round' },
      legs: { color: '#4a4f63', length: 1.85 },
      robe: { color: '#f4f6f8', trim: '#c4cfdc', open: true, length: 1 },
      bowtie: '#e8703a',
      gloves: '#46b060',
      hold: { type: 'flask', color: '#ff5fa8', hand: 'near' },
    },
    shoes: { style: 'shoe', color: '#2b2430' },
  };
});
