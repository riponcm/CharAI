/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A hooded thief with glowing eyes, a face cloth, crossed belts and a lantern.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'hoodthief', look: 'v2',
    body: { height: 1.68, weight: 0.08, shoulders: 1.05, legs: 1.06, hunch: 0.15 },
    motion: { weight: 0.2, energy: 0.45, age: 'adult' },
    skin: '#44303e',
    face: { eyes: { color: 'amber', glow: '#ffd75a', w: 0.205, h: 0.22 }, mask: { type: 'ninja', color: '#1f4a50' }, brow: { t: 9, c: '#15262b' }, jaw: 0.5, smile: 0 },
    hair: { style: 'bald' },
    hat: { type: 'hood', color: '#2a7072', trim: '#e0b154', shadow: false, point: 0.7 },
    wear: {
      top: { color: '#2a5d63', sleeves: 1.8, length: 0.55, flare: 1, ragged: true, trim: '#e0b154' },
      legs: { color: '#453a4e', length: 1.85 },
      bandolier: '#8a5a32', belt: '#8a5a32', gloves: '#6e4630',
      cape: { color: '#1f4a50', length: 0.8 },
      hold: { type: 'lantern', color: '#c8913a', gem: '#ffe27a' },
    },
    shoes: { style: 'tall', color: '#6e4630', cuff: '#a5714a' },
  };
});
