/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Surya, the sun: golden-red skin, a crown and a disc of rays, yellow and red cloth, a lotus in each upper hand.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'surya', look: 'v2',
    body: { height: 1.82, weight: 0.2, muscle: 0.6, shoulders: 1.1 },
    motion: { weight: 0.45, energy: 0.55, age: 'adult' },
    skin: '#e9824a',
    face: { eyes: { color: 'amber', w: 0.215, h: 0.26 }, nose: 0, jaw: 0.57, smile: 0.55, brow: { t: 8, c: '#6a2414' }, earrings: '#ffd23c', aura: { color: '#ffc93c', rays: true }, paint: { type: 'tilak', color: '#c8242f', dot: '#c8242f' } },
    hair: { style: 'long', color: '#4a1c14', fringe: 'none', length: 1.4 },
    hat: { type: 'mukut', color: '#ffbe2c', gem: '#d8243c', trim: '#d8243c', tall: 0.95, rays: true },
    wear: {
      arms: { back: [{ hold: { type: 'lotus', color: '#f0587a' }, side: 'near' }, { hold: { type: 'lotus', color: '#f0587a' }, side: 'far' }] },
      legs: { type: 'dhoti', color: '#ffc928', length: 1.8, wide: 1 },
      drape: '#d42c24',
      waistcloth: { color: '#d42c24', trim: '#ffd85a' },
      necklace: '#ffd23c',
      beads: { color: '#ffd23c' },
      bangles: { color: '#ffd23c', trim: '#d42c24' },
      anklets: { color: '#ffd23c' },
    },
    shoes: 'bare',
  };
});
