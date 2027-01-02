/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A lean, calm night hero in a plum-charcoal suit with a smooth cowl, a moon emblem and an ember cape.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'nighthero', look: 'v2',
    body: { height: 1.84, weight: 0.12, muscle: 0.5, shoulders: 1.08, legs: 1.06 },
    motion: { weight: 0.4, energy: 0.3, age: 'adult' },
    skin: '#e8b592',
    face: {
      eyes: { color: 'blue', w: 0.2, h: 0.215 }, nose: { bridge: true }, jaw: 0.64, chin: 1.07, cheek: 0.86, smile: -0.1,
      brow: { t: 10, c: '#2a2030' }, mask: { type: 'cowl', color: '#4a3a5c', trim: '#c9b6e6' }, blush: 0,
    },
    hair: { style: 'bald' },
    wear: {
      top: { color: '#4a3a5c', sleeves: 1.8, collar: 'round', trim: '#8e7aaa', emblem: { type: 'moon', color: '#ffd978' } },
      legs: { color: '#3a2d49', length: 1.95 },
      belt: '#ffc94d', gloves: '#8e7aaa',
      cape: { color: '#d9542b', length: 1.15 },
    },
    shoes: { style: 'tall', color: '#8e7aaa', sole: '#241c2e' },
  };
});
