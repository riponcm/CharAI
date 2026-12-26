/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A mighty old sky god with a long white beard, gold laurel, white toga and a lightning bolt.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'zeus', look: 'v2',
    body: { height: 1.98, weight: 0.3, belly: 0, muscle: 1, shoulders: 1.15 },
    motion: { weight: 0.95, energy: 0.5, age: 'adult' },
    skin: '#d8976c',
    face: { eyes: { color: 'blue', w: 0.19, h: 0.23 }, nose: 24, jaw: 0.68, smile: 0.3, brow: { t: 13, c: '#f2f4f8' }, beard: 'long', moustache: 'big', beardColor: '#f2f4f8', wrinkles: true },
    hair: { style: 'wavy', color: '#f2f4f8', fringe: 'none', length: 1.3 },
    hat: { type: 'laurel', color: '#f2bb2e', gem: '#ffe38a' },
    wear: {
      top: { color: '#f6f3ea', sleeves: 0, length: 1.05, flare: 1, collar: 'none', hem: '#f2bb2e', trim: '#f2bb2e' },
      legs: { color: '#f6f3ea', type: 'skirt', length: 1.1 },
      toga: '#f6f3ea',
      cape: { color: '#5b3fa8', length: 1.05 },
      belt: '#f2bb2e',
      armor: { color: '#f2bb2e', trim: '#fff0b0', style: 'gold', parts: ['bracers'] },
      hold: { type: 'bolt', color: '#ffd21f', gem: '#fff6b0' },
    },
    shoes: { style: 'sandal', color: '#c98a2c' },
  };
});
