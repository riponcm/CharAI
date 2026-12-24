// examples/skins/vera.js - the same person as skins/vera.js, kept here because a film folder may carry its own people
// (a skin in this folder wins over the library skin of the same name). The classic drawing is skins/classic-vera.js.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'vera', look: 'v2',
    body: { height: 1.8, weight: 0.08, bust: 0.35, neck: 1.14, legs: 1.06, head: 0.95, shoulders: 0.95 },
    motion: { weight: 0.15, energy: 0.35, age: 'adult' },
    skin: '#7a4a35',
    face: {
      eyes: { color: 'amber', w: 0.205, h: 0.235 },
      nose: { bridge: true }, jaw: 0.50, chin: 1.04, cheek: 0.90, smile: 0.35,
      brow: { t: 7, c: '#170e12' },
      lips: '#a5334d', lashes: true, earrings: '#f0bd3c',
    },
    hair: { style: 'locs', color: '#22161c', length: 1.5, fringe: 'none', tie: '#f0bd3c' },
    wear: {
      top: { color: '#0f7d5a', sleeves: 0.62, length: 1.75, flare: 0.8, collar: 'round', trim: '#f0bd3c', hem: '#f0bd3c' },
      legs: { color: '#0f7d5a', length: 0.4 },
      belt: '#f0bd3c',
      necklace: '#f0bd3c',
    },
    shoes: { style: 'shoe', color: '#0a4a38', sole: '#f0bd3c' },
  };
});
