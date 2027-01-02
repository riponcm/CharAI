/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A curly-haired angel in a white and gold robe, with feathered wings, a halo and bare feet.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'angel', look: 'v2',
    body: { height: 1.68, weight: 0.12 },
    motion: { weight: 0.1, energy: 0.35, age: 'adult' },
    skin: '#c98a60',
    face: { eyes: { color: 'amber', w: 0.23, h: 0.275 }, lashes: true, nose: 14, jaw: 0.52, smile: 0.6, halo: '#ffd23e', blush: 0.6, brow: { t: 7, c: '#4a2a18' } },
    hair: { style: 'curly', color: '#6b3d22' },
    wear: {
      top: { color: '#fbf7ea', sleeves: 1.8, bell: 1.5, length: 1.7, flare: 1.4, trim: '#f2b92c', hem: '#f2b92c', cuff: '#f2b92c' },
      legs: { color: '#fbf7ea', length: 0.4 },
      belt: '#f2b92c', sash: '#f2b92c',
      wings: { type: 'angel', color: '#cfe4ff', size: 1.25 },
    },
    shoes: 'bare',
  };
});
