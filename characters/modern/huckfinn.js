/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Huckleberry Finn: thin, dark messy hair, ragged straw hat, torn oversized blue-grey shirt, patched trousers on a rope, bare feet, fishing rod.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'huckfinn', look: 'v2',
    body: { height: 1.5, weight: 0.04, legs: 1.05 },
    motion: { weight: 0.2, energy: 0.6, age: 'child' },
    skin: '#d9a078',
    face: { eyes: { color: 'grey', w: 0.22, h: 0.25 }, nose: 13, jaw: 0.48, cheek: 0.88, smile: 0.45, freckles: true, brow: { t: 8, c: '#33231c' } },
    hair: { style: 'short', color: '#3a261c', fringe: 'full', cowlick: true },
    hat: { type: 'straw', color: '#c99a48', ragged: true, band: '#6a4a30' },
    wear: {
      top: { color: '#7b93a8', sleeves: 1.55, length: 0.42, loose: 1.6, ragged: true, collar: 'round', trim: '#5a7188', cuff: true },
      legs: { color: '#6e5a44', length: 1.5, wide: 0.5, waist: true },
      patches: '#b0613a',
      belt: '#e0c184',
      hold: { type: 'fishingrod', color: '#8a5a34' },
    },
    shoes: 'bare',
  };
});
