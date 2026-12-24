// examples/skins/gramps.js - the same person as skins/gramps.js, kept here because a film folder may carry its own people
// (a skin in this folder wins over the library skin of the same name). The classic drawing is skins/classic-gramps.js.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'gramps', look: 'v2',
    body: { height: 1.64, weight: 0.4, belly: 0.3, hunch: 0.55, head: 1.12, legs: 0.93 },
    motion: { weight: 0.5, energy: 0.45, age: 'elder' },
    skin: '#e9a684',
    face: {
      eyes: { color: 'brown', w: 0.2, h: 0.245 },
      nose: 27, jaw: 0.57, chin: 0.94, cheek: 1.03, smile: 0.8,
      brow: { t: 11, c: '#f1efe8' },
      glasses: '#2d5d73', wrinkles: true, cheekLines: true,
    },
    hair: { style: 'balding', color: '#f1efe8' },
    wear: {
      top: { color: '#7d4a2c', sleeves: 1.8, length: 0.55, collar: 'flat', lapel: true, under: '#f3e7c6', trim: '#f3e7c6', buttons: 3, pockets: true },
      legs: { color: '#6f7787', length: 1.8, wide: 0.6, cuff: true },
      bowtie: '#eeaa1d',
      socks: { color: '#eeaa1d', length: 0.6 },
    },
    shoes: { style: 'slipper', color: '#8f2f2f' },
  };
});
