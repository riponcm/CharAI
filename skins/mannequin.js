// skins/mannequin.js - the Mannequin, the plain base person to copy from: bald, calm, all in quiet grey-blue.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'mannequin', look: 'v2',
    body: { height: 1.72, weight: 0.2 },
    motion: { weight: 0.3, energy: 0.5, age: 'adult' },
    skin: '#bccad7',
    face: {
      eyes: { color: 'grey', w: 0.215, h: 0.265 },
      nose: 0, jaw: 0.54, chin: 0.985, cheek: 0.92, smile: 0, blush: 0,
      brow: { t: 7, c: '#5d6f84' },
    },
    hair: { style: 'bald' },
    wear: {
      top: { color: '#7b90a8', sleeves: 1.8, length: 0.35, collar: 'round', trim: '#66798f' },
      legs: { color: '#52647b', length: 1.85, wide: 0.3 },
    },
    shoes: { style: 'shoe', color: '#38475a' },
  };
});
