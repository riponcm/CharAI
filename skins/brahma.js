/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Brahma: the creator with three faces and white beards, warm red-brown skin, white and red cloth, scripture, rosary, lotus and water pot.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'brahma', look: 'v2',
    body: { height: 1.78, weight: 0.42, belly: 0.25, shoulders: 1.06 },
    motion: { weight: 0.65, energy: 0.25, age: 'elder' },
    skin: '#bd6a48',
    face: { eyes: { color: 'brown', w: 0.18, h: 0.21 }, nose: 18, jaw: 0.55, smile: 0.4, brow: { t: 11, c: '#f1efe8' }, beard: 'long', moustache: true, beardColor: '#f1efe8', heads: 2, paint: { type: 'tilak', color: '#fff3e0', dot: '#d8332c' }, earrings: '#f0b42a' },
    hair: { style: 'long', length: 1.5, color: '#e9e6df', fringe: 'none' },
    hat: { type: 'mukut', color: '#f0b42a', gem: '#c8302c', trim: '#2f9e8f', tall: 0.8 },
    wear: {
      arms: { back: [{ hold: 'scripture', side: 'far' }, { hold: { type: 'lotus', color: '#f27ea6' }, side: 'near' }] },
      legs: { type: 'dhoti', color: '#f7f1e2', length: 1.82, wide: 1.2 },
      waistcloth: { color: '#b8252c', trim: '#f6cf5a' },
      stole: { color: '#b8252c', trim: '#f6cf5a' },
      beads: '#6a3018',
      hold: { type: 'goldpot', hand: 'far' },
    },
    shoes: 'bare',
  };
});
