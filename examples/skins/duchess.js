// examples/skins/duchess.js - the same person as skins/duchess.js, kept here because a film folder may carry its own people
// (a skin in this folder wins over the library skin of the same name). The classic drawing is skins/classic-duchess.js.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'duchess', look: 'v2',
    body: { height: 1.82, weight: 0.12, bust: 0.35, neck: 1.15, head: 0.95, shoulders: 0.95 },
    motion: { weight: 0.3, energy: 0.3, age: 'elder' },
    skin: '#f3d6c8',
    face: {
      eyes: { color: 'violet', w: 0.175, h: 0.2 },
      nose: 17, jaw: 0.47, chin: 1.08, cheek: 0.85, smile: -0.55,
      brow: { t: 5.5, c: '#77737f' },
      lips: '#9e2b56', lashes: true, earrings: '#f7f3ea', wrinkles: true,
    },
    hair: { style: 'chignon', color: '#bfc0ca', fringe: 'side' },
    hat: { type: 'widehat', color: '#c6a8ea', band: '#5e2258', feather: '#f7f3ea' },
    wear: {
      top: { color: '#5e2258', sleeves: 1.8, length: 1.75, flare: 2.2, collar: 'turtle', trim: '#c6a8ea', hem: '#c6a8ea' },
      legs: { color: '#5e2258', length: 0.4 },
      belt: '#c6a8ea',
      gloves: '#c6a8ea',
      necklace: '#f7f3ea',
    },
    shoes: { style: 'shoe', color: '#35143a' },
  };
});
