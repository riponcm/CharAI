/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Abraham Lincoln: very tall and thin, tall black top hat, chin beard without moustache, black tailcoat, waistcoat, bow tie.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'lincoln', look: 'v2',
    body: { height: 2.04, weight: 0.05, belly: 0, muscle: 0.15, shoulders: 1.02, legs: 1.06, neck: 1.08 },
    motion: { weight: 0.6, energy: 0.35, age: 'adult' },
    skin: '#e2ab86',
    face: { eyes: { color: 'grey', w: 0.19, h: 0.225 }, nose: { bridge: true }, jaw: 0.56, chin: 1.08, cheek: 0.84, smile: 0.2, wrinkles: true, blush: 0.3, brow: { t: 12, c: '#2c2024', tilt: 0.35 }, beard: 'chin', beardColor: '#2c2024' },
    hair: { style: 'short', color: '#2c2024', fringe: 'side' },
    hat: { type: 'tophat', color: '#2c2a3a', band: '#55506a', tall: 1.4 },
    wear: {
      top: { color: '#fbf6ea' },
      tailcoat: { color: '#34323f', under: '#5a5466', buttons: '#c9a24a' },
      bowtie: '#1c1a24',
      watchchain: '#f0b42a',
      legs: { color: '#4a4756', length: 1.88, waist: true },
    },
    shoes: { style: 'shoe', color: '#241f2a' },
  };
});
