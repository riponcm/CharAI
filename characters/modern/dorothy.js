/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Dorothy of the 1900 book: two plaits, pink sunbonnet, blue and white gingham dress, white socks, silver shoes, basket.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'dorothy', look: 'v2',
    body: { height: 1.34, weight: 0.14 },
    motion: { weight: 0.2, energy: 0.8, age: 'child' },
    skin: '#f6c6a4',
    face: { eyes: { color: 'blue', w: 0.235, h: 0.285 }, nose: 12, jaw: 0.52, smile: 0.7, lashes: true, lips: '#c2606a', freckles: true, brow: { t: 7, c: '#6a3f26' } },
    hair: { style: 'twinbraids', color: '#7a4526', tie: '#2f6cc0', length: 2.1 },
    hat: { type: 'bonnet', color: '#f29db2', trim: '#ffd9e2', band: '#e8708c' },
    wear: {
      top: { color: '#4f88d0', pattern: 'gingham', trim: '#fdf8ee', sleeves: 0.55, length: 0.1, collar: 'flat' },
      legs: { type: 'skirt', color: '#4f88d0', length: 1.08, wide: 1.6, pattern: 'gingham', trim: '#fdf8ee', waist: true },
      socks: { color: '#fbf3e6', length: 0.55 },
      hold: { type: 'basket', color: '#c98f4e' },
    },
    shoes: { style: 'shoe', color: '#c3d0e4', sole: '#7c8cab' },
  };
});
