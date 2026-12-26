/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// skins/bigman.js - Bigman, very fat, shy and kind: brown curls, blue smock, mustard neckerchief, big boots.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'bigman', look: 'v2',
    body: { height: 1.8, weight: 1, belly: 1, head: 1.02, shoulders: 1.02, hips: 1.08, feet: 1.15, hands: 1.08 },
    motion: { weight: 1, energy: 0.3, age: 'adult' },
    skin: '#f2bd9a',
    face: {
      eyes: { color: 'green', w: 0.215, h: 0.25 },
      nose: 21, jaw: 0.60, chin: 0.92, cheek: 1.03, smile: 0.35,
      brow: { t: 8, c: '#5b3620' },
      cheekLines: true,
    },
    hair: { style: 'curly', color: '#7a4a26' },
    wear: {
      top: { color: '#4a7fc4', sleeves: 1.35, length: 0.75, loose: 1.6, flare: 0.8, collar: 'flat', trim: '#2f5a94', cuff: '#2f5a94', pockets: true },
      legs: { color: '#6a5443', length: 1.85, wide: 0.9 },
      braces: '#f0ae22',
    },
    shoes: { style: 'boot', color: '#4a2f22', sole: '#f0ae22', cuff: '#f0ae22' },
  };
});
