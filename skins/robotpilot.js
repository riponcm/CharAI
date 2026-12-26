/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A keen giant-robot pilot in a white and ember pilot suit with a jet helmet and chest panel.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'robotpilot', look: 'v2',
    body: { height: 1.72, weight: 0.15, bust: 0.25, legs: 1.04 },
    motion: { weight: 0.45, energy: 0.65, age: 'adult' },
    skin: '#c88a63',
    face: {
      eyes: { color: 'brown', w: 0.22, h: 0.265 }, nose: 12, jaw: 0.53, smile: 0.45, lashes: true,
      brow: { t: 8, c: '#231712' },
    },
    hair: { style: 'bob', color: '#2b1c18', fringe: 'side' },
    hat: { type: 'jet', color: '#f3f1ea', band: '#f0672c', trim: '#f0672c', lens: '#3fd0e0' },
    wear: {
      top: { color: '#f3f1ea', sleeves: 1.8, collar: 'turtle', trim: '#f0672c' },
      legs: { color: '#f3f1ea', length: 1.95 },
      suit: { color: '#f3f1ea', trim: '#f0672c' },
      belt: '#f0672c', gloves: '#f0672c',
    },
    shoes: { style: 'tall', color: '#f0672c', sole: '#3a3f55' },
  };
});
