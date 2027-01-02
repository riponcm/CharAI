/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A cheerful, sturdy police officer in a navy uniform with a peaked police cap, gold badge, tie and belt.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'policeofficer', look: 'v2',
    body: { height: 1.8, weight: 0.35, belly: 0.1, muscle: 0.4, shoulders: 1.08 },
    motion: { weight: 0.65, energy: 0.45, age: 'adult' },
    skin: '#e6a87e',
    face: {
      eyes: { color: 'blue', w: 0.2, h: 0.24 },
      nose: 18, jaw: 0.68, cheek: 0.94, smile: 0.45,
      beard: 'stubble', beardColor: '#8a5a3a',
      brow: { t: 10, c: '#5a3418' },
    },
    hair: { style: 'short', color: '#7a4a22', fringe: 'none' },
    hat: { type: 'police', color: '#22356e', band: '#15192c', trim: '#f4bc2c' },
    wear: {
      top: { color: '#2a427f', sleeves: 1.8, length: 0.1, collar: 'flat', trim: '#8fb4ea', pockets: true },
      tie: '#141828',
      badge: 'shield',
      belt: '#17141c',
      legs: { color: '#1f2d58', length: 1.85, wide: 0.4 },
    },
    shoes: { style: 'boot', color: '#17141c' },
  };
});
