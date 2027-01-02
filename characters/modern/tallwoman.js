/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// skins/tallwoman.js - Very tall, slim and dreamy: long auburn waves, wide purple dress, a very long turquoise scarf.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'tallwoman', look: 'v2',
    body: { height: 1.95, weight: 0.02, bust: 0.2, neck: 1.1, legs: 1.1, arms: 1.08, head: 0.96, shoulders: 0.9, feet: 1.08 },
    motion: { weight: 0.2, energy: 0.45, age: 'adult' },
    skin: '#f5cbae',
    face: {
      eyes: { color: 'green', w: 0.235, h: 0.28 },
      nose: 13, jaw: 0.47, chin: 0.93, cheek: 0.93, smile: 0.45,
      brow: { t: 6, c: '#8d3a22' },
      lips: '#d2647a', lashes: true, freckles: true,
    },
    hair: { style: 'wavy', color: '#b04a26', length: 2.1, fringe: 'side' },
    wear: {
      top: { color: '#7b4bb3', sleeves: 1.8, length: 1.45, flare: 2.8, collar: 'round', trim: '#3fd0c0', hem: '#3fd0c0' },
      legs: { color: '#7b4bb3', length: 0.4 },
      belt: '#3fd0c0', necklace: '#3fd0c0',
    },
    shoes: { style: 'shoe', color: '#3fd0c0' },
  };
});
