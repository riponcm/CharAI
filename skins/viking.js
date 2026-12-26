/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A huge, jolly viking with a horned helmet, a great ginger braided beard, a fur collar, leather armour and an axe.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'viking', look: 'v2',
    body: { height: 1.9, weight: 0.8, muscle: 0.7, shoulders: 1.15, legs: 0.94 },
    motion: { weight: 0.95, energy: 0.6, age: 'adult' },
    skin: '#e9a883',
    face: {
      eyes: { color: 'blue', w: 0.185, h: 0.22 }, nose: 28, jaw: 0.7, cheek: 1.02, smile: 0.8, blush: 1,
      brow: { t: 13, c: '#c4561f' }, beard: 'braided', moustache: 'big', beardColor: '#e07a30',
    },
    hair: { style: 'long', color: '#d96f2a', length: 1.2, fringe: 'none' },
    hat: { type: 'horned', color: '#8e99a8', trim: '#f2e6c8', band: '#c98a3c' },
    wear: {
      top: { color: '#3f6b66', sleeves: 1.35, length: 0.5 },
      legs: { color: '#5a4636', length: 1.85, wide: 0.8 },
      armor: { color: '#8a5a34', trim: '#d9a24a', style: 'leather', parts: ['chest', 'bracers', 'belt'] },
      furcollar: '#ece0c8',
      hold: { type: 'axe', color: '#7a4a24', gem: '#d9a24a', blade: '#cfd8e2' },
    },
    shoes: { style: 'boot', color: '#4a2f1e', cuff: '#ece0c8' },
  };
});
