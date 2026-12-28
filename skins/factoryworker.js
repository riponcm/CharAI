/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// 1940s factory woman: red dotted headscarf knotted in front, dark curls, red lips, rolled denim-blue shirt, wrench.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'factoryworker', look: 'v2',
    body: { height: 1.68, weight: 0.24, bust: 0.35, muscle: 0.55 },
    motion: { weight: 0.5, energy: 0.8, age: 'adult' },
    skin: '#f3c09c',
    face: { eyes: { color: 'blue' }, nose: 13, jaw: 0.56, smile: 0.5, lashes: true, lips: '#c8262a', brow: { t: 9, c: '#3a2018', tilt: -0.3 } },
    hair: { style: 'curls', color: '#3a2018', fringe: 'side' },
    hat: { type: 'bandana', color: '#d42e2e', pattern: 'dots', knot: 'front' },
    wear: {
      top: { color: '#4f7fc0', sleeves: 1.3, length: 0.1, collar: 'flat', cuff: '#86ace0', buttons: 3, buttonColor: '#e8eef6', pockets: true },
      legs: { color: '#2f446e', length: 1.85, wide: 0.45, waist: true },
      belt: '#6a4028',
      hold: { type: 'wrench' },
    },
    shoes: { style: 'boot', color: '#6a4028' },
  };
});
