/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A firefighter woman in a tan turnout coat with bright yellow stripes, a red helmet, tall boots and an axe on her back.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'firefighter', look: 'v2',
    body: { height: 1.8, weight: 0.3, belly: 0, muscle: 0.5, shoulders: 1.08, bust: 0.2 },
    motion: { weight: 0.65, energy: 0.65, age: 'adult' },
    skin: '#8d5637',
    face: {
      eyes: { color: 'brown', w: 0.215, h: 0.25 },
      nose: 16, jaw: 0.6, cheek: 0.92, smile: 0.4,
      lashes: true, lips: '#9c3f42',
      brow: { t: 9, c: '#1e1310' },
    },
    hair: { style: 'ponytail', color: '#1e1310', fringe: 'side' },
    hat: { type: 'fire', color: '#d92f27', trim: '#f6c22c' },
    wear: {
      top: { color: '#b07c3c', sleeves: 1.8, length: 0.8, loose: 1.5, collar: 'turtle', trim: '#e6f23a', cuff: '#e6f23a', hem: '#e6f23a', buttons: 3 },
      belt: '#e6f23a',
      gloves: '#3a2c28',
      legs: { color: '#8f6432', length: 1.85, wide: 1.2, cuff: '#e6f23a' },
      back: { type: 'axe', color: '#d92f27', gem: '#8a5327' },
    },
    shoes: { style: 'tall', color: '#24202a', cuff: '#f6c22c' },
  };
});
