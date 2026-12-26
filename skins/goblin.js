/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A skinny little goblin with huge ears, a fanged grin, a patched tunic and a lantern.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'goblin', look: 'v2',
    body: { height: 1.15, weight: 0, head: 1.12, hunch: 0.35, arms: 1.1, hands: 1.12, feet: 1.15 },
    motion: { weight: 0.1, energy: 0.95, age: 'child' },
    skin: '#8aab4e',
    face: { eyes: { color: 'amber', white: '#fff6a8', w: 0.24, h: 0.27 }, nose: 20, jaw: 0.46, chin: 1.06, cheek: 0.86, fangs: true, smile: 1, blush: 0, ears: 'goblin', brow: { t: 10, c: '#33421c' } },
    hair: { style: 'mohawk', color: '#5a3a6e' },
    wear: {
      top: { color: '#a8713f', sleeves: 0.6, length: 0.65, flare: 0.8, ragged: true },
      legs: { color: '#6a4b63', length: 1.2 },
      patches: '#e0a83c', belt: '#3c2618',
      hold: { type: 'lantern', color: '#6d7482', gem: '#ffd24a' },
    },
    shoes: 'bare',
  };
});
