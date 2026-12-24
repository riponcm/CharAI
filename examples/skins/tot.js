// examples/skins/tot.js - the same person as skins/tot.js, kept here because a film folder may carry its own people
// (a skin in this folder wins over the library skin of the same name). The classic drawing is skins/classic-tot.js.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'tot', look: 'v2',
    body: { height: 0.8, weight: 0.4, head: 1.05 },
    motion: { weight: 0.2, energy: 0.85, age: 'child' },
    skin: '#f6c6a4',
    face: {
      eyes: { color: 'blue', w: 0.25, h: 0.3 },
      nose: 12, jaw: 0.6, chin: 0.9, cheek: 1.03, smile: 0.8, cheekLines: true,
      brow: { t: 5, c: '#c39a55' },
    },
    hair: { style: 'wisp', color: '#e3b84f' },
    wear: {
      top: { color: '#f8cb22', sleeves: 0.6, length: 0.1, loose: 0.6, collar: 'round', trim: '#3f9fc4', buttons: 2 },
      legs: { color: '#f8cb22', length: 1.35, wide: 0.5 },
    },
    shoes: 'bare',
  };
});
