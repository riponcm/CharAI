/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A very stout little dwarf smith with a braided red beard, goggles, a leather apron, bare strong arms and a hammer.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'dwarfsmith', look: 'v2',
    body: { height: 1.22, weight: 0.75, muscle: 1, shoulders: 1.15, head: 1.04, hands: 1.15, feet: 1.1 },
    motion: { weight: 1, energy: 0.5, age: 'adult' },
    skin: '#d8936a',
    face: {
      eyes: { color: 'brown', w: 0.18, h: 0.21 }, nose: 28, jaw: 0.7, cheek: 1.02, smile: 0.5, blush: 1,
      brow: { t: 13, c: '#a8331c' }, beard: 'braided', moustache: 'big', beardColor: '#c4411f', wrinkles: true,
    },
    hair: { style: 'balding', color: '#c4411f' },
    hat: { type: 'goggles', color: '#d9a03c', band: '#4a3020', lens: '#8fe0f0' },
    wear: {
      top: { color: '#4f7a8a', sleeves: 0.35, length: 0.35, collar: 'round' },
      legs: { color: '#4c4250', length: 1.85, wide: 0.7 },
      apron: '#8a5530', belt: '#3a2418',
      armor: { color: '#6a4228', trim: '#d9a03c', style: 'leather', parts: ['bracers'] },
      hold: { type: 'hammer', color: '#9aa6b4', gem: '#8a5328', blade: '#b8c2ce' },
    },
    shoes: { style: 'boot', color: '#33231a' },
  };
});
