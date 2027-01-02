/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A noble knight in steel plate over a blue tunic, with an ember plume, a sword and a shield.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'knight', look: 'v2',
    body: { height: 1.84, weight: 0.3, belly: 0, muscle: 0.6, shoulders: 1.12 },
    motion: { weight: 0.8, energy: 0.45, age: 'adult' },
    skin: '#eab691',
    face: {
      eyes: { color: 'green', w: 0.2, h: 0.245 }, nose: 20, jaw: 0.68, chin: 1.03, smile: 0.4,
      brow: { t: 10, c: '#8a5a24' },
    },
    hair: { style: 'short', color: '#c08a3e' },
    hat: { type: 'knight', color: '#b9c3d0', plume: '#f0672c' },
    wear: {
      top: { color: '#2b5cb0', sleeves: 1.8, length: 0.6, collar: 'round', trim: '#f2bc3c', emblem: { type: 'star', color: '#f2bc3c', back: 'shield' } },
      legs: { color: '#6d7789', length: 1.95 },
      armor: { color: '#b9c3d0', trim: '#f2bc3c', style: 'plate', parts: ['shoulders', 'bracers', 'belt', 'greaves'] },
      back: { type: 'shield', color: '#2b5cb0', gem: '#f2bc3c' },
      hold: { type: 'sword', gem: '#f2bc3c', blade: '#e4ebf2' },
    },
    shoes: { style: 'plated', color: '#8f9aab' },
  };
});
