/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A prince in a cream coat with gold trim, a red sash, a crown, tall boots and a short cape.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'prince', look: 'v2',
    body: { height: 1.78, weight: 0.1, shoulders: 1.12, legs: 1.06, muscle: 0.2 },
    motion: { weight: 0.35, energy: 0.6, age: 'adult' },
    skin: '#eab28c',
    face: { eyes: { color: 'blue', w: 0.21, h: 0.245 }, nose: { bridge: true }, jaw: 0.62, chin: 1.04, smile: 0.7, brow: { t: 9, c: '#7a4a1c' } },
    hair: { style: 'short', color: '#b9782f', fringe: 'side' },
    hat: { type: 'crown', color: '#f7c233', gem: '#d8344c', trim: '#3f8fe0' },
    wear: {
      top: { color: '#f7efd8', sleeves: 1.8, length: 0.6, flare: 0.8, trim: '#e8ae2c', cuff: '#e8ae2c', hem: '#e8ae2c', double: true, collar: 'none' },
      legs: { color: '#33508c', length: 1.85 },
      sash: '#d8344c', belt: '#e8ae2c',
      cape: { color: '#2f5fb8', length: 0.55 },
    },
    shoes: { style: 'tall', color: '#3a2420', cuff: '#e8ae2c' },
  };
});
