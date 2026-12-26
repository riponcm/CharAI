/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A wise forest sage: silver topknot with prayer beads, long beard, saffron shoulder cloth and dhoti.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'rishi', look: 'v2',
    body: { height: 1.84, weight: 0.24, belly: 0, muscle: 0.7, shoulders: 1.1 },
    motion: { weight: 0.55, energy: 0.35, age: 'adult' },
    skin: '#cf9468',
    face: { eyes: { color: 'brown', w: 0.19, h: 0.23 }, nose: 20, jaw: 0.58, smile: 0.35, brow: { t: 11, c: '#d9dade' }, beard: 'long', moustache: 'big', beardColor: '#dfe0e6', wrinkles: true, paint: { type: 'tilak', color: '#c8352b' } },
    hair: { style: 'sage', length: 1.9, color: '#d3d5dc', tie: '#7a3b22' },
    wear: {
      legs: { type: 'dhoti', color: '#e8722a', length: 1.78, wide: 2 },
      drape: '#e8722a',
      beads: '#7a3b22',
    },
    shoes: 'bare',
  };
});
