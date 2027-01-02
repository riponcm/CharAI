/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A huge gentle ogre with sandy-olive skin, one horn, a big moustache and a patchwork vest.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'ogre', look: 'v2',
    body: { height: 2.05, weight: 1, belly: 1, shoulders: 1.15, muscle: 0.5, head: 1.05, neck: 0.85, legs: 0.88, hands: 1.15, feet: 1.15, hunch: 0.25 },
    motion: { weight: 1, energy: 0.3, age: 'adult' },
    skin: '#b3a466',
    face: { eyes: { color: 'brown', w: 0.165, h: 0.19 }, nose: 28, jaw: 0.7, chin: 0.95, cheek: 1.03, tusks: true, smile: 0.4, moustache: 'big', beardColor: '#6a3c22', ears: 'goblin', horns: 'small', hornColor: '#f1e6c8', brow: { t: 13, c: '#6a3c22' } },
    hair: { style: 'balding', color: '#6a3c22' },
    wear: {
      top: { color: '#6f8a86', sleeves: 0.6, length: 0.15 },
      vest: '#a2543a', patches: '#e8ae3c',
      legs: { color: '#5a6b8c', length: 1.15, wide: 0.6, cuff: '#46546e' },
      belt: '#5a3820',
    },
    shoes: 'bare',
  };
});
