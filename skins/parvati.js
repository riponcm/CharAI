/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Parvati: a kind goddess in a magenta and green sari, a small crown, long dark hair and a lotus.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'parvati', look: 'v2',
    body: { height: 1.7, weight: 0.24, bust: 0.35, hips: 1.08 },
    motion: { weight: 0.4, energy: 0.4, age: 'adult' },
    skin: '#dba076',
    face: { eyes: { color: 'brown', w: 0.22, h: 0.265 }, nose: 0, jaw: 0.5, cheek: 0.96, smile: 0.55, brow: { t: 6.5, c: '#24161c' }, lashes: true, lips: '#c2355f', earrings: '#f0b42a', bindi: '#c8242f', nosering: '#f6c94a' },
    hair: { style: 'braid', length: 2.0, color: '#24161c', fringe: 'none', tie: '#f0b42a' },
    hat: { type: 'mukut', color: '#f0b42a', gem: '#c8246e', trim: '#2f9e6f', tall: 0.6 },
    wear: {
      top: { color: '#1f8a55', sleeves: 0.6, length: 0.1, collar: 'round', trim: '#f0b42a' },
      legs: { type: 'skirt', color: '#c42a74', length: 1.9, wide: 0.5, hem: '#1f8a55' },
      sari: { color: '#c42a74', trim: '#f0b42a' },
      necklace: '#f0b42a',
      bangles: { color: '#f0b42a', trim: '#1f8a55' },
      hold: { type: 'lotus', hand: 'far', color: '#f79ab8' },
    },
    shoes: 'bare',
  };
});
