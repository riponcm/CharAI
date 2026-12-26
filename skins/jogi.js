/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A wandering sadhu: skin grey with ash, matted hair coiled high, white forehead lines, a trident.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'jogi', look: 'v2',
    body: { height: 1.78, weight: 0.12, belly: 0, muscle: 0.45, shoulders: 1.05 },
    motion: { weight: 0.45, energy: 0.4, age: 'adult' },
    skin: '#b3a49c',
    face: { eyes: { color: 'amber', w: 0.195, h: 0.235 }, nose: 19, jaw: 0.54, cheek: 0.88, smile: 0.2, brow: { t: 10, c: '#4a3a34', tilt: -0.25 }, beard: 'long', moustache: 'big', beardColor: '#5b473d', paint: { type: 'tilak', color: '#f6f1e6', dot: '#c8242f' }, earrings: '#c98a3c' },
    hair: { style: 'jata', length: 2.1, color: '#5b473d', tie: '#8a4424' },
    wear: {
      legs: { type: 'dhoti', color: '#c8452a', length: 1.35, wide: 1.6 },
      beads: '#8a4424',
      hold: { type: 'trident', color: '#c98a3c' },
    },
    shoes: 'bare',
  };
});
