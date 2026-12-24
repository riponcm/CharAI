// examples/skins/baker.js - the same person as skins/baker.js, kept here because a film folder may carry its own people
// (a skin in this folder wins over the library skin of the same name). The classic drawing is skins/classic-baker.js.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'baker', look: 'v2',
    body: { height: 1.84, weight: 0.9, belly: 0.5, head: 1.08, shoulders: 1.08, arms: 1.1 },
    motion: { weight: 0.9, energy: 0.55, age: 'adult' },
    skin: '#eda888',
    face: {
      eyes: { color: 'brown', w: 0.19, h: 0.23 },
      nose: 22, jaw: 0.66, cheek: 1.03, smile: 0.7,
      brow: { t: 11, c: '#2a1c16' },
      moustache: true, beardColor: '#2a1c16', cheekLines: true,
    },
    hair: { style: 'short', color: '#2a1c16', fringe: 'none' },
    hat: { type: 'chef', color: '#fdfcf8', band: '#e6e1d4' },
    wear: {
      top: { color: '#fdfcf8', sleeves: 1.35, length: 0.35, collar: 'round', cuff: true, buttons: 3 },
      legs: { color: '#4a4f5e', length: 1.85, wide: 0.6, pattern: 'check', trim: '#8d93a3' },
      apron: '#dcbc82',
      scarf: '#d23b31',
    },
    shoes: { style: 'shoe', color: '#2b2422', sole: '#d23b31' },
  };
});
