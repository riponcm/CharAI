/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Kubera, keeper of treasure: very round and jolly, warm gold skin, moustache, green dhoti, many necklaces and a pot of coins.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'kubera', look: 'v2',
    body: { height: 1.52, weight: 1, belly: 1, shoulders: 1.08, head: 1.1, neck: 0.85, legs: 0.9 },
    motion: { weight: 0.85, energy: 0.35, age: 'adult' },
    skin: '#e8a74c',
    face: { eyes: { color: 'brown', w: 0.19, h: 0.22 }, nose: 22, jaw: 0.7, cheek: 1.03, chin: 0.92, smile: 0.8, brow: { t: 10, c: '#3a2014' }, moustache: 'curl', beardColor: '#2c1a14', earrings: '#ffd23c', paint: { type: 'tilak', color: '#c8242f', dot: '#c8242f' } },
    hair: { style: 'long', color: '#2c1a14', fringe: 'none', length: 1.1 },
    hat: { type: 'mukut', color: '#f0b42a', gem: '#1f9d6a', trim: '#d8243c', tall: 0.7 },
    wear: {
      legs: { type: 'dhoti', color: '#17804f', length: 1.78, wide: 1.4 },
      waistcloth: { color: '#c8322f', trim: '#ffd23c' },
      stole: { color: '#c8322f', trim: '#ffd23c' },
      necklace: '#ffd23c',
      beads: { color: '#f6e3b0' },
      garland: { color: '#ffd23c', second: '#1f9d6a', length: 0.7 },
      bangles: { color: '#ffd23c', trim: '#17804f' },
      anklets: { color: '#ffd23c' },
      hold: { type: 'goldpot', hand: 'far' },
    },
    shoes: 'bare',
  };
});
