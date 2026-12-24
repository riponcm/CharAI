// examples/skins/skye.js - the same person as skins/skye.js, kept here because a film folder may carry its own people
// (a skin in this folder wins over the library skin of the same name). The classic drawing is skins/classic-skye.js.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'skye', look: 'v2',
    body: { height: 1.66, weight: 0.08, shoulders: 0.95, neck: 1.05 },
    motion: { weight: 0.25, energy: 0.55, age: 'adult' },
    skin: '#f4cbb0',
    face: {
      eyes: { color: 'violet', w: 0.225, h: 0.27 },
      nose: 0, jaw: 0.47, chin: 0.95, cheek: 0.9, smile: 0.3, lashes: true, lips: '#a44a68',
      brow: { t: 6.5, c: '#12736c' },
    },
    hair: { style: 'bob', color: '#1cae9f', fringe: 'side' },
    hat: { type: 'headphones', color: '#8a46c8' },
    wear: {
      top: { color: '#9a9ea8', sleeves: 1.8, length: 0.4, loose: 0.3, collar: 'hood', trim: '#7d818c', pockets: true },
      legs: { color: '#23232d', length: 1.85, wide: 0.05 },
      backpack: '#8a46c8',
    },
    shoes: { style: 'sneaker', color: '#f4f4f6', sole: '#c9c6d4' },
  };
});
