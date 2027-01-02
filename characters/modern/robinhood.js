/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A merry archer in a forest-green tunic and feathered cap, with a bow, a quiver and tall boots.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'robinhood', look: 'v2',
    body: { height: 1.76, weight: 0.1, shoulders: 1.04 },
    motion: { weight: 0.3, energy: 0.85, age: 'adult' },
    skin: '#e3a67c',
    face: { eyes: { color: 'green', w: 0.215, h: 0.26 }, nose: 16, jaw: 0.54, smile: 1, brow: { t: 9, c: '#8a4a1c' }, moustache: 'curl', beardColor: '#a3561f' },
    hair: { style: 'short', color: '#a3561f', fringe: 'side' },
    hat: { type: 'robin', color: '#2f7d3f', feather: '#e8432f', band: '#1f5a2e' },
    wear: {
      top: { color: '#2f7d3f', sleeves: 1.8, length: 0.6, flare: 1, collar: 'flat', trim: '#c9a24a', ragged: true },
      legs: { color: '#8a6a3c', length: 1.85, wide: 0 },
      belt: '#6b3b22',
      cape: { color: '#1f5a3a', length: 0.6 },
      back: { type: 'quiver', color: '#8a4a25', gem: '#e8432f' },
      hold: { type: 'bow', color: '#b0742f' },
    },
    shoes: { style: 'tall', color: '#6b3b22', cuff: '#a0662f' },
  };
});
