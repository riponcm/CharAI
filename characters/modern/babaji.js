/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A round, jolly baba: saffron turban, huge grey beard, cloth over one shoulder and a walking stick.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'babaji', look: 'v2',
    body: { height: 1.66, weight: 0.78, belly: 0.85 },
    motion: { weight: 0.75, energy: 0.5, age: 'adult' },
    skin: '#b97a4e',
    face: { eyes: { color: 'brown', w: 0.19, h: 0.23 }, nose: 25, jaw: 0.62, cheek: 1.0, smile: 0.85, brow: { t: 12, c: '#c9c8cf', tilt: 0.2 }, beard: 'long', moustache: 'big', beardColor: '#cfced6', wrinkles: true, paint: { type: 'naam', color: '#fbf4e0', dot: '#c8242f' } },
    hair: { style: 'balding', color: '#c9c8cf' },
    hat: { type: 'turban', color: '#ee7d22', plain: true },
    wear: {
      legs: { type: 'dhoti', color: '#f4e6c8', length: 1.78, wide: 2 },
      drape: '#ee7d22',
      beads: '#7a3b22',
      cane: '#7a4a2b',
    },
    shoes: { style: 'chappal', color: '#7a4a2b' },
  };
});
