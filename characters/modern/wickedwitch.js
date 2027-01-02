/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// The Wicked Witch of the West of the book: small and old, pale skin, one eye with a patch, little plaits, tall pale-yellow hat, frilled ochre and mulberry jacket, umbrella.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'wickedwitch', look: 'v2',
    body: { height: 1.45, weight: 0.08, hunch: 0.45, neck: 0.9 },
    motion: { weight: 0.45, energy: 0.55, age: 'elder' },
    skin: '#e9c8b4',
    face: { eyes: { color: 'violet', w: 0.19, h: 0.22 }, nose: 14, jaw: 0.46, chin: 1.08, cheek: 0.84, smile: -0.8, wrinkles: true, eyepatch: '#2a1c2a', lips: '#8e4a62', blush: 0.3, brow: { t: 8, c: '#8a8290', tilt: -0.9 } },
    hair: { style: 'twinbraids', color: '#a9a2ae', tie: '#8a2f62', length: 1.3 },
    hat: { type: 'tophat', color: '#efdc8a', band: '#8a2f62', tall: 1.4 },
    wear: {
      top: { color: '#c98a2e', sleeves: 1.75, length: 0.3, flare: 2.4, collar: 'none', trim: '#8a2f62', cuff: '#8a2f62', hem: '#8a2f62', buttons: 3 },
      ruff: '#a03a70', bowtie: '#e8b04a',
      legs: { type: 'skirt', color: '#7a2a56', length: 1.6, wide: 0.9, waist: true, pleats: true },
      hold: { type: 'umbrella', color: '#4a2a50' },
    },
    shoes: { style: 'boot', color: '#3a2438' },
  };
});
