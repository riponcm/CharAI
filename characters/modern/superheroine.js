/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A confident superheroine in a violet suit with a bolt emblem, gold bracers, a short coral cape and a gem circlet.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'superheroine', look: 'v2',
    body: { height: 1.74, weight: 0.2, muscle: 0.55, bust: 0.4, shoulders: 1.04, legs: 1.06 },
    motion: { weight: 0.35, energy: 0.75, age: 'adult' },
    skin: '#7a4a32',
    face: {
      eyes: { color: 'amber', w: 0.215, h: 0.26 }, nose: 14, jaw: 0.52, smile: 0.55,
      brow: { t: 8, c: '#1c100c' }, lashes: true, lips: '#a8404a', earrings: '#f2bc3c',
    },
    hair: { style: 'afro', color: '#2b1a16' },
    hat: { type: 'circlet', color: '#f2bc3c', gem: '#ff6f61' },
    wear: {
      top: { color: '#6a3fb0', sleeves: 1.8, collar: 'round', trim: '#f2bc3c', emblem: { type: 'bolt', color: '#ffd23f' } },
      legs: { color: '#54308f', length: 1.95 },
      armor: { color: '#f2bc3c', trim: '#d8962a', style: 'gold', parts: ['bracers', 'belt'] },
      cape: { color: '#ff6f61', length: 0.6 },
    },
    shoes: { style: 'tall', color: '#f2bc3c', sole: '#8a5a20' },
  };
});
