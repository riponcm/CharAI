/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Vishnu: blue, a tall crown, yellow dhoti, a long garland and four arms with discus, conch, mace and lotus.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'vishnu', look: 'v2',
    body: { height: 1.86, weight: 0.22, belly: 0, muscle: 0.55, shoulders: 1.08 },
    motion: { weight: 0.5, energy: 0.35, age: 'adult' },
    skin: '#4f86c6',
    face: { eyes: { color: 'brown', w: 0.21, h: 0.25 }, nose: 0, jaw: 0.56, chin: 1.0, smile: 0.45, brow: { t: 8, c: '#171230' }, earrings: '#f0b42a', paint: { type: 'naam', color: '#fff0c0', dot: '#d8332c' } },
    hair: { style: 'long', length: 1.4, color: '#1b1626', fringe: 'none' },
    hat: { type: 'mukut', color: '#f0b42a', gem: '#d8332c', trim: '#2f9e8f', tall: 1.5 },
    wear: {
      arms: { back: [{ hold: 'discus', side: 'far' }, { hold: 'conch', side: 'near' }] },
      legs: { type: 'dhoti', color: '#f7c320', length: 1.75, wide: 0.7 },
      waistcloth: { color: '#d8432c', trim: '#f6cf5a' },
      garland: { color: '#fff3e0', second: '#e05a7a', length: 1.8 },
      beads: { color: '#f0b42a', arms: true, wrists: false },
      hold: { type: 'mace', hand: 'far' },
      anklets: { color: '#f0b42a' },
      bangles: { color: '#f0b42a', trim: '#b5761a' },
    },
    shoes: 'bare',
  };
});
