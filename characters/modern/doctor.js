/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A kind doctor in a teal headscarf and glasses, a white coat over teal scrubs, with a stethoscope and clipboard.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'doctor', look: 'v2',
    body: { height: 1.7, weight: 0.25, bust: 0.25 },
    motion: { weight: 0.45, energy: 0.45, age: 'adult' },
    skin: '#c4875c',
    face: {
      eyes: { color: 'brown', w: 0.21, h: 0.255 },
      nose: 14, jaw: 0.52, cheek: 0.93, smile: 0.65,
      lashes: true, lips: '#a5484c', glasses: '#8a3a4a',
      brow: { t: 8, c: '#2a1a14' },
    },
    hair: { style: 'bun', color: '#2a1a14' },
    hat: { type: 'hood', color: '#1c8a92', point: 0 },
    wear: {
      top: { color: '#2ba7a4', sleeves: 1.8, length: 0.45, collar: 'none' },
      robe: { color: '#fbfaf6', trim: '#cfd8e2', open: true, length: 1 },
      stethoscope: true,
      legs: { color: '#1f8688', length: 1.85, wide: 0.6 },
      hold: { type: 'clipboard', color: '#b9793f' },
    },
    shoes: { style: 'sneaker', color: '#e86a72', sole: '#fff6ec' },
  };
});
