/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Uncle Sam: tall and lean, white goatee, striped top hat with stars, navy tailcoat, red bow tie, striped trousers.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'unclesam', look: 'v2',
    body: { height: 1.94, weight: 0.08, belly: 0, muscle: 0.2, shoulders: 1.02, legs: 1.06 },
    motion: { weight: 0.45, energy: 0.6, age: 'adult' },
    skin: '#f0bd98',
    face: { eyes: { color: 'blue', w: 0.2, h: 0.245 }, nose: 21, jaw: 0.56, chin: 1.07, cheek: 0.86, smile: 0.35, wrinkles: true, brow: { t: 13, c: '#fbf8f2', tilt: -0.25 }, beard: 'point', beardColor: '#fbf8f2' },
    hair: { style: 'balding', color: '#f6f3ee', length: 1.15 },
    hat: { type: 'tophat', color: '#fbf6ea', stripe: '#d23b3a', stars: true, band: '#28407e', tall: 1.2 },
    wear: {
      top: { color: '#fbf3df', sleeves: 1.8 },
      tailcoat: { color: '#2b3f7c', under: '#f6ecd2', cuffs: '#d23b3a', buttons: '#f2c14e' },
      bowtie: '#d23b3a',
      legs: { color: '#fbf6ea', length: 1.9, pattern: 'stripes', trim: '#d23b3a' },
    },
    shoes: { style: 'shoe', color: '#3a2a30' },
  };
});
