/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Veer, a legendary archer king of our own: rayed sun crown, great moustache, white dhoti, purple stole and a golden bow.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'veer', look: 'v2',
    body: { height: 1.9, weight: 0.3, belly: 0, muscle: 0.75, shoulders: 1.14 },
    motion: { weight: 0.65, energy: 0.45, age: 'adult' },
    skin: '#b9774a',
    face: { eyes: { color: 'brown', w: 0.19, h: 0.23 }, nose: 18, jaw: 0.66, chin: 1.04, smile: 0.3, brow: { t: 11, c: '#1c1014', tilt: -0.25 }, moustache: 'curl', beardColor: '#1c1014', earrings: '#f0b42a', paint: { type: 'tilak', color: '#c8242f', dot: '#c8242f' } },
    hair: { style: 'long', color: '#1c1014', fringe: 'none', length: 1.5 },
    hat: { type: 'mukut', color: '#f0b42a', gem: '#6a2c9c', trim: '#c8322f', tall: 0.65, rays: true },
    wear: {
      legs: { type: 'dhoti', color: '#f8f1de', length: 1.8, wide: 0.9 },
      stole: { color: '#6a2c9c', trim: '#f0b42a' },
      waistcloth: { color: '#8e1c32', trim: '#f0b42a' },
      necklace: '#f0b42a',
      bangles: { color: '#f0b42a', trim: '#8e1c32' },
      back: { type: 'quiver', color: '#8e1c32', gem: '#f0b42a' },
      hold: { type: 'bow', hand: 'far', color: '#e8a820' },
    },
    shoes: { style: 'curl', color: '#8e1c32' },
  };
});
