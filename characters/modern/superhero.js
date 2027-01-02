/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A big cheerful superhero in a teal suit with a sun emblem, a long marigold cape and a domino mask.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'superhero', look: 'v2',
    body: { height: 1.88, weight: 0.3, muscle: 0.9, belly: 0, shoulders: 1.15, hips: 0.92 },
    motion: { weight: 0.6, energy: 0.6, age: 'adult' },
    skin: '#b3714a',
    face: {
      eyes: { color: 'brown', w: 0.2, h: 0.245 }, nose: 18, jaw: 0.68, chin: 1.04, smile: 0.85,
      brow: { t: 11, c: '#24150f' }, mask: { type: 'domino', color: '#123f4a' },
    },
    hair: { style: 'quiff', color: '#2a1a14' },
    wear: {
      top: { color: '#14888c', sleeves: 1.8, collar: 'round', trim: '#f4ecd8', emblem: { type: 'sun', color: '#f2a922', back: 'disc' } },
      legs: { color: '#14888c', length: 1.95 },
      belt: '#f2a922', gloves: '#f4ecd8',
      cape: { color: '#f2a922', length: 1.1 },
    },
    shoes: { style: 'tall', color: '#f4ecd8', sole: '#8a6a3c' },
  };
});
