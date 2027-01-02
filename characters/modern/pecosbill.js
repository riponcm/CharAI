/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// Pecos Bill: tall-tale super cowboy, huge pale hat, ginger moustache, turquoise shirt, red neckerchief, fringed chaps, lasso.
(function (root, factory) {
  const skin = factory();
  if (typeof module === 'object' && module.exports) module.exports = skin;
  else { root.CharSkins = root.CharSkins || {}; root.CharSkins[skin.name] = skin; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    name: 'pecosbill', look: 'v2',
    body: { height: 2.0, weight: 0.24, muscle: 0.75, shoulders: 1.18, legs: 1.06 },
    motion: { weight: 0.6, energy: 0.9, age: 'adult' },
    skin: '#dfa075',
    face: { eyes: { color: 'green' }, nose: 22, jaw: 0.68, chin: 1.06, smile: 0.9, moustache: 'big', beardColor: '#e8762a', brow: { t: 12, c: '#c85a1c' }, freckles: true },
    hair: { style: 'wavy', color: '#e0701f', length: 1.1, fringe: 'side' },
    hat: { type: 'cowboy', color: '#f6ead0', band: '#1f9a9a' },
    wear: {
      top: { color: '#1fb3ad', sleeves: 1.8, length: 0.12, collar: 'flat', trim: '#f6ead0', cuff: '#f6ead0', buttons: 3, buttonColor: '#f6ead0' },
      scarf: { color: '#d8332f', length: 0.8 },
      legs: { color: '#6a452c', length: 1.85, waist: true },
      chaps: { color: '#c98a48', trim: '#f6ead0' },
      belt: '#5a3018',
      hold: { type: 'lasso', color: '#e8c478' },
    },
    shoes: { style: 'cowboy', color: '#7a3a22', sole: '#2a150c' },
  };
});
