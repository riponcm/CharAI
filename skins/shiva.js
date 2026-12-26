/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Shiva: ash-blue skin, matted hair with the moon and the stream, third eye, cobra, tiger skin, rudraksha beads and trident.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'shiva', look: 'v2',
    body: { height: 1.88, weight: 0.2, belly: 0, muscle: 0.75, shoulders: 1.12, neck: 1.05 },
    motion: { weight: 0.55, energy: 0.35, age: 'adult' },
    skin: '#a9bfd4',
    face: { eyes: { color: 'brown', w: 0.2, h: 0.235 }, nose: 0, jaw: 0.6, chin: 1.0, smile: 0.35, brow: { t: 9, c: '#2a2230' }, thirdeye: true, paint: { type: 'tilak', color: '#f7f4ec' }, earrings: '#c98a2f' },
    hair: { style: 'jata', length: 1.7, color: '#4a3128', tie: '#7a3b22', moon: true, stream: true },
    wear: {
      legs: { type: 'dhoti', color: '#e3a23c', length: 1.2, wide: 0.6, pattern: 'tiger' },
      drape: { color: '#e3a23c', pattern: 'tiger', trim: '#7a3b22' },
      beads: '#8a3f22',
      snake: { color: '#4f8a5c' },
      hold: { type: 'trident', hand: 'far', color: '#e0a83a' },
    },
    shoes: 'bare',
  };
});
