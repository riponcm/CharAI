/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// The groom: a happy man with a short black beard, mustard kurta, pink stole over one shoulder and a pink dhoti.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'dulha', look: 'v2',
    body: { height: 1.78, weight: 0.26, shoulders: 1.06 },
    motion: { weight: 0.45, energy: 0.6, age: 'adult' },
    skin: '#c2825a',
    face: { eyes: { color: 'brown' }, nose: 16, jaw: 0.6, smile: 0.8, brow: { t: 9, c: '#171016' }, beard: 'goatee', moustache: true, beardColor: '#171016', paint: { type: 'tilak', color: '#c8242f', dot: '#c8242f' } },
    hair: { style: 'short', color: '#171016' },
    wear: {
      top: { color: '#e2a41c', sleeves: 1.8, length: 1.0, collar: 'round', trim: '#fff0cc', buttons: 3, cuff: '#fff0cc' },
      legs: { type: 'dhoti', color: '#ee7ba4', length: 1.82, wide: 0.7 },
      drape: { color: '#e64c86', trim: '#ffd76a' },
    },
    shoes: { style: 'slipper', color: '#8a3a26' },
  };
});
